/** Palaces and great public buildings: long fronts along X, courts, gardens and squares in front of them. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { px, type C2 } from '../raster';
import { C, Scene, ZP, mix, rnd, sh, still, vn, type Tex } from './civic-scene';
import {
  ashlar, band, brick, clay, column, cupola, curtain, cypress, drum, finial, folk, framed, gable, hedge, hip, keep, lawn, opening, paving, plaster, ripples, rock,
  sheet, slate, tree, turret, windows, type Row,
} from './civic-kit';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;
type Build = (s: Scene, c: number, roof: number, p: Params) => void;
/** Water jets, animated on top of the still picture: [i, j, z, height]. */
type Jet = [number, number, number, number];

// ---------------------------------------------------------------- parts

const statue = (s: Scene, i: number, j: number, z: number, c = 0xe9e4d8, h = 6) => s.lathe(i, j, z, [[0.55, 0], [0.35, h * 0.45], [0.5, h * 0.66], [0.2, h * 0.78], [0.3, h * 0.88], [0, h]], () => c, { seg: 6 });
/** Stone balustrade round a flat roof, with statues or urns on the piers. */
function balustrade(s: Scene, i: number, j: number, z: number, a: number, b: number, c: number, figures = 0, fc = c) {
  const rail = { cut: (u: number, q: number) => q > 0.6 && q < 2.2 && mod(u, 0.75) > 0.4 && mod(u, 6) > 1 };
  s.wall(i, j + b, i + a, j + b, z, z + 3, c, rail);
  s.wall(i + a, j, i + a, j + b, z, z + 3, c, rail);
  s.wall(i, j, i + a, j, z, z + 3, sh(c, 0.9), rail);
  s.wall(i, j, i, j + b, z, z + 3, sh(c, 0.9), rail);
  if (!figures) return;
  for (let k = 0; k <= Math.round(a / figures); k++) statue(s, i + (k * a) / Math.round(a / figures), j + b, z + 3, fc);
  for (let k = 0; k < Math.round(b / figures); k++) statue(s, i + a, j + (k * b) / Math.round(b / figures), z + 3, fc);
}
interface Block { rows: Row[]; pitch?: number; trim: number; pil?: number; plinth?: number; foot?: number; footC?: number; bal?: number; roof?: Tex; rh?: number; inset?: number; belts?: number[]; top?: number }
/** A classical block: rusticated foot, ordered windows, belts, cornice, then balustrade or roof. */
function block(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, wall: Tex, o: Block) {
  const T = o.trim;
  let w = framed(wall, T, o.plinth ?? 2, 2.4, 0.5);
  if (o.foot) w = band(w, o.plinth ?? 2, o.foot, (u, q) => { const base = o.footC ?? T; return mod(q, 2.6) < 0.5 || (mod(u + (F(q / 2.6) % 2) * 0.9, 1.8) < 0.25) ? sh(base, 0.84) : sh(base, 0.98); });
  for (const q of o.belts ?? []) w = band(w, q, q + 1, (_u, v) => (v - q < 0.5 ? sh(T, 0.78) : sh(T, 1.06)));
  s.box(i, j, z, a, b, h, windows(w, o.pitch ?? 2.8, o.rows, T, { pilaster: o.pil, margin: 0.7 }), o.top ?? 0xb9b4a8);
  if (o.roof) hip(s, i, j, z + h, a, b, o.rh ?? 8, o.roof, o.inset ?? Math.min(a, b) / 2, 0.4);
  if (o.bal !== undefined) balustrade(s, i, j, z + h, a, b, T, o.bal);
}
/** Columned porch on the +Y side with a pediment. */
function portico(s: Scene, i: number, j: number, z: number, a: number, d: number, h: number, n: number, c: number, ph = 7, r = 0.55) {
  s.box(i, j, z - 1.5, a, d + 0.6, 1.5, sh(c, 0.94), c);
  for (let k = 0; k < n; k++) column(s, i + 0.8 + (k * (a - 1.6)) / (n - 1), j + d - 0.6, z, r, h, c);
  s.box(i - 0.2, j, z + h, a + 0.4, d + 0.2, 3, (_u, q) => (q > 2.4 ? sh(c, 1.1) : q < 0.6 ? sh(c, 0.8) : c), c);
  if (ph) gable(s, i - 0.2, j, z + h + 3, a + 0.4, d + 0.2, ph, 'y', sheet(sh(c, 0.86), 3), (u, q, W, H) => (Math.abs(u - W / 2) / (W / 2) + q / H > 0.84 || q < 0.7 ? sh(c, 1.08) : rnd(u * 2, q, 5) > 0.55 ? sh(c, 0.8) : sh(c, 0.92)), 0.3);
}
/** Round or oval basin. */
function pool(s: Scene, i: number, j: number, z: number, r: number, c = 0xd9d2c2) {
  s.lathe(i, j, z, [[r, 0], [r, 1.6], [r - 0.6, 1.8]], () => c, { seg: 32 });
  s.lathe(i, j, z + 1.2, [[r - 0.4, 0], [0, 0.01]], (az, _q, d) => ripples(0x5fa3c4)(az * 12, d * 2, 1, 1), { seg: 32 });
}
/** Embroidered parterre: clipped hedges, coloured beds and gravel. */
function parterre(s: Scene, i: number, j: number, z: number, a: number, b: number, seed = 1) {
  s.flat(i, j, z + 0.2, a, b, (u, q, W, H) => {
    const x = Math.abs(u - W / 2);
    const y = Math.abs(q - H / 2) / ZP;
    const [w, h] = [W / 2, H / 2 / ZP];
    if (x > w - 0.5 || y > h - 0.5) return 0x4d7a38;
    if (x > w - 1.3 || y > h - 1.3) return [0xd8455a, 0xf1c24a, 0xf4f0e6][F(rnd(u * 2, q, seed) * 2.99)];
    const e = Math.hypot(x / w, y / h);
    const c = Math.sin(x * 2.1 + seed) + Math.cos(y * 2.6 + x * 0.6);
    if (e < 0.24) return [0xb0567a, 0xe8a0b4][F(rnd(u * 2, q, seed) * 1.99)];
    return Math.abs(c) < 0.34 ? 0x4f7f3a : 0xdccfb0;
  });
}
const topiary = (s: Scene, i: number, j: number, z: number, h = 7, c = 0x47773a) => s.lathe(i, j, z, [[1, 0], [0.1, h]], (az, q) => sh(c, 0.8 + rnd(az * 20, q, 3) * 0.4), { seg: 10 });
/** Lamp-post thin line with a white globe. */
const lamp = (s: Scene, i: number, j: number, z: number) => { s.line([i, j, z], [i, j, z + 8], 0x33383c, 1); s.mark(i, j, z + 8, 0xfff0c0, 2, 2); };
const people = (s: Scene, n: number, i: number, j: number, a: number, b: number, z: number, seed = 1) => { for (let k = 0; k < n; k++) folk(s, i + rnd(k, 1, seed) * a, j + rnd(k, 2, seed) * b, z, k + seed); };
const flag = (s: Scene, i: number, j: number, z: number, h: number, colour: (u: number, q: number) => number) => { s.line([i, j, z], [i, j, z + h], 0xd5d9dc, 1); s.wall(i, j, i + 4, j, z + h - 6, z + h, colour); };
const turk = (u: number, q: number) => (Math.hypot(u - 1.6, (q - 3) / ZP) < 0.75 && Math.hypot(u - 1.95, (q - 3) / ZP) > 0.55 ? 0xffffff : Math.hypot(u - 2.7, (q - 3) / ZP) < 0.25 ? 0xffffff : 0xe30a17);

// ---------------------------------------------------------------- baroque and classical

const versailles: Build = (s, c, roof) => {
  // the garden front: seventeen bays forward, long wings either side, trophies on the roofline
  const st = ashlar(c, 5, 2.8, 1.8, 0.05);
  const T = sh(c, 1.3);
  s.box(0, 0, 0, 110, 52, 0.6, 0xc9bb98, (u, q) => sh(0xdccdaa, 0.94 + rnd(u * 3, q, 2) * 0.1));
  const rows: Row[] = [{ b: 2.5, t: 11, w: 0.62, arch: 1 }, { b: 15, t: 26, w: 0.62, arch: 1 }, { b: 30, t: 34.5, w: 0.5 }];
  const o: Block = { rows, trim: T, foot: 12.5, footC: c, belts: [12.5, 28], pil: 13.5, bal: 5, top: sh(roof, 1.25) };
  block(s, 0, 5, 0.6, 110, 13, 37, st, o);
  block(s, 34, 5, 0.6, 42, 20, 38, st, o);
  // the slate roofs and chapel rise behind
  hip(s, 38, 4, 38, 34, 12, 13, slate(roof, 3), 5, 0);
  for (let k = 0; k < 16; k++) s.mark(40 + k * 2, 13.6, 51.2, 0xf1c40f, 2, 2);
  s.box(84, 3, 30, 20, 7, 17, windows(st, 3, [{ b: 3, t: 13, w: 0.7, arch: 1 }], T)); gable(s, 84, 3, 47, 20, 7, 10, 'x', slate(roof, 4), st);
  // projecting columned avant-corps
  for (const [i, j] of [[42, 25], [53, 25], [64, 25], [12, 18], [94, 18]] as const) {
    for (let k = 0; k < 4; k++) column(s, i + k * 1.5 - 0.3, j + 0.7, 14, 0.42, 14, T);
    s.box(i - 1, j, 13, 5.6, 1.4, 1.4, T, T); s.box(i - 1, j, 28, 5.6, 1.4, 2, T, T);
    for (let k = 0; k < 4; k++) statue(s, i + k * 1.5 - 0.3, j + 0.8, 30, T, 5);
  }
  // water parterres, embroidery, Latona's fountain
  for (const i of [6, 78]) { parterre(s, i, 23, 0.6, 26, 11, i); parterre(s, i, 37, 0.6, 26, 11, i + 3); for (const [x, y] of [[0, 0], [26, 0], [0, 11], [26, 11], [13, 12.5]] as const) { topiary(s, i + x, 23 + y, 0.6); } }
  for (const i of [36, 58]) { s.box(i, 29, 0.6, 16, 6, 1.4, 0xd9d2c2, 0xd9d2c2); s.flat(i + 0.7, 29.7, 2.2, 14.6, 4.6, ripples(0x5f9cba)); }
  pool(s, 55, 43, 0.6, 7);
  s.lathe(55, 43, 1.6, [[3.6, 0], [3.4, 2], [2.4, 2.2], [2.3, 4.4], [1.2, 4.6], [1.1, 7]], (az, q) => (mod(az * 14, 1) < 0.3 && q % 2.3 < 1 ? 0xe0b23a : 0xe6e0d2), { seg: 20 });
  statue(s, 55, 43, 8.6, 0xf3efe6, 6);
  people(s, 22, 34, 27, 42, 23, 0.6, 4);
  for (let k = 0; k < 9; k++) topiary(s, 36 + k * 4.8, 50.6, 0.6, 6);
};
const vJets: Jet[] = [[55, 43, 14, 9], [52, 43, 2, 6], [58, 43, 2, 6], [55, 46, 2, 5], [55, 40, 2, 5], [44, 32, 2, 7], [66, 32, 2, 7]];

const dolmabahce: Build = (s, c, roof) => {
  // imperial front on the Bosphorus: two storeys of columns, the great ceremonial hall standing taller in the middle
  const T = 0xffffff;
  const st = plaster(c, 5);
  s.box(0, 0, 0, 110, 52, 1.2, 0xbdb6a6, paving(0xd6cfbf));
  const rows: Row[] = [{ b: 3, t: 11, w: 0.62, arch: 1 }, { b: 17, t: 27, w: 0.62, arch: 1, hood: 1 }];
  const o: Block = { rows, trim: T, belts: [14], pil: 2, bal: 6, top: roof, pitch: 2.9 };
  for (const [i, a] of [[0, 36], [74, 36]] as const) {
    block(s, i, 6, 1.2, a, 15, 31, st, o);
    hip(s, i + 2, 8, 32, a - 4, 11, 7, sheet(roof, 3), 5, 0);
    block(s, i + a / 2 - 6, 8, 1.2, 12, 16, 34, st, o);
    portico(s, i + a / 2 - 4.5, 24, 1.8, 9, 2, 14, 4, T, 0, 0.45); portico(s, i + a / 2 - 4.5, 24, 18, 9, 2, 13, 4, T, 6, 0.42);
  }
  block(s, 36, 3, 1.2, 38, 23, 44, st, { ...o, rows: [{ b: 3, t: 13, w: 0.75, arch: 1 }, { b: 19, t: 34, w: 0.85, arch: 1, hood: 1 }], pitch: 3.6, bal: 5, belts: [15.5] });
  hip(s, 40, 6, 45, 30, 17, 17, sheet(roof, 4), 7, 0);
  for (const i of [40, 46.4, 52.8, 59.2, 65.6, 70]) { column(s, i, 26.8, 2.4, 0.5, 13, T); column(s, i, 26.8, 17, 0.5, 18, T); }
  s.box(39, 26, 15.4, 32, 1.6, 1.6, T, T); s.box(39, 26, 35, 32, 1.6, 2.4, T, T);
  // white and gilt garden gate, swan pool, magnolias
  for (const i of [26, 84]) { const g = i; s.box(g - 4, 47, 1, 2, 2, 20, framed(st, T, 2, 2, 0), T); s.box(g + 2, 47, 1, 2, 2, 20, framed(st, T, 2, 2, 0), T); s.box(g - 4, 47, 21, 8, 2, 5, (u, q) => (rnd(u * 2, q, 3) > 0.7 ? 0xe0b23a : T), T); s.wall(g - 2, 48, g + 2, 48, 1, 17, 0xe8dcb0, { cut: (u, q) => mod(u, 0.75) > 0.3 && q < 15 }); for (const x of [-3, 3]) { statue(s, g + x, 48, 26, 0xe0b23a, 6); } }
  s.wall(30, 48, 80, 48, 1, 9, 0x3d4a46, { cut: (u, q) => mod(u, 0.75) > 0.25 && q > 1.4 && q < 7.6 && mod(u, 8) > 0.6 });
  pool(s, 55, 37, 1.2, 7.4); s.lathe(55, 37, 2.4, [[1.6, 0], [0.7, 3], [2.6, 5], [2.8, 5.6]], () => 0xeae6dc, { seg: 16 });
  for (const [x, y] of [[-4.6, 1], [4.4, 2], [0, 5.2]] as const) { s.ball(55 + x, 37 + y, 4, 0.7, 1.1, 0xffffff); s.line([55 + x + 0.4, 37 + y, 4], [55 + x + 0.7, 37 + y, 7], 0xffffff, 2); }
  for (const [i, a] of [[4, 40], [66, 40]] as const) { s.flat(i, 29, 1.5, a, 16, lawn(0x79ad50)); parterre(s, i + 13, 32, 1.6, 14, 10, i); for (const [x, y] of [[5, 5], [34, 6], [36, 13], [8, 13]] as const) tree(s, i + x, 29 + y, 1.4, 2.1, x % 2 ? 0x4f7d3a : 0x5f8f3e, i + x); }
  flag(s, 55, 14, 60, 22, turk);
  people(s, 14, 42, 28, 26, 18, 1.4, 6);
};
const dJets: Jet[] = [[55, 37, 8, 7], [52, 37, 2.6, 4], [58, 37, 2.6, 4]];

