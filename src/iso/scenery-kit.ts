/**
 * Small solid modeller for scenery props. Shapes (boxes, ellipsoids, tubes, rods, lofted meshes, free
 * solids) are written into a depth buffer on the fine pixel grid and lit together at the end: flat
 * tones from the surface normal, shadows cast between the parts, creases darkened, front edges
 * caught by the light. i runs down-right, j down-left, z up in px (as in raster.ts).
 */
import { RES, canvas, h2, hiCanvas, outline, shade, type C2 } from './raster';

export interface KitSprite {
  frames: HTMLCanvasElement[];
  fps: number;
  gx: number;
  gy: number;
}
export type V3 = [number, number, number];
/** What a material sees: the point, the face (0 top, 1 toward +X, 2 toward +Y) and local (u, v). */
export interface Hit { i: number; j: number; z: number; f: number; u: number; v: number; ni: number; nj: number; nz: number }
/** A colour, or a function giving one per pixel (null = hole). A leading "!" means it glows. */
type Paint = (h: Hit) => string;
export type Mat = string | ((h: Hit) => string | null);
interface Opt {
  /** Polished: catches a white highlight. */
  gloss?: boolean;
  /** See-through share of the colour under it (draw glass last). */
  alpha?: number;
  /** Rotation about the vertical axis (radians). */
  yaw?: number;
  /** Width of a rounded edge on boxes (steps). */
  soft?: number;
  /** Keep only points where this is true. */
  keep?: (i: number, j: number, z: number) => boolean;
}

/** px of height that look as long as one step. */
export const ZS = 2.45;
const L = [0.563, -0.05, 0.825];
const HALF = [0.634, 0.304, 0.713];
const rgbCache = new Map<string, number>();
function rgb(c: string): number {
  let v = rgbCache.get(c);
  if (v === undefined) {
    const s = c[0] === '!' ? c.slice(1) : c;
    v = parseInt(s.slice(1), 16) + (c[0] === '!' ? 0x1000000 : 0);
    rgbCache.set(c, v);
  }
  return v;
}

let cap = 0;
let Z = new Float32Array(0);
let N = new Float32Array(0);
let C = new Uint32Array(0);
let A = new Uint8Array(0);
let G = new Uint8Array(0);

const hit: Hit = { i: 0, j: 0, z: 0, f: 0, u: 0, v: 0, ni: 0, nj: 0, nz: 1 };

export class Kit {
  readonly W: number;
  readonly H: number;
  private late: ((ctx: C2) => void)[] = [];
  constructor(w: number, h: number, readonly gx: number, readonly gy: number) {
    this.W = w * RES;
    this.H = h * RES;
    const n = this.W * this.H;
    if (n > cap) {
      cap = n;
      Z = new Float32Array(n);
      N = new Float32Array(n * 3);
      C = new Uint32Array(n);
      A = new Uint8Array(n);
      G = new Uint8Array(n);
    }
    Z.fill(-1e6, 0, n);
    A.fill(0, 0, n);
    G.fill(0, 0, n);
  }
  /** Screen point (logical px) of (i, j, z). */
  at(i: number, j: number, z = 0) {
    return { x: this.gx + 2 * (i - j), y: this.gy + i + j - z };
  }
  /** Draw on top of the finished, lit picture. */
  after(fn: (ctx: C2) => void) {
    this.late.push(fn);
  }
  private put(k: number, z: number, i: number, j: number, m: Mat, o?: Opt) {
    if (z <= Z[k] - 1e-3) return;
    if (o?.keep && !o.keep(i, j, z)) return;
    hit.i = i;
    hit.j = j;
    hit.z = z;
    const c = typeof m === 'string' ? m : m(hit);
    if (c === null) return;
    const v = rgb(c);
    if (o?.alpha !== undefined) {
      const a = o.alpha;
      if (!A[k]) {
        C[k] = v | 0x1000000;
        A[k] = Math.round(a * 255);
        return;
      }
      const old = C[k];
      const mix = (s: number) => Math.round(((old >> s) & 255) * (1 - a) + ((v >> s) & 255) * a) << s;
      C[k] = mix(16) | mix(8) | mix(0) | (old & 0x1000000);
      return;
    }
    Z[k] = z;
    C[k] = v;
    A[k] = 255;
    G[k] = o?.gloss ? 1 : 0;
    N[k * 3] = hit.ni;
    N[k * 3 + 1] = hit.nj;
    N[k * 3 + 2] = hit.nz;
  }
  /** Visit the fine pixels of a screen rectangle (relative to the anchor); fn gets i and j on the floor plane. */
  private scan(x0: number, y0: number, x1: number, y1: number, fn: (k: number, i0: number, j0: number) => void) {
    const sx0 = Math.max(0, Math.floor((this.gx + x0) * RES));
    const sx1 = Math.min(this.W - 1, Math.ceil((this.gx + x1) * RES));
    const sy0 = Math.max(0, Math.floor((this.gy + y0) * RES));
    const sy1 = Math.min(this.H - 1, Math.ceil((this.gy + y1) * RES));
    for (let sy = sy0; sy <= sy1; sy++)
      for (let sx = sx0; sx <= sx1; sx++) {
        const d = ((sx + 0.5) / RES - this.gx) / 2;
        const s = (sy + 0.5) / RES - this.gy;
        fn(sy * this.W + sx, (s + d) / 2, (s - d) / 2);
      }
  }

