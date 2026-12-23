/** Historic towns: Venice, Dubrovnik, Prague, Şirince, Safranbolu, Chefchaouen, Colmar, Hallstatt, the trulli and the town under the rock. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { px, type C2 } from '../raster';
import { C, Scene, ZP, mix, rnd, sh, still, vn, type Tex, type V } from './civic-scene';
import {
  ashlar, band, boards, brick, clay, conifer, cupola, curtain, cypress, drum, finial, folk, framed, gable, hip, keep, opening, paving, peaks, plaster, rock, ripples,
  rubble, sheet, slate, tree, turret, windows, type Row,
} from './civic-kit';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;
type Hf = (i: number, j: number) => number;
type Move = (ctx: C2, s: Scene, f: number) => void;
const pick = <T>(a: readonly T[], k: number, seed = 1) => a[F(rnd(k, seed, 77) * 0.999 * a.length)];

/** Town palettes: wall colours and roof colours. */
const TOWN: Record<string, { walls: string[]; roofs: string[] }> = {
  venice: { walls: ['#e6b98a', '#d98b5f', '#f3d9b1', '#c96f4a', '#e8c9a0'], roofs: ['#b5532f'] },
  walled: { walls: ['#efe6d2', '#e8dcc4', '#ddd1b6'], roofs: ['#d35400', '#d9743a', '#c0502b'] },
  prague: { walls: ['#f3e1b5', '#e8c9a0', '#f1d0c4', '#d8e2c8', '#efe6d2'], roofs: ['#b5532f', '#a0442f'] },
  sirince: { walls: ['#f5f1e8', '#efe8d8'], roofs: ['#b5532f', '#a0442f'] },
  ottoman: { walls: ['#f5f1e8', '#efe6d2'], roofs: ['#8b4a2f', '#a0522d'] },
  blue: { walls: ['#5dade2', '#85c1e9', '#3498db', '#aed6f1'], roofs: ['#f5f6fa'] },
  colmar: { walls: ['#f7dc6f', '#f1948a', '#82e0aa', '#85c1e9', '#f0b27a', '#bb8fce'], roofs: ['#8b3a2a', '#a0442f'] },
  hallstatt: { walls: ['#f5f1e8', '#f3e1b5', '#d6eaf8', '#fadbd8'], roofs: ['#4a4f55', '#6d4c41'] },
};

// ---------------------------------------------------------------- parts

interface Home {
  wall: Tex;
  roof: Tex;
  trim: number;
  rh?: number;
  axis?: 'x' | 'y' | 'hip';
  shutter?: number;
  /** Round-headed or pointed windows. */
  arch?: 0 | 1 | 2;
  pitch?: number;
  /** Colour of a shop awning over the ground floor, on the +Y side. */
  shop?: number;
  door?: number;
  over?: number;
  chimney?: boolean;
  floor?: number;
}
/** One town house: door, floors of windows, roof, chimney. */
function home(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, o: Home) {
  const fl = o.floor ?? 9;
  const rows: Row[] = [];
  for (let q = fl + 2.5; q + 5.5 < h; q += fl) rows.push({ b: q, t: q + 5.5, w: 0.5, arch: o.arch, shutter: o.shutter });
  const up = windows(o.wall, o.pitch ?? 2.8, rows, o.trim);
  const low = windows(o.wall, o.pitch ?? 2.8, [{ b: 3, t: 8, w: 0.5, arch: o.arch, shutter: o.shutter, only: (k, n) => k !== F(n / 2) }, { b: 0, t: 7.6, w: 0.62, arch: o.arch ? 1 : 0, glass: o.door ?? 0x5a3f2c, only: (k, n) => k === F(n / 2) }], o.trim);
  const all: Tex = (u, q, W, H) => (q < fl ? low : up)(u, q, W, H);
  s.box(i, j, z, a, b, h, all, sh(o.trim, 0.7));
  const rh = o.rh ?? 7;
  if (o.axis === 'hip') hip(s, i, j, z + h, a, b, rh, o.roof, Math.min(a, b) / 2 - 0.05, o.over ?? 0.7);
  else gable(s, i, j, z + h, a, b, rh, o.axis ?? 'x', o.roof, windows(o.wall, 3, [{ b: 1.4, t: 4.6, w: 0.4 }], o.trim), o.over ?? 0.5);
  if (o.shop) s.face([[i + 0.6, j + b + 1.6, z + 6.6], [i + a - 0.6, j + b + 1.6, z + 6.6], [i + a - 0.6, j + b, z + 9.4], [i + 0.6, j + b, z + 9.4]], (u) => (mod(u, 1) < 0.5 ? o.shop! : 0xf5f1e6));
  if (o.chimney !== false) { s.box(i + a * 0.28, j + b * 0.3, z + h + 1, 1, 1, rh + 2, sh(o.trim, 0.86), 0x4a3a30); }
}
/** Half-timbered wall: posts, rails and braces over plaster. */
const timber = (c: number, seed: number, wood = 0x5d4037, fl = 9, foot = 0): Tex => (u, q, W, H) => {
  if (q < foot) return rubble(0xb9a88c, seed)(u, q, W, H);
  const n = Math.max(2, Math.round(W / 2.1));
  const p = W / n;
  const [k, r] = [F(u / p), F(q / fl)];
  const [x, y] = [mod(u, p) / p, mod(q, fl) / fl];
  if (y * fl < 1 || x * p < 0.3 || u > W - 0.3 || q > H - 0.8) return sh(wood, 0.92 + rnd(u * 3, q, seed) * 0.2);
  const v = rnd(k, r, seed);
  if ((k === 0 || k === n - 1 || v > 0.72) && Math.abs(x - (k % 2 ? 1 - y : y)) < 0.13) return wood;
  return plaster(c, seed)(u, q, W, H);
};
/** Thin black outline-free figures walking between frames. */
function walkers(ctx: C2, s: Scene, f: number, list: [number, number, number][]) {
  const shirts = ['#c0392b', '#2980b9', '#f1c40f', '#f5f6fa', '#27ae60', '#34495e'];
  list.forEach(([i0, j0, z], k) => {
    const i = i0 + (k % 2 ? f : -f) * 0.7;
    if (!s.sees(i, j0, z + 1)) return;
    const [x, y] = [s.gx + 2 * (i - j0), s.gy + i + j0 - z];
    px(ctx, x, y - 1, 1, 1, '#3d4250');
    px(ctx, x, y - 2, 1, 1, shirts[k % 6]);
    px(ctx, x, y - 2.5, 0.5, 0.5, '#e0ac69');
  });
}
/** Sun glints on water, shifting between frames. */
function glints(ctx: C2, s: Scene, f: number, [i, j, a, b]: [number, number, number, number], z: number, n: number, c = 'rgba(236,248,255,0.75)') {
  for (let k = 0; k < n; k++) {
    const [x, y] = [i + rnd(k, 1 + f * 7) * a, j + rnd(k, 2 + f * 7) * b];
    if (!s.sees(x, y, z)) continue;
    px(ctx, s.gx + 2 * (x - y), s.gy + x + y - z, 1 + (k % 3) * 0.5, 0.5, c);
  }
}
/** Bridge across the river along X: arches cut through, deck following `top`. */
function span(s: Scene, i0: number, i1: number, j: number, b: number, top: (i: number) => number, arches: [number, number, number][], tex: Tex, deck: Tex, trim: number, rail = 3) {
  const under = (i: number) => { let m = 0; for (const [c, w, r] of arches) { const d = Math.abs(i - c) / w; if (d < 1) m = Math.max(m, r * Math.sqrt(1 - d * d)); } return m; };
  const n = Math.round((i1 - i0) / 0.75);
  const d = (i1 - i0) / n;
  for (let k = 0; k < n; k++) {
    const i = i0 + k * d;
    const [z0, z1] = [under(i + d / 2), top(i + d / 2)];
    s.box(i, j, z0, d, b, z1 - z0, [(u, q) => (z0 > 0 && q < 1.6 ? trim : tex(i + u, z0 + q, 99, 99)), (u, q) => tex(j + u, z0 + q, 99, 99)], (u, q) => deck(i + u, q, 99, 99));
    if (rail) for (const y of [j + b - 0.6, j]) s.box(i, y, z1, d, 0.6, rail, (u, q) => (q > rail - 0.8 ? sh(trim, 1.05) : mod(i + u, 1) < 0.5 ? trim : sh(trim, 0.8)), trim);
  }
}
/** Boat hull along X, pointed at both ends, sitting on water at height z. */
function boat(s: Scene, i: number, j: number, z: number, len: number, w: number, h: number, c: number, inner: number) {
  const p = (k: number, g: number): [number, number][] => [[i + g, j], [i + len * 0.25, j + (w / 2) * k], [i + len * 0.75, j + (w / 2) * k], [i + len - g, j], [i + len * 0.75, j - (w / 2) * k], [i + len * 0.25, j - (w / 2) * k]];
  s.prism(p(1, 0), z, z + h, c, c);
  s.face(p(0.62, len * 0.12).map(([x, y]) => [x, y, z + h + 0.1] as V), inner);
}
const person = (s: Scene, i: number, j: number, z: number, shirt: number, hat?: number) => { s.mark(i, j, z, 0x23262c, 2, 3); s.mark(i, j, z + 1.5, shirt, 2, 3); s.mark(i, j, z + 3, 0xe0ac69, 2, 1); if (hat) s.mark(i, j, z + 3.5, hat, 3, 1); };
function gondola(s: Scene, i: number, j: number) {
  boat(s, i, j, 0.4, 12, 1.7, 1.3, 0x1d1d20, 0x6e1f24);
  s.line([i + 0.4, j, 1.4], [i - 0.8, j, 4.4], 0x1d1d20, 2); s.line([i + 11.6, j, 1.4], [i + 12.9, j, 5.6], 0xcfd4d8, 2);
  person(s, i + 1.8, j, 1.8, 0xf5f6fa, 0xe0c070); s.line([i + 1.4, j + 0.4, 5], [i + 4, j + 2.4, 0.4], 0xa9784a, 1);
  person(s, i + 6.4, j, 1.4, 0xc0392b); person(s, i + 7.4, j, 1.4, 0x2980b9);
}
const pots = (s: Scene, i: number, j: number, z: number, k: number) => { s.box(i, j, z, 0.8, 0.8, 1.4, 0xb5603f, 0x4f8a3c); s.mark(i + 0.4, j + 0.6, z + 1.6, [0xe74c3c, 0xf39c12, 0xe05a9a, 0xf5f6fa][k % 4], 2, 2); };
/** Window boxes brimming with geraniums along a wall. */
const blooms = (s: Scene, i: number, j: number, z: number, a: number, axis: 'x' | 'y', seed = 1) => {
  s.box(i, j, z, axis === 'x' ? a : 0.6, axis === 'x' ? 0.6 : a, 1.2, 0x5d4037, 0x4f8a3c);
  for (let k = 0; k < a * 1.6; k++) { const t = (k + 0.3) / 1.6; s.mark(i + (axis === 'x' ? t : 0.4), j + (axis === 'x' ? 0.4 : t), z + 1 + rnd(k, seed), [0xe0324a, 0xf06a9a, 0xf5f6fa, 0xe0324a][F(rnd(k, 2, seed) * 3.99)], 2, 2); }
};

type Build = (s: Scene, walls: number[], roofs: number[]) => void;

// ---------------------------------------------------------------- Venice and Colmar, on the river

