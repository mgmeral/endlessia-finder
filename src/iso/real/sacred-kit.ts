/**
 * Small solid renderer for the sacred landmarks. Walls, roofs, domes and spires are solved per fine
 * pixel into a depth buffer, so parts may be drawn in any order; a height map of the scene then gives
 * true cast shadows and darker inner corners. Tones are quantised to keep the flat pixel-art look.
 * Coordinates are the usual ones: (i, j) in floor steps, z in px (2.45 px look as long as a step).
 */
import { prop, type LandmarkSprite } from '../landmarkProps';
import { h2, type C2 } from '../raster';

const ZS = 2.45;
/** Colour as 0xRRGGBB; -1 = leave the pixel empty. */
export type Mat = (u: number, z: number) => number;
type Mat3 = (i: number, j: number, z: number) => number;
export type Pt = [number, number, number];
type M = Mat | number;

const hexes = new Map<string, number>();
export function hx(c: string): number {
  let v = hexes.get(c);
  if (v === undefined) hexes.set(c, (v = parseInt(c.slice(1), 16)));
  return v;
}
/** Darken (f < 1) or lighten toward white (f > 1). */
export function mul(c: number, f: number): number {
  let r = (c >> 16) & 255;
  let g = (c >> 8) & 255;
  let b = c & 255;
  if (f > 1) {
    r += (255 - r) * (f - 1);
    g += (255 - g) * (f - 1);
    b += (255 - b) * (f - 1);
  } else {
    r *= f;
    g *= f;
    b *= f;
  }
  return ((r > 255 ? 255 : r) << 16) | ((g > 255 ? 255 : g) << 8) | (b > 255 ? 255 : b);
}
export const mix = (a: number, b: number, t: number) =>
  (Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t) << 16) |
  (Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t) << 8) |
  Math.round((a & 255) * (1 - t) + (b & 255) * t);

// ---------------------------------------------------------------- the scene

const L = [0.55, -0.27, 0.79]; // toward the light: upper right of the screen
const LH = Math.hypot(L[0], L[1]);
const PAD = 14; // height-map margin around the footprint, steps
let bufS = new Float32Array(0);
let bufC = new Int32Array(0);
let bufN = new Int32Array(0);

export class Scene {
  private S: Float32Array;
  private C: Int32Array;
  private N: Int32Array;
  private H: Float32Array;
  /** Underside of what floats above a cell (balconies, eaves); 0 = solid down to the ground. */
  private Lo: Float32Array;
  private zb = 0;
  private hw: number;
  private hh: number;
  private n = 0;
  private solid = true;
  private zTop = 0;
  constructor(private W: number, private HT: number, private gx: number, private gy: number, a: number, b: number) {
    const size = W * HT;
    if (bufS.length < size) {
      bufS = new Float32Array(size);
      bufC = new Int32Array(size);
      bufN = new Int32Array(size);
    }
    this.S = bufS.fill(-1e9);
    this.C = bufC;
    this.N = bufN;
    this.hw = 2 * (a + 2 * PAD);
    this.hh = 2 * (b + 2 * PAD);
    this.H = new Float32Array(this.hw * this.hh);
    this.Lo = new Float32Array(this.hw * this.hh);
  }

  private normal(ni: number, nj: number, nz: number) {
    const l = Math.hypot(ni, nj, nz) || 1;
    this.n = (Math.round((ni / l) * 100 + 100) << 16) | (Math.round((nj / l) * 100 + 100) << 8) | Math.round((nz / l) * 100 + 100);
  }
  /** One fine pixel whose surface point has i + j = q and height z. */
  private put(p: number, r: number, D: number, q: number, z: number, c: number) {
    if (c < 0) return;
    if (this.solid) {
      const hi = Math.floor((q + D) + 2 * PAD);
      const hj = Math.floor((q - D) + 2 * PAD);
      if (hi >= 0 && hj >= 0 && hi < this.hw && hj < this.hh) {
        const k = hj * this.hw + hi;
        if (z > this.H[k]) {
          if (this.zb > this.H[k] + 1.5) this.Lo[k] = this.zb;
          this.H[k] = z;
        }
        if (z > this.zTop) this.zTop = z;
      }
    }
    if (p < 0 || r < 0 || p >= this.W || r >= this.HT) return;
    const k = r * this.W + p;
    const s = q + z;
    if (s < this.S[k]) return;
    this.S[k] = s;
    this.C[k] = c;
    this.N[k] = this.n;
  }

  /** Wall facing +X (plane i): mat(j, z). */
  wx(i: number, j0: number, j1: number, z0: number, z1: number, m: M) {
    this.normal(1, 0, 0);
    this.zb = z0;
    const { gx, gy } = this;
    const p1 = Math.round((gx + 2 * (i - j0)) * 2);
    for (let p = Math.round((gx + 2 * (i - j1)) * 2); p < p1; p++) {
      const D = ((p + 0.5) / 2 - gx) / 2;
      const j = i - D;
      const r1 = Math.round((gy + i + j - z0) * 2);
      for (let r = Math.round((gy + i + j - z1) * 2); r < r1; r++) {
        const z = i + j - ((r + 0.5) / 2 - gy);
        this.put(p, r, D, i + j, z, typeof m === 'number' ? m : m(j, z));
      }
    }
  }
  /** Wall facing +Y (plane j): mat(i, z). */
  wy(j: number, i0: number, i1: number, z0: number, z1: number, m: M) {
    this.normal(0, 1, 0);
    this.zb = z0;
    const { gx, gy } = this;
    const p1 = Math.round((gx + 2 * (i1 - j)) * 2);
    for (let p = Math.round((gx + 2 * (i0 - j)) * 2); p < p1; p++) {
      const D = ((p + 0.5) / 2 - gx) / 2;
      const i = j + D;
      const r1 = Math.round((gy + i + j - z0) * 2);
      for (let r = Math.round((gy + i + j - z1) * 2); r < r1; r++) {
        const z = i + j - ((r + 0.5) / 2 - gy);
        this.put(p, r, D, i + j, z, typeof m === 'number' ? m : m(i, z));
      }
    }
  }
  /** Level floor or flat roof: mat(i, j). */
  flat(i0: number, j0: number, a: number, b: number, z: number, m: M, z0 = z - 1) {
    this.normal(0, 0, 1);
    this.zb = z0;
    const { gx, gy } = this;
    const r1 = Math.round((gy + i0 + j0 + a + b - z) * 2);
    const pa = Math.round((gx + 2 * (i0 - j0 - b)) * 2);
    const pb = Math.round((gx + 2 * (i0 + a - j0)) * 2);
    for (let r = Math.round((gy + i0 + j0 - z) * 2); r < r1; r++) {
      const q = (r + 0.5) / 2 - gy + z;
      for (let p = pa; p < pb; p++) {
        const D = ((p + 0.5) / 2 - gx) / 2;
        const i = (q + D) / 2;
        const j = (q - D) / 2;
        if (i < i0 || j < j0 || i >= i0 + a || j >= j0 + b) continue;
        this.put(p, r, D, q, z, typeof m === 'number' ? m : m(i, j));
      }
    }
  }
  /** Box with materials for its top (i, j) and its walls (u, z); y defaults to x. */
  box(i: number, j: number, z: number, a: number, b: number, h: number, top: M, x: M, y: M = x) {
    this.wx(i + a, j, j + b, z, z + h, x);
    this.wy(j + b, i, i + a, z, z + h, y);
    this.flat(i, j, a, b, z + h, top, z);
  }