  box(i: number, j: number, z: number, a: number, b: number, h: number, m: Mat, o?: Opt) {
    const e = o?.soft ?? 0;
    this.scan(2 * (i - j - b), i + j - z - h, 2 * (i + a - j), i + a + j + b - z, (k, i0, j0) => {
      const ti = i + a - i0;
      const tj = j + b - j0;
      const tz = (z + h) / 2;
      const t = Math.min(ti, tj, tz);
      if (t < i - i0 || t < j - j0 || t < z / 2) return;
      const pi = i0 + t;
      const pj = j0 + t;
      const pz = 2 * t;
      hit.ni = hit.nj = hit.nz = 0;
      if (t === tz) { hit.f = 0; hit.u = pi - i; hit.v = pj - j; hit.nz = 1; }
      else if (t === ti) { hit.f = 1; hit.u = pj - j; hit.v = pz - z; hit.ni = 1; }
      else { hit.f = 2; hit.u = pi - i; hit.v = pz - z; hit.nj = 1; }
      if (e) {
        hit.ni += Math.max(0, (pi - i - a + e) / e) * 0.9 - Math.max(0, (i + e - pi) / e) * 0.9;
        hit.nj += Math.max(0, (pj - j - b + e) / e) * 0.9 - Math.max(0, (j + e - pj) / e) * 0.9;
        hit.nz += Math.max(0, (pz - z - h + e * ZS) / (e * ZS)) * 0.9;
      }
      this.put(k, pz, pi, pj, m, o);
    });
  }

  /** Ellipsoid with radii ri, rj (steps) and rz (px). With `keep`, the inside of the shell shows where the front is cut. */
  ell(ci: number, cj: number, cz: number, ri: number, rj: number, rz: number, m: Mat, o?: Opt) {
    const R = Math.max(ri, rj);
    const ry = Math.hypot(1.42 * R, rz);
    const cs = Math.cos(o?.yaw ?? 0);
    const sn = Math.sin(o?.yaw ?? 0);
    const di = (cs + sn) / ri;
    const dj = (cs - sn) / rj;
    const dz = 2 / rz;
    const aa = di * di + dj * dj + dz * dz;
    this.scan(2 * (ci - cj) - 2.83 * R, ci + cj - cz - ry, 2 * (ci - cj) + 2.83 * R, ci + cj - cz + ry, (k, i0, j0) => {
      const x = i0 - ci;
      const y = j0 - cj;
      const oi = (cs * x + sn * y) / ri;
      const oj = (cs * y - sn * x) / rj;
      const oz = -cz / rz;
      const bb = oi * di + oj * dj + oz * dz;
      const q = bb * bb - aa * (oi * oi + oj * oj + oz * oz - 1);
      if (q < 0) return;
      const sq = Math.sqrt(q);
      for (const sg of [1, -1]) {
        const t = (-bb + sg * sq) / aa;
        if (o?.keep && !o.keep(i0 + t, j0 + t, 2 * t)) continue;
        const a = (oi + di * t) / ri;
        const b = (oj + dj * t) / rj;
        hit.ni = sg * (cs * a - sn * b);
        hit.nj = sg * (sn * a + cs * b);
        hit.nz = (sg * (oz + dz * t) * ZS) / rz;
        hit.f = 0;
        hit.u = a * ri;
        hit.v = b * rj;
        this.put(k, 2 * t, i0 + t, j0 + t, m, o);
        return;
      }
    });
  }