const venice: Build = (s, W, R) => {
  // Grand Canal: Gothic palazzi with their feet in the water, the Rialto, the Campanile and the Salute
  const T = 0xf4eee0;
  const rf = clay(R[0], 3);
  const st = paving(0xc9bfac);
  for (const [i, a] of [[0, 33], [94, 34]] as const) s.box(i, 0, 0, a, 62, 2, [ashlar(0xd2c8b4, 4), ashlar(0xd2c8b4, 5)], st);
  // water fronts: each palazzo with a loggia of pointed arches on the piano nobile
  const palazzo = (i: number, j: number, a: number, b: number, h: number, c: number, k: number) => {
    const base = plaster(c, k);
    const rows: Row[] = [{ b: 0, t: 8.6, w: 0.75, arch: 1, glass: 0x3a332c, only: (q, n) => q % 2 === 0 || n < 3 }, { b: 12.4, t: 20, w: 0.6, arch: 2, rail: T }, { b: 24, t: 30.6, w: 0.5, arch: k % 2 ? 2 : 1 }, { b: 34, t: 38, w: 0.42 }];
    const wall = windows(framed(band(band(base, 0, 3, ashlar(0xb9ac94, k)), 10, 11.2, T), T, 1, 1.8, 0.4), 2.1, rows.filter((r) => r.t < h - 2), T);
    s.box(i, j, 1, a, b, h, wall, 0x8a7a64);
    hip(s, i, j, 1 + h, a, b, 6, rf, Math.min(a, b) / 2 - 0.05, 0.6);
    for (const [x, y] of [[0.25, 0.3], [0.7, 0.62]] as const) { s.box(i + a * x, j + b * y, h + 2, 0.9, 0.9, 7, sh(c, 1.05)); s.lathe(i + a * x + 0.45, j + b * y + 0.45, h + 9, [[0.6, 0], [1.1, 2.6], [1.1, 3]], () => 0xc9764a, { seg: 8 }); }
  };
  let y = 0.6;
  for (let k = 0; k < 5; k++) { const b = 10.4 + rnd(k, 2) * 2; palazzo(19.6, y, 12.6, b - 0.6, 30 + rnd(k, 5) * 13, W[(k * 3 + 1) % 5], k); palazzo(95, y, 12.6, b - 0.6, 30 + rnd(k, 8) * 12, W[(k * 2) % 5], k + 9); y += b; }
  for (let k = 0; k < 10; k++) {
    const [r, q] = [F(k / 2), k % 2];
    if (r > 0 || q) home(s, 1 + q * 9, 1 + r * 12.2, 2, 8, 10.6, 20 + rnd(k, 3) * 12, { wall: plaster(pick(W, k), k), roof: rf, trim: T, shutter: 0x3f6a52, axis: k % 3 ? 'x' : 'y' });
    if (r < 3 && !(r === 2 && q === 1)) home(s, 110 + q * 8.8, 1 + r * 11, 2, 8, 10, 20 + rnd(k, 4) * 12, { wall: plaster(pick(W, k, 4), k), roof: rf, trim: T, shutter: 0x3f6a52, axis: k % 3 ? 'x' : 'y' });
  }
  // the Campanile
  const br = brick(0xb5603f, 3);
  s.box(2, 2, 2, 7.6, 7.6, 84, (u, q, w, H) => (mod(u - 0.4, 1.9) < 0.45 ? br(u, q, w, H) : sh(br(u, q, w, H), 0.86)));
  s.box(1.5, 1.5, 86, 8.6, 8.6, 13, (u, q, w) => (q < 1.4 || q > 11.4 ? T : opening(mod(u - 0.5, (w - 1) / 4), q, (w - 1) / 8, { b: 2, t: 10.4, w: 0.6, arch: 1, glass: 0x3a2f28 }, T) || T), T);
  s.box(2.2, 2.2, 99, 7.2, 7.2, 10, framed(br, T, 1.4, 1.4, 0.5), T);
  s.lathe(5.8, 5.8, 109, [[5, 0], [0.1, 30]], (az, q) => sheet(0x5f9a84, 3)(az * 20, q, 9, 9), { seg: 4, from: 0.125, to: 1.125 }); statue(s, 5.8, 5.8, 138, 0xf1c84a);
  // Santa Maria della Salute
  s.box(110, 35, 2, 17.6, 25, 4, ashlar(0xe6dfce, 4), paving(0xe6dfce));
  s.lathe(118.6, 47.5, 6, [[8, 0], [8, 24], [8.6, 25], [8.6, 27]], (az, q) => { const v = mod(az * 8, 1); return q > 24 ? T : opening(v * 6.2, q, 3.1, { b: 0, t: 18, w: 1.4, arch: 1, glass: 0x4a4a52 }, 0xfffdf6) || (v < 0.12 || v > 0.88 ? sh(T, 1.06) : sh(T, 0.96)); }, { seg: 8 });
  for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283; s.lathe(118.6 + Math.cos(a) * 7, 47.5 + Math.sin(a) * 7, 33, [[1, 0], [1.1, 2.4], [0.5, 4.8]], () => 0xf3ede0, { seg: 8 }); }
  drum(s, 118.6, 47.5, 32, 6, 11, 0xf4eee0, 16); cupola(s, 118.6, 47.5, 43, 6.3, 19, 0x9fb0b4, { ribs: 16 });
  s.lathe(118.6, 47.5, 61, [[1.5, 0], [1.4, 6], [1.8, 6.6], [0.1, 12]], (az, q) => (q < 6 && mod(az * 8, 1) > 0.5 ? 0x4a4a52 : T), { seg: 8 }); finial(s, 118.6, 47.5, 72, 4);
  // the Rialto: one broad arch, two ranks of shops climbing to a central portico
  const top = (i: number) => 9 + 21 * Math.max(0, 1 - Math.abs(i - 63.5) / 34);
  span(s, 30, 97, 42, 12, top, [[63.5, 20, 21]], ashlar(0xece4d2, 4, 3, 1.8, 0.06), (u, q) => (mod(u, 1.5) < 0.4 ? 0xb9ae9a : sh(0xe2dac8, 0.96 + rnd(u, q, 2) * 0.08)), 0xfaf5ea);
  for (let k = 0; k < 12; k++) {
    const i = 37 + k * 4.35 + (k > 5 ? 1.4 : 0);
    if (Math.abs(i + 2 - 63.5) < 3.4) continue;
    const z = Math.min(top(i), top(i + 4.2));
    s.box(i, 44, z, 4.2, 8, 12, (u, q, w) => opening(u, q, w > 5 ? mod(u, 4) : w / 2, { b: 0, t: 9, w: 1.15, arch: 1, glass: 0x5a4a3c }, 0xfffaf0) || (q > 10.6 ? 0xfffaf0 : 0xe9e1cf), T);
    hip(s, i, 44, z + 12, 4.2, 8, 3, sheet(0x9aa2a4, 3), 1.9, 0.3);
  }
  s.box(60.4, 43, 27, 6.2, 10, 18, (u, q, w) => opening(u, q, w / 2, { b: 0, t: 14, w: 1.8, arch: 1, glass: 0x7a8894 }, 0xfffaf0) || 0xf1eada, T); gable(s, 60.4, 43, 45, 6.2, 10, 5, 'y', sheet(0x9aa2a4, 3), 0xf4eee0, 0.4);
  // gondolas, striped mooring poles, a vaporetto
  gondola(s, 46, 12); gondola(s, 66, 24); gondola(s, 42, 32); gondola(s, 70, 59);
  for (const [i, j] of [[34.4, 8], [34.6, 11], [34.4, 20], [35, 34], [34.6, 37], [92.4, 14], [92, 17], [92.4, 30], [35, 58]] as const) for (let k = 0; k < 7; k++) s.box(i, j, k * 1.7, 0.6, 0.6, 1.7, k % 2 ? 0xf5f1e6 : j % 3 ? 0x2f5fa0 : 0xc0392b);
  boat(s, 70, 8, 0.4, 17, 4, 2.4, 0xf1efe8, 0x8a7a5a); s.box(73.6, 6.8, 2.8, 10, 2.4, 4, (u) => (mod(u, 1.2) < 0.3 ? 0xf1efe8 : 0x3b4a5e), 0xe9e4d2);
  for (let k = 0; k < 14; k++) folk(s, 40 + k * 3.4, 43.2 + (k % 2) * 9.6, top(40 + k * 3.4), k);
};
const statue = (s: Scene, i: number, j: number, z: number, c = 0xe9e4d8, h = 6) => s.lathe(i, j, z, [[0.55, 0], [0.35, h * 0.45], [0.5, h * 0.66], [0.2, h * 0.78], [0.3, h * 0.88], [0, h]], () => c, { seg: 6 });

