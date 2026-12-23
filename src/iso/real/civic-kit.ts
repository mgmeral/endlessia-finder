/** Materials and building parts shared by the civic redraws: masonry, roofs, windows, battlements, towers, trees, rock. */
import { Scene, ZP, fbm, rnd, sh, vn, type Mat, type PosTex, type Tex } from './civic-scene';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;

// ---------------------------------------------------------------- walls

/** Dressed stone in courses; `ch` px high, `bw` steps long. */
export const ashlar = (c: number, seed = 1, ch = 3, bw = 1.7, vary = 0.1): Tex => (u, s) => {
  const row = F(s / ch);
  const uu = u / bw + (row % 2) * 0.5 + rnd(row, seed) * 0.3;
  const t = 1 + (rnd(F(uu), row, seed) - 0.5) * 2 * vary + (vn(u / 7, s / 16, seed) - 0.5) * 0.16;
  if (mod(s, ch) < 0.5) return sh(c, t * 0.84);
  return mod(uu, 1) * bw < 0.25 ? sh(c, t * 0.87) : sh(c, Math.min(1.12, t));
};
/** Rough field stone. */
export const rubble = (c: number, seed = 1): Tex => (u, s) => {
  const row = F(s / 2);
  const col = F(u * 0.9 + rnd(row, seed, 3) * 2);
  const t = 0.86 + rnd(col, row, seed) * 0.26 + (vn(u / 8, s / 14, seed) - 0.5) * 0.18;
  return sh(c, mod(s + rnd(col, row, seed + 1), 2) < 0.5 ? t * 0.82 : t);
};
export const brick = (c: number, seed = 1): Tex => (u, s) => {
  const row = F(s / 1.5);
  const t = 0.92 + rnd(F(u * 1.3 + (row % 2) * 0.5), row, seed) * 0.15 + (vn(u / 8, s / 15, seed) - 0.5) * 0.14;
  return mod(s, 1.5) < 0.5 ? sh(c, t * 0.88) : sh(c, t);
};
/** Lime plaster: soft stains, damp foot. */
export const plaster = (c: number, seed = 1): Tex => (u, s) => {
  const t = 0.95 + (vn(u / 3.5, s / 9, seed) - 0.5) * 0.16 + (s < 3 ? -0.07 : 0);
  return sh(c, t + (rnd(u * 4, s * 2, seed) > 0.965 ? -0.07 : 0));
};
/** Upright boards. */
export const boards = (c: number, seed = 1, w = 0.75): Tex => (u, s) => {
  const k = F(u / w);
  const t = 0.88 + rnd(k, F(s / 11 + rnd(k, 5)), seed) * 0.24;
  return sh(c, mod(u, w) < 0.25 ? t * 0.7 : rnd(k, F(s / 2), seed + 2) > 0.9 ? t * 0.9 : t);
};
/** Different material for a band [z0, z1) of the wall. */
export const band = (base: Tex, z0: number, z1: number, t: Tex | number): Tex => (u, s, W, H) => (s >= z0 && s < z1 ? (typeof t === 'number' ? t : t(u, s, W, H)) : base(u, s, W, H));
/** Projecting stone cornice line at the top and a plinth at the foot, drawn in light and shade. */
export const framed = (base: Tex, trim: number, plinth = 3, cornice = 2, corner = 0.6): Tex => (u, s, W, H) => {
  if (s > H - cornice) return s > H - 0.6 ? sh(trim, 1.08) : trim;
  if (s > H - cornice - 0.6) return sh(base(u, s, W, H), 0.72);
  if (s < plinth) return s > plinth - 0.6 ? sh(trim, 1.04) : sh(trim, 0.86);
  if (corner && (u < corner || u > W - corner)) return mod(F(s / 2.5), 2) ? trim : sh(trim, 0.92);
  return base(u, s, W, H);
};

// ---------------------------------------------------------------- windows