  /** Flat polygon in space; mat gets the world point. */
  poly(pts: Pt[], m: Mat3 | number, base?: number) {
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let k = 0; k < pts.length; k++) {
      const [ai, aj, az] = pts[k];
      const [bi, bj, bz] = pts[(k + 1) % pts.length];
      nx += (aj - bj) * (az + bz);
      ny += (az - bz) * (ai + bi);
      nz += (ai - bi) * (aj + bj);
    }
    this.zb = base ?? Math.min(...pts.map((q) => q[2]));
    const den = nx + ny + 2 * nz;
    if (Math.abs(den) < 1e-6) return;
    const s = den < 0 ? -1 : 1;
    this.normal(nx * s, ny * s, nz * s * ZS);
    const d = nx * pts[0][0] + ny * pts[0][1] + nz * pts[0][2];
    const { gx, gy } = this;
    const sx = pts.map((q) => (gx + 2 * (q[0] - q[1])) * 2);
    const sy = pts.map((q) => (gy + q[0] + q[1] - q[2]) * 2);
    const xs: number[] = [];
    const r1 = Math.ceil(Math.max(...sy));
    for (let r = Math.floor(Math.min(...sy)); r <= r1; r++) {
      const yy = r + 0.5;
      xs.length = 0;
      for (let k = 0; k < pts.length; k++) {
        const o = (k + 1) % pts.length;
        if ((yy >= sy[k] && yy < sy[o]) || (yy >= sy[o] && yy < sy[k])) xs.push(sx[k] + ((yy - sy[k]) * (sx[o] - sx[k])) / (sy[o] - sy[k]));
      }
      xs.sort((u, v) => u - v);
      const Y = yy / 2 - gy;
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let p = Math.round(xs[k]); p < Math.round(xs[k + 1]); p++) {
          const D = ((p + 0.5) / 2 - gx) / 2;
          const t = (d - (nx * D) / 2 + (ny * D) / 2 + nz * Y) / den;
          const z = 2 * t - Y;
          this.put(p, r, D, 2 * t, z, typeof m === 'number' ? m : m(t + D / 2, t - D / 2, z));
        }
    }
  }

  /**
   * Surface of revolution round (ci, cj): profile points [radius, z] from bottom to top, z above z0.
   * mat(azimuth 0..1, z above z0); azimuth 0 looks toward +X, 0.25 toward +Y.
   */
  rev(ci: number, cj: number, z0: number, pts: [number, number][], m: M, keep?: (di: number, dj: number) => boolean, cap?: number) {
    const { gx, gy } = this;
    this.zb = z0 + pts[0][1];
    const e0 = ci - cj;
    const c = ci + cj;
    // long slopes are cut into short frusta, so their silhouette and their curve stay true
    const list: [number, number][] = [pts[0]];
    for (let k = 1; k < pts.length; k++) {
      const [r0, y0] = pts[k - 1];
      const [r1, y1] = pts[k];
      const n = Math.abs(r1 - r0) > 0.2 ? Math.max(1, Math.ceil((y1 - y0) / 2)) : 1;
      for (let t = 1; t <= n; t++) list.push([r0 + ((r1 - r0) * t) / n, y0 + ((y1 - y0) * t) / n]);
    }
    for (let k = 0; k + 1 < list.length; k++) {
      const [ra, za] = list[k];
      const [rb, zb] = list[k + 1];
      const rm = Math.max(ra, rb);
      const hw = 2 * Math.SQRT2 * rm;
      const slope = -((rb - ra) * ZS) / Math.max(0.02, zb - za);
      const pb = Math.round((gx + 2 * e0 + hw) * 2);
      for (let p = Math.round((gx + 2 * e0 - hw) * 2); p < pb; p++) {
        const D = ((p + 0.5) / 2 - gx) / 2;
        const e = D - e0;
        const sa = Math.sqrt(Math.max(0, 2 * ra * ra - e * e));
        const sb = Math.sqrt(Math.max(0, 2 * rb * rb - e * e));
        // this column may leave the frustum part way up
        const er = Math.abs(e) / Math.SQRT2;
        const ta = ra < er && rb > ra ? (er - ra) / (rb - ra) : 0;
        const tb = rb < er && ra > rb ? (ra - er) / (ra - rb) : 1;
        const zl = za + (zb - za) * ta;
        const zh = za + (zb - za) * tb;
        for (let side = 1; side >= -1; side -= 2) {
          const ya = c + side * sa - z0 - zl;
          const yb = c + side * sb - z0 - zh;
          if (side < 0 ? yb <= ya : ya <= yb) continue;
          const sm = (side * (sa + sb)) / 2;
          const di = (sm + e) / 2;
          const dj = (sm - e) / 2;
          if (keep && !keep(di, dj)) continue;
          const rr = Math.hypot(di, dj) || 1;
          this.normal(di / rr, dj / rr, slope);
          const az = (Math.atan2(dj, di) / (2 * Math.PI) + 1) % 1;
          const y0 = Math.min(ya, yb);
          const r1 = Math.round((gy + Math.max(ya, yb)) * 2);
          for (let r = Math.round((gy + y0) * 2); r < r1; r++) {
            const Y = (r + 0.5) / 2 - gy;
            const z = zl + ((zh - zl) * (ya - Y)) / (ya - yb);
            this.put(p, r, D, Y + z0 + z, z0 + z, typeof m === 'number' ? m : m(az, z));
          }
        }
      }
    }
    if (cap !== undefined) {
      const [r, z] = pts[pts.length - 1];
      this.normal(0, 0, 1);
      const hw = 2 * Math.SQRT2 * r;
      const pb = Math.round((gx + 2 * e0 + hw) * 2);
      for (let p = Math.round((gx + 2 * e0 - hw) * 2); p < pb; p++) {
        const D = ((p + 0.5) / 2 - gx) / 2;
        const e = D - e0;
        const s = Math.sqrt(Math.max(0, 2 * r * r - e * e));
        for (let y = Math.round((gy + c - s - z0 - z) * 2); y < Math.round((gy + c + s - z0 - z) * 2); y++) {
          const q = (y + 0.5) / 2 - gy + z0 + z;
          if (keep && !keep((q - c + e) / 2, (q - c - e) / 2)) continue;
          this.put(p, y, D, q, z0 + z, cap);
        }
      }
    }
  }
  /** Regular n-gon version of rev; mat(u steps from the middle of the side, z above z0, side). `rot` in turns. */
  ngon(ci: number, cj: number, z0: number, pts: [number, number][], n: number, rot: number, m: number | ((u: number, z: number, side: number) => number), cap?: number) {
    const at = (r: number, k: number, z: number): Pt => {
      const a = (k / n + rot) * 2 * Math.PI;
      return [ci + r * Math.cos(a), cj + r * Math.sin(a), z0 + z];
    };
    for (let s = 0; s < n; s++) {
      const mid = ((s + 0.5) / n + rot) * 2 * Math.PI;
      if (Math.cos(mid) + Math.sin(mid) < -0.9 && pts.every((q, k) => !k || q[0] === pts[k - 1][0])) continue;
      const ti = -Math.sin(mid);
      const tj = Math.cos(mid);
      const f = typeof m === 'number' ? m : (i: number, j: number, z: number) => m((i - ci) * ti + (j - cj) * tj, z - z0, s);
      for (let k = 0; k + 1 < pts.length; k++) this.poly([at(pts[k][0], s, pts[k][1]), at(pts[k][0], s + 1, pts[k][1]), at(pts[k + 1][0], s + 1, pts[k + 1][1]), at(pts[k + 1][0], s, pts[k + 1][1])], f, z0 + pts[0][1]);
    }
    if (cap !== undefined) this.poly(Array.from({ length: n }, (_, s) => at(pts[pts.length - 1][0], s, pts[pts.length - 1][1])), cap, z0 + pts[0][1]);
  }

  /** Pitched roof with its ridge along X (or Y), gable walls in `wall`. mat(along the ridge, px down the slope). */
  gable(i: number, j: number, z: number, a: number, b: number, h: number, roof: M, wall: M, alongY = false, over = 0.6) {
    const m: Mat = typeof roof === 'number' ? () => roof : roof;
    const at = (u: number, v: number, zz: number): Pt => (alongY ? [i + v, j + u, zz] : [i + u, j + v, zz]);
    const len = alongY ? b : a;
    const w = alongY ? a : b;
    const dz = (over * h) / (w / 2);
    const f: Mat3 = (ii, jj, zz) => m(alongY ? jj : ii, z + h - zz);
    this.poly([at(-over, w / 2, z + h), at(len + over, w / 2, z + h), at(len + over, w + over, z - dz), at(-over, w + over, z - dz)], f);
    this.poly([at(-over, w / 2, z + h), at(len + over, w / 2, z + h), at(len + over, -over, z - dz), at(-over, -over, z - dz)], f);
    const g = typeof wall === 'number' ? wall : (ii: number, jj: number, zz: number) => wall(alongY ? ii : jj, zz);
    this.poly([at(len, 0, z), at(len, w, z), at(len, w / 2, z + h)], g);
  }
  /** Half-cylinder roof, ridge along X (or Y). */
  vault(i: number, j: number, z: number, a: number, b: number, h: number, m: Mat, wall: M, alongY = false) {
    const at = (u: number, v: number, zz: number): Pt => (alongY ? [i + v, j + u, zz] : [i + u, j + v, zz]);
    const len = alongY ? b : a;
    const w = alongY ? a : b;
    const N = 10;
    const pt = (k: number) => [w / 2 - (Math.cos((k / N) * Math.PI) * w) / 2, z + Math.sin((k / N) * Math.PI) * h] as const;
    const end: Pt[] = [];
    for (let k = 0; k < N; k++) {
      const [v0, q0] = pt(k);
      const [v1, q1] = pt(k + 1);
      this.poly([at(0, v0, q0), at(len, v0, q0), at(len, v1, q1), at(0, v1, q1)], (ii, jj, zz) => m(alongY ? jj : ii, zz));
      end.push(at(len, v0, q0));
    }
    end.push(at(len, w, z));
    this.poly(end, typeof wall === 'number' ? wall : (ii, jj, zz) => wall(alongY ? ii : jj, zz));
  }

  /** Thin straight member between two points, w px wide; casts no shadow. */
  bar(p: Pt, q: Pt, w: number, c: number) {
    this.solid = false;
    this.normal(0.7, 0.2, 0.7);
    const { gx, gy } = this;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(2 * (q[0] - q[1] - p[0] + p[1])), Math.abs(q[0] + q[1] - q[2] - p[0] - p[1] + p[2])) * 2));
    const k = Math.max(1, Math.round(w * 2));
    for (let t = 0; t <= n; t++) {
      const i = p[0] + ((q[0] - p[0]) * t) / n;
      const j = p[1] + ((q[1] - p[1]) * t) / n;
      const z = p[2] + ((q[2] - p[2]) * t) / n;
      const x0 = Math.round((gx + 2 * (i - j)) * 2 - k / 2);
      const y0 = Math.round((gy + i + j - z) * 2) - 1;
      for (let x = 0; x < k; x++)
        for (let y = 0; y < Math.min(2, k); y++) this.put(x0 + x, y0 + y, i - j, i + j, z + 0.6, k > 2 && x === 0 ? mul(c, 0.8) : c);
    }
    this.solid = true;
  }
  rod(i: number, j: number, z0: number, z1: number, w: number, c: number) {
    this.bar([i, j, z0], [i, j, z1], w, c);
  }

  /** Rough rock face: the surface j = depth(i, z), lit by its own slope. mat gets (i, z, how flat the spot lies 0..1). */
  relief(i0: number, i1: number, z0: number, z1: (i: number) => number, depth: (i: number, z: number) => number, m: (i: number, z: number, flat: number) => number) {
    const { gx, gy } = this;
    this.zb = 0;
    // columns a quarter step apart, half a px tall samples, all measured down from the top of the column
    const n = Math.round((i1 - i0) * 4);
    const col = (k: number, top: number) => {
      const i = i0 + k / 4;
      const v = new Float32Array(Math.max(0, Math.ceil((top - z0) * 2)) + 4);
      for (let q = 0; q < v.length; q++) v[q] = depth(i, z0 + q / 2);
      return v;
    };
    const cols: Float32Array[] = [];
    const get = (k: number) => (cols[k] ??= col(k, Math.max(z1(i0 + k / 4), z1(i0 + (k - 2) / 4))));
    for (let k = 0; k < n; k++) {
      const i = i0 + k / 4;
      const v = get(k);
      const w = get(k + 2);
      for (let q = Math.floor((z1(i) - z0) * 2); q >= 0; q--) {
        const z = z0 + q / 2;
        const j = v[q];
        const di = (w[q] - j) * 2;
        const dz = ((v[q + 3] - j) / 1.5) * ZS;
        const c = m(i, z, Math.max(0, -dz / Math.sqrt(di * di + 1 + dz * dz)));
        if (c < 0) continue;
        this.normal(-di, 1, -dz);
        const x = Math.round((gx + 2 * (i - j)) * 2);
        const y = Math.round((gy + i + j - z) * 2);
        // small splat: slopes open gaps between neighbouring samples
        const h = Math.min(6, 2 + Math.ceil(Math.abs(dz)));
        for (let a = 0; a < 2; a++) for (let b = 0; b < h; b++) this.put(x + a, y - b, i - j, i + j, z, c);
      }
    }
  }
  /** Low pyramid-roof frustum over a rectangle, `inset` steps in on every side; mat(u, px down the slope). */
  hip(i: number, j: number, z: number, a: number, b: number, h: number, inset: number, m: Mat, cap: M = -1) {
    this.poly([[i, j + b, z], [i + a, j + b, z], [i + a - inset, j + b - inset, z + h], [i + inset, j + b - inset, z + h]], (u, _, zz) => m(u, z + h - zz));
    this.poly([[i + a, j, z], [i + a, j + b, z], [i + a - inset, j + b - inset, z + h], [i + a - inset, j + inset, z + h]], (_, v, zz) => m(v, z + h - zz));
    this.poly([[i, j, z], [i + a, j, z], [i + a - inset, j + inset, z + h], [i + inset, j + inset, z + h]], (u, _, zz) => m(u, z + h - zz));
    this.poly([[i, j, z], [i, j + b, z], [i + inset, j + b - inset, z + h], [i + inset, j + inset, z + h]], (_, v, zz) => m(v, z + h - zz));
    if (cap !== -1) this.flat(i + inset, j + inset, a - 2 * inset, b - 2 * inset, z + h, cap);
  }

  /** Light the scene and copy it to the canvas. */
  flush(ctx: C2) {
    const { W, HT, S, C, N, H, Lo, hw, hh, gx, gy, zTop } = this;
    const img = ctx.createImageData(W, HT);
    const out = new Uint32Array(img.data.buffer);
    // is there something solid at this point?
    const full = (i: number, j: number, z: number, under: number) => {
      const hi = Math.floor(2 * (i + PAD));
      const hj = Math.floor(2 * (j + PAD));
      if (hi < 0 || hj < 0 || hi >= hw || hj >= hh) return false;
      const k = hj * hw + hi;
      return H[k] > z && Lo[k] - under < z;
    };
    const di = (L[0] / LH) * 0.5;
    const dj = (L[1] / LH) * 0.5;
    const dz = ((L[2] * ZS) / LH) * 0.5;
    for (let r = 0; r < HT; r++)
      for (let p = 0; p < W; p++) {
        const k = r * W + p;
        const s = S[k];
        if (s < -1e8) continue;
        const Y = (r + 0.5) / 2 - gy;
        const D = ((p + 0.5) / 2 - gx) / 2;
        const q = (s + Y) / 2;
        const z = (s - Y) / 2;
        const n = N[k];
        const ni = ((n >> 16) - 100) / 100;
        const nj = (((n >> 8) & 255) - 100) / 100;
        const nz = ((n & 255) - 100) / 100;
        const i = (q + D) / 2 + ni * 0.8;
        const j = (q - D) / 2 + nj * 0.8;
        const zz = z + nz * 1.6;
        let lit = L[0] * ni + L[1] * nj + L[2] * nz;
        let dark = false;
        if (lit > 0.05) {
          let a = i;
          let b = j;
          for (let h = zz + 1; h < zTop; h += dz) {
            a += di;
            b += dj;
            if (full(a, b, h + 1.5, 0)) {
              dark = true;
              break;
            }
          }
        } else lit = 0;
        if (dark) lit = 0;
        let f = 0.65 + 0.1 * Math.max(0, nz) + 0.05 * Math.max(0, ni) + 0.09 * Math.max(0, nj) + 0.46 * lit;
        // inner corners and the foot of tall walls get less sky
        let occ = 0;
        const zo = zz + 2;
        if (full(i + 1.4, j, zo, 6)) occ++;
        if (full(i - 1.4, j, zo, 6)) occ++;
        if (full(i, j + 1.4, zo, 6)) occ++;
        if (full(i, j - 1.4, zo, 6)) occ++;
        f -= occ * 0.045;
        f = Math.round(f * 22) / 22;
        // a dark contour where something else stands in front
        const e = s + 4;
        if (S[k + 1] > e || S[k - 1] > e || S[k + W] > e || S[k - W] > e) f *= 0.72;
        const c = mul(C[k], f);
        const R = (c >> 16) & 255;
        const G = (c >> 8) & 255;
        const B = c & 255;
        out[k] = dark || lit === 0 ? 0xff000000 | (Math.min(255, B + 7) << 16) | (G << 8) | (R * 0.97) : 0xff000000 | ((B * 0.97) << 16) | (G << 8) | Math.min(255, R + 3);
      }
    ctx.putImageData(img, 0, 0);
  }
}