const colmar: Build = (s, W, R) => {
  // Petite Venise: painted half-timbered houses, steep tiled roofs, flowers everywhere
  const T = 0xf5ecd8;
  for (const [i, a] of [[0, 34], [94, 34]] as const) s.box(i, 0, 0, a, 62, 3, rubble(0xb3a288, 4), paving(0xc9bca4));
  const soft = W.map((c, k) => mix(c, [0xe9d8b0, 0xd9b49a, 0xc9d2b0, 0xb9cbd6, 0xe6c49a, 0xc9b4c4][k % 6], 0.4));
  const half = (i: number, j: number, a: number, b: number, h: number, k: number, axis: 'x' | 'y', shop = 0) => {
    const c = soft[mod(k, soft.length)];
    const rf = slate(R[k % 2], k);
    const w = timber(c, k, 0x553a2a, 9, 3);
    const o: Home = { wall: w, roof: rf, trim: T, axis, rh: 13 + rnd(k, 4) * 4, shutter: [0x6b8f5a, 0x8a4a3a, 0x4f7088][k % 3], pitch: 2.4, over: 1, shop: shop || undefined };
    home(s, i, j, 3, a, b, h, o);
    // jettied upper floor
    if (k % 2) s.box(i - 0.1, j, 12, a + 0.8, b + 0.8, 0.9, 0x553a2a, 0x553a2a);
    // dormers in the steep roof
    if (axis === 'y') for (const y of [0.3, 0.68]) { s.box(i + a * 0.6, j + b * y, 3 + h + 2, a * 0.22, 1.6, 4, (u, q) => (q > 1 && q < 3 && u > 0.4 && u < 1.2 ? 0x3b4a5e : c)); hip(s, i + a * 0.6, j + b * y, 3 + h + 6, a * 0.22, 1.6, 2, rf, 0.78, 0.3); }
  };
  let y = 0.5;
  for (let k = 0; k < 6; k++) {
    const b = 9.2 + rnd(k, 2) * 1.8;
    half(20, y, 10, b - 0.5, 19 + rnd(k, 5) * 9, k * 5 + 1, k % 2 ? 'x' : 'y');
    half(98, y, 10, b - 0.5, 19 + rnd(k, 7) * 9, k * 5 + 3, k % 2 ? 'y' : 'x', k === 5 ? 0xc0392b : 0);
    half(2, y, 11, b - 0.5, 20 + rnd(k, 8) * 8, k * 7 + 2, k % 2 ? 'y' : 'x', k === 5 ? 0x2f7a5a : 0);
    half(114, y, 11.4, b - 0.5, 19 + rnd(k, 9) * 9, k * 7 + 4, k % 2 ? 'x' : 'y');
    blooms(s, 30.1, y + 1, 11.4, b - 2.6, 'y', k);
    y += b;
  }
  // St Martin's church over the left bank
  const sm = ashlar(0xc9a070, 4);
  keep(s, 13, 1, 3, 7, 7, 62, windows(sm, 3.4, [{ b: 30, t: 42, w: 0.5, arch: 2 }, { b: 48, t: 58, w: 0.6, arch: 2 }], 0xe0c49a), { roof: 0.1 }); s.lathe(16.5, 4.5, 65, [[4, 0], [3.6, 4], [1.6, 8], [1.4, 13], [0.1, 24]], (az, q) => slate([0x5f7a6a, 0x9a6a3a][F(q / 3) % 2], 3)(az * 16, q, 9, 9), { seg: 8 }); finial(s, 16.5, 4.5, 88, 5);
  // embankment rails hung with geraniums, willows, a flowered footbridge
  for (const i of [33, 94.4]) { s.wall(i, 0, i, 47, 3, 6.4, 0x3a4240, { cut: (u, q) => q < 2.8 && q > 0.5 && mod(u, 0.75) > 0.25 }); for (let k = 0; k < 6; k++) blooms(s, i, 2 + k * 7.6, 5.4, 5, 'y', k + 20); }
  const top = (i: number) => 7 + 7 * Math.sin((Math.max(0, Math.min(1, (i - 31) / 66))) * Math.PI);
  span(s, 31, 97, 49, 7, top, [[44, 8.6, 7.4], [64, 9.4, 10], [84, 8.6, 7.4]], ashlar(0xc99a78, 5, 3, 1.7, 0.12), (u, q) => paving(0xbcae98, 1.4)(u, q, 9, 9), 0xe0c4a0);
  for (let k = 0; k < 8; k++) blooms(s, 35 + k * 7.6, 55.8, top(38 + k * 7.6) + 2.4, 5, 'x', k + 40);
  for (const [i, j] of [[91, 44], [37.5, 45.5]] as const) { s.line([i, j, 0], [i, j, 16], 0x5d4030, 3); for (let k = 0; k < 44; k++) { const a = k * 0.9; const r = 1 + rnd(k, 1) * 3.6; const [x, q] = [i + Math.cos(a) * r, j + Math.sin(a) * r]; s.line([x, q, 24 - r], [x, q, 6 + rnd(k, 3) * 8], [0x8fb04a, 0x79a03e, 0xa3bf5c][k % 3], 1); } s.ball(i, j, 21, 3.4, 5, (a, b, q) => sh(0x86a848, 0.72 + rnd(a * 2, b * 2 + q, 3) * 0.5), 0.2); }
  // flat boats of visitors
  for (const [i, j] of [[46, 14], [70, 28], [54, 60]] as const) { boat(s, i, j, 0.4, 13, 2.6, 1.6, 0x7a5236, 0xa9784a); for (let k = 0; k < 6; k++) person(s, i + 3 + k * 1.3, j + (k % 2 ? 0.5 : -0.5), 1.6, [0xc0392b, 0xf5f6fa, 0x2980b9, 0xf1c40f, 0x27ae60, 0x8e44ad][k]); person(s, i + 1.4, j, 2, 0x34495e, 0xe0c070); }
  for (const [i, j] of [[52, 34], [55, 35.4], [76, 14]] as const) { s.ball(i, j, 1, 0.8, 1.1, 0xffffff); s.line([i + 0.6, j, 1], [i + 0.9, j, 4], 0xffffff, 2); }
  for (let k = 0; k < 9; k++) folk(s, 36 + k * 6.6, 51 + (k % 3) * 1.4, top(36 + k * 6.6), k);
  for (let k = 0; k < 6; k++) pots(s, 32, 2 + k * 9, 3, k);
};

// ---------------------------------------------------------------- Dubrovnik and Prague

const dubrovnik: Build = (s, W, R) => {
  // the old city inside its walls: limestone, orange roofs, the Stradun polished like glass
  const L = 0xe0d6c0;
  const st = ashlar(L, 5, 3, 1.8, 0.09);
  const T = 0xf6f0e2;
  s.box(0, 0, 0, 128, 62, 1, 0xb9ad98, (u, q) => (q < 8 * ZP || u > 115.6 ? ripples(0x2f86b0)(u, q, 1, 1) : paving(0xcfc6b4)(u, q, 1, 1)));
  const hf: Hf = (i, j) => { const e = Math.min(i - 5, 114 - i, j - 9); return e < 0 ? 0 : Math.min(1, e / 1.5) * (1.4 + Math.max(0, 30 - j) * 0.9); };
  s.terrain(5, 9, 109, 24, 1.5, hf, () => 0xd9cfba);
  const home1 = (i: number, j: number, a: number, b: number, h: number, k: number) => {
    const z = Math.max(1, Math.min(hf(i + 1, j + b), hf(i + a - 1, j + b)));
    home(s, i, j, z, a, b, h, { wall: (k % 3 ? ashlar : (c: number, q: number) => ashlar(c, q, 2.4, 1.3, 0.13))(pick(W, k), k), roof: clay(pick(R, k), k), trim: T, axis: k % 4 === 0 ? 'y' : 'x', shutter: [0x3f7a5a, 0x4a6a58, 0x7a5a3c][k % 3], rh: 6 });
  };
  let k = 0;
  for (const [j, b] of [[11, 8.4], [21, 8.4]] as const) for (let i = 18; i < 109; ) { const a = 6.6 + rnd(k, 3) * 3; if (i + a > 112) break; if (!(j === 21 && i > 74 && i < 96)) home1(i, j, a, b, 16 + rnd(k, 4) * 8, k); i += a + (k % 4 === 3 ? 1.6 : 0.3); k++; }
  for (let i = 9; i < 107; ) { const a = 6.6 + rnd(k, 3) * 3; if (i + a > 111) break; if (!(i > 84 && i < 104)) home1(i, 41, a, 11, 13 + rnd(k, 4) * 6, k); i += a + (k % 4 === 3 ? 1.6 : 0.3); k++; }
  // the Stradun
  s.flat(8, 32, 1.4, 99, 7, (u, q) => (mod(u, 2.4) < 0.25 || mod(q, 5) < 0.5 ? 0xd9d2c4 : vn(u / 3, q / 6, 4) > 0.62 ? 0xfaf8f2 : 0xece6da));
  // St Blaise with its dome, the bell tower, Sponza's loggia
  s.box(76, 18, 8, 17, 12, 18, windows(framed(st, T, 2, 2, 0.6), 4, [{ b: 3, t: 13, w: 0.8, arch: 1, hood: 2 }], T, { pilaster: 1 }), 0xcfc4ac); hip(s, 76, 18, 26, 17, 12, 4, clay(R[0], 3), 5, 0.3);
  drum(s, 84.5, 24, 28, 4, 9, T, 8); cupola(s, 84.5, 24, 37, 4.2, 11, 0x9fb0a8, { ribs: 12 }); s.lathe(84.5, 24, 47, [[1, 0], [1, 4], [0.1, 8]], () => T, { seg: 8 }); finial(s, 84.5, 24, 54, 4);
  s.box(74, 30, 1, 21, 2, 8, T, paving(0xe6dcc8)); for (let q = 0; q < 6; q++) s.box(80 - q * 0.6, 32 + q * 0.5, 1, 9 + q * 1.2, 0.6, 7 - q * 1.1, T);
  s.box(104, 31, 1, 6, 6, 52, windows(framed(st, T, 2, 2, 0.6), 5, [{ b: 34, t: 38, w: 0.4 }], T)); s.mark(107, 37.2, 28, 0x2f4f7a, 9, 9); s.mark(107, 37.2, 28.6, 0xf1c84a, 5, 5);
  s.box(104.4, 31.4, 53, 5.2, 5.2, 10, (u, q, w) => opening(u, q, w / 2, { b: 0.6, t: 8.4, w: 1.1, arch: 1, glass: 0x4a4038 }, T) || T, T); cupola(s, 107, 34, 63, 2.6, 7, 0xd8d0bc); finial(s, 107, 34, 69, 5);
  // Large Onofrio's fountain
  s.lathe(17, 35.4, 1, [[3.4, 0], [3.4, 8]], (az, q) => (q > 7 ? T : mod(az * 16, 1) < 0.2 ? T : q > 3 && q < 4.4 && mod(az * 16, 1) > 0.5 && mod(az * 16, 1) < 0.7 ? 0x6a5a48 : 0xd2c6ae), { seg: 16 }); cupola(s, 17, 35.4, 9, 3.3, 6, 0xc27a50);
  // the walls: sea side high, landward side low enough to look over, towers at the corners
  const low = 13;
  curtain(s, 5, 9, 114, 9, 0, 30, st, 2.4, true, 0xcbbfa8);
  curtain(s, 5, 9, 5, 57, 0, 22, st, 2.4, true, 0xcbbfa8);
  curtain(s, 114, 9, 114, 57, 0, 18, st, 2.4, true, 0xcbbfa8);
  curtain(s, 5, 57, 26, 57, 0, low, st, 2.6, true, 0xcbbfa8); curtain(s, 37, 57, 114, 57, 0, low, st, 2.6, true, 0xcbbfa8);
  for (const i of [30, 50, 70, 90, 104]) keep(s, i - 3, 6.5, 0, 6, 5, 36, st);
  // Minčeta, crowned fortress of the skyline
  turret(s, 11, 14, 0, 6.4, 46, st, { gallery: 5, slits: [20, 34] }); turret(s, 11, 14, 50, 4.2, 12, st, {});
  turret(s, 6, 57, 0, 4.6, 20, st, { gallery: 3, slits: [10] }); turret(s, 114, 57, 0, 4.4, 18, st, { gallery: 3, slits: [9] });
  // Pile gate with its bridge
  s.box(26, 54, 0, 11, 6, 19, (u, q, w, H) => opening(u, q, w / 2, { b: 0, t: 12, w: 1.8, arch: 1, glass: 0x4a3a2c }, T) || (Math.abs(u - w / 2) < 0.8 && q > 13.4 && q < 17.4 ? 0xb9a27a : st(u, q, w, H)), 0xcbbfa8); for (let q = 0; q < 5; q++) s.box(26.2 + q * 2.2, 59.4, 19, 1.2, 0.6, 3, st);
  s.line([31.5, 59, 19], [31.5, 59, 33], 0xd5d9dc, 1); s.wall(31.5, 59, 35.5, 59, 27, 33, (u, q) => (Math.abs(u - 2) < 0.6 && q > 1.4 && q < 4.8 ? ((F(u * 3) + F(q)) % 2 ? 0xffffff : 0xc8202f) : q > 4 ? 0xc8202f : q > 2 ? 0xffffff : 0x24478f));
  for (const [i, j, b] of [[117.4, 17, 0xf5f6fa], [118, 33, 0xc0392b], [117.6, 50, 0x2f6fa0]] as const) { boat(s, i, j, 1.2, 8, 2, 1.4, b, 0xa9784a); s.line([i + 4, j, 2], [i + 4, j, 15], 0xe9e4d8, 1); s.face([[i + 4.2, j, 4], [i + 7.4, j, 4], [i + 4.2, j, 14]], 0xfafaf4); }
  s.box(114, 24, 0, 5, 3, 3, st, paving(0xd8cfbc)); // the old harbour's mole
  for (const [i, j] of [[70, 39.4], [40, 39.6], [104, 39.8], [8.6, 40]] as const) tree(s, i, j, 1, 1.4, 0x5f8f3e, i);
  for (let q = 0; q < 26; q++) folk(s, 22 + rnd(q, 1) * 78, 33 + rnd(q, 2) * 5, 1.6, q);
};