  /** Upright round tube or cone: radius r at the bottom, r2 at the top. u = angle 0..1, v = height; cap has f = 0. */
  tube(ci: number, cj: number, z: number, r: number, h: number, m: Mat, o?: Opt & { r2?: number }) {
    const r2 = o?.r2 ?? r;
    const R = Math.max(r, r2);
    const g = (r2 - r) / h;
    this.scan(2 * (ci - cj) - 2.83 * R, ci + cj - z - h - 1.42 * R, 2 * (ci - cj) + 2.83 * R, ci + cj - z + 1.42 * R, (k, i0, j0) => {
      const x = i0 - ci;
      const y = j0 - cj;
      const tc = (z + h) / 2;
      if ((x + tc) ** 2 + (y + tc) ** 2 <= r2 * r2) {
        hit.ni = hit.nj = 0; hit.nz = 1; hit.f = 0; hit.u = x + tc; hit.v = y + tc;
        this.put(k, z + h, i0 + tc, j0 + tc, m, o);
        return;
      }
      const w = r - g * z; // radius along the ray is w + 2 g t
      const aa = 2 - 4 * g * g;
      const bb = x + y - 2 * g * w;
      const q = bb * bb - aa * (x * x + y * y - w * w);
      if (q < 0) return;
      const t = (-bb + Math.sqrt(q)) / aa;
      const pz = 2 * t;
      if (pz < z || pz > z + h) return;
      const a = x + t;
      const b = y + t;
      const l = Math.hypot(a, b) || 1;
      hit.ni = a / l; hit.nj = b / l; hit.nz = -g * ZS; hit.f = 1;
      hit.u = (Math.atan2(b, a) / (2 * Math.PI) + 1) % 1; hit.v = pz - z;
      this.put(k, pz, i0 + t, j0 + t, m, o);
    });
  }

  /** Wheel or drum lying along an axis, centred at (i, j, z), radius r (steps), len steps wide. The visible cap has f = 0 and u, v = offset from its centre (steps). */
  wheel(axis: 'i' | 'j', i: number, j: number, z: number, r: number, len: number, m: Mat, o?: Opt) {
    const alongI = axis === 'i';
    const ca = (alongI ? i : j) - len / 2;
    const e = r + len;
    this.scan(2 * (i - j) - 2 * e, i + j - z - 2.9 * e, 2 * (i - j) + 2 * e, i + j - z + 2.9 * e, (k, i0, j0) => {
      const p0 = alongI ? i0 : j0; // along the axle
      const q0 = (alongI ? j0 : i0) - (alongI ? j : i); // across it
      const tc = ca + len - p0;
      const cu = q0 + tc;
      const cv = (2 * tc - z) / ZS;
      if (cu * cu + cv * cv <= r * r) {
        hit.ni = alongI ? 1 : 0; hit.nj = alongI ? 0 : 1; hit.nz = 0; hit.f = 0; hit.u = cu; hit.v = cv;
        this.put(k, 2 * tc, i0 + tc, j0 + tc, m, o);
        return;
      }
      const s = 2 / ZS;
      const v0 = -z / ZS;
      const aa = 1 + s * s;
      const bb = q0 + v0 * s;
      const d = bb * bb - aa * (q0 * q0 + v0 * v0 - r * r);
      if (d < 0) return;
      const t = (-bb + Math.sqrt(d)) / aa;
      const along = p0 + t - ca;
      if (along < 0 || along > len) return;
      const u = q0 + t;
      const v = v0 + s * t;
      hit.ni = alongI ? 0 : u / r; hit.nj = alongI ? u / r : 0; hit.nz = v / r; hit.f = 1; hit.u = Math.atan2(v, u); hit.v = along;
      this.put(k, 2 * t, i0 + t, j0 + t, m, o);
    });
  }

