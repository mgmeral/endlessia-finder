/**
 * Castles, each laid out after the real one: rock and moat, curtain walls, towers and halls.
 * i runs down-right and j down-left, so the +Y side is the wide front and +X the sunny side.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { C, Scene, ZP, mix, rnd, sh, still, vn, type Tex } from './civic-scene';
import {
  alp, ashlar, band, brick, clay, conifer, cupola, curtain, cypress, drum, finial, folk, framed, gable, hip, keep, lawn, opening, paving, peaks, plaster, ripples, rock,
  rubble, sheet, slate, tree, turret, windows, type Row,
} from './civic-kit';

const F = Math.floor;
const mod = (a: number, b: number) => ((a % b) + b) % b;
type Pt = [number, number];
type Build = (s: Scene, c: number, roof: number) => void;

// ---------------------------------------------------------------- shared parts

/** Closed (or open) run of walls through the points; walls are drawn whatever their direction. */
function ring(s: Scene, pts: Pt[], z: number, h: number, mat: Tex, open = false, walk?: number) {
  for (let k = 0; k < pts.length - (open ? 1 : 0); k++) {
    const [a, b] = [pts[k], pts[(k + 1) % pts.length]];
    curtain(s, a[0], a[1], b[0], b[1], z, h, mat, 1.8, true, walk);
  }
}
interface HallOpts { rows?: Row[]; pitch?: number; trim?: number; axis?: 'x' | 'y'; hip?: boolean; dormers?: number }
/** A range of rooms: walls with windows under a steep roof, dormers on the near slopes. */
function hall(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, rh: number, wall: Tex, roof: Tex, o: HallOpts = {}) {
  const trim = o.trim ?? 0xe6dcc6;
  const rows = o.rows ?? Array.from({ length: Math.max(1, F((h - 3) / 9)) }, (_, k) => ({ b: 4 + k * 9, t: 9.5 + k * 9, w: 0.45 }));
  const axis = o.axis ?? (a >= b ? 'x' : 'y');
  s.box(i, j, z, a, b, h, windows(wall, o.pitch ?? 2.8, rows, trim));
  if (o.hip) hip(s, i, j, z + h, a, b, rh, roof);
  else gable(s, i, j, z + h, a, b, rh, axis, roof, wall);
  const half = (axis === 'x' ? b : a) / 2;
  for (let k = 0; k < (o.dormers ?? 0); k++) {
    const at = ((k + 0.5) / o.dormers!) * (axis === 'x' ? a : b);
    const w = windows(wall, 1.6, [{ b: 1, t: 4, w: 0.36 }], trim);
    const up = z + h + rh * 0.12;
    if (axis === 'x') { s.box(i + at - 0.8, j + b - half * 0.42, up, 1.6, half * 0.3, 5, w); gable(s, i + at - 0.8, j + b - half * 0.42 - 1, up + 5, 1.6, half * 0.3 + 1, 3, 'y', roof, wall, 0.2); }
    else { s.box(i + a - half * 0.42, j + at - 0.8, up, half * 0.3, 1.6, 5, w); gable(s, i + a - half * 0.42 - 1, j + at - 0.8, up + 5, half * 0.3 + 1, 1.6, 3, 'x', roof, wall, 0.2); }
  }
}
/** Pointed or round gateway painted on a wall. */
const gated = (base: Tex, at: number, w: number, h: number, trim: number, dark = 0x2a221b): Tex => (u, q, W, H) => opening(u, q, at, { b: 0, t: h, w, arch: 1, glass: dark }, trim) || base(u, q, W, H);

/** Crag with sheer flanks and a flat top at height `top`; half sizes a, b round (ci, cj). */
function crag(s: Scene, ci: number, cj: number, a: number, b: number, top: number, c: number, o: { grass?: number; steep?: number; seed?: number; flat?: number; pow?: number } = {}) {
  const seed = o.seed ?? 3;
  const st = o.steep ?? 0.3;
  const hf = (i: number, j: number) => {
    const d = (Math.abs((i - ci) / a) ** 2.6 + Math.abs((j - cj) / b) ** 2.6) ** (1 / 2.6) + (vn(i / 6, j / 6, seed) - 0.5) * 0.18 + (vn(i / 2, j / 2, seed + 1) - 0.5) * 0.06;
    if (d >= 1) return 0;
    const t = Math.min(1, (1 - d) / st);
    // cliffs broken by ledges
    const e = t ** (o.pow ?? 0.8);
    return t >= 1 ? top : top * (0.75 * e + (0.25 * F(e * 4 + vn(i / 3, j / 3, seed + 2) * 0.8)) / 4.8);
  };
  s.terrain(0, 0, 80, 80, 1, hf, rock(c, { grass: o.grass ?? 0x6f9148, flat: o.flat ?? 0.74, bed: 5 }));
  return hf;
}
/** Rough shore rocks round a footprint standing in the sea. */
function reef(s: Scene, i0: number, j0: number, a: number, b: number, c = 0x8a7f6c, z = 4) {
  const hf = (i: number, j: number) => {
    const d = Math.min(i - i0, j - j0, i0 + a - i, j0 + b - j) + (vn(i / 4, j / 4, 5) - 0.5) * 5;
    return d < 0 ? 0 : Math.min(z, 1.2 + d * 1.6 + vn(i, j, 6) * 1.6);
  };
  s.terrain(0, 0, 80, 80, 1, hf, rock(c, { grass: 0x7d9450, flat: 0.97, bed: 2.5 }));
}
function wood(s: Scene, n: number, area: [number, number, number, number], z: (i: number, j: number) => number, seed: number, kind: 'fir' | 'leaf' = 'leaf', avoid?: (i: number, j: number) => boolean) {
  for (let k = 0; k < n; k++) {
    const i = area[0] + rnd(k, 1, seed) * area[2];
    const j = area[1] + rnd(k, 2, seed) * area[3];
    if (avoid?.(i, j)) continue;
    if (kind === 'fir') conifer(s, i, j, z(i, j) - 1, 1.7, 15 + rnd(k, 3, seed) * 8, 0x35603a, k);
    else tree(s, i, j, z(i, j) - 1, 1.6 + rnd(k, 3, seed) * 0.9, [0x5f8f3e, 0x76993f, 0x4f7d3a][k % 3], k + seed);
  }
}
const ground = (s: Scene, c = 0x7fa653, z = 1) => s.box(0, 0, 0, 80, 80, z, sh(c, 0.7), lawn(c));
const court = (s: Scene, pts: Pt[], z: number, c = 0xc9bda3) => s.face(pts.map(([i, j]) => [i, j, z]), paving(c, 1.8));

// ---------------------------------------------------------------- the places

const neuschwanstein: Build = (s, c, roof) => {
  // Alps behind, the castle strung out along its wooded crag
  s.terrain(-10, -14, 84, 34, 1.5, peaks([[12, -4, 34, 190], [46, -6, 30, 150], [30, 2, 22, 90], [66, 0, 16, 60]], 5), alp(0x8f8f90, 0x3f6244, 118));
  const top = 40;
  const hf = crag(s, 40, 46, 39, 25, top, 0x9d9484, { steep: 0.42, grass: 0x55803f, flat: 0.55 });
  const st = ashlar(c, 5, 3, 1.8, 0.05);
  const rf = slate(roof, 3);
  const trim = 0xffffff;
  const z = top - 2;
  // the Palas: tall and narrow, five storeys, gable toward the sun
  const rows: Row[] = [{ b: 5, t: 10, w: 0.4 }, { b: 14, t: 20, w: 0.45, arch: 1 }, { b: 24, t: 30, w: 0.45, arch: 1 }, { b: 34, t: 41, w: 0.5, arch: 1 }, { b: 45, t: 53, w: 0.55, arch: 1 }];
  hall(s, 8, 38, z, 30, 12, 58, 20, st, rf, { rows, pitch: 2.5, trim, axis: 'x', dormers: 4 });
  s.box(24, 50, z, 5, 2, 46, windows(st, 2.4, rows.slice(1, 4), trim));
  hip(s, 24, 50, z + 46, 5, 2, 7, rf, 1);
  turret(s, 8.5, 50, z, 2, 66, st, { slits: [12, 28, 44, 58], roof: 20, rc: rf, gallery: 3 });
  turret(s, 38, 50, z, 2, 64, st, { slits: [12, 28, 44], roof: 20, rc: rf, gallery: 3 });
  // the great northern stair tower and the square tower
  turret(s, 31, 36.5, z, 3.3, 96, st, { slits: [66, 78, 88], roof: 26, rc: rf, gallery: 4, gold: true });
  turret(s, 33.5, 34.5, z + 60, 1.4, 48, st, { roof: 16, rc: rf });
  hall(s, 38, 40, z, 13, 7, 34, 10, st, rf, { pitch: 2.4, trim, rows: rows.slice(0, 3) });
  keep(s, 48, 37, z, 6, 6, 58, windows(st, 3, [{ b: 34, t: 40, arch: 1, w: 0.5 }, { b: 46, t: 53, arch: 1, w: 0.5 }], trim), { machicol: true });
  turret(s, 52, 39, z + 58, 1.6, 16, st, { roof: 14, rc: rf });
  // knights' house along the court and the red brick gatehouse
  hall(s, 40, 52, z - 1, 17, 5, 27, 9, st, rf, { pitch: 2.2, trim, rows: rows.slice(0, 2), dormers: 3 });
  curtain(s, 56, 44, 66, 44, z - 2, 16, st, 1.6);
  const red = brick(0xb5654a, 4);
  s.box(64, 43, z - 6, 9, 13, 26, [windows(red, 2.6, [{ b: 14, t: 19, w: 0.45 }], 0xeee6d4), gated(windows(red, 3, [{ b: 17, t: 22, w: 0.45 }], 0xeee6d4), 6.5, 1.8, 12, 0xeee6d4)]);
  gable(s, 64, 43, z + 20, 9, 13, 9, 'y', rf, red);
  for (const j of [43.4, 55.6]) turret(s, 73, j, z - 6, 1.8, 36, red, { slits: [18, 28], roof: 13, rc: rf });
  // forest on the slopes
  wood(s, 46, [2, 56, 74, 20], hf, 4, 'fir', (i, j) => j < 58);
  wood(s, 12, [60, 22, 18, 20], hf, 8, 'fir');
};

const montStMichel: Build = (s, c, roof) => {
  // the granite mount, ringed by ramparts, streets winding up to the abbey
  const hf = (i: number, j: number) => {
    const d = Math.hypot(i - 40, j - 40) / 37 + (vn(i / 6, j / 6, 3) - 0.5) * 0.12;
    return d > 1 ? 0 : Math.min(74, 3 + 88 * (1 - d) ** 1.05 + (vn(i / 2.4, j / 2.4, 4) - 0.5) * 5 * (1 - d));
  };
  s.terrain(0, 0, 80, 80, 1, hf, rock(0x8d8577, { grass: 0x5f8443, flat: 0.44, bed: 5 }));
  const st = ashlar(c, 5, 2.8, 1.6, 0.1);
  const pale = ashlar(sh(c, 1.14), 6, 2.8, 1.6, 0.08);
  const rf = slate(roof, 3);
  const rim: Pt[] = [];
  for (let k = 0; k < 15; k++) { const a = (k / 15) * Math.PI * 2; rim.push([40 + Math.cos(a) * 33.5, 40 + Math.sin(a) * 33.5]); }
  ring(s, rim, 0, 15, st);
  rim.forEach(([i, j], k) => { if (k % 2 === 0) turret(s, i, j, 0, 2.7, 19, st, { slits: [10], roof: k % 4 ? 0 : 9, rc: rf }); });
  // three rings of houses climbing the slope
  const walls = [0xe6dcc8, 0xd8cbb0, 0xcfc3ad, 0xefe6d6];
  for (const [r, n, off] of [[28.5, 26, 0], [24, 20, 0.5], [19.8, 14, 0.2]] as const)
    for (let k = 0; k < n; k++) {
      const a = ((k + off) / n) * Math.PI * 2;
      const [i, j] = [40 + Math.cos(a) * r, 40 + Math.sin(a) * r];
      if (i + j < 52 || rnd(k, r, 5) > 0.86) continue;
      const w = 4 + rnd(k, r) * 1.6;
      const base = hf(i, j);
      hall(s, i - w / 2, j - 2, base - 5, w, 4, 13 + rnd(k, r, 2) * 5, 7, k % 3 ? plaster(walls[(k + F(r)) % 4], k) : st, k % 5 ? rf : slate(0x7a5a48, k), { axis: rnd(k, r, 3) > 0.5 ? 'x' : 'y', pitch: 1.9, rows: [{ b: 7, t: 11, w: 0.36 }], trim: 0x8a7f70 });
    }
  wood(s, 18, [16, 44, 52, 26], hf, 6, 'leaf', (i, j) => { const d = Math.hypot(i - 40, j - 40); return d > 22 || d < 15; });
  // the abbey: sheer buttressed walls (the Marvel), the church and its needle spire
  const z = 58;
  const butt: Tex = (u, q, W, H) => (mod(u, 3.4) < 0.9 ? sh(sh(c, 1.16), mod(q, 2.8) < 0.5 ? 0.86 : 1) : opening(mod(u, 3.4), q, 2.15, { b: 14, t: 24, w: 0.5, arch: 2 }, sh(c, 1.25)) || opening(mod(u, 3.4), q, 2.15, { b: 30, t: 37, w: 0.42, arch: 2 }, sh(c, 1.25)) || pale(u, q, W, H));
  s.box(27, 30, z - 22, 26, 22, 42, butt, 0xa9a08e);
  hall(s, 28, 45, z + 20, 13, 6.5, 6, 9, pale, rf, { rows: [], axis: 'x' });
  hall(s, 45.5, 31, z + 18, 7, 13, 9, 10, pale, rf, { rows: [{ b: 2, t: 7, w: 0.4, arch: 2 }], axis: 'y' });
  hall(s, 27, 35, z + 20, 26, 7, 20, 13, pale, rf, { rows: [{ b: 6, t: 16, w: 0.5, arch: 2 }], pitch: 2.4, trim: 0xe8e0d0 });
  hall(s, 36.5, 30, z + 20, 7, 18, 20, 13, pale, rf, { rows: [{ b: 6, t: 16, w: 0.6, arch: 2 }], pitch: 3, axis: 'y', trim: 0xe8e0d0 });
  s.lathe(53, 38.5, z + 18, [[3.4, 0], [3.4, 18], [3.7, 18.5], [0.2, 28]], (az, q) => (q > 18.4 ? rf(az * 20, q, 9, 9) : mod(az * 16, 1) > 0.35 && mod(az * 16, 1) < 0.65 && q > 5 && q < 14 ? 0x3b4658 : sh(c, 1.14)), { seg: 16 });
  keep(s, 37.4, 36, z + 48, 5.2, 5.2, 20, windows(pale, 2.4, [{ b: 5, t: 16, w: 0.5, arch: 2 }], 0xe8e0d0), {});
  for (const [i, j] of [[37.4, 36], [42.6, 36], [37.4, 41.2], [42.6, 41.2]] as const) s.lathe(i, j, z + 68, [[0.7, 0], [0.1, 13]], () => sh(c, 1.1), { seg: 6 });
  s.lathe(40, 38.6, z + 68, [[2.6, 0], [1.5, 20], [0.15, 56]], (az, q, r) => slate(roof, 6)(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 });
  finial(s, 40, 38.6, z + 122, 8);
  // the causeway gate on the shore side
  s.box(56, 66, 0, 9, 7, 20, gated(st, 4.5, 1.4, 11, 0xd8cfbd), 0xa9a08e);
  for (let k = 0; k < 14; k++) folk(s, 48 + k * 1.9, 77 - k * 0.6, 0.5, k);
};

const edinburgh: Build = (s, c, roof) => {
  const top = 46;
  const hf = crag(s, 40, 40, 40, 38, top, 0x7a7063, { steep: 0.4, grass: 0x64894a, flat: 0.62, pow: 0.62 });
  const st = rubble(c, 5);
  const dress = ashlar(sh(c, 1.08), 7, 2.8, 1.6, 0.12);
  const rf = slate(roof, 3);
  const z = top - 3;
  const wallTop: Pt[] = [[13, 22], [30, 13], [56, 14], [67, 26], [68, 52], [56, 66], [30, 66], [14, 56]];
  court(s, wallTop, z + 6, 0xa8a08f);
  ring(s, wallTop, z - 14, 25, st);
  // the Half Moon Battery facing the esplanade, guns on top
  s.lathe(60, 42, z - 18, [[12.6, 0], [12, 30]], (az, q) => dress(az * 75, q, 75, 30), { seg: 40, from: -0.23, to: 0.3 });
  s.lathe(60, 42, z + 12, [[12, 0], [0, 0.01]], (_a, _q) => 0xa39b8a, { seg: 40 });
  s.lathe(60, 42, z + 12, [[12, 0], [12, 4]], (az, q) => dress(az * 75, q, 75, 4), { seg: 60, from: -0.23, to: 0.3, cut: (az, q) => q > 1 && mod(az * 30, 1) < 0.35 });
  for (let k = 0; k < 6; k++) { const a = -0.9 + k * 0.42; s.line([60 + Math.cos(a) * 9, 42 + Math.sin(a) * 9, z + 14], [60 + Math.cos(a) * 11.6, 42 + Math.sin(a) * 11.6, z + 14.5], 0x25282c, 3); }
  // Crown Square: palace with its octagonal clock turret, great hall, war memorial
  const zz = z + 6;
  hall(s, 34, 18, zz, 20, 8, 25, 10, dress, rf, { pitch: 2.6, trim: 0xbdb5a4 });
  hall(s, 24, 34, zz, 8, 20, 22, 11, dress, rf, { axis: 'y', pitch: 2.8, trim: 0xbdb5a4, rows: [{ b: 6, t: 16, w: 0.55, arch: 2 }] });
  hall(s, 36, 46, zz, 18, 8, 26, 11, dress, rf, { pitch: 3, trim: 0xbdb5a4, rows: [{ b: 4, t: 8, w: 0.4 }, { b: 13, t: 23, w: 0.6 }] });
  hall(s, 48, 28, zz, 8, 20, 36, 9, dress, rf, { axis: 'y', pitch: 2.7, trim: 0xc9c1b0 });
  keep(s, 47.5, 25, zz, 6, 6, 46, windows(dress, 3, [{ b: 22, t: 28, w: 0.45 }, { b: 34, t: 40, w: 0.45 }], 0xc9c1b0));
  turret(s, 56.6, 36, zz, 2.6, 52, dress, { sides: 8, slits: [18, 32, 42] });
  s.lathe(56.6, 36, zz + 52, [[2.4, 0], [1.9, 5], [0.4, 8]], (az) => (mod(az * 8, 1) < 0.2 ? 0x9a917f : 0xb9b09e), { seg: 8 });
  s.line([56.6, 36, zz + 58], [56.6, 36, zz + 76], 0xc8ccd0, 1);
  s.wall(56.6, 36, 60.6, 36, zz + 69, zz + 76, (u, q) => (Math.abs(q - 3.5 - (u - 2) * 1.5) < 0.8 || Math.abs(q - 3.5 + (u - 2) * 1.5) < 0.8 ? 0xffffff : 0x1f5fa8));
  // St Margaret's Chapel on the summit and the old barracks lower down
  hall(s, 26, 22, zz, 7, 4.5, 9, 5, st, rf, { rows: [{ b: 3, t: 7, w: 0.3, arch: 1 }] });
  hall(s, 16, 48, zz - 4, 7, 12, 26, 8, dress, rf, { axis: 'y', pitch: 2, trim: 0xbdb5a4 });
  keep(s, 60, 57, z - 20, 7, 7, 32, gated(st, 3.5, 1.6, 11, 0xa89f8c));
  for (let k = 0; k < 7; k++) folk(s, 57 + rnd(k, 1) * 8, 36 + rnd(k, 2) * 14, z + 12, k);
  wood(s, 22, [6, 56, 70, 22], hf, 5, 'leaf', (i, j) => hf(i, j) > 22 || hf(i, j) < 1);
};