const prague: Build = (s, W, R) => {
  const T = 0xf8f0dc;
  s.box(0, 0, 0, 128, 62, 0.8, 0x9a9284, (u, q) => (mod(u + q / ZP, 9) < 0.5 || mod(u - q / ZP, 9) < 0.5 ? 0xd9cdb8 : paving(0xb5a998, 1)(u, q, 1, 1)));
  const baroque = (i: number, j: number, a: number, b: number, h: number, k: number, arcade = false) => {
    const c = W[mod(k * 2 + 1, W.length)];
    const rf = clay(R[k % 2], k);
    const rows: Row[] = [arcade ? { b: 0, t: 8.4, w: 1, arch: 1, glass: 0x4a3f34 } : { b: 0, t: 8, w: 0.85, glass: 0x4a4038 }, { b: 12, t: 18, w: 0.5, hood: 2 }, { b: 21.5, t: 27, w: 0.5, hood: 1 }, { b: 30, t: 34, w: 0.45 }];
    s.box(i, j, 0.8, a, b, h, windows(framed(band(plaster(c, k), 9.4, 10.6, T), T, 1, 2, 0.4), 2.6, rows.filter((r) => r.t < h - 2.4), T, { pilaster: 11 }), 0x8a7a64);
    if (k % 2) {
      // curved Baroque gable facing the square
      gable(s, i, j, 0.8 + h, a, b, 12, 'y', rf, (u, q, w, H) => (Math.abs(u - w / 2) < 0.6 && q > 3 && q < 6.4 ? 0x3b4a5e : Math.abs(u - w / 2) / (w / 2) + q / H > 0.82 ? T : plaster(c, k)(u, q, w, H)), 0.3);
      for (const x of [0.3, a - 0.3]) statue(s, i + x, j + b, 0.8 + h, T, 5); statue(s, i + a / 2, j + b, 12.4 + h, T, 4);
    } else { gable(s, i, j, 0.8 + h, a, b, 10, 'x', rf, plaster(c, k), 0.4); for (let q = 0; q < a / 4 - 0.5; q++) { s.box(i + 1.4 + q * 4, j + b - 3, h + 2.6, 1.8, 2.4, 4, (u, v) => (v > 1 && v < 3.2 && u > 0.5 && u < 1.3 ? 0x3b4a5e : T)); hip(s, i + 1.4 + q * 4, j + b - 3, h + 6.6, 1.8, 2.4, 2, rf, 0.88, 0.3); } }
  };
  // rows of houses round the square
  let k = 0;
  for (let i = 1; i < 124; ) { const a = 8 + rnd(k, 3) * 3; if (i + a > 127) break; if (!(i > 26 && i < 52) && !(i + a > 72 && i < 106)) baroque(i, 4, a, 13, 28 + rnd(k, 4) * 9, k); i += a + 0.2; k++; }
  for (const [i, a, q] of [[66, 9, 3], [75.2, 10.6, 4], [86, 9.4, 1], [95.6, 10.8, 6]] as const) baroque(i, 24, a, 9, 21 + (q % 3) * 2, q, true);
  for (const [i, j, q] of [[117, 18, 2], [117, 28.4, 5], [117, 38.8, 8]] as const) baroque(i, j, 10, 10, 27 + q, q + 3);
  // Týn: twin towers bristling with pinnacles
  const ty = ashlar(0xa79c88, 5, 3, 1.8, 0.12);
  const D = slate(0x3f464e, 4);
  s.box(74, 2, 0.8, 32, 18, 46, windows(ty, 4, [{ b: 12, t: 38, w: 0.9, arch: 2 }], 0xd2c6ae), 0x6a6458); gable(s, 78, 2, 46.8, 28, 18, 20, 'x', D, ty, 0.4);
  for (const i of [72, 96]) {
    const j = 10;
    s.box(i, j, 0.8, 9, 10, 82, windows(framed(ty, 0xd2c6ae, 2, 2, 0.7), 5, [{ b: 34, t: 46, w: 0.7, arch: 2 }, { b: 54, t: 60, w: 0.5, arch: 2 }, { b: 66, t: 78, w: 1, arch: 2 }], 0xd2c6ae), 0x4a4f55);
    s.lathe(i + 4.5, j + 5, 82.8, [[6, 0], [4.2, 14], [2, 32], [0.2, 58]], (az, q, r) => D(az * 6.28 * Math.max(0.7, r), q, 9, 9), { seg: 4, from: 0.125, to: 1.125 });
    for (const [x, y] of [[0, 0], [9, 0], [0, 10], [9, 10]] as const) { s.lathe(i + x, j + y, 78, [[1, 0], [1, 8], [1.3, 8.4], [0.1, 26]], (_a, q) => (q < 8 ? 0xa79c88 : 0x4a525a), { seg: 6 }); s.mark(i + x, j + y, 104, 0xf1c84a, 1, 2); }
    for (const [x, y] of [[4.5, 9.4], [8.4, 5]] as const) s.lathe(i + x, j + y, 96, [[0.9, 0], [0.9, 6], [0.1, 22]], (_a, q) => (q < 6 ? 0x5a626a : 0x4a525a), { seg: 6 });
    s.mark(i + 4.5, j + 5, 140, 0xf1c84a, 3, 3); finial(s, i + 4.5, j + 5, 140, 7);
  }
  s.box(81, 18.6, 46.8, 15, 1.4, 12, windows(ty, 5, [{ b: 2, t: 9, w: 0.7, arch: 2 }], 0xd2c6ae)); s.face([[81, 20, 58.8], [96, 20, 58.8], [88.5, 20, 76]], (u, q) => (Math.hypot(u - 7.5, (q - 6) / ZP) < 1.3 ? 0xf1c84a : ty(u, q, 9, 9)));
  // St Nicholas: white walls, green copper
  const wh = plaster(0xf3efe2, 4);
  s.box(28, 4, 0.8, 23, 14, 38, windows(framed(wh, 0xffffff, 2, 2, 0.6), 4.4, [{ b: 3, t: 14, w: 0.8, arch: 1 }, { b: 20, t: 32, w: 0.8, arch: 1 }], 0xffffff, { pilaster: 1 }), 0x7fa898);
  for (const i of [28, 44.6]) { s.box(i, 13, 38.8, 6.4, 6.4, 20, windows(framed(wh, 0xffffff, 1, 2, 0.5), 5, [{ b: 4, t: 16, w: 0.9, arch: 1 }], 0xffffff), 0x7fa898); s.lathe(i + 3.2, 16.2, 58.8, [[3.8, 0], [3.4, 3], [1.4, 8], [1.3, 12], [1.9, 14], [0.1, 24]], () => 0x5f9a84, { seg: 8 }); finial(s, i + 3.2, 16.2, 82, 5); s.box(i, 13, 0.8, 6.4, 6.4, 38, windows(framed(wh, 0xffffff, 2, 2, 0.5), 5, [{ b: 3, t: 14, w: 0.8, arch: 1 }, { b: 20, t: 32, w: 0.8, arch: 1 }], 0xffffff)); }
  drum(s, 39.5, 9.5, 38.8, 5, 11, 0xf3efe2, 10); cupola(s, 39.5, 9.5, 49.8, 5.4, 15, 0x5f9a84, { ribs: 12 }); s.lathe(39.5, 9.5, 64, [[1.3, 0], [1.3, 6], [0.1, 12]], () => 0x5f9a84, { seg: 8 });
  // Old Town Hall with the astronomical clock
  const th = ashlar(0xb3a68e, 6, 3, 1.8, 0.12);
  baroque(1, 26, 8.6, 11, 25, 4); baroque(20, 27, 9, 10, 26, 7);
  s.box(10, 27, 0.8, 9.6, 10.4, 72, (u, q, w, H) => {
    const disc = (z: number, r: number) => Math.hypot(u - w / 2, (q - z) / ZP) / r;
    const [a, b] = [disc(23, 2.6), disc(10.4, 2.1)];
    if (a < 1) return a > 0.86 ? 0xf1c84a : a > 0.66 ? (F(Math.atan2(q - 23, (u - w / 2) * ZP) * 4) % 2 ? 0x23395a : 0xe9d9a0) : a < 0.12 || Math.abs((u - w / 2) * 1.4 - (q - 23) / ZP) < 0.2 ? 0xf1c84a : q > 23 ? 0x3f78b0 : 0xc9693f;
    if (b < 1) return b > 0.86 ? 0xf1c84a : b > 0.6 ? (F(Math.atan2(q - 10.4, (u - w / 2) * ZP) * 4) % 2 ? 0xe9d9a0 : 0xb98a4a) : b < 0.24 ? 0xc0392b : 0xe0c070;
    if (Math.abs(u - w / 2) < 3 && q > 2 && q < 34) return q > 31 ? 0x6a5a48 : 0x8f836e;
    return windows(framed(th, 0xd9cdb4, 2, 2, 0.7), 4.6, [{ b: 40, t: 50, w: 0.6, arch: 2 }, { b: 58, t: 66, w: 0.6, arch: 2 }], 0xd9cdb4)(u, q, w, H);
  }, 0x8a7a64);
  s.box(9.2, 26.2, 72.8, 11.2, 12, 4, (u, q) => (q > 3 || mod(u, 0.9) < 0.5 ? 0xd9cdb4 : 0x6a5f50), 0xa79c88); hip(s, 10, 27, 76.8, 9.6, 10.4, 22, D, 4.6, 0);
  for (const [x, y] of [[9.6, 26.6], [20, 26.6], [9.6, 37.8], [20, 37.8]] as const) s.lathe(x, y, 76.8, [[0.9, 0], [0.9, 5], [0.1, 15]], (_a, q) => (q < 5 ? 0xb3a68e : 0x4a525a), { seg: 6 });
  finial(s, 14.8, 32.2, 98, 6);
  // Jan Hus memorial, market stalls, a carriage
  s.lathe(82, 45, 0.8, [[6, 0], [6, 1.6], [5, 1.8], [5, 3.4], [2.6, 3.6], [2.2, 6]], () => 0xa79c8c, { seg: 20 }); for (let q = 0; q < 9; q++) statue(s, 79 + rnd(q, 1) * 6, 43.6 + rnd(q, 2) * 3, 5, 0x5f7a6c, 5 + (q % 3) * 2); statue(s, 82, 45, 6.4, 0x5f7a6c, 12);
  for (let q = 0; q < 9; q++) { const [i, j] = [32 + (q % 5) * 8, 42 + F(q / 5) * 11]; s.box(i, j, 0.8, 5, 3, 5, (u, v) => (v < 2.4 ? 0x7a5236 : [0xe05a4a, 0xf1c40f, 0x7fae4a, 0xf5f6fa][F(rnd(u * 2, v, q) * 3.99)]), 0x5a3f2c); gable(s, i, j, 6.8, 5, 3, 4, 'x', (u) => (mod(u, 1.2) < 0.6 ? 0xc0392b : 0xf5f1e6), 0x7a5236, 0.5); }
  s.box(100, 52, 3, 5, 2.4, 4, 0x2d2a30, 0x6e1f24); s.box(106, 52.6, 3, 3.2, 1.2, 4, 0x8a5a3a); s.line([109, 53, 6], [110, 53, 10], 0x8a5a3a, 3); for (const x of [100.6, 104.2]) s.mark(x, 54.6, 0.8, 0x33251c, 5, 5);
  for (let q = 0; q < 34; q++) folk(s, 26 + rnd(q, 1) * 90, 38 + rnd(q, 2) * 22, 0.8, q);
};

// ---------------------------------------------------------------- hill towns

/** Foot of a house standing on a slope: the lowest near corner. */
const foot = (hf: Hf, i: number, j: number, a: number, b: number) => Math.min(hf(i + 0.5, j + b), hf(i + a, j + b), hf(i + a, j + 0.5));

