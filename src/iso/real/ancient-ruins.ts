/** Fifteen ruined cities, each drawn for what is actually standing there. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import {
  C, GREEN, JUNGLE, OLIVE, Scene, ZS, arcade, boulder, blocks, clamp, column, cypress, drums, fbm, inArch, mat, palm, plate, reliefs, rnd, rubble, scatter, smooth, strata, tiles, tint, tree, turf, vn, water, worn,
  type Mat, type Tex,
} from './ancient-scene';
import { vimana } from './ancient-asia';

const N = 68;
/** Level plot with a grassy or dusty top. */
const plot = (s: Scene, top: Mat, side: string, h = 1) => s.box(0, 0, 0, N, N, h, mat(side, worn(2, 0.2)), top);
const grass = (green: string, dry: string, rock: string, seed = 3, bare = 0.6) => mat(green, turf(green, dry, rock, seed, bare));
/** Footings of vanished houses. */
function footings(s: Scene, n: number, i0: number, j0: number, a: number, b: number, z: number, m: Mat, seed: number) {
  for (let k = 0; k < n; k++) {
    const i = i0 + rnd(k, 1, seed) * (a - 9), j = j0 + rnd(k, 2, seed) * (b - 8), p = 6 + 4 * rnd(k, 3, seed), q = 5 + 3 * rnd(k, 4, seed);
    s.box(i, j, z, p, 1, 2.5 + 3 * rnd(k, 5, seed), m); s.box(i, j, z, 1, q, 2 + 4 * rnd(k, 6, seed), m); s.box(i + p - 1, j, z, 1, q * 0.7, 2 + 2 * rnd(k, 7, seed), m);
  }
}
/** Row of columns under a beam; `gaps` lists the broken ones. */
function row(s: Scene, i: number, j: number, z: number, n: number, d: number, r: number, h: number, m: Mat, ax: 'i' | 'j', kind: 'doric' | 'ionic' | 'corinthian', gaps: Record<number, number> = {}, beam = 3) {
  for (let k = 0; k < n; k++) {
    const x = ax === 'i' ? i + k * d : i, y = ax === 'i' ? j : j + k * d, g = gaps[k];
    column(s, x, y, z, r, h, m, kind, g ?? 0);
    if (g === undefined && k + 1 < n && gaps[k + 1] === undefined && beam) ax === 'i' ? s.box(x - r, y - r, z + h, d + 2 * r, 2 * r, beam, m) : s.box(x - r, y - r, z + h, 2 * r, d + 2 * r, beam, m);
  }
}
/** Lintelled or arched gate wall along X. */
function gate(s: Scene, i: number, j: number, z: number, a: number, d: number, h: number, m: Mat, holes: [number, number, number][]) {
  s.cut = (x, _y, zz) => holes.some(([c, w, top]) => inArch(x - i, zz, c, w, z, z + top));
  s.box(i, j, z, a, d, h, m);
  s.cut = null;
}
const broken = (z: number, amp: number, seed: number) => (i: number, j: number, zz: number) => zz > z + amp * vn(i * 0.35, j * 0.35, seed);

