/** Places carved, piled or perched on rock: Machu Picchu, Meteora, Nemrut, Göbeklitepe, step pyramids... */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { px } from '../raster';
import {
  C, FRONT_SUN, GREEN, JUNGLE, OLIVE, Scene, ZS, arcade, blocks, clamp, cypress, fbm, head, mat, palm, plate, reliefs, rnd, rubble, scatter, smooth, strata, tiles, tint, tree, turf, vn, water, worn,
  ell, tube, type Mat, type V3,
} from './ancient-scene';

const S = (v: unknown, d: string) => (typeof v === 'string' ? v : d);

// ---------------------------------------------------------------- Machu Picchu

export function machuPicchu(): LandmarkSprite {
  const s = new Scene(90, 90);
  const peak = (i: number, j: number, a: number, b: number, h: number, r: number, e: number, seed: number) => {
    const an = Math.atan2(j - b, i - a), d = Math.hypot(i - a, j - b) / (r * (0.86 + 0.34 * vn(an * 2.4 + 9, 1, seed)));
    return d > 1 ? 0 : h * (1 - d) ** e * (0.93 + 0.14 * vn(i * 0.3, j * 0.3, seed + 2));
  };
  const level = (i: number, j: number) => {
    // terraces step down on both near sides, the city ridge lies behind them
    const w = 3 * vn(i * 0.08, j * 0.08, 4);
    const e = Math.min(89 - i, 89 - j, (170 - i - j) * 0.6) + w;
    const n = Math.floor(e / 3);
    return n < 10 ? Math.max(0, n) * 6.4 : 64 + 5 * Math.min(2, Math.floor(Math.max(0, 46 - Math.max(i, j)) / 7));
  };
  const plaza = (i: number, j: number) => i > 27 && i < 54 && j > 35 && j < 43;
  const crag = (i: number, j: number) => Math.max(peak(i, j, 13, 9, 206, 38, 1.25, 3), peak(i, j, 1, 34, 128, 26, 1.1, 5), peak(i, j, 42, -2, 118, 27, 1.1, 8), peak(i, j, 66, -4, 82, 22, 1.1, 11));
  const h = (i: number, j: number) => Math.max(plaza(i, j) ? 61 : level(i, j), crag(i, j));
  const wild = new Uint8Array(91 * 91); // cells left to the forest
  for (let i = 0; i < 90; i++) for (let j = 0; j < 90; j++) wild[i * 91 + j] = crag(i + 0.5, j + 0.5) > level(i + 0.5, j + 0.5) - 2 ? 1 : 0;
  const wall = blocks(2.4, 1.3, 3, 0.72, 0.3), forest = turf('#4d7a38', '#6d8f42', '#8c877c', 5, 0.7);
  const pale = C('#a8a090');
  s.field(0, 0, 90, 90, 1, h, mat('#6f9c44', (i, j, z, f) => {
    if (z > 76 || i + j < 44 || wild[(i | 0) * 91 + (j | 0)]) {
      // granite faces breaking through cloud forest
      const n = vn((i - j) * 0.35, z * 0.035, 7);
      return f !== 0 && n > 0.6 ? C('#9c968a', 0.76 + 0.34 * vn((i + j) * 0.9, z * 0.12, 9)) : tint(forest(i, j, z, 0, 0), 0.8 + 0.34 * rnd(i * 1.8, j * 1.8 + z * 0.3, 4));
    }
    if (f !== 0) return tint(pale, wall(i, j, z, f, 0));
    return 0.88 + 0.12 * vn(i * 0.5, j * 0.5, 2) + 0.1 * rnd(i * 2, j * 2, 3);
  }));
  // ---- the city: roofless granite houses in rows, a few thatched again
  const stone = mat('#b3ab9b', blocks(1.8, 1.3, 6, 0.74, 0.28)), thatch = mat('#b59a5e', (i, j, z) => 0.82 + 0.3 * rnd((i - j) * 3, z, 4));
  const floor = mat('#7fa150', worn(3, 0.2));
  const house = (i: number, j: number, a: number, b: number, roof: boolean, along: 'i' | 'j') => {
    const z = h(i + a / 2, j + b / 2), t = 7.5;
    const niche = mat('#b3ab9b', (x, y, zz, f) => { const u = f === 2 ? y - j : x - i; return f && zz > z + 2.6 && zz < z + 6 && ((u % 2.1) + 2.1) % 2.1 > 1.45 ? 0.45 : stone.t!(x, y, zz, f, 0); });
    if (roof) { s.box(i, j, z - 3, a, b, t + 3, niche); s.roof(i - 0.6, j - 0.6, z + t - 0.6, a + 1.2, b + 1.2, 7.5, along, thatch, stone); return; }
    // four walls, gables on the short ones
    s.box(i, j, z - 3, a, 0.8, t + 3, niche); s.box(i, j, z - 3, 0.8, b, t + 3, niche);
    s.box(i + 0.8, j + 0.8, z, a - 1.6, b - 1.6, 0.4, floor);
    s.box(i, j + b - 0.8, z - 3, a, 0.8, t + 3, niche); s.box(i + a - 0.8, j, z - 3, 0.8, b, t + 3, niche);
    for (const q of [0, 1]) along === 'i' ? plate(s, [[[j, z + t], [j + b, z + t], [j + b / 2, z + t + 5.4]]], q ? i + a - 0.8 : i, 0.8, stone, 'j') : plate(s, [[[i, z + t], [i + a, z + t], [i + a / 2, z + t + 5.4]]], q ? j + b - 0.8 : j, 0.8, stone);
  };
  const rows: [number, number, 'i' | 'j'][] = [];
  for (let k = 0; k < 5; k++) { rows.push([27 + k * 6.6, 29, 'j'], [32 + k * 6.6, 22.6, 'j'], [28 + k * 6.6, 44.4, 'j'], [30 + k * 6, 50.6, 'j']); }
  for (let k = 0; k < 4; k++) rows.push([55.5, 28 + k * 6.6, 'i'], [18 + (k % 2) * 1.2, 38 + k * 5.6, 'i']);
  rows.forEach(([i, j, ax], k) => { if (Math.abs(i - 47) + Math.abs(j - 51) > 5 && peak(i, j, 13, 9, 206, 38, 1.25, 3) < 60) house(i, j, ax === 'j' ? 5.2 : 6.2, ax === 'j' ? 5 : 4.8, k % 5 === 1 || k % 7 === 3, ax); });
  // Temple of the Sun with its curved wall, Intihuatana hill, the Sacred Rock
  s.lathe(50, 52.6, 62, [[3.6, 0], [3.3, 13], [2.6, 13.1], [2.6, 4], [0, 4.1]], mat('#bdb4a2', blocks(1.7, 1.2, 9, 0.8, 0.16)), { seg: 22 });
  for (let k = 0; k < 4; k++) s.box(21 + k * 1.1, 45 + k * 1.1, 60, 9 - k * 2.2, 9 - k * 2.2, 10 + k * 4.4, stone, floor);
  s.box(25, 49, 83, 1, 1, 4.6, mat('#c9c1b0'), undefined, 0.2);
  tree(s, 41, 39.6, 61, 1.8, 9, 5, GREEN);
  // stairs down through the terraces, guards' huts on them, llamas
  for (const [a, f] of [[61.5, 0], [48, 1]] as const) for (let k = 0; k < 34; k++) { const q = 59 + k * 0.9; const i = f ? q : a, j = f ? a : q; if (i < 88 && j < 88) s.box(i, j, h(i, j) - 1, f ? 1 : 1.7, f ? 1.7 : 1, 2.8, mat('#c4bcab', worn(k, 0.2))); }
  house(66, 63, 5, 4.4, true, 'i'); house(72, 33, 4.6, 4.8, true, 'j'); house(34, 70, 5, 4.4, true, 'i'); house(77, 70, 4.6, 4, true, 'i');
  for (const [i, j, c] of [[36, 39, '#efe8da'], [45, 37.4, '#a97c52'], [74, 52, '#efe8da'], [57, 74, '#c9a57c'], [70, 77, '#efe8da']] as const) { const z = h(i, j), m = mat(c); s.box(i - 0.9, j - 0.45, z + 2, 1.8, 0.9, 2.2, m); s.box(i + 0.6, j - 0.25, z + 3, 0.5, 0.5, 3.4, m); for (const d of [-0.8, 0.5]) s.box(i + d, j - 0.3, z, 0.3, 0.6, 2.2, m); }
  for (let k = 0; k < 90; k++) {
    const i = rnd(k, 1, 5) * 88, j = rnd(k, 2, 5) * 88;
    if (Math.max(i, j) > 78 ? k % 2 : i + j < 62 && h(i, j) > 30) s.blob(i, j, h(i, j) + 2, 1.5 + rnd(k, 3), 4, JUNGLE[k % 4], k);
  }
  return s.done();
}

// ---------------------------------------------------------------- Meteora

export function meteora(): LandmarkSprite {
  const s = new Scene(128, 72);
  const cols = ['#8f8272', '#a39582', '#7b7063', '#b0a28e'].map((c) => C(c));
  const moss = C('#7c9150');
  const rock = (ci: number, cj: number, seed: number): Mat => mat('#97897a', (i, j, z, f) => {
    // conglomerate: vertical runnels, faint bedding, dark lichen under the brow
    const a = Math.atan2(j - cj, i - ci) + 7, n = vn(a * 7, z * 0.012, seed), m = vn(a * 26, z * 0.04, seed + 2);
    const k = (0.84 + 0.3 * m) * (Math.abs(((z / 13 + vn(a * 2, 1, seed)) % 1) - 0.5) < 0.03 && vn(a * 3, z * 0.05, seed + 6) > 0.5 ? 0.86 : 1);
    if (f === 0 && z > 40) return tint(moss, 0.85 + 0.3 * rnd(i * 2, j * 2, seed));
    return tint(cols[Math.min(3, Math.floor(n * 4.4))], Math.round(k * 16) / 16);
  });
  const land = (i: number, j: number) => (22 * fbm(i * 0.07, j * 0.07, 6) + 16 * smooth(30, -6, j)) * smooth(72, 52, j) * smooth(-2, 6, Math.min(i + 2, 129 - i)) + 1;
  s.field(-1, -10, 129, 82, 2, land, mat('#7f9a50', turf('#6d8d44', '#a8a25e', '#978a78', 4, 0.7)));
  const pillar = (ci: number, cj: number, r: number, h: number, seed: number, sj = 1) => {
    const warp = (a: number, z: number) => { const b = Math.abs(a - Math.PI); return 1 + 0.3 * (vn(b * 1.7 + 4, z * 0.014, seed) - 0.5) + 0.2 * (vn(b * 5 + 4, z * 0.03, seed + 1) - 0.5) + 0.07 * (vn(b * 14 + 4, z * 0.1, seed + 2) - 0.5); };
    const prof: [number, number][] = [];
    for (let k = 0; k <= 18; k++) { const t = k / 18; prof.push([r * (1.32 - 0.36 * smooth(0, 0.3, t) + 0.1 * Math.sin(t * 5 + seed) - 0.12 * smooth(0.8, 0.97, t)), h * 0.965 * t]); }
    prof.push([r * 0.6, h * 0.99], [0, h]);
    s.lathe(ci, cj, 0, prof, rock(ci, cj, seed), { seg: 56, warp, sj });
  };
  const plaster = mat('#e4d8c2', worn(3, 0.14)), stone = mat('#bba98d', blocks(1.7, 1.3, 5, 0.8, 0.22));
  const roof = mat('#bf6a45', tiles(1.5, 3)), wood = mat('#7a5538', (i, j) => ((i + j) * 2 % 1 < 0.3 ? 0.74 : 1));
  const house = (i: number, j: number, z: number, a: number, b: number, h: number, ax: 'i' | 'j', m = plaster) => {
    s.box(i, j, z - 9, a, b, h + 9, mat('#e4d8c2', (x, y, zz, f, fr) => { const u = f === 2 ? y - j : x - i; return f && zz > z + 2 && (zz - z) % 6 > 2 && (zz - z) % 6 < 4.6 && ((u % 2.2) + 2.2) % 2.2 > 1.35 ? C('#4a3d32') : zz < z ? stone.t!(x, y, zz, f, fr) * 0.86 : m.t!(x, y, zz, f, fr); }));
    s.roof(i - 0.6, j - 0.6, z + h, a + 1.2, b + 1.2, Math.min(a, b) * 0.8, ax, roof, m, ax === 'i' ? b * 0.4 : a * 0.4);
  };
  /** Katholikon: cross-shaped church with a tiled dome on its drum. */
  const church = (i: number, j: number, z: number, k: number) => {
    const brick = mat('#c79a78', (x, y, zz, f) => (Math.floor(zz * 0.9) % 2 ? 1.08 : 0.86) * (0.92 + 0.12 * rnd((f === 2 ? y : x) * 2, zz)));
    s.box(i - 3.4 * k, j - 3 * k, z - 6, 6.8 * k, 6 * k, 6 + 7 * k, brick);
    s.roof(i - 3.8 * k, j - 1.7 * k, z + 7 * k, 7.6 * k, 3.4 * k, 3 * k, 'i', roof, brick); s.roof(i - 1.7 * k, j - 3.4 * k, z + 7 * k, 3.4 * k, 6.8 * k, 3 * k, 'j', roof, brick);
    s.lathe(i, j, z + 8 * k, [[1.7 * k, 0], [1.7 * k, 5 * k], [2.1 * k, 5.2 * k], [1.7 * k, 7 * k], [0.7 * k, 8.8 * k], [0, 9.4 * k]], mat('#c79a78', (x, y, zz) => { const a = ((Math.atan2(y - j, x - i) / 6.283) * 8 + 8) % 1; return zz > z + 13 * k ? C('#bf6a45', zz * 1.1 % 1 < 0.4 ? 0.82 : 1.02) : zz > z + 9 * k && zz < z + 12 * k && Math.abs(a - 0.5) < 0.18 ? C('#4a3d32') : 1; }), { seg: 16 });
    s.box(i - 0.12, j - 0.12, z + 17 * k, 0.3, 0.3, 3.4, mat('#ddb74a')); s.box(i - 0.5, j - 0.12, z + 18.6 * k + 0.6, 1.1, 0.3, 0.7, mat('#ddb74a'));
  };
  pillar(4, -2, 9, 96, 21); pillar(113, -3, 9.5, 118, 25); pillar(80, 0, 8, 88, 23);
  pillar(20, 16, 13, 142, 3); pillar(58, 10, 17, 172, 7, 0.9); pillar(100, 20, 12.5, 148, 12); pillar(76, 45, 9.5, 86, 17); pillar(38, 38, 7, 66, 31); pillar(110, 48, 6, 44, 35);
  // Great Meteoron on the broadest rock, two smaller houses either side, a hermitage in front
  const g = 169;
  for (const [i, j, a, b, h, ax] of [[46, 2, 8, 6, 12, 'i'], [58, 0, 10, 6, 14, 'i'], [45, 11, 6, 9, 13, 'j'], [66, 8, 6, 9, 15, 'j'], [51, 19, 14, 5, 12, 'i']] as const) house(i, j, g, a, b, h, ax);
  church(58, 12, g, 1.15);
  const v = 139;
  for (const [i, j, a, b, h, ax] of [[11.5, 9, 8, 5.4, 12, 'i'], [10, 16, 5.4, 9, 12, 'j'], [22, 18.5, 7.6, 5.6, 13, 'i']] as const) house(i, j, v, a, b, h, ax);
  church(23, 12, v, 0.9);
  const t = 145;
  for (const [i, j, a, b, h, ax] of [[92, 13, 8, 5.4, 13, 'i'], [101.6, 15, 5.4, 9, 15, 'j'], [92, 22.6, 9, 5, 11, 'i']] as const) house(i, j, t, a, b, h, ax);
  church(97.6, 19, t, 0.75);
  house(71.5, 41, 84, 7.4, 5.4, 11, 'i'); church(79.4, 46.6, 84, 0.7);
  // wooden winch towers hanging over the drop, and steps cut in the rock
  for (const [i, j, z] of [[66, 21, g], [27, 24, v], [103, 27.6, t]]) { s.box(i, j, z, 3, 2.8, 9, wood); s.roof(i - 0.4, j - 0.4, z + 9, 3.8, 3.6, 3, 'i', roof, wood); s.box(i + 1.3, j + 2.9, z - 34, 0.14, 0.14, 34, mat('#5b4a38')); s.blob(i + 1.4, j + 3, z - 36, 0.8, 2.2, mat('#a08a64'), 2, 0.4); }
  for (let k = 0; k < 34; k++) { const a = 1.2 - k * 0.045; s.box(58 + (17.5 + 1.4 * Math.sin(k)) * Math.cos(a) - 0.7, 10 + 17.5 * Math.sin(a) - 0.7, 20 + k * 3, 1.5, 1.5, 1.2, mat('#cbbfa8')); }
  for (let k = 0; k < 130; k++) {
    const i = rnd(k, 1, 9) * 126, j = -6 + rnd(k, 2, 9) * 74;
    if ([[20, 16, 17], [58, 10, 21], [100, 20, 16], [76, 45, 12], [38, 38, 9]].some(([a, b, r]) => Math.hypot(i - a, j - b) < r)) continue;
    k % 4 === 0 ? cypress(s, i, j, land(i, j) - 1, 1.6, 15, k) : tree(s, i, j, land(i, j) - 1, 2 + rnd(k, 3) * 1.4, 10 + 6 * rnd(k, 4), k, k % 3 ? GREEN : OLIVE);
  }
  return s.done(4, 2, (ctx, _gx, gy, f) => {
    // griffon vultures wheeling between the rocks
    for (let k = 0; k < 6; k++) {
      const a = f * 0.4 + k * 1.7, x = 60 + ((k * 53) % 250) + Math.cos(a) * 9, y = gy - 128 + ((k * 31) % 90) + Math.sin(a) * 4, up = (f + k) % 2;
      px(ctx, x - 2.5, y - up, 2.5, 0.5, '#33302c'); px(ctx, x + 0.5, y - up, 2.5, 0.5, '#33302c'); px(ctx, x - 0.5, y, 1.5, 1, '#4d463d');
    }
  });
}