/** A one-frame landmark modelled as a scene. */
export const model = (a: number, b: number, draw: (s: Scene) => void): LandmarkSprite =>
  prop(a, b, (ctx, gx, gy) => {
    const s = new Scene(ctx.canvas.width, ctx.canvas.height, gx, gy, a, b);
    draw(s);
    s.flush(ctx);
  });

// ---------------------------------------------------------------- profiles for rev

const arc = (n: number, f: (t: number) => [number, number]) => Array.from({ length: n + 1 }, (_, k) => f(k / n));
/** Dome of radius r, h px high; `tip` > 0 draws the crown up to a point. */
export const domeP = (r: number, h: number, tip = 0): [number, number][] =>
  arc(18, (t) => {
    const a = (t * Math.PI) / 2;
    return [r * Math.cos(a) ** (1 + tip * 0.35), h * (Math.sin(a) * (1 - tip * 0.25) + tip * 0.25 * t * t)];
  });
/** Bulbous dome: narrow foot, widest a third of the way up, pointed crown. */
export const bulbP = (r: number, h: number, foot = 0.8, tip = 1): [number, number][] =>
  arc(26, (t) => {
    const w = 0.34;
    if (t < w) return [r * (foot + (1 - foot) * Math.sin(((t / w) * Math.PI) / 2)), h * t];
    // full shoulders that sweep up into the point
    const u = (t - w) / (1 - w);
    const k = 0.9 - 0.14 * tip;
    const f = (v: number) => (1 - v * v) ** (0.6 + 0.16 * tip);
    return [r * (u < k ? f(u) : f(k) * (1 - (u - k) / (1 - k)) ** (1 + 0.6 * tip)), h * t];
  });