const buckingham: Build = (s, c, roof) => {
  // Portland stone east front, balcony in the middle, railings and guards, the Victoria Memorial
  const st = ashlar(c, 5, 2.8, 1.9, 0.05);
  const T = sh(c, 1.4);
  s.box(0, 0, 0, 110, 52, 0.6, 0xa7927e, (u, q) => sh(0xb98b78, 0.93 + rnd(u * 3, q, 2) * 0.1)); // the red Mall
  const rows: Row[] = [{ b: 3, t: 10, w: 0.55 }, { b: 15, t: 25, w: 0.6, hood: 2 }, { b: 29, t: 33, w: 0.5 }];
  const o: Block = { rows, trim: T, foot: 12, footC: c, belts: [12.5], pil: 13.5, bal: 0, top: sh(roof, 1.1), pitch: 3 };
  block(s, 3, 5, 0.6, 104, 15, 37, st, o);
  hip(s, 8, 7, 38, 94, 11, 6, sheet(roof, 3), 5, 0);
  for (const [i, a] of [[3, 13], [48, 14], [94, 13]] as const) {
    block(s, i, 5, 0.6, a, 17, 38, st, { ...o, pitch: a / 4 });
    for (let k = 0; k < 6; k++) column(s, i + 1 + (k * (a - 2)) / 5, 22.6, 14, 0.42, 17, T);
    s.box(i, 22, 31, a, 1.5, 2, T, T);
    gable(s, i, 14, 38.6, a, 9.4, 8, 'y', sheet(roof, 3), (u, q, W, H) => (Math.abs(u - W / 2) / (W / 2) + q / H > 0.84 || q < 0.8 ? T : rnd(u * 2, q, 5) > 0.5 ? sh(c, 0.82) : c), 0.4);
  }
  s.box(49, 22, 13, 12, 3, 1.4, T, T); // the balcony
  s.wall(49, 25, 61, 25, 14.4, 17.4, T, { cut: (u, q) => q > 0.6 && q < 2.4 && mod(u, 0.75) > 0.4 });
  s.wall(50, 25.05, 60, 25.05, 10, 16, (u) => (u > 4.6 && u < 5.4 ? 0xe0b23a : 0xb3202a), { cut: (_u, q) => q < 1 });
  for (let k = 0; k < 6; k++) s.mark(51.5 + k * 1.5, 24.6, 15, [0xf5f6fa, 0x2a5a9a, 0xd9b0c4, 0x34495e, 0xe6c24a, 0xf5f6fa][k], 2, 7);
  s.box(3, 22, 0.4, 104, 10, 0.5, 0xc9b8a4, (u, q) => sh(0xcdbfae, 0.94 + rnd(u * 3, q, 4) * 0.1));
  // sentry boxes, guards in red with bearskins
  for (const i of [40, 45, 65, 70]) { s.box(i, 23, 1, 1.5, 1.4, 9, (u, q) => (q > 1.4 && q < 7 && u > 0.35 && u < 1.15 ? 0x22262a : 0x3a4650), 0x3a4650); s.mark(i + 0.8, 25.4, 1, 0x1c2230, 2, 3); s.mark(i + 0.8, 25.4, 2.5, 0xc8202f, 2, 4); s.mark(i + 0.8, 25.4, 4.5, 0x14161a, 2, 4); }
  for (let k = 0; k < 14; k++) { const [i, j] = [47 + (k % 7) * 2.3, 27.4 + F(k / 7) * 2]; s.mark(i, j, 1, 0x1c2230, 2, 2); s.mark(i, j, 2, 0xc8202f, 2, 3); s.mark(i, j, 3.5, 0x14161a, 2, 3); }
  // the great railings and gilded gates
  s.wall(2, 33, 108, 33, 0.8, 10, (u, q) => (q > 8 || mod(u, 13) < 1.2 ? 0xd9b13b : 0x23282c), { cut: (u, q) => mod(u, 13) > 1.2 && mod(u, 0.75) > 0.25 && q > 1 && q < 7.6 });
  for (let k = 0; k < 9; k++) s.box(2 + k * 13, 32.6, 0.6, 1.4, 1.4, 11, st, T);
  // Victoria Memorial: marble plinth, ring of basins, winged Victory in gold
  pool(s, 55, 43.6, 0.6, 7.8);
  s.lathe(55, 43.6, 0.6, [[5, 0], [5, 3], [4, 3.2], [4, 5.4], [2.4, 5.6], [2.2, 15], [2.8, 15.6], [1.2, 16], [1, 21]], () => 0xf3f0e8, { seg: 16 });
  for (const [x, y] of [[-3.4, 0], [3.4, 0], [0, 3.4]] as const) statue(s, 55 + x, 43.6 + y, 6, 0xe9e6dc, 6);
  statue(s, 55, 43.6, 21, 0xf1c84a, 9);
  s.line([54.2, 43.6, 28], [52.6, 43.6, 33], 0xf1c84a, 2); s.line([55.8, 43.6, 28], [57.4, 43.6, 33], 0xf1c84a, 2);
  for (const i of [8, 82]) { s.flat(i, 38, 0.8, 20, 10, lawn(0x79ad50)); s.flat(i + 2, 40, 1, 16, 6, (u, q) => (rnd(u * 2, q, 7) > 0.3 ? 0xd23a30 : 0x4f7d3a)); }
  for (const i of [5, 33, 77, 106]) tree(s, i, 48, 0.6, 2.4, 0x5f8f3e, i);
  flag(s, 55, 13, 44, 24, (u, q) => ((u < 2) === (q > 3) ? 0xc8202f : u < 2 ? 0x24478f : 0xe0b23a)); // the Royal Standard
  people(s, 26, 30, 34.5, 50, 4, 0.6, 9);
};

const schonbrunn: Build = (s, c, roof) => {
  const T = 0xf7ecd0;
  const st = plaster(c, 5);
  const G = 0x4f6b4a; // green shutters
  s.box(0, 0, 0, 110, 52, 0.6, 0xc9bb98, (u, q) => sh(0xdccfae, 0.94 + rnd(u * 3, q, 2) * 0.1));
  const rows: Row[] = [{ b: 2.5, t: 9, w: 0.55, arch: 1, glass: G }, { b: 13, t: 21, w: 0.55, hood: 2 }, { b: 25, t: 29, w: 0.45 }, { b: 31, t: 34, w: 0.4 }];
  const o: Block = { rows, trim: T, belts: [11], pil: 12, pitch: 2.8, roof: clay(roof, 3), rh: 7 };
  block(s, 2, 6, 0.6, 106, 12, 36, st, o);
  for (const i of [2, 90]) block(s, i, 6, 0.6, 18, 18, 36, st, o);
  block(s, 41, 6, 0.6, 28, 19, 43, st, { ...o, rows: [rows[0], { b: 14, t: 26, w: 0.7, arch: 1 }, { b: 31, t: 36, w: 0.5 }], roof: undefined, bal: 4, top: 0xb9a584 });
  for (let k = 0; k < 8; k++) column(s, 43 + k * 3.45, 25.7, 13, 0.45, 17, T);
  s.box(42, 25, 29.5, 26, 1.4, 1.8, T, T); s.box(42, 25, 11, 26, 2.6, 1.6, T, T);
  // the double garden stair
  for (let k = 0; k < 9; k++) { s.box(42 - k * 1.1, 25.5, 0.6, 1.1, 2.6, 11 - k * 1.25, T, sh(T, 1.05)); s.box(67 + k * 1.1, 25.5, 0.6, 1.1, 2.6, 11 - k * 1.25, T, sh(T, 1.05)); }
  for (let k = 0; k < 4; k++) { const i = [4, 30, 57, 83][k]; parterre(s, i, 31, 0.6, 23, 17, k); for (const [x, y] of [[0, 0], [23, 0], [0, 17], [23, 17]] as const) topiary(s, i + x, 31 + y, 0.6, 6); }
  pool(s, 55, 40, 0.6, 1.4);
  for (let k = 0; k < 10; k++) { statue(s, 3 + k * 11.5, 29.4, 0.6, 0xf3efe4, 7); }
  for (const j of [2, 50]) for (let k = 0; k < 14; k++) hedge(s, 1 + k * 8, j === 2 ? 0 : 50.4, 0.6, 7, 1.4, j === 2 ? 12 : 3);
  people(s, 18, 28, 28, 54, 2.4, 0.6, 3); people(s, 8, 53.6, 30, 3, 19, 0.6, 5);
};

const winterPalace: Build = (s, c, roof) => {
  const T = 0xfafaf6;
  const st = plaster(c, 5);
  s.box(0, 0, 0, 110, 52, 0.6, 0x8f8a84, (u, q) => (mod(u, 11) < 0.35 || mod(q, 27) < 0.7 ? 0xb9a9a0 : paving(0x9f9a94, 1.4)(u, q, 1, 1)));
  const gold = 0xd9a93a;
  const rows: Row[] = [{ b: 3, t: 10, w: 0.55, arch: 1, hood: 1 }, { b: 16, t: 26, w: 0.58, hood: 2 }, { b: 30, t: 35, w: 0.5, arch: 1 }];
  const o: Block = { rows, trim: T, belts: [13], bal: 4.5, top: sh(roof, 0.86), pitch: 2.9 };
  block(s, 1, 4, 0.6, 108, 17, 39, st, o);
  const cols = (i: number, a: number, j: number) => { const n = Math.round(a / 2.9); for (let k = 0; k <= n; k++) { const x = i + (k * a) / n; column(s, x, j + 0.6, 3, 0.4, 10.6, T); column(s, x, j + 0.6, 15, 0.42, 21, T); s.mark(x, j + 1.1, 34.5, gold, 2, 2); } };
  for (const [i, a] of [[1, 18], [44, 22], [91, 18]] as const) { block(s, i, 4, 0.6, a, 19, 40, st, o); cols(i + 0.6, a - 1.2, 23); s.box(i, 23, 13.6, a, 1.3, 1.4, T, T); s.box(i, 23, 36, a, 1.3, 2, T, T); for (let k = 0; k <= 6; k++) statue(s, i + (k * a) / 6, 23.4, 42, 0x5a4a3c, 6); }
  cols(20, 23, 21); cols(67, 23, 21);
  gable(s, 48, 18, 41, 14, 5.4, 8, 'y', sheet(roof, 3), (u, q, W, H) => (Math.abs(u - W / 2) / (W / 2) + q / H > 0.84 ? T : rnd(u * 2, q, 5) > 0.55 ? gold : c), 0.4);
  // three iron gates of the central passage
  for (const x of [48.4, 55, 61.6]) s.wall(x - 1.7, 23.06, x + 1.7, 23.06, 0.6, 13, (u, q) => (Math.abs(u - 1.7) < 1.4 && q < 10 ? (mod(u, 0.5) < 0.25 || mod(q, 3) < 0.5 ? (q > 8 ? gold : 0x2a2f33) : 0x4a4038) : T), { cut: (u, q) => q > 9 + Math.sqrt(Math.max(0, 1.7 ** 2 - (u - 1.7) ** 2)) * 1.6 });
  // chimneys, the golden-capped church
  for (let k = 0; k < 14; k++) s.box(6 + k * 7.4, 9 + (k % 3) * 3, 40, 1.4, 1.2, 6, sh(c, 1.1), T);
  drum(s, 84, 9, 40, 3.2, 8, T, 10); cupola(s, 84, 9, 48, 3.5, 12, 0xe8b830, { bulb: 0.3 }); finial(s, 84, 9, 59, 7);
  // the Alexander Column with its angel
  s.box(51, 36, 0.6, 8, 8, 2, 0x9a8f8a, 0xa8a09a); s.box(53, 38, 2.6, 4, 4, 9, (u, q) => (q > 2 && q < 7 && u > 0.6 && u < 3.4 ? 0x6d5a48 : 0xa8857a), 0xb08a7e);
  s.lathe(55, 40, 11.6, [[1.8, 0], [1.5, 2], [1.2, 62], [2, 63.5], [2, 65], [1, 66], [0.8, 69]], (az, q) => (q > 62 ? 0x6d5a48 : sh(0xb0685c, 0.94 + rnd(az * 30, q / 4, 4) * 0.12)), { seg: 20 });
  statue(s, 55, 40, 80.6, 0x6d5a48, 8); s.line([56, 40, 82], [56, 40, 92], 0xd9a93a, 1); s.line([55.4, 40, 89.5], [56.6, 40, 89.5], 0xd9a93a, 1);
  for (let k = 0; k < 8; k++) lamp(s, 10 + k * 13, 31, 0.6);
  people(s, 34, 4, 27, 102, 23, 0.6, 8);
};