export interface Row {
  /** Sill and head, px above the foot of the wall. */
  b: number;
  t: number;
  /** Half width, steps. */
  w?: number;
  /** 1 = round head, 2 = pointed. */
  arch?: 0 | 1 | 2;
  /** Little cap over the window: 1 = flat hood, 2 = pediment. */
  hood?: 0 | 1 | 2;
  /** Only every n-th bay, or only bays that pass. */
  only?: (k: number, n: number) => boolean;
  /** Balcony railing in front of the lower part. */
  rail?: number;
  glass?: number;
  shutter?: number;
}
const GLASS = 0x3b4a5e;
/** One opening centred on cu; 0 where the wall goes on. */
export function opening(u: number, s: number, cu: number, r: Row, trim: number): number {
  const w = r.w ?? 0.55;
  const d = Math.abs(u - cu);
  if (d > w * 2.2 + 0.6 || s < r.b - 2 || s > r.t + w * 5 + 4) return 0;
  const zs = r.arch ? r.t - w * ZP * (r.arch === 2 ? 1.5 : 1) : r.t;
  const inside = (ww: number, zb: number, up: number) =>
    s >= zb && d < ww && (s < zs || (r.arch === 1 ? (d / ww) ** 2 + ((s - zs) / (ww * ZP)) ** 2 < 1 : r.arch === 2 ? d / ww < 1 - ((s - zs) / (ww * ZP * 1.5 + up)) ** 1.6 : s < r.t + up));
  if (inside(w, r.b, 0)) {
    const g = r.glass ?? GLASS;
    if (r.rail && s < r.b + 2.5) return mod(u, 0.5) < 0.25 || s > r.b + 2 ? r.rail : sh(g, 0.8);
    if (s > r.t - 1 || u - cu > w - 0.25) return sh(g, 0.62); // the reveal throws its shade
    if (w > 0.6 && d < 0.13) return sh(trim, 0.86);
    if (r.t - r.b > 6 && Math.abs(s - (r.b + (r.t - r.b) * 0.58)) < 0.3) return sh(trim, 0.82);
    return rnd(F(cu * 3), r.b, 9) > 0.72 ? sh(g, 1.22) : sh(g, 0.94 + (s - r.b) * 0.015);
  }
  if (r.shutter && d < w + 0.55 && s >= r.b && s < zs) return mod(s, 1) < 0.5 ? sh(r.shutter, 0.8) : r.shutter;
  if (s >= r.b - 1 && s < r.b && d < w + 0.4) return s >= r.b - 0.5 ? sh(trim, 1.12) : sh(trim, 0.74); // sill
  if (inside(w + 0.27, r.b, 0.7)) return trim;
  if (r.hood && s > r.t + 0.7 && d < w + 0.6) {
    if (r.hood === 1 && s < r.t + 1.9) return s < r.t + 1.2 ? sh(trim, 0.72) : sh(trim, 1.1);
    if (r.hood === 2 && s < r.t + 0.9 + (w + 0.6 - d) * 2.2) return s < r.t + 1.3 ? sh(trim, 0.72) : sh(trim, 1.08);
  }
  return 0;
}
/** Rows of windows in evenly spaced bays, `pitch` steps apart. */
export const windows = (base: Tex, pitch: number, rows: Row[], trim: number, o: { margin?: number; pilaster?: number } = {}): Tex => (u, s, W, H) => {
  const m = o.margin ?? 0.4;
  const span = W - 2 * m;
  const n = Math.max(1, Math.round(span / pitch));
  const p = span / n;
  const k = F((u - m) / p);
  if (k >= 0 && k < n) {
    const cu = m + (k + 0.5) * p;
    for (const r of rows) {
      if (r.only && !r.only(k, n)) continue;
      const c = opening(u, s, cu, r, trim);
      if (c) return c;
    }
    if (o.pilaster !== undefined) {
      const e = Math.min(u - m - k * p, (k + 1) * p + m - u);
      if (e < 0.35 && s > o.pilaster) return e < 0.12 ? sh(trim, 0.92) : sh(trim, 1.05);
    }
  }
  return base(u, s, W, H);
};

// ---------------------------------------------------------------- roofs

/** Round clay tiles running down the slope. */
export const clay = (c: number, seed = 1): Tex => (u, s) => {
  const row = F(s / 2);
  const col = F(u * 2);
  const t = 0.92 + rnd(col, row, seed) * 0.2 + (vn(u / 4, s / 8, seed) - 0.5) * 0.18;
  return sh(c, mod(s, 2) < 0.5 ? t * 0.72 : col % 2 ? t * 0.84 : t);
};
/** Slates or flat tiles in rows. */
export const slate = (c: number, seed = 1): Tex => (u, s) => {
  const row = F(s / 1.8);
  const t = 0.9 + rnd(F(u * 1.4 + (row % 2) * 0.5), row, seed) * 0.2 + (vn(u / 4, s / 9, seed) - 0.5) * 0.12;
  return sh(c, mod(s, 1.8) < 0.5 ? t * 0.78 : t);
};
/** Lead or copper sheets with standing seams. */
export const sheet = (c: number, seed = 1, w = 1.25): Tex => (u, s) => sh(c, (mod(u, w) < 0.25 ? 0.82 : 1) * (0.94 + vn(u / 3, s / 9, seed) * 0.13));