const sirince: Build = (s, W, R) => {
  // whitewashed houses stepping up a hill between olive groves and vineyards
  const hf: Hf = (i, j) => { const e = Math.min(i + 0.5, 128 - i, 62 - j) + (vn(i / 4, j / 4, 9) - 0.5) * 3; return e < 0 ? 0 : Math.min(e * 3, 3 + (62 - j) * 1.16 * (0.72 + 0.5 * Math.sin((i / 128) * Math.PI)) + vn(i / 14, j / 9, 4) * 7); };
  s.terrain(0, 0, 128, 62, 1.25, hf, (i, j, z, up) => { const g = rock(0xa58a62, { grass: 0x86a04e, flat: 0.62, bed: 4 })(i, j, z, up); return vn(i / 6, j / 6, 14) > 0.72 && up > 0.6 ? sh(0xc9ad7c, 0.9 + rnd(i * 2, j * 2, 4) * 0.2) : g; });
  let k = 0;
  const free: [number, number][] = [];
  for (const j of [5, 17, 29.5, 42]) for (let i = 5 + (j % 3) * 2; i < 116; ) {
    const [a, b] = [7 + rnd(k, 1) * 2.4, 7.4];
    if (rnd(k, 6) > 0.2 && !(j > 27 && j < 31 && i > 50 && i < 74)) {
      const z = foot(hf, i, j, a, b) - 1;
      const c = pick(W, k);
      s.box(i - 0.4, j, z - 6, a + 0.8, b + 0.9, 8.5, rubble(0xb9a686, k), paving(0xc9b896, 1.2)); // terrace wall
      home(s, i, j, z, a, b, 18 + rnd(k, 4) * 4, { wall: band(plaster(c, k), 0, 7, k % 3 ? plaster(c, k) : rubble(0xcfc0a2, k)), roof: clay(R[k % 2], k), trim: k % 2 ? 0x8a6a4a : 0xb9a890, shutter: [0x7a5236, 0x5f7f9a, 0x6b8a5a][k % 3], axis: k % 5 ? 'hip' : 'y', rh: 5.4, over: 0.9, pitch: 2.2, door: [0x7a5236, 0x3f6f9a][k % 2] });
      if (k % 3 === 0) s.box(i + 1, j + b, z + 9, a - 2, 1.4, 1, 0x7a5236, 0x9a7048); // wooden balcony
    } else free.push([i + a / 2, j + b / 2]);
    i += a + 1.6 + (k % 3 === 2 ? 3 : 0); k++;
  }
  // St John's church: stone, bell gable, apse
  { const [i, j] = [52, 27]; const z = foot(hf, i, j, 19, 11); const st = ashlar(0xd6c4a0, 5); s.box(i - 2, j - 1, z - 8, 24, 14, 9, rubble(0xb9a686, 3), paving(0xd2c2a2)); s.box(i, j, z + 1, 18, 10, 20, windows(framed(st, 0xeadcc0, 2, 2, 0.6), 4.4, [{ b: 5, t: 14, w: 0.6, arch: 1 }], 0xeadcc0)); gable(s, i, j, z + 21, 18, 10, 8, 'x', clay(R[0], 9), st); s.lathe(i + 18, j + 5, z + 1, [[3.4, 0], [3.4, 15]], (az, q) => st(az * 20, q, 9, 9), { from: -0.25, to: 0.25 }); s.lathe(i + 18, j + 5, z + 16, [[3.8, 0], [0.1, 5]], (az, q, r) => clay(R[0], 3)(az * 6.3 * r, q, 9, 9), { from: -0.25, to: 0.25 }); s.box(i, j + 3, z + 21, 3.4, 3.4, 16, windows(st, 3, [{ b: 8, t: 14, w: 0.7, arch: 1 }], 0xeadcc0)); hip(s, i, j + 3, z + 37, 3.4, 3.4, 5, clay(R[0], 3), 1.65, 0.4); }
  const olive = (i: number, j: number, r: number, q: number) => tree(s, i, j, hf(i, j) - 0.5, r, [0x8a9a62, 0x7a9050, 0x6b8a44][q % 3], q);
  free.forEach(([i, j], q) => { olive(i - 1.6, j, 1.9, q); olive(i + 2, j + 1.8, 1.7, q + 1); cypress(s, i + 0.6, j - 2, hf(i, j - 2), 1, 20, 0x3f6236, q); });
  // vine rows and olives on the near slope
  for (let r = 0; r < 4; r++) for (let i = 8 + r; i < 58; i += 1.6) s.ball(i, 53 + r * 2, hf(i, 53 + r * 2) + 1.2, 0.7, 1.7, (a, b, q) => sh(0x6f9a3c, 0.72 + rnd(a * 3, b * 3 + q, 5) * 0.5));
  for (let q = 0; q < 12; q++) olive(66 + q * 5, 54 + (q % 3) * 2.4, 1.8 + rnd(q, 4) * 0.7, q);
  for (let q = 0; q < 10; q++) { const i = 12 + q * 11; folk(s, i, 51, hf(i, 51), q); }
};

const safranbolu: Build = (s, W, R) => {
  // Ottoman mansions: blind stone below, white timber-framed floors leaning out above, wide eaves
  const hf: Hf = (i, j) => { const e = Math.min(i + 0.5, 128 - i, 62 - j); return e < 0 ? 0 : Math.min(e * 2.4, 2 + Math.max(0, 50 - j) * 0.72 * (1 + 0.35 * Math.cos((i / 128) * Math.PI * 2)) + vn(i / 14, j / 9, 4) * 4); };
  s.terrain(0, 0, 128, 62, 1.25, hf, (i, j, z, up) => (up < 0.5 ? rubble(0xa8987c, 3)(i + j, z, 9, 9) : vn(i / 7, j / 5, 14) > 0.6 ? sh(0x86a04e, 0.84 + rnd(i * 2, j * 2, 4) * 0.24) : sh(0xb3a78f, 0.86 + rnd(i * 1.6, j * 1.6, 4) * 0.22)));
  const konak = (i: number, j: number, a: number, b: number, k: number, fl = 2) => {
    const z = foot(hf, i, j, a, b) - 1;
    const c = pick(W, k);
    const wood = [0x6b4428, 0x7a5030, 0x5d3a24][k % 3];
    s.box(i, j, z - 4, a, b, 14, windows(rubble(0xc2b293, k), 3.4, [{ b: 9, t: 12, w: 0.35, glass: 0x33291f }, { b: 4, t: 11.6, w: 0.9, arch: 1, glass: wood, only: (q, n) => q === F(n / 2) }], 0x8a6a48));
    const face: Tex = windows((u, q, w, H) => (u < 0.35 || u > w - 0.35 || q < 1 || q > H - 1.2 ? wood : sh(plaster(c, k)(u, q, w, H), 1.05)), 2.7, [{ b: 3, t: 8.6, w: 0.48, glass: 0x55524c }], wood, { margin: 0.7 });
    let g = 0.7;
    for (let q = 0; q < fl; q++) {
      const y = z + 10 + q * 11.5;
      s.box(i - g, j - 0.2, y, a + 2 * g, b + 0.2 + g, 11.5, face, 0x8a7a64);
      for (let x = 0; x < a / 1.6; x++) s.line([i + 0.4 + x * 1.6, j + b, y - 2.4], [i + 0.4 + x * 1.6, j + b + g, y], wood, 1);
      if (q === 1) { const m = i + a / 2 - 1.8; s.box(m, j + b, y, 3.6, g + 1.4, 11.5, face, 0x8a7a64); } // the bay of the main room
      g += 0.35;
    }
    const y = z + 10 + fl * 11.5;
    s.wall(i - g - 1.2, j + b + g + 1.2, i + a + g + 1.2, j + b + g + 1.2, y - 0.9, y, wood); s.wall(i + a + g + 1.2, j - g - 1, i + a + g + 1.2, j + b + g + 1.2, y - 0.9, y, wood);
    hip(s, i - g, j - g, y, a + 2 * g, b + 2 * g, 6, clay(R[k % 2], k), (Math.min(a, b) + 2 * g) / 2 - 0.1, 1.2);
    for (const x of [0.3, 0.72]) s.box(i + a * x, j + b * 0.36, y + 2, 1.1, 1.1, 8, 0xd9cbb0, 0x8b4a2f);
  };
  let k = 0;
  for (const j of [5, 19, 33]) for (let i = 4 + (j % 4) * 1.5; i < 112; ) {
    const a = 8.4 + rnd(k, 1) * 2;
    if (!(j === 19 && i > 46 && i < 78) && !(j === 33 && i > 78) && !(j === 33 && i > 40 && i < 62)) konak(i, j, a, 8, k, 1 + (rnd(k, 7) > 0.3 ? 1 : 0));
    else if (j === 33 && i < 64) { tree(s, i + 3, j + 3, hf(i + 3, j + 3), 2.6, 0x5f8f3e, k); }
    i += a + 3.4; k++;
  }
  // Köprülü mosque
  { const [i, j] = [54, 18]; const z = foot(hf, i, j, 14, 14); const st = ashlar(0xd2c4a4, 5); s.box(i, j, z - 2, 14, 13, 24, windows(framed(st, 0xe9dec6, 2, 2, 0.6), 3.4, [{ b: 6, t: 11, w: 0.5 }, { b: 15, t: 20, w: 0.5, arch: 1 }], 0xe9dec6), 0x97a4ae); drum(s, i + 7, j + 6.5, z + 22, 5.8, 5, 0xd2c4a4, 10); cupola(s, i + 7, j + 6.5, z + 27, 6, 13, 0x97a4ae); finial(s, i + 7, j + 6.5, z + 39, 5); s.lathe(i + 16.4, j + 2, z - 2, [[1.7, 0], [1.7, 12], [1.2, 14], [1.15, 48], [2, 50], [2, 53], [1, 53.2], [0.95, 63], [1.3, 63.4], [0.1, 77]], (az, q) => (q > 63 ? 0x7f8f9a : q > 50 && q < 53 ? 0xf4ecd8 : st(az * 8, q, 9, 9)), { seg: 16 }); finial(s, i + 16.4, j + 2, z + 74, 5); }
  // Cinci Han: stone caravanserai round a courtyard
  { const [i, j, a, b] = [84, 33, 34, 19]; const z = 3; const st = ashlar(0xcdbb96, 6, 3, 1.7, 0.13); const w = windows(framed(st, 0xe0d2b2, 2, 1.6, 0.6), 3, [{ b: 14, t: 18, w: 0.4 }], 0xe0d2b2); s.box(i, j, z, a, 5, 22, w, 0x97a4ae); s.box(i, j, z, 5, b, 22, w); s.box(i + a - 5, j, z, 5, b, 22, w); s.box(i, j + b - 5, z, a, 5, 22, (u, q, ww, H) => opening(u, q, ww / 2, { b: 0, t: 13, w: 1.8, arch: 2, glass: 0x4a3a2c }, 0xeadfc4) || w(u, q, ww, H)); s.flat(i + 5, j + 5, z + 0.4, a - 10, b - 10, paving(0xcfc0a0)); const L = sheet(0x97a4ae, 3); for (const [x, y, p, q] of [[i, j, a, 5], [i, j, 5, b], [i + a - 5, j, 5, b], [i, j + b - 5, a, 5]] as const) hip(s, x, y, z + 22, p, q, 3, L, 2.4, 0.2); for (let q = 0; q < 10; q++) { s.box(i + 2 + q * 3.2, j + b - 2.6, z + 23, 0.8, 0.8, 5, st, 0x97a4ae); s.box(i + 2 + q * 3.2, j + 2.4, z + 23, 0.8, 0.8, 5, st, 0x97a4ae); } }
  // cobbled square with a plane tree, awnings and saffron sacks
  for (const [i, j, r] of [[14, 53, 2.8], [44, 52, 3], [70, 54, 2.4], [122, 24, 2.4], [2.6, 30, 2], [100, 56, 2]] as const) tree(s, i, j, hf(i, j), r, i % 4 ? 0x6b9444 : 0x5f8f3e, i);
  for (let q = 0; q < 6; q++) { const i = 20 + q * 8; const z = hf(i, 52); s.box(i, 50, z, 4.4, 2, 4, (u, v) => (v < 2.4 ? 0x7a5236 : [0xe0a020, 0xc0392b, 0x8a5ab0, 0xf1c40f][F(rnd(u * 2, v, q) * 3.99)])); s.face([[i - 0.4, 53, z + 7], [i + 4.8, 53, z + 7], [i + 4.8, 49.6, z + 10], [i - 0.4, 49.6, z + 10]], (u) => (mod(u, 1.1) < 0.55 ? [0xc0392b, 0x2f7a5a][q % 2] : 0xf5f1e6)); }
  for (let q = 0; q < 16; q++) { const i = 8 + rnd(q, 1) * 112; folk(s, i, 55 + rnd(q, 2) * 5, hf(i, 57), q); }
};