const parliament: Build = (s, c, roof) => {
  // the heaviest building in the world, stacked like a wedding cake over a colonnaded front
  const st = ashlar(c, 5, 3, 2, 0.04);
  const T = sh(c, 1.35);
  s.box(0, 0, 0, 110, 52, 0.8, 0xb9b2a2, paving(0xcfc8b8));
  s.terrain(0, 0, 110, 42, 1.5, (i, j) => Math.min(9, Math.max(0, (Math.min(i, 110 - i, 41 - j) - 0.5) * 2.2)), rock(0xa79c84, { grass: 0x79a850, flat: 0.2 }));
  const r1: Row[] = [{ b: 3, t: 10, w: 0.6, arch: 1 }, { b: 14, t: 21, w: 0.55 }, { b: 25, t: 30, w: 0.5 }];
  const o: Block = { rows: r1, trim: T, belts: [12], pil: 12, bal: 0, top: roof, pitch: 2.6 };
  block(s, 6, 4, 9, 98, 28, 35, st, o);
  block(s, 16, 5, 44, 78, 23, 20, st, { ...o, rows: [{ b: 3, t: 9, w: 0.55, arch: 1 }, { b: 12, t: 16, w: 0.45 }], belts: [] });
  block(s, 30, 6, 64, 50, 19, 19, st, { ...o, rows: [{ b: 3, t: 13, w: 0.65, arch: 1 }], belts: [], pil: 1 });
  block(s, 37, 8, 83, 36, 14, 8, st, { ...o, rows: [{ b: 2, t: 5, w: 0.5 }], belts: [], pil: undefined });
  for (const [i, a, h] of [[6, 14, 40], [90, 14, 40], [38, 34, 40]] as const) {
    block(s, i, 20, 9, a, 15, h, st, o);
    const n = Math.round(a / 2.8);
    for (let k = 0; k <= n; k++) column(s, i + 0.7 + (k * (a - 1.4)) / n, 35.8, 21.6, 0.55, 20, T);
    s.box(i, 35, 20, a, 1.7, 1.6, T, T); s.box(i, 35, 42, a, 1.7, 2.4, T, T);
  }
  // front steps, avenue of fountains and the flag
  for (let k = 0; k < 7; k++) s.box(42 - k * 0.6, 36 + k * 1.1, 0.8, 26 + k * 1.2, 1.2, 8 - k * 1.15, sh(c, 0.94), sh(c, 1.06));
  for (const i of [14, 80]) { s.flat(i, 44, 1.2, 18, 6, lawn(0x79ad50)); for (let k = 0; k < 4; k++) tree(s, i + 1 + k * 5, 47, 1, 1.9, 0x5f8f3e, i + k); }
  flag(s, 55, 14, 91, 24, (u) => (u < 1.33 ? 0x1f3f8a : u < 2.66 ? 0xf1c40f : 0xc8202f));
  people(s, 16, 36, 45, 40, 6, 0.8, 5);
};

const whiteHouse: Build = (s, c, roof) => {
  // the south front: bowed portico, Truman balcony, colonnaded wings, lawn, fountain
  const T = 0xffffff;
  const st = plaster(c, 5);
  s.box(0, 0, 0, 110, 52, 0.8, 0x5d8a40, lawn(0x79b04e));
  const low = windows(framed(st, T, 1, 1.6, 0.3), 3, [{ b: 2, t: 9, w: 0.8, arch: 1 }], T);
  for (const [i, a] of [[0, 34], [76, 34]] as const) { s.box(i, 11, 0.8, a, 6, 12, low, 0xe6e9ea); for (let k = 0; k < a / 3; k++) column(s, i + 1 + k * 3, 17.8, 0.8, 0.4, 10, T); s.box(i, 17, 10.8, a, 1.6, 2, T, 0xe6e9ea); balustrade(s, i, 11, 12.8, a, 6, T); }
  for (const i of [0, 96]) { block(s, i, 5, 0.8, 14, 14, 20, st, { rows: [{ b: 3, t: 8, w: 0.6 }, { b: 12, t: 17, w: 0.6, hood: 1 }], trim: T, bal: 0, top: roof }); }
  const rows: Row[] = [{ b: 2, t: 7.5, w: 0.6, arch: 1 }, { b: 12, t: 21, w: 0.62, hood: 2 }, { b: 26, t: 33, w: 0.6 }];
  block(s, 32, 4, 0.8, 46, 20, 38, st, { rows, trim: T, belts: [9.6], pil: 10.6, bal: 0, pitch: 4, top: roof });
  s.box(37, 8, 38.8, 36, 12, 7, windows(st, 3, [{ b: 1.6, t: 5, w: 0.5 }], T), roof); for (const i of [40, 47, 62, 69]) s.box(i, 12, 45, 1.8, 3, 7, T, 0xc9cdd0);
  // the bow
  s.lathe(55, 23.5, 0.8, [[6.6, 0], [6.6, 38]], (az, q) => { const a = Math.abs(mod(az * 14, 1) - 0.5); return (a < 0.24 && ((q > 2 && q < 7.5) || (q > 12 && q < 21) || (q > 26 && q < 33))) ? 0x3b4a5e : a < 0.33 && q > 9 ? T : q > 8.6 && q < 10 ? T : sh(c, 0.98); }, { seg: 32, from: -0.02, to: 0.52 });
  s.lathe(55, 23.5, 0.8, [[9.2, 0], [9.2, 9]], (az, q) => (opening(mod(az * 52, 3.7), q, 1.85, { b: 0, t: 7, w: 1.1, arch: 1, glass: 0x7a7f86 }, T) || sh(T, 0.96)), { seg: 32, from: -0.02, to: 0.52 });
  for (const z of [9.8, 24]) { s.lathe(55, 23.5, z, [[9.4, 0], [9.4, 1.2], [0, 1.3]], () => T, { seg: 32, from: -0.02, to: 0.52 }); s.lathe(55, 23.5, z + 1.2, [[9.2, 0], [9.2, 2.4]], () => 0xe6e9ea, { seg: 48, from: -0.02, to: 0.52, cut: (az, q) => q < 1.9 && mod(az * 80, 1) > 0.4 }); }
  for (let k = 0; k <= 7; k++) { const a = (k / 7) * Math.PI; column(s, 55 + Math.cos(a) * 8.6, 23.5 + Math.sin(a) * 8.6, 11, 0.62, 25, T); }
  s.lathe(55, 23.5, 36, [[9.4, 0], [9.4, 2.4], [9.8, 2.8], [0, 3]], (_a, q) => (q > 2.8 ? roof : sh(T, q < 0.5 ? 0.86 : 1)), { seg: 32, from: -0.02, to: 0.52 });
  s.lathe(55, 23.5, 39, [[9.3, 0], [9.3, 2.6]], () => T, { seg: 48, from: -0.02, to: 0.52, cut: (az, q) => q > 0.5 && q < 2 && mod(az * 80, 1) > 0.45 });
  flag(s, 55, 14, 46, 26, (u, q) => (u < 1.8 && q > 2.6 ? (mod(u * 2, 1) < 0.5 && mod(q, 1) < 0.5 ? 0xffffff : 0x24407a) : mod(q, 1) < 0.5 ? 0xc8202f : 0xffffff));
  // drive, fountain, old trees
  s.lathe(55, 40, 1, [[11.4, 0], [9.4, 0.05]], () => 0xd6cfc0, { seg: 40 });
  s.lathe(55, 40, 1.05, [[7.6, 0], [6.4, 0.05]], (az, _q, r) => (rnd(az * 90, r * 3, 3) > 0.4 ? 0xd83a44 : 0xf1f1ec), { seg: 40 });
  pool(s, 55, 40, 0.9, 5.4, 0xe9e6dc);
  for (const [i, j, r] of [[8, 26, 3], [20, 31, 3.3], [6, 40, 3.4], [22, 44, 2.8], [90, 30, 3.3], [102, 27, 3], [104, 42, 3.4], [86, 45, 2.8], [32, 30, 2], [78, 30, 2]] as const) tree(s, i, j, 0.8, r, i % 4 ? 0x4f7d3a : 0x5f8f3e, i);
  for (const i of [34, 66]) hedge(s, i, 26, 0.8, 10, 1.4, 4);
  people(s, 7, 66, 34, 14, 10, 1, 4);
};

const beylerbeyi: Build = (s, c, roof) => {
  const T = 0xffffff;
  const st = ashlar(c, 5, 3, 2, 0.04);
  s.box(0, 0, 0, 110, 52, 0.8, 0x5d8a40, lawn(0x79a850));
  s.box(12, 2, 0.8, 86, 30, 4, 0xd8d2c4, paving(0xe0dacb));
  const rows: Row[] = [{ b: 3, t: 11, w: 0.62, arch: 1 }, { b: 18, t: 28, w: 0.66, arch: 1, hood: 1 }];
  const o: Block = { rows, trim: T, belts: [15], pil: 2, bal: 6, top: roof, pitch: 3.2 };
  block(s, 18, 5, 4.8, 74, 20, 33, st, o);
  hip(s, 21, 7, 38, 68, 16, 9, sheet(roof, 3), 7, 0);
  for (const [i, a] of [[18, 14], [47, 16], [78, 14]] as const) { block(s, i, 5, 4.8, a, 22, 35, st, o); for (const x of [0.6, a / 3, (2 * a) / 3, a - 0.6]) { column(s, i + x, 27.8, 5, 0.45, 13, T); column(s, i + x, 27.8, 20, 0.45, 14, T); } s.box(i, 27, 18, a, 1.5, 1.6, T, T); s.box(i, 27, 34, a, 1.5, 2, T, T); }
  for (let k = 0; k < 6; k++) s.box(49 - k * 0.7, 28.6 + k * 1.1, 0.8, 12 + k * 1.4, 1.2, 4 - k * 0.66, T, T);
  // the two sea kiosks with tent roofs, quay wall, pool and terraces of magnolias
  for (const i of [8, 102]) { s.lathe(i, 44, 0.8, [[4.4, 0], [4.4, 13]], (az, q) => (opening(mod(az * 27.6, 3.45), q, 1.72, { b: 2.5, t: 10, w: 0.9, arch: 1 }, T) || sh(c, 0.98)), { seg: 8 }); s.lathe(i, 44, 13.8, [[5.6, 0], [2.6, 5], [0.9, 12], [0.1, 18]], (az) => (mod(az * 16, 1) < 0.5 ? 0xf0efe8 : sh(roof, 1.2)), { seg: 16 }); finial(s, i, 44, 31, 4); }
  s.wall(0, 51, 110, 51, 0.8, 8, (u, q) => (q > 6 || mod(u, 9) < 1.4 ? T : 0x3d4a46), { cut: (u, q) => mod(u, 9) > 1.4 && mod(u, 0.75) > 0.25 && q > 1.2 && q < 6 && (u < 95) });
  pool(s, 55, 41.5, 0.8, 5.6);
  s.lathe(55, 41.5, 2, [[1, 0], [0.5, 3], [2, 4.6]], () => T, { seg: 12 });
  for (const i of [22, 70]) parterre(s, i, 37, 0.9, 18, 10, i);
  for (const [i, j, r] of [[5, 8, 2.6], [6, 22, 2.8], [104, 9, 2.8], [103, 24, 2.6], [18, 40, 2], [92, 40, 2], [44, 47, 1.7], [66, 47, 1.7]] as const) tree(s, i, j, 0.8, r, i % 2 ? 0x4f7d3a : 0x5f8f3e, i);
  for (const i of [13, 97]) cypress(s, i, 34, 0.8, 1.3, 26);
  flag(s, 55, 14, 46, 20, turk);
  people(s, 12, 30, 34, 50, 3, 0.8, 5);
};