// ---------------------------------------------------------------- Lalibela

export function lalibela(): LandmarkSprite {
  const s = new Scene(64, 64);
  const tuff = ['#b5674a', '#a85a40', '#c27a58', '#9b523b'];
  const rock = mat('#b06448', strata(tuff, 4, 6, 0.8));
  const top = mat('#c08a68', (i, j) => { const n = fbm(i * 0.18, j * 0.18, 5); return n > 0.62 ? C('#97944f', 0.86 + 0.24 * rnd(i * 2, j * 2)) : 0.88 + 0.2 * n + 0.06 * rnd(i * 2, j * 2, 3); });
  const D = 62, a0 = 5, a1 = 61, c = 28, r = 13, q = 5.6;
  s.pit = (i, j) => (i > a0 && j > a0 && i < a1 && j < a1) || (i >= a1 && i < 64 && j > 40 && j < 45);
  s.cut = s.pit;
  s.quad([0, 0, 0.4], [64, 0, 0.4], [64, 64, 0.4], [0, 64, 0.4], [0, 0, 1], top);
  s.cut = null;
  // sheer walls of the trench with monks' cells, floor worn by pilgrims
  const cells = mat('#b06448', (i, j, z, f) => { const u = f === 2 ? j : i, k = Math.floor(u / 8.5), v = u / 8.5 - k; return z < -D + 13 + 6 * rnd(k, 1) && z > -D + 2 + 14 * (k % 2) && Math.abs(v - 0.5) < 0.16 ? C('#43241a') : rock.t!(i, j, z, f, 0); });
  s.quad([a0, a0, -D], [a0, a1, -D], [a0, a1, 0.4], [a0, a0, 0.4], [1, 0, 0], cells);
  s.quad([a0, a0, -D], [a1, a0, -D], [a1, a0, 0.4], [a0, a0, 0.4], [0, 1, 0], cells);
  s.quad([a0, a0, -D], [a1, a0, -D], [a1, a1, -D], [a0, a1, -D], [0, 0, 1], mat('#c98f6c', worn(6, 0.24)));
  // the entry trench coming in from the side
  for (let k = 0; k < 8; k++) s.box(64 - k * 1.4 - 1.4, 40, -D, 1.4, 5, D - k * 7.6, rock, mat('#c98f6c'));
  // Bete Giyorgis: one block hewn into a cross, three plinths under it
  const cross = (rr: number, qq: number, z: number, h: number, m: Mat, t: Mat = m) => { s.box(c - rr, c - qq, z, 2 * rr, 2 * qq, h, m, t); s.box(c - qq, c - rr, z, 2 * qq, 2 * rr, h, m, t); };
  for (let k = 0; k < 3; k++) cross(r + 3 - k, q + 3 - k, -D, 3 * (k + 1), rock);
  const z0 = -D + 9, H = 48;
  const face = mat('#b86c4e', (i, j, z, f) => {
    if (f === 0) return 1;
    const u = f === 2 ? j - c : i - c, y = (z - z0) / H, lichen = fbm(u * 0.3 + 4, z * 0.06, 6);
    let k = strata(tuff, 7, 9, 0.86)(i, j, z, f, 0);
    if (lichen > 0.6) k = tint(C('#c9a85a'), 0.9);
    const e = Math.abs(u) < q ? Math.abs(u) : Math.abs(Math.abs(u) - (q + r) / 2);
    if (Math.abs(y - 0.36) < 0.016 || Math.abs(y - 0.6) < 0.016) return tint(k, 0.76);
    // ogee windows above, blind windows with projecting corners below, a door
    if (y > 0.68 && y < 0.88 && e < 1.5 * (y < 0.8 ? 1 : (0.9 - y) / 0.1)) return e < 0.25 || Math.abs(y - 0.76) < 0.02 ? k : C('#43241a');
    if (y > 0.42 && y < 0.54 && e < 1.2) return tint(k, 0.62);
    if (y < 0.3 && Math.abs(u) < 1.7) return C('#38201a');
    return Math.abs(u) > q - 0.7 && Math.abs(u) < q ? tint(k, 1.08) : k;
  });
  cross(r, q, z0, H, face, mat('#c98466', worn(4, 0.18)));
  cross(r + 0.5, q + 0.5, z0 + H, 2, rock, mat('#cd8a6b', worn(4, 0.18)));
  // nested crosses raised on the roof
  const zt = z0 + H + 2;
  cross(r - 1, q - 1, zt, 1.6, rock, mat('#d3937a', worn(2, 0.1))); cross(r - 2.8, q - 2.4, zt + 1.6, 1.6, rock, mat('#c98466')); cross(r - 4.4, q - 3.6, zt + 3.2, 1.6, rock, mat('#dba085'));
  for (let k = 0; k < 9; k++) { const a = rnd(k, 1, 3) * 6.283; if (Math.cos(a) + Math.sin(a) < 0.2) tree(s, 32 + 34 * Math.cos(a) * 0.98, 32 + 34 * Math.sin(a) * 0.98, 0, 2.6, 12, k, OLIVE); }
  scatter(s, 26, 1, 61.6, 60, 2, 0.4, rock, 3, 0.7); scatter(s, 20, 61.8, 1, 2, 36, 0.4, rock, 5, 0.7);
  // pilgrims in white shawls
  for (const [i, j, z] of [[50, 30, -D], [47, 35, -D], [62.6, 20, 0.4], [20, 62.6, 0.4], [23, 62.4, 0.4]]) { s.lathe(i, j, z, [[0.8, 0], [0.75, 4], [0.5, 6.4], [0, 6.6]], mat('#f2ece0'), { seg: 8 }); s.blob(i, j, z + 7.6, 0.45, 1.3, mat('#6b4632'), 1, 0); }
  return s.done();
}

// ---------------------------------------------------------------- Nemrut and Easter Island

export function heads(): LandmarkSprite {
  const s = new Scene(68, 68, FRONT_SUN);
  const pal = ['#b9ad97', '#a89c86', '#cbbfa8', '#978b76'].map((c) => C(c));
  // the king's tumulus of fist-sized chippings
  const hill = (i: number, j: number) => { const d = Math.hypot(i - 18, j - 14); return 96 * Math.max(0, 1 - d / 44) ** 0.92 * (d < 6 ? 0.97 : 1) + 1.6 * vn(i * 0.7, j * 0.7, 3); };
  s.field(-10, -10, 78, 58, 1.2, (i, j) => { const h = hill(i, j) - 2; return j > 38 ? Math.min(h, 40 * (48 - j) / 10) : h; }, mat('#b0a48e', (i, j, z) => {
    const h = rnd(i * 2.4, j * 2.4 + z * 0.8, 5), n = fbm(i * 0.12, j * 0.12, 4);
    return tint(pal[Math.floor(h * 3.99)], 0.86 + 0.24 * n);
  }), null);
  const c = '#d2c5a9';
  const stone = mat(c, blocks(5, 3.6, 3, 0.76, 0.16));
  // terrace and the row of headless seated gods
  s.box(3, 38, 0, 62, 30, 3, mat('#b9ae98', rubble(1.5, 4)), mat('#c3b8a0', (i, j) => 0.9 + 0.12 * vn(i * 0.5, j * 0.5, 3) + 0.08 * rnd(i * 2, j * 2, 5)));
  s.box(5, 38, 3, 58, 13, 10, stone, stone); s.box(5, 50, 3, 58, 2.6, 5, stone, stone);
  // limestone gone soft: folds of the robes still show, joints between the courses, stains
  const robe = (i: number, seed: number) => mat('#cabda1', (x, y, z, f) => {
    const u = x - i, n = fbm(u * 0.5 + 9, z * 0.12, seed);
    const joint = Math.abs(((z - 13) / 6.4 + 0.3 * vn(u * 0.4, 1, seed)) % 1) < 0.1 ? 0.76 : 1;
    const fold = Math.sin(u * 5.4 + (z - 13) * 0.16 + (y - 44) * 1.2 + 2 * n) > 0.45 ? 0.82 : 1;
    return joint * (n > 0.36 ? fold : 1) * (0.84 + 0.3 * n) * (f === 0 ? 1.05 : 1);
  });
  const seat = mat('#cabda1', blocks(6, 4, 7, 0.74, 0.2));
  for (let k = 0; k < 5; k++) {
    const i = 14.5 + k * 9.6, z = 13;
    const m = robe(i, k + 3), top = 31 - [2, 0, 3, 1, 4][k];
    s.cut = (x, y, zz) => zz > z + 25 + 5 * vn(x * 0.5, y * 0.4, k) || (Math.abs(x - i) > 3.4 && zz > z + 20 + 5 * vn(x, 1, k + 9));
    s.box(i - 4.3, 39, z, 8.6, 2.6, 31, seat); // back of the throne, its corners gone
    s.cut = null;
    s.box(i - 4, 41, z, 8, 4.4, 9, seat);
    // trunk with sloping shoulders, broken off at the neck
    const wear = (a: number, y: number) => 1 + 0.16 * (vn(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + y * 0.16, k) - 0.5);
    s.lathe(i, 43, z + 8, [[2.7, 0], [2.6, 6], [2.9, 12], [3.3, top - 11], [2.7, top - 8.6], [1.4, top - 6.8], [1.2, top - 5], [0.5, top - 4.4], [0, top - 4.6]], m, { seg: 20, sj: 0.74, warp: wear });
    for (const q of [-1, 1]) {
      const lost = k === 1 && q > 0; // one forearm has fallen
      tube(s, [[i + q * 2.6, 43, z + top - 3, 0.7], [i + q * 3.2, 43, z + top - 6, 1], [i + q * 3.4, 43.6, z + 16, 0.95], ...(lost ? [] : [[i + q * 3, 45, z + 13.4, 0.9], [i + q * 2, 47.6, z + 13, 0.75], [i + q * 1.8, 48.4, z + 12.6, 0.4]] as [number, number, number, number][])], m);
      tube(s, [[i + q * 1.5, 43, z + 9.4, 1.5], [i + q * 1.6, 46.6, z + 9.6, 1.45], [i + q * 1.7, 48.4, z + 8.6, 1.35], [i + q * 1.7, 48.9, z + 5, 1.15], [i + q * 1.7, 48.8, z + 0.4, 1.2]], m, 10);
      s.box(i + q * 1.7 - 0.8, 48.8, z, 1.6, 2, 1.8, m, undefined, 0.3);
    }
    s.face([[i - 1.4, 49, z], [i + 1.4, 49, z], [i + 1.4, 48.6, z + 9], [i - 1.4, 48.6, z + 9]], m); // robe hanging between the shins
  }
  // guardian eagle and lion at the ends
  const beast = (i: number, eagle: boolean) => { s.lathe(i, 44, 13, [[2.6, 0], [2.7, 6], [2.2, 13], [1.5, 17], [0, 17.4]], seat, { seg: 12 }); head(s, i, 44.6, 28, 1.9, 9, Math.PI / 2, c, { seed: 5 }); if (eagle) s.lathe(i, 47, 30.6, [[0.2, 0], [0.6, 1.6], [0, 3]], seat, { seg: 6 }); };
  beast(6.8, true); beast(62, false);
  // the fallen heads stood upright on the terrace below
  const az = Math.PI / 4 + 0.32;
  const H = (i: number, j: number, r: number, h: number, kind: number) => {
    head(s, i, j, 3, r, h, az, c, { beard: kind === 0 || kind === 2, seed: kind + 2 });
    const cap = mat(c, (_x, _y, z) => (Math.floor(z / 2.2) % 2 ? 0.92 : 1.05) * 1);
    const t = 3 + h * 0.84;
    if (kind === 0 || kind === 3) s.lathe(i, j, t, [[r * 1.1, 0], [r * 1.12, 3], [r * 0.95, 4], [r * 0.6, h * 0.42], [r * 0.24, h * 0.62], [0, h * 0.66]], cap, { seg: 18 }); // pointed Persian tiara
    if (kind === 1) { s.lathe(i, j, t, [[r * 1.02, 0], [r * 1.18, 4], [r * 1.18, h * 0.3], [0, h * 0.32]], mat(c, (x, y, z) => 0.8 + 0.34 * rnd((x - y) * 1.6, z * 0.7, 6)), { seg: 18 }); } // Tyche's basket of fruit
    if (kind === 4) { for (let k = 0; k < 5; k++) { const a = az - 0.9 + k * 0.45; s.box(i + r * Math.cos(a) - 0.5, j + r * Math.sin(a) - 0.5, t - 1, 1.1, 1.1, h * 0.36, cap, undefined, 0.2); } s.lathe(i, j, t, [[r * 1.05, 0], [r, h * 0.26], [0, h * 0.28]], cap, { seg: 18 }); } // Antiochus' five-pointed crown
  };
  H(11, 58, 3.3, 20, 4); H(23, 57, 3.2, 20, 1); H(35.5, 58.4, 3.7, 22, 0); H(48, 57.4, 3.2, 20, 3); H(60, 58, 3.4, 21, 2);
  s.lathe(29, 64, 3, [[2, 0], [2.2, 5], [1.7, 9], [0, 11]], mat(c, worn(3, 0.3)), { seg: 12 }); s.lathe(29.8, 65.6, 6, [[0.8, 0], [0.8, 2], [0, 4]], mat(c), { seg: 7 });
  scatter(s, 60, 4, 52, 60, 15, 3, seat, 7, 0.9);
  return s.done();
}
export function moai(): LandmarkSprite {
  const s = new Scene(96, 16, FRONT_SUN);
  const tuff = (k: number): Mat => mat(['#8b8272', '#7f776a', '#958a77'][k % 3], (i, j, z, f) => {
    const n = fbm((f === 2 ? j : i) * 0.5 + k * 9, z * 0.13, k);
    return n > 0.66 ? 1.24 : n < 0.34 ? 0.78 : 0.92 + 0.14 * rnd(i * 3 + j * 3, z, k);
  });
  const lava = mat('#6f685e', rubble(1.4, 4)), slab = mat('#7d766b', blocks(6, 4.4, 5, 0.7, 0.2));
  // the ahu: dressed slabs, a ramp of beach pebbles in front, bright turf
  s.field(-6, -5, 108, 27, 1.5, (i, j) => 3.4 * vn(i * 0.2, j * 0.3, 3) * smooth(-7, -2, i) * smooth(103, 97, i) * smooth(-6, -2, j) * smooth(22, 18, j) - 0.7, mat('#86a350', turf('#7c9a48', '#b0a85e', '#7d766b', 5)), null);
  s.box(0, 1, 0, 96, 9.5, 9, slab, mat('#8b8478', blocks(3, 3, 6, 0.8, 0.16)));
  s.face([[0, 10.5, 7], [96, 10.5, 7], [96, 17, 0], [0, 17, 0]], mat('#857d70', rubble(0.9, 7))); s.face([[96, 10.5, 7], [96, 17, 0], [96, 10.5, 0]], lava);
  const one = (i: number, h: number, w: number, k: number, hat: boolean) => {
    const m = tuff(k), z = 9, j = 5.6, u = h / 50;
    const b = (l: number, f: number, zz: number, dl: number, df: number, hh: number, ins = 0, mm = m) => s.box(i + l * w, j + f * w, z + zz * h, dl * w, df * w, hh * h, mm, mm, ins * w);
    b(-1.15, -0.75, 0, 2.3, 1.5, 0.05);
    // bulging torso, arms along the sides, hands meeting under the belly
    s.lathe(i, j, z, [[1.02 * w, h * 0.03], [1.1 * w, h * 0.14], [1.14 * w, h * 0.3], [1.04 * w, h * 0.4], [0.62 * w, h * 0.46]], m, { seg: 26, sj: 0.68, warp: (a) => 0.94 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.6 });
    for (const q of [-1.2, 0.9]) { b(q, -0.28, 0.07, 0.3, 0.62, 0.32, 0.05); }
    for (const q of [-0.92, 0.18]) b(q, 0.52, 0.06, 0.74, 0.26, 0.04);
    // long head: jaw, deep eye sockets under a heavy brow, scooped nose, stretched ears
    b(-0.56, -0.5, 0.44, 1.12, 1.1, 0.13, 0.02);
    const face = mat('#000000', (x, y, zz, f) => { const t = (zz - z) / h, e = Math.abs(x - i) / w; return tint(m.c, m.t!(x, y, zz, f, 0) * (f === 1 && t > 0.72 && t < 0.83 && e > 0.1 && e < 0.52 ? 0.42 : f === 1 && Math.abs(t - 0.575) < 0.007 && e < 0.38 ? 0.5 : 1)); });
    b(-0.6, -0.55, 0.55, 1.2, 1.04, 0.42, 0.06, face);
    b(-0.62, 0.36, 0.82, 1.24, 0.3, 0.05); // brow
    s.face([[i - 0.1 * w, j + 0.42 * w, z + 0.83 * h], [i + 0.1 * w, j + 0.42 * w, z + 0.83 * h], [i + 0.24 * w, j + 0.86 * w, z + 0.64 * h], [i - 0.24 * w, j + 0.86 * w, z + 0.64 * h]], m);
    s.face([[i + 0.1 * w, j + 0.42 * w, z + 0.83 * h], [i + 0.24 * w, j + 0.86 * w, z + 0.64 * h], [i + 0.24 * w, j + 0.4 * w, z + 0.63 * h]], m);
    s.face([[i - 0.24 * w, j + 0.86 * w, z + 0.64 * h], [i + 0.24 * w, j + 0.86 * w, z + 0.64 * h], [i + 0.2 * w, j + 0.44 * w, z + 0.62 * h], [i - 0.2 * w, j + 0.44 * w, z + 0.62 * h]], mat('#4d473e'));
    b(-0.34, 0.42, 0.583, 0.68, 0.2, 0.022); b(-0.32, 0.42, 0.548, 0.64, 0.17, 0.022); // lips
    for (const q of [-0.7, 0.56]) b(q, -0.24, 0.6, 0.15, 0.4, 0.27, 0.02);
    if (hat) s.lathe(i, j, z + h * 0.97, [[0.6 * w, 0], [0.74 * w, 1.4 * u], [0.74 * w, 6.4 * u], [0.42 * w, 7.2 * u], [0.38 * w, 9.4 * u], [0, 9.8 * u]], mat('#9a4f38', worn(k, 0.34)), { seg: 18 });
  };
  const hs = [38, 46, 43, 52, 58, 44, 49, 40, 45], ws = [3.1, 3.4, 3.7, 3.6, 4.1, 3.3, 3.6, 3.2, 3.4];
  let i = 6;
  for (let k = 0; k < 9; k++) { one(i, hs[k], ws[k], k, k === 1 || k === 4 || k === 6); i += ws[k] * 1.36 + (ws[k + 1] ?? 3) * 1.36 + 1.5; }
  // a fallen topknot and boulders in the grass
  s.lathe(20, 20.4, 0, [[2.2, 0], [2.4, 1], [2.4, 6], [0, 6.2]], mat('#9a4f38', worn(3, 0.34)), { seg: 16 });
  scatter(s, 34, 0, 16.5, 98, 5, 0.4, lava, 5, 1);
  return s.done();
}