  /** Round rod between two points, radius r0 to r1 (steps). */
  rod(p: V3, q: V3, r0: number, m: Mat, r1 = r0, o?: Opt) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1], (q[2] - p[2]) / ZS);
    const n = Math.max(1, Math.ceil(len / Math.max(0.2, Math.min(r0, r1) * 0.45)));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const r = r0 + (r1 - r0) * t;
      this.ell(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, r, r, r * ZS, m, o);
    }
  }
  /** Rod through several points. */
  path(pts: V3[], r: number, m: Mat, o?: Opt) {
    for (let k = 1; k < pts.length; k++) this.rod(pts[k - 1], pts[k], r, m, r, o);
  }

  /** One splat of w x h fine px at a 3D point. */
  dot(i: number, j: number, z: number, w: number, h: number, c: string, n: V3 = [0.4, 0.3, 0.7], o?: Opt) {
    const sx = Math.round((this.gx + 2 * (i - j)) * RES - w / 2);
    const sy = Math.round((this.gy + i + j - z) * RES - h / 2);
    hit.ni = n[0]; hit.nj = n[1]; hit.nz = n[2];
    for (let y = Math.max(0, sy); y < Math.min(this.H, sy + h); y++) for (let x = Math.max(0, sx); x < Math.min(this.W, sx + w); x++) this.put(y * this.W + x, z, i, j, c, o);
  }
  /** Thin line (w fine px) between two points: wires, nets, rails. */
  wire(p: V3, q: V3, c: string, w = 1, o?: Opt) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(2 * (q[0] - p[0] - q[1] + p[1])), Math.abs(q[0] + q[1] - q[2] - p[0] - p[1] + p[2])) * RES));
    for (let k = 0; k <= n; k++) this.dot(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, p[2] + ((q[2] - p[2]) * k) / n, w, w, c, undefined, o);
  }

  /** Smooth skin over a grid of points: fn(u, v) with u, v in 0..1. The material gets the same u, v. */
  skin(nu: number, nv: number, fn: (u: number, v: number) => V3, m: Mat, o?: Opt) {
    const w = nu + 1;
    const pt: V3[] = [];
    for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) pt.push(fn(u / nu, v / nv));
    const nr: V3[] = pt.map((_, k) => {
      const u = k % w;
      const v = (k - u) / w;
      const a = pt[v * w + Math.min(nu, u + 1)];
      const b = pt[v * w + Math.max(0, u - 1)];
      const c = pt[Math.min(nv, v + 1) * w + u];
      const d = pt[Math.max(0, v - 1) * w + u];
      const e: V3 = [a[0] - b[0], a[1] - b[1], (a[2] - b[2]) / ZS];
      const g: V3 = [c[0] - d[0], c[1] - d[1], (c[2] - d[2]) / ZS];
      const n: V3 = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
      const l = Math.hypot(...n) || 1;
      const s = n[0] + n[1] + n[2] * 0.816 < 0 ? -l : l;
      return [n[0] / s, n[1] / s, n[2] / s];
    });
    const uv = (k: number): [number, number] => [(k % w) / nu, Math.floor(k / w) / nv];
    for (let v = 0; v < nv; v++)
      for (let u = 0; u < nu; u++) {
        const k = v * w + u;
        this.tri(pt, nr, uv, k, k + 1, k + w, m, o);
        this.tri(pt, nr, uv, k + 1, k + w + 1, k + w, m, o);
      }
  }
  private tri(pt: V3[], nr: V3[], uv: (k: number) => [number, number], ka: number, kb: number, kc: number, m: Mat, o?: Opt) {
    const X = (p: V3) => (this.gx + 2 * (p[0] - p[1])) * RES;
    const Y = (p: V3) => (this.gy + p[0] + p[1] - p[2]) * RES;
    const [a, b, c] = [pt[ka], pt[kb], pt[kc]];
    const [ax, ay, bx, by, cx, cy] = [X(a), Y(a), X(b), Y(b), X(c), Y(c)];
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(det) < 1e-6) return;
    const [ua, ub, uc] = [uv(ka), uv(kb), uv(kc)];
    const [na, nb, nc] = [nr[ka], nr[kb], nr[kc]];
    const x1 = Math.min(this.W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y1 = Math.min(this.H - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y <= y1; y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x <= x1; x++) {
        const p = ((by - cy) * (x + 0.5 - cx) + (cx - bx) * (y + 0.5 - cy)) / det;
        const q = ((cy - ay) * (x + 0.5 - cx) + (ax - cx) * (y + 0.5 - cy)) / det;
        const r = 1 - p - q;
        if (p < -0.002 || q < -0.002 || r < -0.002) continue;
        hit.ni = na[0] * p + nb[0] * q + nc[0] * r;
        hit.nj = na[1] * p + nb[1] * q + nc[1] * r;
        hit.nz = na[2] * p + nb[2] * q + nc[2] * r;
        hit.f = 0;
        hit.u = ua[0] * p + ub[0] * q + uc[0] * r;
        hit.v = ua[1] * p + ub[1] * q + uc[1] * r;
        this.put(y * this.W + x, a[2] * p + b[2] * q + c[2] * r, a[0] * p + b[0] * q + c[0] * r, a[1] * p + b[1] * q + c[1] * r, m, o);
      }
  }
  /** Flat four-cornered sheet; u runs p0 to p1, v runs p0 to p3. */
  quad(p0: V3, p1: V3, p2: V3, p3: V3, m: Mat, o?: Opt) {
    const mix = (u: number, v: number, c: number) => (p0[c] * (1 - u) + p1[c] * u) * (1 - v) + (p3[c] * (1 - u) + p2[c] * u) * v;
    this.skin(3, 3, (u, v) => [mix(u, v, 0), mix(u, v, 1), mix(u, v, 2)], m, o);
  }
  /**
   * Body lofted along +i or +j: each station is [position, half width, bottom z, top z, squareness 0..1].
   * u runs along the body (0..1 over the stations), v round it (0 = left side low ... 0.5 = top).
   */
  loft(axis: 'i' | 'j', mid: number, st: readonly (readonly [number, number, number, number, number?])[], m: Mat, o?: Opt & { nu?: number; nv?: number }) {
    const nv = o?.nv ?? 28;
    const nu = o?.nu ?? (st.length - 1) * 4;
    this.skin(nu, nv, (u, v) => {
      const s = u * (st.length - 1);
      const k = Math.min(st.length - 2, Math.floor(s));
      const t = s - k;
      const g = (c: number) => (st[k][c] ?? 0) * (1 - t) + (st[k + 1][c] ?? 0) * t;
      const an = v * 2 * Math.PI - Math.PI / 2;
      const pw = 1 - 0.75 * g(4);
      const cs = Math.sign(Math.cos(an)) * Math.abs(Math.cos(an)) ** pw;
      const sn = Math.sign(Math.sin(an)) * Math.abs(Math.sin(an)) ** pw;
      const x = g(0);
      const w = mid - g(1) * cs;
      const z = (g(2) + g(3)) / 2 + ((g(3) - g(2)) / 2) * sn;
      return axis === 'i' ? [x, w, z] : [w, x, z];
    }, m, o);
  }

  /** Turned shape: a profile of [z, radius] spun round the vertical axis; u = angle 0..1 (0 = +X), v = 0..1 up the profile. */
  turn(ci: number, cj: number, prof: readonly (readonly [number, number])[], m: Mat, o?: Opt & { sj?: number; nu?: number }) {
    const nv = (prof.length - 1) * (prof.length > 8 ? 1 : 3);
    this.skin(o?.nu ?? 28, nv, (u, v) => {
      const s = v * (prof.length - 1);
      const k = Math.min(prof.length - 2, Math.floor(s));
      const t = s - k;
      const r = prof[k][1] * (1 - t) + prof[k + 1][1] * t;
      return [ci + r * Math.cos(u * 2 * Math.PI), cj + r * Math.sin(u * 2 * Math.PI) * (o?.sj ?? 1), prof[k][0] * (1 - t) + prof[k + 1][0] * t];
    }, m, o);
  }

  /** Light everything and return the finished picture. */
  finish(): HTMLCanvasElement {
    const { W, H } = this;
    const img = new ImageData(W, H);
    const d = img.data;
    for (let y = 0, k = 0; y < H; y++)
      for (let x = 0; x < W; x++, k++) {
        if (!A[k]) continue;
        const c = C[k];
        let f = 1;
        let add = 0;
        if (c < 0x1000000) {
          const l0 = Math.hypot(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]) || 1;
          const ni = N[k * 3] / l0;
          const nj = N[k * 3 + 1] / l0;
          const nz = N[k * 3 + 2] / l0;
          const l = ni * L[0] + nj * L[1] + nz * L[2];
          f = 0.74 + 0.4 * Math.round(l * 7) / 7;
          const z = Z[k];
          // shadow: walk toward the light through the depth buffer
          if (l > 0.05) {
            for (let s = 1.2; s < 22; s += s < 6 ? 0.8 : 1.6) {
              const sx = x + Math.round(1.226 * s * RES);
              const sy = y - Math.round(1.508 * s * RES);
              if (sx >= W || sy < 0) break;
              const gap = Z[sy * W + sx] - (z + 2.021 * s);
              if (gap > 0.9 && gap < 14) { f *= 0.8; break; }
            }
          } else f *= 0.97;
          // creases: something close in front of this pixel
          let near = 0;
          if (x > 1 && Z[k - 1] - z > 2.2) near = 2;
          else if (x + 2 < W && Z[k + 1] - z > 2.2) near = 2;
          else if (y > 1 && Z[k - W] - z > 2.2) near = 2;
          else if (y + 2 < H && Z[k + W] - z > 2.2) near = 2;
          else if ((x > 2 && Z[k - 2] - z > 2.5) || (x + 3 < W && Z[k + 2] - z > 2.5) || (y + 3 < H && Z[k + 2 * W] - z > 2.5)) near = 1;
          if (near) f *= near === 2 ? 0.72 : 0.9;
          else if (y + 1 < H && A[k + W] && Math.abs(Z[k + W] - z) < 2.2) {
            // an upper surface turning over into a side: the edge catches light
            const b = (k + W) * 3;
            if (nz - N[b + 2] / (Math.hypot(N[b], N[b + 1], N[b + 2]) || 1) > 0.55) f *= 1.13;
          }
          if (z < 1.6) f *= 0.86;
          if (G[k]) {
            const s = ni * HALF[0] + nj * HALF[1] + nz * HALF[2];
            if (s > 0.985) add = 0.7;
            else if (s > 0.95) add = 0.28;
          }
        }
        for (let ch = 0; ch < 3; ch++) {
          const v0 = (c >> (16 - ch * 8)) & 255;
          let v = f > 1 ? v0 + (255 - v0) * (f - 1) * 0.9 : v0 * f;
          v += (255 - v) * add;
          d[k * 4 + ch] = v;
        }
        d[k * 4 + 3] = A[k];
      }
    const flat = canvas(W, H, (ctx) => ctx.putImageData(img, 0, 0));
    return hiCanvas(W / RES, H / RES, (ctx) => {
      ctx.drawImage(flat, 0, 0, W / RES, H / RES);
      for (const fn of this.late) fn(ctx);
    });
  }
}