const monteCarlo: Build = (s, c, roof) => {
  const T = 0xfbf1d6;
  const st = plaster(c, 5);
  const cu = sheet(0x6f9a86, 3, 0.9);
  const G = 0xd9a93a;
  s.box(0, 0, 0, 110, 52, 0.8, 0xb9a48c, paving(0xd9cdb6));
  const rows: Row[] = [{ b: 2, t: 12, w: 0.8, arch: 1 }, { b: 18, t: 28, w: 0.7, arch: 1, hood: 1 }];
  const o: Block = { rows, trim: T, belts: [14.5], pil: 2, bal: 7, top: roof, pitch: 3.6 };
  block(s, 4, 6, 0.8, 102, 18, 33, st, o);
  hip(s, 7, 8, 34, 34, 14, 11, slate(roof, 3), 4, 0); hip(s, 69, 8, 34, 34, 14, 11, slate(roof, 4), 4, 0);
  // the entrance: clock between two domed turrets, a glass and iron canopy
  block(s, 40, 6, 0.8, 30, 21, 40, st, { ...o, rows: [{ b: 2, t: 13, w: 1.3, arch: 1, glass: 0x6a4a30 }, { b: 19, t: 33, w: 1, arch: 1 }], pitch: 6 });
  hip(s, 44, 8, 41, 22, 16, 14, cu, 6, 0);
  s.box(50.6, 25, 41, 8.8, 2.4, 11, (u, q, W) => { const d = Math.hypot(u - W / 2, (q - 5.6) / ZP); return d < 1.6 ? (d > 1.25 ? G : d < 0.25 || (Math.abs(u - W / 2) < 0.2 && q > 5) ? 0x222222 : 0xfdfaf0) : rnd(u * 2, q, 4) > 0.75 ? G : T; }, T);
  statue(s, 52, 27, 52, 0x7a9a86, 6); statue(s, 58, 27, 52, 0x7a9a86, 6);
  for (const i of [42.6, 67.4]) {
    keep(s, i - 2.8, 21.6, 0.8, 5.6, 5.6, 54, windows(framed(st, T, 2, 2, 0.4), 5, [{ b: 20, t: 31, w: 0.8, arch: 1 }, { b: 42, t: 51, w: 1, arch: 1, glass: 0x4a4038 }], T), { roof: 0.1 });
    s.lathe(i, 24.4, 54.8, [[3.8, 0], [3.8, 1.6], [3, 2]], () => T, { seg: 8 }); cupola(s, i, 24.4, 56.4, 3, 9, 0x6f9a86, { ribs: 8, rib: G });
    s.lathe(i, 24.4, 65, [[0.9, 0], [0.8, 4], [1.1, 4.4], [0.1, 9]], () => G, { seg: 8 }); finial(s, i, 24.4, 73, 5);
  }
  s.box(46, 27, 14, 18, 6, 1.2, G, (u, q) => (mod(u, 1.6) < 0.25 || mod(q, 4) < 0.5 ? 0x3d5a50 : 0xb9d6d9)); for (const i of [47, 63]) s.line([i, 32.6, 0.8], [i, 32.6, 14], 0x3d5a50, 2);
  s.flat(52, 27, 1, 6, 7, 0xb3202a);
  // the square: gardens, mirror fountain, palms and expensive cars
  s.lathe(55, 43, 0.9, [[7.6, 0], [6, 0.05]], (az, _q, r) => (rnd(az * 80, r * 3, 3) > 0.45 ? 0xe05a7a : 0x5f9440), { seg: 32 }); pool(s, 55, 43, 0.8, 5.8);
  for (const i of [6, 78]) { s.flat(i, 36, 1, 26, 13, lawn(0x79ad50)); parterre(s, i + 6, 38, 1.1, 14, 9, i); }
  const palm = (i: number, j: number, h: number) => { s.line([i, j, 1], [i + 0.5, j, h], 0x8a6d4c, 2); for (let k = 0; k < 11; k++) { const a = k * 0.571; const [x, y] = [i + 0.5 + Math.cos(a) * 1.6, j + Math.sin(a) * 1.6]; s.line([i + 0.5, j, h], [x, y, h + 1.6], 0x4f8a3c, 2); s.line([x, y, h + 1.6], [i + 0.5 + Math.cos(a) * 3, j + Math.sin(a) * 3, h - 2], 0x3f7a34, 2); } };
  for (const [i, j, h] of [[8, 38, 22], [30, 40, 24], [80, 38, 23], [102, 41, 25], [18, 49, 20], [92, 49, 20]] as const) palm(i, j, h);
  [0xc8202f, 0x1c1f22, 0xf1c40f, 0xf5f6fa, 0x1f4f9a].forEach((col, k) => { const i = 36 + k * 8.4; s.box(i, 34.4, 1.2, 5, 2.1, 1.8, col); s.box(i + 1.4, 34.6, 3, 2.2, 1.7, 1.4, 0x27313c, col); s.mark(i + 1, 36.6, 0.9, 0x1c1c1c, 3, 2); s.mark(i + 4, 36.6, 0.9, 0x1c1c1c, 3, 2); });
  people(s, 14, 40, 37, 30, 13, 0.8, 5);
};

const plazaEspana: Build = (s, c, roof) => {
  // a half ellipse of brick arcades between two Baroque towers, the canal and its tiled bridges in front
  const T = 0xf0dcb4;
  const br = brick(c, 5);
  s.box(0, 0, 0, 110, 52, 0.8, 0xc9a884, paving(0xe0c8a4));
  const at = (t: number, k: number): [number, number] => [55 - Math.cos(t * Math.PI) * 47 * k, 47 - Math.sin(t * Math.PI) * 42 * k];
  const N = 26;
  const wall: Tex = (u, q, W, H) => {
    if (q > H - 1.6) return T;
    const a = opening(u, q, W / 2, { b: 0, t: 14, w: W * 0.33, arch: 1, glass: 0x5a3a28 }, T);
    if (q < 15) return a || (W / 2 - Math.abs(u - W / 2) < 0.5 ? T : br(u, q, W, H));
    if (q < 16.4) return T;
    return opening(u, q, W / 2, { b: 18.5, t: 26, w: 0.7, arch: 1, hood: 1 }, T) || (W / 2 - Math.abs(u - W / 2) < 0.35 ? sh(c, 1.25) : br(u, q, W, H));
  };
  const rf = clay(roof, 3);
  for (let k = 0; k < N; k++) {
    const [t0, t1] = [k / N, (k + 1) / N];
    const [a, b, d, e] = [at(t0, 1), at(t1, 1), at(t1, 0.84), at(t0, 0.84)];
    s.prism([a, b, d, e], 0.8, 30.8, wall, 0xb98a5a);
    const m0 = at(t0, 0.92); const m1 = at(t1, 0.92);
    s.face([[e[0], e[1], 30.8], [d[0], d[1], 30.8], [m1[0], m1[1], 36], [m0[0], m0[1], 36]], rf);
    s.face([[a[0], a[1], 30.8], [b[0], b[1], 30.8], [m1[0], m1[1], 36], [m0[0], m0[1], 36]], rf);
    statue(s, e[0], e[1], 31, T, 5);
  }
  // the central gate
  block(s, 47, 3, 0.8, 16, 13, 46, br, { rows: [{ b: 2, t: 15, w: 1.2, arch: 1, glass: 0x5a3a28 }, { b: 20, t: 32, w: 0.9, arch: 1, hood: 2 }, { b: 37, t: 41, w: 0.5 }], trim: T, belts: [17], pil: 18, pitch: 4.8, bal: 4, top: roof });
  for (let k = 0; k < 4; k++) column(s, 48.6 + k * 4.2, 16.8, 18, 0.5, 16, T); s.box(47, 16, 16.6, 16, 1.6, 1.4, T, T); s.box(47, 16, 34, 16, 1.6, 2, T, T);
  // the two towers
  for (const i of [8, 102]) {
    keep(s, i - 5, 42, 0.8, 10, 9, 62, windows(framed(br, T, 3, 2, 0.6), 4.6, [{ b: 3, t: 15, w: 1, arch: 1, glass: 0x5a3a28 }, { b: 22, t: 31, w: 0.7, arch: 1, hood: 1 }, { b: 38, t: 46, w: 0.6, hood: 2 }, { b: 52, t: 57, w: 0.5 }], T), { roof: 0.1 });
    balustrade(s, i - 5, 42, 63, 10, 9, T, 5);
    s.lathe(i, 46.5, 63, [[3.8, 0], [3.8, 17], [4.3, 17.6], [3.2, 18.4]], (az, q) => (mod(az * 8, 1) > 0.3 && mod(az * 8, 1) < 0.72 && q > 2 && q < 14 ? 0x4a3426 : q > 15 ? T : mod(az * 8, 1) < 0.1 ? T : c), { seg: 8 });
    s.lathe(i, 46.5, 81, [[3, 0], [3, 9], [3.4, 9.6]], (az, q) => (mod(az * 8, 1) > 0.32 && q > 1.4 && q < 7.4 ? 0x4a3426 : T), { seg: 8 });
    cupola(s, i, 46.5, 90.6, 3.1, 9, 0x4f7f9a, { ribs: 8, rib: T }); s.lathe(i, 46.5, 99, [[0.9, 0], [0.8, 4], [0.1, 9]], () => T, { seg: 8 }); finial(s, i, 46.5, 107, 5);
  }
  // moat following the arc, four bridges, the Vicente Traver fountain
  for (let k = 1; k < 25; k++) { const [t0, t1] = [k / 26, (k + 1) / 26]; const q = [at(t0, 0.72), at(t1, 0.72), at(t1, 0.6), at(t0, 0.6)]; s.face(q.map(([i, j]) => [i, j, 1] as [number, number, number]), ripples(0x4f8f9a)); for (const r of [0.6, 0.72]) { const [a, b] = [at(t0, r), at(t1, r)]; s.wall(a[0], a[1], b[0], b[1], 0.8, 3.4, (u) => (mod(u, 0.75) < 0.4 ? 0xf0ede0 : 0x3f78a8), { cut: (u, z) => z > 0.8 && z < 2 && mod(u, 0.75) > 0.5 }); } }
  for (const t of [0.2, 0.4, 0.6, 0.8]) for (let k = 0; k < 7; k++) { const [a, b] = [0.58 + (k / 7) * 0.16, 0.58 + ((k + 1) / 7) * 0.16]; const z = 1 + Math.sin(((k + 0.5) / 7) * Math.PI) * 4.4; s.prism([at(t - 0.012, a), at(t + 0.012, a), at(t + 0.012, b), at(t - 0.012, b)], 0.8, z, 0xe6d3ae, 0xd9a07a); for (const g of [-0.013, 0.013]) { const [x, y] = [at(t + g, a), at(t + g, b)]; s.wall(x[0], x[1], y[0], y[1], z, z + 2.6, (u) => (mod(u, 0.6) < 0.35 ? 0xf0ede0 : 0x3f78a8)); } }
  pool(s, 55, 38, 0.8, 4.6); s.lathe(55, 38, 2, [[0.9, 0], [0.5, 3], [2, 4.4]], () => T, { seg: 12 });
  people(s, 30, 26, 32, 58, 18, 0.8, 5);
};

const flinders: Build = (s, c, roof) => {
  // Edwardian Baroque station: corner dome over the clocks, long yellow front, tram on the street
  const T = 0xf3e6c0;
  const st = plaster(c, 5);
  const R = brick(0xa4553a, 4);
  s.box(0, 0, 0, 110, 52, 0.8, 0x8f8a84, (u, q) => (q < 84 ? paving(0xb9b0a4)(u, q, 1, 1) : q < 87 ? 0xc9c4ba : mod(q - 87, 17) < 0.5 ? 0xb9bcc0 : sh(0x5a5d62, 0.95 + rnd(u * 2, q, 3) * 0.1)));
  // platforms and train sheds behind
  for (const j of [0, 4.6]) { s.box(4, j, 0.8, 72, 3.6, 5, 0x8a8f94, 0xa9adb0); gable(s, 4, j, 16, 72, 3.6, 3, 'x', sheet(0x8f9ba4, 4), 0x9aa4aa, 0.4); }
  const rows: Row[] = [{ b: 2, t: 11, w: 0.9, arch: 1 }, { b: 17, t: 24, w: 0.7, arch: 1 }, { b: 27, t: 32, w: 0.55 }, { b: 35, t: 39, w: 0.5 }];
  const front = windows(band(framed(st, T, 2, 2, 0), 13, 15, T), 3.6, rows, T, { pilaster: 15 });
  s.box(4, 12, 0.8, 78, 14, 42, (u, q, W, H) => (q < 13 && q > 11.5 ? sh(T, 0.9) : q < 11.5 && !opening(mod(u - 0.4, 3.45), q, 1.72, rows[0], T) ? R(u, q, W, H) : front(u, q, W, H)), 0x9a8f80);
  hip(s, 4, 12, 42.8, 78, 14, 7, slate(0x8a4a3a, 3), 6, 0.3);
  for (let k = 0; k < 5; k++) { const i = 8 + k * 16; s.box(i, 24, 42, 6, 3, 9, windows(st, 6, [{ b: 2, t: 7, w: 1.2, arch: 1 }], T), T); gable(s, i, 20, 51, 6, 7, 5, 'y', slate(0x8a4a3a, 4), T, 0.3); }
  // the clock tower half way down the street
  keep(s, 5, 14, 0.8, 9, 9, 66, (u, q, W, H) => { const d = Math.hypot(u - W / 2, (q - 57) / ZP); return d < 2 ? (d > 1.6 ? T : (Math.abs(u - W / 2) < 0.2 && q > 57) || (Math.abs(q - 57) < 0.5 && u > W / 2) ? 0x222222 : 0xfdfaf0) : windows(framed(st, T, 2, 2, 0.6), 4, [{ b: 20, t: 28, w: 0.6, arch: 1 }, { b: 36, t: 46, w: 0.6, arch: 1 }], T)(u, q, W, H); }, { roof: 0.1 });
  s.lathe(9.5, 18.5, 67, [[4, 0], [4, 7], [4.6, 7.6]], (az, q) => (mod(az * 8, 1) > 0.32 && q > 1 && q < 6 ? 0x4a3a2c : T), { seg: 8 }); cupola(s, 9.5, 18.5, 74.6, 4, 11, roof, { ribs: 8 }); finial(s, 9.5, 18.5, 85, 6);
  // the corner pavilion: giant arch, row of clocks, copper dome
  s.box(82, 9, 0.8, 24, 21, 44, [
    (u, q, W, H) => opening(u, q, W / 2, { b: 14, t: 41, w: 6, arch: 1, glass: 0x6a8494 }, T) || (q < 14 ? opening(mod(u, 4), q, 2, { b: 0, t: 11, w: 1.4, glass: 0x3a2f28 }, T) || R(u, q, W, H) : framed(st, T, 2, 2.4, 1)(u, q, W, H)),
    (u, q, W, H) => opening(u, q, W / 2, { b: 14, t: 40, w: 5.6, arch: 1, glass: 0x6a8494 }, T) || (q < 14 ? opening(mod(u, 4.2), q, 2.1, { b: 0, t: 11, w: 1.4, glass: 0x3a2f28 }, T) || R(u, q, W, H) : framed(st, T, 2, 2.4, 1)(u, q, W, H)),
  ], 0x9a8f80);
  for (let k = 0; k < 7; k++) { for (const [i, j] of [[87 + k * 2.4, 30.2]] as const) { s.mark(i, j, 14.4, 0x222222, 7, 7); s.mark(i, j, 14.9, 0xfdfaf0, 5, 5); s.mark(i, j, 16, 0x222222, 1, 2); } }
  for (const [i, j] of [[82, 9], [106, 9], [82, 30], [106, 30]] as const) { turret(s, i, j, 0.8, 2.6, 50, windows(framed(st, T, 2, 2, 0), 2.8, [{ b: 20, t: 28, w: 0.45, arch: 1 }, { b: 34, t: 42, w: 0.45, arch: 1 }], T), { gallery: 2 }); cupola(s, i, j, 53, 2.7, 9, roof, { ribs: 8 }); finial(s, i, j, 61, 4); }
  drum(s, 94, 19.5, 44.8, 9, 13, T, 16); cupola(s, 94, 19.5, 57.8, 9.2, 26, roof, { ribs: 20 });
  s.lathe(94, 19.5, 82, [[2.4, 0], [2.2, 6], [2.8, 6.6], [0.4, 13]], (az, q) => (q > 1 && q < 5.4 && mod(az * 8, 1) > 0.4 ? 0x3a4a40 : q > 6.4 ? roof : T), { seg: 8 }); finial(s, 94, 19.5, 94, 6);
  // green and cream W-class tram, traffic, crowds on the steps
  s.box(30, 38, 2, 22, 3.6, 10, (u, q) => (q < 4 ? 0x2f6b4a : q < 8.4 ? (mod(u, 1.8) < 0.4 ? 0xefe2b8 : 0x3a4a58) : 0xefe2b8), 0xc9bf9a); s.line([41, 39.6, 12], [44, 39.6, 20], 0x33383c, 1); s.line([0, 39.6, 20.4], [110, 39.6, 20.4], 0x55595e, 1, 0.6);
  for (const [i, j, col] of [[62, 45.6, 0xf1c40f], [84, 45.6, 0xc8202f], [12, 45.6, 0xf5f6fa], [74, 38.6, 0x2d3436]] as const) { s.box(i, j, 1.2, 5.4, 2.4, 2.2, col); s.box(i + 1.2, j + 0.2, 3.4, 3, 2, 1.8, 0x2c3a4a, col); }
  for (let k = 0; k < 4; k++) s.box(84 - k * 0.5, 30 + k * 0.9, 0.8, 20 + k, 1, 4 - k, 0xc9c0b0, 0xd9d2c4);
  people(s, 26, 60, 31, 46, 4.4, 1, 5); people(s, 14, 6, 28, 70, 6, 0.8, 9);
};

