/**
 * Small z-buffered scene for the ancient monuments. Shapes are given in room steps (i, j) and px of
 * height (z); every fine pixel keeps its depth, so arches can be cut through walls, columns stand in
 * front of cellas and terrain meets masonry without hand sorting. Light is one sun from the upper
 * right with a real shadow map, plus sky light that fades in corners, cut into a few flat tones.
 */
import { hiCanvas, h2, RES, type C2 } from '../raster';
import type { LandmarkSprite } from '../landmarkProps';

/** px of height that look as long as one step along the floor. */
export const ZS = 2.45;
const HMAX = 230;
/** Direction to the sun: right (+X), a little toward the viewer, and up. */
const SUN: V3 = [0.62, 0.3, 0.725];
/** Sun turned toward the left faces, for fronts carved or built on that side. */
export const FRONT_SUN: V3 = [0.52, 0.56, 0.645];
const FAR = -1e9;

export type V3 = [number, number, number];
/** Colour of a surface point: below 100 a factor on the material colour, else a colour from `C`. */
export type Tex = (i: number, j: number, z: number, face: number, frame: number) => number;
export interface Mat { c: number; t?: Tex; anim?: boolean; glow?: boolean }
type Cut = ((i: number, j: number, z: number) => boolean) | null;

/** Packed colour, optionally scaled. */
export function C(hex: string, k = 1): number {
  const n = parseInt(hex.slice(1), 16);
  return tint(n + 0x1000000, k);
}
export function tint(c: number, k: number): number {
  if (k === 1) return c;
  const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
  if (k > 1) {
    const e = k - 1, f = (v: number) => Math.min(255, (v + (255 - v) * e + 0.5) | 0);
    return 0x1000000 | (f(r) << 16) | (f(g) << 8) | f(b);
  }
  const q = k > 0 ? k : 0;
  return 0x1000000 | (((r * q + 0.5) | 0) << 16) | (((g * q + 0.5) | 0) << 8) | ((b * q + 0.5) | 0);
}
export const mat = (hex: string, t?: Tex, o: Partial<Mat> = {}): Mat => ({ c: C(hex), t, ...o });

/** Hash as 0..1. */
export const rnd = (a: number, b = 0, c = 0) => (h2(Math.floor(a), Math.floor(b), c) % 1024) / 1024;
/** Smooth value noise, 0..1. */
export function vn(x: number, y: number, s = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let u = x - xi;
  let v = y - yi;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const a = h2(xi, yi, s) & 1023;
  const b = h2(xi + 1, yi, s) & 1023;
  const c = h2(xi, yi + 1, s) & 1023;
  const d = h2(xi + 1, yi + 1, s) & 1023;
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) / 1023;
}
export const fbm = (x: number, y: number, s = 0) => vn(x, y, s) * 0.55 + vn(x * 2.1, y * 2.1, s + 1) * 0.3 + vn(x * 4.3, y * 4.3, s + 2) * 0.15;
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// buffers shared by all scenes: sprites are drawn one after the other
let cap = 0;
let depth = new Float32Array(0);
let dif = new Float32Array(0);
let amb = new Float32Array(0);
let mid = new Uint16Array(0);
let fac = new Uint8Array(0);
let hold = new Float32Array(0);
/** Height maps seen along the sun and from straight above. */
const CELL = 0.4;
const NEG = 95; // steps of room below 0 for long shadows
let sunMap = new Float32Array(0);
let topMap = new Float32Array(0);

const len = (a: number, b: number, c: number) => Math.sqrt(a * a + b * b + c * c);

/** Part of a pixel row inside a triangle: returns the first step, the last one goes to `spanEnd`. */
let spanEnd = 0;
function span(u1: number, s1: number, u2: number, s2: number, n: number): number {
  let a = 0, b = n;
  if (s1 > 1e-9) a = Math.max(a, (-1e-4 - u1) / s1); else if (s1 < -1e-9) b = Math.min(b, (-1e-4 - u1) / s1);
  if (s2 > 1e-9) a = Math.max(a, (-1e-4 - u2) / s2); else if (s2 < -1e-9) b = Math.min(b, (-1e-4 - u2) / s2);
  const s = s1 + s2, u = 1.0001 - u1 - u2;
  if (s > 1e-9) b = Math.min(b, u / s); else if (s < -1e-9) a = Math.max(a, u / s);
  spanEnd = Math.min(n, Math.ceil(b));
  return Math.max(0, Math.floor(a));
}

interface LatheOpts {
  seg?: number;
  /** Radius factor by azimuth (radians, 0 = +X, PI/2 = +Y) and height (px above z0). */
  warp?: (az: number, z: number) => number;
  a0?: number;
  a1?: number;
  /** Stretch along Y. */
  sj?: number;
  /** Round the profile's corners. */
  soft?: boolean;
  /** Seen from both sides. */
  open?: boolean;
}

export class Scene {
  readonly W: number;
  readonly H: number;
  readonly gx: number;
  readonly gy: number;
  private mats: Mat[] = [];
  private ids = new Map<Mat, number>();
  private last: Mat | null = null;
  private lastId = 0;
  /** Part of the canvas drawn on, and part of the shadow map filled. */
  private bx0 = 1e9;
  private bx1 = -1;
  private by0 = 1e9;
  private by1 = -1;
  private su0 = 1e9;
  private su1 = -1;
  private sv0 = 1e9;
  private sv1 = -1;
  private nu: number;
  private nv: number;
  /** Pixels removed from everything drawn while set: arches, windows, breaks. */
  cut: Cut = null;
  /** Opening in the ground: inside it things may go below z = 0. */
  pit: ((i: number, j: number) => boolean) | null = null;

  private readonly ki: number;
  private readonly kj: number;

  constructor(readonly a: number, readonly b: number, private readonly sun: V3 = SUN) {
    this.ki = sun[0] / sun[2] / ZS;
    this.kj = sun[1] / sun[2] / ZS;
    this.gx = 2 * b + 24;
    this.gy = HMAX + 8;
    this.W = (2 * (a + b) + 48) * RES;
    this.H = (a + b + HMAX + 20) * RES;
    const n = this.W * this.H;
    if (n > cap) {
      cap = n;
      depth = new Float32Array(n);
      dif = new Float32Array(n);
      amb = new Float32Array(n);
      mid = new Uint16Array(n);
      fac = new Uint8Array(n);
      hold = new Float32Array(n);
    }
    depth.fill(FAR, 0, n);
    this.nu = Math.ceil((a + NEG + 25) / CELL);
    this.nv = Math.ceil((b + NEG + 25) / CELL);
    if (sunMap.length < this.nu * this.nv) {
      sunMap = new Float32Array(this.nu * this.nv);
      topMap = new Float32Array(this.nu * this.nv);
    }
    sunMap.fill(FAR);
    topMap.fill(FAR);
  }

  private id(m: Mat): number {
    if (m === this.last) return this.lastId;
    let k = this.ids.get(m);
    if (k === undefined) { k = this.mats.push(m) - 1; this.ids.set(m, k); }
    this.last = m;
    return (this.lastId = k);
  }

  // ---------------------------------------------------------------- triangles