export const coneP = (r: number, h: number): [number, number][] => [[r, 0], [0, h]];
export const ballP = (r: number, h: number): [number, number][] => arc(12, (t) => [r * Math.sin(t * Math.PI), (h * (1 - Math.cos(t * Math.PI))) / 2]);

/** Russian onion: narrow neck, wide belly, long drawn-out point; smaller k = fuller shoulders. */
export const onionP = (r: number, h: number, foot = 0.72, k = 0.85): [number, number][] =>
  arc(28, (t) => (t < 0.28 ? [r * (foot + (1 - foot) * Math.sin(((t / 0.28) * Math.PI) / 2)), h * t] : [r * ((1 + Math.cos(((t - 0.28) / 0.72) * Math.PI)) / 2) ** k, h * t]));

// ---------------------------------------------------------------- materials

/** 64 x 64 random lattice, wrapped. */
const LAT = Float32Array.from({ length: 4096 }, (_, k) => (h2(k & 63, k >> 6, 77) % 1024) / 1023);
/** Smooth value noise 0..1. */
export function noise(x: number, y: number, seed = 1): number {
  const a = Math.floor(x);
  const b = Math.floor(y);
  const f = x - a;
  const g = y - b;
  const u = f * f * (3 - 2 * f);
  const v = g * g * (3 - 2 * g);
  const i0 = (a + seed * 17) & 63;
  const i1 = (i0 + 1) & 63;
  const j0 = ((b + seed * 29) & 63) << 6;
  const j1 = (j0 + 64) & 4095;
  return (LAT[i0 + j0] * (1 - u) + LAT[i1 + j0] * u) * (1 - v) + (LAT[i0 + j1] * (1 - u) + LAT[i1 + j1] * u) * v;
}