/** Pitched roof, ridge along X ('x') or Y ('y'), with gable walls and an overhang. */
export function gable(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, axis: 'x' | 'y', roof: Tex, wall: Mat, over = 0.6) {
  const o = over;
  const drop = axis === 'x' ? (h * o * 2) / b : (h * o * 2) / a;
  if (axis === 'x') {
    const m = j + b / 2;
    s.face([[i, j + b, z], [i, j, z], [i, m, z + h]], wall);
    s.face([[i + a, j + b, z], [i + a, j, z], [i + a, m, z + h]], wall);
    s.face([[i - o, j + b + o, z - drop], [i + a + o, j + b + o, z - drop], [i + a + o, m, z + h], [i - o, m, z + h]], roof);
    s.face([[i + a + o, j - o, z - drop], [i - o, j - o, z - drop], [i - o, m, z + h], [i + a + o, m, z + h]], roof);
  } else {
    const m = i + a / 2;
    s.face([[i, j + b, z], [i + a, j + b, z], [m, j + b, z + h]], wall);
    s.face([[i + a + o, j + b + o, z - drop], [i + a + o, j - o, z - drop], [m, j - o, z + h], [m, j + b + o, z + h]], roof);
    s.face([[i - o, j - o, z - drop], [i - o, j + b + o, z - drop], [m, j + b + o, z + h], [m, j - o, z + h]], roof);
  }
}
/** Hipped roof: every side slopes in by `inset` steps (half the depth closes it to a ridge). */
export function hip(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, roof: Tex, inset = Math.min(a, b) / 2, over = 0.6, flat?: Mat) {
  const o = over;
  const A = [i - o, j - o, i + a + o, j + b + o];
  const n = inset;
  const T = [i + n, j + n, i + a - n, j + b - n];
  const t = z + h;
  s.face([[A[0], A[3], z], [A[2], A[3], z], [T[2], T[3], t], [T[0], T[3], t]], roof);
  s.face([[A[2], A[3], z], [A[2], A[1], z], [T[2], T[1], t], [T[2], T[3], t]], roof);
  s.face([[A[2], A[1], z], [A[0], A[1], z], [T[0], T[1], t], [T[2], T[1], t]], roof);
  s.face([[A[0], A[1], z], [A[0], A[3], z], [T[0], T[3], t], [T[0], T[1], t]], roof);
  if (T[2] - T[0] > 0.1 && T[3] - T[1] > 0.1) s.flat(T[0], T[1], t, T[2] - T[0], T[3] - T[1], flat ?? roof);
}

// ---------------------------------------------------------------- battlements, towers, domes