  /** Rasterise into a height map; k = shift per px of height. */
  private map(buf: Float32Array, p: V3, q: V3, r: V3, ki: number, kj: number) {
    const { nu, nv, cut } = this;
    const ax = (p[0] - p[2] * ki + NEG) / CELL, ay = (p[1] - p[2] * kj + NEG) / CELL;
    const bx = (q[0] - q[2] * ki + NEG) / CELL, by = (q[1] - q[2] * kj + NEG) / CELL;
    const cx = (r[0] - r[2] * ki + NEG) / CELL, cy = (r[1] - r[2] * kj + NEG) / CELL;
    const ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(ar) < 1e-6) return;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(nv - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(nu - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    if (buf === sunMap && x0 <= x1 && y0 <= y1) {
      if (x0 < this.su0) this.su0 = x0;
      if (x1 > this.su1) this.su1 = x1;
      if (y0 < this.sv0) this.sv0 = y0;
      if (y1 > this.sv1) this.sv1 = y1;
    }
    const zx = ((q[2] - p[2]) * (cy - ay) - (r[2] - p[2]) * (by - ay)) / ar;
    const zy = ((r[2] - p[2]) * (bx - ax) - (q[2] - p[2]) * (cx - ax)) / ar;
    const w1x = (cy - ay) / ar, w1y = -(cx - ax) / ar, w2x = -(by - ay) / ar, w2y = (bx - ax) / ar;
    for (let y = y0; y <= y1; y++) {
      const Y = y + 0.5, u1 = (x0 + 0.5 - ax) * w1x + (Y - ay) * w1y, u2 = (x0 + 0.5 - ax) * w2x + (Y - ay) * w2y;
      const xa = x0 + span(u1, w1x, u2, w2x, x1 - x0), xb = x0 + spanEnd;
      for (let x = xa; x <= xb; x++) {
        const w1 = u1 + (x - x0) * w1x, w2 = u2 + (x - x0) * w2x;
        if (w1 < -1e-4 || w2 < -1e-4 || w1 + w2 > 1.0001) continue;
        const X = x + 0.5, z = p[2] + zx * (X - ax) + zy * (Y - ay), k = y * nu + x;
        if (z <= buf[k]) continue;
        if (cut && cut(X * CELL - NEG + z * ki, Y * CELL - NEG + z * kj, z)) continue;
        buf[k] = z;
      }
    }
  }

  private reach(x0: number, x1: number, y0: number, y1: number) {
    if (x0 > x1 || y0 > y1) return;
    if (x0 < this.bx0) this.bx0 = x0;
    if (x1 > this.bx1) this.bx1 = x1;
    if (y0 < this.by0) this.by0 = y0;
    if (y1 > this.by1) this.by1 = y1;
  }
  /** One triangle with a normal per corner (metric: z in steps). `hidden` only casts shadow. */
  tri(p: V3, q: V3, r: V3, n0: V3, n1: V3, n2: V3, m: Mat, hidden = false) {
    const id = this.id(m);
    const nz = n0[2] + n1[2] + n2[2];
    this.map(sunMap, p, q, r, this.ki, this.kj);
    if (nz > 0.05 && !hidden) this.map(topMap, p, q, r, 0, 0);
    if (hidden) return;
    const ni = n0[0] + n1[0] + n2[0], nj = n0[1] + n1[1] + n2[1];
    if (ni + nj + 0.816 * nz <= -0.02) return;
    const face = nz > 0.62 * len(ni, nj, nz) ? 0 : ni >= nj ? 2 : 1;
    const { W, H, gx, gy, cut, pit, sun } = this;
    const sx = (v: V3) => (gx + 2 * (v[0] - v[1])) * RES;
    const sy = (v: V3) => (gy + v[0] + v[1] - v[2]) * RES;
    const ax = sx(p), ay = sy(p), bx = sx(q), by = sy(q), cx = sx(r), cy = sy(r);
    const ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(ar) < 1e-5) return;
    const s0 = p[0] + p[1], s1 = q[0] + q[1] - s0, s2 = r[0] + r[1] - s0;
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
    if (x0 > x1 || y0 > y1) return;
    this.reach(x0, x1, y0, y1);
    const lit = (n: V3) => (n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]) / (len(n[0], n[1], n[2]) || 1);
    const sky = (n: V3) => 0.56 + (0.1 * n[2] + 0.03 * n[0] - 0.02 * n[1]) / (len(n[0], n[1], n[2]) || 1);
    const same = n0 === n1 && n1 === n2;
    const d0 = lit(n0), d1 = same ? 0 : lit(n1) - d0, d2 = same ? 0 : lit(n2) - d0;
    const a0 = sky(n0), a1 = same ? 0 : sky(n1) - a0, a2 = same ? 0 : sky(n2) - a0;
    const w1x = (cy - ay) / ar, w1y = -(cx - ax) / ar;
    const w2x = -(by - ay) / ar, w2y = (bx - ax) / ar;
    for (let y = y0; y <= y1; y++) {
      const u1 = (x0 + 0.5 - ax) * w1x + (y + 0.5 - ay) * w1y;
      const u2 = (x0 + 0.5 - ax) * w2x + (y + 0.5 - ay) * w2y;
      const xa = x0 + span(u1, w1x, u2, w2x, x1 - x0), xb = x0 + spanEnd;
      let w1 = u1 + (xa - x0) * w1x, w2 = u2 + (xa - x0) * w2x;
      let k = y * W + xa;
      const ly = (y + 0.5) / RES - gy;
      for (let x = xa; x <= xb; x++, k++, w1 += w1x, w2 += w2x) {
        if (w1 < -1e-4 || w2 < -1e-4 || w1 + w2 > 1.0001) continue;
        const s = s0 + s1 * w1 + s2 * w2;
        if (s <= depth[k]) continue;
        const z = s - ly;
        const D = ((x + 0.5) / RES - gx) / 2;
        if (z < -0.01 && !(pit && pit((ly + D) / 2, (ly - D) / 2))) continue;
        if (cut && cut((s + D) / 2, (s - D) / 2, z)) continue;
        depth[k] = s;
        dif[k] = d0 + d1 * w1 + d2 * w2;
        amb[k] = a0 + a1 * w1 + a2 * w2;
        mid[k] = id;
        fac[k] = face;
      }
    }
  }
  /** Flat triangle, turned toward the viewer. */
  flat(p: V3, q: V3, r: V3, m: Mat) {
    const u: V3 = [q[0] - p[0], q[1] - p[1], (q[2] - p[2]) / ZS];
    const v: V3 = [r[0] - p[0], r[1] - p[1], (r[2] - p[2]) / ZS];
    let n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (n[0] + n[1] + 0.816 * n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const l = len(n[0], n[1], n[2]) || 1;
    n = [n[0] / l, n[1] / l, n[2] / l];
    this.tri(p, q, r, n, n, n, m);
  }
  /** Flat convex polygon. */
  face(pts: V3[], m: Mat) {
    for (let k = 1; k + 1 < pts.length; k++) this.flat(pts[0], pts[k], pts[k + 1], m);
  }
  /** Sheet of points with smooth normals; `flip` when rows and columns turn the other way. */
  sheet(g: V3[][], m: Mat, wrap = false, flip = false, open = false) {
    const R = g.length, N = g[0].length;
    const nm: V3[][] = g.map((row, y) =>
      row.map((_, x) => {
        const xl = g[y][x > 0 ? x - 1 : wrap ? N - 2 : 0], xr = g[y][x < N - 1 ? x + 1 : wrap ? 1 : N - 1];
        const yu = g[y > 0 ? y - 1 : 0][x], yd = g[y < R - 1 ? y + 1 : R - 1][x];
        const u = [xr[0] - xl[0], xr[1] - xl[1], (xr[2] - xl[2]) / ZS], v = [yd[0] - yu[0], yd[1] - yu[1], (yd[2] - yu[2]) / ZS];
        const s = flip ? -1 : 1;
        const n: V3 = [s * (u[1] * v[2] - u[2] * v[1]), s * (u[2] * v[0] - u[0] * v[2]), s * (u[0] * v[1] - u[1] * v[0])];
        const l = len(n[0], n[1], n[2]) || 1;
        const o: V3 = [n[0] / l, n[1] / l, n[2] / l];
        return open && o[0] + o[1] + 0.816 * o[2] < 0 ? [-o[0], -o[1], -o[2]] : o;
      }),
    );
    for (let y = 0; y + 1 < R; y++)
      for (let x = 0; x + 1 < N; x++) {
        this.tri(g[y][x], g[y][x + 1], g[y + 1][x + 1], nm[y][x], nm[y][x + 1], nm[y + 1][x + 1], m);
        this.tri(g[y][x], g[y + 1][x + 1], g[y + 1][x], nm[y][x], nm[y + 1][x + 1], nm[y + 1][x], m);
      }
  }

  // ---------------------------------------------------------------- solids

  /** Box; `inset` steps in all round at the top gives a battered wall, up to a pyramid. */
  box(i: number, j: number, z: number, a: number, b: number, h: number, m: Mat, top: Mat = m, inset = 0, insetJ = inset) {
    const t = z + h, I = i + a, J = j + b, n = inset, l = insetJ;
    const sl = n * ZS / h, sk = l * ZS / h;
    const nr: V3 = [1, 0, sl], nl: V3 = [0, 1, sk], up: V3 = [0, 0, 1];
    const A: V3 = [i + n, J - l, t], B2: V3 = [I - n, J - l, t], D: V3 = [I - n, j + l, t], E: V3 = [i + n, j + l, t];
    this.quad([i, J, z], [I, J, z], B2, A, nl, m);
    this.quad([I, J, z], [I, j, z], D, B2, nr, m);
    if (a > 2 * n && b > 2 * l) this.quad(E, D, B2, A, up, top);
    if (n > 0) {
      this.quad([i, j, z], [i, J, z], A, E, [-1, 0, sl], m);
      this.quad([I, j, z], [i, j, z], E, D, [0, -1, sk], m);
    }
  }
  quad(p: V3, q: V3, r: V3, s: V3, n: V3, m: Mat, hidden = false) {
    this.tri(p, q, r, n, n, n, m, hidden);
    this.tri(p, r, s, n, n, n, m, hidden);
  }
  /** Pitched roof with gables; `axis` = direction of the ridge, `hip` pulls the ridge ends in. */
  roof(i: number, j: number, z: number, a: number, b: number, h: number, axis: 'i' | 'j', m: Mat, gable: Mat = m, hip = 0) {
    const I = i + a, J = j + b, t = z + h;
    if (axis === 'i') {
      const c = j + b / 2;
      const p: V3 = [i + hip, c, t], q: V3 = [I - hip, c, t];
      this.face([[i, J, z], [I, J, z], q, p], m);
      this.face([[i, j, z], [I, j, z], q, p], m);
      this.face([[I, J, z], [I, j, z], q], gable);
    } else {
      const c = i + a / 2;
      const p: V3 = [c, j + hip, t], q: V3 = [c, J - hip, t];
      this.face([[I, j, z], [I, J, z], q, p], m);
      this.face([[i, j, z], [i, J, z], q, p], m);
      this.face([[i, J, z], [I, J, z], q], gable);
    }
  }
  /** Turned solid: profile of [radius, height above z0], bottom up. */
  lathe(ci: number, cj: number, z0: number, prof: [number, number][], m: Mat, o: LatheOpts = {}) {
    const rmax = Math.max(...prof.map((p) => p[0]));
    const seg = o.seg ?? Math.max(8, Math.min(48, Math.round(6 + rmax * 2.4)));
    const a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI * 2, sj = o.sj ?? 1;
    const at = (r: number, z: number, k: number): V3 => {
      const az = a0 + ((a1 - a0) * k) / seg;
      const f = o.warp ? o.warp(az, z) : 1;
      return [ci + Math.cos(az) * r * f, cj + Math.sin(az) * r * f * sj, z0 + z];
    };
    if (o.warp || o.soft) {
      const g = prof.map(([r, z]) => Array.from({ length: seg + 1 }, (_, k) => at(r, z, k)));
      return this.sheet(g, m, a1 - a0 > 6.28, false, o.open);
    }
    for (let y = 0; y + 1 < prof.length; y++) {
      const [r0, za] = prof[y], [r1, zb] = prof[y + 1];
      const dz = (zb - za) / ZS, dr = r1 - r0;
      const nrm = (k: number): V3 => {
        const az = a0 + ((a1 - a0) * k) / seg;
        const l = Math.hypot(dz, dr) || 1;
        const n: V3 = [(Math.cos(az) * dz) / l, (Math.sin(az) * dz) / l / sj, -dr / l];
        return o.open && n[0] + n[1] + 0.816 * n[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      };
      for (let k = 0; k < seg; k++) {
        const n0 = nrm(k), n1 = nrm(k + 1);
        const p = at(r0, za, k), q = at(r0, za, k + 1), r = at(r1, zb, k + 1), s = at(r1, zb, k);
        if (r0 > 0) this.tri(p, q, r, n0, n1, n1, m);
        if (r1 > 0) this.tri(p, r, s, n0, n1, n0, m);
      }
    }
  }
  /** Column or drum with a flat top. */
  cyl(ci: number, cj: number, z: number, r: number, h: number, m: Mat, r1 = r, seg = 0) {
    this.lathe(ci, cj, z, [[r, 0], [r1, h], [0, h + 0.01]], m, { seg: seg || Math.max(8, Math.min(40, Math.round(7 + r * 2.4))) });
  }
  dome(ci: number, cj: number, z: number, r: number, h: number, m: Mat, o: LatheOpts = {}) {
    const n = Math.max(4, Math.min(12, Math.round(3 + r)));
    this.lathe(ci, cj, z, Array.from({ length: n + 1 }, (_, k) => [r * Math.cos((k / n) * Math.PI / 2), h * Math.sin((k / n) * Math.PI / 2)] as [number, number]), m, { soft: true, ...o });
  }
  /** Terrain: height of (i, j) in px. Whatever falls below the floor is not drawn. */
  field(i0: number, j0: number, a: number, b: number, st: number, h: (i: number, j: number) => number, m: Mat, skirt: Mat | null = m) {
    const ni = Math.round(a / st), nj = Math.round(b / st);
    const g: V3[][] = [];
    for (let y = 0; y <= nj; y++) {
      const row: V3[] = [];
      for (let x = 0; x <= ni; x++) row.push([i0 + x * st, j0 + y * st, h(i0 + x * st, j0 + y * st)]);
      g.push(row);
    }
    this.sheet(g, m);
    if (!skirt) return;
    for (let x = 0; x < ni; x++) {
      const p = g[nj][x], q = g[nj][x + 1];
      if (p[2] > 0 || q[2] > 0) this.quad([p[0], p[1], 0], [q[0], q[1], 0], q, p, [0, 1, 0], skirt);
    }
    for (let y = 0; y < nj; y++) {
      const p = g[y][ni], q = g[y + 1][ni];
      if (p[2] > 0 || q[2] > 0) this.quad([q[0], q[1], 0], [p[0], p[1], 0], p, q, [1, 0, 0], skirt);
    }
  }
  /** Leafy ball: an ellipsoid with a ragged edge and broken light. */
  blob(ci: number, cj: number, cz: number, r: number, h: number, m: Mat, seed = 0, rough = 1) {
    const id = this.id(m);
    const { W, H, gx, gy, pit, sun } = this;
    const hs = h / ZS;
    const X = gx + 2 * (ci - cj), Y = gy + ci + cj - cz;
    const rx = 2 * Math.SQRT2 * r, ry = Math.hypot(1.42 * r, h);
    this.reach(Math.max(0, Math.floor((X - rx) * RES)), Math.min(W - 1, Math.floor((X + rx) * RES)), Math.max(0, Math.floor((Y - ry) * RES)), Math.min(H - 1, Math.floor((Y + ry) * RES)));
    const A = 2 / (r * r) + 4 / (h * h);
    for (let y = Math.max(0, Math.floor((Y - ry) * RES)); y < Math.min(H, (Y + ry) * RES); y++)
      for (let x = Math.max(0, Math.floor((X - rx) * RES)); x < Math.min(W, (X + rx) * RES); x++) {
        const lx = (x + 0.5) / RES - gx, ly = (y + 0.5) / RES - gy;
        const e = lx / 2 - (ci - cj);
        const kk = 2 * ci - lx / 2 - ly - cz;
        const Bq = (-2 * e) / (r * r) + (4 * kk) / (h * h);
        const hv = h2(x >> 1, y >> 1, seed);
        const lim = 1 - rough * ((hv & 7) / 7) * 0.42;
        const disc = Bq * Bq - 4 * A * ((e * e) / (r * r) + (kk * kk) / (h * h) - lim);
        if (disc < 0) continue;
        const di = (-Bq + Math.sqrt(disc)) / (2 * A);
        const dj = di - e, dz = 2 * di + kk;
        const s = ci + cj + di + dj + rough * (((hv >> 4) & 7) / 7 - 0.5) * r * 0.5;
        const k = y * W + x;
        if (s <= depth[k]) continue;
        if (s - ly < 0 && !(pit && pit((ly + lx / 2) / 2, (ly - lx / 2) / 2))) continue;
        let a = di / (r * r), b = dj / (r * r), c = dz / ZS / (hs * hs);
        const l = len(a, b, c) || 1;
        const w = rough * 0.55;
        a = a / l + (((hv >> 8) & 15) / 15 - 0.5) * w;
        b = b / l + (((hv >> 12) & 15) / 15 - 0.5) * w;
        c = c / l + (((hv >> 16) & 15) / 15 - 0.5) * w;
        depth[k] = s;
        dif[k] = a * sun[0] + b * sun[1] + c * sun[2];
        amb[k] = 0.5 + 0.13 * c;
        mid[k] = id;
        fac[k] = c > 0.5 ? 0 : a > b ? 2 : 1;
      }
    // discs in the two height maps
    for (const [buf, u0, v0, zt] of [[sunMap, ci - cz * this.ki, cj - cz * this.kj, cz - h * 0.2], [topMap, ci, cj, cz + h * 0.4]] as const) {
      const q = r * 0.85;
      if (buf === sunMap) {
        this.su0 = Math.min(this.su0, Math.max(0, Math.floor((u0 - q + NEG) / CELL))); this.su1 = Math.max(this.su1, Math.min(this.nu - 1, Math.ceil((u0 + q + NEG) / CELL)));
        this.sv0 = Math.min(this.sv0, Math.max(0, Math.floor((v0 - q + NEG) / CELL))); this.sv1 = Math.max(this.sv1, Math.min(this.nv - 1, Math.ceil((v0 + q + NEG) / CELL)));
      }
      for (let v = Math.max(0, Math.floor((v0 - q + NEG) / CELL)); v <= Math.min(this.nv - 1, (v0 + q + NEG) / CELL); v++)
        for (let u = Math.max(0, Math.floor((u0 - q + NEG) / CELL)); u <= Math.min(this.nu - 1, (u0 + q + NEG) / CELL); u++)
          if (((u + 0.5) * CELL - NEG - u0) ** 2 + ((v + 0.5) * CELL - NEG - v0) ** 2 < q * q && buf[v * this.nu + u] < zt) buf[v * this.nu + u] = zt;
    }
  }

  // ---------------------------------------------------------------- light and output

  private inSun(i: number, j: number, z: number, bias: number): boolean {
    const u = ((i - z * this.ki + NEG) / CELL) | 0, v = ((j - z * this.kj + NEG) / CELL) | 0;
    if (u < 0 || v < 0 || u >= this.nu || v >= this.nv) return true;
    return sunMap[v * this.nu + u] <= z + bias;
  }
  /** How much sky a point loses to things standing round it, 0..1. */
  private shut(i: number, j: number, z: number, face: number): number {
    const { nu, nv } = this;
    const u = ((i + (face === 2 ? 0.7 : 0) + NEG) / CELL) | 0, v = ((j + (face === 1 ? 0.7 : 0) + NEG) / CELL) | 0;
    if (u < 17 || v < 17 || u >= nu - 17 || v >= nv - 17) return 0;
    const k = v * nu + u, t = topMap, y = z + 0.6;
    let o = 0, d = (t[k] - y) * 0.5;
    if (d > 0) o += d > 1 ? 1 : d;
    // rings of 1.4, 4.2 and 6.5 steps, near ones counting most
    const a = 4 * nu, b = 7 * nu, c = 16 * nu;
    d = (t[k + 4] - y) * 0.28; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k - 4] - y) * 0.28; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k + a] - y) * 0.28; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k - a] - y) * 0.28; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k + b + 7] - y) * 0.09; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k + b - 7] - y) * 0.09; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k - b + 7] - y) * 0.09; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k - b - 7] - y) * 0.09; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k + 16] - y) * 0.055; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k - 16] - y) * 0.055; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k + c] - y) * 0.055; if (d > 0) o += d > 1 ? 1 : d;
    d = (t[k - c] - y) * 0.055; if (d > 0) o += d > 1 ? 1 : d;
    return o / 13;
  }

  /**
   * Light every pixel and return the sprite; `extra` draws moving bits (flags, lamps, birds) on top.
   * Only the part of the canvas in use is worked on, and later frames repaint just what moves.
   */
  done(frames = 1, fps = 1, extra?: (ctx: C2, gx: number, gy: number, f: number) => void): LandmarkSprite {
    const { W, H, gx, gy, mats } = this;
    const { bx0, bx1, by0, by1 } = this;
    // room for the ink line and the shadow on open ground
    const cell = (u: number) => u * CELL - NEG;
    const i0 = Math.max(-14, cell(this.su0)), i1 = cell(this.su1 + 1), j0 = Math.max(-14, cell(this.sv0)), j1 = cell(this.sv1 + 1);
    const X0 = Math.max(0, Math.min(bx0 - 2, Math.floor((gx + 2 * (i0 - j1)) * RES)));
    const X1 = Math.min(W - 1, Math.max(bx1 + 2, Math.ceil((gx + 2 * (i1 - j0)) * RES)));
    const Y0 = Math.max(0, Math.min(by0 - 2, Math.floor((gy + i0 + j0) * RES)));
    const Y1 = Math.min(H - 1, Math.max(by1 + 2, Math.ceil((gy + i1 + j1) * RES)));
    const w = X1 - X0 + 1, h = Y1 - Y0 + 1;
    const base = hiCanvas(W / RES, H / RES);
    const bctx = base.getContext('2d', { willReadFrequently: true })! as C2;
    const img = bctx.createImageData(w, h);
    const data = img.data;
    const paint = (k: number, x: number, y: number, fr: number) => {
      const m = mats[mid[k]];
      let c = m.c;
      let L = hold[k];
      if (m.t) {
        const s = depth[k], D = ((x + 0.5) / RES - gx) / 2;
        const t = m.t((s + D) / 2, (s - D) / 2, s - ((y + 0.5) / RES - gy), fac[k], fr);
        if (t < 100) L *= t;
        else c = t;
      }
      const warm = L > 0.78 ? 1.012 : 0.985;
      const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
      const e = L > 1 ? (L - 1) * 0.9 : 0;
      const q = L > 1 ? 1 : L;
      const o = ((y - Y0) * w + x - X0) * 4;
      data[o] = (r * q + (255 - r) * e) * warm;
      data[o + 1] = g * q + (255 - g) * e;
      data[o + 2] = (b * q + (255 - b) * e) * (2 - warm);
      data[o + 3] = 255;
    };
    // light per pixel, then darker lines where something nearer crosses in front and lit rims on edges
    const moving: number[] = [];
    let mx0 = 1e9, mx1 = -1, my0 = 1e9, my1 = -1;
    for (let y = by0; y <= by1; y++) {
      // neighbours on the same surface share their sky shade
      let hs = FAR, hf = -1, hv = 0;
      for (let x = bx0, k = y * W + bx0; x <= bx1; x++, k++) {
        const s = depth[k];
        if (s === FAR) continue;
        const m = mats[mid[k]];
        if (m.glow) hold[k] = 1;
        else {
          const D = ((x + 0.5) / RES - gx) / 2;
          const i = (s + D) / 2, j = (s - D) / 2, z = s - ((y + 0.5) / RES - gy);
          const f = fac[k];
          if (f === hf && s - hs < 0.6 && hs - s < 0.6) hf = -1;
          else { hv = this.shut(i, j, z, f); hs = s; hf = f; }
          let L = amb[k] * (1 - 0.55 * hv);
          const d = dif[k];
          if (d > 0 && this.inSun(i, j, z, f === 0 ? 1 : f === 2 ? 1.7 : 3)) L += 0.62 * d;
          const le = x > 0 ? depth[k - 1] : FAR, ri = x < W - 1 ? depth[k + 1] : FAR, up = y > 0 ? depth[k - W] : FAR, dn = y < H - 1 ? depth[k + W] : FAR;
          const lim = s + 2;
          if (le > lim || ri > lim || up > lim || dn > lim) L *= 0.8;
          else if (f === 0 && dn !== FAR && dn - s < 1 && s - dn < 1 && fac[k + W] !== 0) L *= 1.1;
          else if (f === 1 && ri !== FAR && ri - s < 0.8 && s - ri < 0.8 && fac[k + 1] === 2) L *= 1.14;
          hold[k] = Math.round(L * 18) / 18;
        }
        paint(k, x, y, 0);
        if (frames > 1 && m.anim) {
          moving.push(k);
          if (x < mx0) mx0 = x;
          if (x > mx1) mx1 = x;
          if (y < my0) my0 = y;
          if (y > my1) my1 = y;
        }
      }
    }
    // ink: every empty pixel within one logical px of the monument takes a darker tone of it
    const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && depth[y * W + x] !== FAR;
    const ink = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= W || y >= H || depth[y * W + x] !== FAR) return;
      const o = ((y - Y0) * w + x - X0) * 4;
      if (data[o + 3]) return;
      let q = 0;
      for (let s = 1; s <= RES && !q; s++) {
        if (solid(x - s, y)) q = -s;
        else if (solid(x + s, y)) q = s;
        else if (solid(x, y - s)) q = -s * w;
        else if (solid(x, y + s)) q = s * w;
        else if (s > 1 && solid(x - 1, y - 1)) q = -w - 1;
        else if (s > 1 && solid(x + 1, y + 1)) q = w + 1;
      }
      if (!q) return;
      const p = o + q * 4;
      data[o] = data[p] * 0.5;
      data[o + 1] = data[p + 1] * 0.5;
      data[o + 2] = (data[p + 2] * 0.5) | 0;
      data[o + 3] = 235;
    };
    for (let y = by0; y <= by1; y++)
      for (let x = bx0, k = y * W + bx0; x <= bx1; x++, k++) {
        if (depth[k] === FAR) continue;
        // only pixels on the rim have empty neighbours
        const l = x === 0 || depth[k - 1] === FAR, r = x === W - 1 || depth[k + 1] === FAR, u = y === 0 || depth[k - W] === FAR, d = y === H - 1 || depth[k + W] === FAR;
        if (l) { ink(x - 1, y); ink(x - 2, y); }
        if (r) { ink(x + 1, y); ink(x + 2, y); }
        if (u) { ink(x, y - 1); ink(x, y - 2); }
        if (d) { ink(x, y + 1); ink(x, y + 2); }
        if (l || u) ink(x - 1, y - 1);
        if (r || d) ink(x + 1, y + 1);
      }
    // faint shadow on the open ground, kept under the alpha that counts as part of the monument
    for (let y = Math.max(Y0, (gy - 60) * RES); y <= Y1; y++) {
      const ly = (y + 0.5) / RES - gy;
      for (let x = Math.max(X0, 3), o = ((y - Y0) * w + x - X0) * 4 + 3, e = Math.min(X1, W - 4); x <= e; x++, o += 4) {
        if (data[o]) continue;
        const D = ((x + 0.5) / RES - gx) / 2, i = (ly + D) / 2, j = (ly - D) / 2;
        if (i >= -14 && j >= -14 && !this.inSun(i, j, 0, 1.5)) data[o] = 38;
      }
    }
    bctx.putImageData(img, X0, Y0);
    const list = [base];
    for (let f = 1; f < frames; f++) {
      const c = hiCanvas(W / RES, H / RES);
      const x2 = c.getContext('2d', { willReadFrequently: true })! as C2;
      x2.drawImage(base, 0, 0);
      if (moving.length) {
        for (const k of moving) paint(k, k % W, (k / W) | 0, f);
        x2.putImageData(img, X0, Y0, mx0 - X0, my0 - Y0, mx1 - mx0 + 1, my1 - my0 + 1);
      }
      list.push(c);
    }
    if (extra)
      list.forEach((c, f) => {
        const x2 = c.getContext('2d', { willReadFrequently: true })! as C2;
        x2.setTransform(RES, 0, 0, RES, 0, 0);
        extra(x2, gx, gy, f);
        x2.setTransform(1, 0, 0, 1, 0, 0);
      });
    return { frames: list, fps, gx, gy };
  }
}