const chefchaouen: Build = (s, W) => {
  // the blue town at the foot of the Rif
  const hill: Hf = (i, j) => { const e = Math.min(i + 0.5, 128 - i, 62 - j); return e < 0 ? 0 : Math.min(e * 3, 2 + Math.max(0, 56 - j) * 0.95 + vn(i / 14, j / 9, 4) * 3); };
  const pk = peaks([[34, 1, 26, 92], [84, 1, 30, 112], [60, 0, 22, 64], [114, 1, 16, 58], [10, 1, 16, 50]], 6);
  s.terrain(0, 0, 128, 62, 1.25, (i, j) => Math.max(hill(i, j), j < 16 ? (30 + pk(i, j)) * Math.min(1, (16 - j) / 5) * Math.min(1, Math.max(0, 128.5 - i) / 9) ** 0.7 * Math.min(1, (i + 2) / 8) : 0), (i, j, z, up) => (j > 15 || z < 40 ? i > 120 || i < 2 || j < 13 ? rock(0xa39a86, { grass: 0x86984e, flat: 0.55, bed: 5 })(i, j, z, up) : j > 51.4 ? paving(0xcfc6b4, 1.4)(i, j * ZP, 1, 1) : (up > 0.55 ? sh(0x9fc3dc, 0.86 + rnd(i * 1.6, j * 1.6, 4) * 0.2) : sh(0x6fa0c6, 0.9 + rnd(i * 2 + j * 2, z, 3) * 0.16)) : rock(0xa39a86, { grass: 0x7f9450, flat: 0.52, bed: 7, tilt: 0.4 })(i, j, z, up)));
  // limewash: strong blue at the foot, paler above, patchy with years of coats
  const wash = (c: number, k: number): Tex => (u, q, _w, H) => { const t = Math.min(1, Math.max(0, (q / H - 0.42) * 1.9 + (vn(u / 2.4, q / 6, k) - 0.5) * 0.7)); return sh(mix(c, k % 3 ? 0xdbe9f3 : 0xf6f5ee, t * 0.8), 0.95 + (vn(u / 4, q / 8, k + 3) - 0.5) * 0.16); };
  let k = 0;
  for (const j of [14, 23.5, 33, 42.5]) for (let i = 3 + (j % 5); i < 118; ) {
    const [a, b] = [6 + rnd(k, 1) * 3, 7.2];
    const kas = j < 30 && j > 18 && i + a > 54 && i < 82;
    const stair = Math.abs(i + a / 2 - 44) < 5.4 && j > 22;
    if (!kas && !stair) {
      const z = foot(hill, i, j, a, b) - 1;
      const h = 14 + rnd(k, 4) * 9;
      const c = W[k % W.length];
      const door = [0x1f5f9a, 0x2a4f8a, 0x7a5236][k % 3];
      const w = windows(wash(c, k), 2.6, [{ b: 0, t: 7.4, w: 0.65, arch: 1, glass: door, only: (q: number) => q === k % 2 }, { b: 9.6, t: 14, w: 0.4, arch: k % 2 ? 1 : 0, shutter: k % 3 ? 0x2468a8 : undefined }, { b: 18, t: 21.4, w: 0.36 }].filter((r) => r.t < h - 1) as Row[], k % 2 ? 0xf5f6fa : 0x3f86c0);
      s.box(i, j, z - 4, a, b, h + 4, (u, q, x, H) => w(u, Math.max(0, q - 4), x, H - 4), mix(c, 0xf5f6fa, 0.6));
      const y = z + h;
      if (k % 3 === 0) hip(s, i, j, y, a, b, 5, clay(0xb5673f, k), 2.9, 0.6);
      else { s.box(i, j + b - 0.5, y, a, 0.5, 2, 0xf5f6fa); s.box(i + a - 0.5, j, y, 0.5, b, 2, 0xf5f6fa); s.box(i + 0.8, j + 0.8, y, 2.6, 2.6, 6, wash(c, k + 1), 0xf5f6fa); if (k % 3 === 1) { s.line([i + 3.6, j + 5, y + 5], [i + a - 0.6, j + 5, y + 5], 0xdfe6ea, 1); for (let q = 0; q < 4; q++) s.mark(i + 3.8 + q * 0.7, j + 5, y + 3, [0xc0392b, 0xf5f6fa, 0xf1c40f, 0x2f7a5a][q], 2, 4); } }
      if (rnd(k, 9) > 0.35) for (let q = 0; q < 3; q++) pots(s, i + 0.6 + q * 1.4, j + b + 0.2, hill(i + 1, j + b + 0.6), k + q);
    }
    i += a + 0.5 + (k % 4 === 3 ? 2 : 0); k++;
  }
  // the famous stair, every tread painted
  for (let q = 0; q < 26; q++) { const j = 25 + q * 1.15; s.box(40.4, j, 0, 7.4, 1.2, hill(44, j) + 1.4, 0x4a94cf, (u) => (u < 0.5 || u > 6.9 ? 0xf5f6fa : 0xa9d0ea)); if (q % 3 === 0) { pots(s, 40.5, j, hill(44, j) + 1.4, q); pots(s, 46.9, j, hill(44, j) + 1.4, q + 2); } }
  // the kasbah: red-brown rammed earth, crenellated tower, garden
  { const z = hill(68, 30) - 1; const e = (u: number, q: number, w: number, H: number) => sh(plaster(0xb9744a, 5)(u, q, w, H), mod(q, 5) < 0.5 ? 0.9 : 1); curtain(s, 55, 31, 82, 31, z - 4, 18, e, 1.6); curtain(s, 82, 19, 82, 31, z - 4, 18, e, 1.6); curtain(s, 55, 19, 55, 31, z - 4, 18, e, 1.6); keep(s, 63, 19, z, 9, 9, 40, windows(e, 4, [{ b: 18, t: 23, w: 0.45, arch: 1 }, { b: 30, t: 36, w: 0.5, arch: 1 }], 0xd9a878)); for (const [x, y] of [[55, 31], [82, 31], [82, 19]] as const) keep(s, x - 2, y - 2, z - 4, 4, 4, 23, e); for (const [x, y] of [[58, 27], [76, 26], [78, 23]] as const) cypress(s, x, y, z, 1.1, 19, 0x4f7038, x); }
  // the Grand Mosque's eight-sided minaret
  { const z = hill(94, 32) + 1; s.lathe(94, 31, z, [[2.4, 0], [2.4, 34], [2.8, 34.6], [2.8, 36.4]], (az, q) => { const v = mod(az * 8, 1); return q > 34 ? 0xf5f6fa : v < 0.12 || v > 0.88 ? 0xf5f6fa : mod(q, 11) > 3 && mod(q, 11) < 9 && Math.abs(v - 0.5) < 0.22 ? 0xc98a5a : 0xe9d3b4; }, { seg: 8 }); s.lathe(94, 31, z + 36.4, [[1.3, 0], [1.3, 7], [0.1, 11]], () => 0xf5f6fa, { seg: 8 }); finial(s, 94, 31, z + 46, 5); }
  // plaza Uta el-Hammam in front: café awnings, rugs, people
  for (let q = 0; q < 7; q++) { const i = 56 + q * 9; const z = hill(i, 55); s.face([[i, 56, z + 6], [i + 5, 56, z + 6], [i + 5, 52.6, z + 9], [i, 52.6, z + 9]], (u) => (mod(u, 1.1) < 0.55 ? [0xc0392b, 0xe67e22, 0x1f6fae][q % 3] : 0xf5f1e6)); for (const x of [0.2, 4.8]) s.line([i + x, 56, z], [i + x, 56, z + 6], 0x7a5236, 1); s.box(i + 1.4, 53.6, z, 2, 1.2, 2, 0x7a5236, 0xf5f6fa); }
  for (let q = 0; q < 8; q++) { const i = 6 + q * 4.2; const z = hill(i, 51.5); s.wall(i, 51.4, i + 2.6, 51.4, z, z + 8, (u, v) => ((F(u * 2) + F(v / 1.4)) % 2 ? [0xc0392b, 0xe67e22, 0x8e3a5a][q % 3] : [0xf1c40f, 0xf5f1e6, 0x2f6f9a][q % 3])); }
  for (const [i, j] of [[52, 57], [90, 58], [120, 50]] as const) tree(s, i, j, hill(i, j), 2.2, 0x6b9444, i);
  for (let q = 0; q < 16; q++) { const i = 8 + rnd(q, 1) * 112; folk(s, i, 56 + rnd(q, 2) * 4, hill(i, 58), q); }
};