// ---------------------------------------------------------------- uffizi, krakow

const uffizi: Build = (s, c, roof) => {
  const T = 0x9a9486; // pietra serena, the grey stone of every frame
  const st = plaster(sh(c, 1.14), 5);
  const rf = clay(roof, 3);
  s.box(0, 0, 0, 110, 52, 0.6, 0x9a9284, paving(0xb0a898));
  const face: Tex = (u, q, W, H) => {
    if (q < 13) { const v = mod(u, 3.4); return v < 0.5 ? sh(T, 1.12) : q > 11.6 ? T : v > 1.4 && v < 2.6 && q < 9 ? 0x3a342c : 0x5d574c; }
    if (q < 15) return q < 13.6 ? sh(T, 0.8) : sh(T, 1.1);
    return windows(st, 3.4, [{ b: 17, t: 20, w: 0.5 }, { b: 23.5, t: 31, w: 0.6, hood: 2 }, { b: 36, t: 42, w: 1.1, glass: 0x55687c }], T, { margin: 0 })(u, q, W, H);
  };
  for (const j of [2, 35]) { s.box(2, j, 0.6, 96, 14, 45, [face, framed(st, T, 2, 2, 0.5)], 0xa9a08e); hip(s, 2, j, 45.6, 96, 14, 7, rf, 7, 0.8); s.wall(2, j + 14.03, 98, j + 14.03, 34, 35.2, T); }
  // columns of the loggia under the near side of the far wing, with statues of great Tuscans
  for (let k = 0; k <= 28; k++) { const i = 2.5 + k * 3.38; column(s, i, 16.8, 0.6, 0.42, 12, 0xb3ac9c); if (k % 3 === 1) { s.box(i + 1, 17.4, 0.6, 1.2, 1, 4, 0xb3ac9c); statue(s, i + 1.6, 18, 4.6, 0xf0ece2, 6); } }
  s.box(2, 16, 12.6, 96, 1.6, 2, sh(T, 1.12), sh(T, 1.12));
  // the river end: a tall open arch joining the wings
  s.wall(98, 16, 98, 35, 0.6, 46, (u, q, W, H) => (q > H - 2 ? T : q < 27 && Math.abs(Math.abs(u - W / 2)) > 5.6 && Math.abs(u - W / 2) < 9 ? opening(Math.abs(u - W / 2), q, 7.2, { b: 0, t: 13, w: 1, arch: 1, glass: 0x4a4438 }, T) || st(u, q, W, H) : q > 28 ? windows(st, 3.2, [{ b: 31, t: 41, w: 0.9, arch: 1 }], T)(u, q, W, H) : T), { cut: (u, q, W) => Math.abs(u - W / 2) < 4.6 && q < 16 + Math.sqrt(Math.max(0, 4.6 ** 2 - (u - W / 2) ** 2)) * ZP });
  s.wall(94, 16, 94, 35, 28, 46, sh(c, 0.7)); s.flat(94, 16, 46.6, 4, 19, sh(c, 0.98)); hip(s, 94, 16, 46.6, 4, 19, 4, rf, 2, 0.4);
  // Palazzo Vecchio's tower at the square end
  const vv = ashlar(0xb99a6a, 6, 3, 1.8, 0.16);
  keep(s, 0, 17, 0.6, 9, 17, 50, windows(vv, 4, [{ b: 18, t: 27, w: 0.8, arch: 1 }, { b: 36, t: 44, w: 0.8, arch: 1 }], 0xd6bf94), { machicol: true });
  keep(s, 2, 22, 50, 6, 6, 40, (u, q, W, H) => { const d = Math.hypot(u - W / 2, (q - 16) / ZP); return d < 1.5 ? (d > 1.2 ? 0xd6bf94 : 0xf4efe2) : vv(u, q, W, H); }, { machicol: true });
  for (const [x, y] of [[2.6, 22.6], [7.4, 22.6], [2.6, 27.4], [7.4, 27.4]] as const) column(s, x, y, 92, 0.6, 12, 0xb99a6a);
  keep(s, 2, 22, 104, 6, 6, 5, vv, {}); s.lathe(5, 25, 109, [[2.8, 0], [0.1, 13]], () => 0x6f7f74, { seg: 4 }); finial(s, 5, 25, 121, 6);
  s.box(100, 1, 0, 10, 50, 0.9, 0x9a9284, ripples(0x6f9a86)); // the Arno
  people(s, 40, 11, 19, 80, 14, 0.6, 5);
};

const krakow: Build = (s, c, roof) => {
  // the Cloth Hall across the square, St Mary's unequal towers behind, the Town Hall tower
  const T = 0xf7eed6;
  const st = plaster(c, 5);
  const rf = clay(roof, 3);
  const br = brick(0xa8553c, 4);
  s.box(0, 0, 0, 110, 52, 0.6, 0x9a9284, paving(0xbdb4a4));
  // St Mary's Basilica
  s.box(80, 6, 0.6, 28, 11, 40, windows(br, 4, [{ b: 8, t: 33, w: 0.8, arch: 2 }], 0xd9c4a0), rf); gable(s, 80, 6, 40.6, 28, 11, 18, 'x', slate(0x6f5a50, 3), br);
  keep(s, 76, 2, 0.6, 9, 8, 74, windows(br, 4, [{ b: 14, t: 26, w: 0.6, arch: 2 }, { b: 34, t: 46, w: 0.6, arch: 2 }, { b: 54, t: 68, w: 0.7, arch: 2 }], 0xd9c4a0), { roof: 0.1 });
  s.lathe(80.5, 6, 74.6, [[4.4, 0], [3.8, 8], [1.6, 16], [0.2, 52]], (az, q, r) => slate(0x4f6a60, 4)(az * 6.28 * Math.max(0.5, r), q, 9, 9), { seg: 8 });
  for (let k = 0; k < 8; k++) { const a = k * 0.785; s.lathe(80.5 + Math.cos(a) * 4, 6 + Math.sin(a) * 4, 76, [[0.8, 0], [0.8, 6], [0.1, 20]], (_a, q) => (q < 6 ? 0xa8553c : 0x4f6a60), { seg: 6 }); }
  s.lathe(80.5, 6, 99, [[1.9, 0], [2.2, 1], [1.9, 2]], () => 0xf1c84a, { seg: 16 }); finial(s, 80.5, 6, 126, 6); // the gilded crown
  keep(s, 76, 13, 0.6, 9, 8, 60, windows(br, 4, [{ b: 14, t: 26, w: 0.6, arch: 2 }, { b: 38, t: 52, w: 0.7, arch: 2 }], 0xd9c4a0), { roof: 0.1 });
  s.lathe(80.5, 17, 60.6, [[4.6, 0], [4.2, 6], [2, 11], [1.8, 16], [2.4, 17], [0.2, 27]], () => 0x5f8a78, { seg: 12 }); finial(s, 80.5, 17, 87, 5);
  // tenement row
  for (let k = 0; k < 6; k++) { const h = 28 + rnd(k, 3) * 9; s.box(2 + k * 11.6, 1, 0.6, 11.4, 9, h, windows(framed(plaster([0xe8c69a, 0xd9d6bc, 0xeab99a, 0xf0dfae, 0xc9d3cf, 0xe6cfa0][k], k), T, 2, 2, 0.4), 2.8, [{ b: 3, t: 9, w: 0.6, arch: 1 }, { b: 13, t: 19, w: 0.5, hood: 1 }, { b: 23, t: 28, w: 0.5, hood: 1 }], T)); gable(s, 2 + k * 11.6, 1, 0.6 + h, 11.4, 9, 8, 'x', rf, 0xcfc3a8, 0.2); }
  // the Sukiennice: Gothic arcade, great hall above, the Polish parapet with its masks
  const [i0, j0, a, b] = [6, 24, 66, 14];
  s.box(i0, j0 - 4, 0.6, a, b + 8, 13, (u, q, W, H) => (q > H - 1.6 ? T : opening(mod(u, 3.3), q, 1.65, { b: 0, t: 10.5, w: 1.15, arch: 2, glass: 0x4a4034 }, T) || st(u, q, W, H)), 0xc9b48c);
  balustrade(s, i0, j0 - 4, 13.6, a, b + 8, T);
  const hallT = windows(st, 3.3, [{ b: 13.5, t: 19, w: 0.55, arch: 2 }], T, { pilaster: 13 });
  s.box(i0, j0, 0.6, a, b, 23, hallT, rf); gable(s, i0 + 1, j0 + 1, 23, a - 2, b - 2, 8, 'x', rf, st);
  const para: Tex = (u, q, W, H) => { const v = mod(u, 3.3) - 1.65; return q < 1 || Math.abs(q - 7) < 0.5 ? T : q < 7 ? (Math.abs(v) < 1 && q > 2 && q < 6 ? 0xa89878 : sh(c, 1.02)) : sh(T, 0.96); };
  const crest = { cut: (u: number, q: number) => q > 7.4 && q > 7 + 4.4 * Math.max(0, 1 - Math.abs(mod(u, 3.3) - 1.65) * 0.9) };
  s.wall(i0, j0 + b, i0 + a, j0 + b, 23.6, 35.6, para, crest); s.wall(i0 + a, j0, i0 + a, j0 + b, 23.6, 35.6, para, crest); s.wall(i0, j0, i0 + a, j0, 23.6, 35.6, sh(c, 0.8), crest);
  for (const y of [j0 + b, j0 - 0.4]) for (let k = 0; k <= 20; k++) statue(s, i0 + k * 3.3, y, 31, 0xe6dcc0, 5);
  block(s, 33, j0 - 6, 0.6, 12, b + 13, 28, st, { rows: [{ b: 1, t: 13, w: 1.3, arch: 1, glass: 0x4a4034 }, { b: 17, t: 24, w: 0.7, arch: 1 }], trim: T, pitch: 4, belts: [14.6] });
  gable(s, 33, j0 - 6, 28.6, 12, b + 13, 9, 'y', rf, (u, q, W, H) => (Math.abs(u - W / 2) / (W / 2) + q / H > 0.8 ? T : st(u, q, W, H)), 0.3);
  // town hall tower
  keep(s, 86, 32, 0.6, 9, 9, 62, windows((u, q, W, H) => { const d = Math.hypot(u - W / 2, (q - 54) / ZP); return d < 1.7 ? (d > 1.4 ? 0xe0b23a : d < 0.3 ? 0xe0b23a : 0x24384a) : (q < 20 ? ashlar(0xc9bfa8, 4) : br)(u, q, W, H); }, 4.4, [{ b: 8, t: 14, w: 0.5 }, { b: 24, t: 33, w: 0.6, arch: 2 }, { b: 38, t: 47, w: 0.6, arch: 2 }], 0xd9c4a0), { roof: 0.1 });
  s.lathe(90.5, 36.5, 62.6, [[5.2, 0], [4.4, 6], [2, 10], [2, 16], [2.6, 17], [0.2, 30]], () => 0x5f8a78, { seg: 8 }); finial(s, 90.5, 36.5, 92, 6);
  // flower sellers, a horse carriage, pigeons
  for (let k = 0; k < 6; k++) { const i = 12 + k * 5; s.lathe(i, 47.5, 0.6, [[0.2, 0], [0.2, 7], [2, 7.2], [0.1, 9.6]], (az) => (mod(az * 8, 1) < 0.5 ? 0xf5f1e6 : [0xc0392b, 0x2f7a5a][k % 2]), { seg: 8 }); s.box(i - 1.4, 47.8, 0.6, 2.8, 1.2, 2.6, 0x7a5a3c, (u, q) => [0xe05a7a, 0xf1c40f, 0xf5f6fa, 0x8e5ab0][F(rnd(u * 2, q, k) * 3.99)]); }
  s.box(60, 46, 3, 5, 2.6, 4, 0xf5f1e6); s.box(66, 46.6, 3, 3.4, 1.2, 4, 0xe9e4d8); s.line([69.2, 47, 6], [70.2, 47, 10], 0xe9e4d8, 3); for (const x of [60.6, 64.4]) s.mark(x, 48.8, 0.6, 0x3a2a20, 5, 5);
  for (let k = 0; k < 30; k++) s.mark(74 + rnd(k, 1) * 32, 45 + rnd(k, 2) * 5, 0.8, 0x8f959c, 1, 1);
  people(s, 36, 6, 40, 100, 11, 0.6, 5);
};