// ---------------------------------------------------------------- materials

/** Position along a wall: X on left faces, Y on right faces. */
const along = (i: number, j: number, f: number) => (f === 2 ? j : i);
/** Worn stone blocks in level courses: `h` px high, `w` steps long. */
export function blocks(h: number, w: number, seed = 0, joint = 0.8, vary = 0.16): Tex {
  return (i, j, z, f) => {
    if (f === 0) {
      const r = Math.floor(j / w), u = i / w + (r & 1) * 0.5;
      const n = 1 - vary * 0.35 + vary * 0.7 * rnd(u, r, seed + 5);
      return j / w - r < 0.25 / w || u - Math.floor(u) < 0.25 / w ? n * (joint + 0.08) : n * (0.97 + 0.06 * vn(i, j, seed));
    }
    const r = Math.floor(z / h + 0.001);
    const u = along(i, j, f) / w + rnd(r, 3, seed) * 0.9;
    const b = Math.floor(u);
    let t = 1 - vary / 2 + vary * rnd(b, r, seed);
    const zr = z - r * h;
    if (zr < 0.5 || u - b < 0.25 / w) t *= joint;
    else if (zr > h - 0.6) t *= 1.05;
    // rain streaks and damp patches
    return t * (0.92 + 0.14 * vn(along(i, j, f) * 0.35, z * 0.07, seed + 9));
  };
}
/** Fieldstones without courses. */
export function rubble(s: number, seed = 0): Tex {
  return (i, j, z, f) => {
    const u = f === 0 ? i / s : along(i, j, f) / s, v = f === 0 ? j / s : z / (s * ZS * 0.62);
    let best = 9, second = 9, id = 0;
    const bi = Math.floor(u), bj = Math.floor(v);
    for (let y = -1; y <= 1; y++)
      for (let x = -1; x <= 1; x++) {
        const h = h2(bi + x, bj + y, seed);
        const d = (bi + x + (h & 255) / 255 - u) ** 2 + (bj + y + ((h >> 8) & 255) / 255 - v) ** 2;
        if (d < best) { second = best; best = d; id = h; } else if (d < second) second = d;
      }
    return Math.sqrt(second) - Math.sqrt(best) < 0.16 ? 0.72 : 0.88 + 0.24 * (((id >> 16) & 15) / 15);
  };
}
/** Smooth weathered stone or plaster. */
export const worn = (seed = 0, k = 0.18): Tex => (i, j, z, f) => {
  const u = f === 0 ? i - j : along(i, j, f);
  return 1 - k / 2 + k * fbm(u * 0.5, (f === 0 ? i + j : z) * 0.22, seed);
};
/** Bedded rock: strata by height, cracks and stains. */
export function strata(cols: string[], seed = 0, th = 5, crack = 0.8): Tex {
  const pal = cols.map((c) => C(c));
  return (i, j, z, f) => {
    const u = f === 2 ? j : f === 1 ? i : i - j;
    const w = z / th + 2.2 * vn(i * 0.09 + 7, j * 0.09, seed) + 0.5 * vn(u * 0.5, z * 0.2, seed + 1);
    const b = Math.floor(w);
    let k = 0.93 + 0.14 * rnd(b, 1, seed + 2);
    if (f !== 0 && vn(u * 0.8, z * 0.045, seed + 3) > 0.76) k *= crack;
    if (w - b < 0.14) k *= 0.86;
    k *= 0.93 + 0.14 * vn(u * 1.4, z * 0.5 + (f === 0 ? i + j : 0), seed + 4);
    return tint(pal[h2(b, 2, seed) % pal.length], Math.round(k * 20) / 20);
  };
}
/** Grass and scrub, going to bare rock where it is steep. */
export function turf(green: string, dry: string, rock: string, seed = 0, bare = 0.5): Tex {
  const g = [0.84, 0.93, 1, 1.07].map((k) => C(green, k)), d = [0.9, 1, 1.06].map((k) => C(dry, k)), r = [0.82, 0.94, 1.05].map((k) => C(rock, k));
  return (i, j, z, f) => {
    const n = fbm(i * 0.22, j * 0.22, seed), p = h2(Math.floor(i * 2), Math.floor(j * 2 + z), seed + 3);
    if (f !== 0 && n + (p & 15) / 50 > bare) return r[Math.floor(vn((i + j) * 1.1, z * 0.3, seed) * 2.99)];
    if (n > 0.62) return d[p % 3];
    return g[Math.min(3, Math.floor(n * 4.4 + (p & 3) * 0.5))];
  };
}
/** Rows of clay tiles running down a slope. */
export const tiles = (row = 1.6, seed = 0): Tex => (i, j, z, f) => {
  const u = f === 2 ? j : i, r = Math.floor(z / row);
  const c = Math.floor(u * 1.4);
  return (z / row - r < 0.3 ? 0.78 : 1) * (u * 1.4 - c < 0.3 ? 0.86 : 1) * (0.88 + 0.22 * rnd(c, r, seed));
};
/** Still water with moving glints. */
export function water(c: string, seed = 0): Mat {
  const base = C(c), dk = C(c, 0.86), lt = C(c, 1.18), gl = C(c, 1.55);
  return mat(c, (i, j, _z, _f, fr) => {
    const w = vn(i * 0.5 + fr * 0.4, j * 0.9 - fr * 0.25, seed) + 0.35 * vn(i * 1.7, j * 2.6 + fr * 0.6, seed + 1);
    return w > 1.08 ? gl : w > 0.86 ? lt : w < 0.42 ? dk : base;
  }, { anim: true });
}