/** Straight wall `t` steps thick with a parapet walk; merlons on the edge. Any direction. */
export function curtain(s: Scene, i0: number, j0: number, i1: number, j1: number, z0: number, h: number, mat: Tex, t = 1.8, merlon = true, walk = 0xa39a88) {
  const L = Math.hypot(i1 - i0, j1 - j0);
  const [ui, uj] = [(i1 - i0) / L, (j1 - j0) / L];
  const [ni, nj] = [(-uj * t) / 2, (ui * t) / 2];
  s.prism([[i0 + ni, j0 + nj], [i1 + ni, j1 + nj], [i1 - ni, j1 - nj], [i0 - ni, j0 - nj]], z0, z0 + h, mat, walk);
  if (!merlon) return;
  const n = Math.max(1, Math.round(L / 2.2));
  for (const side of [1, -1])
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.2) / n) * L;
      const b = ((k + 0.75) / n) * L;
      const q = (d: number, w: number): [number, number] => [i0 + ui * d + ni * side * w, j0 + uj * d + nj * side * w];
      s.prism([q(a, 1), q(b, 1), q(b, 0.45), q(a, 0.45)], z0 + h, z0 + h + 3, mat);
    }
}
const wrap = (t: Tex, r: number, H: number) => (az: number, z: number) => t(az * 2 * Math.PI * r, z, 2 * Math.PI * r, H);
/** Merlons round a circle. */
function crown(s: Scene, i: number, j: number, z: number, r: number, mat: Tex, h = 3) {
  const n = Math.max(6, Math.round(r * 2.8));
  s.lathe(i, j, z, [[r, 0], [r, h]], wrap(mat, r, h), { cut: (az, zz) => zz > 0.8 && mod(az * n, 1) > 0.58 });
  s.lathe(i, j, z, [[r - 0.6, h], [r - 0.6, 0]], wrap(mat, r, h), { cut: (az, zz) => zz > 0.8 && mod(az * n, 1) > 0.58 });
}
interface TowerOpts {
  /** Cone roof height; 0 = open top with battlements. */
  roof?: number;
  rc?: Tex;
  /** Windows: slit rows at these heights. */
  slits?: number[];
  sides?: number;
  /** Overhanging gallery under the top, px high. */
  gallery?: number;
  glass?: number;
  gold?: boolean;
}
/** Round (or many sided) tower. */
export function turret(s: Scene, i: number, j: number, z: number, r: number, h: number, mat: Tex, o: TowerOpts = {}) {
  const w = wrap(mat, r, h);
  const n = Math.max(4, Math.round(r * 1.6));
  s.lathe(i, j, z, [[r * 1.06, 0], [r, 3], [r, h]], (az, zz) => {
    const a = mod(az * n * 2, 1) - 0.5;
    for (const q of o.slits ?? []) if (zz > q && zz < q + 4 && Math.abs(a) * r * Math.PI / n < 0.36) return zz > q + 3.4 ? sh(o.glass ?? 0x2b2f38, 0.8) : o.glass ?? 0x2b2f38;
    return w(az, zz);
  }, { seg: o.sides ?? 24 });
  let R = r;
  let top = z + h;
  if (o.gallery) {
    R = r + 0.7;
    s.lathe(i, j, top - 2, [[r, 0], [R, 2], [R, 2 + o.gallery]], (az, zz) => (zz < 2 ? (mod(az * n * 4, 1) < 0.5 ? sh(mat(1, 1.5, 9, 9), 0.7) : mat(1, 1.5, 9, 9)) : w(az, zz)), { seg: o.sides ?? 24 });
    top += o.gallery;
  }
  if (o.roof) {
    const rc = o.rc ?? slate(0x5d6d7e);
    const e = R + 0.55;
    s.lathe(i, j, top - 0.6, [[e, 0], [e * 0.52, o.roof * 0.44], [0.12, o.roof]], (az, zz, rr) => rc(az * 2 * Math.PI * Math.max(1, rr), zz, 9, 9), { seg: o.sides ?? 24 });
    finial(s, i, j, top + o.roof - 1, o.roof > 16 ? 5 : 3, o.gold ? 0xf1c40f : 0xb9b3a0);
  } else {
    s.lathe(i, j, top, [[R, 0], [0, 0.01]], () => 0x9a917f);
    crown(s, i, j, top, R, mat);
  }
}
/** Square tower with battlements or a hipped roof; (i, j) is its back corner. */
export function keep(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, mat: Tex | [Tex, Tex], o: { roof?: number; rc?: Tex; machicol?: boolean } = {}) {
  const m = Array.isArray(mat) ? mat[0] : mat;
  const p = o.machicol ? 0.7 : 0;
  s.box(i, j, z, a, b, h, mat, 0x9a917f);
  if (p) {
    const corb: Tex = (u, q, W, H) => (q < 1.6 && mod(u, 1.1) < 0.5 ? 0x2f2b26 : m(u, q, W, H));
    s.box(i - p, j - p, z + h - 2, a + 2 * p, b + 2 * p, 4.5, corb, 0x9a917f);
  }
  const top = z + h + (p ? 2.5 : 0);
  if (o.roof) return hip(s, i - p, j - p, top, a + 2 * p, b + 2 * p, o.roof, o.rc ?? slate(0x5d6d7e));
  const [x0, y0, x1, y1] = [i - p, j - p, i + a + p, j + b + p];
  const row = (n: number, at: (k: number) => [number, number, number, number]) => { for (let k = 0; k < n; k++) { const [x, y, w, d] = at(k); s.box(x, y, top, w, d, 3, m); } };
  const na = Math.max(2, Math.round((x1 - x0) / 2.1));
  const nb = Math.max(2, Math.round((y1 - y0) / 2.1));
  const sa = (x1 - x0 - 1.2) / (na - 1);
  const sb = (y1 - y0 - 1.2) / (nb - 1);
  row(na, (k) => [x0 + k * sa, y0, 1.2, 0.6]);
  row(nb, (k) => [x0, y0 + k * sb, 0.6, 1.2]);
  row(na, (k) => [x0 + k * sa, y1 - 0.6, 1.2, 0.6]);
  row(nb, (k) => [x1 - 0.6, y0 + k * sb, 0.6, 1.2]);
}
export function finial(s: Scene, i: number, j: number, z: number, h: number, c = 0xf1c40f) {
  s.line([i, j, z], [i, j, z + h], c, 1);
  s.mark(i, j, z + h * 0.45, sh(c, 1.2), 2, 2);
}
/** Dome of radius r and height h (px) with ribs. */
export function cupola(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number, o: { ribs?: number; bulb?: number; rib?: number } = {}) {
  const prof: [number, number][] = [];
  const b = o.bulb ?? 0;
  for (let k = 0; k <= 9; k++) {
    const t = k / 9;
    prof.push(b ? [r * (t < 0.3 ? 0.86 + 0.14 * Math.sin((t / 0.3) * 1.57) + b * Math.sin((t / 0.3) * 1.57) * 0.3 : (1 + b * 0.3) * Math.cos(((t - 0.3) / 0.7) * 1.57) ** (1 + b * 0.6)), h * t] : [r * Math.cos(t * 1.57), h * Math.sin(t * 1.57)]);
  }
  prof[9][0] = 0;
  const n = o.ribs ?? Math.max(8, Math.round(r * 3));
  s.lathe(i, j, z, prof, (az, zz) => (zz < h * 0.93 && mod(az * n, 1) < 0.16 ? o.rib ?? sh(c, 0.84) : sh(c, 0.96 + 0.08 * vn(az * 20, zz / 4, 3))), { seg: 32 });
}
/** Round drum with arched windows. */
export function drum(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number, n = 12, glass = GLASS) {
  s.lathe(i, j, z, [[r, 0], [r, h - 1.5], [r + 0.4, h - 1.2], [r + 0.4, h]], (az, zz) => {
    const a = Math.abs(mod(az * n, 1) - 0.5);
    if (zz > h - 1.2) return sh(c, 1.06);
    if (zz > h * 0.22 && zz < h * 0.78 && a < 0.2) return zz > h * 0.7 && a > 0.12 ? c : glass;
    return a > 0.42 ? sh(c, 1.05) : sh(c, 0.94);
  }, { seg: 32 });
}
/** Column with base and capital. */
export function column(s: Scene, i: number, j: number, z: number, r: number, h: number, c: number) {
  s.lathe(i, j, z, [[r * 1.5, 0], [r * 1.4, 1], [r, 1.2], [r * 0.88, h - 2], [r * 1.5, h - 0.8], [r * 1.5, h]], () => c, { seg: 10 });
}