// ---------------------------------------------------------------- ottoman

const topkapi: Build = (s, c, roof) => {
  const T = 0xffffff;
  const st = plaster(c, 5);
  const lead = sheet(mix(roof, 0x9aa8b4, 0.5), 3, 1);
  const L = 0x98a5b1;
  const stone = ashlar(0xcdbfa2, 6, 2.8, 1.7);
  s.box(0, 0, 0, 110, 52, 0.8, 0x8a9a5a, lawn(0x79a850));
  s.face([[42, 52, 1.1], [58, 52, 1.1], [64, 18, 1.1], [54, 18, 1.1]], paving(0xcfc3a8)); s.flat(6, 24, 1, 92, 4, paving(0xcfc3a8));
  // the palace kitchens: a rank of domes and tall chimneys
  s.box(2, 2, 0.8, 50, 9, 15, windows(stone, 3.4, [{ b: 4, t: 9, w: 0.5, arch: 1 }], 0xe0d6be), lead);
  for (let k = 0; k < 10; k++) { const i = 4.5 + k * 5; cupola(s, i, 4.2, 15.8, 2, 6, L); s.lathe(i, 8.2, 15.8, [[1.8, 0], [1.2, 9], [0.8, 16], [1.1, 17], [0.2, 20]], (_a, q) => (q > 16.4 ? L : sh(0xd8ccb2, 1)), { seg: 12 }); }
  // the Divan with the Tower of Justice
  const eave = (i: number, j: number, z: number, a: number, b: number, h: number, over: number) => { s.wall(i - over, j + b + over, i + a + over, j + b + over, z - 0.9, z, 0xb58a4a); s.wall(i + a + over, j - over, i + a + over, j + b + over, z - 0.9, z, 0xb58a4a); hip(s, i, j, z, a, b, h, lead, Math.min(a, b) / 2 - 0.2, over); };
  const arcade = (i: number, j: number, z: number, a: number, d: number, h: number) => { const n = Math.round(a / 3.2); for (let k = 0; k <= n; k++) column(s, i + (k * a) / n, j + d, z, 0.36, h - 3.4, T); s.wall(i, j + d + 0.3, i + a, j + d + 0.3, z + h - 5, z + h, (u, q) => (q > 4.2 ? 0xb58a4a : F(u * 2.4) % 2 ? 0xc0603f : T), { cut: (u, q) => { const v = mod(u, a / n) - a / n / 2; return q < 3.4 * Math.sqrt(Math.max(0, 1 - (v / (a / n / 2 - 0.3)) ** 2)); } }); };
  s.box(56, 6, 0.8, 24, 11, 19, windows(framed(st, 0xd9c9a4, 2, 1.4, 0.3), 3, [{ b: 3, t: 9, w: 0.55, glass: 0x4a5a5a }, { b: 12, t: 16, w: 0.5, arch: 1 }], 0xd9b45a), lead);
  arcade(56, 17, 0.8, 24, 4, 14); eave(56, 17, 15, 24, 4, 5, 1.6);
  for (const i of [61, 68, 75]) { drum(s, i, 11, 19.8, 2.8, 3.6, T, 10); cupola(s, i, 11, 23.4, 3, 8, L); finial(s, i, 11, 31, 4); }
  keep(s, 80, 6, 0.8, 8.4, 8.4, 50, windows(framed(st, 0xd9c9a4, 3, 2, 0.6), 4, [{ b: 14, t: 20, w: 0.45, arch: 1 }, { b: 30, t: 38, w: 0.5, arch: 1 }], 0xd9c9a4), { roof: 0.1 });
  s.box(80.6, 6.6, 50.8, 7.2, 7.2, 17, (u, q, W, H) => (q > H - 2 || q < 2 ? T : opening(mod(u, 2.4), q, 1.2, { b: 3, t: 14, w: 0.75, arch: 1, glass: 0x3f4d5a }, T) || T), T);
  s.lathe(84.2, 10.2, 67.8, [[5.2, 0], [2.4, 14], [0.2, 40]], (az, q, r) => lead(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 }); finial(s, 84.2, 10.2, 106, 8);
  // harem wing with its many small domes
  s.box(89, 3, 0.8, 20, 20, 21, windows(framed(st, 0xd9c9a4, 2, 1.4, 0.3), 3, [{ b: 4, t: 9, w: 0.5 }, { b: 13, t: 18, w: 0.5, arch: 1 }], 0xd9b45a), lead);
  for (const [i, j, r] of [[93.4, 8, 3], [101, 8, 3.6], [93.6, 17, 3.2], [103, 17, 3.4]] as const) { cupola(s, i, j, 22, r, r * 2.5, L); finial(s, i, j, 21 + r * 2.5, 3); s.box(i + 3.2, j + 1.8, 21, 0.9, 0.9, 9, T, L); }
  // the Gate of Felicity: broad golden eaves and a dome
  s.box(56, 26, 0.8, 14, 5, 16, (u, q, W, H) => opening(u, q, W / 2, { b: 0, t: 12, w: 1.7, arch: 1, glass: 0x4a3a2c }, 0xd9b45a) || (F(u) + F(q / 2.5)) % 2 && q > 3 && q < 13 ? opening(u, q, W / 2, { b: 0, t: 12, w: 1.7, arch: 1, glass: 0x4a3a2c }, 0xd9b45a) || 0xd9e2dc : framed(st, 0xb9a57a, 2, 1.4, 0.4)(u, q, W, H), lead);
  arcade(54, 31, 0.8, 18, 3.4, 14); eave(53, 26, 16, 20, 9, 5, 1.8); cupola(s, 63, 31, 20, 3, 7, L); finial(s, 63, 31, 26, 5);
  // the Gate of Salutation with its two pointed towers
  s.box(38, 42, 0.8, 24, 4, 17, (u, q, W, H) => opening(u, q, W / 2, { b: 0, t: 12, w: 2, arch: 1, glass: 0x3a2f28 }, 0xe0d6be) || (q > 14 && q < 16 && Math.abs(u - W / 2) < 3 ? 0x2f5f4a : stone(u, q, W, H)), 0xa99f8a);
  for (let k = 0; k < 11; k++) s.box(38.2 + k * 2.2, 45.4, 17.8, 1.2, 0.6, 3, stone);
  for (const i of [45, 55]) { turret(s, i, 46, 0.8, 2.8, 26, stone, { sides: 8, slits: [16], gallery: 2 }); s.lathe(i, 46, 28, [[3.9, 0], [1.6, 11], [0.2, 26]], (az, q, r) => lead(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 }); finial(s, i, 46, 53, 6); }
  curtain(s, 1, 44, 38, 44, 0.8, 13, stone, 1.8, true, 0xa99f8a); curtain(s, 62, 44, 109, 44, 0.8, 13, stone, 1.8, true, 0xa99f8a);
  // Baghdad kiosk
  s.box(6, 28, 0.8, 16, 12, 3, 0xe6e0d0, paving(0xe6e0d0)); s.lathe(14, 34, 3.8, [[4.4, 0], [4.4, 11]], (az, q) => (opening(mod(az * 27.6, 3.45), q, 1.72, { b: 1, t: 8, w: 0.85, arch: 1 }, 0xd9b45a) || (q < 7 ? (F(az * 60) + F(q / 1.2)) % 3 ? 0x3f7fa0 : 0xf4f0e6 : T)), { seg: 8 });
  for (let k = 0; k < 12; k++) { const a = k * 0.5236; column(s, 14 + Math.cos(a) * 6.4, 34 + Math.sin(a) * 5.4, 3.8, 0.28, 9.4, T); }
  s.lathe(14, 34, 13.4, [[7.4, 0], [4.2, 4.6]], (az, _q, r) => lead(az * 6.28 * r, r, 9, 9), { seg: 16 }); cupola(s, 14, 34, 17.6, 4, 9.5, L); finial(s, 14, 34, 26.6, 5);
  for (const [i, j, r] of [[28, 20, 2.6], [36, 16, 2.4], [30, 33, 2.6], [39, 36, 2.2], [76, 34, 2.6], [84, 29, 2.4], [92, 37, 2.8], [101, 31, 2.4], [70, 39, 2]] as const) tree(s, i, j, 0.8, r, i % 2 ? 0x4f7d3a : 0x5f8f3e, i);
  for (const [i, j] of [[4, 20], [26, 28], [48, 22], [52, 38], [80, 38], [107, 27], [88, 26], [106, 40]] as const) cypress(s, i, j, 0.8, 1.2, 27, 0x3f6236, i);
  flag(s, 50, 44, 18, 20, turk);
  people(s, 24, 44, 24, 16, 26, 1, 5);
};

const ishakPasa: Build = (s, c, roof) => {
  // the honey-coloured palace on a spur under bare Ararat foothills
  s.terrain(-6, -6, 116, 30, 1.5, (i, j) => { const h = 86 + 62 * vn(i / 19, 1, 4) + 26 * vn(i / 6, 3, 8); const d = Math.max(0, (22 - j) / 26 + (vn(i / 5, j / 5, 3) - 0.5) * 0.2); return h * Math.min(1, d) ** 0.9 * Math.min(1, (112 - i) / 26) ** 0.8 * Math.min(1, (i + 7) / 14) ** 0.7; }, rock(0x9a7f5e, { grass: 0x9a935a, flat: 0.8, bed: 8, tilt: 0.5 }));
  const hf = (i: number, j: number) => { const e = Math.min(i + 1, 111 - i, 53 - j) + (vn(i / 5, j / 5, 9) - 0.5) * 5; return e < 0 ? 0 : Math.min(18, e * 3.6); };
  s.terrain(0, 14, 110, 38, 1, hf, rock(0xa5885e, { grass: 0xa39c5c, flat: 0.86, bed: 4 }));
  const st = ashlar(c, 5, 2.8, 1.7, 0.09);
  const T = sh(c, 1.24);
  const flatR: Tex = (u, q) => sh(roof, 1.05 + (vn(u / 4, q / 9, 3) - 0.5) * 0.16);
  const z = 17;
  const rows: Row[] = [{ b: 6, t: 12, w: 0.5, arch: 2 }, { b: 18, t: 24, w: 0.5, arch: 2 }];
  s.prism([[8, 16], [100, 16], [102, 42], [92, 46], [10, 46]], 4, z + 4, st, paving(sh(c, 1.04)));
  block(s, 10, 17, z, 88, 9, 25, st, { rows, trim: T, pitch: 3.4 }); s.flat(10, 17, z + 25.1, 88, 9, flatR);
  block(s, 10, 26, z, 9, 18, 21, st, { rows: rows.slice(0, 1), trim: T, pitch: 3.4 }); s.flat(10, 26, z + 21.1, 9, 18, flatR);
  block(s, 30, 36, z, 38, 9, 22, st, { rows, trim: T, pitch: 3.4 }); s.flat(30, 36, z + 22.1, 38, 9, flatR);
  block(s, 80, 26, z, 18, 18, 24, st, { rows, trim: T, pitch: 3.4 }); s.flat(80, 26, z + 24.1, 18, 18, flatR);
  // carved Seljuk portal, second-court gate
  const portal: Tex = (u, q, W, H) => { const d = Math.abs(u - W / 2); return q > H - 2 || d > W / 2 - 0.6 ? T : opening(u, q, W / 2, { b: 0, t: 19, w: 2, arch: 2, glass: 0x33281e }, T) || ((F(u * 2) + F(q)) % 2 ? sh(c, 0.84) : sh(c, 1.1)); };
  s.box(18, 40, z, 10, 6, 33, portal, sh(c, 1));
  s.box(98, 28, z, 4.4, 11, 32, portal, sh(c, 1));
  // the mosque: a great smooth dome on its drum, the banded minaret
  s.box(58, 22, z, 18, 18, 33, windows(framed(st, T, 2, 2, 0.6), 4.4, [{ b: 8, t: 16, w: 0.6, arch: 2 }, { b: 22, t: 28, w: 0.5, arch: 2 }], T), flatR);
  drum(s, 67, 31, z + 33, 7.6, 9, sh(c, 1.08), 14); cupola(s, 67, 31, z + 42, 7.8, 21, sh(c, 1.04), { ribs: 1 }); finial(s, 67, 31, z + 62, 7);
  s.lathe(80, 24, z + 14, [[2.4, 0], [2.4, 10], [1.8, 12], [1.7, 54], [2.9, 56.5], [2.9, 60], [1.4, 60.2], [1.35, 72], [1.7, 72.6], [0.1, 86]], (az, q) => (q > 72 ? 0x8f9aa2 : q > 56.4 && q < 60 ? (mod(az * 18, 1) < 0.5 ? T : sh(c, 0.8)) : mod(q, 6) < 3 ? 0xa8623c : T), { seg: 20 }); finial(s, 80, 24, z + 99, 6);
  // türbe in the court
  s.lathe(50, 31, z + 4, [[2.6, 0], [2.6, 10], [3, 10.6], [0.1, 20]], (az, q) => (q > 10 ? T : mod(az * 8, 1) < 0.14 ? T : c), { seg: 8 });
  for (let k = 0; k < 4; k++) s.box(34 + k * 9, 37.2, z + 22, 1.6, 1.6, 7, st, T);
  people(s, 16, 20, 28, 30, 7, z + 4.2, 5);
  for (let k = 0; k < 9; k++) s.ball(4 + k * 12.4, 50, hf(4 + k * 12.4, 50) + 1, 1.4, 2.6, (a, b, q) => sh(0x7d8a4a, 0.75 + rnd(a * 2, b * 2 + q, k) * 0.45), 0.2);
};