// ---------------------------------------------------------------- Troy

export function troy(): LandmarkSprite {
  const s = new Scene(60, 60);
  const lime = mat('#c3b698', blocks(3, 2.6, 3, 0.74, 0.24)), mud = mat('#c49a6a', blocks(1.6, 1.8, 5, 0.86, 0.14));
  // battered citadel walls of Troy VI with their vertical offsets, mudbrick above
  const wall = (i: number, j: number, a: number, b: number, h: number) => { s.box(i, j, 0, a, b, h, lime, undefined, 0.7); };
  s.box(0, 0, 0, 60, 60, 1, mat('#a8996f'), mat('#a9a562', turf('#8f9c50', '#c4ad72', '#b8a98a', 4)));
  for (let k = 0; k < 6; k++) { s.cut = (i, _j, z) => z > 20 + 5 * vn(i * 0.4, 2, 3) - 2 * k * 0.6; wall(1 + k * 9.8, 0.5 + (k % 2) * 0.7, 9.9, 6, 26); s.cut = null; }
  for (let k = 0; k < 4; k++) { s.cut = (_i, j, z) => z > 18 + 5 * vn(j * 0.4, 5, 3) - k * 3; wall(0.5 + (k % 2) * 0.7, 6 + k * 10.5, 6, 10.6, 24); s.cut = null; }
  s.box(3, 3, 0, 13, 12, 33, lime, undefined, 1.1); s.box(4.1, 4.1, 33, 10.8, 9.8, 7, mud); for (let k = 0; k < 4; k++) for (const [x, y] of [[4.1 + k * 3, 4.1], [4.1 + k * 3, 12.9], [4.1, 4.1 + k * 2.8], [13.9, 4.1 + k * 2.8]]) s.box(x, y, 40, 1.6, 1.2, 4, mud);
  // footings of houses, a paved ramp
  for (const [i, j, a, b, h] of [[20, 9, 13, 1, 4], [20, 9, 1, 9, 5], [33, 9, 1, 9, 3], [8, 22, 1, 12, 4], [8, 22, 9, 1, 5], [42, 10, 14, 1, 4], [55, 10, 1, 12, 3]]) s.box(i, j, 1, a, b, h, lime);
  s.box(48, 24, 0.4, 12, 9, 1.2, mat('#cfc3a8', blocks(2, 2, 7, 0.76)));
  // ---- the wooden horse: planked barrel, slatted legs, a cabin on its back
  const plank = (c: string, seed: number, vert = false): Mat => mat(c, (i, j, z, f) => { const v = vert ? (f === 2 ? j : i) * 1.25 : z / 2.3, k = Math.floor(v); const u = vert ? z : f === 2 ? j : i; return (v - k < 0.2 ? 0.66 : 1) * (0.86 + 0.24 * rnd(k, u / 7, seed)) * (0.94 + 0.1 * rnd(u * (vert ? 1 : 3), k, seed + 1)); });
  const w = plank('#a06f42', 3), wd = plank('#8a5c36', 5), wv = plank('#96673c', 7, true), iron = mat('#4a4038');
  const cj = 38, i0 = 17, i1 = 45, zb = 36;
  s.box(14, cj - 7.4, 2, 36, 14.8, 3, plank('#7d5534', 9)); // sledge
  for (const i of [19, 44]) for (const j of [cj - 8.4, cj + 7.4]) { const m = mat('#7a5232', (x, _y, z) => { const r = Math.hypot((x - i) * ZS, z - 5), a = Math.atan2(z - 5, (x - i) * ZS); return r < 1.2 ? 0.5 : r > 4.4 ? 0.8 : ((a / 6.283) * 8 + 8) % 1 < 0.2 ? 0.62 : 1; }); const pts: [number, number][] = []; for (let k = 0; k < 18; k++) pts.push([i + (5.4 / ZS) * Math.cos((k / 18) * 6.283), 5 + 5.4 * Math.sin((k / 18) * 6.283)]); plate(s, [pts], j, 1, m); }
  for (const [i, j, lean] of [[20, cj - 5, -0.6], [20, cj + 2.4, 0.6], [40.5, cj - 5, 0.5], [40.5, cj + 2.4, -0.4]]) {
    plate(s, [[[i + lean, 5], [i + 2.8 + lean, 5], [i + 3.2, 20], [i, 20]], [[i, 20], [i + 3.2, 20], [i + 4.4, zb + 6], [i - 1.2, zb + 6]]], j, 2.8, wv);
    s.box(i - 0.4 + lean, j - 0.3, 5, 3.8, 3.4, 3, iron);
  }
  // barrel: rings of planks between hoops
  const g: V3[][] = [];
  for (let y = 0; y <= 18; y++) {
    const a = (y / 18) * 6.2832, row: V3[] = [];
    for (let x = 0; x <= 16; x++) { const t = x / 16, r = 6.6 * (0.62 + 0.38 * Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.7) * (x === 0 || x === 16 ? 0.72 : 1); row.push([i0 + (i1 - i0) * t, cj + r * Math.cos(a), zb + 13 + r * Math.sin(a) * 2.1 + 3 * t * t]); }
    g.push(row);
  }
  const hoop = mat('#a06f42', (i, j, z, f) => ((i - i0) % 6.8 < 0.7 ? 0.6 : w.t!(i, j, z, f, 0)));
  s.sheet(g, hoop, false, true, true);
  for (const [t, m] of [[0, wd], [16, wd]] as const) s.face(g.slice(0, 18).map((r) => r[t]), m);
  // cabin with shuttered windows
  s.box(23, cj - 4.4, zb + 24, 14, 8.8, 13, mat('#a97a4c', (i, j, z, f) => { const u = f === 2 ? j - cj : i - 30; return f && z > zb + 28 && z < zb + 34 && Math.abs(((u + 50) % 4.4) - 2.2) < 1 ? C('#2f2118') : wv.t!(i, j, z, f, 0) * 1.05; }));
  s.roof(21.8, cj - 5.6, zb + 37, 16.4, 11.2, 7, 'i', plank('#7d5534', 11), wv);
  // neck, head, mane, ears and tail
  const nz = zb + 16;
  plate(s, [[[39, nz], [47, nz - 8], [52.4, nz + 34], [47, nz + 40]], [[47, nz + 40], [52.4, nz + 34], [53.4, nz + 41], [49.4, nz + 47]]], cj - 2.4, 4.8, w);
  plate(s, [[[48, nz + 33], [53.4, nz + 27], [54.8, nz + 41], [49.4, nz + 47]], [[53, nz + 28], [60.6, nz + 20], [61.6, nz + 28], [54.4, nz + 41]]], cj - 2, 4, mat('#a97a4c', (i, j, z, f) => (f === 1 && Math.hypot((i - 53) * ZS, z - nz - 38) < 1.8 ? C('#241812') : Math.hypot((i - 60) * ZS, z - nz - 25) < 1.1 || (f === 1 && Math.abs(z - nz - 23.4 + (i - 57) * 0.9) < 0.6 && i > 56) ? 0.45 : wd.t!(i, j, z, f, 0) * 1.12)));
  for (const j of [cj - 2, cj + 1]) plate(s, [[[49.4, nz + 45], [51.4, nz + 44], [50.6, nz + 54]]], j, 0.9, wd);
  for (let k = 0; k < 11; k++) s.box(38.6 + k * 0.95, cj - 0.8, nz + 2 + k * 4.2, 1.6, 1.6, 6, mat('#5d3e26', worn(k, 0.3)));
  for (let k = 0; k < 8; k++) s.box(i0 - 1.4 - Math.sin(k * 0.4) * 1.3, cj - 0.8, zb + 14 - k * 4, 1.4, 1.6, 5, mat('#5d3e26', worn(k, 0.3)));
  // ladder to the hatch in the belly
  for (const j of [cj + 7.2]) { for (const i of [29, 32]) s.face([[i, j + 3, 1], [i + 0.5, j + 3, 1], [i + 0.5, j - 1.6, zb + 8], [i, j - 1.6, zb + 8]], iron); for (let k = 1; k < 10; k++) { const t = k / 10; s.box(29, j + 3 - 4.6 * t, 1 + (zb + 7) * t, 3.4, 0.5, 0.8, wd); } }
  for (const [i, j, r, h] of [[54, 5, 3, 14], [57, 14, 2.4, 11], [4, 56, 2.6, 12]]) tree(s, i, j, 1, r, h, i, OLIVE);
  for (const [i, j] of [[12, 53], [55, 52]]) { s.lathe(i, j, 1, [[0.7, 0], [1.5, 3], [1.4, 5], [0.5, 6.6], [0.8, 7.6], [0, 7.7]], mat('#c0714a', worn(3, 0.2)), { seg: 10 }); }
  scatter(s, 26, 2, 50, 56, 9, 1, lime, 8, 0.9);
  return s.done();
}

// ---------------------------------------------------------------- Göbeklitepe, Tonyukuk, Hattusa