/** Ani: red and black tuff churches on the edge of the Arpaçay gorge. */
function ani(c: string) {
  const s = new Scene(N, N);
  const st = mat(c, (i, j, z, f) => blocks(2.4, 1.8, 3, 0.82, 0.1)(i, j, z, f, 0) * (f && rnd(Math.floor((f === 2 ? j : i) / 1.8), Math.floor(z / 2.4), 7) > 0.8 ? 0.68 : 1)), roof = mat('#a5745a', tiles(1.8, 4));
  plot(s, grass('#a3a45e', '#c9b87a', '#9a8a70'), '#94805f');
  // cathedral: tall cross-roofed box with slender blind arcades, its dome long fallen
  const blind = (h: number, w: number): Tex => (i, j, z, f) => { if (!f) return 1; const u = f === 2 ? j : i, v = (((u / w) % 1) + 1) % 1 - 0.5, y = z / h; return (Math.abs(Math.abs(v) - 0.44) < 0.07 && y < 0.72) || Math.abs(y - 0.72 - 0.16 * Math.sqrt(Math.max(0, 1 - 4 * v * v))) < 0.022 ? 1.16 : Math.abs(v) < 0.09 && y > 0.34 && y < 0.62 ? C('#3b2a22') : st.t!(i, j, z, f, 0) * 0.96; };
  const wall = mat(c, blind(37, 4.6));
  s.box(5, 7, 1, 32, 21, 2.4, st); s.box(6, 8, 3, 30, 19, 34, wall); s.roof(5.4, 7.4, 36, 31, 6.4, 6, 'i', roof, st); s.roof(5.4, 21, 36, 31, 6.4, 6, 'i', roof, st);
  s.box(6, 12.4, 36, 30, 10, 13, st); s.roof(5.4, 11.8, 49, 31.2, 11.2, 8, 'i', roof, st); s.box(16, 8, 36, 10, 19, 13, st); s.roof(15.4, 7.4, 49, 11.2, 20.2, 8, 'j', roof, st);
  s.cut = broken(60, 6, 4); s.lathe(21, 17.5, 50, [[5, 0], [5, 16], [4.2, 16], [4.2, 5]], st, { seg: 22, open: true }); s.cut = null;
  s.box(19.4, 26.8, 3, 3.4, 0.5, 11, mat('#2d201a')); s.box(18.6, 26.7, 14, 5, 0.6, 1.6, st);
  // St Gregory: round drum under a conical cap
  const drum = (i: number, j: number, r: number, h: number, half: boolean) => {
    const m = mat(c, (x, y, z) => { const v = (((Math.atan2(y - j, x - i) / 6.283) * 12) % 1 + 1) % 1 - 0.5; return Math.abs(Math.abs(v) - 0.42) < 0.08 ? 1.16 : Math.abs(v) < 0.1 && z > h * 0.4 && z < h * 0.72 ? C('#3b2a22') : 0.94 + 0.1 * rnd(z / 2.2, v * 3, 5); });
    const o = { seg: 28, a0: half ? 0.4 : undefined, a1: half ? 4 : undefined, open: half };
    s.lathe(i, j, 1, [[r + 1, 0], [r + 1, 2], [r, 2.1], [r, h], [r * 0.7, h + 3], [r * 0.62, h + 3.2], [r * 0.62, h + 15]], m, o);
    if (!half) s.lathe(i, j, h + 16, [[r * 0.74, 0], [r * 0.4, 8], [0, 17]], roof, { seg: 20 }); else s.lathe(i, j, 1, [[r - 1, 0], [r - 1, h], [r, h]], mat('#8d6650', worn(4, 0.3)), o);
  };
  drum(53, 20, 7, 24, false); drum(14, 47, 6.4, 24, true); // the Redeemer church, split in half by lightning
  // city walls and the Lion Gate between round towers
  for (const [i, a] of [[26, 13], [47, 19]]) { s.cut = broken(20, 9, i); s.box(i, 58, 1, a, 3.4, 32, st); s.cut = null; for (let k = 0; k < a - 2; k += 2.2) if (rnd(k, i) > 0.4) s.box(i + k, 58, 24, 1.3, 3.4, 4, st); }
  for (const i of [37, 49]) { s.lathe(i, 60, 1, [[4.2, 0], [4, 34], [4.4, 35], [0, 35.2]], mat(c, (x, y, z) => st.t!(x, y, z, 1, 0) * (Math.abs(z - 24) < 2 && Math.floor((x - y) * 1.1) % 2 ? 0.66 : 1)), { seg: 18 }); for (let k = 0; k < 8; k++) { const a = k * 0.785; s.box(i + 3.6 * Math.cos(a) - 0.6, 60 + 3.6 * Math.sin(a) - 0.6, 35, 1.2, 1.2, 4, st); } }
  gate(s, 40, 58, 1, 6, 3.4, 28, st, [[3, 2, 9]]); s.box(41, 61.4, 20, 4, 0.4, 3.6, mat('#d8b48e', (i, _j, z) => (Math.hypot(i - 43.6, (z - 22) / 2) < 0.8 || (z > 20.4 && z < 22 && i > 41.4) ? 0.66 : 1)));
  footings(s, 7, 24, 32, 40, 24, 1, st, 5); scatter(s, 50, 3, 34, 60, 30, 1, st, 4, 1.1);
  return s.done();
}
/** Kekova: stairs, walls and Lycian tombs running down into clear water. */
function kekova(c: string) {
  const s = new Scene(N, N);
  const st = mat(c, blocks(2.6, 2, 3, 0.76, 0.22));
  const land = (i: number, j: number) => { const d = 0.62 * i + j + 5 * vn(i * 0.12, j * 0.12, 4); return 58 * smooth(58, 4, d) ** 1.4 + 3 * vn(i * 0.4, j * 0.4, 5) * smooth(62, 40, d) - 1; };
  const sea = water('#2f9aa8', 3);
  // drowned walls show through the shallows
  const plan = (i: number, j: number) => { const a = ((i + 40) % 13), b = ((j + 45) % 11); return (a < 1.1 || b < 1.1) && fbm(i * 0.12, j * 0.12, 8) > 0.36; };
  s.box(0, 0, 0, N, N, 1.2, mat('#2f7f92'), mat('#2f9aa8', (i, j, z, f, fr) => { const h = land(i, j), deep = smooth(66, 104, i * 0.62 + j); const t = sea.t!(i, j, z, f, fr); const lo = plan(i, j) && deep < 0.8 ? '#a9bda0' : deep < 0.25 || h > 0.2 ? '#6cc7bd' : deep < 0.6 ? '#44afb5' : '#2f93a8'; return t < 100 ? C(lo, t) : t; }, { anim: true }));
  s.field(0, 0, N, N, 1, land, mat('#c9b792', (i, j, z, f) => (z < 4 ? C('#d8c8a4', 0.9 + 0.14 * rnd(i, j)) : turf('#8a9a56', '#c0ad80', '#c2b391', 4, 0.42)(i, j, z, f, 0))), null);
  // Simena castle on the ridge
  const wall = (i: number, j: number, a: number, b: number, h: number) => { const z = land(i + a / 2, j + b / 2); s.box(i, j, z - 8, a, b, h + 8, st); for (let k = 0; k < Math.max(a, b) - 1; k += 2) a > b ? s.box(i + k, j, z + h, 1.1, b, 2.6, st) : s.box(i, j + k, z + h, a, 1.1, 2.6, st); };
  wall(2, 2, 22, 2, 15); wall(2, 2, 2, 17, 15); wall(2, 17, 18, 2, 17); wall(22, 3, 2, 12, 15); wall(19, 14, 5.6, 5.6, 24); wall(1, 16, 5, 5, 22);
  // white houses with red roofs down the slope, a jetty
  const roof = mat('#c0694a', tiles(1.6, 3)), white = mat('#efe6d6', (i, j, z, f) => (f && rnd(Math.floor((f === 2 ? j : i) / 1.7), Math.floor(z / 5), 5) > 0.7 && z % 5 > 1.6 && ((f === 2 ? j : i) / 1.7) % 1 > 0.4 ? C('#5a6b72') : 1));
  for (const [i, j, ax] of [[30, 6, 'i'], [40, 5, 'j'], [30, 18, 'i'], [9, 27, 'j'], [20, 29, 'i'], [44, 15, 'i']] as const) { const z = land(i + 3, j + 3); s.box(i, j, z - 7, 7, 5.6, 16, white); s.roof(i - 0.5, j - 0.5, z + 9, 8, 6.6, 4, ax, roof, white); }
  // staircase climbing out of the sea to nowhere, half-sunk rooms
  for (let k = 0; k < 11; k++) s.box(36, 47 - k * 1.3, 0, 5, 1.4, 1.6 + k * 1.7, st);
  for (const [i, j, a, b, h] of [[46, 28, 11, 1.2, 9], [46, 28, 1.2, 9, 11], [14, 46, 10, 1.2, 8], [14, 46, 1.2, 9, 10], [52, 44, 8, 1.2, 5], [28, 56, 1.2, 7, 5]]) { s.cut = broken(h - 4, 7, i); s.box(i, j, 0, a, b, h + 3, st); s.cut = null; }
  // sarcophagi with keeled lids, the famous one standing in the water
  const tomb = (i: number, j: number, z: number, k: number, ax: 'i' | 'j') => { const [a, b] = ax === 'i' ? [5 * k, 2.8 * k] : [2.8 * k, 5 * k]; s.box(i - a / 2 - 0.5, j - b / 2 - 0.5, z - 1, a + 1, b + 1, 3.6 * k, st); s.box(i - a / 2, j - b / 2, z + 2.6 * k, a, b, 6 * k, mat('#d6c6a4', worn(3, 0.2))); const l = mat('#c6b590', worn(5, 0.24)); if (ax === 'i') plate(s, [[[j - b / 2 - 0.3, z + 8.6 * k], [j + b / 2 + 0.3, z + 8.6 * k], [j + b / 2 + 0.2, z + 11 * k], [j + b * 0.28, z + 14 * k], [j, z + 15.4 * k], [j - b * 0.28, z + 14 * k], [j - b / 2 - 0.2, z + 11 * k]]], i - a / 2 - 0.2, a + 0.4, l, 'j'); else plate(s, [[[i - a / 2 - 0.3, z + 8.6 * k], [i + a / 2 + 0.3, z + 8.6 * k], [i + a / 2 + 0.2, z + 11 * k], [i + a * 0.28, z + 14 * k], [i, z + 15.4 * k], [i - a * 0.28, z + 14 * k], [i - a / 2 - 0.2, z + 11 * k]]], j - b / 2 - 0.2, b + 0.4, l); };
  tomb(26, 52, 1, 1.25, 'i'); tomb(55, 36, 1, 1, 'j'); tomb(29, 34, land(29, 34), 1, 'i'); tomb(12, 38, land(12, 38), 1, 'j');
  // gulet at anchor
  const hull = mat('#8a4f2c', worn(3, 0.14)); s.box(44, 56, 0.6, 12, 4, 3, hull, mat('#c79a66'), 0, 0); s.box(56, 57, 1.6, 2.4, 2, 2, hull); s.box(47, 57, 3.6, 5, 2, 2.6, mat('#efe6d6')); s.box(50, 57.8, 6, 0.4, 0.4, 19, mat('#6b4a2c')); s.face([[50.6, 58, 8], [55.4, 58, 7], [50.6, 58, 23]], mat('#f3eee2'));
  for (const [i, j] of [[6, 24], [27, 13], [38, 13], [16, 25], [52, 8], [50, 20]]) i % 4 === 0 ? cypress(s, i, j, land(i, j), 1.2, 13, i) : tree(s, i, j, land(i, j), 2, 9, i, OLIVE);
  return s.done();
}
/** Roman Forum: three columns of Castor, Saturn's porch, the arch of Severus and the Curia. */
function romanForum(c: string) {
  const s = new Scene(N, N);
  const m = mat(c, drums(3, 7)), st = mat(c, blocks(3, 2.6, 3, 0.8, 0.14)), brick = mat('#b87a56', blocks(1.3, 1.6, 4, 0.84, 0.18)), gr = mat('#b3aca0', drums(5, 9)), tr = mat('#cdbf9f', blocks(3, 2.4, 6, 0.76, 0.2));
  plot(s, mat('#c4b48c', (i, j, z, f) => (j > 29 && j < 37 ? C('#a8a094', blocks(2, 1.7, 6, 0.74, 0.24)(i, j, z, f, 0)) : turf('#8f9c58', '#c9b98e', '#b3a68c', 5, 0.55)(i, j, z, f, 0))), '#a8976f');
  // Curia Julia: plain brick hall
  s.box(44, 4, 1, 17, 20, 34, mat('#b87a56', (i, j, z, f) => (f === 1 && Math.abs(i - 52.5) < 1.9 && z < 15 ? C('#5d6b52') : f === 1 && z > 20 && z < 27 && Math.abs((((i - 52.5) / 4.6 + 10.5) % 1) - 0.5) < 0.24 ? C('#3f3a34') : brick.t!(i, j, z, f, 0)))); s.roof(43.4, 3.4, 34.6, 18.2, 21.2, 9, 'j', mat('#a9654a', tiles(1.8, 3)), brick); s.box(43.6, 23.6, 33, 17.8, 0.9, 2, st);
  // arch of Septimius Severus, straddling the Sacred Way
  const arch = mat(c, (i, j, z, f) => (f === 1 && z > 34 && z < 41 && i > 19 && i < 35 ? (z % 2 < 0.8 && rnd(i * 3, z / 2) > 0.3 ? 0.66 : 1) : f === 1 && z > 18 && z < 28 && (Math.abs(i - 20.6) < 1.7 || Math.abs(i - 33.4) < 1.7) ? 0.7 + 0.5 * rnd(i * 2, z / 1.4, 5) : st.t!(i, j, z, f, 0)));
  gate(s, 17, 8, 1, 20, 7, 32, arch, [[10, 3, 16], [3.6, 1.5, 9], [16.4, 1.5, 9]]); s.box(16.2, 7.4, 32, 21.6, 8.4, 2, st); s.box(17, 8, 34, 20, 7, 8, arch); s.box(16.6, 7.6, 42, 20.8, 7.8, 1.2, st);
  for (const i of [17.8, 23.2, 30.8, 36.2]) { s.box(i - 1, 15, 1, 2, 2, 6, st); column(s, i, 16, 7, 0.75, 24, m, 'corinthian'); }
  // Temple of Saturn: eight grey granite columns under a plain beam
  s.box(4, 40, 1, 21, 15, 12, tr, st); for (let k = 0; k < 6; k++) { const i = 6 + k * 3.4; column(s, i, 53, 13, 0.85, 29, gr, 'ionic'); } for (const j of [48.6]) for (const i of [6, 23]) column(s, i, j, 13, 0.85, 29, gr, 'ionic');
  s.box(5, 52, 42, 19, 2, 4, st); s.box(5, 47.6, 42, 2, 5, 4, st); s.box(22, 47.6, 42, 2, 5, 4, st); s.box(5, 52, 46, 19, 2, 2.4, brick);
  // Castor and Pollux: the three lone columns
  s.box(35, 43, 1, 15, 11, 10, tr, st); row(s, 38.4, 51, 11, 3, 4, 0.95, 38, m, 'i', 'corinthian', {}, 5);
  // Vesta's curved shrine, Basilica Julia's stumps, the column of Phocas
  s.lathe(58, 47, 1, [[5, 0], [5, 5], [0, 5.1]], st, { seg: 22 }); for (let k = 0; k < 4; k++) { const a = 0.4 + k * 0.52; column(s, 58 + 4 * Math.cos(a), 47 + 4 * Math.sin(a), 6, 0.55, 17, m, 'corinthian'); } s.lathe(58, 47, 23, [[4.6, 0], [4.6, 3], [3.4, 3.1], [3.4, 0]], st, { seg: 24, a0: 0.2, a1: 2.2, open: true });
  s.box(41, 27.4, 1, 3, 3, 6, tr); column(s, 42.5, 28.9, 7, 0.7, 32, m, 'corinthian');
  for (let k = 0; k < 12; k++) column(s, 7 + k * 5, 62, 1, 0.8, 16, k % 3 ? brick : m, 'ionic', 0.14 + 0.3 * rnd(k, 5));
  footings(s, 4, 3, 5, 14, 24, 1, brick, 4); scatter(s, 50, 3, 25, 62, 40, 1, m, 5, 1);
  for (const [i, j] of [[4, 4], [64, 34], [30, 58]]) cypress(s, i, j, 1, 1.5, 24, i); tree(s, 64, 60, 1, 3.4, 20, 4, GREEN);
  return s.done();
}
/** Delphi: temple terrace, theatre above, treasury and the round Tholos on the slope of Parnassus. */
function delphi(c: string) {
  const s = new Scene(N, N);
  const m = mat(c, drums(3, 6)), st = mat(c, blocks(2.6, 2.4, 3, 0.8, 0.16)), poly = mat('#bcae92', rubble(1.5, 4));
  const land = (i: number, j: number) => { const v = 68 - j; const t = v < 14 ? 1 : v < 38 ? 16 : 32; const p = j < 14 ? (14 - j) * 7.4 * (0.55 + 0.7 * vn(i * 0.1, j * 0.06, 5)) : 0; return t + p + 1.4 * vn(i * 0.3, j * 0.3, 3) * (v > 38 ? 1 : 0.3); };
  s.field(0, 0, N, N, 0.9, land, mat('#95a05e', (i, j, z, f) => (f && z < 33 ? C('#bcae92', rubble(1.5, 4)(i, j, z, f, 0)) : j < 13 && fbm(i * 0.2, z * 0.05, 6) > 0.4 ? C(['#a89c8a', '#b8a48c', '#958a7a'][Math.floor(vn(i * 0.5, z * 0.03, 3) * 2.99)], 0.8 + 0.3 * vn(i * 1.4, z * 0.1, 2)) : turf('#8b9a56', '#c0ae78', '#a89c8a', 4, 0.55)(i, j, z, f, 0))));
  // temple of Apollo: platform and six standing columns
  s.box(8, 34, 16, 42, 17, 2, st); s.box(9, 35, 18, 40, 15, 2, st); s.box(14, 38, 20, 30, 9, 1.2, poly);
  for (let k = 0; k < 13; k++) for (const j of [36.4, 48.6]) column(s, 10.8 + k * 3, j, 20, 1.05, 27, m, 'doric', k > 10 && j > 40 ? 0 : k === 12 ? 0 : 0.05 + 0.18 * rnd(k, j)); column(s, 46.8, 42.5, 20, 1.05, 27, m, 'doric', 0.7); s.box(40.6, 47.6, 47, 7.4, 2, 3, st);
  // theatre cut in the hill
  for (let k = 0; k < 9; k++) s.lathe(20, 30, 30, [[15 - k * 1.1, 0], [15 - k * 1.1, 19 - k * 2], [15 - k * 1.1 - 1.2, 19 - k * 2]], mat(k % 2 ? '#d8cfbd' : '#c4b89e', worn(k, 0.14)), { seg: 30, sj: 0.9, a0: Math.PI, a1: 6.283, open: true });
  // Athenian treasury and the Tholos with its three re-erected columns
  s.box(54, 38, 14, 9, 11, 3, st); s.box(55, 39, 17, 7, 7.6, 15, st); for (const i of [57, 60]) column(s, i, 47.4, 17, 0.6, 14, m); s.box(54.6, 38.6, 31, 7.8, 9.8, 2.4, mat(c, (i, j, z, f) => (f && ((f === 2 ? j : i) * 0.8) % 1 < 0.3 ? 0.76 : 1))); s.roof(54.4, 38.4, 33.4, 8.2, 10.2, 3.6, 'j', st);
  s.lathe(17, 60, 1, [[7, 0], [7, 1.6], [6.4, 1.7], [6.4, 3.2], [5.8, 3.3], [5.8, 4.8], [0, 4.9]], st, { seg: 28 }); s.lathe(17, 60, 5, [[3.4, 0], [3.4, 5], [2.8, 5.1], [2.8, 1]], st, { seg: 22, open: true });
  for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283 + 0.2, on = k > 1 && k < 5; column(s, 17 + 5 * Math.cos(a), 60 + 5 * Math.sin(a), 6, 0.6, 21, m, 'doric', on ? 0 : 0.08 + 0.14 * rnd(k, 3)); }
  s.lathe(17, 60, 27, [[5.7, 0], [5.7, 4.4], [4.4, 4.5], [4.4, 0]], mat(c, (i, j, z) => (z > 29 && z < 31 && Math.floor(Math.atan2(j - 60, i - 17) * 9) % 2 ? 0.76 : 1)), { seg: 26, a0: 0.96, a1: 2.12, open: true });
  // the Sacred Way zigzagging up
  for (let k = 0; k < 26; k++) { const i = 64 - k * 1.3; s.box(i, 56 - (k % 2) * 0.3, 0, 1.5, 3, 1.4 + k * 0.5, mat('#cfc2a4', worn(3, 0.2))); }
  scatter(s, 40, 28, 58, 38, 9, 1, m, 5, 1.1); scatter(s, 20, 4, 52, 46, 2, 16, m, 8, 0.9);
  for (const [i, j] of [[5, 40], [64, 32], [5, 30], [38, 27], [44, 31], [62, 53], [34, 64], [52, 63], [5, 53], [51, 25]]) (i + j) % 2 ? cypress(s, i, j, land(i, j), 1.5, 19, i) : tree(s, i, j, land(i, j), 2.3, 10, i, OLIVE);
  return s.done();
}
/** Knossos: the north porch and grand staircase with their tapered red columns. */
function knossos(c: string) {
  const s = new Scene(N, N);
  const lime = mat('#d9cba8', blocks(3, 2.6, 3, 0.78, 0.16)), plaster = mat('#ead9b4', worn(3, 0.1)), pave = mat('#cdbd98', blocks(2, 2.4, 5, 0.78, 0.16)), red = mat(c, worn(2, 0.1)), black = mat('#2b2624'), wood = mat('#8d5a38', worn(4, 0.2));
  plot(s, mat('#cdbd98', (i, j, z, f) => (i > 26 && i < 48 && j > 22 && j < 52 ? pave.t!(i, j, z, f, 0) * 1.04 : turf('#a5a45c', '#cdbd90', '#c4b48e', 4, 0.5)(i, j, z, f, 0))), '#ac9a72');
  const col = (i: number, j: number, z: number, h: number, r = 0.95, m = red) => { s.lathe(i, j, z, [[r * 1.1, 0], [r * 1.1, 0.8], [r * 0.72, 1], [r, h - 5]], m, { seg: 12 }); s.lathe(i, j, z + h - 5, [[r, 0], [r * 1.5, 1.4], [r * 1.5, 2.8], [r, 3.4]], m === red ? black : red, { seg: 12 }); s.box(i - r * 1.5, j - r * 1.5, z + h - 1.7, r * 3, r * 3, 1.7, black); };
  // north entrance: raised portico with the charging-bull fresco
  s.box(5, 6, 1, 20, 14, 18, lime, pave); s.box(5, 6, 19, 20, 5, 22, plaster); s.box(5, 6, 19, 3, 14, 22, plaster);
  s.box(8, 11, 19, 16.6, 0.4, 19, mat('#d9a45a', (i, _j, z, f) => { if (f !== 1) return 1; const x = i - 16, y = z - 28; const body = (x / 4.6) ** 2 + ((y - 0.5) / 3.8) ** 2 < 1 || Math.hypot((x - 5) * 1.2, (y - 1.6) / 2) < 1.4 || (Math.abs(Math.abs(x) - 3.2) < 0.55 && y < 0 && y > -6.4) || Math.abs(y - 5 - (x - 5.6) * 1.2) < 0.7 && x > 5 && x < 7; return body ? C('#8e3b28', 0.9 + 0.2 * rnd(i * 2, z)) : z < 21 || z > 36 ? C('#3f7396') : 1; }));
  for (const i of [9.4, 14.4, 19.4, 24]) col(i, 18, 19, 20); s.box(4.4, 16.4, 39, 21.4, 3.4, 3, wood); s.box(4.4, 5.4, 41, 21.2, 14.6, 2.4, plaster, pave); for (let i = 5; i < 25; i += 1.8) s.lathe(i, 19.6, 40.2, [[0.5, 0], [0.5, 1], [0, 1.1]], red, { seg: 6 });
  // grand staircase and royal quarters: three open storeys
  for (let k = 0; k < 3; k++) {
    const z = 1 + k * 16, a = 21 - (k === 2 ? 7 : 0);
    s.box(44, 5, z, a, 6, 15, plaster); s.box(44, 5, z, 3, 17, 15, lime); s.box(46, 10, z, a - 3, 11, 0.6, pave); s.box(47, 11, z, a - 4, 0.4, 12, mat('#c9824a', (i, _j, zz, f) => (f === 1 && zz - z > 3 && zz - z < 10 ? (Math.hypot(((i * 0.55) % 1) - 0.5, (zz - z - 6.4) / 6) < 0.4 ? C('#e8dcc0') : C('#3f7396')) : 1)));
    for (let q = 0; q < (k === 2 ? 3 : 4); q++) col(47.6 + q * 5, 20.6, z, 14, 0.85, k === 1 ? black : red);
    s.box(43.4, 4.4, z + 14, a + 1.2, 18, 2, wood, k === 2 ? plaster : pave); if (k < 2) s.box(47, 21.8, z + 16, a - 4, 0.6, 3, lime);
  }
  // throne-room wing with a stair, horns of consecration
  s.box(5, 28, 1, 19, 22, 15, lime, pave); s.box(5, 28, 16, 12, 20, 13, plaster); for (const j of [31, 36, 41, 46]) col(21, j, 16, 13, 0.8); s.box(4.4, 27.4, 29, 19, 21.2, 2, wood, plaster); for (let k = 0; k < 8; k++) s.box(24, 35, 1, 8 - k, 8, 1.9 * (k + 1), pave);
  const horn = mat('#efe4c8', worn(2, 0.1)); s.box(38, 57, 1, 12, 4, 3, lime); plate(s, [[[39, 4], [49, 4], [48, 9], [40, 9]], [[39.4, 9], [42.6, 9], [40.6, 25]], [[45.4, 9], [48.6, 9], [47.4, 25]]], 58, 2, horn);
  // storerooms with great pithoi
  for (let k = 0; k < 4; k++) { s.box(54, 27 + k * 6, 1, 12, 1.4, 7, lime); for (let q = 0; q < 3; q++) s.lathe(56.6 + q * 3.4, 30.6 + k * 6, 1, [[0.7, 0], [1.4, 4], [1.45, 7], [0.9, 9.4], [1.15, 10.4], [0.7, 10.5]], mat('#b9764a', (_i, _j, z) => (z % 3 < 0.8 ? 0.78 : 1)), { seg: 11 }); }
  footings(s, 5, 4, 52, 32, 14, 1, lime, 6); scatter(s, 26, 4, 54, 60, 12, 1, lime, 4, 0.9);
  for (const [i, j] of [[32, 5], [38, 8], [60, 60], [3, 62], [34, 13]]) i % 2 ? cypress(s, i, j, 1, 1.6, 26, i) : tree(s, i, j, 1, 2.8, 15, i, OLIVE);
  return s.done();
}
/** Baalbek: six giant columns of Jupiter above the nearly whole temple of Bacchus. */
function baalbek(c: string) {
  const s = new Scene(N, N);
  const m = mat(c, drums(3, 13)), st = mat(c, blocks(4, 4, 3, 0.76, 0.16)), big = mat(c, blocks(7, 9, 5, 0.72, 0.16)), carve = mat(c, (i, j, z, f) => (f ? 0.82 + 0.3 * rnd((f === 2 ? j : i) * 1.5, z / 1.3, 6) : 1));
  plot(s, grass('#a8a562', '#d0ba82', '#c0a878', 4, 0.5), '#a88f60');
  // podium of Jupiter with its trilithon blocks
  s.box(3, 3, 1, 46, 19, 21, big, mat('#cbb083', worn(3, 0.2))); s.box(8, 14, 22, 36, 6.6, 2, st);
  row(s, 12, 18.4, 24, 6, 5, 1.55, 58, m, 'i', 'corinthian', {}, 4); s.box(10.4, 16.6, 86, 28.4, 3.6, 4, carve); s.box(9.8, 16, 90, 29.6, 4.8, 2, st);
  for (const [i, j, b] of [[41.6, 18.4, 0.14], [7, 7, 0.12], [15, 7, 0.2], [44, 8, 0.1]]) column(s, i, j, 24, 1.5, 58, m, 'corinthian', b);
  for (let k = 0; k < 7; k++) s.lathe(52 + (k % 3) * 4.4, 8 + Math.floor(k / 3) * 5 + (k % 2), 1, [[1.7, 0], [1.6, 4.4], [0, 4.5]], m, { seg: 14 });
  // Bacchus: peristyle, cella, stair
  s.box(5, 34, 1, 46, 26, 11, big, st); for (let k = 0; k < 8; k++) s.box(51, 38, 1, 9 - k * 1.1, 18, 1.4 * (k + 1), st);
  s.box(10, 38.6, 12, 34, 16.6, 34, mat(c, (i, j, z, f) => (f === 2 && Math.abs(j - 47) < 3.4 && z < 36 ? C('#4b3826') : f === 2 && Math.abs(j - 47) < 4.8 && z < 40 ? 0.76 + 0.4 * rnd(j * 2, z) : st.t!(i, j, z, f, 0))));
  const miss: Record<number, number> = { 3: 0.32, 4: 0.12 };
  row(s, 8, 57.6, 12, 11, 4, 1.05, 34, m, 'i', 'corinthian', miss, 4); row(s, 8, 36.4, 12, 11, 4, 1.05, 34, m, 'i', 'corinthian', {}, 4); for (const j of [41.6, 52.4]) column(s, 48, j, 12, 1.05, 34, m, 'corinthian', j > 50 ? 0.4 : 0);
  s.box(7, 54.6, 46, 9, 4, 5, carve); s.box(27, 54.6, 46, 22, 4, 5, carve); s.box(7, 35, 46, 42, 4, 5, carve);
  scatter(s, 46, 4, 23, 62, 10, 1, st, 5, 1.7); scatter(s, 30, 52, 30, 14, 34, 1, m, 8, 1.6);
  for (const [i, j] of [[63, 25], [60, 62], [4, 28]]) cypress(s, i, j, 1, 1.7, 26, i);
  return s.done();
}
/** Carthage: basements of the Antonine Baths beside the gulf, one tall column re-erected. */
function carthage(c: string) {
  const s = new Scene(N, N);
  const st = mat('#c9b48c', blocks(2.4, 2, 3, 0.76, 0.24)), m = mat('#e4dccb', drums(4, 9)), gr = mat('#a9a39a', drums(6, 9)), pave = mat(c, blocks(2, 2.4, 5, 0.8, 0.14));
  s.box(0, 0, 0, N, 15, 1, water('#2f93b0', 4)); s.box(0, 14, 0, N, 54, 3, mat('#a8966c', rubble(1.6, 4)), grass('#9aa257', '#d0bd8a', '#c2b08a', 4, 0.52));
  // the great ground floor: rows of vaulted piers open to the sky
  for (let a = 0; a < 7; a++) for (let b = 0; b < 4; b++) {
    const i = 6 + a * 7.2, j = 19 + b * 7, h = 12 + 9 * rnd(a, b, 5) + (b === 0 ? 4 : 0);
    s.cut = broken(h - 3, 7, a + b * 7); s.box(i, j, 3, 2.6, 2.6, h + 5, st); s.cut = null;
    if (a < 6 && rnd(a, b, 8) > 0.35) { const old = s.cut; s.cut = (x, _y, z) => inArch(x - i - 4.9, z, 0, 2.3, 0, 9); s.box(i + 2.4, j + 0.3, 3, 5, 2, 14, st, pave); s.cut = old; }
    if (b < 3 && rnd(a, b, 9) > 0.45) { s.cut = (_x, y, z) => inArch(y - j - 4.8, z, 0, 2.2, 0, 9); s.box(i + 0.3, j + 2.4, 3, 2, 4.8, 14, st, pave); s.cut = null; }
  }
  s.box(4, 16, 3, 54, 2.2, 7, st, pave);
  // the frigidarium column with its white capital, others shorter
  s.box(27.6, 31, 3, 3.6, 3.6, 5, st); column(s, 29.4, 32.8, 8, 1.35, 64, gr, 'corinthian'); s.box(27.4, 30.8, 72, 4, 4, 2, m); s.lathe(29.4, 32.8, 64, [[1.4, 0], [1.9, 5], [2.3, 7.8], [0, 7.9]], mat('#f0eadc', (i, j, z) => (Math.floor((i - j) * 2 + z) % 2 ? 0.8 : 1.05)), { seg: 12 });
  for (const [i, j, h, b] of [[52, 24, 34, 0], [56, 24, 34, 0], [60, 24, 34, 0.5], [10, 50, 26, 0], [15, 50, 26, 0.3], [20, 50, 26, 0], [62, 40, 26, 0.4]]) column(s, i, j, 3, 1, h, j === 50 ? m : gr, 'corinthian', b); s.box(51, 23, 37, 6, 2, 3, m);
  // Byrsa quarter footings, Tophet stelae
  footings(s, 7, 26, 47, 40, 20, 3, st, 7); for (let k = 0; k < 16; k++) { const i = 5 + (k % 8) * 2.4, j = 58 + Math.floor(k / 8) * 4; plate(s, [[[i, 3], [i + 1.5, 3], [i + 1.5, 7], [i + 0.75, 9.4], [i, 7]]], j, 0.7, m); }
  scatter(s, 50, 3, 44, 62, 22, 3, m, 6, 1); for (const [i, j, h] of [[64, 20, 26], [4, 44, 24], [64, 52, 28], [47, 62, 22]]) palm(s, i, j, 3, h, i);
  return s.done();
}
/** Great Zimbabwe: mortarless granite Great Enclosure and its conical tower. */
function zimbabwe(c: string) {
  const s = new Scene(N, N);
  // thin level courses, a double chevron band near the top
  const dry = (top: number): Mat => mat(c, (i, j, z, f) => {
    const a = Math.atan2(j - 36, i - 34) * 26; const r = Math.floor(z / 1.25);
    if (f === 0) return 1.04 + 0.08 * rnd(i * 1.6, j * 1.6);
    if (top && z > top - 6 && z < top - 2) { const v = (a * 0.8) % 1, y = ((z - top + 6) % 2) / 2; return Math.abs((v < 0 ? v + 1 : v) - (z < top - 4 ? y : 1 - y)) < 0.24 ? 0.6 : 1.12; }
    return (z / 1.25 - r < 0.3 ? 0.72 : 1) * (0.88 + 0.24 * rnd(a + (r % 2) * 0.5, r, 5));
  });
  plot(s, grass('#a5a355', '#cdb06c', '#b08d5c', 4, 0.55), '#94733f');
  // kopje of balanced boulders behind
  for (const [i, j, z, r, h] of [[7, 5, 9, 7, 13], [18, 3, 9, 7, 12], [12, 4, 26, 5.6, 11], [27, 3, 6, 5, 9], [4, 14, 7, 5, 9], [15, 3, 42, 3.6, 8]]) boulder(s, i, j, z, r, h, '#a99c8a', i + 2 * r);
  // outer wall, open doorways, higher on the far side
  const ring = (ci: number, cj: number, r: number, sj: number, h0: number, h1: number, t: number, doors: [number, number][], seed: number) => {
    const m = dry(h1), at = (i: number, j: number) => Math.atan2((j - cj) / sj, i - ci);
    s.cut = (i, j, z) => { const a = at(i, j), q = 0.5 - 0.5 * Math.cos(a - 0.9); return z > 1 + h0 + (h1 - h0) * q + 1.4 * rnd(a * 9, 1, seed) || doors.some(([d, w]) => Math.abs(a - d) < w); };
    s.lathe(ci, cj, 1, [[r, 0], [r - 0.6, h1 + 2]], m, { seg: 64, sj, open: true }); s.lathe(ci, cj, 1, [[r - t, 0], [r - t + 0.3, h1 + 2]], m, { seg: 64, sj, open: true });
    for (let k = 0; k < 150; k++) { const a = (k / 150) * 6.283, x = ci + (r - t / 2 - 0.2) * Math.cos(a), y = cj + (r - t / 2 - 0.2) * sj * Math.sin(a), q = 0.5 - 0.5 * Math.cos(a - 0.9), z = h0 + (h1 - h0) * q; s.box(x - t * 0.55, y - t * 0.55, z - 2, t * 1.1, t * 1.1, 2.8, m); }
    s.cut = null;
  };
  ring(34, 37, 30, 0.86, 17, 36, 2.8, [[2.1, 0.08], [0.5, 0.07], [-2.9, 0.08]], 3); ring(30, 40, 17, 0.86, 7, 15, 1.7, [[1.2, 0.16], [-0.6, 0.16]], 5); ring(48, 33, 7, 0.9, 5, 9, 1.3, [[2.2, 0.3]], 7);
  // conical tower
  s.lathe(20, 24, 1, [[5, 0], [4.6, 16], [3.8, 32], [2.9, 43], [2.4, 46], [0, 46.4]], mat(c, (i, j, z) => { const a = Math.atan2(j - 24, i - 20) * 7, r = Math.floor(z / 1.3); return (z / 1.3 - r < 0.3 ? 0.72 : 1) * (0.9 + 0.22 * rnd(a + (r % 2) * 0.5, r, 4)); }), { seg: 28 });
  s.lathe(29, 23, 1, [[2.4, 0], [1.9, 13], [0, 13.2]], dry(0), { seg: 18 });
  // Shona huts with thatched cones, daga platforms
  const daga = mat('#b57a4c', worn(3, 0.2)), thatch = mat('#b39a5c', (i, j, z) => 0.8 + 0.34 * rnd((i - j) * 3, z, 4));
  for (const [i, j, r] of [[32, 40, 3.4], [25, 47, 3], [38, 48, 3]]) { s.lathe(i, j, 1, [[r, 0], [r, 8]], daga, { seg: 16 }); s.box(i - 0.7, j + r - 0.4, 1, 1.4, 0.6, 6, mat('#3a2a1c')); s.lathe(i, j, 7.6, [[r + 1.4, 0], [r * 0.5, 9], [0, 13]], thatch, { seg: 18 }); }
  for (const [i, j, r, h] of [[41, 23, 4, 26], [12, 38, 3, 17], [64, 10, 3.4, 20], [64, 62, 3, 16], [3, 60, 3, 16], [50, 45, 2.4, 13]]) tree(s, i, j, 1, r, h, i, GREEN);
  scatter(s, 30, 4, 62, 58, 5, 1, dry(0), 4, 1);
  return s.done();
}
/** Ta Prohm: galleries strangled by the roots of silk-cotton trees. */
function taProhm(c: string) {
  const s = new Scene(N, N);
  const wall = mat(c, (i, j, z, f) => { const n = fbm((f === 2 ? j : i) * 0.25, z * 0.07, 5); return n > 0.6 ? C('#6f8050', blocks(2.4, 2, 3, 0.78, 0.2)(i, j, z, f, 0)) : blocks(2.4, 2, 3, 0.78, 0.24)(i, j, z, f, 0) * (n < 0.36 ? 1.14 : 1); });
  const roof = mat('#83866c', (i, j, z, f) => ((f === 2 ? j : i) * 1.3 % 1 < 0.35 ? 0.78 : 1) * (0.86 + 0.26 * vn(i * 0.5, j * 0.5 + z * 0.1, 3))), dark = mat('#2f2c22'), pave = mat('#a3a084', blocks(2, 2, 6, 0.78, 0.24));
  plot(s, mat('#7f8a52', turf('#6f8a48', '#a39a6a', '#98937a', 4, 0.55)), '#7d7556');
  s.box(5, 5, 1, 56, 52, 4, wall, pave);
  // galleries with blind windows and turned balusters
  const gal = (i: number, j: number, a: number, b: number, h: number) => { const ax = a > b ? 'i' : 'j'; s.box(i, j, 5, a, b, h, mat(c, (x, y, z, f) => { const u = f === 2 ? y - j : x - i, len = f === 2 ? b : a, n = Math.max(1, Math.round(len / 5)), v = ((u / len) * n % 1 + 1) % 1 - 0.5; return f && len > 6 && Math.abs(v) < 0.27 && z > 8 && z < 5 + h - 4 ? ((u * 1.9) % 1 < 0.5 ? 1.08 : C('#3a372b')) : wall.t!(x, y, z, f, 0); })); s.box(i - 0.5, j - 0.5, 5 + h, a + 1, b + 1, 1.2, wall); s.roof(i - 0.3, j - 0.3, 6 + h, a + 0.6, b + 0.6, 5.4, ax, roof, wall); };
  gal(7, 7, 50, 6, 15); gal(7, 13, 6, 38, 15); gal(20, 27, 32, 6, 14); gal(26, 48, 28, 6, 12);
  s.cut = (i, j, z) => z > 9 + 9 * vn(i * 0.25, j * 0.25, 7); gal(50, 14, 6, 34, 13); s.cut = null;
  const prang = (i: number, j: number, w: number, h: number) => { s.box(i - w / 2, j - w / 2, 5, w, w, h * 0.42, wall); s.box(i - w * 0.2, j + w / 2, 5, w * 0.4, 0.5, h * 0.24, dark); s.box(i + w / 2, j - w * 0.2, 5, 0.5, w * 0.4, h * 0.24, dark); s.roof(i - w * 0.32, j + w / 2 - 0.6, 5 + h * 0.26, w * 0.64, 1.6, 5, 'j', wall); for (let k = 0; k < 5; k++) { const r = w * (0.54 - 0.085 * k), z = 5 + h * (0.42 + 0.115 * k); s.box(i - r, j - r, z, 2 * r, 2 * r, h * 0.09, wall, roof, 0.3); for (const [x, y] of [[r, r], [-r, r], [r, -r]]) s.box(i + x * 0.82 - 0.5, j + y * 0.82 - 0.5, z + h * 0.08, 1, 1, 3, wall, wall, 0.3); } s.lathe(i, j, 5 + h * 0.98, [[w * 0.16, 0], [w * 0.12, 3], [0, 6]], wall, { seg: 8 }); };
  prang(22, 20, 7, 40); prang(38, 20, 8, 46); prang(38, 42, 7, 38); prang(59, 44, 6.4, 34);
  // the trees: pale buttressed trunks sitting on the roofs, roots pouring down the walls
  const bark = mat('#cfc3a6', (i, j, z) => (0.82 + 0.3 * vn((i - j) * 1.6, z * 0.05, 4)) * (vn((i - j) * 4, z * 0.03, 6) > 0.66 ? 0.84 : 1));
  const giant = (i: number, j: number, z: number, r: number, h: number, front: number, seed: number) => {
    s.lathe(i, j, z, [[r * 1.9, 0], [r * 1.25, 5], [r, 12], [r * 0.8, h * 0.6], [r * 0.6, h]], bark, { seg: 16, warp: (a, q) => 1 + 0.24 * Math.sin(a * 5 + seed) * smooth(16, 0, q) });
    for (let k = 0; k < 11; k++) {
      // a root: runs over the eaves, drops down the wall, then crawls along the paving
      let x = i + (k - 5) * 0.75, y = j + r * 0.6; const w = 0.85 + 0.5 * rnd(k, seed);
      for (let t = 0; t < 26; t++) { const u = t / 25, down = clamp((u - 0.16) / 0.62), zz = z - down * (z - 5.5) + (u < 0.16 ? 3 * (1 - u / 0.16) : 0); x += (k - 5) * 0.045 + 0.34 * (vn(t * 0.35, k, seed) - 0.5); y = u < 0.16 ? j + r * 0.6 + (front - j - r * 0.6) * (u / 0.16) : u > 0.78 ? front + (u - 0.78) * 26 * (0.5 + rnd(k, 2, seed)) : front; s.box(x - w / 2, y - 0.2, Math.max(5, zz - 2.6), w, w * 0.9, 3.4, bark); }
    }
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + seed; s.blob(i + 5 * Math.cos(a), j + 5 * Math.sin(a), z + h + 6 + 5 * rnd(k, seed), 5.4, 11, JUNGLE[k % 4], k + seed); } s.blob(i, j, z + h + 15, 5.6, 11, JUNGLE[1], seed);
  };
  giant(30, 31.6, 24, 2.1, 72, 33.4, 3); giant(40, 52.4, 21, 1.8, 50, 54.4, 7); giant(12, 11, 24, 1.9, 62, 14, 11);
  scatter(s, 80, 14, 36, 48, 24, 5, wall, 5, 1.8); scatter(s, 40, 4, 58, 60, 8, 1, wall, 8, 1.6);
  for (const [i, j, r, h] of [[4, 40, 3.4, 26], [63, 8, 3.6, 30], [62, 62, 3, 18], [6, 62, 3, 18]]) tree(s, i, j, 1, r, h, i, JUNGLE);
  return s.done();
}
/** Hampi: Vitthala temple's stone chariot, pillared halls and a tall gopuram among boulders. */
function hampi(c: string) {
  const s = new Scene(N, N);
  const m = mat(c, blocks(2.4, 2.2, 3, 0.8, 0.18)), gr = mat('#c79a76', (i, j, z) => 0.82 + 0.3 * fbm(i * 0.25 + j * 0.25, z * 0.08, 5)), dark = mat('#4a3b2c', worn(3, 0.3)), pave = mat('#c6b08c', blocks(2, 2.6, 5, 0.8, 0.16)), carve = mat(c, reliefs(c, 5, 4, 0.72));
  plot(s, mat('#c2a474', (i, j, z, f) => (i > 6 && i < 62 && j > 17 && j < 62 ? pave.t!(i, j, z, f, 0) : turf('#a39c58', '#cdae78', '#b98f66', 4, 0.5)(i, j, z, f, 0))), '#a07f54');
  for (const [i, j, z, r, h] of [[6, 5, 9, 7, 12], [17, 3, 8, 7, 11], [11, 4, 26, 5.4, 11], [27, 4, 6, 5, 9], [4, 15, 7, 4.6, 9], [58, 4, 7, 6, 10], [64, 9, 5, 4.4, 8], [60, 4, 21, 4, 8]]) boulder(s, i, j, z, r, h, '#c79a76', i + 2 * r);
  // gopuram: granite base, brick tower of figures, barrel vault on top
  s.cut = (i, j, z) => j > 26 && inArch(i - 44, z, 0, 2.2, 0, 15); s.box(36, 15, 1, 16, 12, 22, carve); s.cut = null; s.box(41, 16, 1, 6, 9.6, 18, dark);
  const br = mat('#c08a62', (i, j, z, f) => (f ? 0.76 + 0.42 * rnd((f === 2 ? j : i) * 1.3, z / 1.7, 5) : 1)); for (let k = 0; k < 7; k++) { const p = 7.6 - k * 0.72, q = 5.6 - k * 0.56; s.box(44 - p, 21 - q, 23 + k * 7, 2 * p, 2 * q, 6, mat('#c08a62', (i, j, z, f) => (f === 1 && Math.abs(i - 44) < 0.9 && (z - 23) % 7 < 4.6 ? 0.36 : br.t!(i, j, z, f, 0)))); s.box(44 - p - 0.4, 21 - q - 0.4, 29 + k * 7, 2 * p + 0.8, 2 * q + 0.8, 1, m); }
  s.roof(40.6, 19, 72, 6.8, 4, 6, 'i', br, br); for (let k = 0; k < 4; k++) s.lathe(41.6 + k * 1.6, 21, 77, [[0.4, 0], [0.5, 1], [0, 3]], m, { seg: 6 });
  // open halls of clustered pillars under deep curved eaves
  const hall = (i: number, j: number, a: number, b: number, h: number) => { s.box(i - 1, j - 1, 1, a + 2, b + 2, 5, carve, pave); s.box(i + a * 0.3, j + b * 0.3, 6, a * 0.4, b * 0.4, h, dark); for (let x = 0; x <= Math.round(a / 3.2); x++) for (let y = 0; y <= Math.round(b / 3.2); y++) { const p = i + (x * a) / Math.round(a / 3.2), q = j + (y * b) / Math.round(b / 3.2); if (p > i + a * 0.3 && p < i + a * 0.7 && q > j + b * 0.3 && q < j + b * 0.7) continue; s.box(p - 0.7, q - 0.7, 6, 1.4, 1.4, 4, m); s.box(p - 0.45, q - 0.45, 10, 0.9, 0.9, h - 7, m); s.box(p - 0.8, q - 0.8, 3 + h, 1.6, 1.6, 3, m); } s.box(i - 1.8, j - 1.8, 6 + h, a + 3.6, b + 3.6, 1.6, m, m, -0.2); s.box(i - 0.6, j - 0.6, 7.6 + h, a + 1.2, b + 1.2, 3, carve, pave); };
  hall(9, 24, 20, 16, 15); vimana(s, 14, 28, 24, 7, 3, 9, br); hall(12, 50, 16, 9, 12); hall(54, 28, 8, 14, 12);
  // the chariot shrine on its four stone wheels
  s.box(38, 42, 1, 14, 10, 2.4, m, pave); s.box(39.4, 43.4, 3.4, 11, 7, 6, carve); s.box(40.4, 44, 9.4, 9, 5.8, 10, mat(c, (i, j, z, f) => ((f === 1 ? Math.abs(i - 45) : Math.abs(j - 47)) < 1 && z < 17 ? C('#4a3b2c') : ((f === 2 ? j : i) * 1.1) % 1 < 0.24 ? 1.12 : 0.92))); s.box(39.4, 43, 19.4, 11, 7.8, 1.6, m, m, -0.1); vimana(s, 45, 46.9, 21, 6.6, 2, 7, br);
  for (const i of [41.6, 48.4]) { const w = mat(c, (x, _y, z) => { const r = Math.hypot((x - i) * ZS, z - 8.4); return r < 1.4 ? 0.7 : Math.abs(r - 3.6) < 0.4 || r > 5.4 ? 0.74 : ((Math.atan2(z - 8.4, (x - i) * ZS) / 6.283) * 12 + 12) % 1 < 0.3 ? 0.78 : 1.06; }); const pts: [number, number][] = []; for (let k = 0; k < 20; k++) pts.push([i + (6 / ZS) * Math.cos((k / 20) * 6.283), 8.4 + 6 * Math.sin((k / 20) * 6.283)]); plate(s, [pts], 50.2, 1.2, w); }
  for (const j of [44.6, 48.6]) { s.box(52, j - 1, 3, 3.6, 2, 5, m); s.box(54.6, j - 0.8, 6, 1.6, 1.6, 5, m); for (const q of [52.2, 54.6]) s.box(q, j - 0.7, 1, 0.8, 1.4, 3, m); s.box(56, j - 0.4, 6, 0.7, 0.8, 3, m); }
  for (const [i, j] of [[33, 60], [63, 58], [5, 46]]) palm(s, i, j, 1, 25, i); tree(s, 60, 50, 1, 3, 15, 4, GREEN); scatter(s, 34, 4, 60, 60, 6, 1, gr, 5, 1.6);
  return s.done();
}
/** Tulum: walled Maya port with El Castillo on the cliff over the Caribbean. */
function tulum(c: string) {
  const s = new Scene(N, N);
  const st = mat(c, (i, j, z, f) => blocks(1.8, 1.7, 3, 0.8, 0.2)(i, j, z, f, 0) * (fbm((f === 2 ? j : i) * 0.3, z * 0.07, 5) > 0.62 ? 0.76 : 1)), top = mat(c, worn(4, 0.16)), dark = mat('#3f372c'), Z = 26;
  // sea and beach in front of the cliff: the coast runs along +Y
  const coast = (i: number) => 47 + 3 * Math.sin(i * 0.2) + 4 * vn(i * 0.12, 3, 4) + 3 * smooth(46, 60, i);
  const sea = water('#2fb3b8', 5); s.box(0, 0, 0, N, N, 1, mat('#3a9aa0'), mat('#2fb3b8', (i, j, z, f, fr) => { const d = j - coast(i) + 2 * Math.sin(fr * 3.14 + i * 0.4) * 0.5; const t = sea.t!(i, j, z, f, fr); return d < 7 ? C('#f0e4c4') : d < 8 ? C('#f4fbf6') : t < 100 ? C(d < 13 ? '#7ad8cf' : d < 18 ? '#45c4c4' : '#28a5b8', t) : t; }, { anim: true }));
  s.field(0, 0, N, N, 1, (i, j) => { const d = coast(i) - j; return d < 0 ? -4 : Math.min(Z, 9 + d * 7) + 1.2 * vn(i * 0.4, j * 0.4, 3); }, mat('#7fa84e', (i, j, z, f) => (z < Z - 1 ? C('#a89c84', rubble(1.8, 4)(i, j, z, f, 0) * (0.8 + 0.4 * vn(i * 0.5, z * 0.1, 3))) : turf('#7fa84e', '#a9b562', '#c4b894', 4, 0.66)(i, j, z, f, 0))));
  // El Castillo: broad stair, two-room temple with serpent columns
  s.box(21, 21, Z, 26, 20, 7, st, top, 0.6); s.box(25, 23, Z + 7, 18, 16, 8, st, top, 0.6); s.box(28, 24.6, Z + 15, 12, 12.4, 5, st, top, 0.3);
  for (let k = 0; k < 13; k++) s.box(30, 30, Z, 8, 16 - k * 0.72, 1.55 * (k + 1), top); for (const i of [28.8, 38]) for (let k = 0; k < 13; k++) s.box(i, 30, Z, 1.2, 16.4 - k * 0.72, 1.55 * (k + 1) + 1.2, st);
  s.cut = (i, j, z) => z < Z + 28.6 && j > 35.4 && Math.abs(i - 34) < 3.4 && Math.abs(Math.abs(i - 34) - 1.2) > 0.42; s.box(28.8, 25.4, Z + 20, 10.4, 10.2, 13, st); s.cut = null; s.box(29.6, 26, Z + 20, 9, 8.4, 11, dark); s.box(28.2, 24.8, Z + 29.6, 11.6, 11.4, 1.3, top); s.box(28.2, 24.8, Z + 33, 11.6, 11.4, 1.4, top);
  for (const i of [21.6, 41]) { s.box(i, 34, Z + 7, 5, 5, 9, st, top); s.box(i + 1.7, 38.9, Z + 7, 1.6, 0.4, 6, dark); }
  // temples of the Frescoes, the Descending God and the Wind
  const small = (i: number, j: number, a: number, b: number, h: number, doors: number) => { s.box(i - 1, j - 1, Z, a + 2, b + 2, 3, st, top); s.box(i, j, Z + 3, a, b, h, mat(c, (x, y, z, f) => (f === 1 && z < Z + h - 2.4 && Math.abs((((x - i) / a) * doors) % 1 - 0.5) < 0.26 ? C('#3f372c') : st.t!(x, y, z, f, 0)))); s.box(i - 0.4, j - 0.4, Z + h, a + 0.8, b + 0.8, 1, top); s.box(i - 0.4, j - 0.4, Z + 3 + h, a + 0.8, b + 0.8, 1, top); };
  small(6, 24, 9, 7, 12, 4); small(8, 26, 5, 4, 22, 1); small(5, 38, 7, 6, 12, 1); small(54, 32, 7, 6, 11, 1); small(52, 12, 11, 7, 10, 3);
  for (let k = 0; k < 6; k++) column(s, 22 + k * 3.4, 12, Z + 2, 0.7, 11, st, 'doric', k % 3 === 1 ? 0.3 : 0.7); s.box(20, 10, Z, 20, 5, 2, st, top);
  // town wall
  s.box(1, 1, Z, 65, 2.6, 9, st, top); s.box(1, 1, Z, 2.6, 40, 9, st, top);
  for (const [i, j, h] of [[17, 40, 22], [48, 44, 24], [62, 24, 22], [16, 17, 20], [46, 8, 22], [6, 9, 18], [60, 44, 18]]) palm(s, i, j, Z, h, i); for (let k = 0; k < 26; k++) { const i = 2 + rnd(k, 1) * 63; s.blob(i, coast(i) - 1.6, Z + 1, 1.5, 3, JUNGLE[k % 4], k); }
  scatter(s, 26, 2, 52, 62, 5, 1, mat('#9c917c'), 5, 1.4);
  return s.done();
}
/** Pompeii: the Forum with the temple of Jupiter, houses around atria, Vesuvius smoking behind. */
function pompeii(c: string) {
  const s = new Scene(N, N);
  const st = mat(c, blocks(2.4, 2.2, 3, 0.78, 0.2)), brick = mat('#b8785a', blocks(1.3, 1.5, 4, 0.82, 0.2)), m = mat('#e3d8c2', drums(4, 7)), pave = mat('#c9bda2', blocks(2, 2.2, 5, 0.78, 0.18)), lava = mat('#7c766e', rubble(1.5, 5));
  const V = (i: number, j: number) => { const d = Math.hypot(i - 9, j - 9); return Math.max(0, 128 * (1 - d / 33) ** 1.5 * (d > 33 ? 0 : 1) + 5 * vn(i * 0.4, j * 0.4, 4) * smooth(34, 26, d)) - (d < 5 ? (5 - d) * 6 : 0); };
  plot(s, mat('#bfae86', (i, j, z, f) => (i > 28 && i < 62 && j > 31 && j < 52 ? pave.t!(i, j, z, f, 0) : j > 53 && j < 59 ? C('#8a847a', rubble(1.4, 5)(i, j, z, f, 0)) : turf('#98a058', '#c4b286', '#b3a487', 4, 0.5)(i, j, z, f, 0))), '#a08e66');
  const pal = ['#6f6259', '#7f6d5e', '#5d534c', '#8c7a68'].map((q) => C(q));
  s.field(0, 0, 44, 44, 0.9, (i, j) => Math.hypot(i - 9, j - 9) > 33 ? -2 : V(i, j) + 1, mat('#76685c', (i, j, z) => { const n = vn(Math.atan2(j - 9, i - 9) * 9, z * 0.02, 5); return z < 44 + 26 * n ? tint(C('#6f8a4a'), 0.8 + 0.3 * rnd(i * 2, j * 2 + z, 3)) : tint(pal[Math.floor(n * 3.99)], 0.84 + 0.24 * rnd(i * 2, j * 2, 5)); }), null);
  // a lazy plume from the crater
  for (let k = 0; k < 9; k++) s.blob(9 - k * 0.8, 9 - k * 0.8 + Math.sin(k) * 0.8, 101 + k * 7, 2.4 + k * 0.42, 5 + k * 0.8, mat('#cfccc6', (i, j, z) => 0.94 + 0.12 * vn(i * 0.6 - j * 0.6, z * 0.12, 3), { glow: true }), k);
  // temple of Jupiter on its podium between two arches
  s.box(31, 21, 1, 14, 16, 9, st, pave); for (let k = 0; k < 7; k++) s.box(33.4, 37, 1, 9.2, 7 - k, 1.3 * (k + 1), pave); s.cut = broken(20, 9, 5); s.box(32, 22, 10, 12, 9, 26, brick); s.cut = null; s.box(32.8, 22.8, 10, 10.4, 7.4, 1, mat('#8a6a50'));
  for (let k = 0; k < 5; k++) column(s, 33 + k * 2.5, 35.4, 10, 0.7, 24, m, 'corinthian', [0.7, 0, 0, 0.36, 0.9][k]); s.box(34.8, 34.6, 34, 4, 1.5, 3, m);
  gate(s, 46.5, 30, 1, 7, 3.4, 24, brick, [[3.5, 1.9, 13]]);
  // two-storey colonnade round the square
  row(s, 60.4, 32, 1, 8, 2.8, 0.55, 13, m, 'j', 'doric', { 3: 0.4, 6: 0.6 }, 2); row(s, 60.4, 32, 16, 3, 2.8, 0.42, 9, m, 'j', 'ionic', {}, 1.4); row(s, 30, 52, 1, 11, 2.8, 0.55, 13, m, 'i', 'doric', { 2: 0.5, 5: 0.3, 8: 0.7 }, 2);
  s.box(46, 42, 1, 3, 1.8, 5, m); s.lathe(47.5, 42.9, 6, [[0.6, 0], [0.7, 3], [0.5, 6], [0.3, 6.4], [0.42, 8], [0, 8.6]], mat('#5f7a66'), { seg: 8 });
  // roofless houses with red-painted rooms
  const red = mat('#b8785a', (i, j, z, f) => (f && z < 9 ? C('#a63a2c', 0.9 + 0.16 * rnd(i * 2 + j * 2, z)) : f && z < 10 ? C('#e0b04a') : brick.t!(i, j, z, f, 0)));
  const house = (i: number, j: number, a: number, b: number, k: number) => { s.box(i, j, 1, a, b, 0.5, mat('#ddd2ba', (x, y) => ((Math.floor(x * 1.2) + Math.floor(y * 1.2)) & 1 ? 0.8 : 1))); s.cut = broken(8, 9, k); for (const [x, y, p, q] of [[0, 0, a, 0.9], [0, 0, 0.9, b], [a - 0.9, 0, 0.9, b], [0, b - 0.9, a * 0.36, 0.9], [a * 0.62, b - 0.9, a * 0.38, 0.9], [a * 0.5, 0, 0.8, b * 0.5], [0, b * 0.5, a * 0.34, 0.8]]) s.box(i + x, j + y, 1, p, q, 18, red); s.cut = null; s.box(i + a * 0.3, j + b * 0.58, 1.2, 2.4, 2, 0.8, mat('#5fa8b8')); };
  house(49, 5, 14, 11, 3); house(49, 18, 13, 9, 5); house(4, 45, 12, 8, 7); house(17, 44, 10, 8, 9); house(4, 60, 14, 7, 11); house(20, 60, 12, 7, 13); house(34, 60, 13, 7, 15); house(49, 60, 14, 7, 17);
  for (let k = 0; k < 3; k++) s.box(24, 53.6 + k * 1.8, 1, 2.4, 1.2, 1.4, lava); // stepping stones over the street
  s.roof(3.6, 44.6, 15, 13, 9, 3.6, 'i', mat('#b5654a', tiles(1.6, 3)), brick);
  for (const [i, j] of [[46, 6], [65, 30], [30, 42], [65, 56], [2, 57]]) cypress(s, i, j, 1, 1.4, 21, i); scatter(s, 26, 30, 39, 28, 12, 1, m, 5, 0.8);
  return s.done();
}
/** Persepolis: stairway of tribute bearers, Gate of All Nations and the tall Apadana columns. */
function persepolis(c: string) {
  const s = new Scene(N, N);
  const m = mat(c, drums(3, 10)), T = 16, big = mat(c, rubble(2.6, 4)), st = mat(c, blocks(3.4, 3, 3, 0.8, 0.14)), rel = mat(c, reliefs(c, 6.4, 5, 0.7));
  const dust = mat('#cdb68c', (i, j) => 0.92 + 0.1 * vn(i * 0.3, j * 0.3, 3) + 0.05 * rnd(i * 2, j * 2, 4));
  s.box(0, 0, 0, N, 60, T, big, dust); s.box(0, 60, 0, N, 8, 1, mat('#ac946a'), dust);
  // double-return ceremonial stair up the terrace
  s.box(4, 60, 0, 30, 1.4, T, st); for (const q of [-1, 1]) { for (let k = 0; k < 15; k++) s.box(19 + (q > 0 ? 1 + k * 0.92 : -1 - k * 0.92 - 0.95), 64, 0, 0.95, 3, 8 - k * 0.52, st); for (let k = 0; k < 14; k++) s.box(19 + (q > 0 ? 13 - k * 0.92 : -13 + k * 0.92 - 0.95), 61, 0, 0.95, 3, 8 + k * 0.58, st); } s.box(17, 61, 0, 4, 6, 8, rel, st);
  // Gate of All Nations: winged bulls with bearded heads
  const bull = (i: number, j: number) => { s.box(i, j, T, 3, 8, 26, st); s.box(i - 0.2, j + 7.6, T, 3.4, 2, 20, st); for (const e of [0, 1.9]) s.box(i + e, j + 9.4, T, 1.1, 1.2, 12, m); s.box(i + 0.3, j + 9, T + 18, 2.4, 2, 8, rel); s.box(i + 0.5, j + 8.8, T + 26, 2, 1.9, 5, m); s.box(i + 2.95, j + 1, T + 8, 0.4, 7, 14, mat(c, (_i, y, z) => (Math.sin((y - j) * 2 + z * 0.5) > 0.3 ? 0.84 : 1.04))); };
  bull(12, 44); bull(22, 44); for (const [i, b] of [[15.8, 0], [21, 0]]) column(s, i, 40, T, 0.95, 46, m, 'corinthian', b);
  // Apadana platform with its relief stairs, thirteen columns still up
  s.box(30, 6, T, 34, 34, 7, rel, dust); for (let k = 0; k < 8; k++) { s.box(38 + k * 1.1, 40, T, 1.2, 2.2, 0.9 * (k + 1), st); s.box(56.8 - k * 1.1, 40, T, 1.2, 2.2, 0.9 * (k + 1), st); } s.box(46.4, 40, T, 2.4, 2.4, 7, rel, st);
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
    const i = 33 + a * 5.6, j = 9 + b * 5.6, up = rnd(a, b, 11) > 0.62 || (a === 1 && b > 3) || (a === 5 && b === 2);
    s.lathe(i, j, T + 7, [[1.5, 0], [1.7, 1.2], [1.2, 4], [0.9, 4.6]], st, { seg: 12 });
    if (!up) { if (rnd(a, b, 4) > 0.5) column(s, i, j, T + 10, 0.85, 40, m, 'corinthian', 0.1 + 0.2 * rnd(a, b)); continue; }
    const H = 62; s.lathe(i, j, T + 11, [[0.92, 0], [0.8, H - 16], [1, H - 15], [0.8, H - 12], [1.15, H - 9], [0.75, H - 7], [0.95, H - 1]], m, { seg: 11 });
    // twin-bull capital
    s.box(i - 1.9, j - 0.6, T + 10 + H, 3.8, 1.2, 3.4, st); for (const e of [-2.4, 1.5]) s.box(i + e, j - 0.5, T + 12 + H, 0.9, 1, 3.4, st);
  }
  // palace of Darius: doorframes and windows standing alone
  s.box(4, 8, T, 20, 24, 6, rel, dust); const frame = (i: number, j: number, h: number, ax: 'i' | 'j') => { const g = mat('#a08c6c', worn(3, 0.18)); if (ax === 'i') { s.box(i, j, T + 6, 1, 1.4, h, g); s.box(i + 3, j, T + 6, 1, 1.4, h, g); s.box(i - 0.3, j - 0.2, T + 6 + h, 4.6, 1.8, 3, g); } else { s.box(i, j, T + 6, 1.4, 1, h, g); s.box(i, j + 3, T + 6, 1.4, 1, h, g); s.box(i - 0.2, j - 0.3, T + 6 + h, 1.8, 4.6, 3, g); } };
  for (const [i, j, h, ax] of [[6, 28, 18, 'i'], [12, 28, 22, 'i'], [18, 28, 18, 'i'], [21, 10, 18, 'j'], [21, 16, 22, 'j'], [21, 22, 18, 'j'], [6, 10, 18, 'i'], [13, 10, 18, 'i']] as const) frame(i, j, h, ax);
  scatter(s, 50, 3, 34, 60, 24, T, st, 5, 1.2); scatter(s, 24, 34, 61, 32, 6, 1, st, 7, 1.5);
  return s.done();
}
/** Palmyra: the monumental arch at the turn of the great colonnade, tetrapylon, tower tombs, Bel. */
function palmyra(c: string) {
  const s = new Scene(N, N);
  const m = mat(c, drums(3, 8)), st = mat(c, blocks(3, 2.6, 3, 0.8, 0.14)), sand = mat('#dcbf8c', (i, j) => 0.92 + 0.1 * vn(i * 0.25, j * 0.25, 3) + 0.05 * rnd(i * 2, j * 2, 4)), carve = mat(c, (i, j, z, f) => (f ? 0.8 + 0.34 * rnd((f === 2 ? j : i) * 1.6, z / 1.3, 6) : 1));
  plot(s, sand, '#b8965e');
  // colonnade with statue brackets half-way up the shafts
  for (const j of [27, 38]) for (let k = 0; k < 12; k++) { const i = 4 + k * 3.6, b = rnd(k, j, 6), up = b > 0.24; column(s, i, j, 1, 0.8, 30, m, 'corinthian', up ? 0 : 0.2 + b * 1.6); if (up) { s.box(i - 0.5, j + 0.6, 18, 1, 1.2, 1.6, m); if (k < 11 && rnd(k + 1, j, 6) > 0.24) s.box(i - 0.8, j - 0.8, 31, 5.2, 1.6, 3.4, carve); } }
  // arch of Septimius Severus: high middle bay, two lower ones
  const arch = mat(c, (i, j, z, f) => (f === 2 && Math.abs(Math.hypot(j - 32.5, Math.max(0, z - 21) / ZS) - 4.4) < 0.7 && z > 6 ? carve.t!(i, j, z, f, 0) : st.t!(i, j, z, f, 0)));
  s.cut = (_i, j, z) => inArch(j - 32.5, z, 0, 3.7, 0, 21) || inArch(j - 24, z, 0, 1.7, 0, 12) || inArch(j - 41, z, 0, 1.7, 0, 12) || z > (Math.abs(j - 32.5) < 5.6 ? 40 : 28 + 2 * rnd(j, 3)); s.box(48, 20.6, 1, 5, 23.8, 40, arch); s.cut = null;
  for (const j of [21.4, 27.2, 37.8, 43.6]) s.box(53, j - 0.7, 1, 0.6, 1.4, 25, carve); s.box(47.6, 26.6, 39, 5.8, 11.8, 2, carve);
  // tetrapylon: four pavilions of four columns
  s.box(6, 49, 1, 16, 14, 4, st); for (const x of [8, 16]) for (const y of [51, 58]) { s.box(x - 0.6, y - 0.6, 5, 5, 4.4, 5, st); for (const [p, q] of [[0, 0], [3.6, 0], [0, 3], [3.6, 3]]) column(s, x + p + 0.1, y + q + 0.1, 10, 0.5, 15, mat('#c99a7a', drums(4, 6)), 'corinthian'); s.box(x - 0.8, y - 0.8, 25, 5.4, 4.8, 3.4, carve); }
  // temple of Bel within its court
  s.box(27, 3, 1, 25, 14, 5, st, sand); s.box(32, 5, 6, 15, 9, 27, mat(c, (i, j, z, f) => (f === 1 && Math.abs(i - 39.5) < 1.7 && z < 24 ? C('#5a422a') : st.t!(i, j, z, f, 0)))); for (let i = 33; i < 47; i += 2) plate(s, [[[i, 33], [i + 1.6, 33], [i + 0.8, 38]]], 13.6, 0.5, st); for (let k = 0; k < 7; k++) column(s, 30 + k * 3.2, 16, 6, 0.75, 24, m, 'corinthian', k === 1 ? 0.4 : k === 4 ? 0.2 : 0);
  // tower tombs and the hilltop fort of Fakhr-al-Din
  for (const [i, j, h] of [[59, 56, 38], [50, 60, 28]]) { s.box(i - 3.6, j - 3.6, 1, 7.2, 7.2, 5, st); s.box(i - 2.8, j - 2.8, 6, 5.6, 5.6, h, mat(c, (x, y, z, f) => (f && ((f === 2 ? Math.abs(y - j) : Math.abs(x - i)) < 0.7) && z % 13 > 7 && z % 13 < 11 ? C('#4a3826') : st.t!(x, y, z, f, 0))), undefined, 0.3); }
  const hill = (i: number, j: number) => 62 * smooth(17, 3, Math.hypot(i - 10, j - 9)) + 1.6 * vn(i * 0.5, j * 0.5, 4); s.field(0, 0, 28, 27, 1, (i, j) => hill(i, j) - 0.6, mat('#cda873', (i, j, z, f) => strata(['#cda873', '#d8b683', '#bd9763'], 4, 9, 0.9)(i, j, z, f, 0)), null);
  s.box(6, 5, 54, 9, 8, 17, st, undefined, 0.4); for (const [i, j] of [[5, 11], [13, 11], [13, 4]]) s.box(i, j, 52, 3.4, 3.4, 23, st);
  for (const [i, j, h] of [[62, 10, 24], [57, 14, 20], [64, 18, 22], [60, 5, 26], [30, 56, 22], [36, 60, 25], [64, 44, 20]]) palm(s, i, j, 1, h, i); for (const i of [42, 38]) { s.box(i, 49, 5, 3, 1.4, 3, mat('#b98a55')); s.blob(i + 1.5, 49.7, 9, 1, 2.6, mat('#b98a55'), 2, 0.05); s.box(i + 3, 49.3, 7, 0.7, 0.7, 5, mat('#b98a55')); s.box(i + 3, 49.3, 11, 1.6, 0.7, 1.6, mat('#b98a55')); for (const [p, q] of [[0, 0], [2.4, 0], [0, 0.9], [2.4, 0.9]]) s.box(i + p, 49 + q, 1, 0.45, 0.45, 5, mat('#a47848')); }
  scatter(s, 60, 3, 42, 62, 22, 1, m, 5, 1.1);
  return s.done();
}
/** Hasankeyf: cave-pocked cliff and citadel over the Tigris, old bridge piers and the El Rizk minaret. */
function hasankeyf(c: string) {
  const s = new Scene(N, N);
  const st = mat(c, blocks(2.2, 2, 3, 0.8, 0.16)), cliff = mat('#c9b48a', (i, j, z, f) => {
    const u = i - j * 0.6, k = Math.floor(u / 3.6), r = Math.floor(z / 11 + rnd(k, 2)), v = u / 3.6 - k - 0.5, y = z / 11 + rnd(k, 2) - r;
    if (f && z > 6 && z < 84 && rnd(k, r, 6) > 0.52 && Math.abs(v) < 0.24 && y > 0.2 && y < 0.62) return C('#3f3222');
    return strata(['#cdb88e', '#bfa87c', '#d9c69e', '#b39c70'], 4, 9, 0.84)(i, j, z, f, 0);
  });
  // the Tigris runs across the front
  const bank = (i: number) => 40 + 3 * Math.sin(i * 0.12) + 2 * vn(i * 0.2, 1, 3);
  s.box(0, 0, 0, N, N, 1, water('#4c8f8a', 4));
  s.field(0, 0, N, N, 0.9, (i, j) => {
    const d = bank(i) - j, e = 21 + 5 * vn(i * 0.16, 2, 5) - 0.12 * i; const low = Math.min(7, 1 + d * 1.6) + vn(i * 0.4, j * 0.4, 3);
    if (j > 60 + 2 * vn(i * 0.2, 4, 3)) return 3 + vn(i, j, 3); // near bank
    return d < 0 ? -3 : j < e ? Math.min(92 - 22 * smooth(34, 62, i) + 4 * vn(i * 0.2, j * 0.2, 4), 8 + (e - j) * 26) : low;
  }, mat('#c9b48a', (i, j, z, f) => (z < 12 && j > 20 ? turf('#93a055', '#c9b888', '#c0ab80', 4, 0.55)(i, j, z, f, 0) : f === 0 && z > 60 ? turf('#a8a566', '#cfbd90', '#c0ab80', 5, 0.5)(i, j, z, f, 0) : cliff.t!(i, j, z, f, 0))));
  // ruined palace and tower on the citadel
  for (const [i, j, a, b, h] of [[6, 5, 12, 1.4, 16], [6, 5, 1.4, 9, 14], [20, 8, 9, 6, 13], [34, 6, 1.4, 8, 14], [34, 6, 9, 1.4, 11]]) { s.cut = broken(88 + h - 6, 9, i); s.box(i, j, 78, a, b, h + 16, st); s.cut = null; } s.box(26, 12, 78, 4.6, 4.6, 34, mat(c, (i, j, z, f) => (f && z > 100 && z < 106 && Math.abs((f === 1 ? i - 28.3 : j - 14.3)) < 0.7 ? C('#3f3222') : st.t!(i, j, z, f, 0))));
  // stairs zigzagging up the rock
  for (let k = 0; k < 34; k++) { const t = k / 34, i = 46 + 5 * Math.abs(((t * 4) % 2) - 1); s.box(i, 21 - t * 4, 6 + t * 58, 1.6, 6, 2.4, st); }
  // great piers of the Artuqid bridge
  const pier = (i: number, j: number, h: number, arch: number) => { s.box(i - 3, j - 3.6, 0, 6, 7.2, h, st, mat('#a8a566', worn(3, 0.2)), 0.3); s.face([[i - 3, j + 3.6, 0], [i, j + 6.6, 0], [i, j + 4.4, h * 0.8], [i - 3, j + 3.5, h * 0.8]], st); s.face([[i, j + 6.6, 0], [i + 3, j + 3.6, 0], [i + 3, j + 3.5, h * 0.8], [i, j + 4.4, h * 0.8]], st); if (arch) { s.cut = (x, _y, z) => z < h - 10 + 11 * Math.sqrt(clamp((x - i - 2) / 7)); s.box(i + 2.6, j - 2.6, h - 12, arch, 5.2, 13, st); s.cut = null; } };
  pier(12, 50, 26, 0); pier(30, 51, 32, 5); pier(49, 51, 28, 0); s.box(0, 47, 0, 4, 7, 20, st);
  // El Rizk mosque: carved cylindrical minaret with a stork's nest
  const mi = 58, mj = 33; s.box(mi - 4, mj - 4, 5, 8, 8, 12, st); s.lathe(mi, mj, 16, [[2.7, 0], [2.6, 48], [3.5, 51], [3.5, 55], [2, 55.1], [1.9, 66], [2.2, 66.6], [1.5, 71], [0, 74]], mat('#cfa877', (i, j, z) => { const a = Math.atan2(j - mj, i - mi) * 2.6; if (z % 13 < 2) return C('#3f8a96', 0.94 + 0.14 * rnd(a * 3, z)); if (z > 64 && z < 71) return Math.floor(a * 4) % 2 ? 0.66 : 1; const v = (((a * 1.3) % 1) + 1) % 1 - 0.5, y = ((z % 13) - 7.5) / 5.5; return Math.abs(Math.abs(v) * 2 + Math.abs(y) - 0.86) < 0.13 ? 0.7 : 1.02; }), { seg: 22 }); s.lathe(mi, mj, 88, [[0.6, 0], [1.8, 2], [1.4, 3.2], [0, 3.3]], mat('#7a6242', worn(3, 0.4)), { seg: 10 }); s.box(mi - 0.4, mj - 0.4, 91, 0.9, 0.9, 3, mat('#f4f2ec')); s.box(mi + 0.3, mj - 0.1, 94, 0.3, 0.3, 2.4, mat('#f4f2ec'));
  arcade(s, 40, 31, 5, 13, 7, 11, st, { step: 4.2, w: 1.4, spring: 5, dark: mat('#5a4630') }); s.dome(46.5, 34.5, 16, 3.2, 7, st);
  // Zeynel Bey tomb with turquoise brick on the near bank
  s.lathe(14, 64, 3, [[2.9, 0], [2.9, 21], [3.1, 21.6], [2.8, 24], [2.2, 28], [0.8, 32], [0, 33]], mat('#c98f5e', (i, j, z) => { const a = Math.atan2(j - 64, i - 14) * 4.6; return z > 24 ? C('#c9a06c', 0.94 + 0.1 * rnd(a, z)) : (Math.floor(a + z * 0.45) + Math.floor(a - z * 0.45)) % 3 === 0 ? C('#2f94a5') : 0.96; }), { seg: 20 }); s.box(13, 66.6, 3, 2, 0.5, 10, mat('#3f3222'));
  for (const [i, j] of [[6, 34], [16, 36], [27, 33], [35, 36], [64, 40], [40, 64], [52, 65], [62, 64], [28, 65]]) i % 3 === 0 ? cypress(s, i, j, 5, 1.2, 17, i) : tree(s, i, j, j > 60 ? 3 : 5, 2.2, 12, i, GREEN); footings(s, 4, 4, 26, 34, 14, 6, st, 6);
  return s.done();
}

const PLACES: Record<string, (c: string) => LandmarkSprite> = {
  ani, kekova, romanForum, delphi, knossos, baalbek, carthage, greatZimbabwe: zimbabwe, taProhm, hampi, tulum, pompeii, persepolis, palmyra, hasankeyf,
};
export function ruins(p: Params): LandmarkSprite | null {
  const place = typeof p.k === 'string' ? PLACES[p.k] : undefined;
  return place ? place(typeof p.c === 'string' ? p.c : '#cdb896') : null;
}