// ---------------------------------------------------------------- moorish and Indian

const alhambra: Build = (s, c, roof) => {
  // red walls and towers on the Sabika hill, the Comares tower, two courts of the Nasrid palaces
  const tap: Tex = (u, q, W, H) => sh(plaster(c, 5)(u, q, W, H), mod(q, 6) < 0.5 ? 0.9 : 1); // rammed earth lifts
  const T = 0xf0dcb8;
  const rf = clay(roof, 3);
  s.terrain(0, 0, 110, 52, 1.25, (i, j) => { const e = Math.min(i + 0.5, 110 - i, 52 - j) + (vn(i / 5, j / 5, 9) - 0.5) * 4; return e < 0 ? 0 : Math.min(12, e * 2.6); }, rock(0xa87a50, { grass: 0x6f9248, flat: 0.62, bed: 4 }));
  const z = 12;
  curtain(s, 3, 6, 107, 6, z - 6, 26, tap, 2.2, true, sh(c, 1.08));
  const tower = (i: number, j: number, a: number, b: number, h: number) => keep(s, i, j, z - 6, a, b, h + 6, windows(tap, 4, [{ b: h - 9, t: h - 2, w: 0.6, arch: 1 }, { b: h - 22, t: h - 16, w: 0.4, arch: 1 }], T));
  tower(2, 2, 10, 9, 40); tower(16, 2, 8, 8, 46); tower(76, 2, 8, 8, 34); tower(98, 2, 9, 9, 38);
  tower(34, 0, 15, 14, 56); // Comares
  // Court of the Myrtles
  s.flat(28, 14, z + 0.6, 30, 28, paving(0xe6dcc8));
  const arc = (i: number, j: number, a: number, axis: 'x' | 'y', n: number, h: number) => {
    for (let k = 0; k <= n; k++) { const v = (k * a) / n; column(s, axis === 'x' ? i + v : i, axis === 'x' ? j : j + v, z + 0.6, 0.24, h - 4.6, 0xf6efe0); }
    const lace: Tex = (u, q) => (q > 4.8 ? 0x9a5f3c : (F(u * 3) + F(q)) % 2 ? 0xe9d6ae : 0xc9a878);
    const cut = (u: number, q: number) => { const v = mod(u, a / n) - a / n / 2; return q < 3.6 * Math.sqrt(Math.max(0, 1 - (v / (a / n / 2 - 0.2)) ** 2)); };
    if (axis === 'x') s.wall(i, j, i + a, j, z + h - 5, z + h + 1, lace, { cut }); else s.wall(i, j, i, j + a, z + h - 5, z + h + 1, lace, { cut });
  };
  const wing = (i: number, j: number, a: number, b: number, h: number) => { s.box(i, j, z, a, b, h, windows(framed(plaster(sh(c, 1.1), i), T, 1.4, 1.4, 0), 3, [{ b: 9, t: 14, w: 0.45, arch: 1 }], T)); hip(s, i, j, z + h, a, b, 4.6, rf, Math.min(a, b) / 2, 0.8); };
  wing(26, 14, 5, 28, 17); wing(48, 14, 5, 28, 17); wing(31, 14, 17, 4, 20);
  s.box(36.5, 20, z + 0.4, 6, 20, 1, 0xd9cdb4, ripples(0x4f8f86)); hedge(s, 34.6, 20, z + 0.6, 1.6, 20, 3.2); hedge(s, 43, 20, z + 0.6, 1.6, 20, 3.2);
  arc(31, 19.4, 17, 'x', 6, 14); s.face([[30.4, 20, z + 15], [48.6, 20, z + 15], [48.6, 17.8, z + 19], [30.4, 17.8, z + 19]], rf);
  // Court of the Lions
  s.flat(56, 14, z + 0.6, 32, 30, (u, q, W, H) => (Math.abs(u - W / 2) < 0.4 || Math.abs(q - H / 2) < 1 ? 0x7fb6cc : sh(0xf3ecdc, mod(u, 2) < 0.25 || mod(q, 5) < 0.5 ? 0.92 : 1)));
  wing(56, 10, 32, 6, 19); wing(54, 16, 5, 27, 17); wing(85, 14, 6, 30, 17);
  for (const [i, j] of [[72, 13], [88, 29]] as const) { s.lathe(i, j, z + 18, [[4.6, 0], [4.6, 6]], (az, q) => (q > 1 && q < 5 && mod(az * 16, 1) > 0.5 ? 0x5a4634 : T), { seg: 8 }); s.lathe(i, j, z + 24, [[5.4, 0], [0.1, 9]], (az, q, r) => rf(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 }); }
  arc(59.6, 17.4, 25, 'x', 11, 13); arc(83.6, 17.4, 25, 'y', 11, 13);
  s.face([[59, 18.2, z + 14], [85, 18.2, z + 14], [85, 15.4, z + 18], [59, 15.4, z + 18]], rf);
  s.lathe(72, 29.4, z + 0.8, [[2.6, 0], [2.6, 0.6]], () => 0xe6dcc8);
  for (let k = 0; k < 12; k++) { const a = k * 0.5236; s.ball(72 + Math.cos(a) * 1.8, 29.4 + Math.sin(a) * 1.8, z + 2.6, 0.42, 1.5, 0xf6f1e6); }
  s.lathe(72, 29.4, z + 3.8, [[0.6, 0], [2, 1.4], [2.1, 2.2], [0, 2.3]], (_a, q) => (q > 2.2 ? 0x7fb6cc : 0xf0e8d8), { seg: 12 });
  // near garden wall with cypresses and orange trees
  for (const [i, j, h] of [[8, 16, 28], [13, 20, 24], [20, 15, 30], [92, 18, 26], [103, 22, 28], [98, 34, 24]] as const) cypress(s, i, j, z, 1.3, h, 0x3f6236, i);
  for (const [i, j, r] of [[6, 28, 2.4], [14, 32, 2.2], [20, 40, 2.4], [8, 42, 2.2], [98, 44, 2.4], [104, 36, 2.2], [60, 47, 1.9], [78, 48, 1.9], [44, 47, 1.9]] as const) tree(s, i, j, z - 2, r, i % 2 ? 0x5f8f3e : 0x4f7d3a, i);
  for (const i of [4, 14]) parterre(s, i, 22, z, 8, 6, i);
  people(s, 14, 58, 19, 24, 22, z + 0.8, 5); people(s, 7, 32, 22, 2, 18, z + 0.8, 8);
};

const cordoba: Build = (s, c, roof) => {
  // the great mosque: ranks of tiled naves behind buttressed walls, a cathedral risen through the middle, the bell tower
  const st = ashlar(c, 5, 2.8, 1.8, 0.1);
  const T = 0xf0dcb4;
  const rf = clay(roof, 3);
  s.box(0, 0, 0, 110, 52, 0.6, 0xa99c84, paving(0xc0b498));
  const gateT: Tex = (u, q, W, H) => {
    const v = mod(u, 13) - 6.5;
    const d = Math.hypot(v, (q - 9) / ZP);
    if (Math.abs(v) < 1.3 && q < 9) return 0x3a2c22;
    if (d < 1.5 && q >= 9) return 0x6a4a34;
    if (d < 2.9 && q >= 8) return F(Math.atan2(q - 9, v * ZP) * 5) % 2 ? 0xb5503a : 0xf3e6c8; // red and white voussoirs
    if (Math.abs(v) < 3.4 && q < 21) return q > 18 ? ((F(u * 2) + F(q)) % 2 ? T : sh(c, 0.84)) : (F(u * 2) + F(q / 1.4)) % 2 ? sh(c, 1.12) : sh(c, 0.94);
    return Math.abs(v) > 5.5 ? sh(st(u, q, W, H), 1.08) : st(u, q, W, H);
  };
  s.box(26, 4, 0.6, 82, 42, 25, gateT, sh(c, 0.94));
  for (let k = 0; k < 9; k++) s.box(25.4 + k * 9.9, 45, 0.6, 2.4, 2, 24, st, T);
  for (let k = 0; k < 37; k++) s.box(26.4 + k * 2.2, 45.2, 25.6, 1.3, 0.8, 4, (_u, q) => (q > 3 ? sh(c, 1.15) : c));
  for (let k = 0; k < 19; k++) s.box(107.2, 4.4 + k * 2.2, 25.6, 0.8, 1.3, 4, c);
  // naves run away from the viewer
  for (let k = 0; k < 13; k++) gable(s, 27 + k * 6.15, 5.4, 26, 6.1, 39, 5.4, 'y', rf, T, 0);
  // the cathedral: tall transept with buttresses and lantern
  const goth = windows(framed(ashlar(sh(c, 1.1), 7), T, 1, 2, 0.5), 3.6, [{ b: 7, t: 19, w: 0.7, arch: 1 }], T, { pilaster: 1 });
  s.box(50, 20, 26, 34, 10, 26, goth, T); gable(s, 50, 20, 52, 34, 10, 8, 'x', rf, T, 0.4);
  s.box(62, 12, 26, 10, 26, 26, goth, T); gable(s, 62, 12, 52, 10, 26, 8, 'y', rf, T, 0.4);
  for (const x of [51, 56, 78, 83]) { s.face([[x, 30, 48], [x, 35, 32], [x + 1, 35, 32], [x + 1, 30, 48]], T); s.lathe(x + 0.5, 30.4, 52, [[0.5, 0], [0.05, 9]], () => T, { seg: 6 }); }
  drum(s, 67, 25, 58, 4.6, 8, T, 10); cupola(s, 67, 25, 66, 4.8, 11, 0xb98a5a); s.lathe(67, 25, 76, [[1.1, 0], [1, 5], [0.1, 9]], () => T, { seg: 8 }); finial(s, 67, 25, 84, 5);
  // Patio de los Naranjos
  s.box(1, 4, 0.6, 26, 42, 12, st, sh(c, 0.94)); s.flat(4, 8, 13, 20, 34, paving(0xd6c6a0, 1.6));
  for (let k = 0; k < 12; k++) tree(s, 7 + (k % 3) * 7, 12 + F(k / 3) * 8, 13, 1.5, k % 2 ? 0x4f7d3a : 0x5f8f3e, k);
  for (let k = 0; k < 40; k++) s.mark(5.5 + rnd(k, 1) * 17, 11 + rnd(k, 2) * 26, 18 + rnd(k, 3) * 3, 0xf39c33, 1, 1);
  pool(s, 14, 39, 13, 1.6); arcadeWall(s, 1, 46.02, 26, 12, 0xf0dcb4, st);
  // the bell tower built round the minaret
  keep(s, 14, 1, 0.6, 9, 9, 62, windows(framed(st, T, 3, 2, 0.6), 4, [{ b: 22, t: 29, w: 0.5, arch: 1 }, { b: 42, t: 54, w: 0.9, arch: 1, glass: 0x3a2f28 }], T), { roof: 0.1 });
  balustrade(s, 14, 1, 62.6, 9, 9, T, 4.5); s.box(15.6, 2.6, 62.6, 5.8, 5.8, 16, windows(framed(st, T, 1, 2, 0.4), 5, [{ b: 3, t: 12, w: 1, arch: 1, glass: 0x3a2f28 }], T), T);
  drum(s, 18.5, 5.5, 78.6, 2.2, 8, T, 6); cupola(s, 18.5, 5.5, 86.6, 2.3, 6, 0xb98a5a); statue(s, 18.5, 5.5, 92, 0x8a7a5a, 7);
  people(s, 22, 4, 48, 102, 3, 0.6, 5);
};
/** Row of blind arches painted on a long wall facing +Y. */
const arcadeWall = (s: Scene, i: number, j: number, a: number, h: number, trim: number, st: Tex) => s.wall(i, j, i + a, j, 0.6, 0.6 + h, (u, q, W, H) => opening(mod(u, 4), q, 2, { b: 0, t: 9, w: 1.2, arch: 1, glass: 0x4a3a2c }, trim) || st(u, q, W, H));