// ---------------------------------------------------------------- landscape

const leafy = (c: number, seed: number): PosTex => (i, j, z) => sh(c, 0.72 + rnd(i * 2 + 900, j * 2 + F(z) * 7 + 900, seed) * 0.5);
export function tree(s: Scene, i: number, j: number, z: number, r: number, c = 0x5f8f3e, seed = 1) {
  s.box(i - 0.3, j - 0.3, z, 0.6, 0.6, r * 2.6, 0x5d4030);
  const zz = z + r * 3.6;
  const t = leafy(c, seed);
  s.ball(i, j, zz, r * 0.8, r * 2.1, t, 0.12);
  for (let k = 0; k < 6; k++) {
    const a = k * 1.05 + rnd(k, seed) * 0.8;
    s.ball(i + Math.cos(a) * r * 0.6, j + Math.sin(a) * r * 0.6, zz + (rnd(k, seed, 4) - 0.6) * r * 1.8, r * 0.5, r * 1.25, t, 0.14);
  }
}
export function conifer(s: Scene, i: number, j: number, z: number, r: number, h: number, c = 0x35603a, seed = 1) {
  s.box(i - 0.25, j - 0.25, z, 0.5, 0.5, 3, 0x4d3828);
  const prof: [number, number][] = [];
  const n = Math.max(3, Math.round(h / 6));
  for (let k = 0; k < n; k++) {
    const t = k / n;
    prof.push([r * (1 - t) + 0.1, h * t], [r * (1 - t) * 0.6 + 0.05, h * (t + 0.75 / n)]);
  }
  prof.push([0, h]);
  s.lathe(i, j, z + 2, prof, (az, zz) => sh(c, 0.72 + rnd(az * 26, zz, seed) * 0.5), { seg: 12 });
}
export function cypress(s: Scene, i: number, j: number, z: number, r: number, h: number, c = 0x3f6236, seed = 1) {
  s.ball(i, j, z + h / 2, r, h / 2, leafy(c, seed), 0.1);
}
/** Clipped hedge. */
export const hedge = (s: Scene, i: number, j: number, z: number, a: number, b: number, h = 2.5, c = 0x4f7d3a) => s.box(i, j, z, a, b, h, (u, q) => sh(c, 0.8 + rnd(u * 3, q * 2, 4) * 0.35), (u, q) => sh(c, 0.92 + rnd(u * 3, q, 5) * 0.3));