export function gobekli(): LandmarkSprite {
  const s = new Scene(64, 64);
  const lime = '#d9caa4', D = 24;
  const dry = mat('#c2ad83', rubble(1.1, 4)), soil = mat('#c3a578', (i, j) => 0.88 + 0.12 * fbm(i * 0.3, j * 0.3, 3) + 0.08 * rnd(i * 2, j * 2, 5));
  const cs: [number, number, number][] = [[36, 36, 25], [11, 10, 9.5], [50, 8, 8]];
  const inside = (i: number, j: number, m = 0) => cs.some(([a, b, r]) => Math.hypot(i - a, j - b) < r + m);
  s.pit = (i, j) => inside(i, j);
  s.cut = s.pit;
  s.field(-2, -2, 68, 68, 1.4, (i, j) => (3.4 * fbm(i * 0.2, j * 0.2, 6) + 2) * smooth(-2, 3, Math.min(i, j, 64 - i, 64 - j)) + 0.2, soil, null);
  s.cut = null;
  /** T-shaped pillar; the broad side faces the viewer's left or right. */
  const pillar = (i: number, j: number, z: number, h: number, w: number, d: number, broad: 'i' | 'j', seed: number, arms = false) => {
    const m = mat(lime, (x, y, zz, f) => {
      const u = (broad === 'i' ? x - i : y - j) / w, t = (zz - z) / h, side = f === (broad === 'i' ? 1 : 2);
      const k = 0.9 + 0.14 * fbm((x + y) * 0.6, zz * 0.15, seed);
      if (!side) return k;
      if (arms) {
        // bent arm, fingers, belt with its fox pelt
        if (Math.abs(u - 0.1 - (t - 0.5) * 0.9) < 0.07 && t > 0.36 && t < 0.72) return k * 1.14;
        if (Math.abs(t - 0.34) < 0.025) return Math.floor(u * 14) % 2 ? k * 0.72 : k * 1.08;
        return Math.abs(u) < 0.16 && t > 0.2 && t < 0.31 ? k * 0.78 : k;
      }
      // animals in relief: fox, crane, boar, snakes
      const q = Math.floor(t * 5), v = t * 5 - q, n = rnd(q, seed, 8);
      if (t > 0.84 || t < 0.12 || n < 0.3) return k;
      if (n > 0.75) return Math.abs(u - 0.2 * Math.sin(v * 9)) < 0.07 ? k * 0.7 : k;
      const body = Math.hypot(u / 0.3, (v - 0.55) / 0.24) < 1 || (Math.abs(Math.abs(u) - 0.18) < 0.05 && v > 0.12 && v < 0.5) || Math.hypot((u - 0.32) / 0.12, (v - 0.72) / 0.14) < 1;
      return body ? k * 0.72 : k;
    });
    const T = h * 0.2;
    if (broad === 'i') { s.box(i - w / 2, j - d / 2, z, w, d, h - T, m); s.box(i - w * 0.92, j - d * 0.6, z + h - T, w * 1.84, d * 1.2, T, m, undefined, 0.12); }
    else { s.box(i - d / 2, j - w / 2, z, d, w, h - T, m); s.box(i - d * 0.6, j - w * 0.92, z + h - T, d * 1.2, w * 1.84, T, m, undefined, 0.12); }
  };
  for (const [n, [a, b, r]] of cs.entries()) {
    const dd = n ? D * 0.7 : D;
    // drystone ring walls with a bench, floor smoothed from bedrock
    s.lathe(a, b, -dd, [[r, 0], [r, dd + 1]], dry, { seg: 48, open: true });
    s.lathe(a, b, -dd, [[r - (n ? 1.4 : 3.6), 0], [r - (n ? 1.4 : 3.6), dd * (n ? 0.5 : 0.74)], [r, dd * (n ? 0.52 : 0.76)]], dry, { seg: 48, open: true });
    s.lathe(a, b, -dd, [[r - 1, 0], [0, 0.01]], mat('#d0ba8e', worn(n + 3, 0.2)), { seg: 40 });
    if (!n) s.lathe(a, b, -dd, [[r - 7, 0], [r - 7, 6], [r - 3.4, 6.1]], dry, { seg: 48, open: true, a0: 2.6, a1: 5.3 });
    const N = n ? 6 : 12;
    for (let k = 0; k < N; k++) {
      const t = (k / N) * 6.283 + 0.26, R = r - (n ? 1.6 : 4.2), i = a + R * Math.cos(t), j = b + R * Math.sin(t);
      if (n === 0 && k === 1) continue;
      const h = n ? 19 : (Math.cos(t) + Math.sin(t) > 0.7 ? 27 : 36) + 3 * rnd(k, 3);
      pillar(i, j, -dd, h, n ? 1.8 : 3, n ? 0.8 : 1.2, Math.abs(Math.cos(t)) > Math.abs(Math.sin(t)) ? 'i' : 'j', k + n * 20);
    }
    if (n) { pillar(a - 1.8, b, -dd, 24, 2.2, 0.8, 'j', 40 + n); pillar(a + 2, b, -dd, 24, 2.2, 0.8, 'j', 44 + n); }
  }
  // the two giants in the middle on their pedestals
  for (const [i, q] of [[30, 1], [41, 2]]) { s.box(i - 2, 33, -D, 4, 7, 3, mat('#cbb68b', blocks(2, 2, 3))); pillar(i, 36.5, -D + 3, 52, 4.8, 1.7, 'j', 50 + q, true); }
  // wooden walkway of the visitors and the dig's sandbags
  const wood = mat('#a5835a', (i, j) => ((i + j) * 1.2 % 1 < 0.2 ? 0.76 : 1));
  for (let k = 0; k < 40; k++) { const t = 2.7 + (k / 40) * 2.3, i = 36 + 28.4 * Math.cos(t), j = 36 + 28.4 * Math.sin(t); if (inside(i, j, 1.5)) continue; s.box(i - 1.3, j - 1.3, 2, 2.8, 2.8, 3, wood); if (k % 3 === 0) s.box(i - 1.4, j - 1.4, 5, 0.35, 0.35, 5, wood); s.box(i - 1.5, j - 1.5, 9.4, 2.4, 2.4, 0.6, wood, undefined, 1.1); }
  scatter(s, 40, 1, 58, 60, 5, 1.6, mat('#cdb88e'), 5, 0.8); scatter(s, 24, 58, 18, 5, 40, 1.6, mat('#cdb88e'), 9, 0.8);
  tree(s, 61, 27, 2, 2.6, 13, 4, OLIVE);
  return s.done();
}
export function stele(): LandmarkSprite {
  const s = new Scene(40, 40, FRONT_SUN);
  s.field(0, 0, 40, 40, 1.2, (i, j) => { const d = Math.hypot(i - 20, j - 19); return 7 * smooth(24, 9, d) + 1.6 * vn(i * 0.3, j * 0.3, 4) * smooth(0, 4, Math.min(i, j, 40 - i, 40 - j)) + 0.2; }, mat('#95a558', turf('#86994c', '#c0ae6a', '#9b9384', 5)), null);
  const gr = '#a89f90';
  // runes in tall columns on every side, read from top to bottom
  const pillar = (i: number, j: number, h: number, w: number, d: number, seed: number) => {
    const m = mat(gr, (x, y, z, f) => {
      const u = f === 2 ? y - j : x - i, n = fbm(u * 0.5 + seed, z * 0.08, seed);
      const k = (0.86 + 0.24 * n) * (n > 0.64 ? 1.1 : 1);
      if (f === 0 || z < 18 || z > h + 2) return k;
      const c = Math.floor(u / 1.5), v = u / 1.5 - c, r = Math.floor(z / 3.8), y2 = z / 3.8 - r, g = Math.floor(rnd(c + 40, r, seed) * 6);
      if (v < 0.12) return k * 0.82; // ruled line between columns
      const on = g === 0 ? Math.abs(v - 0.5) < 0.14 : g === 1 ? Math.abs(v - 0.3 - y2 * 0.5) < 0.14 : g === 2 ? Math.abs(v - 0.8 + y2 * 0.5) < 0.14 : g === 3 ? Math.abs(Math.abs(v - 0.56) - y2 * 0.34) < 0.13 : g === 4 ? Math.abs(v - 0.4) < 0.12 || (Math.abs(y2 - 0.6) < 0.16 && v > 0.4) : Math.abs(y2 - 0.3 - Math.abs(v - 0.55)) < 0.18;
      return on && y2 < 0.86 ? k * 0.62 : k;
    });
    s.box(i - 0.9, j - 0.9, 6, w + 1.8, d + 1.8, 4, mat('#98907f', blocks(2, 2, seed)));
    s.cut = (x, y, z) => z > h + 7 - 5 * vn(x * 0.35, y * 0.35, seed) - 0.5 * (x - i);
    s.box(i, j, 8, w, d, h, m, m, 0.35);
    s.cut = null;
    // blue silk scarves tied by visitors
    s.box(i - 0.15, j - 0.15, 20, w + 0.3, d + 0.3, 2.6, mat('#3f7fc4', (x, y) => ((x + y) * 1.4 % 1 < 0.4 ? 0.78 : 1.05)));
    s.face([[i + w * 0.4, j + d + 0.25, 21], [i + w * 0.7, j + d + 0.25, 21], [i + w * 0.8, j + d + 0.6, 10], [i + w * 0.35, j + d + 0.6, 11]], mat('#4f93d8'));
  };
  pillar(9, 12, 62, 6.4, 5.4, 3); pillar(24, 15, 54, 5.8, 5, 8);
  // slab grave, standing man stones, iron fence
  s.box(12, 24, 6, 13, 6, 5, mat(gr, worn(4, 0.3)), undefined, 0.3); s.box(11.4, 23.4, 10.6, 14.2, 7.2, 1.4, mat('#b3aa9a', worn(6, 0.3)));
  const man = (i: number, j: number, h: number, k: number) => { s.lathe(i, j, 4, [[1.4, 0], [1.5, h * 0.3], [1.35, h * 0.62], [0.7, h * 0.66]], mat(gr, worn(k, 0.3)), { seg: 12, sj: 0.7 }); head(s, i, j, 4 + h * 0.62, 1.1, h * 0.38, Math.PI / 4 + 0.2, gr, { seed: k }); s.box(i - 0.9, j + 0.8, 4 + h * 0.34, 1.8, 0.5, h * 0.1, mat('#b8af9f')); };
  man(33, 27, 24, 3); man(6, 31, 20, 5); man(27, 34, 22, 7);
  const iron = mat('#5a6a74');
  for (let k = 0; k <= 12; k++) { s.box(1 + k * 3.1, 38.2, 0, 0.4, 0.4, 9, iron); s.box(38.2, 1 + k * 3.1, 0, 0.4, 0.4, 9, iron); }
  for (const z of [3.4, 7.4]) { s.box(1, 38.3, z, 37.4, 0.2, 0.7, iron); s.box(38.3, 1, z, 0.2, 37.4, 0.7, iron); }
  scatter(s, 26, 2, 3, 34, 33, 4, mat(gr), 6, 0.9);
  return s.done();
}
export function lionGate(): LandmarkSprite {
  const s = new Scene(96, 40, FRONT_SUN);
  const cy = mat('#a99c84', rubble(2.5, 5)), ash = mat('#b8ab92', blocks(4.4, 3.6, 3, 0.7, 0.24)), mud = mat('#c7a070', blocks(1.7, 1.8, 7, 0.86, 0.12));
  const lawn = turf('#83974a', '#b8a866', '#a99c84', 4, 0.7), cu = 50;
  // rampart: a stone-faced earth bank, the wall on its crest
  s.field(-3, -6, 102, 46, 1.4, (i, j) => { const gate = smooth(4, 9, Math.abs(i - cu)); return (17 * smooth(27, 13, j) + 5 * fbm(i * 0.14, j * 0.14, 3) * smooth(40, 24, j)) * (0.12 + 0.88 * gate) * smooth(-3, 1, i) * smooth(99, 95, i) * smooth(-6, -2, j) + 0.4 - (j > 38 ? 2 : 0); }, mat('#93a055', lawn), null);
  // ruined footings to the right, a rebuilt stretch of mudbrick wall to the left
  s.box(-1, 5, 6, 38, 8.5, 20, cy, undefined, 0.5); s.box(0, 6, 26, 36, 6.6, 17, mud);
  const battle = (i: number, j: number, a: number, b: number, z: number) => { for (let u = 0.4; u < a - 1; u += 3) for (const q of [0, b - 1]) for (let t = 0; t < 3; t++) s.box(i + u + t * 0.42, j + q, z + t * 1.9, 2 - t * 0.84, 1, 1.9, mud); for (let u = 0.4; u < b - 1; u += 3) for (let t = 0; t < 3; t++) s.box(i + a - 1, j + u + t * 0.42, z + t * 1.9, 1, 2 - t * 0.84, 1.9, mud); };
  battle(0, 6, 36, 6.6, 43);
  const tower = (i: number, h: number, whole: boolean) => {
    s.box(i, 2.5, 4, 12, 15, 24, cy, undefined, 0.7);
    if (!whole) return;
    s.box(i + 1, 3.6, 28, 10, 12.8, h, mat('#c7a070', (x, y, z, f) => (f && z > 28 + h * 0.6 && z < 28 + h * 0.76 && Math.abs((((f === 2 ? y : x) - i + 50) % 3.6) - 1.8) < 0.6 ? C('#5a4430') : mud.t!(x, y, z, f, 0))));
    s.box(i + 0.4, 3, 28 + h, 11.2, 14, 1.6, mat('#8b6a48')); battle(i + 0.4, 3, 11.2, 14, 29.6 + h);
  };
  tower(3, 30, true);
  s.cut = (i, j, z) => z > 14 + 9 * vn(i * 0.22, j * 0.3, 4) + (i < 70 ? 6 : 0);
  s.box(62, 5, 4, 36, 8.5, 26, cy, undefined, 0.5);
  s.cut = null;
  tower(82, 0, false);
  // gate towers of huge masonry
  s.box(cu - 21, 1, 0, 13, 23, 40, ash, undefined, 0.6); s.box(cu + 8, 1, 0, 13, 23, 34, ash, undefined, 0.6);
  s.box(cu - 19.8, 2, 40, 10.6, 20, 9, mud);
  // the parabolic passage: monoliths leaning together, outer door in front of the inner
  const para = (i: number, w: number, h: number) => h * (1 - (Math.abs(i - cu) / w) ** 2.1);
  for (const [j, d] of [[4, 3], [17, 4]]) {
    s.cut = (i, _y, z) => z < para(i, 5, 35) || z > para(i, 10.4, 47);
    const mono = mat('#b8ab92', (i, y, z, f) => (f === 1 && (Math.abs(i - cu) < 0.2 || Math.abs(z - 14 - (i - cu) * 0.2) < 0.5) ? 0.66 : ash.t!(i, y, z, f, 0) * 1.05));
    for (let y = 0; y < d; y += 0.5) s.box(cu - 9, j + y, 0, 18, 0.5, 46, mono); // slices, so the reveals are solid
    s.cut = null;
  }
  s.box(cu - 7, 1, 0, 14, 38, 0.9, mat('#c6b99f', blocks(2, 2.6, 8, 0.76, 0.18)));
  // the lions step out of the jambs: chest, forelegs, maned head with open mouth
  const st = '#c4b79d', lm = mat(st, worn(4, 0.22));
  for (const q of [-1, 1]) {
    const i = cu + q * 8, j = 21, fz = 25, fj = j + 4.2; // centre of the face
    s.box(i - 2.7, j - 1, 0, 5.4, 3, 34, lm, undefined, 0.3);
    // mane: a ruff of locks round the face, more of them down the chest
    const lock = (x: number, z: number) => { const a = Math.atan2((z - fz) / ZS, x - i), r = Math.hypot((z - fz) / ZS, x - i); return Math.sin(a * 13 + Math.floor(r * 1.5) * 1.6) > 0.1 ? 1.06 : 0.74; };
    const mane = mat('#b8a98c', (x, _y, z, f) => (f === 0 ? 1.04 : lock(x, z)));
    const curls = mat('#bfb194', (x, _y, z) => { const r = Math.floor(z / 2.6), u = (x - i) * 1.25 + (r & 1) * 0.5; return Math.hypot(u - Math.floor(u) - 0.5, z / 2.6 - r - 0.5) < 0.34 ? 1.1 : 0.72; });
    ell(s, i, j + 2.4, 13, 3, 2.5, 9.6, curls, 18);
    ell(s, i, j + 2.8, fz - 0.6, 4, 2.1, 12, mane, 22);
    // face: round inlaid eyes under a brow, broad muzzle, the mouth wide open with the tongue out
    const eye = (x: number, z: number) => Math.hypot((Math.abs(x - i) - 1.05) * ZS, z - fz - 1.6);
    ell(s, i, fj, fz, 2.2, 1.7, 7, mat(st, (x, _y, z, f) => { if (f === 0) return 1.08; const e = eye(x, z); return e < 0.7 ? C('#4a3c30') : e < 1.3 ? 1.14 : e < 2 && z > fz + 1.6 ? 0.72 : 1.02; }), 18);
    const lip = mat(st, (x, _y, z, f) => (f !== 0 && z > fz - 0.2 && Math.abs(Math.abs(x - i) - 0.55) < 0.24 ? C('#4a3c30') : (z * 1.1) % 1 < 0.3 && Math.abs(x - i) > 0.7 ? 0.84 : 1.12));
    ell(s, i, fj + 1.5, fz - 1.2, 1.55, 1.5, 2.7, lip, 16);
    ell(s, i, fj + 1, fz - 4.4, 1.35, 1.3, 2.4, mat('#4a352c'), 12);
    ell(s, i, fj + 1.1, fz - 6.6, 1.3, 1.35, 1.5, mat(st, worn(3, 0.2)), 12);
    s.box(i - 0.45, fj + 1.6, fz - 5.6, 0.9, 1.2, 1, mat('#a08a70'));
    for (const e of [-1, 1]) ell(s, i + e * 2.2, j + 3.4, fz + 7, 0.8, 0.6, 2.2, mat(st, (x, _y, z, f) => (f !== 0 && Math.hypot((x - i - e * 2.2) * ZS, z - fz - 7) < 0.9 ? 0.6 : 1.06)), 10);
    // straight forelegs on broad paws with parted toes
    const toes = mat(st, (x, y, z, f) => (f !== 0 && z < 2.6 && y > j + 4 && ((x - i + 9) * 1.35) % 1 < 0.28 ? 0.55 : 1.06));
    for (const e of [-1.4, 1.4]) {
      tube(s, [[i + e, j + 3, 13, 1.6], [i + e, j + 3.3, 7, 1.2], [i + e, j + 3.4, 2, 1.15]], lm, 10);
      ell(s, i + e, j + 4.4, 1.3, 1.45, 1.9, 2.4, toes, 14);
    }
  }
  scatter(s, 40, 58, 14, 36, 14, 6, cy, 5, 1.5); scatter(s, 30, 4, 28, 88, 9, 0.5, cy, 8, 1);
  for (const [i, j, r] of [[14, 30, 2.6], [90, 24, 2.6], [30, 33, 2]]) tree(s, i, j, 1, r, 12, i, OLIVE);
  return s.done();
}