type KitDraw = (k: Kit, f: number) => void;
/** Prop maker for a file: headroom above the footprint and side margin, as its rooms expect them; `foot` = extra room below. */
export const propMaker = (HMAX: number, margin: number, foot = 0) =>
  function prop(a: number, b: number, draw: KitDraw, frames = 1, fps = 1, outlined = true): KitSprite {
    const gx = 2 * b + margin;
    const gy = HMAX + 6;
    const list: HTMLCanvasElement[] = [];
    for (let f = 0; f < frames; f++) {
      const k = new Kit(2 * (a + b) + 2 * margin, a + b + HMAX + 12 + foot, gx, gy);
      draw(k, f);
      const c = k.finish();
      list.push(outlined ? outline(c, 0.45) : c);
    }
    return { frames: list, fps, gx, gy };
  };

// ---------------------------------------------------------------- materials

export const pick = <T,>(arr: readonly T[], n: number) => arr[Math.abs(Math.floor(n)) % arr.length];
/** Timber with grain along an axis; boards of `w` steps across it when given. */
export const wood = (c: string, grain: 'i' | 'j' | 'z' = 'i', w = 0): Paint => (h) => {
  const g = grain === 'i' ? h.i : grain === 'j' ? h.j : h.z / ZS;
  const x = grain === 'i' ? h.j + h.z / ZS : grain === 'j' ? h.i + h.z / ZS : h.i + h.j;
  const board = w ? Math.floor(x / w) : 0;
  if (w && x - board * w < 0.25) return shade(c, 0.62);
  const n = h2(Math.floor(x * 3), Math.floor((g + board * 3.7) / 5), board) % 9;
  return shade(c, [0.86, 0.93, 0.93, 1, 1, 1, 1, 1.06, 1.1][n]);
};
/** Speckled surface: stone, soil, cloth. */
export const grit = (c: string, amt = 0.08, s = 2): Paint => (h) => {
  const n = h2(Math.floor((h.i - h.j) * s), Math.floor((h.i + h.j - h.z) * s)) % 7;
  return n === 0 ? shade(c, 1 - amt) : n === 1 ? shade(c, 1 + amt) : c;
};
/** Smooth value noise, 0..1. */
export function noise(x: number, y: number, seed = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const e = (t: number) => t * t * (3 - 2 * t);
  const fx = e(x - xi);
  const fy = e(y - yi);
  const r = (a: number, b: number) => (h2(xi + a, yi + b, seed) % 1024) / 1023;
  return (r(0, 0) * (1 - fx) + r(1, 0) * fx) * (1 - fy) + (r(0, 1) * (1 - fx) + r(1, 1) * fx) * fy;
}
/** Cracked cells: distance from the seam between irregular cells of size 1 (0 = on the seam). */
export function cells(x: number, y: number, seed = 0): number {
  let a = 9;
  let b = 9;
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  for (let u = xi - 1; u <= xi + 1; u++)
    for (let v = yi - 1; v <= yi + 1; v++) {
      const hv = h2(u, v, seed);
      const d = Math.hypot(u + (hv % 100) / 100 - x, v + ((hv >>> 8) % 100) / 100 - y);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
  return b - a;
}
/** Body frame for animals: x forward, y to the side. They face +X, or +Y when flipped. */
export function creature(k: Kit, ci: number, cj: number, flip = false) {
  const at = (x: number, y: number, z: number): V3 => (flip ? [ci + y, cj + x, z] : [ci + x, cj + y, z]);
  /** Paint by body coordinates (x, y) instead of room ones. */
  const local = (m: string | ((x: number, y: number, z: number, h: Hit) => string)): Mat => (typeof m === 'string' ? m : (h) => (flip ? m(h.j - cj, h.i - ci, h.z, h) : m(h.i - ci, h.j - cj, h.z, h)));
  return {
    at,
    ball: (x: number, y: number, z: number, rx: number, ry: number, rz: number, m: string | ((x: number, y: number, z: number, h: Hit) => string), o?: Opt) => k.ell(...at(x, y, z), flip ? ry : rx, flip ? rx : ry, rz, local(m), o),
    limb: (p: V3, q: V3, r0: number, r1: number, m: string | ((x: number, y: number, z: number, h: Hit) => string)) => k.rod(at(...p), at(...q), r0, local(m), r1),
    dot: (x: number, y: number, z: number, w: number, h: number, c: string) => k.dot(...at(x, y, z), w, h, c),
    wire: (p: V3, q: V3, c: string, w = 1) => k.wire(at(...p), at(...q), c, w),
  };
}
/** Road or trolley wheel: tyre, rim and hub on the visible cap. */
export const tyre = (r: number, rim = '#b9c2c7', spokes = 0): Paint => (h) => {
  if (h.f) return Math.floor(h.u * 9) % 2 ? '#24282c' : '#30353a';
  const d = Math.hypot(h.u, h.v) / r;
  if (d > 0.66) return d > 0.9 ? '#33383d' : '#23272b';
  if (d < 0.2) return shade(rim, 0.7);
  if (spokes) return ((Math.atan2(h.v, h.u) / (2 * Math.PI)) * spokes + spokes) % 1 < 0.45 ? rim : '#3a4147';
  return d > 0.55 ? shade(rim, 1.2) : rim;
};
/**
 * Boat hull, bow toward +X, afloat at z = 0: half width by position, gunwale rising to the bow. The
 * paint gets `inside` for the inner planking and d = px below the gunwale.
 */
export function hull(k: Kit, i0: number, len: number, mid: number, half: number, deck: number, rise: number, paint: (h: Hit, inside: boolean, d: number) => string, stern = 0.72, z = 0) {
  const sheer = (u: number) => z + deck + rise * u ** 3 + rise * 0.25 * (1 - u) ** 3;
  const wide = (u: number) => half * (u < 0.45 ? stern + (1 - stern) * Math.sin((u / 0.45) * 1.57) : Math.max(0, 1 - ((u - 0.45) / 0.55) ** 2.4));
  k.skin(36, 18, (u, v) => {
    const an = v * Math.PI;
    const w = wide(u) * Math.sign(Math.cos(an)) * Math.abs(Math.cos(an)) ** 0.6;
    const s = Math.sin(an) ** 0.8;
    const top = sheer(u);
    return [i0 + u * len - s * 2.2 * u ** 6, mid - w * (1 - 0.18 * s), top - (top - z + 3) * s];
  }, (h) => paint(h, h.nj * (h.j - mid) < -0.02 || (h.nz > 0.75 && Math.abs(h.j - mid) < wide(h.u) * 0.8), sheer(h.u) - h.z), { keep: (_i, _j, q) => q >= z - 0.3 });
  // transom closing the stern, then the rubbing strake along both gunwales
  k.quad([i0, mid - wide(0), sheer(0)], [i0, mid + wide(0), sheer(0)], [i0, mid + wide(0) * 0.7, z - 1], [i0, mid - wide(0) * 0.7, z - 1], (h) => paint(h, true, sheer(0) - h.z), { keep: (_i, _j, q) => q >= z - 0.3 });
  return { sheer, wide };
}
/** Leafy or needled crown: a cloud of small leaves on a set of balls [i, j, z, radius in steps]. */
export function crown(k: Kit, balls: readonly V4[], greens: readonly string[], seed: number, size = 3, flat = 0.85) {
  for (const [n, [ci, cj, cz, r]] of balls.entries()) {
    k.ell(ci, cj, cz, r * 0.9, r * 0.9, r * 0.9 * ZS * flat, greens[0]);
    const count = Math.round(r * r * 42);
    for (let q = 0; q < count; q++) {
      const hv = h2(q, n, seed);
      const an = ((hv % 997) / 997) * Math.PI * 2;
      const up = ((hv >>> 10) % 1000) / 1000 * 1.75 - 0.75;
      const s = Math.sqrt(Math.max(0, 1 - up * up));
      const rr = r * (0.92 + ((hv >>> 20) % 20) / 100);
      const nn: V3 = [Math.cos(an) * s, Math.sin(an) * s, up];
      if (nn[0] + nn[1] + nn[2] * 0.8 < -0.35) continue;
      const lit = nn[0] * 0.5 + nn[2] * 0.75 + (((hv >>> 5) % 10) - 5) * 0.05;
      k.dot(ci + nn[0] * rr, cj + nn[1] * rr, cz + nn[2] * rr * ZS * flat, size, size - 1, greens[lit > 0.62 ? 3 : lit > 0.2 ? 2 : lit > -0.15 ? 1 : 0], nn);
    }
  }
}
type V4 = readonly [number, number, number, number];