/** Chambord: a white square keep with four fat round towers and a forest of chimneys on the roof. */
const chambord: Build = (s, c, roof) => {
  ground(s, 0x86ad5a);
  s.box(3, 3, 0, 74, 74, 1.6, 0x4f86a8, ripples(0x4f8fb4));
  s.box(6, 6, 0, 68, 68, 4, ashlar(0xcfc6b2, 3), paving(0xd9cfb8));
  const st = ashlar(c, 5, 3.2, 2, 0.04);
  const rf = slate(roof, 3);
  const T = 0xfaf6ec;
  const rows: Row[] = [{ b: 4, t: 10, w: 0.5 }, { b: 15, t: 22, w: 0.55 }, { b: 27, t: 34, w: 0.55 }];
  const face = windows(framed(st, T, 2, 2.6, 0), 3, rows, T, { pilaster: 2 });
  // low outer range
  for (const [i, j, a, b] of [[8, 8, 64, 5], [8, 13, 5, 54], [67, 13, 5, 54]] as const) { s.box(i, j, 4, a, b, 22, windows(framed(st, T, 2, 2, 0), 3, rows.slice(0, 2), T)); hip(s, i, j, 26, a, b, 8, rf); }
  for (const [i, j] of [[10, 10], [70, 10], [10, 66], [70, 66]] as const) turret(s, i, j, 4, 5, 24, (u, q, W, H) => (Math.abs(q - 12) < 0.6 ? T : st(u, q, W, H)), { slits: [4, 15], glass: 0x3f4d5f, roof: 24, rc: rf });
  // the keep
  s.box(24, 26, 4, 32, 32, 42, face, 0xd9cfb8);
  for (const [i, j] of [[24, 26], [56, 26], [24, 58], [56, 58]] as const) {
    turret(s, i, j, 4, 6, 44, (u, q, W, H) => (Math.abs(q - 12.5) < 0.6 || Math.abs(q - 24.5) < 0.6 ? T : st(u, q, W, H)), { slits: [5, 16, 28], glass: 0x3f4d5f, gallery: 2.5, roof: 34, rc: rf });
    s.lathe(i, j, 80, [[1.3, 0], [1.3, 7], [1.7, 7.5], [0.2, 13]], (az, q) => (q < 7 && mod(az * 8, 1) > 0.4 ? 0x55606d : T), { seg: 8 });
    finial(s, i, j, 92, 4, 0xe9e4d6);
  }
  hip(s, 28, 30, 46, 24, 24, 26, rf, 7, 0, 0xd9cfb8);
  // chimneys and dormers crowding the terraces
  for (let k = 0; k < 22; k++) {
    const i = 27 + rnd(k, 1) * 25;
    const j = 29 + rnd(k, 2) * 27;
    const h = 24 + rnd(k, 3) * 14;
    s.box(i, j, 46, 1.6, 1.4, h, (u, q) => (mod(q, 8) < 1.2 ? 0x59636f : mod(u, 0.8) < 0.25 ? sh(c, 0.9) : T), 0x4a4f57);
    s.box(i - 0.2, j - 0.2, 46 + h, 2, 1.8, 1.5, T);
  }
  for (const [i, j] of [[30, 56], [38, 56.4], [46, 56], [54.4, 34], [54.6, 42], [54.4, 50]] as const) {
    s.box(i, j, 46, 2.6, 2.2, 11, windows(st, 2.4, [{ b: 3, t: 9, w: 0.6 }], T));
    gable(s, i, j, 57, 2.6, 2.2, 7, j > 55 ? 'y' : 'x', rf, T, 0.2);
  }
  // the lantern over the double stair
  s.lathe(40, 42, 70, [[3.4, 0], [3.2, 16], [3.8, 16.5], [2, 22], [1.7, 32], [2.1, 32.6], [0.2, 44]], (az, q) => ((q > 3 && q < 13) || (q > 23 && q < 30) ? (mod(az * 8, 1) > 0.4 ? 0x46525f : T) : mod(q, 8) < 0.8 ? sh(c, 0.86) : T), { seg: 16 });
  finial(s, 40, 42, 113, 7);
  s.wall(37, 58.05, 43, 58.05, 4, 18, (u, q) => (Math.abs(u - 3) < 1.4 && q < 9 ? 0x3a3027 : T));
  for (let k = 0; k < 12; k++) folk(s, 30 + rnd(k, 1) * 24, 62 + rnd(k, 2) * 10, 4, k);
};

/** Pena: a yellow and red fantasy on a mossy peak, onion domes, a clock tower and a drawbridge gate. */
const pena: Build = (s, c, roof) => {
  const top = 38;
  const hf = crag(s, 40, 42, 40, 34, top, 0x8d8676, { steep: 0.5, grass: 0x4f7d3a, flat: 0.4 });
  const yel = plaster(c, 4);
  const red = plaster(roof, 6);
  const W = 0xf4ead2;
  const z = top - 2;
  const stone = rubble(0xb9ab90, 3);
  ring(s, [[14, 34], [40, 24], [66, 32], [67, 58], [40, 64], [15, 58]], z - 12, 18, stone);
  court(s, [[14, 34], [40, 24], [66, 32], [67, 58], [40, 64], [15, 58]], z + 3);
  // red monastery side with the clock tower
  s.box(14, 34, z, 22, 16, 30, windows(framed(red, W, 2, 2, 0), 3, [{ b: 5, t: 11, w: 0.5, arch: 1 }, { b: 17, t: 24, w: 0.5, arch: 1 }], W), 0xc9b48a);
  keep(s, 20, 36, z + 30, 7, 7, 30, (u, q, a, h) => { const d = Math.hypot(u - a / 2, (q - 21) / ZP); return d < 1.7 ? (d > 1.4 ? W : d < 0.3 ? 0x222222 : 0xf5f1e6) : windows(framed(red, W, 0, 1.5, 0.5), 3.5, [{ b: 5, t: 12, w: 0.6, arch: 1 }], W)(u, q, a, h); });
  s.lathe(23.5, 39.5, z + 60, [[2.6, 0], [2.6, 7], [3, 7.5], [2.3, 12], [0.3, 17]], (az, q) => (q < 7 && mod(az * 8, 1) > 0.45 ? 0x4a3a30 : q > 7.4 ? sh(roof, 1.05) : W), { seg: 16 });
  finial(s, 23.5, 39.5, z + 76, 6);
  // the yellow palace: broad round tower with a gilded dome, arcaded terrace, Moorish onion minarets
  s.box(38, 30, z, 24, 20, 34, windows(framed(yel, W, 2, 3, 0.4), 3.2, [{ b: 5, t: 13, w: 0.6, arch: 1 }, { b: 19, t: 27, w: 0.6, arch: 1, hood: 1 }], W), 0xd9c49a);
  for (let k = 0; k < 9; k++) s.box(38 + k * 2.7, 49.4, z + 34, 1.4, 0.6, 3, yel);
  for (let k = 0; k < 7; k++) s.box(61.4, 30 + k * 2.8, z + 34, 0.6, 1.4, 3, yel);
  turret(s, 58, 50, z - 8, 6.5, 56, (u, q, a, h) => (mod(q, 19) < 1.2 ? W : yel(u, q, a, h)), { slits: [18, 34, 46], glass: 0x4a4038, gallery: 3 });
  cupola(s, 58, 50, z + 51, 4.6, 14, 0xd9b23c, { ribs: 16 });
  finial(s, 58, 50, z + 64, 7);
  for (const [i, j, r, h] of [[39, 50, 1.7, 54], [47, 31, 2.2, 62], [61.5, 31, 1.7, 50], [14.6, 50, 1.6, 44]] as const) {
    turret(s, i, j, z, r, h, i < 20 ? red : yel, { slits: [22, 36], gallery: 2 });
    cupola(s, i, j, z + h + 2, r + 0.4, 10, 0xc9a24a, { bulb: 0.5, ribs: 10 });
    finial(s, i, j, z + h + 11, 5);
  }
  // the arcade between the halves and the blue tiled gate
  s.wall(27, 58, 50, 58, z + 3, z + 17, (u, q) => (opening(mod(u, 3.8), q, 1.9, { b: 0, t: 11, w: 1.25, arch: 1, glass: 0x6a4a30 }, W) || yel(u, q, 1, 1)));
  s.box(27, 53, z + 3, 23, 5, 14, yel, paving(0xc9774a, 1.4));
  s.box(50, 58, z - 10, 8, 7, 34, [(u, q, a, h) => gated((x, y) => (y > 16 && (F(x * 2) + F(y / 2)) % 2 ? 0x4f7fb0 : 0xe6dcc0), 4, 1.7, 15, W)(u, q, a, h), yel], 0xd9c49a);
  for (let k = 0; k < 4; k++) turret(s, 50 + (k % 2) * 8, 58 + F(k / 2) * 7, z + 20, 0.9, 8, yel, { roof: 6, rc: clay(roof) });
  wood(s, 40, [4, 58, 72, 20], hf, 3, 'leaf', (_i, j) => j < 66);
  wood(s, 16, [66, 24, 14, 34], hf, 9, 'fir');
};

/** Fisherman's Bastion: seven white conical towers over arcaded terraces and grand stairs. */
const fishermansBastion: Build = (s, c, roof) => {
  const st = ashlar(c, 5, 2.8, 1.6, 0.05);
  const lower = ashlar(0xcdbfa2, 7, 3.4, 2, 0.12);
  const rf = slate(mix(c, roof, 0.3), 3);
  const D = 0x6b6152;
  // hillside terrace
  s.box(2, 12, 0, 76, 46, 30, lower, paving(0xd6cbb4));
  s.box(2, 58, 0, 22, 8, 20, lower, lawn(0x6f9a4a));
  s.box(54, 58, 0, 24, 8, 20, lower, lawn(0x6f9a4a));
  // the grand stair
  for (let k = 0; k < 15; k++) s.box(30, 58 + k * 1.3, 0, 18, 1.3, 30 - k * 2, sh(c, 0.88), sh(c, 1.02));
  for (const i of [28, 48]) s.box(i, 58, 0, 2, 20, 12, lower, 0xe6decb);
  const arcade: Tex = (u, q, W, H) => opening(mod(u, 3.6), q, 1.8, { b: 0, t: 13, w: 1.2, arch: 1, glass: D }, sh(c, 1.06)) || (q > H - 1.4 ? sh(c, 1.08) : st(u, q, W, H));
  const gallery = (i: number, j: number, a: number, b: number) => {
    s.box(i, j, 30, a, b, 18, arcade, paving(0xddd2bc, 1.4));
    for (let k = 0; k < (a > b ? a : b) / 2.2; k++) s.box(a > b ? i + k * 2.2 : i + a - 0.6, a > b ? j + b - 0.6 : j + k * 2.2, 48, a > b ? 1.2 : 0.6, a > b ? 0.6 : 1.2, 3, st);
  };
  gallery(6, 50, 24, 6);
  gallery(48, 50, 26, 6);
  gallery(70, 16, 6, 34);
  const cone = (i: number, j: number, r: number, h: number, rh: number) => {
    turret(s, i, j, 30, r, h, st, { slits: [h * 0.35, h * 0.68], glass: D, gallery: 2.5, roof: rh, rc: rf });
    s.lathe(i, j, 30 + h - 9, [[r + 0.02, 0], [r + 0.02, 5]], (az) => (mod(az * r * 5, 1) > 0.45 ? D : sh(c, 1.06)), { seg: 24 });
  };
  cone(8, 52, 4.2, 30, 26);
  cone(28, 53, 3.2, 24, 22);
  cone(39, 44, 6.6, 46, 38);
  cone(50, 53, 3.2, 24, 22);
  cone(73, 52, 4.2, 32, 28);
  cone(73, 32, 3.2, 26, 22);
  cone(73, 17, 3.8, 30, 25);
  // St Stephen on horseback in front of Matthias Church's tiled roof and spire
  s.box(18, 30, 30, 5, 3, 9, st);
  s.lathe(20.5, 31.5, 39, [[1.6, 0], [1.2, 4], [0.5, 8], [0.7, 10], [0, 11.5]], () => 0x5d8a72, { seg: 10 });
  hall(s, 12, 16, 30, 34, 10, 26, 18, st, (u, q) => { const d = mod(F(u * 0.7) + F(q / 3), 4); return [0xb5532f, 0xe0b04a, 0x3f7a5a, 0xb5532f][d]; }, { pitch: 4, rows: [{ b: 6, t: 20, w: 0.8, arch: 2 }], trim: 0xffffff });
  keep(s, 46, 18, 30, 7, 7, 48, windows(st, 3, [{ b: 12, t: 24, w: 0.5, arch: 2 }, { b: 32, t: 44, w: 0.5, arch: 2 }], 0xffffff));
  s.lathe(49.5, 21.5, 78, [[3.2, 0], [2.2, 12], [0.2, 48]], (az, q) => (mod(az * 8, 1) < 0.12 ? 0xffffff : sh(c, q % 6 < 1 ? 0.86 : 0.98)), { seg: 8 });
  finial(s, 49.5, 21.5, 125, 6);
  for (let k = 0; k < 16; k++) folk(s, 31 + rnd(k, 1) * 16, 60 + rnd(k, 2) * 16, 30 - (rnd(k, 2) * 16 + 2) * 1.54 + 1, k);
  tree(s, 10, 62, 20, 2.4, 0x5f8f3e, 3);
  tree(s, 66, 62, 20, 2.4, 0x76993f, 5);
};

/** Peleş: half timbered fairy-tale palace below the Carpathian firs. */
const peles: Build = (s, c, roof) => {
  s.terrain(-8, -12, 86, 34, 1.5, peaks([[14, -4, 34, 150], [48, -8, 36, 178], [72, 2, 18, 80]], 9), alp(0x8a8a88, 0x365c3b, 140));
  ground(s, 0x74a04c);
  s.box(6, 56, 0, 66, 14, 8, ashlar(0xb9ab90, 4), lawn(0x7fae52));
  const st = ashlar(c, 5, 2.8, 1.7, 0.06);
  const pl = plaster(c, 6);
  const beam = 0x5d4030;
  const tim: Tex = (u, q, W, H) => (mod(u, 1.7) < 0.35 || mod(q, 8) < 1 || Math.abs(mod(u, 1.7) * 4.6 - mod(q, 8)) < 0.7 ? beam : pl(u, q, W, H));
  const rf = slate(roof, 3);
  const T = 0xf4ecda;
  const wall = band(st, 24, 80, tim);
  const rows: Row[] = [{ b: 4, t: 10, w: 0.5 }, { b: 14, t: 21, w: 0.5, arch: 1 }, { b: 27, t: 32, w: 0.5 }];
  hall(s, 12, 34, 4, 44, 14, 36, 17, wall, rf, { rows, pitch: 3, trim: T, dormers: 6 });
  hall(s, 14, 40, 4, 10, 16, 38, 17, wall, rf, { rows, pitch: 3, trim: T, axis: 'y' });
  hall(s, 44, 30, 4, 14, 26, 34, 16, wall, rf, { rows, pitch: 3, trim: T, axis: 'y', dormers: 3 });
  hall(s, 58, 34, 4, 10, 12, 24, 12, st, rf, { rows: rows.slice(0, 2), pitch: 3, trim: T });
  keep(s, 32, 30, 4, 7, 7, 74, windows(band(st, 52, 80, tim), 3, [{ b: 40, t: 46, w: 0.5 }, { b: 62, t: 68, w: 0.5 }], T), { roof: 0.1, rc: rf });
  s.lathe(35.5, 33.5, 78, [[4.8, 0], [2.6, 10], [1.4, 14], [0.2, 48]], (az, q, r) => rf(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 });
  for (const [x, y] of [[32, 30], [39, 30], [32, 37], [39, 37]] as const) turret(s, x, y, 68, 0.9, 12, pl, { roof: 13, rc: rf });
  finial(s, 35.5, 33.5, 125, 7);
  turret(s, 24.5, 56, 4, 2.6, 46, wall, { slits: [12, 24, 36], glass: 0x3b4a5e, roof: 24, rc: rf, gold: true });
  turret(s, 58.5, 56, 4, 2.4, 40, wall, { slits: [12, 24], glass: 0x3b4a5e, roof: 22, rc: rf, gold: true });
  // Italian terraces: balustrades, statues, fountain
  for (let k = 0; k < 10; k++) { s.box(8 + k * 6.6, 69, 8, 1, 1, 4, 0xe8e0cc); s.lathe(8.5 + k * 6.6, 69.5, 12, [[0.5, 0], [0.4, 3], [0.2, 5], [0, 6]], () => 0xefe9da, { seg: 6 }); }
  s.wall(8, 69.6, 70, 69.6, 8, 10.6, 0xe8e0cc, { cut: (u, q) => q < 2 && mod(u, 0.75) > 0.35 });
  s.lathe(40, 62, 8, [[3.6, 0], [3.6, 1.6]], () => 0xd8cfb8);
  s.lathe(40, 62, 9.4, [[3.2, 0], [0, 0.01]], () => 0x6fb0d0);
  wood(s, 26, [0, 18, 78, 14], () => 1, 4, 'fir', (i) => i > 28 && i < 40);
  wood(s, 9, [70, 40, 9, 36], () => 1, 7, 'fir');
};