const LAKE: [number, number, number, number] = [0, 46, 128, 16];
const hallstatt: Build = (s, W, R) => {
  // salt-mine village squeezed between the Dachstein cliffs and the lake
  const base: Hf = (i, j) => (j > 45 ? 0 : Math.min(26, 2.4 + Math.max(0, 40 - j) * 1.25));
  const mtn: Hf = (i, j) => { const ridge = 118 + 74 * vn(i / 21, 2, 6) + 30 * vn(i / 7, 5, 8); const t = Math.max(0, (27 - j) / 27 + (vn(i / 5, j / 5, 3) - 0.5) * 0.16); return ridge * Math.min(1, t) ** 1.12 * Math.min(1, (129 - i) / 20) ** 0.7 * Math.min(1, (i + 3) / 16) ** 0.7; };
  const hf: Hf = (i, j) => Math.max(base(i, j) * Math.min(1, (128.5 - i) / 3), mtn(i, j));
  const alps = rock(0x9a9a92, { snow: 158, bed: 9, tilt: 0.5 });
  s.terrain(0, 0, 128, 46, 1.25, hf, (i, j, z, up) => {
    if (z > 24 && z < 112 + (vn(i / 4, j / 4, 31) - 0.5) * 40 && vn(i / 2.4, z / 9 + j / 2.4, 12) > 0.26) return sh(0x3f6b40, 0.62 + rnd(i * 2.2, j * 2.2 + F(z / 2.5) * 3, 6) * 0.52);
    if (z <= 27) return up < 0.4 ? rubble(0xa39a86, 3)(i + j, z, 9, 9) : sh(0x79a050, 0.84 + rnd(i * 2, j * 2, 4) * 0.24);
    return alps(i, j, z, up);
  });
  // the lake, deep green, holding the houses' reflection near the shore
  s.flat(0, 46, 0.6, 128, 16, (u, q) => {
    const d = q / ZP;
    const wob = Math.sin(q * 1.3) * 0.4;
    const k = F((u - d + wob) / 8.6);
    const w = ripples(0x3d7a8a)(u, q, 1, 1);
    if (d < 7 + rnd(k, 3) * 4 && mod(u - d + wob, 8.6) > 1) return mix(w, W[mod(k, 4)], 0.34 * (1 - d / 14));
    return mix(w, 0x2f5f50, Math.max(0, 0.45 - Math.abs(d - 11) * 0.05));
  });
  s.box(0, 44.6, 0, 128, 1.4, 3, rubble(0x9a9184, 5), 0xb9b0a0);
  let k = 0;
  const alpine = (i: number, j: number, a: number, b: number, h: number, q: number) => {
    const z = Math.max(1, foot(base, i, j, a, b) - 0.6);
    const c = W[q % 4];
    const wood = boards([0x7a5538, 0x6b4a32, 0x8a6444][q % 3], q);
    const wall: Tex = (u, v, w, H) => (v > H * 0.6 && q % 3 ? wood : plaster(c, q))(u, v, w, H);
    home(s, i, j, z, a, b, h, { wall, roof: slate(R[q % 2], q), trim: 0xf3ead6, axis: q % 3 === 1 ? 'x' : 'y', rh: 11 + rnd(q, 5) * 3, shutter: [0x3f6b4a, 0x7a3f30, 0x4a5f7a][q % 3], over: 1, pitch: 2.3 });
    if (q % 3 !== 1) for (const y of [0.5]) { s.box(i - 0.1, j + b, z + h * y, a + 0.2, 1.1, 0.7, 0x6b4a32, 0x8a6444); blooms(s, i + 0.3, j + b + 0.7, z + h * y + 1, a - 0.6, 'x', q); }
  };
  for (const [j, b] of [[14, 7.4], [24.4, 7.6], [35, 8.4]] as const) for (let i = 3 + (j % 4); i < 116; ) { const a = 6.8 + rnd(k, 1) * 2.4; if (!(j > 30 && i + a > 61 && i < 82) && !(j > 20 && j < 30 && i > 98)) alpine(i, j, a, b, 16 + rnd(k, 4) * 8, k); i += a + 1.2 + (k % 4 === 2 ? 2 : 0); k++; }
  // the Lutheran church on the shore with its needle spire
  { const w = plaster(0xf0ead8, 4); const T = 0xffffff; s.box(66, 34, 1, 16, 9, 20, windows(framed(w, T, 2, 1.6, 0.5), 3.8, [{ b: 5, t: 15, w: 0.65, arch: 2 }], 0xcfc4ac)); gable(s, 66, 34, 21, 16, 9, 12, 'x', slate(0x565c62, 5), w); s.box(62, 36, 1, 6, 6, 42, (u, q, x, H) => (Math.hypot(u - 3, (q - 35) / ZP) < 1.4 ? (Math.hypot(u - 3, (q - 35) / ZP) > 1.1 ? 0xf1c84a : 0xfdfaf0) : windows(framed(w, 0xd9cfb8, 2, 1.6, 0.5), 4, [{ b: 18, t: 24, w: 0.5, arch: 2 }], 0xcfc4ac)(u, q, x, H))); for (const [a, b] of [[62, 42], [68, 42]] as const) s.face([[a, b, 43], [68, a === 62 ? 42 : 36, 43], [a === 62 ? 65 : 68, a === 62 ? 42 : 39, 50]], 0xf0ead8); s.lathe(65, 39, 43, [[3.7, 0], [2.4, 5], [1.5, 14], [0.1, 58]], (az, q, r) => slate(0x565c62, 4)(az * 6.28 * Math.max(0.7, r), q, 9, 9), { seg: 8 }); finial(s, 65, 39, 100, 5); }
  // the Catholic church up on the rock
  { const z = base(104, 32); s.box(102, 23, z - 6, 18, 10, 8, rubble(0x9a9184, 6), 0x9ab068); s.box(103, 24, z, 14, 8, 15, windows(framed(plaster(0xf3efe2, 6), 0xffffff, 1, 1.4, 0.4), 3.4, [{ b: 4, t: 11, w: 0.5, arch: 2 }], 0xcfc4ac)); gable(s, 103, 24, z + 15, 14, 8, 10, 'x', slate(0x6d4c41, 6), plaster(0xf3efe2, 6)); s.box(100, 26, z - 4, 4.6, 4.6, 32, windows(plaster(0xf3efe2, 7), 4, [{ b: 24, t: 30, w: 0.6, arch: 1 }], 0xcfc4ac)); s.lathe(102.3, 28.3, z + 28, [[3.2, 0], [2.6, 5], [1.2, 9], [1.2, 12], [0.1, 20]], () => 0x5f5a54, { seg: 8 }); finial(s, 102.3, 28.3, z + 47, 4); }
  for (let q = 0; q < 26; q++) { const [i, j] = [4 + rnd(q, 1) * 118, 9 + rnd(q, 2) * 6]; conifer(s, i, j, hf(i, j), 1.6, 13 + rnd(q, 3) * 6, 0x3a6440, q); }
  // boathouses, jetties, the wooden plätte boats, swans
  for (const i of [20, 92]) { s.box(i, 44, 0.6, 8, 5, 8, [(u, q, w) => (Math.abs(u - w / 2) < 2.4 && q < 5.6 ? 0x2a2622 : boards(0x7a5538, i)(u, q, 9, 9)), boards(0x7a5538, i)]); gable(s, i, 44, 8.6, 8, 5, 6, 'y', slate(0x5d4a3c, i), boards(0x7a5538, i)); }
  for (const i of [44, 80, 112]) { s.box(i, 46, 1.4, 1.6, 7, 0.8, 0x7a5a3c, boards(0xa08058, 3)); for (const y of [49, 52.4]) s.box(i, y, 0, 0.5, 0.5, 4, 0x5d4430); }
  for (const [i, j] of [[47, 50], [30, 57], [98, 56]] as const) { boat(s, i, j, 0.7, 9, 2, 1.2, 0x6b4a32, 0xa9784a); if (j > 52) { person(s, i + 2, j, 1.6, 0xc0392b); person(s, i + 6, j, 1.6, 0x2f6f9a); s.line([i + 3, j, 3], [i + 4.4, j + 2.6, 0.7], 0xc9a070, 1); } }
  for (const [i, j] of [[70, 54], [73, 55.6], [16, 53]] as const) { s.ball(i, j, 1.4, 0.8, 1.1, 0xffffff); s.line([i + 0.6, j, 1.4], [i + 0.9, j, 4.4], 0xffffff, 2); }
};

/** Movement of each town over its two frames. */
const MOVE: Record<string, Move> = {
  venice: (ctx, s, f) => glints(ctx, s, f, [35, 0, 58, 62], 0.2, 70),
  colmar: (ctx, s, f) => glints(ctx, s, f, [35, 0, 58, 62], 0.2, 60),
  walled: (ctx, s, f) => { glints(ctx, s, f, [116, 0, 11, 61], 1, 30); walkers(ctx, s, f, [[30, 35, 1.6], [48, 36, 1.6], [62, 34, 1.6], [100, 36, 1.6]]); },
  prague: (ctx, s, f) => walkers(ctx, s, f, [[30, 50, 0.8], [44, 58, 0.8], [58, 50, 0.8], [70, 56, 0.8], [90, 56, 0.8], [98, 42, 0.8], [110, 58, 0.8]]),
  hallstatt: (ctx, s, f) => glints(ctx, s, f, LAKE, 0.6, 60, 'rgba(214,236,232,0.7)'),
};
const BUILD: Record<string, Build> = { venice, walled: dubrovnik, prague, sirince, ottoman: safranbolu, blue: chefchaouen, colmar, hallstatt };
function town(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'prague');
  const key = BUILD[style] ? style : 'prague';
  const t = TOWN[key];
  return still(128, 62, (s) => BUILD[key](s, t.walls.map(C), t.roofs.map(C)), MOVE[key], 2, 1);
}

// ---------------------------------------------------------------- Alberobello

/** Dry-stone cones over whitewashed walls, climbing along a lane; painted signs and pinnacles. */
function trulli(): LandmarkSprite {
  return still(96, 72, (s) => {
    const hf: Hf = (i, j) => { const e = Math.min(i + 0.5, 96 - i, 72 - j); return e < 0 ? 0 : Math.min(e * 3, 2 + Math.max(0, 62 - j) * 0.34); };
    s.terrain(0, 0, 96, 72, 1.5, hf, (i, j, _z, up) => (up < 0.5 ? rubble(0xc9bfa8, 3)(i + j, _z, 9, 9) : (Math.abs(j - 35) < 3.4 || Math.abs(i - 47) < 2.6 || j > 66) ? sh(mod(i, 1.4) < 0.25 || mod(j, 1.4) < 0.25 ? 0xb9b0a0 : 0xd6cebf, 0.95 + rnd(i * 0.7, j * 0.7, 2) * 0.1) : vn(i / 6, j / 6, 8) > 0.55 ? sh(0x86a04e, 0.84 + rnd(i * 2, j * 2, 4) * 0.24) : sh(0xcfc2a4, 0.9 + rnd(i * 2, j * 2, 4) * 0.16)));
    const lime = plaster(0xf8f5ec, 4);
    const cone = (i: number, j: number, z: number, r: number, h: number, k: number) => {
      // courses of grey limestone slabs, each a little proud of the next
      s.lathe(i, j, z, [[r * 1.08, 0], [r * 0.82, h * 0.26], [r * 0.52, h * 0.58], [r * 0.24, h * 0.86], [r * 0.16, h]], (az, q, rr) => {
        const row = F(q / 1.7);
        const t = 0.84 + rnd(az * 6.28 * Math.max(1, rr) * 1.7 + row * 0.5, row, k) * 0.32 + (vn(az * 9, q / 6, k) - 0.5) * 0.2;
        const front = mod(az - 0.17, 1) * 6.28 * rr;
        if (k % 4 === 0 && q > h * 0.24 && q < h * 0.56) { // whitewashed sign: cross, heart or sun
          const [x, y] = [front - 0.35 * rr, (q - h * 0.4) / ZP];
          if (k % 8 ? Math.abs(x) < 0.22 || (Math.abs(x) < 0.8 && Math.abs(y - 0.3) < 0.22) : Math.abs(Math.hypot(x, y) - 0.8) < 0.24) return 0xf8f8f4;
        }
        return sh(q > h * 0.9 ? 0xf5f3ec : 0x948f85, mod(q, 1.7) < 0.5 ? t * 0.7 : t);
      }, { seg: 24 });
      s.lathe(i, j, z + h, [[r * 0.2, 0], [0.24, 1.2], [0.24, 2]], () => 0xfaf8f2, { seg: 8 }); s.ball(i, j, z + h + 3, 0.55, 1.5, 0xfaf8f2);
    };
    const trullo = (i: number, j: number, r: number, k: number, wing: number) => {
      const z = foot(hf, i - r, j - r, 2 * r, 2 * r) - 0.5;
      const wh = 11 + rnd(k, 3) * 3;
      const w = windows(lime, 2 * r, [{ b: 0, t: 8, w: 0.8, arch: 1, glass: [0x6b4a32, 0x3f6f8a, 0x4f7a52][k % 3] }], 0xe6dfce);
      s.box(i - r, j - r, z, 2 * r, 2 * r, wh, [w, windows(lime, 3, [{ b: 4, t: 8, w: 0.45, shutter: 0x5f7f5a }], 0xe6dfce)], 0xe9e4d6);
      cone(i, j, z + wh, r * 0.98, 17 + r * 2, k);
      if (wing) { const [x, y] = wing > 1 ? [i + r, j - r * 0.6] : [i - r * 0.5, j - r - 5]; const q = 2.6; s.box(x, y, z, 2 * q, 2 * q, 9, windows(lime, 5, [{ b: 3, t: 7, w: 0.45 }], 0xe6dfce), 0xe9e4d6); cone(x + q, y + q, z + 9, q, 15, k + 3); }
      s.box(i - r + 0.3, j - r + 0.6, z + wh - 2, 1.4, 1.4, 11, lime, 0x5d5850); // chimney
      for (let q = 0; q < 3; q++) if (rnd(k, q) > 0.35) pots(s, i - r + 0.4 + q * (r - 0.4), j + r + 0.3, hf(i, j + r + 0.6), k + q);
    };
    const spots: [number, number, number, number][] = [
      [8, 9, 4.2, 0], [22, 8, 4.6, 2], [38, 9, 4.2, 0], [57, 8, 4.4, 2], [73, 9, 4.6, 0], [88, 9, 4, 0],
      [9, 24, 4.6, 0], [23, 25, 4.2, 2], [38, 25, 4.4, 1], [57, 25, 4.6, 0], [71, 24, 4.2, 2], [87, 25, 4.4, 0],
      [8, 46, 4.4, 1], [22, 46, 4.6, 0], [37, 46, 4.2, 0], [57, 46, 4.4, 2], [74, 46, 4.6, 0], [88, 46, 4.2, 0],
      [14, 60, 4.2, 2], [33, 60, 4.4, 0], [59, 60, 4.2, 0], [73, 60, 4.4, 2], [89, 60, 4, 0],
    ];
    spots.forEach(([i, j, r, w], k) => trullo(i, j, r, k, w));
    for (const [i, j, r] of [[15, 17, 1.9], [47.6, 16, 2], [64, 17, 1.8], [80, 16, 2], [30, 53, 1.8], [66, 53.6, 1.9], [44, 58, 2], [81, 54, 1.8], [3, 34, 1.7], [93, 36, 1.8]] as const) tree(s, i, j, hf(i, j), r, i % 2 ? 0x8a9a62 : 0x6f8f44, i);
    // bougainvillea tumbling over a wall, low garden walls
    for (const [i, j, a] of [[27.6, 51, 4], [64, 41, 5], [10, 31, 5], [78, 31, 6]] as const) { const z = hf(i, j); s.box(i, j, z, a, 0.8, 4, rubble(0xe0d8c6, i), 0xf5f1e6); for (let k = 0; k < 16; k++) s.mark(i + rnd(k, 1) * a, j + 0.8, z + 1 + rnd(k, 2) * 4, [0xc2357a, 0xd9509a, 0x5f8f3e][k % 3], 2, 2); }
    for (let k = 0; k < 18; k++) { const i = 4 + rnd(k, 1) * 88; folk(s, i, 33 + rnd(k, 2) * 4.4, hf(i, 35), k); }
    for (let k = 0; k < 8; k++) folk(s, 46 + rnd(k, 3) * 2.6, 6 + k * 7.6, hf(47, 6 + k * 7.6), k + 30);
  });
}

