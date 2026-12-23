/**
 * A small depth-buffered scene for the civic redraws (bridges, stadiums, castles, palaces, towns).
 * Shapes are given in room steps and px of height, rasterised on the fine grid without any
 * anti-aliasing, then lit once per visible pixel: flat tones, one low sun from the right and real
 * cast shadows. Materials are functions of the place on the surface, so courses, tiles and windows
 * follow the wall they belong to.
 */
import { prop, type LandmarkSprite } from '../landmarkProps';
import { RES, canvas, h2, type C2 } from '../raster';

/** px of height that look as long as one step along the floor. */
export const ZP = 2.45;
export type V = [number, number, number];
/** Material: u steps along the face, s px up the face, W and H its size. Colours are 0xRRGGBB. */
export type Tex = (u: number, s: number, W: number, H: number) => number;
export type Mat = Tex | number;
/** Material by position, for terrain, foliage and curved walls. */
export type PosTex = (i: number, j: number, z: number) => number;

// ---------------------------------------------------------------- colours

const parsed = new Map<string, number>();
export function C(hex: string): number {
  let v = parsed.get(hex);
  if (v === undefined) parsed.set(hex, (v = parseInt(hex.slice(1), 16) || 1));
  return v;
}
/** Darker (f < 1) or lighter (f > 1); never 0, which means "nothing here". */
export function sh(c: number, f: number): number {
  let r = (c >> 16) & 255;
  let g = (c >> 8) & 255;
  let b = c & 255;
  if (f <= 1) {
    r *= f;
    g *= f;
    b *= f;
  } else {
    const k = f - 1;
    r += (255 - r) * k;
    g += (255 - g) * k;
    b += (255 - b) * k;
  }
  return ((r << 16) | (g << 8) | b) || 1;
}
export function mix(a: number, b: number, t: number): number {
  const f = (s: number) => ((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t;
  return ((f(16) << 16) | (f(8) << 8) | f(0)) || 1;
}

// ---------------------------------------------------------------- noise

const F = Math.floor;
/** Hash noise 0..1. */
export const rnd = (a: number, b: number, s = 0) => (h2(F(a), F(b), s) % 1024) / 1023;
/** Smooth value noise 0..1. */
export function vn(x: number, y: number, s = 0): number {
  const a = F(x);
  const b = F(y);
  let u = x - a;
  let v = y - b;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const p = rnd(a, b, s) * (1 - u) + rnd(a + 1, b, s) * u;
  const q = rnd(a, b + 1, s) * (1 - u) + rnd(a + 1, b + 1, s) * u;
  return p * (1 - v) + q * v;
}
export const fbm = (x: number, y: number, s = 0) => vn(x, y, s) * 0.55 + vn(x * 2.1, y * 2.1, s + 1) * 0.28 + vn(x * 4.3, y * 4.3, s + 2) * 0.17;

// ---------------------------------------------------------------- the scene

const LIGHT = (() => {
  const v = [0.62, 0.3, 0.72];
  const l = Math.hypot(v[0], v[1], v[2]);
  return v.map((x) => x / l);
})();
const E1 = (() => {
  const l = Math.hypot(LIGHT[1], LIGHT[0]);
  return [LIGHT[1] / l, -LIGHT[0] / l, 0];
})();
const E2 = [E1[1] * LIGHT[2], -E1[0] * LIGHT[2], E1[0] * LIGHT[1] - E1[1] * LIGHT[0]];
/** Shadow map texel, steps. */
const TEXEL = 0.32;

interface Surf {
  tex: PosTex;
  /** Unit normal (steps, steps, steps); recomputed per pixel for the round kinds. */
  n: V;
  kind: 0 | 1 | 2 | 3; // flat, lathe (n[0] = radial part, n[2] = up), ball, terrain
  c: V;
  r: number;
  cut?: (i: number, j: number, z: number) => boolean;
  /** Ignores the light: lamps, glowing panels. */
  glow?: boolean;
  alpha?: number;
  grid?: (i: number, j: number) => V;
}

const norm = (v: V): V => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

interface FaceOpts {
  /** True where the face is open (arches, railings, lattice). */
  cut?: (u: number, s: number, W: number, H: number) => boolean;
  glow?: boolean;
  noShadow?: boolean;
}

export class Scene {
  readonly W: number;
  readonly H: number;
  private readonly dep: Float32Array;
  private readonly id: Uint16Array;
  private readonly surf: Surf[] = [];
  private readonly tris: number[] = [];
  private readonly balls: number[] = [];

  constructor(w: number, h: number, readonly gx: number, readonly gy: number) {
    this.W = Math.ceil(w * RES);
    this.H = Math.ceil(h * RES);
    this.dep = new Float32Array(this.W * this.H).fill(-1e9);
    this.id = new Uint16Array(this.W * this.H);
    this.surf.push({ tex: () => 1, n: [0, 0, 1], kind: 0, c: [0, 0, 0], r: 0 });
  }

  private add(s: Surf): number {
    this.surf.push(s);
    return this.surf.length - 1;
  }

  /** One triangle on the screen and, unless told not to, in the shadow map. */
  private tri(a: V, b: V, c: V, id: number, shadow = true) {
    const { gx, gy } = this;
    const X = (p: V) => (2 * (p[0] - p[1]) + gx) * RES;
    const Y = (p: V) => (p[0] + p[1] - p[2] + gy) * RES;
    const D = (p: V) => p[0] + p[1] + p[2];
    const cut = this.surf[id].cut;
    fill(this.dep, this.id, this.W, this.H, X(a), Y(a), D(a), X(b), Y(b), D(b), X(c), Y(c), D(c), id, cut && ((x, y, d) => {
      const yy = y / RES - gy;
      const df = (x / RES - gx) / 2;
      const sm = (d + yy) / 2;
      return cut((sm + df) / 2, (sm - df) / 2, (d - yy) / 2);
    }));
    if (shadow) this.tris.push(a[0], a[1], a[2] / ZP, b[0], b[1], b[2] / ZP, c[0], c[1], c[2] / ZP, id);
  }

  /** Flat convex polygon. u runs along its first edge, s upward from it. */
  face(pts: V[], mat: Mat, o: FaceOpts = {}) {
    const p0 = pts[0];
    const w = (p: V): V => [p[0] - p0[0], p[1] - p0[1], (p[2] - p0[2]) / ZP];
    const e = w(pts[1]);
    const L = Math.hypot(e[0], e[1], e[2]);
    if (L < 1e-6) return;
    const uh = norm(e);
    const last = w(pts[pts.length - 1]);
    const k = last[0] * uh[0] + last[1] * uh[1] + last[2] * uh[2];
    const sv = norm([last[0] - k * uh[0], last[1] - k * uh[1], last[2] - k * uh[2]]);
    let n: V = [uh[1] * sv[2] - uh[2] * sv[1], uh[2] * sv[0] - uh[0] * sv[2], uh[0] * sv[1] - uh[1] * sv[0]];
    if (n[0] + n[1] + n[2] * 0.816 < 0) n = [-n[0], -n[1], -n[2]];
    let H = 0;
    for (const p of pts) {
      const q = w(p);
      H = Math.max(H, (q[0] * sv[0] + q[1] * sv[1] + q[2] * sv[2]) * ZP);
    }
    const us = (i: number, j: number, z: number, f: Tex | NonNullable<FaceOpts['cut']>) => {
      const a = i - p0[0];
      const b = j - p0[1];
      const c = (z - p0[2]) / ZP;
      return f(a * uh[0] + b * uh[1] + c * uh[2], (a * sv[0] + b * sv[1] + c * sv[2]) * ZP, L, H);
    };
    const cut = o.cut;
    const id = this.add({
      tex: typeof mat === 'number' ? () => mat : (i, j, z) => us(i, j, z, mat) as number,
      n, kind: 0, c: p0, r: 0, glow: o.glow,
      cut: cut && ((i, j, z) => us(i, j, z, cut) as boolean),
    });
    for (let q = 1; q + 1 < pts.length; q++) this.tri(p0, pts[q], pts[q + 1], id, !o.noShadow);
  }

  /** Upright wall over the floor line p0 -> p1. */
  wall(i0: number, j0: number, i1: number, j1: number, z0: number, z1: number, mat: Mat, o?: FaceOpts) {
    this.face([[i0, j0, z0], [i1, j1, z0], [i1, j1, z1], [i0, j0, z1]], mat, o);
  }
  /** Horizontal rectangle; u along X, s along Y (px, 2.45 per step). */
  flat(i: number, j: number, z: number, a: number, b: number, mat: Mat, o?: FaceOpts) {
    this.face([[i, j, z], [i + a, j, z], [i + a, j + b, z], [i, j + b, z]], mat, o);
  }
  /** Box: `side` on both visible walls (or [left, right]), `top` on its lid. */
  box(i: number, j: number, z: number, a: number, b: number, h: number, side: Mat | [Mat, Mat], top?: Mat | null) {
    const [l, r] = Array.isArray(side) ? side : [side, side];
    this.wall(i, j + b, i + a, j + b, z, z + h, l);
    this.wall(i + a, j, i + a, j + b, z, z + h, r);
    if (top !== null) this.flat(i, j, z + h, a, b, top ?? (typeof l === 'number' ? l : l(0.4, 1.2, a, h)));
  }
  /** Upright prism over a floor polygon (any winding). */
  prism(pts: [number, number][], z0: number, z1: number, side: Mat, top?: Mat | null) {
    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      const q = pts[(k + 1) % pts.length];
      this.wall(p[0], p[1], q[0], q[1], z0, z1, side);
    }
    if (top !== null) this.face(pts.map(([i, j]) => [i, j, z1] as V), top ?? side);
  }

  /** Surface of revolution: profile of [radius, height] from bottom to top; the material gets azimuth 0..1 and height. */
  lathe(ci: number, cj: number, z0: number, prof: [number, number][], mat: (az: number, z: number, r: number) => number, o: { seg?: number; from?: number; to?: number; cut?: (az: number, z: number) => boolean; glow?: boolean } = {}) {
    const seg = o.seg ?? 28;
    const from = o.from ?? 0;
    const to = o.to ?? 1;
    const az = (i: number, j: number) => (Math.atan2(j - cj, i - ci) / (2 * Math.PI) + 1) % 1;
    for (let k = 0; k + 1 < prof.length; k++) {
      const [r0, h0] = prof[k];
      const [r1, h1] = prof[k + 1];
      const dz = (h1 - h0) / ZP;
      const dr = r1 - r0;
      const l = Math.hypot(dz, dr);
      if (l < 1e-6) continue;
      const cut = o.cut;
      const id = this.add({
        tex: (i, j, z) => mat(az(i, j), z - z0, Math.hypot(i - ci, j - cj)),
        n: [dz / l, 0, -dr / l], kind: 1, c: [ci, cj, z0], r: 0, glow: o.glow,
        cut: cut && ((i, j, z) => cut(az(i, j), z - z0)),
      });
      const round = seg <= 8; // few sides: a true prism, lit flat
      for (let q = 0; q < seg; q++) {
        const t0 = (from + ((to - from) * q) / seg) * 2 * Math.PI;
        const t1 = (from + ((to - from) * (q + 1)) / seg) * 2 * Math.PI;
        const at = (r: number, t: number, h: number): V => [ci + r * Math.cos(t), cj + r * Math.sin(t), z0 + h];
        let use = id;
        const tm = (t0 + t1) / 2;
        if (round) {
          const s = this.surf[id];
          use = this.add({ ...s, kind: 0, n: [Math.cos(tm) * s.n[0], Math.sin(tm) * s.n[0], s.n[2]] });
        }
        const a = at(r0, t0, h0);
        const b = at(r0, t1, h0);
        const c = at(r1, t1, h1);
        const d = at(r1, t0, h1);
        if (r0 > 1e-6) this.tri(a, b, c, use);
        if (r1 > 1e-6) this.tri(a, c, d, use);
      }
    }
  }

  /** Ellipsoid, r steps wide and h px tall each way. */
  ball(ci: number, cj: number, cz: number, r: number, h: number, tex: number | PosTex, ragged = 0) {
    const id = this.add({ tex: typeof tex === 'number' ? () => tex : tex, n: [0, 0, 1], kind: 2, c: [ci, cj, cz], r: h / ZP / r });
    const cx = 2 * (ci - cj);
    const cy = ci + cj - cz;
    const rx = 2.83 * r;
    const ry = Math.hypot(1.42 * r, h);
    const A = 0.125 / (r * r) + 0.25 / (h * h);
    const X0 = Math.max(0, F((cx - rx + this.gx) * RES));
    const X1 = Math.min(this.W - 1, Math.ceil((cx + rx + this.gx) * RES));
    const Y0 = Math.max(0, F((cy - ry + this.gy) * RES));
    const Y1 = Math.min(this.H - 1, Math.ceil((cy + ry + this.gy) * RES));
    for (let Y = Y0; Y <= Y1; Y++)
      for (let X = X0; X <= X1; X++) {
        const x = (X + 0.5) / RES - this.gx;
        const y = (Y + 0.5) / RES - this.gy;
        const ai = (x + y) / 4 - ci;
        const aj = (y - x) / 4 - cj;
        const az = -y / 2 - cz;
        const Bq = (0.5 * (ai + aj)) / (r * r) + az / (h * h);
        const disc = Bq * Bq - 4 * A * ((ai * ai + aj * aj) / (r * r) + (az * az) / (h * h) - 1);
        if (disc < 0) continue;
        if (ragged && disc < ragged * 4 * A && h2(X, Y, id) % 5 < 3) continue;
        const d = (-Bq + Math.sqrt(disc)) / (2 * A);
        const k = Y * this.W + X;
        if (d > this.dep[k]) {
          this.dep[k] = d;
          this.id[k] = id;
        }
      }
    this.balls.push(ci, cj, cz / ZP, r, h / ZP / r);
  }

  /** Height field over a floor rectangle, with skirts down to the floor on the two near sides. */
  terrain(i0: number, j0: number, a: number, b: number, step: number, hf: (i: number, j: number) => number, tex: (i: number, j: number, z: number, up: number) => number) {
    const na = Math.ceil(a / step);
    const nb = Math.ceil(b / step);
    const g = new Float32Array((na + 1) * (nb + 1));
    const at = (p: number, q: number) => g[Math.min(nb, Math.max(0, q)) * (na + 1) + Math.min(na, Math.max(0, p))];
    for (let q = 0; q <= nb; q++) for (let p = 0; p <= na; p++) g[q * (na + 1) + p] = Math.max(0, hf(i0 + p * step, j0 + q * step));
    const grid = (i: number, j: number): V => {
      const p = Math.round((i - i0) / step);
      const q = Math.round((j - j0) / step);
      return norm([(at(p - 1, q) - at(p + 1, q)) / (2 * step * ZP), (at(p, q - 1) - at(p, q + 1)) / (2 * step * ZP), 1]);
    };
    const id = this.add({ tex: (i, j, z) => tex(i, j, z, grid(i, j)[2]), n: [0, 0, 1], kind: 3, c: [0, 0, 0], r: 0, grid });
    const v = (p: number, q: number): V => [i0 + p * step, j0 + q * step, at(p, q)];
    for (let q = 0; q < nb; q++)
      for (let p = 0; p < na; p++) {
        const [w, x, y, z] = [v(p, q), v(p + 1, q), v(p + 1, q + 1), v(p, q + 1)];
        if (w[2] + x[2] + y[2] + z[2] < 0.05) continue;
        this.tri(w, x, y, id);
        this.tri(w, y, z, id);
      }
    const side = this.add({ tex: (i, j, z) => tex(i, j, z, 0), n: [0, 1, 0], kind: 0, c: [0, 0, 0], r: 0 });
    const side2 = this.add({ tex: (i, j, z) => tex(i, j, z, 0), n: [1, 0, 0], kind: 0, c: [0, 0, 0], r: 0 });
    const low = (p: V): V => [p[0], p[1], 0];
    for (let p = 0; p < na; p++) {
      const [x, y] = [v(p, nb), v(p + 1, nb)];
      if (x[2] + y[2] > 0.05) { this.tri(low(x), low(y), y, side); this.tri(low(x), y, x, side); }
    }
    for (let q = 0; q < nb; q++) {
      const [x, y] = [v(na, q), v(na, q + 1)];
      if (x[2] + y[2] > 0.05) { this.tri(low(x), low(y), y, side2); this.tri(low(x), y, x, side2); }
    }
  }

  /** Cable or pole: w fine px wide. alpha below 0.78 also keeps it free of the ink outline. */
  line(a: V, b: V, c: number, w = 1, alpha = 1, tall = 1) {
    const id = this.add({ tex: () => c, n: [0.6, 0.3, 0.7], kind: 0, c: a, r: 0, alpha, glow: true });
    const X = (p: V) => (2 * (p[0] - p[1]) + this.gx) * RES;
    const Y = (p: V) => (p[0] + p[1] - p[2] + this.gy) * RES;
    const [x0, y0, x1, y1] = [X(a), Y(a), X(b), Y(b)];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const [d0, d1] = [a[0] + a[1] + a[2] + 0.6, b[0] + b[1] + b[2] + 0.6];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = F(x0 + (x1 - x0) * t);
      const y = F(y0 + (y1 - y0) * t);
      this.dot(x, y, d0 + (d1 - d0) * t, id, w, tall === 1 ? w : tall);
    }
  }
  private dot(x: number, y: number, d: number, id: number, w: number, h: number) {
    for (let q = 0; q < h; q++)
      for (let p = 0; p < w; p++) {
        const X = x + p;
        const Y = y - q;
        if (X < 0 || Y < 0 || X >= this.W || Y >= this.H) continue;
        const k = Y * this.W + X;
        if (d > this.dep[k]) {
          this.dep[k] = d;
          this.id[k] = id;
        }
      }
  }
  /** Small upright mark facing the viewer (a person, a lamp, a statue pixel), sizes in fine px. */
  mark(i: number, j: number, z: number, c: number, w = 1, h = 1, dx = 0) {
    const id = this.add({ tex: () => c, n: [0, 0, 1], kind: 0, c: [i, j, z], r: 0, glow: true });
    this.dot(Math.round((2 * (i - j) + this.gx) * RES - w / 2 + dx), Math.round((i + j - z + this.gy) * RES) - 1, i + j + z + 0.8, id, w, h);
  }

  /** Is the point visible, i.e. not hidden behind something nearer? */
  sees(i: number, j: number, z: number): boolean {
    const x = Math.round((2 * (i - j) + this.gx) * RES);
    const y = Math.round((i + j - z + this.gy) * RES);
    return x >= 0 && y >= 0 && x < this.W && y < this.H && this.dep[y * this.W + x] <= i + j + z + 1.5;
  }

  private shadowMap() {
    const T = this.tris;
    const s = (i: number, j: number) => (i * E1[0] + j * E1[1]) / TEXEL;
    const t = (i: number, j: number, k: number) => (i * E2[0] + j * E2[1] + k * E2[2]) / TEXEL;
    const l = (i: number, j: number, k: number) => i * LIGHT[0] + j * LIGHT[1] + k * LIGHT[2];
    let [s0, s1, t0, t1] = [1e9, -1e9, 1e9, -1e9];
    const seen = (a: number, b: number) => { s0 = Math.min(s0, a); s1 = Math.max(s1, a); t0 = Math.min(t0, b); t1 = Math.max(t1, b); };
    for (let k = 0; k < T.length; k += 10) for (let q = 0; q < 9; q += 3) seen(s(T[k + q], T[k + q + 1]), t(T[k + q], T[k + q + 1], T[k + q + 2]));
    for (let k = 0; k < this.balls.length; k += 5) seen(s(this.balls[k], this.balls[k + 1]), t(this.balls[k], this.balls[k + 1], this.balls[k + 2]));
    if (s1 < s0) [s0, s1, t0, t1] = [0, 1, 0, 1];
    s0 -= 20; t0 -= 20;
    const w = Math.ceil(s1 - s0) + 20;
    const h = Math.ceil(t1 - t0) + 20;
    const map = new Float32Array(w * h).fill(-1e9);
    for (let k = 0; k < T.length; k += 10) {
      const p = (q: number) => [s(T[k + q], T[k + q + 1]) - s0, t(T[k + q], T[k + q + 1], T[k + q + 2]) - t0, l(T[k + q], T[k + q + 1], T[k + q + 2])];
      const [a, b, c] = [p(0), p(3), p(6)];
      const cut = this.surf[T[k + 9]].cut;
      fill(map, null, w, h, a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], 0, cut && ((x, y, d) => {
        const e = (x + s0) * TEXEL;
        const f = (y + t0) * TEXEL;
        return cut(e * E1[0] + f * E2[0] + d * LIGHT[0], e * E1[1] + f * E2[1] + d * LIGHT[1], (f * E2[2] + d * LIGHT[2]) * ZP);
      }));
    }
    for (let k = 0; k < this.balls.length; k += 5) {
      const [i, j, z, r, sq] = this.balls.slice(k, k + 5);
      const [cs, ct, cl] = [s(i, j) - s0, t(i, j, z) - t0, l(i, j, z)];
      const R = (r / TEXEL) * 0.92;
      const Rt = R * Math.max(0.5, Math.min(1.6, 0.4 + 0.6 * sq));
      for (let y = Math.max(0, F(ct - Rt)); y <= Math.min(h - 1, ct + Rt); y++)
        for (let x = Math.max(0, F(cs - R)); x <= Math.min(w - 1, cs + R); x++) {
          const q = 1 - ((x + 0.5 - cs) / R) ** 2 - ((y + 0.5 - ct) / Rt) ** 2;
          if (q > 0) map[y * w + x] = Math.max(map[y * w + x], cl + Math.sqrt(q) * r * 0.9);
        }
    }
    return (i: number, j: number, k: number) => {
      const x = F(s(i, j) - s0);
      const y = F(t(i, j, k) - t0);
      return x >= 0 && y >= 0 && x < w && y < h && map[y * w + x] > l(i, j, k) + 0.32;
    };
  }

  /** Light every visible pixel and return the picture. */
  render(): HTMLCanvasElement {
    const { W, H, dep, id, surf, gx, gy } = this;
    const dark = this.shadowMap();
    return canvas(W, H, (ctx) => {
      const img = ctx.createImageData(W, H);
      const px = new Uint32Array(img.data.buffer);
      for (let Y = 0, k = 0; Y < H; Y++)
        for (let X = 0; X < W; X++, k++) {
          const sid = id[k];
          if (!sid) continue;
          const f = surf[sid];
          const d = dep[k];
          const y = (Y + 0.5) / RES - gy;
          const df = ((X + 0.5) / RES - gx) / 2;
          const sm = (d + y) / 2;
          const i = (sm + df) / 2;
          const j = (sm - df) / 2;
          const z = (d - y) / 2;
          let c = f.tex(i, j, z);
          if (!f.glow) {
            let n = f.n;
            if (f.kind === 1) {
              const a = i - f.c[0];
              const b = j - f.c[1];
              const l = Math.hypot(a, b) || 1;
              n = [(a / l) * f.n[0], (b / l) * f.n[0], f.n[2]];
            } else if (f.kind === 2) {
              n = norm([i - f.c[0], j - f.c[1], (z - f.c[2]) / ZP / (f.r * f.r)]);
            } else if (f.kind === 3) n = f.grid!(i, j);
            const sun = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
            let t = 0.58 + 0.1 * Math.max(0, n[2]) + 0.05 * n[0];
            const lit = sun > 0.02 && !dark(i + n[0] * 0.3, j + n[1] * 0.3, z / ZP + n[2] * 0.3);
            if (lit) t += 0.52 * sun;
            if (f.kind) t = Math.round(t * 14) / 14;
            // a thing standing in front throws a thin dark edge on what lies behind it
            if ((X > 0 && dep[k - 1] > d + 4) || (X + 1 < W && dep[k + 1] > d + 4) || (Y + 1 < H && dep[k + W] > d + 5)) t *= 0.84;
            c = sh(c, t);
            if (!lit) c = mix(c, 0x3a4668, 0.09); // shade is a little blue
          }
          const al = f.alpha === undefined ? 255 : F(f.alpha * 255);
          px[k] = (al << 24) | ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255);
        }
      ctx.putImageData(img, 0, 0);
    });
  }
}