/** Generic crag fortress in tawny stone; the plan varies with the place. */
interface Fort {
  rockC?: number; top?: number; rockSize?: [number, number]; steep?: number; grass?: number;
  ring: Pt[]; h: number; towers?: [number, number, number, number, ('r' | 's' | 'd' | 'c')?][];
  halls?: [number, number, number, number, number, number][];
  town?: number; extra?: (s: Scene, z: number, mat: Tex, c: number, roof: number, hf: (i: number, j: number) => number) => void;
  sea?: boolean; plain?: Tex; walk?: number;
}
const fort = (o: Fort): Build => (s, c, roof) => {
  let hf: (i: number, j: number) => number = () => 1;
  let z = 1;
  if (o.top) {
    hf = crag(s, 40, 40, o.rockSize?.[0] ?? 39, o.rockSize?.[1] ?? 37, o.top, o.rockC ?? 0x9c8a6c, { steep: o.steep ?? 0.4, grass: o.grass ?? 0x8c9a58, flat: o.grass ? 0.6 : 0.8 });
    z = o.top - 3;
  } else if (o.sea) {
    reef(s, 1, 1, 78, 78);
    z = 3;
  } else ground(s, o.grass ?? 0x7fa653);
  const mat = o.plain ?? rubble(c, 5);
  const trim = sh(c, 1.18);
  const rf = clay(roof, 3);
  court(s, o.ring, z + (o.top ? 5 : 2), sh(c, 1.04));
  // houses inside go first; the depth buffer sorts them out
  for (const [i, j, a, b, h, rh] of o.halls ?? []) hall(s, i, j, z + 2, a, b, h, rh, rh > 11 ? ashlar(sh(c, 1.05), 4) : plaster(sh(c, 1.08), i), rf, { trim });
  ring(s, o.ring, z - (o.top ? 10 : 0), o.h + (o.top ? 10 : 0), mat, false, o.walk ?? sh(c, 0.98));
  const drop = o.top ? 12 : 0;
  for (const [i, j, r, h, kind] of o.towers ?? []) {
    if (kind === 's') keep(s, i - r, j - r, z - drop, r * 2, r * 2, h + drop, windows(mat, 4, [{ b: h + drop - 13, t: h + drop - 7, w: 0.36, arch: 1 }], trim));
    else if (kind === 'd') { turret(s, i, j, z - drop, r, h + drop, mat, { slits: [h + drop - 12] }); cupola(s, i, j, z + h, r * 0.7, r * 2.6, 0x9a8a6a); }
    else turret(s, i, j, z - drop, r, h + drop, mat, { slits: [h * 0.45 + drop, h * 0.8 + drop], roof: kind === 'c' ? r * 4.4 : 0, rc: rf });
  }
  o.extra?.(s, z, mat, c, roof, hf);
};
const flagpole = (s: Scene, i: number, j: number, z: number, h: number, colour: (u: number, q: number) => number) => {
  s.line([i, j, z], [i, j, z + h], 0xd5d9dc, 1);
  s.wall(i, j, i + 4, j, z + h - 6, z + h, colour);
};
const turk = (u: number, q: number) => (Math.hypot(u - 1.6, (q - 3) / ZP) < 0.75 && Math.hypot(u - 1.95, (q - 3) / ZP) > 0.55 ? 0xffffff : Math.hypot(u - 2.7, (q - 3) / ZP) < 0.25 ? 0xffffff : 0xe30a17);