/** Is (u, z) inside a round-headed opening centred on cu? w = half width (steps), zs = spring line. */
export const inArch = (u: number, z: number, cu: number, w: number, zb: number, zs: number) =>
  z >= zb && Math.abs(u - cu) < w && (z < zs || ((u - cu) / w) ** 2 + ((z - zs) / (w * ZS)) ** 2 < 1);

// ---------------------------------------------------------------- plants and parts

const LEAF = (c: string) => mat(c, (i, j, z) => 0.86 + 0.28 * rnd(i * 2.2, j * 2.2 + z, 7));
export const GREEN = ['#4f7a35', '#5f8a3c', '#416c30', '#6d9145'].map(LEAF);
export const JUNGLE = ['#2f6a34', '#3a7a38', '#275a2e', '#4d8a3e'].map(LEAF);
export const OLIVE = ['#7a8a58', '#6c7c4c', '#879566'].map(LEAF);
const BARK = mat('#6b503a', (i, j, z) => 0.85 + 0.3 * rnd(i * 4 + j * 4, z * 0.4, 3));
/** Broad tree, `h` px high with a crown of `r` steps. */
export function tree(s: Scene, i: number, j: number, z: number, r: number, h: number, seed: number, leaves: Mat[] = GREEN) {
  s.cyl(i, j, z, Math.max(0.35, r * 0.13), h * 0.55, BARK, Math.max(0.25, r * 0.09), 6);
  const n = 4 + (h2(seed, 1) % 3);
  const m = leaves[h2(seed, 2) % leaves.length];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.28 + rnd(seed, k), d = r * 0.42;
    s.blob(i + Math.cos(a) * d, j + Math.sin(a) * d, z + h * (0.52 + 0.16 * rnd(k, seed, 5)), r * 0.62, h * 0.26, m, seed + k);
  }
  s.blob(i, j, z + h * 0.76, r * 0.66, h * 0.26, m, seed + 9);
}
/** Slim cypress. */
export function cypress(s: Scene, i: number, j: number, z: number, r: number, h: number, seed: number, m: Mat = mat('#3d5a34')) {
  s.cyl(i, j, z, 0.3, h * 0.2, BARK, 0.3, 6);
  for (let k = 0; k < 5; k++) s.blob(i, j, z + h * (0.24 + k * 0.16), r * [0.9, 1, 0.88, 0.66, 0.36][k], h * 0.16, m, seed + k, 0.8);
}
const FROND = mat('#5c8a3a', (i, j, z) => 0.8 + 0.4 * rnd(i * 3, j * 3 + z, 2));
const TRUNK = mat('#9a7a55', (_i, _j, z) => (Math.floor(z / 1.5) % 2 ? 0.82 : 1.02));
/** Date palm. */
export function palm(s: Scene, i: number, j: number, z: number, h: number, seed: number) {
  s.cyl(i, j, z, 0.5, h, TRUNK, 0.36, 7);
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * 6.28 + rnd(seed, 1), l = 4.4 + rnd(seed, k) * 1.6;
    const c = Math.cos(a), d = Math.sin(a);
    let p: V3 = [i, j, z + h];
    for (let t = 1; t <= 4; t++) {
      const u = t / 4, q: V3 = [i + c * l * u, j + d * l * u, z + h + 5 * Math.sin(u * 2.4) - u * u * 7];
      const w = 0.75 * Math.sin(u * 2.6 + 0.4) + 0.15;
      s.face([[p[0] - d * w, p[1] + c * w, p[2] - 1], p, q, [q[0] - d * w, q[1] + c * w, q[2] - 1.4]], FROND);
      s.face([[p[0] + d * w, p[1] - c * w, p[2] - 1], p, q, [q[0] + d * w, q[1] - c * w, q[2] - 1.4]], FROND);
      p = q;
    }
  }
}
/** Slab with a given outline: convex pieces of (along, height) points, `d` thick; along X at Y = at, or along Y at X = at. */
export function plate(s: Scene, pieces: [number, number][][], at: number, d: number, m: Mat, axis: 'i' | 'j' = 'i') {
  const v = (u: number, z: number, q: number): V3 => (axis === 'i' ? [u, at + q, z] : [at + q, u, z]);
  for (const p of pieces) {
    s.face(p.map(([u, z]) => v(u, z, d)), m);
    for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; s.face([v(a[0], a[1], 0), v(b[0], b[1], 0), v(b[0], b[1], d), v(a[0], a[1], d)], m); }
  }
}
/** Carved head turned to azimuth `az` (PI/4 looks at the viewer); r in steps, h in px. */
export function head(s: Scene, i: number, j: number, z: number, r: number, h: number, az: number, c: string, o: { beard?: boolean; seed?: number; hair?: boolean } = {}) {
  const seed = o.seed ?? 1;
  const loc = (a: number) => { let u = a - az; while (u > Math.PI) u -= 6.2832; while (u < -Math.PI) u += 6.2832; return u; };
  const m = mat(c, (x, y, zz) => {
    const u = loc(Math.atan2(y - j, x - i)), e = Math.abs(u), t = (zz - z) / h;
    let k = 0.88 + 0.2 * fbm(u * 3 + 9, zz * 0.2, seed);
    if (Math.abs(t - 0.6) < 0.035 && e > 0.2 && e < 0.72) k *= 0.56;
    else if (Math.abs(t - 0.69 - 0.03 * e) < 0.025 && e < 0.85) k *= 0.8;
    else if (Math.abs(t - 0.3) < 0.02 && e < 0.42) k *= 0.58;
    else if (o.beard && t < 0.36 && e < 1.3) k *= Math.sin(u * 16 + zz * 1.3) > 0 ? 1.08 : 0.74;
    else if (o.hair !== false && (e > 1.15 || t > 0.86)) k *= Math.sin(u * 13) * Math.sin(zz * 1.4) > 0 ? 1.06 : 0.78;
    return k;
  });
  const warp = (a: number, zz: number) => {
    const u = loc(a), t = zz / h;
    return 1 + 0.2 * Math.exp(-((u / 0.17) ** 2)) * smooth(0.36, 0.42, t) * smooth(0.7, 0.56, t) + 0.07 * Math.exp(-((u / 0.35) ** 2) - ((t - 0.28) / 0.07) ** 2)
      - 0.09 * Math.exp(-(((Math.abs(u) - 0.45) / 0.22) ** 2) - ((t - 0.6) / 0.07) ** 2) + (o.beard ? 0.16 * Math.exp(-((u / 0.8) ** 2)) * smooth(0.36, 0.2, t) : 0);
  };
  const prof: [number, number][] = [[0.55, 0], [0.74, 0.08], [0.86, 0.2], [0.93, 0.35], [1, 0.5], [1.03, 0.68], [0.98, 0.82], [0.74, 0.94], [0, 1]].map(([a, b]) => [a * r, b * h]);
  const fine: [number, number][] = [];
  for (let k = 0; k + 1 < prof.length; k++) for (let q = 0; q < 3; q++) fine.push([prof[k][0] + ((prof[k + 1][0] - prof[k][0]) * q) / 3, prof[k][1] + ((prof[k + 1][1] - prof[k][1]) * q) / 3]);
  fine.push(prof[prof.length - 1]);
  s.lathe(i, j, z, fine, m, { seg: 40, warp });
}
/** Smooth ellipsoid with half axes ri, rj (steps) and h (px). */
export function ell(s: Scene, i: number, j: number, z: number, ri: number, rj: number, h: number, m: Mat, seg = 14) {
  s.lathe(i, j, z, Array.from({ length: 9 }, (_, k) => [ri * Math.sin((k / 8) * Math.PI), -h * Math.cos((k / 8) * Math.PI)] as [number, number]), m, { seg, sj: rj / ri, soft: true });
}
/** Limb or root: round tube through points [i, j, z, radius in steps]. */
export function tube(s: Scene, pts: [number, number, number, number][], m: Mat, seg = 8) {
  const g = pts.map((p, k) => {
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
    const d: V3 = [b[0] - a[0], b[1] - a[1], (b[2] - a[2]) / ZS], l = len(d[0], d[1], d[2]) || 1;
    d[0] /= l; d[1] /= l; d[2] /= l;
    const u: V3 = Math.abs(d[2]) > 0.9 ? [0, d[2], -d[1]] : [d[1], -d[0], 0], ul = len(u[0], u[1], u[2]) || 1;
    u[0] /= ul; u[1] /= ul; u[2] /= ul;
    const v: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    return Array.from({ length: seg + 1 }, (_, q): V3 => {
      const c = Math.cos((q / seg) * 6.2832) * p[3], e = Math.sin((q / seg) * 6.2832) * p[3];
      return [p[0] + u[0] * c + v[0] * e, p[1] + u[1] * c + v[1] * e, p[2] + (u[2] * c + v[2] * e) * ZS];
    });
  });
  s.sheet(g, m, true, false, true);
}
/** Weathered granite boulder: rounded, split along flat joints, cracked and stained. */
export function boulder(s: Scene, i: number, j: number, z: number, r: number, h: number, hex: string, seed: number) {
  // flat joints cut into the round: direction and distance from the centre
  const cuts = Array.from({ length: 11 }, (_, k): [number, number, number, number] => {
    const a = k * 2.4 + rnd(k, 1, seed), e = Math.asin(clamp(-0.6 + (k / 10) * 1.55 + 0.2 * rnd(k, 2, seed), -0.9, 0.96));
    return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e), 0.72 + 0.2 * rnd(k, 3, seed)];
  });
  const g: V3[][] = [];
  for (let y = 0; y <= 20; y++) {
    const e = (y / 20 - 0.5) * Math.PI, row: V3[] = [];
    for (let x = 0; x <= 36; x++) {
      const a = (x / 36) * 6.2832, d: V3 = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
      let q = 1;
      for (const [u, v, w, l] of cuts) { const t = d[0] * u + d[1] * v + d[2] * w; if (t > 0.3) q = Math.min(q, l / t); }
      q *= 0.98 + 0.05 * vn(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + e * 5 + 9, seed);
      row.push([i + d[0] * r * q, j + d[1] * r * q, z + d[2] * h * q]);
    }
    g.push(row);
  }
  const c0 = C(hex), dk = C(hex, 0.42), lichen = C('#8f9070'), tilt = rnd(seed, 7) - 0.5;
  s.sheet(g, mat(hex, (x, y, zz, f) => {
    const u = (x - y - i + j) / r, w = (zz - z) / h;
    // joints: one running down, one lying across
    const a = u + tilt * w + 0.28 * vn(w * 3 + 5, 1, seed) - 0.2, b = w - tilt * u * 0.8 + 0.22 * vn(u * 3 + 9, 2, seed) - 0.05;
    if ((Math.abs(a) < 0.045 && w < 0.75) || (Math.abs(b) < 0.03 && u * (tilt < 0 ? 1 : -1) > -0.25)) return dk;
    const n = vn(u * 5 + 20, w * 0.8 + 9, seed + 1), p = fbm(x * 0.9 + 3, (y + zz * 0.4) * 0.9, seed + 2);
    if (f === 0 && p > 0.66) return lichen;
    const k = (f !== 0 && n > 0.68 ? 0.76 : 1) * (0.84 + 0.3 * p) * (Math.abs(a - 0.07) < 0.03 || (b > 0 && b < 0.06) ? 1.08 : 1);
    return tint(c0, Math.round(k * 16) / 16);
  }), true);
}
/** Loose stones on the ground. */
export function scatter(s: Scene, n: number, i0: number, j0: number, a: number, b: number, z: number | ((i: number, j: number) => number), m: Mat, seed: number, size = 1) {
  for (let k = 0; k < n; k++) {
    const i = i0 + rnd(k, 1, seed) * a, j = j0 + rnd(k, 2, seed) * b, r = size * (0.5 + rnd(k, 3, seed));
    s.box(i, j, (typeof z === 'number' ? z : z(i, j)) - 0.3, r * 1.3, r, r * 1.6 + 0.3, m, m, r * 0.18);
  }
}
/** Classical column: base, shaft with a slight swelling, capital. `kind`: doric, ionic or corinthian. */
export function column(s: Scene, i: number, j: number, z: number, r: number, h: number, m: Mat, kind: 'doric' | 'ionic' | 'corinthian' = 'doric', broken = 0) {
  const seg = r > 1.2 ? 12 : 9;
  if (broken) {
    s.lathe(i, j, z, [[r * (kind === 'doric' ? 1 : 1.3), 0], [r * (kind === 'doric' ? 1 : 1.3), r * 1.2], [r, r * 1.4], [r * 0.95, h * broken], [0, h * broken + 0.6]], m, { seg });
    return;
  }
  const cap = kind === 'corinthian' ? r * 5 : r * 2.2;
  if (kind === 'doric') s.lathe(i, j, z, [[r, 0], [r * 0.97, h * 0.4], [r * 0.78, h - cap], [r * 1.2, h - cap * 0.45]], m, { seg });
  else {
    s.lathe(i, j, z, [[r * 1.4, 0], [r * 1.4, r], [r * 1.15, r * 1.6], [r, r * 2], [r * 0.86, h - cap], [r * 0.95, h - cap * 0.9], [r * (kind === 'ionic' ? 1.1 : 1.35), h - cap * 0.25]], m, { seg });
    if (kind === 'ionic') s.box(i - r * 1.55, j - r * 0.9, z + h - cap * 0.75, r * 3.1, r * 1.8, cap * 0.5, m);
  }
  s.box(i - r * 1.25, j - r * 1.25, z + h - cap * 0.45, r * 2.5, r * 2.5, cap * 0.45, m);
}
/** Flutes and drum joints for a column at (ci, cj) spacing-independent: thin dark lines by height. */
export const drums = (seed = 0, d = 7): Tex => (i, j, z) => {
  const r = Math.floor(z / d + rnd(Math.round(i / 3), Math.round(j / 3), seed));
  const x = (i - j) * 2;
  return (Math.floor(x * 2) & 1 ? 0.96 : 1.03) * (0.94 + 0.1 * rnd(r, Math.round((i + j) / 3), seed)) * (z / d + rnd(Math.round(i / 3), Math.round(j / 3), seed) - r < 0.09 ? 0.85 : 1);
};