/** Bedded rock: tilted strata, cracks, grass where it lies flat enough. */
export const rock = (c: number, o: { grass?: number; snow?: number; tilt?: number; bed?: number; flat?: number } = {}) => (i: number, j: number, z: number, up: number): number => {
  const n = fbm(i / 5, j / 5 + z / 22, 7);
  if (o.snow !== undefined && z + n * 26 - 13 > o.snow && up > 0.2) return sh(0xf2f6fb, 0.94 + n * 0.1);
  if (o.grass && up > (o.flat ?? 0.62) + (n - 0.5) * 0.5) return sh(o.grass, 0.78 + rnd(i * 2, j * 2, 3) * 0.2 + n * 0.25);
  const bed = o.bed ?? 5;
  const q = (z + (i - j) * (o.tilt ?? 0.18) + n * 7) / bed;
  const t = 0.8 + rnd(F(q), 1, 5) * 0.22 + (n - 0.5) * 0.35;
  if (mod(q, 1) < 0.14) return sh(c, t * 0.74);
  if (vn(i * 0.8 - j * 0.8, z / 11, 21) > 0.8) return sh(c, t * 0.78);
  return sh(c, t + (rnd(i * 3, z, 8) > 0.88 ? 0.09 : 0));
};
/** Wooded mountain with bare crags and snow above `snow`. */
export const alp = (c: number, forest: number, snow: number) => {
  const r = rock(c, { snow, bed: 9, tilt: 0.5 });
  return (i: number, j: number, z: number, up: number): number => {
    const edge = snow * 0.62 + (vn(i / 4, j / 4, 31) - 0.5) * 34;
    if (z < edge && vn(i / 2.4, z / 9 + j / 2.4, 12) > 0.24) {
      const k = rnd(i * 2.2, j * 2.2 + F(z / 2.5) * 3, 6);
      return sh(forest, 0.66 + k * 0.5);
    }
    return r(i, j, z, up);
  };
};
/** Ridged peaks for `terrain`: a list of [i, j, radius, height]. */
export const peaks = (list: [number, number, number, number][], seed = 3) => (i: number, j: number) => {
  let m = 0;
  for (const [ci, cj, r, h] of list) {
    const d = Math.hypot(i - ci, j - cj) / r + (fbm(i / 9, j / 9, seed) - 0.5) * 0.35;
    if (d < 1) m = Math.max(m, h * (1 - d) ** 1.08 * (0.86 + 0.28 * Math.abs(vn(i / 5, j / 5, seed + 4) - 0.5) * 2));
  }
  return m;
};
/** Rippled water. */
export const ripples = (c: number): Tex => (u, s) => {
  const n = vn(u / 2.4, s / 2, 3);
  return sh(c, n > 0.8 ? 1.24 : n < 0.24 ? 0.88 : 1);
};
export const lawn = (c = 0x7fa653): Tex => (u, s) => sh(c, 0.88 + rnd(u * 3, s, 3) * 0.14 + vn(u / 5, s / 11, 4) * 0.12);
export const paving = (c: number, w = 2): Tex => (u, s) => sh(c, (mod(u, w) < 0.25 || mod(s, w * ZP) < 0.5 ? 0.88 : 1) * (0.95 + rnd(u / w, s / w / ZP, 2) * 0.1));
/** People as tiny dots of colour. */
export function folk(s: Scene, i: number, j: number, z: number, seed: number) {
  const shirts = [0xc0392b, 0x2980b9, 0xf1c40f, 0xf5f6fa, 0x27ae60, 0x34495e];
  s.mark(i, j, z, 0x3d4250, 2, 2);
  s.mark(i, j, z + 1, shirts[F(rnd(seed, 1) * 6) % 6], 2, 2);
  s.mark(i, j, z + 2, 0xe0ac69, 1, 1);
}
;