const frac = (v: number) => v - Math.floor(v);
/** Cut stone in courses: blocks vary a little, joints are thin. */
export function ashlar(c: number, seed = 1, h = 3, w = 2.4, vary = 0.07, joint = 0.9): Mat {
  return (u, z) => {
    const row = Math.floor(z / h);
    const x = u / w + (row & 1) * 0.5;
    const n = h2(Math.floor(x), row, seed) % 17;
    const p = h2(Math.floor(u / 6), Math.floor(z / 13), seed + 9) % 7; // weathered patches
    let f = 1 + ((n - 9) / 9) * vary + (p === 0 ? -0.05 : p === 1 ? 0.03 : 0);
    if (frac(z / h) * h < 0.5) f *= joint;
    else if (frac(x) * w < 0.25) f *= (1 + joint) / 2;
    return mul(c, f);
  };
}
/** Smooth plaster or marble with faint panels and stains. */
export function plain(c: number, seed = 1, vary = 0.03): Mat {
  return (u, z) => {
    const n = h2(Math.floor(u / 3), Math.floor(z / 6), seed) % 9;
    return mul(c, n === 0 ? 1 - vary : n === 1 ? 1 + vary : 1);
  };
}
export function brickwork(c: number, seed = 1): Mat {
  return (u, z) => {
    const row = Math.floor(z);
    const n = h2(Math.floor(u * 1.5 + (row & 1) * 0.5), row, seed) % 11;
    return mul(c, n === 0 ? 0.82 : n === 1 ? 1.12 : n < 5 ? 0.94 : 1);
  };
}
/** Layers of two colours. */
export const courses = (a: number, b: number, ha: number, hb: number, seed = 1): Mat => {
  const m = ashlar(a, seed, ha + hb, 2.6);
  return (u, z) => (frac(z / (ha + hb)) * (ha + hb) < hb ? b : m(u, z));
};
/** Lead or copper sheets with standing seams `p` steps apart. */
export const seams = (c: number, p = 1.6): Mat => (u, z) => {
  const x = frac(u / p) * p;
  return mul(c, x < 0.25 ? 0.84 : x < 0.5 ? 1.1 : h2(Math.floor(u / p), Math.floor(z / 9), 3) % 5 === 0 ? 0.95 : 1);
};
/** Rows of clay tiles or slates; z = px down the slope. */
export const tiles = (c: number, seed = 1, h = 1.5): Mat => (u, z) => {
  const row = Math.floor(z / h);
  const n = h2(Math.floor(u * 1.4 + (row & 1) * 0.5), row, seed) % 13;
  return mul(c, frac(z / h) * h < 0.5 ? 0.8 : n < 2 ? 0.86 : n < 4 ? 1.1 : n < 7 ? 0.95 : 1);
};
/** Ribs all the way round a dome. */
export const ribs = (c: number, n: number, z1 = 1e9, lo = 0.85, hi = 1.09): Mat => (az, z) => {
  const a = frac(az * n);
  return mul(c, z > z1 ? 1 : a < 0.2 ? lo : a > 0.82 ? hi : 1);
};
export const paving = (c: number, s = 4, seed = 1): Mat => (i, j) => {
  const n = h2(Math.floor(i / s), Math.floor(j / s), seed) % 7;
  return mul(c, frac(i / s) * s < 0.25 || frac(j / s) * s < 0.25 ? 0.9 : n < 2 ? 0.96 : n === 2 ? 1.05 : 1);
};
export const lawn = (c = 0x7fa653, seed = 1): Mat => (i, j) => {
  const n = h2(Math.floor(i * 2), Math.floor(j * 2), seed) % 9;
  return mul(c, n === 0 ? 0.86 : n === 1 ? 1.12 : 1);
};
export const water = (c = 0x4aa3cf, seed = 1): Mat => (i, j) => {
  const n = h2(Math.floor(i * 0.7 + j * 0.7), Math.floor((i - j) * 0.45), seed) % 11;
  return mul(c, n === 0 ? 1.4 : n < 3 ? 1.14 : n < 5 ? 0.9 : 1);
};