const PLACES: Record<string, Build> = {
  neuschwanstein, montStMichel, edinburgh, chambord, pena, fishermansBastion, pelesCastle: peles,
  // the Bosphorus fortress: three huge round towers, walls stepping down the green slope to the water
  rumeliHisari: (s, c, roof) => {
    const hill = (i: number, j: number) => { const t = Math.max(0, Math.min(1, (72 - (i * 0.45 + j * 0.75)) / 62)); const e = Math.min(i, j, 80 - i, 80 - j) + (vn(i / 4, j / 4, 9) - 0.5) * 4; return Math.max(0, (2 + 56 * t ** 1.2 + (vn(i / 7, j / 7, 3) - 0.5) * 5 * t) * Math.min(1, Math.max(0, e) / 9) ** 0.6); };
    s.terrain(0, 0, 80, 80, 1.25, hill, rock(0x9a8a6c, { grass: 0x5f8f42, flat: 0.3 }));
    const st = rubble(c, 5);
    const pts: Pt[] = [[12, 14], [40, 10], [68, 22], [72, 58], [52, 70], [22, 62], [12, 14]];
    for (let k = 0; k + 1 < pts.length; k++) {
      const [a, b] = [pts[k], pts[k + 1]];
      const n = 7;
      for (let q = 0; q < n; q++) { // the wall climbs in steps
        const at = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const [u, v] = [at(q / n), at((q + 1) / n)];
        const lo = Math.min(hill(u[0], u[1]), hill(v[0], v[1]));
        curtain(s, u[0], u[1], v[0], v[1], lo - 6, 22 + Math.abs(hill(u[0], u[1]) - hill(v[0], v[1])), st, 1.7);
      }
      if (k % 2) turret(s, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, hill((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) - 5, 2.4, 27, st, { slits: [16] });
    }
    const big = (i: number, j: number, r: number, h: number) => {
      const z = hill(i, j) - 6;
      turret(s, i, j, z, r, h, st, { slits: [h * 0.4, h * 0.7] });
      turret(s, i, j, z + h, r * 0.62, 12, st, { roof: 12, rc: sheet(roof, 4) });
    };
    big(13, 15, 7, 50);
    big(66, 22, 6.4, 50);
    big(52, 66, 6.6, 54);
    turret(s, 71, 57, hill(71, 57) - 4, 3, 28, st, { slits: [14] });
    turret(s, 22, 61, hill(22, 61) - 4, 3, 28, st, { slits: [14] });
    s.box(38, 40, hill(38, 40) - 2, 3.4, 3.4, 13, st);
    s.lathe(39.7, 41.7, hill(38, 40) + 11, [[1.1, 0], [1, 13], [1.5, 14], [1.5, 16], [0.8, 16.2], [0.7, 21]], () => sh(c, 1.1), { seg: 12 }); // the lone minaret of the lost mosque
    flagpole(s, 66, 22, hill(66, 22) + 66, 22, turk);
    wood(s, 34, [16, 18, 48, 44], hill, 6, 'leaf', (i, j) => Math.hypot(i - 39, j - 41) < 6 || rnd(i, j) > 0.85);
    for (let k = 0; k < 4; k++) cypress(s, 26 + k * 9, 30 + (k % 2) * 14, hill(26 + k * 9, 30 + (k % 2) * 14), 1.1, 22, 0x3f6236, k);
  },
  bodrumCastle: fort({ sea: true, ring: [[8, 12], [40, 6], [70, 14], [74, 50], [58, 72], [24, 72], [6, 52]], h: 18, halls: [[20, 44, 14, 8, 12, 5], [42, 52, 12, 8, 11, 5]],
    towers: [[8, 13, 3.4, 26], [70, 15, 3.6, 26], [73, 50, 3.6, 24], [58, 71, 4.2, 26], [24, 71, 4, 26], [7, 52, 3.4, 24]], extra: (s, z, mat, c) => {
      // the inner ward on its knoll: English, French and Italian towers
      s.box(24, 18, z, 34, 26, 16, mat, paving(sh(c, 1.05)));
      const t = (i: number, j: number, a: number, h: number) => keep(s, i, j, z + 14, a, a, h, windows(mat, 3.6, [{ b: h - 13, t: h - 7, w: 0.4, arch: 1 }, { b: h - 26, t: h - 21, w: 0.36 }], sh(c, 1.2)));
      t(27, 21, 10, 50);
      t(42, 20, 9, 42);
      t(50, 34, 8, 32);
      flagpole(s, 32, 26, z + 64, 22, turk);
      wood(s, 16, [14, 48, 48, 18], () => z + 2, 5);
      for (const [i, j] of [[18, 40], [38, 48], [62, 40]] as const) cypress(s, i, j, z + 2, 1.2, 20);
    } }),
  ankaraCastle: fort({ top: 44, rockC: 0xa08d70, ring: [[16, 20], [44, 14], [66, 26], [66, 54], [46, 66], [20, 60]], h: 24, steep: 0.44, extra: (s, z, mat, c, roof, hf) => {
    // walls studded with prow-shaped bastions, old houses crowding the slope
    const P: Pt[] = [[16, 20], [44, 14], [66, 26], [66, 54], [46, 66], [20, 60]];
    P.forEach((a, k) => { const b = P[(k + 1) % 6]; const n = 3; for (let q = 0; q < n; q++) { const t = (q + 0.5) / n; const [i, j] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; s.prism([[i - 2.6, j - 2.6], [i + 2.6, j - 2.6], [i + 3.8, j + 3.8], [i - 2.6, j + 2.6]], z - 12, z + 28, mat, sh(c, 1.05)); } });
    keep(s, 18, 22, z, 11, 11, 44, mat);
    const rf = clay(0xb0573a, 4);
    for (let k = 0; k < 16; k++) { const i = 26 + (k % 5) * 8 + rnd(k, 1) * 2; const j = 28 + F(k / 5) * 9; if (i < 60) hall(s, i, j, z + 4, 6.4, 5.6, 11 + rnd(k, 2) * 4, 4.5, plaster([0xf0e6d2, 0xe6d3b0, 0xf5efe0][k % 3], k), rf, { trim: 0x7a5a3c, hip: true, pitch: 2, rows: [{ b: 5, t: 9, w: 0.36 }] }); }
    for (let k = 0; k < 13; k++) { const i = 10 + k * 5; const j = 71 + Math.sin(k) * 2; hall(s, i, j, Math.max(0, hf(i, j) - 4), 4.6, 4.6, 14, 4, plaster([0xe9d6b0, 0xd9a37a, 0xf0e6d2][k % 3], k), rf, { trim: 0x7a5a3c, hip: true, pitch: 1.8, rows: [{ b: 7, t: 11, w: 0.36 }] }); }
    flagpole(s, 23, 27, z + 48, 24, turk);
  } }),
  vanCastle: (s, c) => {
    // a mile-long limestone ridge with mud-brick walls along its spine
    const hf = (i: number, j: number) => { const d = Math.abs(j - 38 - Math.sin(i / 14) * 3) / (17 + vn(i / 9, 2, 4) * 5); const e = Math.min(1, Math.min(i, 80 - i) / 8 + 0.15); return d >= 1 ? 0 : (52 + 14 * vn(i / 12, 3, 8)) * e * Math.min(1, (1 - d) * 2.1) ** 0.6; };
    s.terrain(0, 0, 80, 80, 1, hf, rock(0xb3a283, { grass: 0xa3a066, flat: 0.86, bed: 6, tilt: 0.3 }));
    const mud = plaster(c, 5);
    const cut = ashlar(sh(c, 0.9), 6, 5, 2.6, 0.14);
    let prev: [number, number, number] | null = null;
    for (let i = 5; i <= 75; i += 7) {
      const j = 41 + Math.sin(i / 14) * 3;
      const z = hf(i, j) - 4;
      if (prev) curtain(s, prev[0], prev[1], i, j, Math.min(z, prev[2]) - 3, 20, i > 30 && i < 52 ? cut : mud, 2, true, sh(c, 1.05));
      if (i % 2) keep(s, i - 2.4, j - 2.4, z - 4, 4.8, 4.8, 28, i > 30 && i < 52 ? cut : mud);
      prev = [i, j, z];
    }
    keep(s, 30, 30, 50, 12, 9, 34, band(mud, 0, 12, cut));
    s.box(46, 29, 52, 9, 7, 13, mud, sh(c, 1.04));
    s.lathe(56, 33, 50, [[1.4, 0], [1.2, 26], [1.8, 27], [1.8, 29], [1, 29.2], [0.9, 32]], (az, q) => (mod(q, 4) < 0.7 ? 0x9a5a3c : sh(c, 1.02)), { seg: 12 });
    // rock-cut royal tombs and the cuneiform panel
    for (const i of [22, 27, 58]) { const j = 54; s.box(i, j - 6, Math.max(2, hf(i, j - 3) - 14), 2.4, 3, 8, 0x2f2820, 0x8f8066); }
    flagpole(s, 36, 34, 84, 22, turk);
    ((n: number) => { for (let k = 0; k < n; k++) tree(s, 4 + k * 7.4, 66 + rnd(k, 1) * 9, 0, 2, [0x7d9a4a, 0x5f8f3e][k % 2], k); })(10);
  },
  bozcaada: fort({ sea: true, ring: [[8, 20], [28, 8], [60, 8], [74, 24], [72, 56], [50, 72], [22, 70], [8, 48]], h: 20, halls: [[30, 34, 12, 7, 10, 5]],
    towers: [[8, 20, 3.4, 28], [28, 8, 3.4, 28], [60, 8, 3.6, 28], [74, 24, 3.6, 30], [72, 56, 4, 30], [50, 72, 4, 30], [22, 70, 3.8, 28], [8, 48, 3.4, 28], [62, 65, 3, 26], [36, 71, 3, 26]],
    extra: (s, z, mat) => { ring(s, [[24, 24], [54, 22], [58, 46], [28, 50]], z, 27, mat); for (const [i, j] of [[24, 24], [54, 22], [58, 46], [28, 50]] as const) turret(s, i, j, z, 3, 36, mat, { slits: [24] }); flagpole(s, 54, 22, z + 38, 22, turk); wood(s, 8, [30, 54, 34, 12], () => z + 2, 5); } }),
  // the long keep hill: Round Tower on its motte, St George's Chapel, state apartments
  windsor: (s, c, roof) => {
    ground(s, 0x74a24d);
    const st = ashlar(c, 5, 2.8, 1.6, 0.12);
    const lead = sheet(roof, 3);
    ring(s, [[4, 14], [74, 10], [76, 60], [60, 70], [8, 66]], 1, 20, st);
    court(s, [[4, 14], [74, 10], [76, 60], [60, 70], [8, 66]], 2.2, 0xb9ae98);
    s.flat(10, 44, 2.6, 18, 18, lawn(0x79ad50));
    s.flat(50, 36, 2.6, 18, 22, lawn(0x79ad50));
    s.terrain(24, 22, 30, 30, 1, (i, j) => Math.max(0, Math.min(26, (14 - Math.hypot(i - 39, j - 37)) * 5)), rock(0x8a7a5a, { grass: 0x5f9440, flat: 0.1 }));
    turret(s, 39, 37, 24, 8.4, 40, st, { slits: [10, 24], glass: 0x3b4658 });
    s.lathe(39, 37, 53, [[8.9, 0], [8.9, 1.4]], () => sh(c, 1.14), { seg: 32 });
    flagpole(s, 39, 37, 66, 30, (u, q) => (Math.abs(u - 2) < 0.4 || Math.abs(q - 3) < 0.8 ? 0xd42a36 : Math.abs(u - 2) < 0.7 || Math.abs(q - 3) < 1.5 ? 0xffffff : 0x20408a));
    // state apartments round the upper ward
    const rows: Row[] = [{ b: 4, t: 9, w: 0.45 }, { b: 14, t: 21, w: 0.5, arch: 2 }];
    for (const [i, j, a, b] of [[44, 14, 28, 9], [66, 23, 8, 34]] as const) { s.box(i, j, 2, a, b, 30, windows(framed(st, sh(c, 1.14), 2, 2, 0), 3, rows, sh(c, 1.2)), lead); for (let k = 0; k < (a > b ? a : b) / 2.2; k++) s.box(a > b ? i + k * 2.2 : i + a - 0.6, a > b ? j + b - 0.6 : j + k * 2.2, 32, a > b ? 1.2 : 0.6, a > b ? 0.6 : 1.2, 3, st); }
    for (const [i, j] of [[43, 13], [70, 12], [72, 34], [72, 55]] as const) keep(s, i - 3, j - 3, 1, 7, 7, 40, windows(st, 3.4, [{ b: 16, t: 22, w: 0.45, arch: 2 }, { b: 28, t: 34, w: 0.45 }], sh(c, 1.2)));
    // St George's Chapel: flying pinnacles and tall Perpendicular glass
    s.box(8, 34, 2, 24, 9, 18, windows(st, 2.4, [{ b: 3, t: 15, w: 0.75, arch: 2 }], sh(c, 1.2)), lead);
    s.box(8, 36, 20, 24, 5, 10, windows(st, 2.4, [{ b: 1, t: 8, w: 0.75, arch: 2 }], sh(c, 1.2)), lead);
    for (let k = 0; k <= 10; k++) for (const j of [43, 34.4]) s.lathe(8 + k * 2.4, j, 14, [[0.45, 0], [0.4, 9], [0.05, 15]], () => sh(c, 1.1), { seg: 6 });
    for (const j of [35, 42]) turret(s, 32, j, 2, 1.6, 34, st, { sides: 8, slits: [22] });
    // lower ward gate and drum towers
    for (const [i, j, r, h] of [[4, 14, 3.6, 28], [8, 66, 4, 32], [34, 68, 3.4, 30], [60, 70, 4, 32], [76, 60, 3.6, 30]] as const) turret(s, i, j, 1, r, h, st, { slits: [h * 0.6], glass: 0x3b4658 });
    s.box(46, 66, 1, 9, 6, 28, gated(windows(st, 4, [{ b: 18, t: 24, w: 0.45 }], sh(c, 1.2)), 4.5, 1.7, 12, sh(c, 1.2)), sh(c, 0.98));
    for (const i of [46, 55]) turret(s, i, 72, 1, 1.9, 34, st, { sides: 8, slits: [20] });
    for (let k = 0; k < 12; k++) folk(s, 12 + rnd(k, 1) * 44, 46 + rnd(k, 2) * 14, 2.4, k);
    wood(s, 7, [4, 72, 72, 6], () => 1, 3);
  },
  // two rings of walls and dozens of slate witch-hat towers
  carcassonne: (s, c, roof) => {
    ground(s, 0x86a552);
    const st = ashlar(c, 5, 2.8, 1.6, 0.14);
    const rf = slate(roof, 3);
    const out: Pt[] = [];
    const inn: Pt[] = [];
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2 + 0.2; out.push([40 + Math.cos(a) * 37, 40 + Math.sin(a) * 36]); inn.push([40 + Math.cos(a) * 29, 40 + Math.sin(a) * 28]); }
    s.terrain(2, 2, 76, 76, 1.5, (i, j) => Math.max(0, Math.min(8, (39 - Math.hypot(i - 40, j - 40)) * 1.6)), rock(0xa8987a, { grass: 0x86a552, flat: 0.3 }));
    ring(s, out, 1, 17, st);
    ring(s, inn, 6, 27, st);
    out.forEach(([i, j], k) => { if (k % 2) turret(s, i, j, 1, 2.8, 20, st, { slits: [12] }); });
    inn.forEach(([i, j], k) => turret(s, i, j, 6, 3.1, 37, st, { slits: [16, 28], roof: 17, rc: k % 5 === 3 ? clay(0xb0603f, 3) : rf }));
    // tiled town inside, the count's castle and the basilica
    const tl = clay(0xb5673f, 4);
    for (let k = 0; k < 30; k++) { const a = rnd(k, 1) * 6.28; const r = Math.sqrt(rnd(k, 2)) * 21; hall(s, 38 + Math.cos(a) * r, 40 + Math.sin(a) * r, 8, 5 + rnd(k, 3) * 2, 5, 13 + rnd(k, 4) * 5, 4.5, plaster([0xe6d3ae, 0xd9bd90, 0xefe2c4][k % 3], k), tl, { axis: k % 2 ? 'x' : 'y', trim: 0x8a6a4a, pitch: 2, rows: [{ b: 6, t: 10, w: 0.36 }] }); }
    for (const [i, j] of [[18, 28], [28, 22], [18, 42]] as const) { keep(s, i - 2.6, j - 2.6, 8, 6, 6, 42, st, { roof: 15, rc: rf }); }
    hall(s, 18, 30, 8, 8, 12, 26, 9, st, rf, { axis: 'y', trim: sh(c, 1.2) });
    hall(s, 44, 48, 8, 16, 7, 22, 9, st, tl, { trim: sh(c, 1.2), rows: [{ b: 5, t: 17, w: 0.6, arch: 2 }], pitch: 3 });
    keep(s, 42, 47, 8, 6, 6, 38, st);
    // Narbonne gate: twin beaked towers
    for (const j of [36.5, 44]) turret(s, 71, j, 4, 3.6, 40, st, { slits: [18, 30], roof: 20, rc: rf });
    s.box(68, 37, 4, 4.6, 7, 30, gated(st, 3.5, 1.5, 12, sh(c, 1.2)), sh(c, 1));
    wood(s, 8, [2, 70, 40, 9], () => 0, 5);
  },
  toledo: (s, c, roof) => {
    // the Alcázar crowning a hill of tawny houses above the Tagus
    const hf = crag(s, 40, 40, 40, 38, 38, 0xab9468, { steep: 0.62, grass: 0x92985a, flat: 0.78, pow: 0.8 });
    const st = ashlar(c, 5, 2.8, 1.7, 0.08);
    const tl = clay(0xb0693f, 4);
    const rf = slate(0x55606e, 5);
    const T = sh(c, 1.2);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 24 - r * 3; k++) {
      const a = 0.0 + ((k + rnd(k, r) * 0.5) / (24 - r * 3)) * Math.PI * 2;
      const [i, j] = [40 + Math.cos(a) * (35 - r * 4.6), 40 + Math.sin(a) * (33.5 - r * 4.4)];
      if (i + j < 46) continue;
      hall(s, i - 2.6, j - 2.4, Math.max(0, hf(i, j) - 5), 5.2, 4.6, 14 + rnd(k, r, 2) * 5, 4, plaster([0xe3cba0, 0xd4b382, 0xc9a274, 0xecdcb8][(k + r) % 4], k + r), tl, { axis: k % 2 ? 'x' : 'y', pitch: 1.8, trim: 0x8a6a4a, rows: [{ b: 7, t: 11, w: 0.36 }] });
    }
    const z = 35;
    const rows: Row[] = [{ b: 5, t: 12, w: 0.55, hood: 1 }, { b: 18, t: 26, w: 0.55, hood: 2 }, { b: 32, t: 38, w: 0.5 }];
    s.box(24, 24, z, 30, 30, 44, windows(framed(st, T, 3, 2.6, 0.5), 3.4, rows, T), sh(c, 0.96));
    hip(s, 24, 24, z + 44, 30, 30, 10, clay(sh(roof, 1.3), 4), 6, 0.2, 0xb9a47c);
    for (const [i, j] of [[21, 21], [49, 21], [21, 49], [49, 49]] as const) {
      s.box(i, j, z - 4, 8, 8, 60, windows(framed(st, T, 3, 2.4, 0.5), 3.2, [...rows, { b: 46, t: 52, w: 0.5 }], T));
      hip(s, i, j, z + 56, 8, 8, 9, rf, 2.6, 0.5);
      s.lathe(i + 4, j + 4, z + 64, [[2, 0], [2, 4], [1.2, 6], [0.15, 22]], (az, q, r) => rf(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 });
      finial(s, i + 4, j + 4, z + 85, 4);
    }
    wood(s, 6, [58, 56, 18, 18], hf, 5);
  },
  heidelberg: (s, c, roof) => {
    // the red ruin on its wooded terrace
    const hf = crag(s, 40, 40, 40, 38, 28, 0x8d6a54, { steep: 0.45, grass: 0x5a8a40, flat: 0.35 });
    const st = ashlar(c, 5, 2.8, 1.7, 0.13);
    const T = sh(c, 1.24);
    const rf = slate(roof, 3);
    const z = 26;
    s.box(12, 20, z - 14, 56, 44, 15, st, lawn(0x7da64f));
    const rich: Row[] = [{ b: 4, t: 11, w: 0.55, arch: 1 }, { b: 15, t: 23, w: 0.55, hood: 2 }, { b: 27, t: 35, w: 0.55, hood: 2 }];
    // Friedrich's wing whole, Ottheinrich's an empty shell of statues and sky
    hall(s, 14, 26, z, 22, 10, 40, 15, framed(st, T, 2, 2, 0), rf, { rows: rich, pitch: 2.8, trim: T, dormers: 3 });
    const sky = (u: number, q: number, W: number) => { const k = mod(u, W / 7) - W / 14; return q > 5 && mod(q, 13) > 2.6 && mod(q, 13) < 10 && Math.abs(k) < 0.62; };
    const shell = framed(st, T, 2, 2, 0);
    s.wall(52, 24, 52, 48, z, z + 42, (u, q, W, H) => (Math.abs(mod(u, W / 7)) < 0.5 && mod(q, 13) > 3 && mod(q, 13) < 9 ? sh(T, 1.1) : Math.abs(mod(q, 13) - 0.8) < 0.8 ? T : shell(u, q, W, H)), { cut: (u, q, W) => sky(u, q, W) || q > 37 + vn(u / 3, 2, 5) * 5 });
    s.wall(38, 24, 52, 24, z, z + 30, st, { cut: (u, q) => q > 22 + vn(u / 2, 3, 6) * 9 });
    s.wall(40, 48, 52, 48, z, z + 36, st, { cut: (u, q, W) => sky(u, q, W) || q > 14 + u * 1.8 + vn(u / 2, 3, 6) * 6 });
    s.wall(40, 24, 40, 48, z, z + 24, sh(c, 0.8), { cut: (u, q) => q > 14 + vn(u / 2, 7, 6) * 9 });
    hall(s, 24, 50, z, 20, 9, 25, 11, st, rf, { rows: rich.slice(0, 2), pitch: 2.8, trim: T, dormers: 3 });
    // the split powder tower and the bell tower
    s.lathe(62, 56, z - 16, [[6.8, 0], [6.4, 46]], (az, q) => (mod(q, 15) > 9 && mod(q, 15) < 13 && mod(az * 9, 1) > 0.42 && mod(az * 9, 1) < 0.58 ? 0x2a221b : st(az * 41, q, 41, 46)), { seg: 30, cut: (az, q) => q > 26 && az > 0.1 && az < 0.31 + (q - 26) * 0.002 && q > 26 + Math.abs(az - 0.2) * 130 });
    s.lathe(62, 56, z - 16, [[5, 0], [5, 40]], (az, q) => sh(st(az * 31, q, 31, 46), 0.7), { seg: 30, cut: (az, q) => az > 0.02 && az < 0.4 && q > 24 });
    turret(s, 16, 58, z - 16, 5.4, 64, (u, q, W, H) => (Math.abs(q - 44) < 0.7 ? T : st(u, q, W, H)), { slits: [30, 50], sides: 8 });
    s.lathe(16, 58, z + 48, [[5.8, 0], [4.6, 8], [2, 13], [1.8, 19], [2.3, 20], [0.2, 31]], (az, q, r) => rf(az * 6.28 * Math.max(0.6, r), q, 9, 9), { seg: 8 });
    finial(s, 16, 58, z + 78, 5);
    turret(s, 66, 24, z - 14, 4.6, 40, st, { slits: [24] });
    wood(s, 44, [3, 62, 74, 17], hf, 3, 'leaf', (_i, j) => j < 65);
    wood(s, 10, [70, 28, 9, 30], hf, 6);
  },
  hohenzollern: (s, c, roof) => {
    // a lone Swabian cone, the castle's spires bristling on its summit
    const hf = (i: number, j: number) => { const d = Math.hypot(i - 40, j - 40) / 42 + (vn(i / 8, j / 8, 3) - 0.5) * 0.08; return d > 1 ? 0 : Math.min(72, 104 * (1 - d) ** 0.95); };
    s.terrain(0, 0, 80, 80, 1, hf, rock(0x9a8f78, { grass: 0x4f7f3c, flat: 0.05 }));
    const st = ashlar(sh(c, 1.1), 5, 2.8, 1.6, 0.1);
    const rf = slate(roof, 3);
    const T = sh(c, 1.35);
    const z = 66;
    const b: Pt[] = [[24, 30], [36, 23], [52, 26], [57, 38], [52, 54], [36, 58], [24, 48]];
    ring(s, b, z - 14, 26, ashlar(0xb5a488, 7, 3));
    b.forEach(([i, j], k) => turret(s, i, j, z - 15, 2.4, 30, ashlar(0xb5a488, 7, 3), { slits: [20], roof: k % 3 ? 0 : 10, rc: rf }));
    court(s, b, z + 2, 0xb9ae98);
    const rows: Row[] = [{ b: 6, t: 12, w: 0.45, arch: 2 }, { b: 18, t: 25, w: 0.45, arch: 2 }, { b: 29, t: 34, w: 0.4 }];
    hall(s, 30, 30, z, 20, 7, 38, 13, st, rf, { rows, pitch: 2.4, trim: T, dormers: 4 });
    hall(s, 29, 34, z, 7, 18, 36, 13, st, rf, { rows, pitch: 2.4, trim: T, axis: 'y', dormers: 3 });
    hall(s, 44, 40, z, 6, 12, 22, 14, st, rf, { rows: [{ b: 5, t: 17, w: 0.55, arch: 2 }], pitch: 2.4, trim: T, axis: 'y' });
    for (const [i, j, r, h, k] of [[30, 30, 2.5, 60, 24], [50, 30, 2.6, 66, 26], [36.5, 37, 1.9, 74, 22], [29, 52, 2.4, 54, 22], [36, 52, 1.8, 48, 18], [47, 53, 1.4, 38, 18]] as const) turret(s, i, j, z, r, h, st, { slits: [h * 0.4, h * 0.7, h * 0.9], glass: 0x3b4658, gallery: 2, roof: k, rc: rf, gold: true });
    flagpole(s, 50, 30, z + 92, 14, (_u, q) => (q > 3 ? 0xffffff : 0x1c1f22));
    wood(s, 90, [3, 34, 74, 44], hf, 5, 'leaf', (i, j) => Math.hypot(i - 40, j - 41) < 21 || Math.hypot(i - 40, j - 40) > 39);
  },
  chillon: (s, c, roof) => {
    reef(s, 6, 4, 68, 72, 0x857c6c, 4);
    const st = rubble(c, 5);
    const rf = clay(roof, 3);
    const T = 0xb9a98c;
    // a long oval of halls rising straight from the lake
    const hs: [number, number, number, number, number, number, 'x' | 'y'][] = [[14, 20, 30, 9, 30, 11, 'x'], [12, 26, 10, 22, 32, 11, 'y'], [46, 18, 14, 11, 34, 13, 'x'], [16, 48, 26, 10, 32, 12, 'x'], [44, 50, 16, 10, 28, 12, 'x'], [54, 30, 10, 18, 30, 12, 'y']];
    court(s, [[14, 20], [62, 20], [62, 60], [14, 60]], 5, 0xb9ae98);
    for (const [i, j, a, b, h, rh, ax] of hs) hall(s, i, j, 2, a, b, h, rh, st, rf, { axis: ax, trim: T, pitch: 3.2, rows: [{ b: 9, t: 12, w: 0.3 }, { b: 17, t: 22, w: 0.42, arch: 2 }, ...(h > 29 ? [{ b: 25, t: 28, w: 0.36 }] : [])], dormers: 2 });
    keep(s, 34, 32, 2, 9, 9, 66, windows(st, 4, [{ b: 40, t: 45, w: 0.4 }, { b: 54, t: 59, w: 0.5 }], T), { machicol: true, roof: 15, rc: rf });
    s.box(37, 35, 78, 3, 3, 6, plaster(0xe8dcc4), sh(roof, 1));
    hip(s, 37, 35, 86, 3, 3, 7, rf);
    keep(s, 58, 46, 2, 7, 7, 46, windows(st, 3, [{ b: 30, t: 35, w: 0.4 }], T), { machicol: true, roof: 14, rc: rf });
    for (const [i, j, h] of [[66, 24, 34], [68, 36, 36], [66, 60, 34], [30, 61, 34], [13, 58, 36]] as const) turret(s, i, j, 1, 4, h, st, { slits: [12, h - 12], gallery: 3, roof: 18, rc: rf });
    // the covered bridge to the shore
    s.box(68, 44, 0, 11, 4, 12, ashlar(0xb0a690, 3), 0x8b6a48);
    s.wall(68, 48, 79, 48, 12, 22, (u, q) => (mod(u, 1.6) < 0.35 || q < 3 ? 0x7a5336 : 0x2e2118));
    gable(s, 68, 44, 22, 11, 4, 5, 'x', rf, 0x7a5336);
    wood(s, 5, [58, 64, 14, 8], () => 3, 6);
  },
  hohensalzburg: (s, c, roof) => {
    const hf = crag(s, 40, 40, 40, 34, 62, 0x968c7a, { steep: 0.4, grass: 0x4f7f3c, flat: 0.45, pow: 0.55 });
    const st = plaster(c, 5);
    const rf = slate(roof, 3);
    const T = 0xb9ab90;
    const z = 60;
    const b: Pt[] = [[12, 32], [34, 22], [62, 26], [70, 42], [58, 56], [24, 58], [12, 48]];
    ring(s, b, z - 22, 30, st, false, 0xb9ab90);
    court(s, b, z + 3, 0xc0b49a);
    b.forEach(([i, j], k) => turret(s, i, j, z - 24, 3.6, 36, st, { slits: [22], glass: 0x4a4038, roof: k % 2 ? 9 : 0, rc: rf }));
    // the high palace block with corner turrets, outworks stepping down
    hall(s, 28, 32, z + 2, 26, 13, 40, 12, st, rf, { hip: true, pitch: 3.4, trim: T, rows: [{ b: 6, t: 11, w: 0.45 }, { b: 17, t: 22, w: 0.45 }, { b: 29, t: 35, w: 0.5 }] });
    for (const [i, j] of [[28, 45], [54, 45], [54, 32], [28, 32]] as const) turret(s, i, j, z, 2.4, 50, st, { slits: [24, 38], glass: 0x4a4038, roof: 14, rc: rf });
    hall(s, 14, 36, z + 2, 13, 10, 26, 9, st, rf, { pitch: 3, trim: T });
    hall(s, 56, 32, z + 2, 9, 14, 24, 9, st, rf, { axis: 'y', pitch: 3, trim: T });
    keep(s, 44, 49, z - 18, 8, 8, 42, windows(st, 3, [{ b: 24, t: 29, w: 0.45 }], T), { roof: 9, rc: rf });
    hall(s, 26, 50, z - 6, 14, 6, 22, 8, st, rf, { pitch: 3, trim: T });
    // Baroque Salzburg at the foot of the hill
    for (let k = 0; k < 11; k++) { const i = 6 + k * 6.4; hall(s, i, 71.5, 0, 6, 6, 16 + rnd(k, 2) * 6, 4, plaster([0xf3e1b5, 0xe8c9a0, 0xf5efe0, 0xd9e2cf][k % 4], k), rf, { trim: 0xffffff, hip: true, pitch: 2, rows: [{ b: 4, t: 8, w: 0.36 }, { b: 11, t: 15, w: 0.36 }] }); }
    for (const i of [32, 41]) { keep(s, i, 73, 0, 4, 4, 34, plaster(0xf5efe0, 3), { roof: 0.1 }); cupola(s, i + 2, 75, 34, 2.2, 8, 0x6f9e8a, { bulb: 0.4 }); finial(s, i + 2, 75, 41, 5); }
    drum(s, 38.6, 71, 14, 3.4, 9, 0xf5efe0); cupola(s, 38.6, 71, 23, 3.4, 9, 0x6f9e8a);
    wood(s, 50, [4, 48, 72, 26], hf, 5, 'leaf', (i, j) => hf(i, j) > 40 || hf(i, j) < 6);
  },
  ceskyKrumlov: (s, c, roof) => {
    // painted round tower above the river cliffs
    const hf = crag(s, 40, 36, 40, 30, 30, 0x8f8270, { steep: 0.42, grass: 0x5f8f42, flat: 0.5 });
    const rf = clay(roof, 3);
    const T = 0xf6eeda;
    const z = 28;
    const sgraf = (base: number): Tex => (u, q) => (mod(q, 3) < 0.5 || mod(u + (F(q / 3) % 2) * 0.9, 1.8) < 0.25 ? sh(base, 0.84) : sh(base, 0.98)); // painted ashlar
    hall(s, 8, 26, z, 30, 9, 26, 10, sgraf(0xe8d2a8), rf, { trim: T, pitch: 2.8, dormers: 4 });
    hall(s, 8, 34, z, 9, 18, 28, 10, sgraf(0xd9b48c), rf, { trim: T, axis: 'y', pitch: 2.8 });
    hall(s, 18, 46, z - 6, 24, 8, 30, 10, sgraf(c), rf, { trim: T, pitch: 2.8, dormers: 4 });
    hall(s, 40, 24, z, 9, 20, 24, 10, sgraf(0xf0dfba), rf, { trim: T, axis: 'y', pitch: 2.8, dormers: 2 });
    // the tower: arcaded gallery, green copper crown
    const tw: Tex = (u, q) => (Math.abs(mod(q, 17) - 1) < 1 ? 0xb5654a : mod(u, 4) < 0.7 ? 0xd98a6a : (F(u / 2) + F(q / 5)) % 5 === 0 ? 0x9fb09a : 0xf0dcc0);
    turret(s, 56, 40, z - 10, 6, 52, tw, { slits: [16, 34], glass: 0x4a4038 });
    s.lathe(56, 40, z + 42, [[7, 0], [7, 2], [6.6, 2.2], [6.6, 12], [7.4, 13], [7.4, 14]], (az, q) => (q > 3 && q < 12 && mod(az * 16, 1) > 0.32 ? 0x4a3a30 : 0xf0dcc0), { seg: 32 });
    s.lathe(56, 40, z + 56, [[7, 0], [4, 7], [2.6, 9], [2.6, 17], [3.2, 18], [1.6, 23], [0.2, 33]], (az, q) => (q > 9.5 && q < 16 ? (mod(az * 8, 1) > 0.45 ? 0x3b4a42 : 0xf0dcc0) : mod(az * 18, 1) < 0.14 ? 0x4f7d68 : 0x79a68e), { seg: 24 });
    for (let k = 0; k < 4; k++) { const a = k * 1.57 + 0.78; s.lathe(56 + Math.cos(a) * 6, 40 + Math.sin(a) * 6, z + 56, [[1.1, 0], [1.1, 5], [0.1, 13]], (_a, q) => (q < 5 ? 0xf0dcc0 : 0x79a68e), { seg: 8 }); }
    finial(s, 56, 40, z + 88, 6);
    // town houses along the Vltava
    s.box(0, 70, 0, 80, 10, 0.6, 0x4f86a8, ripples(0x4f8fb4));
    for (let k = 0; k < 12; k++) { const i = 3 + k * 6.3; hall(s, i, 60 + rnd(k, 1) * 3, 0, 5.8, 6, 14 + rnd(k, 2) * 6, 7, plaster([0xf0cf9a, 0xe8a98a, 0xf5efe0, 0xc9d6b0, 0xe6c0a0][k % 5], k), rf, { axis: 'y', trim: T, pitch: 1.9, rows: [{ b: 4, t: 8, w: 0.36 }, { b: 11, t: 14, w: 0.36 }] }); }
    wood(s, 20, [62, 20, 17, 40], hf, 3, 'leaf');
  },
  wawel: (s, c, roof) => {
    crag(s, 40, 40, 40, 38, 16, 0xc0b498, { steep: 0.22, grass: 0x74a04c, flat: 0.5 });
    const st = plaster(c, 5);
    const br = brick(0xb0573f, 4);
    const rf = clay(roof, 3);
    const T = 0xf6eeda;
    const z = 15;
    ring(s, [[8, 16], [70, 10], [74, 56], [54, 72], [10, 68]], z - 12, 18, br);
    court(s, [[8, 16], [70, 10], [74, 56], [54, 72], [10, 68]], z + 1, 0xc9bda3);
    // Renaissance courtyard wings
    const rows: Row[] = [{ b: 4, t: 9, w: 0.5 }, { b: 13, t: 19, w: 0.5, hood: 1 }, { b: 23, t: 29, w: 0.5, hood: 1 }];
    hall(s, 36, 14, z, 34, 9, 34, 11, st, rf, { rows, trim: T, pitch: 3, dormers: 5 });
    hall(s, 61, 22, z, 9, 32, 34, 11, st, rf, { rows, trim: T, pitch: 3, axis: 'y', dormers: 5 });
    s.wall(38, 26, 61, 26, z, z + 32, (u, q) => { const v = mod(u, 3) - 1.5; const f = mod(q, 10.6); return Math.abs(v) > 1.2 ? T : f > 9.4 ? T : f < 2 ? sh(c, 0.9) : f > 7.6 && Math.abs(v) > 0.8 ? T : 0x5a4a3c; });
    for (const [i, j] of [[67, 13], [66, 51]] as const) keep(s, i - 3, j - 3, z - 8, 8, 8, 52, windows(br, 3, [{ b: 24, t: 30, w: 0.45 }, { b: 36, t: 42, w: 0.45 }], T), { roof: 13, rc: rf });
    // the cathedral: three unlike towers and the gilded Sigismund chapel
    hall(s, 14, 36, z, 26, 9, 32, 14, ashlar(0xd8cbb0, 6), sheet(0x7fa892, 4), { rows: [{ b: 6, t: 22, w: 0.6, arch: 2 }], pitch: 3.2, trim: T });
    keep(s, 12, 30, z, 7, 7, 58, windows(br, 3.4, [{ b: 24, t: 32, w: 0.45, arch: 2 }, { b: 42, t: 52, w: 0.55, arch: 2 }], T), { roof: 0.1 });
    s.lathe(15.5, 33.5, z + 58, [[4.6, 0], [3.8, 6], [1.6, 11], [1.6, 17], [2, 18], [0.2, 28]], () => 0x7fa892, { seg: 8 }); finial(s, 15.5, 33.5, z + 85, 6);
    keep(s, 36, 32, z, 7, 7, 66, windows(br, 3.4, [{ b: 30, t: 38, w: 0.45, arch: 2 }, { b: 48, t: 58, w: 0.55, arch: 2 }], T), { roof: 0.1 });
    s.lathe(39.5, 35.5, z + 66, [[4.8, 0], [4.4, 7], [2, 13], [1.8, 20], [2.4, 21], [0.2, 36]], (_a, q) => (q > 13 && q < 20 ? 0x4a3a30 : 0x7fa892), { seg: 12 }); finial(s, 39.5, 35.5, z + 101, 7);
    for (const [i, g] of [[22, 0xe0b03a], [29, 0x8d97a0]] as const) { s.box(i - 3, 45, z, 6, 6, 14, windows(ashlar(0xd8cbb0, 6), 4, [{ b: 4, t: 10, w: 0.6, arch: 1 }], T)); drum(s, i, 48, z + 14, 2.7, 6, 0xe6dcc4, 8); cupola(s, i, 48, z + 20, 2.9, 9, g); finial(s, i, 48, z + 28, 4); }
    turret(s, 54, 71, z - 14, 4.4, 40, br, { slits: [20, 30], roof: 16, rc: rf });
    turret(s, 10, 67, z - 14, 4, 36, br, { slits: [20], roof: 14, rc: rf });
    s.flat(20, 56, z + 1.6, 28, 9, lawn(0x7fae52));
    wood(s, 9, [18, 54, 32, 10], () => z + 1, 5);
    for (let k = 0; k < 10; k++) folk(s, 44 + rnd(k, 1) * 14, 30 + rnd(k, 2) * 24, z + 1, k);

  },
  // the Teutonic giant: brick everywhere, steep tiled roofs, a high castle round its cloister
  malbork: (s, c, roof) => {
    ground(s, 0x7da851);
    s.box(4, 72, 0, 74, 8, 1.4, 0x4f7f98, ripples(0x4a86a4));
    const br = brick(c, 5);
    const rf = clay(roof, 3);
    const T = 0xe0c8a4;
    const goth: Row[] = [{ b: 5, t: 10, w: 0.42, arch: 2 }, { b: 15, t: 25, w: 0.55, arch: 2 }, { b: 30, t: 36, w: 0.42, arch: 2 }];
    ring(s, [[4, 10], [76, 6], [76, 68], [4, 70]], 1, 14, br);
    [[4, 10], [40, 8], [76, 6], [76, 36], [76, 68], [40, 69], [4, 70], [4, 40]].forEach(([i, j]) => keep(s, i - 2.6, j - 2.6, 1, 5.2, 5.2, 24, br, { roof: 9, rc: rf }));
    court(s, [[4, 10], [76, 6], [76, 68], [4, 70]], 1.8, 0xb9a888);
    // high castle
    hall(s, 40, 20, 2, 28, 9, 44, 17, br, rf, { rows: goth, trim: T, pitch: 3 });
    hall(s, 40, 28, 2, 9, 24, 42, 16, br, rf, { rows: goth, trim: T, pitch: 3, axis: 'y' });
    hall(s, 60, 26, 2, 9, 28, 44, 17, br, rf, { rows: goth, trim: T, pitch: 3, axis: 'y', dormers: 3 });
    hall(s, 40, 46, 2, 29, 9, 40, 17, br, rf, { rows: goth, trim: T, pitch: 3, dormers: 4 });
    keep(s, 58, 18, 2, 8, 8, 92, windows(br, 4, [{ b: 60, t: 68, w: 0.45, arch: 2 }, { b: 76, t: 86, w: 0.6, arch: 2 }], T), { roof: 12, rc: rf });
    // stepped gables on the corners
    for (const [i, j] of [[40, 46], [66, 46], [40, 20]] as const) turret(s, i + 1.4, j + (j > 40 ? 8 : 1), 2, 1.8, 58, br, { sides: 8, slits: [30, 46], roof: 12, rc: rf });
    // the Grand Master's palace and middle castle wings
    s.box(12, 48, 2, 16, 12, 42, windows(framed(br, T, 2, 3, 0), 2.6, [{ b: 6, t: 13, w: 0.55 }, { b: 19, t: 34, w: 0.7 }], T));
    for (let k = 0; k < 7; k++) s.box(12 + k * 2.4, 59.4, 44, 1.4, 0.6, 3.5, br);
    hip(s, 12, 48, 45, 16, 12, 15, rf, 6, 0);
    hall(s, 8, 18, 2, 28, 8, 26, 12, br, rf, { rows: goth.slice(0, 2), trim: T, pitch: 3, dormers: 5 });
    hall(s, 8, 24, 2, 8, 22, 26, 12, br, rf, { rows: goth.slice(0, 2), trim: T, pitch: 3, axis: 'y' });
    for (const i of [30, 37]) turret(s, i, 68, 0, 3.2, 30, br, { slits: [18], roof: 16, rc: rf });
    tree(s, 22, 38, 2, 2.6, 0x5f8f3e, 3); tree(s, 30, 42, 2, 2.2, 0x76993f, 4);
    for (let k = 0; k < 10; k++) folk(s, 18 + rnd(k, 1) * 18, 30 + rnd(k, 2) * 14, 2, k);
  },
  kremlin: (s, c, roof) => {
    s.box(0, 0, 0, 80, 80, 1, 0x8f8a80, paving(0xb3aca0));
    const br = brick(c, 5);
    const W = 0xf4efe4;
    const G = roof;
    // swallow-tail walls round the hill
    const pts: Pt[] = [[8, 12], [70, 8], [74, 66], [6, 70]];
    s.box(9, 13, 1, 62, 54, 5, 0x7f9a55, lawn(0x79a850));
    s.flat(26, 22, 6.2, 34, 34, paving(0xcfc6b4));
    ring(s, pts, 1, 18, (u, q, w, h) => (q > h - 1 ? W : br(u, q, w, h)), false, 0xa39a88);
    // star-topped gate towers in tiers
    const spire = (i: number, j: number, r: number, h: number, star = true) => {
      keep(s, i - r, j - r, 1, 2 * r, 2 * r, h, windows(br, 3, [{ b: h - 11, t: h - 5, w: 0.45, arch: 1 }], W));
      const q = r * 0.72;
      s.box(i - q, j - q, 1 + h, 2 * q, 2 * q, h * 0.34, (u, z, w, hh) => { const d = Math.hypot(u - w / 2, (z - hh * 0.5) / ZP); return star && r > 3 && d < 1.6 ? (d > 1.3 ? 0xf1c40f : 0x1f2328) : z > hh - 1.4 || z < 1 ? W : br(u, z, w, hh); });
      s.lathe(i, j, 1 + h * 1.34, [[q * 1.2, 0], [q * 0.6, h * 0.22], [q * 0.55, h * 0.3], [0.15, h * 0.75]], (az, z, rr) => slate(G, 4)(az * 6.28 * Math.max(0.6, rr), z, 9, 9), { seg: 8 });
      const top = 1 + h * 2.09;
      if (star) { s.mark(i, j, top, 0xff3b3b, 5, 2); s.mark(i, j, top - 1, 0xd42a36, 3, 5); } else finial(s, i, j, top - 1, 4);
    };
    spire(74, 38, 4.2, 44);
    spire(8, 12, 2.6, 28); spire(38, 10, 2.8, 32); spire(70, 9, 2.8, 32); spire(40, 68, 3.2, 36);
    turret(s, 74, 66, 1, 3.6, 34, br, { slits: [18], roof: 22, rc: slate(G, 4) });
    turret(s, 6, 70, 1, 3.6, 34, br, { slits: [18], roof: 22, rc: slate(G, 4) });
    spire(20, 69, 2.6, 27, false); spire(58, 67, 2.6, 27, false);
    // the Grand Palace, Ivan the Great and the white cathedrals with golden domes
    const pal = windows(framed(plaster(0xf0cf7a, 4), W, 2, 2, 0.4), 2.6, [{ b: 4, t: 9, w: 0.5, arch: 1 }, { b: 14, t: 22, w: 0.55, arch: 1, hood: 1 }], W);
    s.box(12, 44, 6, 26, 9, 28, pal); hip(s, 12, 44, 34, 26, 9, 8, sheet(0x6f9e7a, 3), 3);
    s.box(44, 14, 6, 24, 9, 24, pal); hip(s, 44, 14, 30, 24, 9, 7, sheet(0x6f9e7a, 3), 3);
    const church = (i: number, j: number, a: number, h: number, n: number) => {
      s.box(i, j, 6, a, a * 0.8, h, (u, q, w, hh) => { const p = w / 3; const v = mod(u, p) - p / 2; if (q > hh - 6) { const e = q - (hh - 6); return e < 6 * Math.sqrt(Math.max(0, 1 - (v / (p / 2)) ** 2)) ? sh(W, 0.92) : 0xcfc6b4; } return Math.abs(v) > p / 2 - 0.3 ? sh(W, 1) : Math.abs(v) < 0.3 && q > hh * 0.4 && q < hh * 0.72 ? 0x3b4658 : sh(W, 0.95); }, sheet(0xb9b2a0, 3));
      const spots: Pt[] = n === 1 ? [[0.5, 0.5]] : [[0.22, 0.25], [0.78, 0.25], [0.22, 0.75], [0.78, 0.75], [0.5, 0.5]];
      for (const [x, y] of spots) { const mid = x === 0.5; const r = mid ? a * 0.15 : a * 0.1; const [ci, cj] = [i + x * a, j + y * a * 0.8]; drum(s, ci, cj, 6 + h, r, mid ? 11 : 8, W, 8); cupola(s, ci, cj, 6 + h + (mid ? 11 : 8), r * 1.15, r * 6, 0xe8b830, { bulb: 0.35 }); finial(s, ci, cj, 6 + h + (mid ? 10 : 7) + r * 6, 5); }
    };
    church(26, 24, 13, 26, 5);
    church(46, 38, 12, 25, 5);
    church(30, 40, 9, 18, 1);
    s.lathe(48, 29, 6, [[3.6, 0], [3.4, 34], [3.9, 35], [2.9, 36], [2.8, 56], [3.2, 57], [2.2, 58], [2.1, 74], [2.5, 75]], (az, q) => ((q > 24 && q < 32) || (q > 45 && q < 53) || (q > 64 && q < 71) ? (mod(az * 8, 1) > 0.4 ? 0x4a4a50 : W) : W), { seg: 8 });
    cupola(s, 48, 29, 81, 2.8, 15, 0xe8b830, { bulb: 0.35 }); finial(s, 48, 29, 95, 9);
    wood(s, 14, [12, 56, 54, 9], () => 6, 5, 'fir');
    for (let k = 0; k < 14; k++) folk(s, 28 + rnd(k, 1) * 30, 50 + rnd(k, 2) * 6, 6, k);
  },
  bran: (s, c, roof) => {
    const hf = crag(s, 40, 42, 37, 32, 48, 0x948a78, { steep: 0.52, grass: 0x4f7f3c, flat: 0.4, pow: 0.7 });
    const st = plaster(c, 5);
    const rf = clay(roof, 3);
    const T = 0x9a8262;
    const z = 44;
    // tight cluster of tall white walls round a little court, every roof its own height
    hall(s, 26, 32, z, 12, 16, 42, 12, st, rf, { axis: 'y', trim: T, pitch: 3.6, rows: [{ b: 18, t: 22, w: 0.36 }, { b: 28, t: 33, w: 0.42 }] });
    hall(s, 36, 30, z, 18, 10, 34, 12, st, rf, { trim: T, pitch: 3.6, rows: [{ b: 12, t: 16, w: 0.36 }, { b: 22, t: 28, w: 0.42 }] });
    hall(s, 32, 46, z - 4, 18, 8, 32, 11, st, rf, { trim: T, pitch: 3, rows: [{ b: 14, t: 18, w: 0.36 }, { b: 22, t: 28, w: 0.42 }], dormers: 2 });
    s.wall(34, 54.04, 48, 54.04, z + 16, z + 27, (u, q) => (mod(u, 1.8) < 0.4 || q < 3 || q > 10 ? 0x6b4a30 : 0x2e2118)); // timber gallery
    keep(s, 26, 26, z, 8, 8, 62, windows(st, 3.4, [{ b: 40, t: 45, w: 0.4 }, { b: 52, t: 57, w: 0.42 }], T), { roof: 18, rc: rf });
    turret(s, 52, 52, z - 8, 4.2, 44, st, { slits: [24, 36], glass: 0x4a4038, gallery: 3, roof: 24, rc: rf });
    turret(s, 28, 52, z - 8, 3.8, 42, st, { slits: [24, 34], glass: 0x4a4038, gallery: 3, roof: 21, rc: rf });
    keep(s, 48, 36, z, 8, 9, 40, windows(band(st, 28, 60, (u, q) => (mod(u, 1.5) < 0.35 || mod(q, 6) < 0.8 ? 0x6b4a30 : 0xf3ead6)), 3, [{ b: 14, t: 18, w: 0.4 }, { b: 31, t: 36, w: 0.4 }], T), { roof: 15, rc: rf });
    for (const [i, j] of [[33, 40], [44, 34], [41, 49]] as const) s.box(i, j, z + 34, 1.3, 1.3, 16, st, 0x6b4a30);
    for (let k = 0; k < 16; k++) s.box(56 + k * 0.6, 56 + k * 1.1, 0, 3, 1.1, Math.max(1, z - 10 - k * 2.4), 0xa89c86, 0xc0b49c); // the stair up the rock
    wood(s, 70, [4, 30, 72, 48], hf, 5, 'fir', (i, j) => hf(i, j) > 32 || (i > 54 && i < 70 && j > 52));
  },
  capeCoast: fort({ sea: true, grass: 0x86a552, ring: [[6, 14], [60, 8], [74, 22], [72, 62], [50, 74], [14, 70]], h: 18, plain: plaster(0xf5f3ee, 5), walk: 0xd8d2c4, extra: (s, z, mat, c) => {
    const rf = clay(0xa8553a, 4);
    // whitewashed ranges round the parade court, arcades and shuttered windows, cannon on the sea wall
    const rows: Row[] = [{ b: 1, t: 9, w: 0.75, arch: 1, glass: 0x4a4038 }, { b: 13, t: 19, w: 0.5, shutter: 0x4f6b7a }];
    for (const [i, j, a, b] of [[12, 16, 46, 9], [10, 25, 9, 34], [54, 24, 10, 30]] as const) hall(s, i, j, z, a, b, 23, 6, mat, rf, { hip: true, rows, trim: 0xffffff, pitch: 3 });
    s.box(30, 14, z, 11, 13, 32, windows(framed(mat, 0xffffff, 2, 2, 0.4), 3.4, [{ b: 14, t: 20, w: 0.5, shutter: 0x4f6b7a }, { b: 24, t: 29, w: 0.5, shutter: 0x4f6b7a }], 0xffffff)); hip(s, 30, 14, z + 32, 11, 13, 7, rf);
    for (let k = 0; k < 10; k++) { const [i, j] = k < 6 ? [20 + k * 5.4, 70 + (k * 5.4) / 9 - 1] : [73 - 2, 28 + (k - 6) * 8]; s.box(i - 0.6, j - 1, z + 18, 1.2, 1.6, 1, 0x6b4a30); s.line([i, j - 1, z + 20], [k < 6 ? i + 0.2 : i + 2.8, k < 6 ? j + 2.6 : j, z + 20.4], 0x22262a, 3); }
    for (const [i, j] of [[60, 9], [74, 23], [72, 61], [50, 73], [14, 70]] as const) s.prism([[i - 4, j - 4], [i + 4, j - 4], [i + 5, j + 3], [i + 1, j + 5], [i - 4, j + 4]], 0, z + 21, mat, 0xd8d2c4);
    flagpole(s, 36, 24, z + 38, 22, (u, q) => (q > 4 ? 0xce1126 : q > 2 ? (Math.abs(u - 2) < 0.5 ? 0x111111 : 0xfcd116) : 0x006b3f));
    for (const [i, j] of [[30, 50], [40, 56], [24, 60]] as const) { s.line([i, j, z], [i + 0.6, j, z + 16], 0x7a5f42, 2); for (let k = 0; k < 9; k++) { const a = k * 0.7; s.line([i + 0.6, j, z + 16], [i + 0.6 + Math.cos(a) * 2.6, j + Math.sin(a) * 2.6, z + 13], 0x4f8a3c, 2); } }
    for (let k = 0; k < 9; k++) folk(s, 24 + rnd(k, 1) * 26, 32 + rnd(k, 2) * 28, z + 2, k);

  } }),
  // red sandstone screens, the twin-turreted Lahori Gate and marble pavilions inside
  redFort: (s, c, roof) => {
    s.box(0, 0, 0, 80, 80, 1, 0x9a8f74, lawn(0x86a552));
    const st = ashlar(c, 5, 3, 1.9, 0.09);
    const W = roof;
    s.box(6, 6, 1, 68, 60, 3, 0x8a7a5a, lawn(0x7fae52));
    s.flat(34, 40, 4.2, 12, 26, paving(0xd9b08a));
    const face: Tex = (u, q, a, h) => (q > h - 1 || Math.abs(q - h * 0.66) < 0.5 ? sh(c, 1.18) : mod(u, 3) > 0.5 && mod(u, 3) < 2.5 && q > h * 0.7 && q < h * 0.9 ? sh(c, 0.84) : st(u, q, a, h));
    ring(s, [[4, 4], [76, 4], [76, 66], [4, 66]], 0, 27, face, false, sh(c, 0.95));
    const chhatri = (i: number, j: number, z: number, r: number) => { for (let k = 0; k < 6; k++) s.line([i + Math.cos(k * 1.05) * r * 0.8, j + Math.sin(k * 1.05) * r * 0.8, z], [i + Math.cos(k * 1.05) * r * 0.8, j + Math.sin(k * 1.05) * r * 0.8, z + 4], sh(c, 1.1), 2); s.lathe(i, j, z + 4, [[r * 1.35, 0], [r * 1.2, 0.8]], () => sh(c, 1.1), { seg: 12 }); cupola(s, i, j, z + 4.6, r, r * 3, W, { bulb: 0.2, ribs: 10 }); finial(s, i, j, z + 4 + r * 3, 3); };
    for (const [i, j] of [[4, 66], [22, 66], [58, 66], [76, 66], [76, 45], [76, 24], [76, 4], [4, 4], [40, 4]] as const) { turret(s, i, j, 0, 3.2, 31, face, { sides: 8, slits: [12, 22] }); chhatri(i, j, 31, 1.5); }
    // Lahori Gate
    for (const i of [32, 48]) { turret(s, i, 69, 0, 4, 46, face, { sides: 8, slits: [14, 26, 36] }); chhatri(i, 69, 46, 2.4); }
    s.box(33, 62, 0, 14, 8, 44, gated(framed(st, sh(c, 1.2), 2, 3, 0.6), 7, 3.2, 28, W), sh(c, 0.98));
    for (let k = 0; k < 7; k++) { const i = 34 + k * 2; s.box(i - 0.3, 68.6, 44, 0.6, 0.8, 4, sh(c, 1.1)); cupola(s, i, 69, 48, 0.85, 3, W, { bulb: 0.2, ribs: 6 }); }
    for (const i of [33.6, 46.4]) s.lathe(i, 69, 44, [[0.5, 0], [0.4, 14], [0.8, 15], [0, 19]], () => W, { seg: 8 });
    // halls of audience in the garden
    const hallw = (i: number, j: number, a: number, b: number, h: number, col: number) => { s.box(i, j, 4, a, b, h, (u, q) => (q > h - 2.4 ? sh(col, 1.06) : opening(mod(u, 2.6), q, 1.3, { b: 0, t: h - 4, w: 0.95, arch: 2, glass: 0x5a3a2c }, col) || col), sh(col, 1.02)); for (const [x, y] of [[0.5, 0.5], [a - 0.5, b - 0.5], [a - 0.5, 0.5], [0.5, b - 0.5]] as const) chhatri(i + x, j + y, 4 + h, 0.8); };
    hallw(28, 26, 24, 9, 14, sh(c, 1.1));
    hallw(56, 14, 14, 8, 13, 0xf3ecdc);
    hallw(56, 30, 14, 8, 13, 0xf3ecdc);
    s.box(12, 14, 4, 11, 9, 14, 0xf3ecdc); for (const x of [14.4, 17.5, 20.6]) { cupola(s, x, 18, 18, 1.7, 7, 0xffffff, { bulb: 0.4 }); finial(s, x, 18, 25, 3); }
    s.flat(20, 44, 4.3, 8, 14, 0x4f8fb4); s.flat(52, 44, 4.3, 8, 14, 0x4f8fb4);
    flagpole(s, 40, 64, 48, 24, (_u, q) => (q > 4 ? 0xff9933 : q > 2 ? 0xffffff : 0x138808));
    wood(s, 12, [12, 40, 58, 20], () => 4, 5, 'leaf', (i) => i > 30 && i < 50);
    for (let k = 0; k < 16; k++) folk(s, 32 + rnd(k, 1) * 16, 71 + rnd(k, 2) * 8, 1, k);
  },
  amberFort: (s, c) => {
    // honey palace terraces above Maota Lake, walls running over the Aravalli ridge
    s.terrain(0, 0, 80, 26, 1.25, (i, j) => (46 + 34 * vn(i / 16, 2, 4)) * Math.min(1, (26 - j) / 13) ** 0.7 * Math.min(1, (81 - i) / (13 + vn(j / 3, 1, 5) * 6)) ** 0.7, rock(0xa58a62, { grass: 0x8c8f52, flat: 0.72, bed: 6 }));
    const hf = crag(s, 40, 42, 39, 30, 26, 0xa8875a, { steep: 0.4, grass: 0x8f9554, flat: 0.8 });
    s.box(0, 72, 0, 80, 8, 1, 0x4a7f86, ripples(0x4f8f94));
    const st = plaster(c, 5);
    const T = 0xf3e3c4;
    const Y = plaster(sh(c, 1.08), 7);
    const lat: Row[] = [{ b: 5, t: 10, w: 0.4, arch: 2 }, { b: 15, t: 21, w: 0.5, arch: 2 }, { b: 26, t: 31, w: 0.4, arch: 2 }];
    const ch = (i: number, j: number, z: number, r: number) => { s.lathe(i, j, z, [[r * 0.8, 0], [r * 0.8, 4.5], [r * 1.3, 4.6], [r * 1.1, 5.4]], (az, q) => (q < 4.5 && mod(az * 8, 1) > 0.3 ? 0x5a4630 : T), { seg: 16 }); cupola(s, i, j, z + 5.2, r, r * 3, sh(c, 1.1), { ribs: 10, bulb: 0.15 }); finial(s, i, j, z + 5 + r * 3, 3); };
    const block = (i: number, j: number, z: number, a: number, b: number, h: number) => { s.box(i, j, z, a, b, h, windows(framed(Y, T, 2, 1.6, 0), 2.8, lat.filter((r) => r.t < h - 2), T), paving(0xe0c79a)); for (const [x, y] of [[1, b - 1], [a - 1, b - 1], [a - 1, 1]] as const) ch(i + x, j + y, z + h, 1.3); };
    ring(s, [[8, 30], [70, 26], [72, 58], [44, 66], [10, 62]], 8, 28, st, false, sh(c, 0.96));
    court(s, [[8, 30], [70, 26], [72, 58], [44, 66], [10, 62]], 28, 0xe0c79a);
    block(12, 32, 28, 26, 12, 36);
    block(36, 28, 28, 20, 14, 46);
    block(54, 30, 28, 14, 20, 34);
    block(14, 48, 20, 18, 12, 26);
    // Ganesh Pol: the painted gate between two storeys of lattice
    s.box(36, 44, 22, 14, 7, 38, gated((u, q, a, h) => (q > 26 ? (mod(u, 1.6) > 0.4 && q > 29 && q < 34 ? 0x7a5a3c : T) : (F(u) + F(q / 3)) % 3 ? 0xe6c48a : (F(u) % 2 ? 0xb5654a : 0x5f8a78)) || h + a, 7, 2.6, 21, 0xfff3d8), paving(0xe0c79a));
    for (const i of [37, 43, 49]) ch(i, 49.6, 60, 1.3);
    // Diwan-i-Aam colonnade, Suraj Pol
    s.box(52, 52, 24, 14, 7, 16, (u, q) => (q > 13 ? T : opening(mod(u, 2.3), q, 1.15, { b: 0, t: 11, w: 0.85, arch: 2, glass: 0x6a4a30 }, T) || sh(0xc98a6a, 1)), paving(0xe0c79a));
    for (const [i, j] of [[70, 26], [72, 58], [44, 66], [10, 62]] as const) { turret(s, i, j, 6, 3.4, 32, st, { sides: 8, slits: [18, 26] }); ch(i, j, 38, 1.7); }
    // garden island in the lake
    s.box(16, 72.6, 0, 18, 6, 2.4, 0xc9a874, (u, q) => (mod(u, 3) < 0.5 || mod(q, 7) < 1 ? 0xe0c79a : 0x5f9440));
    curtain(s, 2, 14, 40, 10, 44, 12, st); curtain(s, 40, 10, 78, 14, 44, 12, st);
    wood(s, 14, [2, 62, 76, 9], hf, 5);
  },
  narikala: fort({ top: 50, rockC: 0xa8926c, steep: 0.5, grass: 0x7d8f4c, rockSize: [40, 36], ring: [[14, 28], [36, 18], [62, 24], [68, 42], [48, 54], [20, 50]], h: 20,
    towers: [[14, 28, 3.4, 30, 's'], [36, 18, 3.2, 34], [62, 24, 3.6, 36, 's'], [68, 42, 3.2, 28], [48, 54, 3.4, 30], [20, 50, 3, 28, 's']], extra: (s, z, _m, c, _r, hf) => {
      // St Nicholas Church inside the walls, brick bath domes and balconied houses below
      const st = ashlar(0xd9c08e, 6, 2.8, 1.6);
      hall(s, 34, 32, z + 4, 15, 8, 20, 8, st, clay(0xb0603f, 3), { trim: 0xefe0bc, rows: [{ b: 6, t: 14, w: 0.32, arch: 1 }], pitch: 3.6 });
      hall(s, 38, 28, z + 4, 7, 16, 20, 8, st, clay(0xb0603f, 3), { trim: 0xefe0bc, axis: 'y', rows: [{ b: 6, t: 14, w: 0.32, arch: 1 }], pitch: 3.6 });
      drum(s, 41.5, 36, z + 26, 2.9, 15, 0xe0c998, 8); s.lathe(41.5, 36, z + 41, [[3.6, 0], [0.1, 17]], (az, q, r) => clay(0xb0603f, 5)(az * 20 * Math.max(0.3, r / 3), q, 9, 9)); finial(s, 41.5, 36, z + 57, 5);
      for (let k = 0; k < 7; k++) { const i = 10 + k * 4.6; s.box(i - 2, 71, 0, 4.4, 5, 5, brick(0xb5714a, k)); cupola(s, i, 73.5, 5, 1.9, 5.5, 0xb87a52, { ribs: 8 }); }
      for (let k = 0; k < 8; k++) { const i = 42 + (k % 5) * 7; const j = 62 + F(k / 5) * 8; const h = 15 + rnd(k, 3) * 5; hall(s, i, j, Math.max(0, hf(i, j) - 4), 6, 5.6, h, 4, plaster([0xe8c9a0, 0xc9d6d0, 0xe6b0a0, 0xf0e0c0][k % 4], k), clay(0xa8553a, 3), { hip: true, trim: 0xffffff, pitch: 1.9, rows: [{ b: 3, t: 7, w: 0.36 }] }); s.wall(i, j + 6.3, i + 6, j + 6.3, Math.max(0, hf(i, j) - 4) + 8, Math.max(0, hf(i, j) - 4) + 14, (u, q) => (mod(u, 1) < 0.25 || q < 2.4 || q > 5 ? 0x7a4f34 : 0x3a2a20)); }
      wood(s, 22, [4, 50, 40, 20], hf, 6);
    } }),
  alcatraz: (s, c, roof) => {
    // The Rock: cell house on top, lighthouse, water tower, ruined warden's house
    const hf = crag(s, 40, 40, 40, 37, 27, 0x9a8a6c, { steep: 0.4, grass: 0x73904a, flat: 0.55 });
    const st = plaster(c, 5);
    const z = 26;
    s.box(20, 28, z, 40, 18, 26, windows(framed(st, sh(c, 1.1), 2, 2, 0), 3, [{ b: 5, t: 20, w: 0.6 }], sh(c, 1.1)), sheet(0xb9b4a6, 3, 3));
    s.box(23, 32, z + 26, 34, 5, 5, windows(st, 2, [{ b: 1, t: 4, w: 0.6 }], c), 0xc9c4b6);
    s.box(56, 26, z, 12, 13, 18, windows(st, 2.8, [{ b: 3, t: 7, w: 0.5 }, { b: 10, t: 14, w: 0.5 }], sh(c, 1.1)), 0xb9b4a6);
    turret(s, 66, 43, z - 3, 1.9, 56, (u, q, W, H) => sh(st(u, q, W, H), 1.08), { sides: 8, slits: [20, 38] });
    s.lathe(66, 43, z + 53, [[2.6, 0], [2.6, 1], [1.4, 1.1], [1.4, 6], [1.8, 6.2], [0.2, 9]], (_a, q) => (q > 1.4 && q < 6 ? 0xffe9a8 : 0x3a3f45), { seg: 12 });
    // warden's house: a roofless shell
    s.wall(62, 58, 72, 58, z - 12, z + 6, st, { cut: (u, q) => (mod(u, 2.5) > 0.7 && mod(u, 2.5) < 1.8 && mod(q, 8) > 2.5 && mod(q, 8) < 6.5) || q > 15 + vn(u, 2, 3) * 4 });
    s.wall(72, 49, 72, 58, z - 12, z + 6, st, { cut: (u, q) => (mod(u, 2.5) > 0.7 && mod(u, 2.5) < 1.8 && mod(q, 8) > 2.5 && mod(q, 8) < 6.5) || q > 15 + vn(u, 4, 3) * 4 });
    // barracks on the dock side, water tower with its legs
    s.box(22, 62, 1, 34, 8, 27, windows(framed(plaster(0xd9c9a8, 6), 0xe9e0cc, 2, 1.6, 0), 2.8, [{ b: 3, t: 8, w: 0.5 }, { b: 11, t: 16, w: 0.5 }, { b: 19, t: 24, w: 0.5 }], 0xe9e0cc)); hip(s, 22, 62, 28, 34, 8, 4, slate(roof, 3), 3);
    const wt: Pt = [14, 34];
    for (const [x, y] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]] as const) s.line([wt[0] + x * 1.2, wt[1] + y * 1.2, z - 4], [wt[0] + x, wt[1] + y, z + 32], 0x8a8f92, 2);
    for (const q of [6, 16, 26]) { s.line([wt[0] - 2.5, wt[1] + 2.5, z + q], [wt[0] + 2.5, wt[1] + 2.5, z + q + 8], 0x9aa0a3, 1); s.line([wt[0] + 2.5, wt[1] + 2.5, z + q], [wt[0] + 2.5, wt[1] - 2.5, z + q + 8], 0x9aa0a3, 1); }
    s.lathe(wt[0], wt[1], z + 32, [[0.5, -4], [3.4, 0], [3.4, 13], [0.1, 18]], (az, q) => (q > 4 && q < 9 && mod(az * 9, 1) > 0.5 ? 0xb5473a : 0xdfe0dc));
    s.box(60, 72, 0, 16, 5, 3, boards2(0x7a5f42), 0x9a7a58);
    s.box(14, 48, z - 14, 5, 5, 22, windows(st, 3, [{ b: 15, t: 20, w: 0.8 }], c)); // guard tower
    wood(s, 14, [8, 50, 60, 12], hf, 5);
    for (let k = 0; k < 9; k++) folk(s, 60 + rnd(k, 1) * 15, 73 + rnd(k, 2) * 3, 3, k);
  },
  frontenac: (s, c, roof) => {
    // château hotel over the Dufferin terrace: brick, stone corners, acres of green copper roof
    crag(s, 40, 40, 40, 39, 22, 0x857c6e, { steep: 0.22, grass: 0x5f8f42, flat: 0.5, pow: 0.5 });
    const br = brick(sh(c, 1.08), 5);
    const T = 0xe0d3ba;
    const cu = sheet(roof, 3, 0.9);
    const z = 21;
    const wing = (i: number, j: number, a: number, b: number, h: number, rh: number, axis: 'x' | 'y', d: number) => {
      const rows: Row[] = Array.from({ length: F((h - 4) / 6) }, (_, k) => ({ b: 3 + k * 6, t: 6.8 + k * 6, w: 0.36 }));
      s.box(i, j, z, a, b, h, windows(band(framed(br, T, 9, 1.6, 0.6), 0, 9, ashlar(T, 4)), 1.9, rows, T));
      hip(s, i, j, z + h, a, b, rh, cu, Math.min(a, b) / 2 - 0.6);
      for (let k = 0; k < d; k++) { const at = ((k + 0.5) / d) * (axis === 'x' ? a : b); const [x, y] = axis === 'x' ? [i + at - 0.7, j + b - 1.6] : [i + a - 1.6, j + at - 0.7]; s.box(x, y, z + h, 1.4, 1.4, 6, windows(br, 1.4, [{ b: 1.4, t: 4.6, w: 0.34 }], T)); hip(s, x, y, z + h + 6, 1.4, 1.4, 6, cu, 0.7, 0.2); }
    };
    wing(8, 26, 24, 10, 36, 14, 'x', 6);
    wing(8, 34, 10, 26, 34, 14, 'y', 5);
    wing(44, 24, 26, 10, 36, 14, 'x', 6);
    wing(60, 32, 10, 26, 34, 14, 'y', 5);
    wing(18, 52, 44, 9, 30, 13, 'x', 9);
    wing(28, 24, 20, 20, 74, 30, 'x', 5);
    wing(28, 28, 20, 16, 74, 2, 'y', 4);
    for (const [i, j, h, r] of [[28, 44, 78, 2.4], [48, 44, 78, 2.4], [48, 24, 78, 2.4], [18, 60, 40, 3], [62, 60, 40, 3], [70, 33, 44, 3], [9, 27, 44, 2.6]] as const) turret(s, i, j, z, r, h, (u, q, W, H) => (mod(q, 6) < 0.8 ? T : br(u, q, W, H)), { slits: [h - 28, h - 18, h - 9], glass: 0x3b4658, gallery: 2, roof: r * 8, rc: cu, gold: true });
    for (const [i, j] of [[35, 30], [42, 36], [14, 30], [54, 27], [30, 56], [50, 56]] as const) s.box(i, j, z + (i > 28 && i < 48 && j < 44 ? 90 : 34), 1.4, 1.4, 16, br, T);
    s.box(4, 68, 0, 72, 7, z - 6, ashlar(0xa89f8c, 5), boards2(0x9a7a58)); // boardwalk with its pavilions
    s.wall(4, 75, 76, 75, z - 6, z - 3.4, 0x3f6a55, { cut: (u, q) => q < 2 && mod(u, 0.75) > 0.25, noShadow: true });
    for (const i of [14, 38, 62]) { for (let k = 0; k < 6; k++) s.line([i + Math.cos(k * 1.05) * 2, 71.5 + Math.sin(k * 1.05) * 2, z - 6], [i + Math.cos(k * 1.05) * 2, 71.5 + Math.sin(k * 1.05) * 2, z + 1], 0xf2ede0, 1); s.lathe(i, 71.5, z + 1, [[2.8, 0], [0.1, 7]], () => sh(roof, 1.1), { seg: 8 }); }
    for (let k = 0; k < 16; k++) folk(s, 6 + rnd(k, 1) * 68, 69 + rnd(k, 2) * 5, z - 6, k);
    wood(s, 10, [6, 62, 68, 4], () => z - 2, 5);
  },
  // six levels of Spanish bastions on the headland, domed garitas, the grey lighthouse
  elMorro: (s, c) => {
    const st = rubble(c, 5);
    crag(s, 40, 40, 40, 38, 18, 0x8f8064, { steep: 0.26, grass: 0x7aa04a, flat: 0.6, pow: 0.5 });
    const lvl = (pts: Pt[], z0: number, z1: number) => { s.prism(pts, z0, z1, st, paving(sh(c, 1.04))); for (let k = 0; k < pts.length; k++) { const [a, b] = [pts[k], pts[(k + 1) % pts.length]]; s.prism([a, b, [b[0] * 0.98 + 0.8, b[1] * 0.98 + 0.8], [a[0] * 0.98 + 0.8, a[1] * 0.98 + 0.8]], z1, z1 + 3, st, sh(c, 1.1)); } };
    lvl([[8, 14], [64, 10], [76, 34], [70, 66], [44, 76], [30, 60], [10, 62]], 4, 28);
    lvl([[12, 16], [54, 14], [64, 34], [60, 54], [40, 60], [28, 50], [14, 52]], 20, 44);
    lvl([[14, 18], [44, 16], [50, 30], [46, 42], [16, 42]], 40, 58);
    const garita = (i: number, j: number, z: number) => { s.lathe(i, j, z - 8, [[0.3, 0], [1.8, 6], [1.8, 15], [2.1, 15.5]], (az, q) => (q > 9 && q < 13 && mod(az * 6, 1) > 0.42 && mod(az * 6, 1) < 0.58 ? 0x2a221b : sh(c, 1.04)), { seg: 16 }); cupola(s, i, j, z + 7.4, 1.8, 5, sh(c, 1.06), { ribs: 8 }); s.ball(i, j, z + 13, 0.4, 1, sh(c, 1.1)); };
    for (const [i, j, z] of [[76, 34, 30], [70, 66, 30], [44, 76, 30], [10, 62, 30], [64, 34, 46], [60, 54, 46], [40, 60, 46], [14, 52, 46]] as const) garita(i, j, z);
    // barracks vaults facing the upper court; the ramp; guns along the water battery
    s.box(18, 20, 58, 24, 6, 13, (u, q) => (opening(mod(u, 3), q, 1.5, { b: 0, t: 9, w: 0.95, arch: 1, glass: 0x4a3a2a }, 0xf3e8d0) || plaster(0xe8cf98, 4)(u, q, 9, 13)), sh(c, 1.05));
    s.box(36, 30, 58, 8, 8, 10, windows(st, 3, [{ b: 2, t: 7, w: 0.5 }], sh(c, 1.2)), sh(c, 1.05));
    s.lathe(40, 34, 68, [[2.6, 0], [2.2, 24], [2.8, 25], [2.8, 26.5]], (az, q) => (mod(az * 8, 1) < 0.14 ? 0xf0ede4 : mod(q, 9) > 5 && mod(q, 9) < 7.4 && mod(az * 8, 1) > 0.45 && mod(az * 8, 1) < 0.65 ? 0x2f3338 : 0x8a8d8f), { seg: 8 });
    s.lathe(40, 34, 94.5, [[1.5, 0], [1.5, 5], [1.9, 5.2], [0.2, 9]], (_a, q) => (q < 5 ? 0xffedb0 : 0x2f3338), { seg: 12 });
    for (let k = 0; k < 7; k++) s.line([66 - k * 3.4, 65.5 + k * 1.2, 30.5], [67 - k * 3.4, 69 + k * 1.2, 31], 0x23262a, 3);
    [[22, 0xc8102e], [26, 0xf4f4f4], [30, 0x1f3f8a]].forEach(([i, col], k) => flagpole(s, i, 38, 58, 26, (_u, q) => (k === 0 ? (mod(q, 2.4) < 1.2 ? 0xffffff : 0xc8102e) : k === 1 ? (Math.abs(q - 3 - (_u - 2) * 1.4) < 0.6 || Math.abs(q - 3 + (_u - 2) * 1.4) < 0.6 ? 0xc8102e : 0xffffff) : _u < 1.6 - Math.abs(q - 3) * 0.5 ? 0x1f4fa3 : mod(q, 2.4) < 1.2 ? 0xffffff : col)));
    for (let k = 0; k < 12; k++) folk(s, 44 + rnd(k, 1) * 14, 34 + rnd(k, 2) * 16, 44, k);

  },
  // Gaziantep: a round mound faced with cut stone, twelve towers and a bridge to the gate
  gaziantepCastle: (s, c) => {
    const z = 48;
    s.box(0, 0, 0, 80, 80, 0.6, 0x9a8f7c, paving(0xb9ad98));
    s.lathe(40, 39, 0, [[37, 0], [35, 8], [26, z]], (az, q) => { const i = 40 + Math.cos(az * 6.283) * 30; const g = vn(az * 40, q / 8, 4); return g > 0.5 - (q < 14 ? 0.12 : 0) && q < z - 6 ? sh(0x8f9a5a, 0.82 + rnd(az * 700, q * 2, 3) * 0.3) : sh(0xb09a74, 0.84 + rnd(az * 120, q / 2.5, 5) * 0.2 + (i > 0 ? 0 : 0)); }, { seg: 48 });
    s.lathe(40, 39, z, [[26, 0], [0, 0.01]], (az, _q, r) => sh(0xc0ae8c, 0.92 + vn(az * 30, r / 3, 3) * 0.14), { seg: 40 });
    const st = ashlar(c, 5, 3, 1.8, 0.13);
    const n = 12;
    const at = (k: number, r = 25): Pt => [40 + Math.cos((k / n) * 6.283 + 0.26) * r, 39 + Math.sin((k / n) * 6.283 + 0.26) * r];
    for (let k = 0; k < n; k++) { const [a, b] = [at(k), at(k + 1)]; curtain(s, a[0], a[1], b[0], b[1], z - 8, 26, st, 1.8, true, sh(c, 1.02)); }
    for (let k = 0; k < n; k++) { const q = at(k, 25.6); if (k % 2) keep(s, q[0] - 3, q[1] - 3, z - 14, 6, 6, 38, windows(st, 3, [{ b: 22, t: 27, w: 0.36 }], sh(c, 1.2))); else turret(s, q[0], q[1], z - 14, 3.3, 38, st, { slits: [22] }); }
    // stone bridge and gate tower toward the viewer
    const ramp = (j: number) => 40 - (j - 62) * 1.75;
    for (let j = 62; j < 79; j++) s.box(50, j, 0, 6, 1, ramp(j), [st, (u, q) => (opening(j - 62 + u - F((j - 62 + u) / 5.6) * 5.6, q, 2.8, { b: 0, t: ramp(j) - 5, w: 1.9, arch: 2, glass: 0x4a4030 }, sh(c, 1.16)) || st(j + u, q, 9, 22))], paving(0xc9b996));
    keep(s, 48.5, 56, 0, 9, 8, 66, gated(windows(st, 4, [{ b: 48, t: 54, w: 0.45, arch: 1 }], sh(c, 1.2)), 4.5, 1.8, 36, sh(c, 1.2)));
    s.box(30, 28, z, 9, 8, 13, st, sh(c, 1.05)); cupola(s, 34.5, 32, z + 13, 3.6, 9, 0x9aa5ad); s.lathe(42, 30, z, [[1.1, 0], [1, 24], [1.7, 25], [1.7, 28], [0.9, 28.2], [0.9, 34], [0.1, 42]], () => sh(c, 1.08), { seg: 12 });
    flagpole(s, 40, 40, z, 46, turk);
    for (let k = 0; k < 12; k++) folk(s, 50.6 + rnd(k, 1) * 4.6, 64 + rnd(k, 2) * 12, ramp(64 + rnd(k, 2) * 12), k);
    for (const [i, j] of [[8, 70], [16, 75], [30, 77], [68, 70], [75, 60]] as const) tree(s, i, j, 0, 2.2, 0x6f8f42, i);
  },
  grandMasterRhodes: (s, c, roof) => {
    s.box(0, 0, 0, 80, 80, 1, 0x8f8672, paving(0xc0b293));
    const st = ashlar(c, 5, 3, 1.9, 0.12);
    const T = sh(c, 1.16);
    const rf = clay(0xb0693f, 3);
    s.box(12, 14, 1, 56, 50, 4, st, paving(0xd0c09a));
    const rows: Row[] = [{ b: 6, t: 10, w: 0.36 }, { b: 20, t: 28, w: 0.55, arch: 1 }];
    const body = windows(st, 4.4, rows, T);
    for (const [i, j, a, b] of [[14, 16, 52, 11], [14, 27, 11, 36], [55, 27, 11, 36], [25, 52, 30, 11]] as const) {
      s.box(i, j, 1, a, b, 38, body, sh(c, 1));
      hip(s, i + 1.4, j + 1.4, 39, a - 2.8, b - 2.8, 5, rf, 4, 0);
      const n = Math.round(Math.max(a, b) / 2.3);
      for (let k = 0; k < n; k++) { if (a > b) { s.box(i + (k * a) / n, j + b - 0.7, 39, 1.3, 0.7, 5, st); } else s.box(i + a - 0.7, j + (k * b) / n, 39, 0.7, 1.3, 5, st); }
    }
    // the gate: two horseshoe towers, swelling battlements, a tall arch between
    for (const i of [33, 47]) {
      turret(s, i, 65, 1, 4.6, 48, st, { slits: [16, 32] });
      s.lathe(i, 65, 43, [[4.6, 0], [5.6, 3], [5.6, 10]], (az, q) => (q < 3 ? (mod(az * 26, 1) < 0.5 ? 0x4a3f30 : c) : st(az * 35, q, 35, 10)), { seg: 28 });
      s.lathe(i, 65, 53, [[5.6, 0], [0, 0.01]], () => sh(c, 0.98)); s.lathe(i, 65, 53, [[5.6, 0], [5.6, 4]], (az, q) => st(az * 35, q, 35, 4), { seg: 44, cut: (az, q) => q > 0.8 && mod(az * 14, 1) < 0.4 });
    }
    s.box(37, 60, 1, 6, 5, 42, gated(st, 3, 1.5, 18, T), sh(c, 1));
    keep(s, 12, 14, 1, 11, 11, 62, windows(st, 4, [{ b: 46, t: 53, w: 0.5, arch: 1 }], T), { machicol: true });
    keep(s, 58, 14, 1, 10, 10, 54, windows(st, 4, [{ b: 38, t: 45, w: 0.5, arch: 1 }], T), { machicol: true });
    keep(s, 58, 54, 1, 10, 10, 50, windows(st, 4, [{ b: 16, t: 22, w: 0.5, arch: 1 }, { b: 34, t: 41, w: 0.5, arch: 1 }], T), { machicol: true });
    for (const [i, j] of [[8, 70], [20, 73], [60, 73], [73, 66]] as const) cypress(s, i, j, 1, 1.4, 26, 0x3f6236, i);
    tree(s, 70, 74, 1, 2.2, 0x6f8f42, 4);
    for (let k = 0; k < 12; k++) folk(s, 28 + rnd(k, 1) * 26, 72 + rnd(k, 2) * 6, 1, k);
  },
  // Hamlet's castle: four copper-roofed ranges on green star bastions by the Sound
  kronborg: (s, c, roof) => {
    reef(s, 0, 0, 80, 80, 0x857c6c, 3);
    s.prism([[2, 12], [12, 2], [68, 2], [78, 12], [78, 68], [68, 78], [12, 78], [2, 68]], 0, 7, ashlar(0xa59b86, 4), lawn(0x74a24d));
    s.prism([[10, 14], [70, 10], [70, 70], [10, 70]], 5, 13, brick(0xa8604a, 4), lawn(0x79a850));
    const st = ashlar(c, 5, 2.8, 1.9, 0.09);
    const cu = sheet(roof, 3, 1);
    const T = sh(c, 1.22);
    const rows: Row[] = [{ b: 4, t: 9, w: 0.5 }, { b: 14, t: 21, w: 0.55, hood: 2 }, { b: 26, t: 32, w: 0.5 }];
    for (const [i, j, a, b, ax] of [[20, 18, 42, 9, 'x'], [18, 20, 9, 40, 'y'], [55, 20, 9, 40, 'y'], [20, 53, 42, 9, 'x']] as const) hall(s, i, j, 12, a, b, 36, 14, framed(st, T, 3, 2, 0), cu, { rows, trim: T, axis: ax, pitch: 3.4, dormers: 6 });
    const spire = (i: number, j: number, r: number, h: number, sh1: number) => { turret(s, i, j, 12, r, h, st, { sides: 8, slits: [18, h - 14], glass: 0x3b4658 }); s.lathe(i, j, 12 + h, [[r + 0.5, 0], [r * 0.8, 5], [r * 0.45, 8], [r * 0.45, 16], [r * 0.62, 17], [r * 0.25, 24], [0.12, sh1]], (az, q, rr) => (q > 9 && q < 15.6 && mod(az * 8, 1) > 0.4 ? 0x39443e : cu(az * 6.28 * Math.max(0.5, rr), q, 9, 9)), { seg: 8 }); finial(s, i, j, 12 + h + sh1 - 1, 5); };
    spire(20, 19, 3.6, 52, 42);
    spire(62, 20, 3.4, 48, 38);
    spire(62, 61, 3.4, 48, 36);
    keep(s, 15, 52, 12, 10, 10, 54, windows(st, 4, [{ b: 14, t: 21, w: 0.5 }, { b: 38, t: 45, w: 0.55 }], T)); // the cannon tower
    s.wall(36, 62.05, 46, 62.05, 12, 34, (u, q) => (Math.abs(u - 5) < 1.7 && q < 11 ? 0x2a221b : Math.abs(u - 5) < 3 && q < 16 ? T : Math.abs(u - 5) > 4.4 || q > 20 ? T : st(u, q, 10, 22)));
    for (let k = 0; k < 8; k++) s.line([22 + k * 5, 67, 14], [22 + k * 5, 70.6, 15], 0x23262a, 3);
    flagpole(s, 20, 57, 66, 24, (u, q) => (Math.abs(q - 3) < 0.8 || Math.abs(u - 1.4) < 0.35 ? 0xffffff : 0xc8102e));
    for (let k = 0; k < 9; k++) folk(s, 30 + rnd(k, 1) * 26, 64 + rnd(k, 2) * 4, 13, k);
  },
};
const boards2 = (c: number): Tex => (u, q) => sh(c, mod(u, 1) < 0.25 ? 0.76 : 0.92 + rnd(u, q / 9, 2) * 0.14);