const mysore: Build = (s, c, roof) => {
  // three granite storeys of arches, deep red marble domes, the five-storey gilded tower
  const st = ashlar(sh(c, 0.96), 5, 2.6, 1.7, 0.06);
  const T = 0xf7edd0;
  const D = mix(roof, 0xc97a7a, 0.45);
  const G = 0xe8b830;
  s.box(0, 0, 0, 110, 52, 0.8, 0xc9a884, (u, q) => sh(0xdcc39a, 0.94 + rnd(u * 3, q, 2) * 0.1));
  const rows: Row[] = [{ b: 1, t: 11, w: 0.95, arch: 2, glass: 0x4a3a30 }, { b: 16, t: 24, w: 0.8, arch: 2, glass: 0x5a463a }, { b: 29, t: 35, w: 0.7, arch: 1, glass: 0x5a463a }];
  const o: Block = { rows, trim: T, belts: [13.4, 26.4], pil: 2, pitch: 3.1, bal: 0, top: 0xd9c9a0 };
  block(s, 12, 6, 0.8, 86, 18, 38, st, o);
  block(s, 40, 6, 0.8, 30, 22, 42, st, { ...o, pitch: 5, rows: [{ b: 1, t: 25, w: 1.7, arch: 2, glass: 0x5a4030 }, { b: 30, t: 37, w: 1.2, arch: 1, glass: 0x5a463a }], belts: [27.6] });
  const onion = (i: number, j: number, z: number, r: number) => { drum(s, i, j, z, r, r * 2.6, T, 8, 0x5a463a); cupola(s, i, j, z + r * 2.6, r * 1.15, r * 3.2, D, { bulb: 0.4, ribs: 12 }); finial(s, i, j, z + r * 5.7, 4 + r); };
  const corner = (i: number, j: number, h: number, r: number) => { turret(s, i, j, 0.8, r, h, windows(st, 2.4, [{ b: 3, t: 10, w: 0.5, arch: 2 }, { b: 17, t: 24, w: 0.5, arch: 2 }, { b: 30, t: 36, w: 0.45, arch: 1 }], T), { sides: 8, gallery: 2 }); onion(i, j, h + 3, r * 0.9); };
  for (const i of [12, 98]) for (const j of [6, 24]) corner(i, j, 46, 3.4);
  for (const i of [40, 70]) corner(i, 27, 50, 2.8);
  for (const i of [22, 31, 79, 88]) onion(i, 18, 38.8, 2.2);
  // central tower
  s.box(49, 9, 42.8, 12, 12, 18, windows(framed(st, T, 1, 2, 0.6), 4, [{ b: 3, t: 13, w: 1, arch: 2, glass: 0x5a463a }], T), T);
  for (const [x, y] of [[49, 9], [61, 9], [49, 21], [61, 21]] as const) onion(x, y, 60.8, 1.2);
  s.lathe(55, 15, 60.8, [[5, 0], [5, 12], [5.6, 13]], (az, q) => (mod(az * 8, 1) > 0.25 && mod(az * 8, 1) < 0.75 && q > 2 && q < 10 ? 0x5a463a : T), { seg: 8 });
  cupola(s, 55, 15, 73.8, 5.4, 21, G, { bulb: 0.35, ribs: 16 }); finial(s, 55, 15, 94, 9);
  s.wall(52, 28.05, 58, 28.05, 42, 50, (u, q, W) => (Math.abs(u - W / 2) < 2 && q < 7 ? (rnd(u * 2, q, 3) > 0.5 ? G : 0xb5503a) : T), { cut: (u, q, W) => Math.abs(u - W / 2) / 3 + q / 9 > 1 });
  // gate, gopuram, gardens and an elephant
  for (let k = 0; k < 5; k++) { s.box(6 + k * 0.9, 36 + k * 0.7, 0.8 + k * 7, 13 - k * 1.8, 8 - k * 1.4, 7, (u, q) => (q > 5.6 ? G : (F(u * 2) + F(q / 1.5)) % 2 ? 0xe8cf98 : [0xc96a4a, 0x5f8f8a, 0xd9a24a][F(rnd(u, q / 2, k) * 2.99)]), 0xe8cf98); }
  for (let k = 0; k < 4; k++) finial(s, 11 + k * 1.2, 40, 35, 4);
  for (const i of [26, 66]) { s.flat(i, 32, 1, 18, 14, lawn(0x79ad50)); parterre(s, i + 2, 34, 1.1, 14, 10, i); }
  s.box(88, 38, 3.4, 5, 2.6, 5.4, 0x7d7a78); s.box(92.6, 38.4, 5, 2, 1.8, 4.4, 0x7d7a78); s.line([94.4, 39.4, 6.6], [95, 39.4, 1.4], 0x74716f, 3); for (const [x, y] of [[88.4, 40.2], [92, 40.2], [92.6, 38.4]] as const) s.box(x, y - 0.8, 0.8, 1, 0.8, 3, 0x6d6a68); s.box(89, 38, 8.8, 3, 2.8, 1.4, 0xc8202f, G); folk(s, 90.4, 39.6, 10, 3);
  for (const [i, j] of [[4, 28], [24, 48], [106, 32], [104, 46], [64, 48], [46, 48]] as const) tree(s, i, j, 0.8, 2.2, 0x5f8f3e, i);
  people(s, 26, 44, 30, 22, 20, 0.8, 5);
};

const realAlcazar: Build = (s, c, roof) => {
  const T = 0xf6e6c4;
  const st = brick(sh(c, 0.98), 5);
  const ochre = plaster(0xe0a94a, 4);
  const rf = clay(roof, 3);
  s.box(0, 0, 0, 110, 52, 0.8, 0xc9a070, paving(0xe0c49a));
  curtain(s, 2, 3, 108, 3, 0.8, 24, ashlar(0xc9a87a, 6), 2.2); for (const i of [4, 28, 80, 104]) keep(s, i - 3, 0, 0.8, 7, 7, 36, ashlar(0xc9a87a, i, 3, 1.8, 0.14));
  // Pedro's palace: carved façade with horseshoe arches, tiled spandrels, wide timber eaves
  const face: Tex = (u, q, W, H) => {
    if (q > H - 5) return mod(u, 0.9) < 0.45 ? 0x6b4428 : 0x9a6a3c;
    if (q > 22 && q < 25) return (F(u * 2) + F(q)) % 2 ? 0x2f6f9a : 0xf4f0e6;
    const a = opening(u, q, W / 2, { b: 0, t: 11, w: 1.8, glass: 0x3a2c22 }, T) || opening(mod(u, 7.4), q, 3.7, { b: 2, t: 11, w: 1.4, arch: 1, glass: 0x5a4230 }, T) || opening(mod(u, 3.7), q, 1.85, { b: 26, t: 34, w: 1, arch: 1, glass: 0x5a4230 }, T);
    return a || ((F(u * 2 + q / 2) + F(u * 2 - q / 2)) % 2 ? sh(T, 0.94) : sh(c, 0.98));
  };
  s.box(34, 8, 0.8, 40, 14, 42, [face, windows(framed(st, T, 2, 2, 0.5), 3.6, [{ b: 4, t: 11, w: 0.6, arch: 1 }, { b: 24, t: 32, w: 0.6, arch: 1 }], T)], 0xb58a5a); hip(s, 34, 8, 42.8, 40, 14, 8, rf, 7, 2);
  // Ambassadors' dome
  s.box(49, 6, 42, 11, 11, 9, windows(framed(ochre, T, 1, 1.6, 0.4), 3, [{ b: 2, t: 6, w: 0.5, arch: 1 }], T)); hip(s, 49, 6, 51, 11, 11, 10, rf, 5.4, 0.8); finial(s, 54.5, 11.5, 60, 5);
  for (const [i, col] of [[8, 0xb5603f], [78, 0xe0a94a]] as const) { s.box(i, 8, 0.8, 24, 12, 28, windows(framed(plaster(col, i), T, 2, 2, 0.5), 4, [{ b: 1, t: 11, w: 1.2, arch: 1, glass: 0x5a4230 }, { b: 16, t: 23, w: 0.6, arch: 1, hood: 1 }], T)); hip(s, i, 8, 28.8, 24, 12, 7, rf, 6, 1); }
  // Patio de las Doncellas: sunken garden, long pool, lace arcades on two sides
  s.box(34, 24, 0.8, 40, 24, 0.8, 0xe6d6b4, paving(0xf3e8d0));
  s.box(51.4, 26, 1.2, 5, 20, 1, 0xd9c9a4, ripples(0x4f8f86));
  for (const i of [42.4, 58.6]) { s.flat(i, 27, 1.8, 7, 18, lawn(0x5f9440)); for (let k = 0; k < 3; k++) tree(s, i + 3.5, 30 + k * 6, 1.8, 1.3, 0x4f7d3a, i + k); }
  for (const i of [36, 72]) { for (let k = 0; k < 8; k++) column(s, i, 25 + k * 3, 1.6, 0.28, 10, 0xf6efe0); s.wall(i, 25, i, 46, 10, 18, (u, q) => (q > 6.8 ? 0x9a5f3c : (F(u * 3) + F(q)) % 2 ? 0xf3e6c4 : 0xcfae7c), { cut: (u, q) => { const v = mod(u, 3) - 1.5; return q < 4 * Math.sqrt(Math.max(0, 1 - (v / 1.25) ** 2)); } }); s.face([[i + 1.4, 47, 17], [i + 1.4, 24, 17], [i - 1.6, 24, 21], [i - 1.6, 47, 21]], rf); }
  // gardens: hedged beds, palms, Mercury's pond
  for (const [i, a] of [[4, 28], [78, 28]] as const) { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { parterre(s, i + x * 14.5, 25 + y * 13, 0.9, 13, 11, i + x + y); hedge(s, i + x * 14.5, 25 + y * 13 + 11, 0.8, 13, 0.6, 2.4); } pool(s, i + a / 2, 37.3, 0.8, 2.6, 0xd9774a); }
  const palm = (i: number, j: number, h: number) => { s.line([i, j, 1], [i + 0.5, j, h], 0x8a6d4c, 2); for (let k = 0; k < 11; k++) { const a = k * 0.571; const [x, y] = [i + 0.5 + Math.cos(a) * 1.6, j + Math.sin(a) * 1.6]; s.line([i + 0.5, j, h], [x, y, h + 1.6], 0x4f8a3c, 2); s.line([x, y, h + 1.6], [i + 0.5 + Math.cos(a) * 3, j + Math.sin(a) * 3, h - 2], 0x3f7a34, 2); } };
  for (const [i, j, h] of [[4, 36, 34], [32, 26, 40], [32, 48, 32], [77, 36, 38], [106, 26, 40], [106, 48, 32]] as const) palm(i, j, h);
  for (const [i, j] of [[18, 24], [92, 24], [76, 49]] as const) cypress(s, i, j, 0.8, 1.2, 24, 0x3f6236, i);
  people(s, 16, 38, 25, 32, 22, 1.8, 5);
};

const PLACES: Record<string, { build: Build; jets?: Jet[] }> = {
  versailles: { build: versailles, jets: vJets }, dolmabahce: { build: dolmabahce, jets: dJets }, buckingham: { build: buckingham, jets: [[49.4, 45, 2, 4], [60.6, 45, 2, 4]] },
  schonbrunn: { build: schonbrunn, jets: [[55, 40, 2, 10]] }, winterPalace: { build: winterPalace }, romanianParliament: { build: parliament },
  whiteHouse: { build: whiteHouse, jets: [[55, 40, 2, 11], [53, 41, 2, 6], [57, 39, 2, 6]] }, beylerbeyi: { build: beylerbeyi, jets: [[55, 41.5, 6, 7]] },
  monteCarlo: { build: monteCarlo, jets: [[55, 43, 2, 8], [52, 43, 2, 4], [58, 43, 2, 4]] }, plazaEspana: { build: plazaEspana, jets: [[55, 38, 6, 9]] }, flinders: { build: flinders },
  uffizi: { build: uffizi }, krakowSquare: { build: krakow }, topkapi: { build: topkapi }, ishakPasa: { build: ishakPasa },
  alhambra: { build: alhambra, jets: [[72, 29.4, 18, 4]] }, cordobaMezquita: { build: cordoba, jets: [[14, 39, 14, 5]] }, mysorePalace: { build: mysore },
  realAlcazar: { build: realAlcazar, jets: [[18, 37.3, 2, 6], [92, 37.3, 2, 6]] },
};
const BY_STYLE: Record<string, string> = { baroque: 'versailles', uffizi: 'uffizi', ottoman: 'topkapi', ishak: 'ishakPasa', moorish: 'alhambra' };

/** Spray of a fountain: droplets on a few arcs, shifting between frames. */
function spray(ctx: C2, s: Scene, [i, j, z, h]: Jet, f: number) {
  if (!s.sees(i, j, z + h)) return;
  const [x, y] = [s.gx + 2 * (i - j), s.gy + i + j - z];
  px(ctx, x, y - h, 0.5, h, 'rgba(236,248,255,0.95)');
  for (let k = 0; k < 14; k++) {
    const t = ((k * 0.37 + f * 0.5) % 1) * 1;
    const g = (k % 2 ? 1 : -1) * (0.6 + rnd(k, 3) * 0.7);
    px(ctx, x + g * t * h * 0.45, y - h * (1 - t * t), 0.5, 1, k % 3 ? 'rgba(236,248,255,0.85)' : 'rgba(190,224,242,0.85)');
  }
}

function palace(p: Params): LandmarkSprite {
  const place = PLACES[String(p.k)] ?? PLACES[BY_STYLE[String(p.style)] ?? 'versailles'];
  return still(110, 52, (s) => place.build(s, C(String(p.c ?? '#e8dcc4')), C(String(p.roof ?? '#4b5563')), p), (ctx, s, f) => { for (const q of place.jets ?? []) spray(ctx, s, q, f); }, 2, 2);
}

export const palaces: Record<string, (p: Params) => LandmarkSprite | null> = { palace };