/** Paint layers over a base; a layer returns -1 where it is empty. */
export const over = (base: M, ...ls: Mat[]): Mat => (u, z) => {
  for (let k = ls.length - 1; k >= 0; k--) {
    const c = ls[k](u, z);
    if (c >= 0) return c;
  }
  return typeof base === 'number' ? base : base(u, z);
};
/** Only between u0 and u1 (and z0..z1). */
export const within = (u0: number, u1: number, m: M, z0 = -1e9, z1 = 1e9): Mat => (u, z) => (u >= u0 && u < u1 && z >= z0 && z < z1 ? (typeof m === 'number' ? m : m(u, z)) : -1);
export const band = (z0: number, z1: number, c: number): Mat => (_, z) => (z >= z0 && z < z1 ? (z > z1 - 0.55 ? mul(c, 1.12) : z < z0 + 0.55 ? mul(c, 0.8) : c) : -1);

interface Win {
  /** Centre of one opening and the pitch between openings (0 = a single one). */
  o: number;
  p?: number;
  /** Range of the wall that has openings. */
  a?: number;
  b?: number;
  /** Half width (steps), sill and springing height (px). */
  w: number;
  z0: number;
  zs: number;
  /** round, pointed, square, ogee */
  k?: 'r' | 'p' | 'q' | 'o';
  /** Glass and frame colours; frame width in steps. */
  g?: number;
  f?: number;
  fw?: number;
  /** Mullion / glazing bars. */
  bars?: boolean;
}
const reach = (k: Win['k'], w: number, v: number) => {
  if (v <= 0) return w;
  const t = v / (w * ZS);
  if (k === 'q') return -1;
  if (k === 'p') return t < 1.75 ? w * (1 - (t / 1.75) ** 1.7) : -1;
  if (k === 'o') return t < 1.5 ? (t < 0.75 ? w * Math.sqrt(1 - (t / 1.05) ** 2) : w * 0.7 * ((1.5 - t) / 0.75) ** 1.3) : -1;
  return t < 1 ? w * Math.sqrt(1 - t * t) : -1;
};
/** A row of openings with a frame, a shaded head and a lit reveal. */
export function win(o: Win): Mat {
  const g = o.g ?? 0x3b4658;
  const fw = o.fw ?? 0.35;
  return (u, z) => {
    if (u < (o.a ?? -1e9) || u >= (o.b ?? 1e9)) return -1;
    if (z < o.z0 - fw * ZS || z > o.zs + (o.w + fw) * ZS * 1.9) return -1;
    const d = o.p ? u - o.o - Math.round((u - o.o) / o.p) * o.p : u - o.o;
    if (o.p && o.a !== undefined && (u - d - o.w < o.a || u - d + o.w > (o.b ?? 1e9))) return -1;
    if (z >= o.z0 && Math.abs(d) < reach(o.k, o.w, z - o.zs)) {
      if (o.bars && (Math.abs(d) < 0.13 || (o.w > 1.2 && Math.abs(Math.abs(d) - o.w / 2) < 0.13))) return mul(g, 1.45);
      const top = reach(o.k, o.w, z + 1.2 - o.zs);
      if (d > 0 ? d > top - 0.3 : -d > top) return mul(g, 0.7);
      return z < o.z0 + (o.zs - o.z0) * 0.45 ? mul(g, 1.13) : g;
    }
    if (o.f !== undefined && Math.abs(d) < reach(o.k, o.w + fw, z - o.zs)) return z < o.z0 ? mul(o.f, 1.1) : o.f;
    return -1;
  };
}
/** Open arcade: dark inside, a paler floor line, round columns between. */
export function arcade(o: Win & { c: number }): Mat {
  const inside = win({ ...o, g: 0x4a4238, f: o.f });
  const p = o.p ?? 4;
  return (u, z) => {
    if (u < (o.a ?? -1e9) || u >= (o.b ?? 1e9)) return -1;
    const d = u - o.o - Math.round((u - o.o) / p) * p;
    const col = p / 2 - Math.abs(d);
    if (z < o.zs && z >= o.z0 && col < p / 2 - o.w + 0.02) return z > o.zs - 1.2 || z < o.z0 + 1 ? mul(o.c, 1.08) : mul(o.c, d < 0 ? 0.94 : 1.06);
    return inside(u, z);
  };
}
/** Raised strips (pilasters, buttress strips) with a lit and a shaded edge. */
export const strips = (o: number, p: number, w: number, z0: number, z1: number, c: number): Mat => (u, z) => {
  if (z < z0 || z >= z1) return -1;
  const d = u - o - Math.round((u - o) / p) * p;
  if (Math.abs(d) > w) return d > w && d < w + 0.3 ? mul(c, 0.72) : -1;
  return d < -w + 0.26 ? mul(c, 1.1) : c;
};
/** Round (or rose) window: rings and spokes of coloured glass. */
export const rose = (cu: number, cz: number, r: number, f: number, g1 = 0x3b5998, g2 = 0x8e4a9e): Mat => (u, z) => {
  const x = u - cu;
  const y = (z - cz) / ZS;
  const d = Math.hypot(x, y) / r;
  if (d > 1.18) return -1;
  if (d > 1) return mul(f, x + y > 0 ? 1.1 : 0.85);
  if (d < 0.18) return f;
  const a = frac((Math.atan2(y, x) / (2 * Math.PI)) * (d > 0.6 ? 16 : 8));
  if (r > 1.6 && (a < 0.24 || Math.abs(d - 0.6) < 0.07)) return f;
  return d > 0.6 ? g1 : g2;
};

// ---------------------------------------------------------------- common parts