// ---------------------------------------------------------------- Setenil

/** White houses with a cliff for a roof: the rock leans out over Cuevas del Sol, more houses stand on top. */
function rockTown(): LandmarkSprite {
  return still(128, 50, (s) => {
    s.box(0, 0, 0, 128, 50, 0.8, 0xb5a88c, paving(0xc9bda2, 1.4));
    const st = rock(0xbfa27a, { grass: 0x86984e, flat: 0.8, bed: 5, tilt: 0.06 });
    const lip: Hf = (i) => 30.5 + (vn(i / 11, 2, 4) - 0.5) * 5 + (vn(i / 3.4, 7, 5) - 0.5) * 1.6; // how far it leans out
    const under: Hf = (i) => 27 + (vn(i / 13, 4, 6) - 0.5) * 6;
    const thick: Hf = (i) => 34 + vn(i / 17, 1, 9) * 16 + vn(i / 5, 3, 9) * 4;
    // back wall of the shelter and the hill behind
    s.box(0, 16, 0.8, 128, 2, 30, (u, q) => st(u, 18, q, 0) & 0xffffff, null);
    // the overhanging face, as strips of a bulging profile
    const prof = (i: number): [number, number][] => { const [l, u, t] = [lip(i, 0), under(i, 0), thick(i, 0)]; const w = (k: number) => (vn(i / 4, k * 3, 13) - 0.5) * 2; return [[l - 9, u + 1], [l - 2.6, u - 1], [l - 0.6 + w(1) * 0.4, u + 4], [l + w(2) * 0.5, u + t * 0.38], [l - 1.4 + w(3), u + t * 0.62], [l - 3.4 + w(4), u + t * 0.84], [l - 7, u + t]]; };
    const step = 1;
    for (let i = 0; i < 128; i += step) {
      const [p, q] = [prof(i), prof(i + step)];
      for (let k = 0; k + 1 < p.length; k++) {
        const tex: Tex = (u, v) => { const z = p[k][1] + (v * (p[k + 1][1] - p[k][1])) / Math.max(1, Math.hypot(p[k + 1][1] - p[k][1], (p[k + 1][0] - p[k][0]) * ZP)); const c = st(i + u, 30, z, 0); return vn((i + u) / 1.6, z / 26, 17) > 0.74 ? sh(c, 0.76) : c; }; // dark weather streaks
        s.face([[i, p[k][0], p[k][1]], [i + step, q[k][0], q[k][1]], [i + step, q[k + 1][0], q[k + 1][1]]], tex);
        s.face([[i, p[k][0], p[k][1]], [i + step, q[k + 1][0], q[k + 1][1]], [i, p[k + 1][0], p[k + 1][1]]], (u, v) => tex(u, v, 1, 1));
      }
    }
    const end = prof(128);
    s.face([[128, 17, 0.8], [128, 17, end[6][1]], ...[...end].reverse().map(([j, z]) => [128, j, z] as V)], (u, q) => st(100, u, q, 0));
    s.wall(128, 0, 128, 17.2, 0.8, end[6][1], (u, q) => st(100, u, q, 0));
    // the ground on top
    const roofZ: Hf = (i, j) => under(i, j) + thick(i, j) + Math.max(0, 22 - j) * 0.5;
    s.terrain(0, 0, 128, 24, 1, (i, j) => (j > lip(i, 0) - 6.8 ? roofZ(i, 22) : roofZ(i, j)), (i, j, z, up) => (up < 0.3 ? st(i, j, z, 0) : vn(i / 5, j / 4, 3) > 0.45 ? sh(0x8a9a52, 0.82 + rnd(i * 2, j * 2, 5) * 0.28) : sh(0xc9b48a, 0.88 + rnd(i * 2, j * 2, 6) * 0.2)));
    // the street of houses beneath, their upper walls running straight into the rock
    let k = 0;
    const T = 0xe0d6c2;
    for (let i = 2; i < 122; ) {
      const a = 7 + rnd(k, 1) * 3.4;
      if (i + a > 126) break;
      const h = under(i + a / 2, 0) + 3;
      const w = windows(band(plaster(0xf8f5ec, k), 0, 3, [0xc9a87a, 0x9fb4c4, 0xd9cdb8][k % 3]), 2.7, [{ b: 0, t: 8, w: 0.7, glass: [0x5a3f2c, 0x3f5f4a, 0x7a4a30][k % 3], only: (q: number) => q === k % 2 }, { b: 3.4, t: 8, w: 0.5, only: (q: number) => q !== k % 2 }, { b: 13, t: 19, w: 0.5, rail: 0x2f3338 }], T);
      s.box(i, 17, 0.8, a, 9.6 + rnd(k, 5) * 1.4, h, w, 0xefe9dc);
      if (k % 3 === 1) { const j = 28.4; s.face([[i, j + 2, 11], [i + a, j + 2, 11], [i + a, j - 1.6, 14], [i, j - 1.6, 14]], clay(0xb5532f, k)); }
      if (k % 2 === 0) { const c = [0xc0392b, 0xd35400, 0x2f7a5a][k % 3]; const j = 28; s.face([[i + 0.4, j + 4, 8], [i + a - 0.4, j + 4, 8], [i + a - 0.4, j - 0.4, 11.4], [i + 0.4, j - 0.4, 11.4]], (u) => (mod(u, 1.2) < 0.6 ? c : 0xf5f1e6)); }
      for (let q = 0; q < 3; q++) pots(s, i + 1 + q * 2.2, 27.8, 0.8, k + q);
      i += a + 0.3; k++;
    }
    // houses up on the rock, a chapel tower, almond trees
    for (let q = 0; q < 11; q++) { const i = 4 + q * 11.2; const j = 4 + (q % 3) * 3; const z = roofZ(i + 4, 20) + 1; home(s, i, j, z - 2, 7 + rnd(q, 2) * 2, 7, 13 + rnd(q, 3) * 6, { wall: plaster(0xf8f5ec, q), roof: clay(0xb5532f, q), trim: T, axis: q % 3 ? 'x' : 'y', rh: 5 }); }
    { const z = roofZ(64, 12); keep(s, 60, 2, z, 6, 6, 34, windows(ashlar(0xc9b48a, 5), 4, [{ b: 22, t: 30, w: 0.6, arch: 1 }], 0xe6d6b2), { roof: 7, rc: clay(0xb5532f, 5) }); }
    for (let q = 0; q < 12; q++) { const i = 3 + q * 10.8; tree(s, i, 18 + (q % 2) * 2, roofZ(i, 18), 1.3 + rnd(q, 2) * 0.6, q % 2 ? 0x6f8f44 : 0x86984e, q); }
    for (let q = 0; q < 22; q++) { const i = 3 + q * 5.8; const j = lip(i, 0) - 1; const z = under(i, 0) + thick(i, 0) * (0.3 + rnd(q, 3) * 0.4); s.ball(i, j, z, 0.9, 2.2, (a, b, c) => sh(0x7a8f4a, 0.72 + rnd(a * 3, b * 3 + c, q) * 0.5), 0.25); }
    // café tables on the street, orange trees along the stream wall
    for (let q = 0; q < 15; q++) { const [i, j] = [5 + q * 8.2, 33.4 + (q % 2) * 3]; s.lathe(i, j, 0.8, [[0.2, 0], [0.2, 3], [1, 3.1], [0, 3.2]], () => 0xf5f1e6, { seg: 10 }); for (const x of [-1.6, 1.2]) s.box(i + x, j - 0.3, 0.8, 0.7, 0.7, 2, 0x3f6f9a); if (q % 3 === 0) s.lathe(i, j, 3, [[0.15, 0], [0.15, 6], [2.4, 6.2], [0.1, 9]], (az) => (mod(az * 8, 1) < 0.5 ? 0xf5f1e6 : 0xd35400), { seg: 16 }); }
    s.box(0, 46, 0, 128, 1.4, 4.4, rubble(0xd2c6ac, 5), 0xf0eadc);
    for (let q = 0; q < 8; q++) { const i = 8 + q * 16; tree(s, i, 42.6, 0.8, 1.7, 0x4f7d3a, q); for (let r = 0; r < 8; r++) s.mark(i + (rnd(r, q) - 0.5) * 2.6, 43.6 + rnd(r, 3) * 0.8, 6 + rnd(r, q + 4) * 4.6, 0xf39c33, 2, 2); }
    for (let q = 0; q < 22; q++) folk(s, 4 + rnd(q, 1) * 120, 33 + rnd(q, 2) * 11, 0.8, q);
  });
}

export const towns: Record<string, (p: Params) => LandmarkSprite | null> = { town, trulli, rockTown };
