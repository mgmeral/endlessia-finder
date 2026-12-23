/**
 * A small z-buffered mesh renderer for sculpted landmarks: surfaces are modelled in room space
 * (i, j steps, z px), solved per fine pixel, textured by a paint function, lit in flat tones from
 * the upper right, with one cast-shadow pass and contact shading in the creases.
 */
import { prop, type LandmarkSprite } from '../landmarkProps';
import { RES, canvas, h2, type C2 } from '../raster';

/** What a paint function sees: surface coordinates, room position and the normal (z in step units). */
export interface Frag { u: number; v: number; i: number; j: number; z: number; ni: number; nj: number; nz: number; back: boolean }
export type Paint = (q: Frag) => number;
export interface MatO {
  c: Paint | number;
  /** Highlight strength (polished metal, glass). */
  spec?: number;
  /** Extra light in the shade, for white tiles and marble that bounce it around. */
  fill?: number;
  /** The paint may return -1 to leave a hole. */
  cut?: boolean;
  /** Blend normals between overlapping parts over this many fine pixels (sculpture). */
  soft?: number;
  /** Not lit at all: flames, lamps, mirrors that paint their own light. */
  glow?: boolean;
}
export type Mat = MatO | string | Paint;
export type V3 = [number, number, number];

/** px of height that look as long as one step along the floor. */
export const ZS = 2.45;
const LL = Math.hypot(0.56, 0.05, 0.82);
const LI = 0.56 / LL;
const LJ = -0.05 / LL;
const LZ = 0.82 / LL;
const VI = 0.612;
const VJ = 0.612;
const VZ = 0.5;

// ---------------------------------------------------------------- colours as packed numbers