const GOLD = 0xe8b93a;
export function finial(s: Scene, i: number, j: number, z: number, h: number, c = GOLD) {
  s.rod(i, j, z - 1, z + h, 0.5, c);
  s.rod(i, j, z + h * 0.25, z + h * 0.42, 1.5, mul(c, 1.15));
  s.rod(i, j, z + h * 0.6, z + h * 0.7, 1, c);
  s.rod(i, j, z + h, z + h + 1, 1.5, c);
}
export function cross(s: Scene, i: number, j: number, z: number, h: number, c = GOLD, bars = 1) {
  s.rod(i, j, z - 1, z + h, h > 7 ? 1 : 0.5, c);
  const w = h * 0.13;
  s.bar([i, j + w, z + h * 0.68], [i, j - w, z + h * 0.68], 0.5, mul(c, 1.1));
  if (bars > 1) s.bar([i, j + w * 0.6, z + h * 0.85], [i, j - w * 0.6, z + h * 0.85], 0.5, c);
}
export function tree(s: Scene, i: number, j: number, z: number, r: number, c = 0x5f8f3e, seed = 1) {
  s.rod(i, j, z, z + r * 2, 1, 0x5d4030);
  s.rev(i, j, z + r * 1.1, ballP(r, r * 4), (az, y) => {
    const n = h2(Math.floor(az * r * 9), Math.floor(y / 1.5), seed) % 8;
    return n === 0 ? -1 : mul(c, n < 3 ? 0.78 : n > 5 ? 1.12 : 0.94);
  });
}
export function cypress(s: Scene, i: number, j: number, z: number, r: number, h: number, seed = 1) {
  s.rev(i, j, z, [[r * 0.7, 0], [r, h * 0.25], [r * 0.7, h * 0.65], [0, h]], (az, y) => {
    const n = h2(Math.floor(az * r * 10), Math.floor(y / 2), seed) % 8;
    return mul(0x3f6b3a, n < 2 ? 0.75 : n > 5 ? 1.15 : 1);
  });
}
/** Shallow fluting for a slender shaft, with a joint every few courses. */
export const flutes = (c: number, n: number): Mat => (az, z) => mul(c, frac(z / 7) * 7 < 0.5 ? 0.88 : Math.floor(az * n * 2) & 1 ? 0.95 : 1.02);
/** Open octagonal kiosk on columns with a small domed roof (ablution fountain). */
export function ngonRing(s: Scene, i: number, j: number, z: number, r: number, h: number, top: number, c: number, lead: number) {
  s.ngon(i, j, z, [[r, 0], [r, h]], 8, 1 / 16, over(plain(c, 2), win({ o: 0, w: r * 0.27, z0: 0.6, zs: h - 3, g: 0x51483c, f: mul(c, 1.08), fw: 0.15 })));
  s.rev(i, j, z + h, [[r * 1.18, 0], ...domeP(r * 0.95, top, 0.3).map(([a, b]) => [a, b + 0.6] as [number, number])], ribs(lead, 16));
  finial(s, i, j, z + h + top, 2.5);
}
/** Wall slab facing +X or +Y with its outer face at `at`, `d` steps thick. */
export function slab(s: Scene, ax: 'x' | 'y', at: number, u0: number, u1: number, z0: number, z1: number, d: number, m: M, top: M, side: M = m) {
  if (ax === 'x') s.box(at - d, u0, z0, d, u1 - u0, z1 - z0, top, m, side);
  else s.box(u0, at - d, z0, u1 - u0, d, z1 - z0, top, side, m);
}
/** Glazed tile mosaic: a small repeating lattice in three colours. */
export const mosaic = (a: number, b: number, c: number, p = 2): Mat => (u, z) => {
  const x = Math.floor(u * 4);
  const y = Math.floor(z * 2);
  const q = Math.round(p * 4);
  const m = (((x % q) + q) % q) - q / 2;
  const n = (((y % q) + q) % q) - q / 2;
  const d = Math.abs(m) + Math.abs(n);
  return d < q * 0.16 ? c : Math.abs(d - q * 0.5) < 0.8 ? b : a;
};
/** Deep pointed niche in a framed portal, with a stalactite hood and a door at the back. */
export function iwan(cu: number, w: number, z0: number, zs: number, inside: number, door = 0x4a3626, frame = -1): Mat {
  const open = win({ o: cu, w, z0, zs, k: 'p', g: inside, f: frame < 0 ? undefined : frame, fw: 0.4 });
  const d = win({ o: cu, w: w * 0.34, z0, zs: z0 + (zs - z0) * 0.42, k: 'p', g: door, f: mul(inside, 1.18), fw: 0.3 });
  return (u, z) => {
    const c = open(u, z);
    if (c < 0 || c === frame || (z < z0)) return c;
    const q = d(u, z);
    if (q >= 0) return q;
    if (z > zs) return mul(inside, (Math.floor(u * 2) + Math.floor(z)) & 1 ? 0.72 : 0.86);
    return Math.abs(u - cu) > w * 0.62 ? mul(inside, u > cu ? 0.78 : 1.06) : mul(inside, 0.92);
  };
}
/** Domed kiosk on slim columns (chattri). */
export function chattri(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number, top = c, dh = r * 2.6) {
  s.ngon(i, j, z, [[r, 0], [r, h]], 8, 1 / 16, over(c, win({ o: 0, w: r * 0.29, z0: h * 0.12, zs: h * 0.62, g: mul(c, 0.42), k: 'o' })));
  s.ngon(i, j, z + h, [[r * 1.3, 0], [r * 1.02, 0.9]], 8, 1 / 16, mul(c, 0.98), c);
  s.rev(i, j, z + h + 0.8, bulbP(r * 0.98, dh, 0.9), top);
  finial(s, i, j, z + h + dh, r * 0.9 + 1);
}
export function palm(s: Scene, i: number, j: number, z: number, h: number, seed = 1) {
  s.rod(i, j, z, z + h, 1, 0x8a6a48);
  for (let k = 0; k < 9; k++) {
    const a = ((k + (seed % 3) / 3) / 9) * Math.PI * 2;
    const r = 2.1 + (h2(k, seed) % 5) * 0.14;
    const m: Pt = [i + Math.cos(a) * r * 0.55, j + Math.sin(a) * r * 0.55, z + h + 2.4];
    const c = k & 1 ? 0x4f8a3c : 0x67a34a;
    s.bar([i, j, z + h], m, 1, c);
    s.bar(m, [i + Math.cos(a) * r, j + Math.sin(a) * r, z + h - 1.2], 0.5, mul(c, 0.85));
  }
}

// ---------------------------------------------------------------- classical and church parts