type Buf = Float32Array;
/** Depth-tested triangle fill on pixel centres (larger depth is nearer). */
function fill(dep: Buf, ids: Uint16Array | null, W: number, H: number, ax: number, ay: number, ad: number, bx: number, by: number, bd: number, cx: number, cy: number, cd: number, id: number, cut?: (x: number, y: number, d: number) => boolean) {
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(area) < 1e-4) return;
  const A = ((bd - ad) * (cy - ay) - (cd - ad) * (by - ay)) / area;
  const Bb = ((cd - ad) * (bx - ax) - (bd - ad) * (cx - ax)) / area;
  const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5));
  const y1 = Math.min(H - 1, F(Math.max(ay, by, cy) - 0.5));
  const EPS = 1e-4;
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5;
    let lo = 1e9;
    let hi = -1e9;
    const edge = (px: number, py: number, qx: number, qy: number) => {
      if (py === qy || (yc < py && yc < qy) || (yc > py && yc > qy)) return;
      const x = px + ((yc - py) * (qx - px)) / (qy - py);
      if (x < lo) lo = x;
      if (x > hi) hi = x;
    };
    edge(ax, ay, bx, by);
    edge(bx, by, cx, cy);
    edge(cx, cy, ax, ay);
    const x0 = Math.max(0, Math.ceil(lo - 0.5 - EPS));
    const x1 = Math.min(W - 1, F(hi - 0.5 + EPS));
    let d = ad + (x0 + 0.5 - ax) * A + (yc - ay) * Bb;
    for (let x = x0, k = y * W + x0; x <= x1; x++, k++, d += A)
      if (d > dep[k] && !(cut && cut(x + 0.5, yc, d))) {
        dep[k] = d;
        if (ids) ids[k] = id;
      }
  }
}

/** A sprite whose still part is rendered once; `move` paints the moving bits of each frame on top. */
export function still(a: number, b: number, build: (s: Scene) => void, move?: (ctx: C2, s: Scene, f: number) => void, frames = 1, fps = 1): LandmarkSprite {
  let s: Scene | null = null;
  let pic: HTMLCanvasElement | null = null;
  return prop(a, b, (ctx, gx, gy, f) => {
    if (!s || !pic) {
      s = new Scene(2 * (a + b) + 48, a + b + 250, gx, gy); // same canvas as prop() makes
      build(s);
      pic = s.render();
    }
    ctx.drawImage(pic, 0, 0, pic.width / RES, pic.height / RES);
    move?.(ctx, s, f);
  }, frames, fps);
}