/** Any castle without a plan of its own: curtain walls, round towers and a keep, on a crag when it has one. */
const anyCastle = (p: Params): Build => fort({
  top: p.rock ? 40 : undefined, ring: [[14, 16], [66, 14], [68, 64], [16, 66]], h: 24, halls: [[24, 26, 24, 9, 22, 12], [50, 28, 9, 24, 22, 12]],
  towers: [[14, 16, 4, 36, p.fairy ? 'c' : 'r'], [66, 14, 4, 36, p.fairy ? 'c' : 'r'], [68, 64, 4.4, 38, p.fairy ? 'c' : 'r'], [16, 66, 4.4, 38, p.fairy ? 'c' : 'r'], [36, 34, 5, 56, 's']],
});

function castle(p: Params): LandmarkSprite {
  const build = PLACES[String(p.k)] ?? anyCastle(p);
  return still(80, 80, (s) => build(s, C(String(p.c ?? '#8a8478')), C(String(p.roof ?? '#5d6d7e'))));
}

// ---------------------------------------------------------------- Japanese castles

function japanCastle(p: Params): LandmarkSprite {
  const dark = p.k === 'matsumoto' || p.c === '#2d3436';
  const osaka = p.k === 'osakaCastle';
  const WALL = 0xf6f4ee;
  return still(68, 68, (s) => {
    const tile = (u: number, q: number, W: number, H: number) => { const base = osaka ? 0x5f8f7c : dark ? 0x59606a : 0x7d858d; return mod(u, 0.75) < 0.25 ? sh(base, 0.74) : q < 1 ? sh(base, 1.25) : slate(base, 4)(u, q, W, H); };
    const EDGE = osaka ? 0xd9b04a : 0xe9e9e4;
    const stoneC = ashlar(0x9c9384, 5, 4, 2.2, 0.22);
    if (p.moat) {
      s.box(0, 0, 0, 68, 68, 1.2, 0x3f6f80, ripples(0x3d7a94));
      s.prism([[7, 7], [61, 7], [61, 61], [7, 61]], 0, 7, stoneC, lawn(0x79a850));
    } else s.prism([[2, 2], [66, 2], [66, 66], [2, 66]], 0, 5, stoneC, lawn(0x79a850));
    const g = p.moat ? 6 : 5;
    /** Stone base with the sweeping "fan" slope. */
    const base = (i: number, j: number, a: number, b: number, h: number, sp: number) => {
      const n = 6;
      for (let k = 0; k < n; k++) {
        const o = (t: number) => sp * (1 - t) ** 1.8;
        const [o0, o1] = [o(k / n), o((k + 1) / n)];
        const [z0, z1] = [g + (h * k) / n, g + (h * (k + 1)) / n];
        const m: Tex = (u, q, W) => stoneC(u + o0, q + z0, W, h);
        s.face([[i - o0, j + b + o0, z0], [i + a + o0, j + b + o0, z0], [i + a + o1, j + b + o1, z1], [i - o1, j + b + o1, z1]], m);
        s.face([[i + a + o0, j + b + o0, z0], [i + a + o0, j - o0, z0], [i + a + o1, j - o1, z1], [i + a + o1, j + b + o1, z1]], m);
      }
      s.flat(i, j, g + h, a, b, 0x9a917f);
    };
    /** Eaves flaring up at the corners, with a plastered edge. */
    const skirt = (i: number, j: number, z: number, a: number, b: number, out: number, h: number, inset: number) => {
      const n = 8;
      const up = (t: number) => 2.6 * Math.abs(2 * t - 1) ** 3;
      for (let k = 0; k < n; k++) {
        const [t0, t1] = [k / n, (k + 1) / n];
        const [x0, x1] = [i - out + (a + 2 * out) * t0, i - out + (a + 2 * out) * t1];
        const [X0, X1] = [i + inset + (a - 2 * inset) * t0, i + inset + (a - 2 * inset) * t1];
        const m: Tex = (u, q, W, H) => tile(u + x0, q, W, H);
        s.face([[x0, j + b + out, z + up(t0)], [x1, j + b + out, z + up(t1)], [X1, j + b - inset, z + h], [X0, j + b - inset, z + h]], m);
        s.face([[x0, j + b + out, z + up(t0) - 1.1], [x1, j + b + out, z + up(t1) - 1.1], [x1, j + b + out, z + up(t1)], [x0, j + b + out, z + up(t0)]], EDGE);
        const [y0, y1] = [j - out + (b + 2 * out) * t0, j - out + (b + 2 * out) * t1];
        const [Y0, Y1] = [j + inset + (b - 2 * inset) * t0, j + inset + (b - 2 * inset) * t1];
        s.face([[i + a + out, y1, z + up(t1)], [i + a + out, y0, z + up(t0)], [i + a - inset, Y0, z + h], [i + a - inset, Y1, z + h]], m);
        s.face([[i + a + out, y1, z + up(t1) - 1.1], [i + a + out, y0, z + up(t0) - 1.1], [i + a + out, y0, z + up(t0)], [i + a + out, y1, z + up(t1)]], EDGE);
        s.face([[x1, j - out, z + up(t1)], [x0, j - out, z + up(t0)], [X0, j + inset, z + h], [X1, j + inset, z + h]], m);
        s.face([[i - out, y0, z + up(t0)], [i - out, y1, z + up(t1)], [i + inset, Y1, z + h], [i + inset, Y0, z + h]], m);
      }
    };
    const wall: Tex = (u, q, W, H) => {
      const k = mod(u - W / 2 + 40, 2.6) - 1.3;
      const win = q > H * 0.36 && q < H * 0.72 && Math.abs(k) < 0.85;
      if (dark) {
        if (q > H * 0.62) return win && q < H * 0.74 ? 0x3a4048 : WALL;
        return win ? (mod(u, 0.5) < 0.25 ? 0xd8d2c4 : 0x24282d) : mod(q, 2.2) < 0.5 ? 0x1f2327 : sh(0x343b42, 0.94 + rnd(u / 3, q / 2.2, 3) * 0.16);
      }
      if (osaka && q > H * 0.8) return mod(u, 1.6) < 0.6 ? 0xe0b84a : 0x2f4a42;
      if (win) return mod(u, 0.5) < 0.25 ? 0xe6e2d8 : 0x4a5058;
      return sh(WALL, q < 1.5 ? 0.88 : 0.97 + vn(u / 3, q / 5, 4) * 0.05);
    };
    /** Triangular (chidori) or curved (kara) gable set into a roof; `side` picks the near left or right slope. */
    const dormer = (i: number, j: number, z: number, w: number, h: number, d: number, side: 'y' | 'x', kara = false) => {
      const face: Tex = (u, q, W) => { const e = Math.abs(u - W / 2) / (W / 2); return e + q / h > 0.82 ? EDGE : osaka ? (q > h * 0.25 && e < 0.3 ? 0xe0b84a : 0x2f4a42) : q < h * 0.3 && e < 0.25 ? 0x4a5058 : WALL; };
      if (kara) {
        const n = 8;
        for (let k = 0; k < n; k++) {
          const f = (t: number) => h * Math.sin(Math.PI * t) ** 1.4;
          const [t0, t1] = [k / n, (k + 1) / n];
          if (side === 'y') { s.face([[i - w + 2 * w * t0, j, z + f(t0)], [i - w + 2 * w * t1, j, z + f(t1)], [i - w + 2 * w * t1, j - d, z + f(t1)], [i - w + 2 * w * t0, j - d, z + f(t0)]], tile); s.wall(i - w + 2 * w * t0, j - 0.05, i - w + 2 * w * t1, j - 0.05, z, z + Math.max(f(t0), f(t1)), (_u, q) => (q > f((t0 + t1) / 2) - 1.4 ? EDGE : osaka ? 0xe0b84a : 0xe6ddc6)); }
          else { s.face([[i, j + w - 2 * w * t0, z + f(t0)], [i, j + w - 2 * w * t1, z + f(t1)], [i - d, j + w - 2 * w * t1, z + f(t1)], [i - d, j + w - 2 * w * t0, z + f(t0)]], tile); s.wall(i - 0.05, j + w - 2 * w * t0, i - 0.05, j + w - 2 * w * t1, z, z + Math.max(f(t0), f(t1)), (_u, q) => (q > f((t0 + t1) / 2) - 1.4 ? EDGE : osaka ? 0xe0b84a : 0xe6ddc6)); }
        }
        return;
      }
      if (side === 'y') gable(s, i - w, j - d, z, 2 * w, d, h, 'y', tile, face, 0.35);
      else gable(s, i - d, j - w, z, d, 2 * w, h, 'x', tile, face, 0.35);
    };
    /** A keep of several storeys, each smaller, roofs between. */
    const tower = (i: number, j: number, z: number, a: number, b: number, tiers: number, h: number, step: number, out: number, topAxis: 'x' | 'y', gables: ((k: number, i: number, j: number, z: number, a: number, b: number) => void) | null) => {
      for (let k = 0; k < tiers; k++) {
        s.box(i, j, z, a, b, h, wall);
        const last = k === tiers - 1;
        if (!last) {
          skirt(i, j, z + h, a, b, out, 6.5, step);
          gables?.(k, i, j, z + h, a, b);
          i += step; j += step; a -= 2 * step; b -= 2 * step;
          z += h + 4.5;
        } else {
          // hip-and-gable crown with golden shachihoko
          skirt(i, j, z + h, a, b, out, 5.5, 0.9);
          const zz = z + h + 5;
          const face: Tex = (u, q, W, H) => (Math.abs(u - W / 2) / (W / 2) + q / H > 0.8 ? EDGE : dark ? 0x3a4048 : WALL);
          gable(s, i + 0.9, j + 0.9, zz, a - 1.8, b - 1.8, 9, topAxis, tile, face, 0.5);
          const [e0, e1]: [number, number, number][] = topAxis === 'x' ? [[i + 0.6, j + b / 2, zz + 9], [i + a - 0.6, j + b / 2, zz + 9]] : [[i + a / 2, j + 0.6, zz + 9], [i + a / 2, j + b - 0.6, zz + 9]];
          s.line(e0, e1, EDGE, 2);
          for (const e of [e0, e1]) { s.mark(e[0], e[1], e[2] + 1, 0xf1c40f, 3, 3); s.mark(e[0], e[1], e[2] + 3, 0xf8dc6a, 2, 5); }
        }
      }
    };
    if (p.k === 'himeji') {
      // the White Heron: main keep, three small keeps joined by galleries
      base(17, 18, 26, 22, 26, 6);
      base(40, 36, 14, 14, 20, 4); base(12, 42, 13, 12, 18, 4); base(46, 14, 12, 12, 18, 4);
      tower(18, 19, g + 26, 24, 20, 5, 11, 2.1, 2.4, 'x', (k, i, j, z, a, b) => {
        if (k === 0) { dormer(i + a / 2, j + b + 1.6, z, 6, 12, 5, 'y'); dormer(i + a + 1.6, j + b / 2, z, 4, 8, 4, 'x'); }
        if (k === 1) { for (const t of [0.28, 0.72]) dormer(i + a * t, j + b + 1.4, z, 3, 7, 4, 'y'); dormer(i + a + 1.6, j + b / 2, z, 5.4, 11, 5, 'x'); }
        if (k === 2) { dormer(i + a / 2, j + b + 1.6, z, 3.4, 5.5, 4, 'y', true); dormer(i + a + 1.4, j + b / 2, z, 3, 6, 4, 'x'); }
        if (k === 3) dormer(i + a + 1.5, j + b / 2, z, 2.6, 4.5, 4, 'x', true);
      });
      tower(41, 37, g + 20, 12, 12, 3, 9, 1.7, 1.8, 'y', (k, i, j, z, a, b) => { if (k === 0) dormer(i + a / 2, j + b + 1.2, z, 2.6, 6, 3, 'y'); });
      tower(13, 43, g + 18, 11, 10, 3, 9, 1.6, 1.8, 'x', (k, i, j, z, a, b) => { if (k === 1) dormer(i + a / 2, j + b + 1.2, z, 2, 4, 3, 'y', true); });
      tower(47, 15, g + 18, 10, 10, 3, 9, 1.6, 1.8, 'y', null);
      // connecting galleries
      s.box(24, 45, g + 10, 18, 5, 14, wall); skirt(24, 45, g + 24, 18, 5, 1.4, 5, 2.4);
      s.box(49, 26, g + 10, 5, 12, 14, wall); skirt(49, 26, g + 24, 5, 12, 1.4, 5, 2.4);
    } else if (osaka) {
      base(16, 16, 36, 36, 27, 7);
      tower(18, 18, g + 27, 32, 32, 5, 11, 2.9, 2.6, 'y', (k, i, j, z, a, b) => {
        if (k === 0) { dormer(i + a / 2, j + b + 1.6, z, 7, 15, 6, 'y'); dormer(i + a + 1.6, j + b / 2, z, 5, 11, 5, 'x'); }
        if (k === 1) { dormer(i + a + 1.6, j + b / 2, z, 7, 14, 5, 'x'); for (const t of [0.26, 0.74]) dormer(i + a * t, j + b + 1.4, z, 2.8, 6, 4, 'y'); }
        if (k === 2) dormer(i + a / 2, j + b + 1.5, z, 5, 10, 5, 'y');
        if (k === 3) { dormer(i + a / 2, j + b + 1.5, z, 3, 5, 4, 'y', true); dormer(i + a + 1.4, j + b / 2, z, 3, 5, 4, 'x', true); }
      });
      // golden tigers and cranes on the top storey
      for (const t of [0.25, 0.75]) s.wall(32 + 8 * t - 3, 38.5, 34.4 + 8 * t - 3, 38.5, g + 92, g + 95, 0xf1c40f);
    } else {
      // Matsumoto, the Crow: black boards, a red moon-viewing pavilion, the small north keep
      base(20, 20, 22, 22, 14, 4); base(14, 42, 13, 12, 12, 3); base(41, 34, 12, 12, 11, 3);
      tower(21, 21, g + 14, 20, 20, 5, 11.5, 1.8, 2, 'x', (k, i, j, z, a, b) => {
        if (k === 1) dormer(i + a / 2, j + b + 1.4, z, 3.6, 8, 4, 'y');
        if (k === 2) dormer(i + a + 1.4, j + b / 2, z, 3.6, 8, 4, 'x');
        if (k === 2) dormer(i + a / 2, j + b + 1.4, z, 2.6, 4.6, 4, 'y', true);
      });
      tower(15, 43, g + 12, 11, 10, 3, 10, 1.4, 1.6, 'y', null);
      s.box(42, 35, g + 11, 10, 10, 10, (u, q) => (q < 3.4 ? (q > 2.6 || mod(u, 1) < 0.25 ? 0xc0392b : 0x3a2a24) : mod(u, 2.4) < 0.4 ? 0x3a2a24 : q > 8.6 ? WALL : 0xe9e0c8));
      skirt(42, 35, g + 21, 10, 10, 1.8, 7, 4.6);
      // the vermilion bridge
      for (let k = 0; k < 14; k++) { const z = 7 + Math.sin((k / 13) * Math.PI) * 4; s.box(22 + 0, 60 + k * 0.62, z - 2, 4, 0.62, 2, 0xa8322a, 0xb58a64); s.box(22, 60 + k * 0.62, z, 0.4, 0.62, k % 3 ? 2.4 : 3.6, 0xd0392b); s.box(25.6, 60 + k * 0.62, z, 0.4, 0.62, k % 3 ? 2.4 : 3.6, 0xd0392b); }
    }
    // gates, pines, cherry blossom
    const lo = p.moat ? [10, 58, 48] : [4, 63, 58];
    curtain(s, lo[0], lo[1], lo[0] + (osaka ? 18 : 10), lo[1], g, 7, wall, 1.2, false, 0x7d858d);
    curtain(s, lo[1], lo[0], lo[1], lo[0] + lo[2] * 0.7, g, 7, wall, 1.2, false, 0x7d858d);
    if (p.sakura) for (const [i, j, r] of [[7, 50, 2.5], [14, 60, 2.7], [25, 60, 2.8], [36, 61, 2.6], [47, 59, 2.8], [58, 60, 2.6], [61, 49, 2.6], [61, 36, 2.4], [60, 24, 2.3], [61, 8, 2.2]] as const) tree(s, i, j, g, r, i % 2 ? 0xf3b0c8 : 0xf8c8d8, i);
    const pine = (i: number, j: number, r: number) => { s.line([i, j, g], [i + 0.6, j - 0.3, g + r * 4.4], 0x5a4332, 3); for (let k = 0; k < 4; k++) s.ball(i + (rnd(k, i) - 0.3) * r * 1.4, j + (rnd(k, j, 2) - 0.6) * r * 1.4, g + r * (2.4 + k * 0.9), r * 0.8, r * 0.75, (a, b, z) => sh(0x3f6b3f, 0.75 + rnd(a * 3, b * 3 + z, k) * 0.45), 0.2); };
    if (!p.sakura) for (const [i, j] of [[13, 57], [40, 56], [55, 54], [57, 30], [56, 14]] as const) pine(i, j, 2);
    for (let k = 0; k < 10; k++) folk(s, 28 + rnd(k, 1) * 24, (p.sakura ? 56 : 54) + rnd(k, 2) * 3, g, k);
  });
}

export const castles: Record<string, (p: Params) => LandmarkSprite | null> = { castle, japanCastle };