// ---------------------------------------------------------------- Newgrange, Skara Brae, Nan Madol

export function mound(): LandmarkSprite {
  const s = new Scene(80, 56, FRONT_SUN);
  const ci = 40, cj = 26, r = 38, sj = 0.66, az = (i: number, j: number) => Math.atan2((j - cj) / sj, i - ci);
  const front = (a: number) => a > 0.1 && a < Math.PI - 0.1;
  // drum: white quartz studded with granite on the entrance side, turf slope elsewhere
  const quartz = mat('#f0eee8', (i, j, z) => {
    const a = az(i, j) * r, n = rnd(a * 1.4 + (Math.floor(z / 1.6) % 2) * 0.5, z / 1.6, 4);
    return !front(az(i, j)) ? tint(C('#76994a'), 0.84 + 0.26 * rnd(a * 2, z, 3)) : n < 0.09 ? C('#5f6268') : 0.86 + 0.18 * n;
  });
  s.lathe(ci, cj, 0, [[r, 0], [r - 0.6, 17], [r - 1.6, 17.1]], quartz, { seg: 80, sj, warp: (a) => 1 - 0.06 * Math.exp(-(((a - Math.PI / 2) / 0.16) ** 2)) });
  const grass = mat('#6f9a45', turf('#669040', '#8fa450', '#8a8678', 3));
  s.lathe(ci, cj, 16.4, [[r - 1.3, 0], [r * 0.92, 3], [r * 0.8, 7.6], [r * 0.6, 12], [r * 0.36, 14.8], [r * 0.2, 16], [r * 0.02, 16.5], [0, 16.5]], grass, { seg: 80, sj, warp: (a, z) => 1 - 0.06 * Math.exp(-(((a - Math.PI / 2) / 0.16) ** 2)) * smooth(12, 0, z) });
  // kerbstones, long and low
  const kerb = mat('#a39e92', (i, j, z) => { const a = az(i, j) * 14, q = Math.floor(a * 1.6), v = a * 1.6 - q; return (v < 0.07 ? 0.6 : 0.9 + 0.16 * rnd(q, 2)) * (Math.sin(Math.hypot((v - 0.5) * 8, (z - 3) * 1.6) * 3.2) > 0.55 && rnd(q, 5) > 0.45 ? 0.78 : 1); });
  s.lathe(ci, cj, 0, [[r + 1.6, 0], [r + 1.6, 5], [r, 5.6]], kerb, { seg: 80, sj, warp: (a) => 1 - 0.05 * Math.exp(-(((a - Math.PI / 2) / 0.16) ** 2)) });
  // entrance: passage, roof box, dark facing walls and the spiral stone
  const j = cj + r * sj * 0.95;
  const slab = mat('#a8a296', worn(4, 0.2));
  s.box(ci - 5, j - 3, 0, 10, 2.6, 17, mat('#5d5a54', blocks(1.7, 1.6, 4, 0.76, 0.3)));
  s.box(ci - 1.4, j - 0.6, 0, 2.8, 0.5, 9, mat('#1f1c1a')); for (const q of [-2.3, 1.4]) s.box(ci + q, j - 0.9, 0, 0.9, 1.5, 9.4, slab); s.box(ci - 2.9, j - 0.9, 9.4, 5.8, 1.6, 1.6, slab);
  s.box(ci - 1.3, j - 0.6, 11, 2.6, 0.6, 2, mat('#1f1c1a')); s.box(ci - 2.2, j - 0.8, 13, 4.4, 1.4, 1.5, slab);
  const sp = mat('#b3ada0', (i, _j, z, f) => {
    if (f !== 1) return 1;
    let t = 9; for (const [a, b] of [[-3.1, 3.4], [-1.2, 5], [-1, 2.2], [1.7, 3.6], [3.7, 3]]) { const x = (i - ci - a) * ZS, y = z - b; const d = Math.hypot(x, y); t = Math.min(t, d < 3 ? (d + Math.atan2(y, x) / 6.283 * 1.5 + 6) % 1.5 : 9); }
    return t < 0.55 ? 0.62 : 1;
  });
  s.box(ci - 5.2, j + 2.6, 0, 10.4, 2.6, 7, sp, undefined, 0.4);
  for (const q of [-8.6, 6.4]) for (let k = 0; k < 4; k++) s.box(ci + q, j + 0.6 + k * 0.6, 0, 2.2, 1.6, 7 - k * 1.5, slab);
  // great circle of standing stones, visitors' path
  for (const [i, h] of [[4, 17], [20, 21], [62, 20], [76, 16]]) s.lathe(i, 54.6 - Math.abs(i - 40) * 0.1, 0, [[1.7, 0], [1.9, h * 0.4], [1.3, h * 0.85], [0, h]], mat('#8f8b80', worn(i, 0.34)), { seg: 9, sj: 0.7 });
  scatter(s, 26, 4, 50, 72, 5, 0, slab, 4, 0.6);
  return s.done();
}
export function stoneHouses(): LandmarkSprite {
  const s = new Scene(90, 70);
  // eight rooms linked by a covered alley, sunk in a grassy midden beside the bay
  const R: [number, number, number, number][] = [[14, 27, 7.5, 6.5], [33, 23, 8, 7], [54, 25, 8.4, 7], [75, 29, 7.4, 7], [22, 50, 8, 7.4], [44, 50, 9, 8], [68, 53, 8.2, 7.2]];
  const P: [number, number, number, number][] = [[14, 37.4, 76, 37.4], [14, 30, 14, 37.4], [33, 27, 33, 37.4], [54, 27, 54, 37.4], [75, 30, 75, 37.4], [22, 37.4, 22, 46], [44, 37.4, 44, 46], [68, 37.4, 68, 50]];
  const room = (i: number, j: number) => { let m = 9; for (const [a, b, p, q] of R) m = Math.min(m, ((Math.abs(i - a) / p) ** 3.4 + (Math.abs(j - b) / q) ** 3.4) ** (1 / 3.4) * 7 - 7); return m; };
  const lane = (i: number, j: number) => { let m = 9; for (const [a, b, c, d] of P) { const t = clamp(((i - a) * (c - a) + (j - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); m = Math.min(m, Math.hypot(i - a - t * (c - a), j - b - t * (d - b)) - 1.15); } return m; };
  const bank = (i: number, j: number) => 24 * smooth(9, 18, j + 2 * vn(i * 0.2, 1, 3)) * smooth(-2, 9, Math.min(i, 90 - i) + 2 * vn(j * 0.2, 2, 3)) * smooth(-1, 9, 70 - j) + 3 * vn(i * 0.2, j * 0.2, 5);
  // distance to the nearest room or lane, sampled every half step
  const grid = new Float32Array(183 * 143);
  for (let y = 0, k = 0; y < 143; y++) for (let x = 0; x < 183; x++) grid[k++] = Math.min(room(x / 2, y / 2), lane(x / 2, y / 2));
  const near = (i: number, j: number) => {
    const x = clamp(i * 2, 0, 181), y = clamp(j * 2, 0, 141), k = (y | 0) * 183 + (x | 0), u = x - (x | 0), v = y - (y | 0);
    return (grid[k] * (1 - u) + grid[k + 1] * u) * (1 - v) + (grid[k + 183] * (1 - u) + grid[k + 184] * u) * v;
  };
  const h = (i: number, j: number) => { const d = near(i, j), b = bank(i, j); return d < 0 ? 2.4 : d < 1.6 ? Math.min(b, 21) + 1 : b; };
  const flag = blocks(1.1, 2, 4, 0.66, 0.34), lawn = turf('#6f9a45', '#93a856', '#a59a86', 3);
  s.box(0, 0, 0, 90, 12, 1, water('#4d8fae', 3));
  s.field(0, 8, 90, 62, 1, h, mat('#7d9d4c', (i, j, z, f) => {
    const d = near(i, j);
    if (z < 6 && d < 0.4 && f === 0) return C('#b7a582', 0.88 + 0.16 * vn(i, j, 3));
    if (d < 1.9 && (f !== 0 || d > -0.2)) return C('#a39882', flag(i, j, z, f, 0) * (f === 0 ? 1.04 : 1));
    if (j < 14 && z < 9) return C('#d8c79c', 0.92 + 0.12 * rnd(i * 2, j * 2));
    return lawn(i, j, z, f, 0);
  }));
  const slab = mat('#b8ad97', worn(5, 0.24)), dark = mat('#6f6656');
  R.forEach(([i, j, p, q], k) => {
    // dresser against the back wall, box beds, square hearth
    const b = j - q + 1.6;
    for (const z of [2.4, 6.8]) { for (const u of [-2.6, 0, 2.6]) s.box(i + u - 0.3, b, z, 0.6, 1.2, 3.4, slab); s.box(i - 3.1, b - 0.2, z + 3.4, 6.2, 1.6, 1, slab); }
    s.box(i - 3, b, 2.4, 6, 0.3, 8, dark);
    for (const u of [-p + 0.9, p - 3.4]) { s.box(i + u, j - 1.6, 2.4, 0.4, 4.4, 4, slab); s.box(i + u + 2.2, j - 1.6, 2.4, 0.4, 4.4, 3, slab); s.box(i + u, j + 2.6, 2.4, 2.6, 0.4, 4, slab); s.box(i + u + 0.4, j - 1.4, 2.4, 1.8, 4, 1.2, mat(k % 2 ? '#a88a62' : '#97a05a', worn(k, 0.3))); }
    for (const [x, y, a, c] of [[-1.6, -0.6, 3.2, 0.4], [-1.6, 2.2, 3.2, 0.4], [-1.6, -0.6, 0.4, 3.2], [1.3, -0.6, 0.4, 3.2]]) s.box(i + x, j + y, 2.4, a, c, 1.6, slab);
    s.box(i - 1.1, j - 0.1, 2.4, 2.3, 2.2, 0.8, mat('#3a2a22', (x, y, _z, _f, fr) => { const n = rnd(x * 2.4 + fr * 3, y * 2.4 + fr * 5, k); return n > 0.72 ? C('#ffd27a') : n > 0.4 ? C('#e8792f') : 1; }, { anim: true, glow: true }));
  });
  scatter(s, 40, 1, 9.5, 88, 4, 0.8, mat('#a59a86'), 5, 0.9);
  return s.done(2, 1);
}
export function basaltRuins(): LandmarkSprite {
  const s = new Scene(72, 72);
  // walls of prismatic basalt: rows of long logs alternating with rows of log ends
  const logs = (seed: number): Mat => mat('#5b5752', (i, j, z, f) => {
    if (f === 0) { const v = i * 0.9 - Math.floor(i * 0.9); return (v < 0.24 ? 0.66 : 1.14) * (0.9 + 0.2 * rnd(i * 0.9, j / 5, seed)); }
    const u = f === 2 ? j : i, r = Math.floor(z / 2.7), y = z / 2.7 - r;
    const mossy = fbm(u * 0.25, z * 0.08, seed) > 0.62 ? 1 : 0;
    let k: number;
    if ((r + (f === 2 ? 1 : 0)) % 2) { const q = Math.floor(u / 6 + rnd(r, 1, seed) * 5); k = y < 0.2 ? 0.55 : y > 0.72 ? 1.2 : 0.92 + 0.14 * rnd(q, r, seed); if (u / 6 + rnd(r, 1, seed) * 5 - q < 0.05) k = 0.55; }
    else { const v = u * 0.95 + rnd(r, 2, seed), q = Math.floor(v), d = Math.hypot((v - q - 0.5) * 2, (y - 0.5) * 1.9); k = d > 0.95 ? 0.48 : d > 0.7 ? 0.9 : 1.16 + 0.2 * (rnd(q, r, seed) - 0.5); }
    return mossy ? C('#66743f', k * 0.96) : k;
  });
  const isle = (i: number, j: number, a: number, b: number, seed: number) => {
    s.box(i, j, 0, a, b, 5, logs(seed), mat('#87985a', turf('#6d8a45', '#a39a6a', '#7d776c', seed)), 0.4);
    scatter(s, 24, i - 1, j + b - 0.5, a, 2, 0, mat('#56524c'), seed, 0.9); scatter(s, 18, i + a - 0.5, j, 2, b, 0, mat('#56524c'), seed + 3, 0.9);
  };
  /** Enclosure whose wall tops sweep up toward the corners; a gap in the front wall is the gate. */
  const court = (i: number, j: number, z: number, a: number, b: number, h: number, t: number, gate: boolean, seed: number) => {
    const m = logs(seed), up = (u: number, len: number) => h + h * 0.36 * (Math.abs(u / len - 0.5) * 2) ** 4;
    const go = (x: number, y: number, p: number, q: number, ax: 'i' | 'j', g = false) => {
      const top = (xx: number, yy: number) => z + (ax === 'i' ? up(xx - i, a) : up(yy - j, b)) - 1.5 * rnd((xx + yy) * 0.8, 3, seed);
      s.cut = (xx, yy, zz) => zz > top(xx, yy) || (g && Math.abs(ax === 'i' ? xx - i - a / 2 : yy - j - b / 2) < 2.2);
      s.box(x, y, z, p, q, h * 1.4, m);
      // log ends along the swept top
      s.cut = g ? (xx, yy) => Math.abs(ax === 'i' ? xx - i - a / 2 : yy - j - b / 2) < 2.2 : null;
      const n = Math.round((ax === 'i' ? p : q) / 1.1);
      for (let k = 0; k < n; k++) { const xx = ax === 'i' ? x + k * 1.1 : x - 0.4, yy = ax === 'i' ? y - 0.4 : y + k * 1.1; s.box(xx, yy, top(xx + 0.5, yy + 0.5) - 2, ax === 'i' ? 0.95 : p + 0.8, ax === 'i' ? q + 0.8 : 0.95, 2.4, mat('#66615b', worn(k, 0.3))); }
      s.cut = null;
    };
    go(i, j, a, t, 'i'); go(i, j, t, b, 'j'); go(i + a - t, j, t, b, 'j', false); go(i, j + b - t, a, t, 'i', gate);
  };
  isle(2, 2, 45, 45, 3); isle(52, 4, 18, 26, 5); isle(4, 52, 26, 17, 7); isle(37, 51, 32, 18, 9);
  // Nandauwas: high outer wall, inner court, the royal tomb roofed with logs
  court(5, 5, 5, 39, 39, 24, 3, true, 4);
  court(14.5, 14.5, 5, 20, 20, 13, 2, true, 8);
  s.box(20.5, 20.5, 5, 8, 8, 5, logs(6)); for (let k = 0; k < 8; k++) s.box(20.2, 20.3 + k * 1.05, 10, 8.8, 0.95, 2, mat('#66615b', worn(k, 0.3)));
  court(55, 8, 5, 12, 16, 9, 1.6, true, 11); court(40, 54, 5, 16, 11, 8, 1.5, true, 13);
  const J = (i: number, j: number, r: number, h: number) => tree(s, i, j, 5, r, h, i * 3 + j, JUNGLE);
  for (const [i, j, h] of [[10, 32, 30], [38, 11, 32], [62, 27, 27], [9, 58, 26], [23, 63, 30], [62, 57, 28], [65, 65, 24], [31, 38, 26]]) palm(s, i, j, 5, h, i + j);
  J(38, 32, 3.6, 18); J(11, 13, 3.6, 20); J(16, 60, 4, 18); J(63, 11, 3, 14); J(59, 63, 3.2, 15); J(26, 11, 3, 16);
  for (let k = 0; k < 40; k++) { const [i, j] = [[2 + rnd(k, 1) * 45, 45.6], [46, 2 + rnd(k, 1) * 44], [5 + rnd(k, 1) * 24, 67.6], [38 + rnd(k, 1) * 30, 67.8]][k % 4]; s.blob(i, j, 6, 1.1, 2.8, JUNGLE[k % 4], k); }
  // an outrigger in the channel
  s.box(49.4, 38, 0, 1.2, 9, 2, mat('#a8743f'), undefined, 0.2); s.box(51.6, 39.6, 0, 0.5, 6, 1, mat('#c9995e')); for (const j of [40.6, 44]) s.box(50, j, 1.8, 2, 0.3, 0.4, mat('#c9995e'));
  return s.done();
}

// ---------------------------------------------------------------- Derinkuyu and Wieliczka

interface Room { side: 'l' | 'r'; u: number; w: number; z: number; h: number; d?: number; fill?: (s: Scene, at: (u: number, d: number) => [number, number], z: number) => void; big?: boolean }
/** Block of ground cut open on both near sides, rooms hollowed into the cut. */
function cutaway(s: Scene, a: number, b: number, H: number, m: Mat, top: Mat, inner: Mat, floor: Mat, rooms: Room[]) {
  const hit = (r: Room, u: number, z: number) => u > r.u && u < r.u + r.w && z > r.z && z < r.z + r.h && (Math.sqrt(Math.min(u - r.u, r.u + r.w - u)) * 6 + 3 > z - r.z - r.h * 0.45);
  const L = rooms.filter((r) => r.side === 'l'), Q = rooms.filter((r) => r.side === 'r');
  s.cut = (i, j, z) => (j > b - 0.02 ? L.some((r) => hit(r, i, z)) : i > a - 0.02 ? Q.some((r) => hit(r, j, z)) : false);
  s.box(0, 0, 0, a, b, H, m, top);
  s.cut = null;
  for (const r of rooms) {
    const d = r.d ?? 7, at = (u: number, q: number): [number, number] => (r.side === 'l' ? [u, b - q] : [a - q, u]);
    const p = (u: number, q: number, z: number): V3 => { const [i, j] = at(u, q); return [i, j, z]; };
    const u0 = r.u, u1 = r.u + r.w, z1 = r.z + r.h;
    s.quad(p(u0, 0, r.z), p(u1, 0, r.z), p(u1, d, r.z), p(u0, d, r.z), [0, 0, 1], floor);
    s.quad(p(u0, d, r.z), p(u1, d, r.z), p(u1, d, z1), p(u0, d, z1), r.side === 'l' ? [0, 1, 0] : [1, 0, 0], inner);
    s.quad(p(u0, 0, r.z), p(u0, d, r.z), p(u0, d, z1), p(u0, 0, z1), r.side === 'l' ? [1, 0, 0] : [0, 1, 0], inner);
    r.fill?.(s, at, r.z);
  }
}
/** Lamp with a flicker, for the inside of a cutaway. */
const flame = (k: number): Mat => mat('#ffcf6b', (_i, _j, _z, _f, fr) => ((fr + k) % 2 ? C('#ffe9a8') : C('#ffb347')), { anim: true, glow: true });
function derinkuyu(): LandmarkSprite {
  const s = new Scene(100, 80);
  const H = 92;
  const tuff = strata(['#d0b083', '#c4a274', '#dabd92', '#b89668'], 3, 8, 0.86);
  // lamplight fades away from the floor of each room
  const inner = mat('#c99a5c', (i, j, z) => (0.74 + 0.3 * fbm((i + j) * 0.4, z * 0.15, 4)) * (Math.floor(z * 0.7 + (i - j) * 0.6) % 4 === 0 ? 0.88 : 1), { glow: true }), floor = mat('#e2bd84', worn(4, 0.2), { glow: true });
  const st = mat('#b99b70', worn(3, 0.24)), jar = mat('#b8643f', worn(2, 0.2));
  const lamp = (k: number) => (q: Scene, at: (u: number, d: number) => [number, number], z: number, u: number, d = 4) => { const [i, j] = at(u, d); q.box(i - 0.3, j - 0.3, z + 4.5, 0.8, 0.8, 1.6, flame(k)); };
  const jars = (n: number, u0: number, k: number) => (q: Scene, at: (u: number, d: number) => [number, number], z: number) => { for (let t = 0; t < n; t++) { const [i, j] = at(u0 + t * 2, 2.2); q.lathe(i, j, z, [[0.5, 0], [0.95, 2.4], [0.8, 4], [0.4, 5], [0.6, 5.6], [0, 5.7]], jar, { seg: 9 }); } lamp(k)(q, at, z, u0 + n * 2 + 0.6); };
  const stone = (u: number, k: number) => (q: Scene, at: (u: number, d: number) => [number, number], z: number) => {
    // rolling millstone door beside its passage
    const [i, j] = at(u, 3), l = at(u, 6)[1] === j; const pts: [number, number][] = []; for (let t = 0; t < 20; t++) pts.push([(l ? j : i) + 2.3 * Math.cos((t / 20) * 6.283), z + 5.7 + 5.6 * Math.sin((t / 20) * 6.283)]);
    const m = mat('#a3937a', (x, y, zz) => { const r = Math.hypot(((l ? y - j : x - i)) * ZS, zz - z - 5.7); return r < 1.1 ? 0.3 : r > 5 ? 0.8 : 0.94 + 0.1 * rnd(r * 2, 1); });
    plate(q, [pts], l ? i : j, 1.2, m, l ? 'j' : 'i'); lamp(k)(q, at, z, u + 5);
  };
  const people = (us: number[], k: number) => (q: Scene, at: (u: number, d: number) => [number, number], z: number) => { us.forEach((u, t) => { const [i, j] = at(u, 1.4 + (t % 2) * 0.8); q.lathe(i, j, z, [[0.7, 0], [0.8, 2.6], [0.55, 5], [0, 5.2]], mat(['#8a4a3a', '#4f6a7d', '#c9b48a', '#5f7a4a'][(t + k) % 4]), { seg: 8 }); q.blob(i, j, z + 6.1, 0.45, 1.3, mat('#caa07a'), t, 0); }); lamp(k)(q, at, z, us[us.length - 1] + 2.4); };
  const table = (u: number, k: number) => (q: Scene, at: (u: number, d: number) => [number, number], z: number) => { const [i, j] = at(u, 3.4); q.box(i - 2.6, j - 1, z, 5.2, 2, 3, st); q.box(i - 3, j + 1.4, z, 6, 0.8, 1.6, st); people([u - 2, u + 1.4], k)(q, at, z); };
  const rooms: Room[] = [
    { side: 'l', u: 5, w: 17, z: 74, h: 12, fill: people([9, 12, 16], 0) }, { side: 'l', u: 28, w: 14, z: 74, h: 12, fill: jars(4, 30, 1) }, { side: 'l', u: 60, w: 15, z: 74, h: 12, fill: table(67, 2) }, { side: 'l', u: 82, w: 13, z: 74, h: 12, fill: jars(3, 84, 3) },
    { side: 'l', u: 12, w: 16, z: 57, h: 12, fill: jars(5, 14, 1) }, { side: 'l', u: 34, w: 13, z: 57, h: 12, fill: stone(38, 0) }, { side: 'l', u: 58, w: 26, z: 55, h: 15, d: 9, fill: (q, at, z) => { for (const u of [64, 71, 78]) { const [i, j] = at(u, 3); q.box(i - 0.8, j - 0.8, z, 1.6, 1.6, 15, st); } people([61, 67.6, 74.6], 2)(q, at, z); } },
    { side: 'l', u: 4, w: 13, z: 39, h: 12, fill: stone(8, 1) }, { side: 'l', u: 24, w: 22, z: 38, h: 14, d: 9, fill: (q, at, z) => { const [i, j] = at(35, 6); q.box(i - 3, j - 1, z, 6, 2, 4, st); q.box(i - 0.3, j - 1.8, z + 4, 0.7, 0.6, 5, mat('#e8d3a4')); q.box(i - 1.2, j - 1.8, z + 6.6, 2.5, 0.6, 1, mat('#e8d3a4')); people([28, 31, 40], 3)(q, at, z); } }, { side: 'l', u: 62, w: 13, z: 38, h: 12, fill: jars(4, 63.6, 0) }, { side: 'l', u: 82, w: 12, z: 39, h: 12, fill: people([85, 88], 1) },
    { side: 'l', u: 10, w: 18, z: 21, h: 12, fill: table(18, 2) }, { side: 'l', u: 50, w: 14, z: 21, h: 12, fill: stone(54, 3) }, { side: 'l', u: 72, w: 20, z: 20, h: 13, fill: jars(6, 74, 1) },
    { side: 'l', u: 28, w: 30, z: 3, h: 13, d: 9, fill: people([33, 37, 46, 50], 0) }, { side: 'l', u: 66, w: 14, z: 3, h: 12, fill: jars(4, 68, 2) },
    { side: 'r', u: 6, w: 16, z: 74, h: 12, fill: jars(5, 8, 2) }, { side: 'r', u: 32, w: 14, z: 73, h: 12, fill: stone(36, 1) }, { side: 'r', u: 56, w: 16, z: 74, h: 12, fill: people([60, 63, 66], 3) },
    { side: 'r', u: 14, w: 18, z: 56, h: 12, fill: people([18, 22, 25], 0) }, { side: 'r', u: 46, w: 20, z: 56, h: 13, fill: table(55, 1) },
    { side: 'r', u: 6, w: 14, z: 38, h: 12, fill: stone(10, 2) }, { side: 'r', u: 30, w: 22, z: 38, h: 13, fill: jars(6, 33, 3) }, { side: 'r', u: 60, w: 13, z: 39, h: 12, fill: people([63, 66], 2) },
    { side: 'r', u: 16, w: 16, z: 20, h: 12, fill: jars(5, 18, 1) }, { side: 'r', u: 44, w: 24, z: 20, h: 13, fill: people([49, 53, 60], 0) }, { side: 'r', u: 26, w: 20, z: 3, h: 12, fill: table(36, 3) },
  ];
    // tunnels: sloping stairs from room to room, and the ventilation shaft right down to the water
  const links: ['l' | 'r', number, number, number, number][] = [['l', 22, 76, 28, 78], ['l', 42, 76, 60, 78], ['l', 17, 74, 21, 68], ['l', 28, 59, 34, 60], ['l', 78, 74, 74, 69], ['l', 13, 51, 16, 58], ['l', 46, 40, 62, 42], ['l', 66, 55, 68, 49], ['l', 75, 41, 82, 42], ['l', 36, 38, 27, 31], ['l', 64, 23, 72, 24], ['l', 57, 21, 52, 14], ['l', 58, 5, 66, 6], ['r', 22, 76, 32, 77], ['r', 46, 75, 56, 77], ['r', 20, 74, 22, 67], ['r', 32, 58, 46, 60], ['r', 62, 56, 64, 50], ['r', 20, 40, 30, 42], ['r', 52, 41, 60, 42], ['r', 26, 32, 33, 40], ['r', 32, 22, 44, 24], ['r', 38, 14, 46, 21]];
  const seg = links.map(([q, a, b, c, d]) => ({ f: q === 'l' ? 1 : 2, a, b, x: c - a, y: (d - b) / ZS, n: 1 / ((c - a) ** 2 + ((d - b) / ZS) ** 2), u0: Math.min(a, c) - 1.3, u1: Math.max(a, c) + 1.3, z0: Math.min(b, d) - 4, z1: Math.max(b, d) + 4 }));
  const by = Array.from({ length: 52 }, (_, k) => seg.filter((l) => l.f === (k < 26 ? 1 : 2) && l.u1 > (k % 26) * 4 && l.u0 < (k % 26) * 4 + 4)); // by stretch of wall
  const near = (f: number, u: number, z: number) => {
    for (const l of by[(f - 1) * 26 + ((u / 4) | 0)]) {
      if (z < l.z0 || z > l.z1) continue;
      const p = u - l.a, q = (z - l.b) / ZS, t = clamp((p * l.x + q * l.y) * l.n), dx = p - t * l.x, dy = q - t * l.y;
      if (dx * dx + dy * dy < 1.5625) return true;
    }
    return false;
  };
  const well = (u: number) => Math.abs(u - 50) < 1.6;
  const ground = mat('#cfae80', (i, j, z, f) => (f === 1 && well(i) && z > 9 ? C('#5d442c', Math.floor(z / 4) % 3 ? 0.8 : 1) : f && near(f, f === 1 ? i : j, z) ? C('#7a5836', 0.8 + 0.3 * rnd((i + j) * 1.6, z, 3)) : z > H - 5 && f ? C('#9c8458', 0.84 + 0.24 * rnd(i * 2 + j * 2, z)) : tuff(i, j, z, f, 0)));
  cutaway(s, 100, 80, H, ground, mat('#c9b27c', turf('#a3a35a', '#cdb47e', '#b89668', 5)), inner, floor, rooms);
  // the village above: stone houses round a square, the way down, a domed church
  const wall = mat('#d9c39a', blocks(2, 2.2, 5, 0.84, 0.18));
  const house = (i: number, j: number, a: number, b: number, h: number) => { s.box(i, j, H, a, b, h, mat('#d9c39a', (x, y, z, f) => { const u = f === 2 ? y - j : x - i; return f && z > H + h - 6.4 && z < H + h - 3 && ((u % 3.4) + 3.4) % 3.4 > 2.3 ? C('#5a4634') : wall.t!(x, y, z, f, 0); }), mat('#cbb68c', worn(i, 0.16))); s.box(i - 0.2, j + b - 0.4, H + h, a + 0.4, 0.6, 1.4, wall); s.box(i + a - 0.4, j - 0.2, H + h, 0.6, b + 0.4, 1.4, wall); };
  for (const [i, j, a, b, h] of [[6, 6, 14, 10, 13], [26, 5, 12, 9, 11], [6, 24, 10, 13, 11], [78, 6, 14, 11, 13], [80, 26, 12, 12, 11], [7, 48, 11, 12, 10], [80, 52, 12, 12, 10], [60, 6, 11, 9, 10]]) house(i, j, a, b, h);
  s.box(42, 16, H, 16, 10, 14, wall); s.box(56, 17, H, 4, 8, 11, wall); s.lathe(50, 21, H + 14, [[4, 0], [4, 5], [4.4, 5.4], [3.6, 9], [2, 12], [0, 13.4]], mat('#cdb58a', worn(4, 0.2)), { seg: 18 });
  for (let k = 0; k < 6; k++) s.box(48 + k * 1.1, 44, H, 1.1, 5, 6 - k, mat('#b89a6e')); s.box(42, 43, H, 7, 7, 8, wall); s.box(48.95, 44.4, H, 0.2, 4.2, 6, mat('#2e2118'));
  s.lathe(50, 66, H, [[2.6, 0], [2.6, 4], [1.9, 4.1], [1.9, 1]], wall, { seg: 18 }); s.lathe(50, 66, H, [[1.9, 1.2], [0, 1.3]], mat('#2e2118'), { seg: 14 });
  for (const [i, j, r] of [[30, 30, 3.2], [68, 34, 3], [30, 60, 3], [70, 68, 3], [24, 70, 2.4]]) tree(s, i, j, H, r, 14, i, GREEN);
  return s.done(2, 1);
}
function wieliczka(): LandmarkSprite {
  const s = new Scene(100, 80);
  const H = 92;
  const salt = mat('#8d948f', strata(['#8f9791', '#7e8782', '#a3aaa3', '#757d7b', '#99988c'], 5, 7, 0.82));
  const inner = mat('#b7b2a0', (i, j, z) => (0.8 + 0.26 * fbm((i + j) * 0.35, z * 0.12, 4)) * (Math.floor(z / 2) % 3 === 0 ? 0.9 : 1), { glow: true }), floor = mat('#b0a998', (i, j) => ((Math.floor(i / 1.6) + Math.floor(j / 1.6)) & 1 ? 0.78 : 1.04));
  const wood = mat('#a97e4e', (i, j, z, f) => ((f === 0 ? i + j : z) * 0.9 % 1 < 0.2 ? 0.74 : 1)), white = mat('#f0eee2', (i, j, z, f) => (f === 1 ? 0.94 : f === 2 ? 0.76 : 1.04) * (0.92 + 0.12 * rnd(i * 2 + j * 2, z, 3)), { glow: true });
  const crystal = mat('#fff2c0', (i, j, z, _f, fr) => (rnd(i * 3 + j * 3, z + fr * 2, 4) > 0.45 ? C('#fff6d8') : C('#f3c668')), { anim: true, glow: true });
  type At = (u: number, d: number) => [number, number];
  const chandelier = (at: At, z: number, u: number, d: number, k = 1) => { const [i, j] = at(u, d); s.box(i - 0.1, j - 0.1, z, 0.2, 0.2, 9 * k, mat('#6a6a64')); s.lathe(i, j, z - 5 * k, [[0, 0], [1.4 * k, 2 * k], [2.1 * k, 3.6 * k], [0.8 * k, 5 * k], [0, 5.4 * k]], crystal, { seg: 10 }); };
  const props = (at: At, z: number, us: number[], h: number) => { for (const u of us) for (const d of [1.2, 6]) { const [i, j] = at(u, d); s.box(i - 0.5, j - 0.5, z, 1, 1, h, wood); } const [a, b] = at(us[0] - 1, 6.4), [c, d] = at(us[us.length - 1] + 1, 0.8); s.box(Math.min(a, c), Math.min(b, d), z + h - 1.6, Math.abs(c - a), Math.abs(d - b), 1.6, wood); };
  const lamp = (at: At, z: number, u: number, k: number) => { const [i, j] = at(u, 4); s.box(i - 0.4, j - 0.4, z + 5, 0.9, 0.9, 1.8, flame(k)); };
  const figure = (i: number, j: number, z: number, h: number) => { s.lathe(i, j, z, [[h * 0.13, 0], [h * 0.11, h * 0.4], [h * 0.12, h * 0.68], [h * 0.05, h * 0.78], [h * 0.07, h * 0.88], [0, h]], white, { seg: 9 }); };
  const rooms: Room[] = [
    // the chapel of St Kinga: altar, reliefs, salt chandeliers, carved stairs
    { side: 'l', u: 22, w: 58, z: 20, h: 58, d: 15, fill: (_q, at, z) => {
      const [ai, aj] = at(51, 12.6);
      s.box(ai - 7, aj - 1, z, 14, 5, 2, white); s.box(ai - 4, aj - 0.6, z + 2, 8, 2, 4.6, white);
      for (const u of [-6, -3, 3, 6]) s.cyl(ai + u, aj - 0.4, z + 2, 0.6, 20, white, 0.5, 9);
      s.box(ai - 7, aj - 1, z + 22, 14, 1.8, 2.4, white); s.roof(ai - 5, aj - 1, z + 24.4, 10, 1.8, 6, 'j', white); figure(ai, aj + 0.2, z + 6.6, 13); figure(ai - 4.4, aj + 0.6, z + 2, 11); figure(ai + 4.4, aj + 0.6, z + 2, 11);
      for (const u of [29, 36, 66, 73]) { const [i, j] = at(u, 14.8); s.box(i - 2.6, j, z + 8, 5.2, 0.7, 12, mat('#d8d6ca', reliefs('#d8d6ca', 12, u, 0.74))); s.box(i - 3, j, z + 20, 6, 1, 1.4, white); }
      for (const [u, d] of [[36, 9], [51, 7], [66, 9]]) chandelier(at, z + 40, u, d, u === 51 ? 1.5 : 1.15);
      for (let k = 0; k < 14; k++) { const [i, j] = at(23 + k * 0.9, 12); s.box(i, j, z, 1, 5, 14 - k, floor); }
      for (const [u, d] of [[44, 4], [47, 3], [57, 5], [61, 3.4], [40, 7]]) { const [i, j] = at(u, d); s.lathe(i, j, z, [[0.7, 0], [0.8, 3], [0.5, 5.4], [0, 5.6]], mat(['#a63d35', '#3d5f8a', '#d9a441', '#5a7a4a'][Math.floor(u) % 4]), { seg: 8 }); s.blob(i, j, z + 6.6, 0.45, 1.3, mat('#e2b893'), u, 0); }
    } },
    { side: 'l', u: 6, w: 13, z: 70, h: 13, fill: (_q, at, z) => { props(at, z, [8, 13, 17], 12); lamp(at, z, 11, 0); } },
    { side: 'l', u: 84, w: 12, z: 56, h: 13, fill: (_q, at, z) => { props(at, z, [86, 93], 12); lamp(at, z, 90, 1); const [i, j] = at(89.4, 3); s.box(i - 2, j - 1, z + 1, 4, 2, 4, wood); for (const e of [-1.4, 1]) s.cyl(i + e, j + 1, z, 0.5, 1.4, mat('#4a4a4a')); s.blob(i, j, z + 5, 1.4, 2, white, 3, 0.8); } },
    { side: 'l', u: 5, w: 13, z: 44, h: 14, fill: (_q, at, z) => { const [i, j] = at(11, 3.6); s.box(i - 1.4, j - 1.4, z, 2.8, 2.8, 2, salt); figure(i, j, z + 2, 11); lamp(at, z, 15.6, 1); } },
    // brine lake with a boat
    { side: 'l', u: 8, w: 34, z: 3, h: 16, d: 11, fill: (_q, at, z) => { const [i, j] = at(9, 10.8); s.box(i, j, z, 32, 10.6, 0.8, water('#3f8a7c', 4)); const [bi, bj] = at(27, 5); s.box(bi - 3, bj - 1, z + 0.8, 6, 2, 1.6, wood, undefined, -0.2); lamp(at, z, 15, 0); lamp(at, z, 37, 1); } },
    { side: 'l', u: 60, w: 30, z: 2, h: 14, fill: (_q, at, z) => { props(at, z, [62, 68, 75, 82, 88], 13); lamp(at, z, 65, 1); lamp(at, z, 79, 0); } },
    { side: 'r', u: 8, w: 26, z: 54, h: 26, d: 11, fill: (_q, at, z) => { chandelier(at, z + 15, 21, 3, 1.2); for (const u of [12, 21, 30]) { const [i, j] = at(u, 7); s.box(i - 1.2, j - 1.2, z, 2.4, 2.4, 3, white); figure(i, j, z + 3, 12); } } },
    { side: 'r', u: 46, w: 24, z: 66, h: 14, fill: (_q, at, z) => { props(at, z, [48, 54, 61, 68], 13); lamp(at, z, 51, 1); lamp(at, z, 64, 0); } },
    { side: 'r', u: 42, w: 30, z: 30, h: 24, d: 10, fill: (_q, at, z) => { for (let k = 0; k < 12; k++) { const [i, j] = at(44 + k * 1.6, 8); s.box(i - 2, j, z, 3, 1.7, 1.6 * (k + 1), wood); } lamp(at, z, 47, 0); chandelier(at, z + 16, 62, 4); } },
    { side: 'r', u: 8, w: 24, z: 28, h: 13, fill: (_q, at, z) => { props(at, z, [10, 17, 24, 30], 12); lamp(at, z, 13, 1); } },
    { side: 'r', u: 20, w: 38, z: 5, h: 15, d: 9, fill: (_q, at, z) => { const [i, j] = at(21, 8.6); s.box(i, j, z, 8.4, 36, 0.8, water('#3f8a7c', 7)); lamp(at, z, 28, 0); lamp(at, z, 48, 1); } },
  ];
  const soil = mat('#8d948f', (i, j, z, f) => (f && z > H - 7 ? C(z > H - 3 ? '#5d6b3a' : '#7a6247', 0.86 + 0.24 * rnd((i + j) * 2, z)) : f === 1 && Math.abs(i - 50) < 2.2 && z > 78 ? (Math.floor(z / 5) % 2 ? C('#6b5236') : C('#3a3029')) : salt.t!(i, j, z, f, 0)));
  cutaway(s, 100, 80, H, soil, mat('#7d9c4e', turf('#709048', '#97a65a', '#8d948f', 5)), inner, floor, rooms);
  // Daniłowicz shaft: brick pithead with its winding tower
  const brick = mat('#b5674a', blocks(1.4, 1.4, 3, 0.84, 0.16)), roof = mat('#8a4a3a', tiles(1.6, 3)), pale = mat('#e9dfca', worn(4, 0.1));
  const house = (i: number, j: number, a: number, b: number, h: number, ax: 'i' | 'j', c = pale) => { s.box(i, j, H, a, b, h, mat(c === pale ? '#e9dfca' : '#b5674a', (x, y, z, f) => { const u = f === 2 ? y - j : x - i; return f && z > H + 3 && (z - H) % 8 > 3 && (z - H) % 8 < 7 && ((u % 3.2) + 3.2) % 3.2 > 2 ? C('#4a5560') : c.t!(x, y, z, f, 0); })); s.roof(i - 0.6, j - 0.6, H + h, a + 1.2, b + 1.2, Math.min(a, b) * 0.95, ax, roof, c); };
  house(30, 20, 36, 14, 16, 'i'); house(42, 34, 14, 10, 17, 'j', brick);
  s.box(44, 22, H + 16, 9, 9, 22, brick); s.box(43.2, 21.2, H + 38, 10.6, 10.6, 9, roof, undefined, 5.2);
  const steel = mat('#4b5a62');
  for (const [i, j] of [[60, 40], [66, 40], [60, 46], [66, 46]]) s.box(i, j, H, 0.8, 0.8, 34, steel); for (let k = 0; k < 4; k++) { s.box(60, 46.2, H + 7 + k * 8, 6.8, 0.5, 1, steel); s.box(66.2, 40, H + 7 + k * 8, 0.5, 6.8, 1, steel); }
  { const pts: [number, number][] = []; for (let t = 0; t < 18; t++) pts.push([63.4 + 3 * Math.cos((t / 18) * 6.283), H + 38 + 7 * Math.sin((t / 18) * 6.283)]); plate(s, [pts], 43, 0.8, mat('#4b5a62', (i, _j, z) => { const r = Math.hypot((i - 63.4) * ZS, z - H - 38); return r > 5.6 || r < 1.4 ? 1 : ((Math.atan2(z - H - 38, (i - 63.4) * ZS) / 6.283) * 8 + 8) % 1 < 0.24 ? 0.9 : 1.6; })); }
  s.box(30, 58, H, 50, 5, 0.4, mat('#c9bfa6', blocks(1, 2, 4)));
  for (const [i, j, r] of [[10, 12, 4.4], [18, 40, 4], [8, 66, 3.6], [82, 16, 4.4], [88, 44, 4], [84, 70, 3.6], [22, 10, 3.6]]) tree(s, i, j, H, r, 18, i, GREEN);
  return s.done(2, 1);
}
export function underground(p: Params): LandmarkSprite {
  return p.k === 'wieliczka' ? wieliczka() : derinkuyu();
}

// ---------------------------------------------------------------- step pyramids

function castillo(c: string): LandmarkSprite {
  const s = new Scene(64, 64);
  const wall = mat(c, blocks(2.2, 1.8, 3, 0.82, 0.18)), n = 9, H = 6.8, cu = 32;
  const step = mat(c, worn(4, 0.12));
  const tier = mat(c, (i, j, z, f) => {
    if (f === 0) return 0.96 + 0.1 * vn(i, j, 3);
    // recessed panels that shrink with every terrace
    const u = Math.abs((f === 2 ? j : i) - cu), y = z % H;
    return wall.t!(i, j, z, f, 0) * (y > H - 1.2 ? 1.12 : y > 1.4 && u > 7 && (u * 0.36) % 1 > 0.42 ? 0.82 : 1);
  });
  for (let k = 0; k < n; k++) { const o = 2 + k * 2.6; s.box(o, o, k * H, 64 - 2 * o, 64 - 2 * o, H, tier, undefined, 0.5); }
  const T = n * H;
  // four staircases of ninety-one steps, serpent heads at their feet
  for (const q of [0, 1]) {
    const put = (l: number, d: number, z: number, w: number, dd: number, h: number, m: Mat) => (q ? s.box(cu + d, cu + l, z, dd, w, h, m) : s.box(cu + l, cu + d, z, w, dd, h, m));
    for (let k = 0; k < 30; k++) put(-5, 0, 0, 10, 31.6 - k * 0.8, ((k + 1) * T) / 30, step);
    for (const e of [-6.6, 5]) {
      for (let k = 0; k < 40; k++) put(e, 0, 0, 1.6, 32 - k * 0.61, ((k + 1) * (T + 1.6)) / 40, wall);
      put(e - 0.2, 31.6, 0, 2, 3.4, 4.6, mat('#cfc6ae', (i, j, z, f) => (f && Math.abs(z - 1.8) < 0.5 ? 0.5 : f && z > 3 && rnd((i + j) * 2, 1) > 0.7 ? 0.6 : 1)));
    }
  }
  // the temple of Kukulkan
  const o = cu - 6.2, w = 12.4;
  s.cut = (i, j, z) => z < T + 10 && ((j > o + w - 0.05 && (Math.abs(i - cu) < 1.1 || (Math.abs(i - cu) > 1.9 && Math.abs(i - cu) < 3.6))) || (i > o + w - 0.05 && Math.abs(j - cu) < 1.6));
  s.box(o, o, T, w, w, 13, wall);
  s.cut = null;
  s.box(o + 1, o + 1, T, w - 2.4, w - 2.4, 12, mat('#4a4136'));
  s.box(o - 0.5, o - 0.5, T + 13, w + 1, w + 1, 1.6, step); s.box(o, o, T + 14.6, w, w, 4.4, mat(c, (i, j, z, f) => (f && Math.abs((((f === 2 ? j : i) * 0.4) % 1) - 0.5) < 0.2 && z > T + 15.4 && z < T + 18.2 ? 0.78 : 1))); s.box(o - 0.4, o - 0.4, T + 19, w + 0.8, w + 0.8, 1.2, step);
  for (const [i, j] of [[-3, 20], [-3, 6], [6, -3], [22, -3]]) tree(s, i, j, 0, 4, 18, i + j, JUNGLE);
  return s.done();
}
function sunPyramid(c: string): LandmarkSprite {
  const s = new Scene(64, 64);
  const lava = mat(c, (i, j, z, f) => {
    // cobbles in mortar, little stones studding the joints, faint patches of old stucco
    const n = fbm((i - j) * 0.24, z * 0.1 + (i + j) * 0.1, 4);
    return rubble(0.95, 5)(i, j, z, f, 0) * (n > 0.66 ? 1.16 : n < 0.34 ? 0.84 : 1);
  });
  const path = mat(c, worn(3, 0.14)), step = mat('#ab9f8a', worn(4, 0.12));
  const T: [number, number, number][] = [[1, 17, 4.6], [7.4, 14, 3.8], [13, 11, 3.2], [18, 4.6, 0.8], [20.6, 11, 4.4]];
  let z = 0;
  for (const [o, h, ins] of T) { s.box(o, o, z, 64 - 2 * o, 64 - 2 * o, h, lava, path, ins); z += h; }
  s.box(27.4, 27.4, z, 9.2, 9.2, 3, lava, path, 0.8);
  // the broad stair: double at the foot, one flight above, on the west front
  const flight = (i: number, w: number, j0: number, j1: number, z0: number, z1: number) => { const n = Math.max(6, Math.round((z1 - z0) / 1.5)); for (let k = 0; k < n; k++) s.box(i, 30, z0, w, j0 - 30 - ((j0 - j1) * k) / n, ((k + 1) * (z1 - z0)) / n, step); for (const e of [-1.2, w]) for (let k = 0; k < n; k++) s.box(i + e, 30, z0, 1.2, j0 + 0.4 - 30 - ((j0 - j1) * k) / n, ((k + 1) * (z1 - z0)) / n + 1.4, lava); };
  flight(20.4, 7, 64, 58, 0, 17); flight(36.4, 7, 64, 58, 0, 17); flight(27, 10, 57, 52.8, 17, 31); flight(27.6, 8.6, 51, 47.6, 31, 42); flight(28, 8, 46, 45, 42, 46.6); flight(28.4, 7, 43.6, 38.8, 46.6, 57.6);
  // fore-platforms along the Avenue of the Dead in talud-tablero
  const small = (i: number, j: number) => { let y = 0; for (let k = 0; k < 2; k++) { const w = 9 - k * 3; s.box(i - w / 2, j - w / 2, y, w, w, 2, lava, path, 0.7); s.box(i - w / 2 + 0.3, j - w / 2 + 0.3, y + 2, w - 0.6, w - 0.6, 3.4, mat('#b3a690', (_x, _y, zz, f) => (f && zz % 5.4 > 2.8 && zz % 5.4 < 4.6 ? 0.8 : 1))); y += 5.4; } for (let k = 0; k < 5; k++) s.box(i - 1.4, j, 0, 2.8, 6 - k * 0.7, (k + 1) * 2.1, step); };
  small(7, 59.4); small(57, 59.4);
  for (const [i, j, r] of [[66, 6, 2.4], [67, 20, 2], [-2, 40, 2.4], [-3, 26, 2]]) tree(s, i, j, 0, r, 10, i + j, OLIVE);
  scatter(s, 14, 14, 62.6, 36, 1.2, 0, lava, 6, 0.6);
  return s.done();
}
function tikal(c: string): LandmarkSprite {
  const s = new Scene(64, 64);
  const wall = mat(c, (i, j, z, f) => { const u = f === 2 ? j : i, n = fbm(u * 0.35, z * 0.03, 5); return blocks(2.4, 2, 3, 0.8, 0.18)(i, j, z, f, 0) * (n > 0.6 ? 0.68 : n < 0.36 ? 1.14 : 1); });
  const ledge = mat(c, worn(4, 0.2)), step = mat(c, worn(6, 0.2));
  /** Steep temple of nine terraces, a stair up the front, a tall roof comb. */
  const temple = (cu: number, cv: number, A: number, B: number, H: number, n: number, comb: number, dir: 'i' | 'j') => {
    const h = H / n;
    for (let k = 0; k < n; k++) {
      const a = A * (1 - (0.56 * k) / (n - 1)), b = B * (1 - (0.56 * k) / (n - 1));
      // inset corners make every terrace a cross
      for (const [p, q] of [[a, b * 0.72], [a * 0.72, b]]) s.box(cu - p / 2, cv - q / 2, k * h, p, q, h * 0.8, wall, ledge, 0.5);
      for (const [p, q] of [[a, b * 0.72], [a * 0.72, b]]) s.box(cu - p / 2, cv - q / 2, k * h + h * 0.8, p, q, h * 0.2, ledge);
    }
    const front = (dir === 'j' ? B : A) / 2, w = 8.4, m = Math.round(H / 1.7);
    for (let k = 0; k < m; k++) { const d = front + 4 - ((front * 0.56 + 4) * k) / m, z = ((k + 1) * H) / m; dir === 'j' ? s.box(cu - w / 2, cv, 0, w, d, z, step) : s.box(cu, cv - w / 2, 0, d, w, z, step); }
    const a = A * 0.42, b = B * 0.4;
    const box = (z: number, p: number, q: number, hh: number, mm: Mat, ins = 0, back = 0) => (dir === 'j' ? s.box(cu - p / 2, cv - q / 2 - back, z, p, q, hh, mm, ledge, ins) : s.box(cu - q / 2 - back, cv - p / 2, z, q, p, hh, mm, ledge, ins));
    box(H, a + 1, b + 1, 2, wall); box(H + 2, a, b, 12, mat(c, (i, j, z, f) => (Math.abs(dir === 'j' ? i - cu : j - cv) < 1.6 && f === (dir === 'j' ? 1 : 2) && z < H + 11 ? C('#2c261e') : wall.t!(i, j, z, f, 0))), 0.2);
    box(H + 14, a + 0.8, b + 0.8, 7, mat(c, (i, j, z, f) => (f && rnd((i + j) * 1.4, z / 2, 6) > 0.6 ? 0.76 : 1)), 0.9);
    const face = mat(c, (i, j, z, f) => { const u = (dir === 'j' ? i - cu : j - cv) / a, t = (z - H - 21) / comb; return f && Math.hypot(u / 0.3, (t - 0.42) / 0.34) < 1 ? 0.78 + 0.34 * rnd(u * 16, t * 12, 4) : wall.t!(i, j, z, f, 0) * (Math.floor(t * 4 + 0.05) !== Math.floor(t * 4 - 0.03) ? 0.7 : 1); });
    box(H + 21, a * 0.9, b * 0.5, comb * 0.56, face, 0.7, b * 0.16); box(H + 21 + comb * 0.56, a * 0.66, b * 0.36, comb * 0.44, face, 0.9, b * 0.16);
  };
  s.box(0, 0, 0, 64, 64, 2, mat('#9c947e', blocks(2, 3)), mat('#7f9a4a', turf('#6f9042', '#a0a05a', '#a9a28e', 5)));
  const J = (n: number, i0: number, j0: number, a: number, b: number, h: number, seed: number) => { for (let k = 0; k < n; k++) tree(s, i0 + rnd(k, 1, seed) * a, j0 + rnd(k, 2, seed) * b, 0, 4 + 2.4 * rnd(k, 3, seed), h * (0.75 + 0.5 * rnd(k, 4, seed)), k + seed, JUNGLE); };
  J(15, -7, -7, 66, 8, 46, 3); J(11, -6, 0, 7, 56, 42, 7);
  temple(27, 21, 33, 31, 92, 9, 38, 'j');
  // the lower twin across the plaza, stelae with round altars
  temple(55, 46, 15, 17, 28, 3, 15, 'j');
  for (let k = 0; k < 6; k++) { const i = 8 + k * 5.4; s.box(i, 50, 2, 2, 0.9, 8 - (k % 3), mat('#b5ae9a', reliefs('#b5ae9a', 8, k, 0.7)), undefined, 0.2); s.lathe(i + 1, 54, 2, [[1.4, 0], [1.4, 1.8], [0, 1.9]], ledge, { seg: 12 }); }
  J(5, 2, 58, 12, 4, 22, 11); J(4, 60, 6, 3, 24, 26, 13);
  return s.done();
}
function palenque(c: string): LandmarkSprite {
  const s = new Scene(64, 64);
  const wall = mat(c, (i, j, z, f) => blocks(1.7, 1.8, 3, 0.8, 0.2)(i, j, z, f, 0) * (fbm((f === 2 ? j : i) * 0.3, z * 0.06, 5) > 0.6 ? 0.78 : 1)), ledge = mat(c, worn(4, 0.16)), step = mat('#c9c2b2', worn(6, 0.14));
  const roof = mat(c, (i, j, z, f) => 0.86 + 0.2 * vn((f === 2 ? j : i) * 0.6, z * 0.4, 3));
  s.box(0, 0, 0, 64, 64, 1.4, mat('#8f8a74', blocks(1.4, 3)), mat('#7ea04a', turf('#6e9642', '#93a352', '#b8b0a0', 5)));
  const J = (n: number, i0: number, j0: number, a: number, b: number, h: number, seed: number) => { for (let k = 0; k < n; k++) tree(s, i0 + rnd(k, 1, seed) * a, j0 + rnd(k, 2, seed) * b, 0, 4 + 2 * rnd(k, 3, seed), h * (0.75 + 0.5 * rnd(k, 4, seed)), k + seed, JUNGLE); };
  J(18, -7, -7, 66, 7, 52, 3); J(9, -9, 0, 8, 40, 40, 7);
  /** Temple on terraces: doorways along the front, sloping mansard roof, lattice comb. */
  const temple = (i: number, j: number, a: number, b: number, n: number, h: number, doors: number, comb: number, st: number) => {
    for (let k = 0; k < n; k++) { const o = k * st; s.box(i + o, j + o * 0.72, 1.4 + k * h, a - 2 * o, b - o * 1.5, h, wall, ledge, 0.3); }
    const T = 1.4 + n * h, o = n * st, x = i + o + 0.6, w = a - 2 * o - 1.2, y = j + o * 0.72 + 0.8, d = b - o * 1.5 - 2.4, cu = i + a / 2, m = Math.round(T / 1.6), front = j + b;
    for (let k = 0; k < m; k++) s.box(cu - a * 0.11, j + b * 0.5, 0, a * 0.22, front + 4 - j - b * 0.5 - ((front + 4 - y - d) * k) / m, ((k + 1) * T) / m, step);
    const u = w / doors;
    s.cut = (p, q, z) => z < T + 8.4 && q > y + d - 0.05 && Math.abs((((p - x) % u) + u) % u - u / 2) < u * 0.27;
    s.box(x, y, T, w, d, 11, wall);
    s.cut = null;
    s.box(x + 0.4, y + 0.3, T, w - 0.8, d - 1.8, 10, mat('#4a4438'));
    s.box(x - 0.7, y - 0.7, T + 11, w + 1.4, d + 1.4, 1.2, ledge);
    s.box(x - 0.3, y - 0.3, T + 12.2, w + 0.6, d + 0.6, 8, roof, ledge, d * 0.27);
    s.cut = (p, _q, z) => (z - T - 20) % 5 > 1.8 && ((p - x) * 0.6) % 1 < 0.45;
    s.box(x + w * 0.16, y + d * 0.36, T + 19, w * 0.68, 0.9, comb + 2, wall); s.box(x + w * 0.16, y + d * 0.54, T + 19, w * 0.68, 0.9, comb + 2, wall);
    s.cut = null;
  };
  temple(4, 1, 44, 30, 8, 5.6, 5, 11, 1.45);
  temple(50, 5, 15, 17, 4, 4.4, 3, 7, 1);
  // corner of the palace with its four-storey tower
  s.box(3, 42, 1.4, 25, 17, 7, wall, ledge, 0.8);
  arcade(s, 5, 44, 8.4, 21, 5, 10, wall, { step: 3.2, w: 1, spring: 6, dark: mat('#4a4438') }); s.box(4.4, 43.4, 18.4, 22.2, 6.2, 5, roof, ledge, 1.7);
  arcade(s, 5, 51, 8.4, 10, 5.4, 9, wall, { step: 3, w: 1, spring: 5.4, dark: mat('#4a4438') }); s.box(4.4, 50.4, 17.4, 11.2, 6.6, 5, roof, ledge, 1.8);
  for (let k = 0; k < 4; k++) { arcade(s, 18.6, 50.6, 8.4 + k * 10, 6, 6, 9, wall, { step: 6, w: 1.4, spring: 5.4, from: 1, dark: mat('#4a4438') }); s.box(18.1, 50.1, 17.4 + k * 10, 7, 7, 1.2, ledge); }
  s.box(18.2, 50.2, 48.6, 6.8, 6.8, 6, roof, ledge, 2.4);
  for (let k = 0; k < 4; k++) s.box(11, 56, 1.4, 6, 5 - k * 1.1, (k + 1) * 1.8, step);
  J(3, 54, 50, 9, 12, 22, 5); palm(s, 40, 57, 1.4, 20, 3); palm(s, 60, 34, 1.4, 24, 5);
  return s.done();
}
export function stepPyramid(p: Params): LandmarkSprite {
  if (p.steep) return tikal(S(p.c, '#a9a28e'));
  if (p.flat) return sunPyramid(S(p.c, '#9c8f7a'));
  return p.jungle ? palenque(S(p.c, '#b8b0a0')) : castillo(S(p.c, '#c6bca2'));
}