/** Block with rows of round-headed openings on its two visible sides, dark rooms behind them. */
export function arcade(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, m: Mat, o: { step: number; w: number; spring: number; from?: number; top?: Mat; deep?: number; dark?: Mat; sides?: 'both' | 'left' | 'right' }) {
  const deep = o.deep ?? 1.3, from = o.from ?? 0, sides = o.sides ?? 'both';
  const na = Math.max(1, Math.round(a / o.step)), nb = Math.max(1, Math.round(b / o.step));
  const hit = (u: number, len: number, n: number, zz: number) => {
    const st = len / n, t = u - (Math.floor(u / st) + 0.5) * st;
    return inArch(t, zz - z, 0, o.w, from, o.spring);
  };
  const old = s.cut;
  s.cut = (x, y, zz) => (old?.(x, y, zz) ?? false) || (zz < z + h - 0.2 && ((sides !== 'right' && y > j + b - 0.05 && hit(x - i, a, na, zz)) || (sides !== 'left' && x > i + a - 0.05 && hit(y - j, b, nb, zz))));
  s.box(i, j, z, a, b, h, m, o.top ?? m);
  s.cut = old;
  s.box(i + 0.2, j + 0.2, z, a - 0.2 - (sides === 'left' ? 0.2 : deep), b - 0.2 - (sides === 'right' ? 0.2 : deep), h - 0.4, o.dark ?? mat('#6b5a48', worn(5, 0.3)));
}
/** Carved registers: walking figures between columns of small signs, ruled off row by row. */
export function reliefs(_c: string, row: number, seed = 0, deep = 0.76, paint: string[] = []): Tex {
  const pal = paint.map((p) => C(p));
  const body = blocks(4, 3, seed, 0.9, 0.1);
  return (i, j, z, f, fr) => {
    const t = body(i, j, z, f, fr);
    if (f === 0) return t;
    const u = f === 2 ? j : i, r = Math.floor(z / row), v = z / row - r;
    if (v * row < 0.6) return t * 0.82;
    const w = row * 0.34, cell = Math.floor(u / w + r * 0.37), x = (u / w + r * 0.37 - cell - 0.5) * w * ZS, y = (v * row - 0.8) / (row - 2);
    const h = h2(cell, r, seed);
    const cut = pal.length && h % 3 === 0 ? tint(pal[(h >>> 4) % pal.length], t) : t * deep;
    if (h % 7 < 5) {
      // striding figure: legs, kilt, chest, head and a raised arm
      const k = row / 10, ax = x / k;
      if (y < 0.34 ? Math.abs(Math.abs(ax) - 0.9 + y * 1.6) < 0.45 : y < 0.5 ? Math.abs(ax) < 1.1 : y < 0.76 ? Math.abs(ax) < 0.55 + (y - 0.5) * 3 : y < 0.95 ? Math.abs(ax - 0.1) < 0.6 : false) return cut;
      if (y > 0.62 && y < 0.72 && ax > 0 && ax < 2.6 && h & 8) return cut;
      if (Math.abs(ax) < 2) return t;
    }
    return h2(Math.floor(u / 0.6), Math.floor(z / 1.6), seed) % 9 < 2 ? t * (deep + 0.08) : t;
  };
}
/** Standing or seated royal statue looking toward +X (dir 'i') or +Y (dir 'j'), `h` px high. */
export function colossus(s: Scene, i: number, j: number, z: number, h: number, m: Mat, o: { seated?: boolean; dir?: 'i' | 'j'; crown?: boolean } = {}) {
  const w = h / ZS; // height in steps
  const di = o.dir !== 'j';
  // (f, l) = forward and sideways from the centre
  const b = (f: number, l: number, zz: number, df: number, dl: number, hh: number, inset = 0) =>
    di ? s.box(i + f * w, j + l * w, z + zz * h, df * w, dl * w, hh * h, m, m, inset * w) : s.box(i + l * w, j + f * w, z + zz * h, dl * w, df * w, hh * h, m, m, inset * w);
  let y = 0;
  if (o.seated) {
    b(-0.2, -0.17, 0, 0.3, 0.34, 0.3);
    b(-0.24, -0.17, 0.3, 0.09, 0.34, 0.24);
    for (const l of [-0.15, 0.02]) { b(0.1, l, 0, 0.1, 0.13, 0.36); b(-0.14, l, 0.3, 0.34, 0.13, 0.12); b(0.18, l, 0, 0.1, 0.12, 0.05); }
    y = 0.36;
  } else {
    for (const l of [-0.11, 0.015]) b(l > 0 ? 0 : -0.05, l, 0, 0.1, 0.095, 0.48);
    b(-0.09, -0.12, 0.36, 0.18, 0.24, 0.16);
    y = 0.5;
  }
  b(-0.07, -0.12, y, 0.14, 0.24, 0.2);
  b(-0.08, -0.17, y + 0.16, 0.16, 0.34, 0.1, 0.02);
  for (const l of [-0.18, 0.12]) b(-0.05, l, y - 0.1, 0.1, 0.06, 0.32);
  // headdress, face and crown
  b(-0.08, -0.1, y + 0.24, 0.12, 0.2, 0.17, 0.02);
  b(-0.03, -0.055, y + 0.26, 0.11, 0.11, 0.14, 0.01);
  if (o.crown !== false) s.lathe(i, j, z + (y + 0.4) * h, [[0.08 * w, 0], [0.085 * w, 0.06 * h], [0.045 * w, 0.17 * h], [0, 0.2 * h]], m, { seg: 10 });
}