/** One column with base and capital. */
export function column(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number, cap = c) {
  s.rev(i, j, z, [[r * 1.35, 0], [r * 1.35, 0.8], [r, 1.2], [r * 0.88, h - 2], [r * 1.4, h - 0.8], [r * 1.4, h]], (_, y) => (y > h - 2 ? cap : c));
}
/** Columned porch with a pediment, front toward +X or +Y at `at`; n columns across. */
export function portico(s: Scene, ax: 'x' | 'y', at: number, cu: number, w: number, z: number, h: number, depth: number, n: number, c: number, roof: number, o: { r?: number; ped?: number; col?: number; steps?: number; back?: M } = {}) {
  const r = o.r ?? 0.62;
  const st = o.steps ?? 4;
  const bx = (d0: number, d1: number, u0: number, u1: number, z0: number, zh: number, top: M, m: M) => (ax === 'x' ? s.box(at - d1, u0, z0, d1 - d0, u1 - u0, zh, top, m) : s.box(u0, at - d1, z0, u1 - u0, d1 - d0, zh, top, m));
  for (let k = 0; k < st; k++) bx(-(st - k) * 0.75, 0, cu - w - 0.6, cu + w + 0.6, z - st + k - 0.01, 1, mul(c, 1.03), mul(c, 0.96));
  if (o.back) slab(s, ax, at - depth + 0.2, cu - w, cu + w, z, z + h, 0.3, o.back, c);
  s.flat(...((ax === 'x' ? [at - depth, cu - w, depth, 2 * w] : [cu - w, at - depth, 2 * w, depth]) as [number, number, number, number]), z + 0.02, mul(c, 0.9));
  for (let k = 0; k < n; k++) {
    const u = cu - w + r * 1.6 + ((2 * w - 3.2 * r) * k) / (n - 1);
    if (ax === 'x') column(s, at - r * 1.6, u, z, r, h, o.col ?? c, c);
    else column(s, u, at - r * 1.6, z, r, h, o.col ?? c, c);
  }
  bx(0, depth, cu - w, cu + w, z + h, 4, mul(roof, 1), over(c, band(z + h + 2.6, z + h + 4, mul(c, 1.06)), band(z + h + 1.8, z + h + 2.4, mul(c, 0.84))));
  const ped = o.ped ?? w * 0.55;
  if (ped > 0) {
    const face: Mat = (u, y) => {
      const e = 1 - Math.abs(u - cu) / w - (y - z - h - 4) / ped;
      return e < 0.13 || y < z + h + 5 ? mul(c, 1.06) : h2(Math.floor(u * 1.5), Math.floor(y / 1.5), 4) % 3 ? mul(c, 0.8) : mul(c, 0.96);
    };
    if (ax === 'x') s.gable(at - depth, cu - w, z + h + 4, depth, 2 * w, ped, seams(roof, 1.6), face, false, 0.25);
    else s.gable(cu - w, at - depth, z + h + 4, 2 * w, depth, ped, seams(roof, 1.6), face, true, 0.25);
  }
}
/** Drum ringed with columns. */
export function peristyle(s: Scene, i: number, j: number, z: number, r: number, h: number, n: number, c: number, o: { cr?: number; gap?: number; col?: number; g?: number } = {}) {
  const cr = o.cr ?? 0.45;
  const R = r + (o.gap ?? 1.4);
  s.rev(i, j, z, [[R + cr * 1.6, 0], [R + cr * 1.6, 2]], mul(c, 0.96), undefined, mul(c, 0.9));
  s.rev(i, j, z, [[r, 2], [r, h]], (az, y) => (((az * n) % 1) > 0.3 && ((az * n) % 1) < 0.72 && y > h * 0.3 && y < h * 0.82 ? o.g ?? 0x46525e : mul(c, 0.97)));
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.02) / n) * Math.PI * 2;
    if (Math.cos(a) + Math.sin(a) > -0.75) column(s, i + Math.cos(a) * R, j + Math.sin(a) * R, z + 2, cr, h - 4, o.col ?? c, c);
  }
  s.rev(i, j, z, [[R + cr * 1.6, h - 2], [R + cr * 1.6, h - 0.6], [R + cr * 2.2, h - 0.4], [R + cr * 2.2, h + 0.4]], c, undefined, mul(c, 0.95));
}
export function lantern(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number, roof: number, cr = 7, gold = 0xe8b93a) {
  s.rev(i, j, z, [[r * 1.35, 0], [r * 1.35, 1], [r, 1], [r, h]], (az, y) => (y > 1.5 && y < h - 1.5 && Math.floor(az * 16) & 1 ? 0x4a525a : c), undefined, c);
  s.rev(i, j, z + h, [[r * 1.3, 0], [r * 0.9, r * 1.2], [r * 0.3, r * 2.6], [0, r * 3.4]], ribs(roof, 10));
  s.rev(i, j, z + h + r * 3.2, ballP(r * 0.32, r * 1.2), gold);
  if (cr) cross(s, i, j, z + h + r * 4, cr, gold);
}
/** Needle on a square foot, with crockets: pinnacle of a buttress. */
export function pinnacle(s: Scene, i: number, j: number, z: number, h: number, r: number, c: number) {
  s.ngon(i, j, z, [[r, 0], [r, h * 0.35], [r * 1.25, h * 0.36], [r * 1.1, h * 0.42], [0, h]], 4, 1 / 8, (_, y) => (y > h * 0.42 && Math.floor(y) % 3 === 0 ? mul(c, 0.8) : c));
}
/** Stone spire with crocketed edges and rows of small openings. */
export function spire(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number, open = 0, n = 8) {
  s.ngon(i, j, z, [[r, 0], [0, h]], n, 1 / 16, (u, y) => {
    const w = r * (1 - y / h) * Math.sin(Math.PI / n);
    if (Math.abs(u) > w - 0.22) return mul(c, Math.floor(y / 1.6) & 1 ? 1.14 : 0.84);
    if (open && w > 0.5 && y % open > open * 0.3 && y % open < open * 0.72 && Math.abs(Math.abs(u) - w * 0.42) < w * 0.24) return mul(c, 0.42);
    return y % 5 < 0.5 ? mul(c, 0.88) : c;
  });
}
export const statueRow = (s: Scene, ax: 'x' | 'y', at: number, a: number, b: number, n: number, z: number, c: number, h = 5) => {
  for (let k = 0; k < n; k++) {
    const u = a + ((b - a) * k) / (n - 1);
    const [i, j] = ax === 'x' ? [at, u] : [u, at];
    s.rod(i, j, z, z + h * 0.72, 1.5, c);
    s.rod(i, j, z + h * 0.7, z + h, 1, mul(c, 1.05));
  }
};