const hexes = new Map<string, number>();
export function hx(c: string): number {
  let n = hexes.get(c);
  if (n === undefined) hexes.set(c, (n = parseInt(c.slice(1), 16)));
  return n;
}
/** Darker below 1, toward white above 1. */
export function mul(c: number, f: number): number {
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  if (f > 1) {
    const t = Math.min(1, f - 1);
    return ((r + (255 - r) * t) << 16) | ((g + (255 - g) * t) << 8) | (b + (255 - b) * t);
  }
  return ((r * f) << 16) | ((g * f) << 8) | (b * f);
}
export function mix(a: number, b: number, t: number): number {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const m = (s: number) => ((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k;
  return (m(16) << 16) | (m(8) << 8) | m(0);
}
const fl = Math.floor;
/** Horizontal wall coordinate of a fragment, whichever way the wall faces. */
export const along = (q: Frag) => (Math.abs(q.ni) > Math.abs(q.nj) ? q.j : q.i);

/** Smooth value noise, 0..1. */
export function cloudy(x: number, y: number, seed = 0): number {
  const a = fl(x), b = fl(y);
  const e = (t: number) => t * t * (3 - 2 * t);
  const u = e(x - a), v = e(y - b);
  const n = (i: number, j: number) => (h2(i, j, seed) % 256) / 255;
  return (n(a, b) * (1 - u) + n(a + 1, b) * u) * (1 - v) + (n(a, b + 1) * (1 - u) + n(a + 1, b + 1) * u) * v;
}
/** Coursed stone: blocks w steps long and h px high with joints and small tone changes. */
export function ashlar(c: string, h = 4, w = 3, vary = 0.07, joint = 0.84): Paint {
  const base = hx(c);
  return (q) => {
    const flat = q.nz > 0.8;
    const r = flat ? fl(q.j / w) : fl(q.z / h);
    const a = (flat ? q.i : along(q)) / w + (r & 1) * 0.5;
    const k = fl(a);
    const n = h2(k, r, 7) % 7;
    const e = flat ? q.j - r * w < 0.3 : q.z - r * h < 0.5;
    return mul(base, e || (a - k) * w < 0.26 ? joint : 1 + (n - 3) * vary * 0.33);
  };
}
/** Plain surface with soft weathering patches. */
export function worn(c: string, vary = 0.05, s = 3): Paint {
  const base = hx(c);
  return (q) => {
    const n = h2(fl((q.i - q.j) / s), fl((q.z + q.i + q.j) / (s * 1.7)), 5) % 8;
    return n === 0 ? mul(base, 1 - vary) : n === 1 ? mul(base, 1 + vary) : base;
  };
}
/** What a polished surface mirrors: pale sky with clouds, a horizon line, warm paving below. */
export function mirror(q: Frag, ground = 0x9a9080, sky = 0x6fa8d6): number {
  const d = 2 * (q.ni * VI + q.nj * VJ + q.nz * VZ);
  const ri = d * q.ni - VI;
  const rj = d * q.nj - VJ;
  const rz = d * q.nz - VZ;
  if (rz < -0.04) return mix(mul(ground, 0.62), ground, Math.min(1, -rz * 1.5 + (h2(fl(ri * 9), fl(rj * 9)) % 3) * 0.1));
  if (rz < 0.1) return h2(fl((ri - rj) * 11), 3) % 3 ? 0x4d5d6c : 0x6d7b86;
  const cloud = Math.sin(ri * 7 + rz * 5) + Math.sin(rj * 9 - rz * 8 + 1);
  return cloud > 0.75 ? 0xf6f9fb : mix(0xd3e4ef, sky, rz * 1.3);
}

// ---------------------------------------------------------------- the mesh

export class Mesh {
  private p: number[] = []; // per vertex: i j z ni nj nz u v
  private t: number[] = []; // per triangle: a b c mat
  private mats: MatO[] = [];
  private keys = new Map<unknown, number>();
  /** Model-to-room transform used by the shapes below (z in px on both sides). */
  xf: ((x: number, y: number, z: number) => V3) | null = null;

  private mat(m: Mat): number {
    let k = this.keys.get(m);
    if (k === undefined) {
      k = this.mats.length;
      this.mats.push(typeof m === 'string' ? { c: hx(m) } : typeof m === 'function' ? { c: m } : m);
      this.keys.set(m, k);
    }
    return k;
  }
  private vert(a: V3, n: V3, u: number, v: number): number {
    this.p.push(a[0], a[1], a[2], n[0], n[1], n[2], u, v);
    return this.p.length / 8 - 1;
  }
  /** Flat polygon (convex), corners in order; uv defaults to 0. */
  face(pts: V3[], m: Mat, uv?: [number, number][]) {
    const w = this.xf ? pts.map((q) => this.xf!(q[0], q[1], q[2])) : pts;
    let n: V3 = [0, 0, 0];
    for (let k = 1; k + 1 < w.length; k++) n = add(n, nrm(w[0], w[k], w[k + 1]));
    n = unit(n);
    const id = this.mat(m);
    const v = w.map((q, k) => this.vert(q, n, uv?.[k][0] ?? 0, uv?.[k][1] ?? 0));
    for (let k = 1; k + 1 < v.length; k++) this.t.push(v[0], v[k], v[k + 1], id);
  }
  /** Parametric surface over u, v in 0..1 with smooth normals; `wrap` joins u = 1 to u = 0. */
  surf(nu: number, nv: number, fn: (u: number, v: number) => V3, m: Mat, wrap = false) {
    const id = this.mat(m);
    const g: V3[] = [];
    for (let b = 0; b <= nv; b++)
      for (let a = 0; a <= nu; a++) {
        const q = wrap && a === nu ? null : fn(a / nu, b / nv);
        g.push(q ? (this.xf ? this.xf(q[0], q[1], q[2]) : q) : g[b * (nu + 1)]);
      }
    const at = (a: number, b: number) => g[b * (nu + 1) + a];
    const base = this.p.length / 8;
    for (let b = 0; b <= nv; b++)
      for (let a = 0; a <= nu; a++) {
        const l = at(a > 0 ? a - 1 : wrap ? nu - 1 : 0, b);
        const r = at(a < nu ? a + 1 : wrap ? 1 : nu, b);
        let d = at(a, b > 0 ? b - 1 : 0);
        let t = at(a, b < nv ? b + 1 : nv);
        let n = crs(met(r, l), met(t, d));
        if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-9) {
          // a pole: borrow the normal of the row next to it
          const bb = b === 0 ? 1 : b === nv ? nv - 1 : b;
          d = at(a, Math.max(0, bb - 1));
          t = at(a, Math.min(nv, bb + 1));
          n = crs(met(at(a < nu ? a + 1 : wrap ? 1 : nu, bb), at(a > 0 ? a - 1 : wrap ? nu - 1 : 0, bb)), met(t, d));
        }
        this.vert(at(a, b), unit(n), a / nu, b / nv);
      }
    for (let b = 0; b < nv; b++)
      for (let a = 0; a < nu; a++) {
        const k = base + b * (nu + 1) + a;
        this.t.push(k, k + 1, k + nu + 2, id, k, k + nu + 2, k + nu + 1, id);
      }
  }
  box(i: number, j: number, z: number, a: number, b: number, h: number, m: Mat, top: Mat = m, side: Mat = m) {
    this.prism([[i, j], [i + a, j], [i + a, j + b], [i, j + b]], z, z + h, m, top, side);
  }
  /** Upright prism over a floor outline; `side` paints the faces that look toward +X. */
  prism(o: [number, number][], z0: number, z1: number, m: Mat, top: Mat | null = m, side: Mat = m) {
    let run = 0;
    for (let k = 0; k < o.length; k++) {
      const [ai, aj] = o[k];
      const [bi, bj] = o[(k + 1) % o.length];
      const L = Math.hypot(bi - ai, bj - aj);
      this.face([[ai, aj, z0], [bi, bj, z0], [bi, bj, z1], [ai, aj, z1]], Math.abs(bj - aj) > Math.abs(bi - ai) ? side : m, [[run, 0], [run + L, 0], [run + L, z1 - z0], [run, z1 - z0]]);
      run += L;
    }
    if (!top) return;
    const c: [number, number] = [o.reduce((s, q) => s + q[0], 0) / o.length, o.reduce((s, q) => s + q[1], 0) / o.length];
    for (let k = 0; k < o.length; k++) {
      const b = o[(k + 1) % o.length];
      this.face([[c[0], c[1], z1], [o[k][0], o[k][1], z1], [b[0], b[1], z1]], top);
    }
  }
  /** Turned shape about a vertical axis: profile of [radius, z]; u = azimuth 0..1, v = profile 0..1. */
  lathe(ci: number, cj: number, prof: [number, number][], m: Mat, seg = 40, smooth = false) {
    if (smooth) {
      const n = prof.length - 1;
      this.surf(seg, n, (u, v) => {
        const [r, z] = prof[Math.round(v * n)];
        const a = u * Math.PI * 2;
        return [ci + Math.cos(a) * r, cj + Math.sin(a) * r, z];
      }, m, true);
    } else
      for (let k = 0; k + 1 < prof.length; k++)
        this.surf(seg, 1, (u, v) => {
          const [r, z] = prof[k + (v > 0.5 ? 1 : 0)];
          const a = u * Math.PI * 2;
          return [ci + Math.cos(a) * r, cj + Math.sin(a) * r, z];
        }, m, true);
  }
  /** Upright drum with a flat top. */
  drum(ci: number, cj: number, z: number, r: number, h: number, m: Mat, top: Mat = m, seg = 40) {
    this.lathe(ci, cj, [[r, z], [r, z + h]], m, seg);
    this.lathe(ci, cj, [[r, z + h], [0, z + h]], top, seg);
  }
  ball(c: V3, r: V3 | number, m: Mat, nu = 18, nv = 12) {
    const [a, b, d] = typeof r === 'number' ? [r, r, r] : r;
    this.surf(nu, nv, (u, v) => {
      const t = u * Math.PI * 2;
      const f = v * Math.PI - Math.PI / 2;
      return [c[0] + Math.cos(t) * Math.cos(f) * a, c[1] + Math.sin(t) * Math.cos(f) * b, c[2] + Math.sin(f) * d];
    }, m, true);
  }
  /** Round bar through points; radii per point. `zs` = px per step for z when no transform is set. */
  tube(path: V3[], radii: number | number[], m: Mat, seg = 8, zs = this.xf ? 1 : ZS) {
    const n = path.length;
    const pts = path.map((q) => [q[0], q[1], q[2] / zs] as V3);
    const rad = (k: number) => (typeof radii === 'number' ? radii : radii[Math.min(radii.length - 1, k)]);
    // carry the ring's axis from point to point, so that a bent bar never twists
    let s: V3 | null = null;
    const fr = pts.map((_, k) => {
      const d = unit(sub(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)]));
      const e: number = s ? s[0] * d[0] + s[1] * d[1] + s[2] * d[2] : 0;
      s = s && Math.abs(e) < 0.95 ? unit([s[0] - d[0] * e, s[1] - d[1] * e, s[2] - d[2] * e]) : unit(crs(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
      return [s, crs(s, d)] as [V3, V3];
    });
    this.surf(seg, n - 1, (u, v) => {
      const k = Math.round(v * (n - 1));
      const a = u * Math.PI * 2;
      const c = Math.cos(a) * rad(k);
      const s = Math.sin(a) * rad(k);
      const [e, f] = fr[k];
      const q = pts[k];
      return [q[0] + e[0] * c + f[0] * s, q[1] + e[1] * c + f[1] * s, (q[2] + e[2] * c + f[2] * s) * zs];
    }, m, true);
  }

  // ---------------------------------------------------------------- rendering

  render(w: number, h: number, gx: number, gy: number): HTMLCanvasElement {
    const W = w * RES;
    const H = h * RES;
    const { p, t, mats } = this;
    const nT = t.length / 4;
    const nV = p.length / 8;
    const sx = new Float32Array(nV);
    const sy = new Float32Array(nV);
    const sd = new Float32Array(nV);
    // light space: two axes across the light, resolution LR cells per step
    const LR = 2.4;
    const E1: V3 = unit([-LJ, LI, 0]);
    const E2 = crs([LI, LJ, LZ], E1);
    const la = new Float32Array(nV);
    const lb = new Float32Array(nV);
    const ld = new Float32Array(nV);
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let k = 0; k < nV; k++) {
      const i = p[k * 8], j = p[k * 8 + 1], z = p[k * 8 + 2], mz = z / ZS;
      sx[k] = (gx + 2 * (i - j)) * RES;
      sy[k] = (gy + i + j - z) * RES;
      sd[k] = i + j;
      const a = (la[k] = (E1[0] * i + E1[1] * j) * LR);
      const b = (lb[k] = (E2[0] * i + E2[1] * j + E2[2] * mz) * LR);
      ld[k] = LI * i + LJ * j + LZ * mz;
      if (a < a0) a0 = a;
      if (a > a1) a1 = a;
      if (b < b0) b0 = b;
      if (b > b1) b1 = b;
    }
    const depth = new Float32Array(W * H).fill(-1e9);
    const tri = new Int32Array(W * H).fill(-1);
    const q: Frag = { u: 0, v: 0, i: 0, j: 0, z: 0, ni: 0, nj: 0, nz: 0, back: false };
    // interpolate every attribute of triangle k at barycentric (wa, wb, wc)
    const load = (k: number, wa: number, wb: number, wc: number) => {
      const a = t[k * 4] * 8, b = t[k * 4 + 1] * 8, c = t[k * 4 + 2] * 8;
      const at = (o: number) => p[a + o] * wa + p[b + o] * wb + p[c + o] * wc;
      q.i = at(0); q.j = at(1); q.z = at(2);
      q.u = at(6); q.v = at(7);
      let ni = at(3), nj = at(4), nz = at(5);
      const l = Math.hypot(ni, nj, nz) || 1;
      ni /= l; nj /= l; nz /= l;
      // which side of the triangle faces us, by its true plane
      const g = crs(
        [p[b] - p[a], p[b + 1] - p[a + 1], (p[b + 2] - p[a + 2]) / ZS],
        [p[c] - p[a], p[c + 1] - p[a + 1], (p[c + 2] - p[a + 2]) / ZS],
      );
      const see = g[0] * VI + g[1] * VJ + g[2] * VZ;
      const same = g[0] * ni + g[1] * nj + g[2] * nz;
      q.back = same < 0 !== see < 0;
      if (q.back) { ni = -ni; nj = -nj; nz = -nz; }
      q.ni = ni; q.nj = nj; q.nz = nz;
    };
    const fill = (X: Float32Array, Y: Float32Array, D: Float32Array, ox: number, oy: number, w0: number, h0: number, buf: Float32Array, ids: Int32Array | null) => {
      for (let k = 0; k < nT; k++) {
        const a = t[k * 4], b = t[k * 4 + 1], c = t[k * 4 + 2];
        const ax = X[a] - ox, ay = Y[a] - oy, bx = X[b] - ox, by = Y[b] - oy, cx = X[c] - ox, cy = Y[c] - oy;
        const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
        if (Math.abs(area) < 1e-6) continue;
        const m = mats[t[k * 4 + 3]];
        const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5));
        const x1 = Math.min(w0 - 1, fl(Math.max(ax, bx, cx) - 0.5));
        const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
        const y1 = Math.min(h0 - 1, fl(Math.max(ay, by, cy) - 0.5));
        const inv = 1 / area;
        const db = (cy - ay) * inv, dc = -(by - ay) * inv;
        for (let y = y0; y <= y1; y++) {
          const py = y + 0.5 - ay;
          let wb = ((x0 + 0.5 - ax) * (cy - ay) - py * (cx - ax)) * inv;
          let wc = ((bx - ax) * py - (by - ay) * (x0 + 0.5 - ax)) * inv;
          for (let x = x0; x <= x1; x++, wb += db, wc += dc) {
            const wa = 1 - wb - wc;
            if (wa < -1e-5 || wb < -1e-5 || wc < -1e-5) continue;
            const d = D[a] * wa + D[b] * wb + D[c] * wc;
            const o = y * w0 + x;
            if (d <= buf[o]) continue;
            if (m.cut) {
              load(k, wa, wb, wc);
              if ((m.c as Paint)(q) < 0) continue;
            }
            buf[o] = d;
            if (ids) ids[o] = k;
          }
        }
      }
    };
    fill(sx, sy, sd, 0, 0, W, H, depth, tri);
    const SW = Math.ceil(a1 - a0) + 4;
    const SH = Math.ceil(b1 - b0) + 4;
    const smap = new Float32Array(SW * SH).fill(-1e9);
    fill(la, lb, ld, a0 - 2, b0 - 2, SW, SH, smap, null);

    // surface attributes per pixel
    const N = new Float32Array(W * H * 3);
    const col = new Int32Array(W * H);
    const pos = new Float32Array(W * H * 3);
    let soft = false;
    for (let y = 0, o = 0; y < H; y++)
      for (let x = 0; x < W; x++, o++) {
        const k = tri[o];
        if (k < 0) continue;
        const a = t[k * 4], b = t[k * 4 + 1], c = t[k * 4 + 2];
        const m = mats[t[k * 4 + 3]];
        const area = (sx[b] - sx[a]) * (sy[c] - sy[a]) - (sy[b] - sy[a]) * (sx[c] - sx[a]);
        const fx = x + 0.5 - sx[a], fy = y + 0.5 - sy[a];
        const wb = (fx * (sy[c] - sy[a]) - fy * (sx[c] - sx[a])) / area;
        const wc = ((sx[b] - sx[a]) * fy - (sy[b] - sy[a]) * fx) / area;
        load(k, 1 - wb - wc, wb, wc);
        if (m.soft) soft = true;
        N[o * 3] = q.ni; N[o * 3 + 1] = q.nj; N[o * 3 + 2] = q.nz;
        pos[o * 3] = q.i; pos[o * 3 + 1] = q.j; pos[o * 3 + 2] = q.z;
        col[o] = typeof m.c === 'number' ? m.c : m.c(q);
      }
    const M = soft ? N.slice() : N;
    if (soft)
      for (let y = 0, o = 0; y < H; y++)
        for (let x = 0; x < W; x++, o++) {
          const r = tri[o] < 0 ? 0 : (mats[t[tri[o] * 4 + 3]].soft ?? 0);
          if (!r) continue;
          let a = 0, b = 0, c = 0;
          for (let dy = -r; dy <= r; dy++)
            for (let dx = -r; dx <= r; dx++) {
              const xx = x + dx, yy = y + dy;
              if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
              const e = yy * W + xx;
              if (tri[e] < 0 || !mats[t[tri[e] * 4 + 3]].soft || Math.abs(depth[e] - depth[o]) > 2) continue;
              a += N[e * 3]; b += N[e * 3 + 1]; c += N[e * 3 + 2];
            }
          const l = Math.hypot(a, b, c) || 1;
          M[o * 3] = a / l; M[o * 3 + 1] = b / l; M[o * 3 + 2] = c / l;
        }

    const img = new ImageData(W, H);
    const out = new Uint32Array(img.data.buffer);
    const AO = [[3, 0], [-3, 0], [0, 3], [0, -3], [5, 5], [-5, 5], [5, -5], [-5, -5], [1, 0], [-1, 0]];
    for (let y = 0, o = 0; y < H; y++)
      for (let x = 0; x < W; x++, o++) {
        const k = tri[o];
        if (k < 0) continue;
        const m = mats[t[k * 4 + 3]];
        let c = col[o];
        if (!m.glow) {
          const ni = M[o * 3], nj = M[o * 3 + 1], nz = M[o * 3 + 2];
          const i = pos[o * 3] + ni * 0.55, j = pos[o * 3 + 1] + nj * 0.55, z = pos[o * 3 + 2] / ZS + nz * 0.55;
          let dif = ni * LI + nj * LJ + nz * LZ;
          let lit = 0;
          if (dif > 0) {
            const a = (E1[0] * i + E1[1] * j) * LR - a0 + 2;
            const b = (E2[0] * i + E2[1] * j + E2[2] * z) * LR - b0 + 2;
            const d = LI * i + LJ * j + LZ * z + 0.25;
            for (let e = 0; e < 4; e++) {
              const xx = fl(a + (e & 1) - 0.5), yy = fl(b + (e >> 1) - 0.5);
              if (xx < 0 || yy < 0 || xx >= SW || yy >= SH || smap[yy * SW + xx] <= d) lit += 0.25;
            }
          } else dif = 0;
          // creases: neighbours that stand in front of this surface's own plane take light away
          const den = Math.max(0.12, (ni + nj) / 2 + nz / ZS);
          const gxx = -(ni - nj) / 4 / den / RES;
          const gyy = nz / ZS / den / RES;
          let occ = 0;
          for (const [dx, dy] of AO) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            const e = yy * W + xx;
            if (tri[e] < 0) continue;
            const g = depth[e] - depth[o] - gxx * dx - gyy * dy;
            if (g > 0.7) occ += g < 14 ? 1 : 0.4;
          }
          let f = 0.57 + 0.07 * nz + 0.16 * Math.max(0, nj) + 0.04 * ni + 0.6 * dif * lit;
          if (m.soft) f = 0.94 + (f - 0.94) * 1.3; // sculpture: deeper folds
          if (m.fill) f = Math.max(f, f * (1 - m.fill) + 1.02 * m.fill);
          f *= 1 - 0.045 * occ;
          if (m.spec && lit > 0.5) {
            const hl = Math.hypot(LI + VI, LJ + VJ, LZ + VZ);
            const s = (ni * (LI + VI) + nj * (LJ + VJ) + nz * (LZ + VZ)) / hl;
            if (s > 0) f += m.spec * s ** 24;
          }
          f = Math.round(f / 0.055) * 0.055;
          c = mul(c, f);
          if (f < 0.8) c = mix(c, 0x3b4668, 0.1);
        }
        out[o] = 0xff000000 | ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255);
      }
    const cv = canvas(W, H);
    cv.getContext('2d')!.putImageData(img, 0, 0);
    return cv;
  }
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** Difference of two room points, z turned into step units. */
const met = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], (a[2] - b[2]) / ZS];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** Cross product of vectors whose z is already in step units. */
const crs = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Normal of a room-space triangle (z in px). */
const nrm = (a: V3, b: V3, c: V3): V3 => {
  return crs(met(b, a), met(c, a));
};

/**
 * Sprite from a mesh. The still part is rendered once; `over` draws whatever moves (flames, water,
 * flags, lamps) on every frame, `under` what lies behind the mesh (water between columns).
 */
export function meshProp(a: number, b: number, build: (m: Mesh) => void, frames = 1, fps = 1, over?: (ctx: C2, gx: number, gy: number, f: number) => void, under?: (ctx: C2, gx: number, gy: number, f: number) => void): LandmarkSprite {
  let cv: HTMLCanvasElement | null = null;
  return prop(a, b, (ctx, gx, gy, f) => {
    if (!cv) {
      const m = new Mesh();
      build(m);
      cv = m.render(ctx.canvas.width / RES, ctx.canvas.height / RES, gx, gy);
    }
    under?.(ctx, gx, gy, f);
    ctx.drawImage(cv, 0, 0, cv.width / RES, cv.height / RES);
    over?.(ctx, gx, gy, f);
  }, frames, fps);
}
