/** Egypt, and the two lost wonders of the ancient Near East. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { px } from '../raster';
import {
  C, GREEN, JUNGLE, Scene, arcade, blocks, colossus, mat, palm, reliefs, rnd, scatter, strata, tree, vn, water, worn, type Mat, type V3,
} from './ancient-scene';

// ---------------------------------------------------------------- Giza

/** Pyramid built up from its courses, the lower joints eaten away; `cap` leaves smooth casing at the top. */
function coursed(s: Scene, i: number, j: number, a: number, h: number, c: string, seed: number, cap = 0, st = 1.9) {
  const m = mat(c, (x, y, z, f) => {
    const u = f === 2 ? y : x, r = Math.floor(z / st);
    const b = Math.floor(u / 1.1 + rnd(r, seed) * 3);
    const t = 0.86 + 0.24 * rnd(b, r, seed);
    // darker runnels down the faces, pale dust on the treads
    const run = 0.9 + 0.16 * vn(u * 0.25, z * 0.05, seed) ;
    return f === 0 ? 1 + 0.08 * rnd(x, y, seed) : t * run * (u / 1.1 + rnd(r, seed) * 3 - b < 0.2 ? 0.84 : 1);
  });
  const n = Math.round(h / st), top = Math.round(n * (1 - cap));
  for (let k = 0; k < top; k++) {
    const o = (k / n) * (a / 2), w = 0.28 * rnd(k, 1, seed);
    s.cut = (x, y, z) => { const e = Math.min(i + a - o - x, j + a - o - y); return e < 0.5 && z > k * st + 0.4 && rnd((x + y) * 0.8 + 50, k, seed) < 0.16; };
    s.box(i + o + w, j + o + w, k * st, a - 2 * (o + w), a - 2 * (o + w), st + 0.05, m);
  }
  s.cut = null;
  if (cap) {
    const o = (top / n) * (a / 2) - 0.9, w = a - 2 * o;
    s.cut = (x, y, z) => z < top * st + 2.4 * vn((x - y) * 0.7, 2, seed);
    s.box(i + o, j + o, top * st - 1, w, w, (h - top * st + 1) * 1.02, mat('#e8dcc0', worn(seed, 0.16)), undefined, w / 2);
    s.cut = null;
  }
}
export function pyramid(p: Params): LandmarkSprite {
  const s = new Scene(72, 72);
  const c = '#d9b77c';
  if (Number(p.n ?? 1) <= 1) {
    coursed(s, 6, 6, 60, 90, c, 3);
    return s.done();
  }
  // Khufu, Khafre with its casing cap and Menkaure on their diagonal, the queens' pyramids in front
  coursed(s, 19, -2, 53, 80, c, 3);
  coursed(s, -13, 27, 37, 56, '#d3b078', 5, 0.24);
  coursed(s, 22, 54, 17, 24, '#cfa870', 8, 0, 1.6);
  for (let k = 0; k < 3; k++) coursed(s, 46 + k * 9, 60, 6.4, 8 - k, '#c9a670', 11 + k, 0, 1.3);
  // the way in, high on the face, and the robbers' tunnel below it
  s.box(71.2, 23, 0, 2.5, 3, 3, mat('#b8965e', blocks(1.5, 1, 1)));
  s.face([[69.2, 23.4, 8], [69.2, 25.6, 8], [68.4, 25, 11], [68.4, 24, 11]], mat('#3a2c1e'));
  // boat pits and mastabas on the plateau
  for (const [i, j, a, b] of [[2, 6, 7, 3], [2, 12, 7, 3], [8, 18, 6, 3], [47, 54.5, 7, 2.6], [57, 54.5, 7, 2.6]]) s.box(i, j, 0, a, b, 3, mat('#cbaa72', blocks(1.5, 1.3, i)), undefined, 0.4);
  scatter(s, 40, 18, 52, 54, 5, 0, mat('#d3b27a'), 3, 0.6);
  scatter(s, 16, 4, 64, 18, 7, 0, mat('#d3b27a'), 5, 0.6);
  return s.done();
}
export function sphinx(): LandmarkSprite {
  const s = new Scene(60, 30);
  coursed(s, -20, -36, 40, 59, '#d3b078', 5, 0.24);
  const rock = strata(['#cfa96c', '#c0985c', '#d9b679', '#b88f55'], 4, 3.4, 0.86);
  const body = mat('#cda768', rock);
  const brick = mat('#d8bd88', blocks(1.7, 1.5, 3, 0.8, 0.2));
  // floor of the quarry it lies in
  s.box(-1, 1, 0, 62, 28, 1, mat('#d3b480', worn(2, 0.2)));
  s.box(-1, 1, 1, 2, 28, 9, mat('#c39e62', rock)); s.box(-1, 1, 1, 48, 2, 7, mat('#c39e62', rock));
  // the couchant body: haunches, back and shoulders
  const g: V3[][] = [];
  for (let y = 0; y <= 14; y++) {
    const a = (y / 14) * Math.PI, row: V3[] = [];
    for (let x = 0; x <= 40; x++) {
      const i = 4 + x, t = x / 40;
      const w = 6 + 1.9 * Math.exp(-(((t - 0.17) / 0.13) ** 2)) + 1.1 * Math.exp(-(((t - 0.88) / 0.12) ** 2));
      const h = (20 + 2.6 * Math.exp(-(((t - 0.2) / 0.16) ** 2)) + 5 * t ** 5) * Math.min(1, t * 11 + 0.15);
      const q = Math.cos(a), k = 1 - 0.08 * Math.max(0, Math.sin(i * 1.1 + 3 * vn(i * 0.3, y, 2)));
      row.push([i, 15 - Math.sign(q) * Math.abs(q) ** 0.55 * w * Math.min(1, t * 9 + 0.4) * k, 1 + Math.sin(a) ** 0.6 * h]);
    }
    g.push(row);
  }
  s.sheet(g, body, false, false, true);
  s.face([[44, 8.5, 1], [44, 21.5, 1], [44, 20, 24], [44, 10, 24]], body);
  // restored brickwork: haunch, flank casing, forelegs and paws
  s.dome(12, 21, 1, 5.4, 11, body, { sj: 0.55 });
  s.box(8, 22.2, 1, 12, 2.4, 5, brick, undefined, 0.5);
  s.box(18, 21, 1, 24, 2.2, 7, brick, undefined, 0.7);
  for (const j of [7.4, 18.2]) {
    s.box(38, j, 1, 19, 4.4, 7.5, brick, undefined, 0.7);
    s.lathe(56.6, j + 2.2, 1, [[2.5, 0], [2.4, 4], [1.5, 6.6], [0, 7]], mat('#d8bd88', (i, y, z, f) => (f && Math.abs(((y - j) / 1.1) % 1) < 0.24 && z < 5 ? 0.66 : 1)), { seg: 14 });
  }
  // dream stela between the paws
  s.box(46, 13.2, 1, 0.8, 3.6, 10, mat('#b98f78', reliefs('#b98f78', 2.4, 3)));
  // chest and neck
  s.lathe(42.6, 15, 1, [[5, 0], [4.8, 12], [4.2, 22], [2.7, 28], [2.6, 33]], body, { seg: 20, sj: 1.15 });
  // nemes headdress: broad striped wings behind the face, square across the brow
  const nemes = mat('#c9a467', (_i, _j, z, f) => (f && Math.floor(z / 1.1) % 2 ? 0.88 : 1.04));
  const square = (az: number) => 0.92 / Math.max(Math.abs(Math.cos(az)), Math.abs(Math.sin(az))) ** 0.75;
  s.lathe(41.4, 15, 23, [[3.4, 0], [4.3, 1], [4.2, 6], [3.7, 12], [3.3, 17], [2.4, 19.5], [0, 20.4]], nemes, { seg: 28, sj: 1.34, warp: square });
  const face = mat('#e0bd86', (_i, j, z) => {
    const l = Math.abs(j - 15), y = z - 25;
    if (y > 15) return Math.floor(z / 1.1) % 2 ? 0.8 : 0.94;
    if (y > 9.4 && y < 11 && l > 0.5 && l < 2) return y > 10.4 ? 0.62 : 0.42;
    if (y > 11.6 && y < 12.4 && l > 0.4 && l < 2.2) return 0.7;
    if (y > 3.6 && y < 4.5 && l < 1.2) return 0.5;
    // the nose is gone: a rough scar
    if (l < 0.6 && y > 5.6 && y < 9.4) return 0.68 + 0.2 * rnd(j * 4, z * 2, 3);
    return 0.93 + 0.12 * vn(j * 2, z * 0.6, 3);
  });
  s.lathe(44.6, 15, 25, [[0.9, 0], [2, 1.6], [2.5, 6], [2.6, 11], [2.4, 15], [1.8, 17]], face, { seg: 20, sj: 1.05, warp: square });
  for (const j of [11.9, 18.1]) s.blob(44, j, 35, 0.6, 2.4, mat('#d2ae76'), 2, 0);
  return s.done();
}

/** Human-headed sphinx on its plinth, looking toward +Y or -Y. */
function smallSphinx(s: Scene, i: number, j: number, d: 1 | -1, seed: number) {
  const m = mat('#cfae78', worn(seed, 0.26)), pl = mat('#bf9f6c', blocks(2, 1.6, seed));
  const y = (a: number, b: number) => (d > 0 ? j + a : j + 8 - a - b);
  s.box(i, y(0, 8), 0, 4.2, 8, 5, pl);
  s.lathe(i + 2.1, y(1.7, 0), 5, [[1.7, 0], [1.75, 2], [1.2, 5], [0, 5.8]], m, { seg: 12 });
  s.box(i + 0.75, y(1.4, 4.2), 5, 2.7, 4.2, 5, m, undefined, 0.5);
  for (const k of [0.5, 2.6]) s.box(i + k, y(4.6, 3.2), 5, 1.1, 3.2, 2, m, undefined, 0.2);
  if (seed % 6 === 4) return; // this one lost its head
  s.box(i + 0.5, y(4.2, 1.5), 8.5, 3.2, 1.5, 5.4, m, undefined, 0.55);
  s.box(i + 1.2, y(5, 1.3), 9.6, 1.8, 1.3, 4.2, mat('#d9ba86', (_x, _y, z) => (z > 12 && z < 12.6 ? 0.6 : 1)), undefined, 0.2);
}
export function sphinxAvenue(): LandmarkSprite {
  const s = new Scene(104, 24);
  s.box(-2, 8.6, 0, 106, 6.8, 0.7, mat('#d3bd92', blocks(9, 2.6, 5, 0.86, 0.14)));
  // the temple gate at the far end
  const wall = mat('#cfae78', reliefs('#cfae78', 9, 2));
  for (const j of [-2, 14.5]) {
    s.box(-9, j, 0, 8, 11.5, 46, wall, undefined, 1.5);
    s.box(-8, j + 1, 46, 6, 9.5, 3, mat('#d8b983', worn(2, 0.1)), undefined, -0.7);
  }
  s.box(-7, 9, 24, 5, 6, 8, wall);
  s.lathe(3.4, 4.4, 0, [[1.8, 0], [1.8, 3], [1.3, 3.1], [0.85, 52], [0, 57]], mat('#c98f78', reliefs('#c98f78', 5, 5)), { seg: 4 });
  for (let k = 0; k < 8; k++) palm(s, 13 + k * 12, -4 + 3 * rnd(k, 1), 0, 22 + 10 * rnd(k, 2), k);
  for (let k = 0; k < 11; k++) smallSphinx(s, 7 + k * 8.9, 0, 1, k + 3);
  for (let k = 0; k < 11; k++) smallSphinx(s, 7 + k * 8.9, 16, -1, k + 17);
  return s.done();
}

// ---------------------------------------------------------------- Karnak and Luxor

/** Papyrus column: `open` bell capital or closed bud. */
function papyrus(s: Scene, i: number, j: number, z: number, r: number, h: number, m: Mat, open: boolean) {
  if (open) s.lathe(i, j, z, [[r * 1.35, 0], [r * 1.35, 1.5], [r * 0.9, 1.6], [r, h * 0.12], [r * 0.9, h * 0.8], [r * 1.05, h * 0.84], [r * 1.75, h * 0.955], [0, h * 0.96]], m, { seg: 14 });
  else s.lathe(i, j, z, [[r * 1.3, 0], [r * 1.3, 1.2], [r * 0.86, 1.3], [r, h * 0.12], [r * 0.88, h * 0.72], [r * 1.12, h * 0.77], [r * 0.8, h * 0.95], [0, h * 0.96]], m, { seg: 11 });
  s.box(i - r * 0.72, j - r * 0.72, z + h * 0.95, r * 1.44, r * 1.44, h * 0.05, m);
}
function obelisk(s: Scene, i: number, j: number, h: number, w: number, seed: number) {
  s.box(i - w * 0.9, j - w * 0.9, 0, w * 1.8, w * 1.8, 4, mat('#c9a276', blocks(2, 1.5, seed)));
  const m = mat('#cf9a80', (x, y, z, f) => { const u = Math.abs(f === 2 ? y - j : x - i); return u < w * 0.24 && (Math.floor(z / 1.5) + Math.floor(u * 4)) % 2 && rnd(z / 1.5, u * 5, seed) > 0.25 ? 0.68 : 0.96 + 0.08 * vn(x, z * 0.1, seed); });
  s.box(i - w / 2, j - w / 2, 4, w, w, h - 9, m, undefined, w * 0.14);
  s.box(i - w * 0.36, j - w * 0.36, h - 5, w * 0.72, w * 0.72, 5, mat('#e3c06a'), undefined, w * 0.36);
}
export function hypostyle(): LandmarkSprite {
  const s = new Scene(104, 64);
  const paint = ['#a8573e', '#4f7d8c', '#c99a3e'];
  const c = '#cdac7c';
  const big = mat(c, reliefs(c, 9, 2, 0.74, paint)), sm = mat(c, reliefs(c, 7, 5, 0.76, paint));
  const wall = mat('#c9a877', reliefs('#c9a877', 8, 7));
  const beam = mat('#d3b485', blocks(3.5, 6, 3, 0.84, 0.14));
  s.box(0, 0, 0, 104, 64, 1, mat('#cdb488', blocks(3, 4, 6, 0.86, 0.16)));
  // walls behind, and the broken south wall kept low so the forest of columns shows
  s.cut = (i, j, z) => z > 34 + 10 * vn(i * 0.12, j * 0.12, 3) - (Math.floor((i + j) / 2) % 2) * 2;
  s.box(4, 2, 1, 82, 3, 46, wall); s.box(4, 2, 1, 3, 59, 46, wall);
  s.cut = (i, j, z) => z > 5 + 8 * vn(i * 0.14, j * 0.14, 8) - (Math.floor((i + j) / 2) % 2) * 2;
  s.box(4, 58, 1, 82, 2.4, 14, wall);
  s.cut = null;
  const col = (k: number) => 14 + k * 9;
  const rows = [10, 17.5, 25, 43, 50.5];
  for (const j of rows)
    for (let k = 0; k < 8; k++) {
      papyrus(s, col(k), j, 1, 1.75, 37, sm, false);
    }
  // architraves tie the rows together; most of the roof slabs have fallen
  for (const j of rows) {
    s.cut = (i) => j > 40 && i > col(4) + 1 && i < col(5) - 1;
    s.box(col(0) - 2, j - 1.2, 38, 67, 2.4, 5, beam);
    s.cut = null;
  }
  for (let k = 0; k < 3; k++) s.box(col(k * 2) - 2, 9, 43, 7, 16, 2, beam);
  // the tall nave with its open papyrus capitals and clerestory grilles
  for (const j of [31, 37.6]) for (let k = 0; k < 6; k++) papyrus(s, 17 + k * 11.6, j, 1, 2.5, 58, big, true);
  s.box(12, 24, 43, 66, 1.6, 19, mat(c, (i, _j, z, f) => { const u = ((i - 12) % 9) / 9; return f && z < 59 && u > 0.18 && u < 0.86 ? ((i * 1.3) % 1 < 0.45 ? 1 : C('#5b4a35')) : 1; }));
  for (const j of [31, 37.6]) s.box(14, j - 1.5, 59, 64, 3, 5.5, beam);
  // second pylon, ruined, and the obelisks beyond
  s.cut = (i, j, z) => z > 30 + 18 * vn(j * 0.14, 1, 5) - (Math.floor(j / 1.6) % 3) * 2;
  s.box(86, 4, 0, 7, 22, 52, wall, undefined, 1); s.box(86, 42, 0, 7, 18, 40, wall, undefined, 1);
  s.cut = null;
  obelisk(s, 99, 21, 96, 4, 2);
  obelisk(s, 99, 46, 72, 3.4, 5);
  scatter(s, 30, 88, 28, 14, 34, 1, beam, 4, 1.3);
  scatter(s, 26, 4, 61, 84, 3, 0, beam, 7, 1.3);
  return s.done();
}
export function pylonTemple(): LandmarkSprite {
  const s = new Scene(90, 56);
  const c = '#cfae7c';
  const wall = mat(c, reliefs(c, 10, 3));
  const plain = mat(c, blocks(3, 2.6, 4, 0.84, 0.16));
  const col = mat(c, reliefs(c, 8, 9, 0.8));
  s.box(0, 2, 0, 90, 52, 1, mat('#d6bd90', blocks(3, 3.4, 6, 0.87, 0.14)));
  // the great colonnade and the courts behind the gate
  for (const j of [23, 32]) { for (let k = 0; k < 6; k++) papyrus(s, 4 + k * 5.2, j, 1, 1.5, 38, col, true); s.box(2, j - 1, 38, 30, 2, 4, plain); }
  for (let k = 0; k < 5; k++) for (const j of [8, 12.5, 43.5, 48]) if (rnd(k, j, 3) > 0.12) papyrus(s, 36 + k * 5.4, j, 1, 1.15, 22, col, false);
  for (const j of [7, 42.5]) s.box(35, j, 23, 25, 6.4, 2.6, plain);
  s.cut = (i, _j, z) => z > 20 + 6 * vn(i * 0.2, 3, 2) - (Math.floor(i / 2) % 2) * 2;
  s.box(0, 3, 1, 64, 2, 28, wall);
  s.cut = (i, _j, z) => z > 5 + 7 * vn(i * 0.2, 5, 2) - (Math.floor(i / 2) % 2) * 2;
  s.box(0, 51, 1, 64, 2, 14, wall);
  s.cut = null;
  // the white mosque of Abu Haggag stands inside the first court
  s.box(48, 15, 1, 11, 12, 28, mat('#eee6d6', (i, j, z, f) => (f && z > 14 && z < 20 && Math.abs(((f === 2 ? j : i) % 3.4) - 1.7) < 0.6 ? C('#6b5a48') : z > 27 ? ((i + j) % 2 < 1 ? 0.8 : 1.05) : 1)));
  s.lathe(50.5, 18, 29, [[1.7, 0], [1.4, 16], [1.9, 17], [1.9, 19], [1.1, 19.4], [1, 25], [1.3, 26], [0, 31]], mat('#eadfca', worn(3, 0.1)), { seg: 12 });
  // pylon towers with cavetto cornices, flag-mast slots and the battle of Kadesh
  const tower = (j: number) => {
    s.box(64, j, 0, 9, 21.5, 58, mat(c, (i, y, z, f, fr) => {
      const t = reliefs(c, 13, 3, 0.7)(i, y, z, f, fr);
      if (f === 2 && z < 40 && (Math.abs(y - j - 7) < 0.8 || Math.abs(y - j - 14.5) < 0.8)) return 0.6;
      return f === 2 && z > 42 && z < 47 && (Math.abs(y - j - 7) < 0.7 || Math.abs(y - j - 14.5) < 0.7) ? C('#4b3b2a') : t;
    }), plain, 1.7);
    s.box(66.2, j + 2.2, 58, 4.6, 17.1, 3.6, mat('#d9bb88', (i, y, _z, f) => (f && ((f === 2 ? y : i) * 1.2) % 1 < 0.4 ? 0.8 : 1)), undefined, -0.8);
  };
  tower(3.5);
  s.box(65.5, 25, 26, 6, 6, 7, wall);
  tower(31);
  // colossi of Ramses II and the single obelisk (its twin went to Paris)
  const gr = mat('#a89480', worn(4, 0.24)), red = mat('#b98a70', worn(6, 0.24));
  for (const [j, seat] of [[8, 0], [13.5, 0], [21.5, 1], [34.5, 1], [42, 0], [48, 0]]) {
    s.box(76.5, j - 2.4, 0, 6, 4.8, 4, plain);
    colossus(s, 79, j, 4, seat ? 30 : 27, seat ? gr : red, { seated: !!seat });
  }
  obelisk(s, 86, 38.5, 66, 3.2, 3);
  s.box(84, 14, 0, 4, 4, 5, plain);
  scatter(s, 14, 76, 52, 12, 3, 0, plain, 4);
  return s.done();
}

// ---------------------------------------------------------------- Alexandria and Babylon

export function lighthouse(): LandmarkSprite {
  const s = new Scene(44, 44);
  const c = '#e9dfca';
  const m = mat(c, blocks(4, 2.6, 3, 0.84, 0.12));
  // rocky islet and harbour platform
  s.field(-8, -8, 60, 60, 1, (i, j) => { const d = Math.max(Math.abs(i - 22), Math.abs(j - 22)); return d < 20 ? 3 : 9 * (1 - (d - 21) / 7) + 5 * vn(i * 0.4, j * 0.4, 3) - 5; }, mat('#8d8574', strata(['#8f8776', '#7d7566', '#a0978a'], 2, 3)), null);
  s.box(1, 1, 0, 42, 42, 15, mat('#d9ceb6', blocks(4, 3, 7)), mat('#d6cab2', blocks(3, 3, 5, 0.86)));
  s.cut = (i, j, z) => z > 15 && (Math.floor((i > 42.4 || i < 1.6 ? j : i) / 1.5) & 1) === 0 && z > 18;
  for (const [i, j, a, b] of [[1, 1, 42, 1], [1, 1, 1, 42], [1, 42, 42, 1], [42, 1, 1, 42]]) s.box(i, j, 15, a, b, 5.4, m);
  s.cut = null;
  s.box(17, 38, 15, 10, 5, 6, m); s.box(19, 36, 15, 6, 2, 12, m);
  // first storey: a tapering square tower with rows of small windows
  const H1 = 98, lit = (u: number, z: number, n: number) => { const v = (u + 50) % 3.4; return z > 14 && z < H1 - 6 && Math.floor(z / 9) % n === 0 && z % 9 > 3 && z % 9 < 6.6 && Math.abs(v - 1.7) < 0.42; };
  s.box(10, 10, 15, 24, 24, H1, mat(c, (i, j, z, f, fr) => (f && lit((f === 2 ? j : i) - 22, z - 15, 1) ? C('#5a4c3c') : blocks(4, 2.6, 3, 0.84, 0.12)(i, j, z, f, fr))), undefined, 2.3);
  s.face([[20.4, 33.95, 15], [23.6, 33.95, 15], [23.4, 33.5, 27], [20.6, 33.5, 27]], mat('#4a3a2a'));
  const z1 = 15 + H1;
  s.box(11.6, 11.6, z1 - 2, 20.8, 20.8, 3, m, undefined, -0.6);
  s.cut = (i, j, z) => z > z1 + 3 && (Math.floor((i > 32.2 ? j : i) / 1.1) & 1) === 0;
  for (const [i, j, a, b] of [[11, 11, 22, 0.8], [11, 11, 0.8, 22], [11, 32.2, 22, 0.8], [32.2, 11, 0.8, 22]]) s.box(i, j, z1 + 1, a, b, 3.6, m);
  s.cut = null;
  // bronze tritons at the corners blew horns
  for (const [i, j] of [[12.6, 31.4], [31.4, 31.4], [31.4, 12.6]]) s.lathe(i, j, z1 + 1, [[0.9, 0], [0.5, 4], [0.9, 6], [0.4, 8], [0.6, 9.5], [0, 11]], mat('#5f8f7c'), { seg: 8 });
  // octagon, then the round lantern
  const oct = mat(c, (i, j, z, f, fr) => { const a = ((Math.atan2(j - 22, i - 22) / 6.2832) * 8 + 8.5) % 1; return z % 12 > 4 && z % 12 < 9 && Math.abs(a - 0.5) < 0.1 ? C('#5a4c3c') : blocks(3.4, 2, 5, 0.86, 0.12)(i, j, z, f, fr); });
  s.lathe(22, 22, z1 + 1, [[7.2, 0], [6.5, 44], [7.4, 45], [7.4, 48], [0, 48.1]], oct, { seg: 8 });
  const z2 = z1 + 49;
  s.lathe(22, 22, z2, [[4.4, 0], [4.1, 11], [4.6, 11.6], [4.6, 13], [0, 13.1]], m, { seg: 20 });
  for (let k = 0; k < 8; k++) s.cyl(22 + 3.2 * Math.cos(k * 0.785), 22 + 3.2 * Math.sin(k * 0.785), z2 + 13, 0.5, 12, m, 0.45, 7);
  s.lathe(22, 22, z2 + 25, [[4, 0], [4.3, 1.6], [4.1, 2], [1, 7], [0, 7.2]], mat('#c0a060', worn(2, 0.2)), { seg: 20 });
  colossus(s, 22, 22, z2 + 32, 15, mat('#d9b04e'), { crown: false });
  return s.done(2, 3, (ctx, gx, gy, f) => {
    // the beacon fire between the columns of the lantern
    const x = gx, y = gy + 44 - z2 - 14;
    for (let k = 0; k < 26; k++) {
      const a = rnd(k, f, 3), b = rnd(k, f, 7), h = 9 * b;
      px(ctx, x + (a - 0.5) * 9 * (1 - b * 0.8), y - h, 1.5, 2, b > 0.72 ? '#e8642c' : b > 0.36 ? '#fda63c' : '#fff0b0');
    }
  });
}
export function gardens(): LandmarkSprite {
  const s = new Scene(68, 68);
  const c = '#cfa56e';
  const brick = blocks(2, 1.4, 3, 0.84, 0.2);
  const fall = mat('#9fd0ea', (i, j, z, _f, fr) => { const n = rnd((i - j) * 2, (z + fr * 4) / 3, 5); return n > 0.72 ? C('#f2fbff') : n > 0.3 ? 1 : 0.84; }, { anim: true });
  const tiers = 5, H = 19;
  const bush = [...GREEN, ...JUNGLE], bloom = [mat('#c9527a'), mat('#e3a53c'), mat('#b07ac0')];
  s.box(-1, -1, 0, 70, 70, 2, mat('#c9a878', blocks(3, 3, 2, 0.86)));
  for (let k = 0; k < tiers; k++) {
    const o = 1 + k * 3, w = 66 - k * 11.2, z = 2 + k * H;
    // vaulted brick storeys under a cornice of blue glazed tiles
    const wall = mat(c, (i, j, zz, f, fr) => {
      const y = zz - z, u = f === 2 ? j : i;
      if (y > H - 4.4 && y < H - 1.4) return Math.abs(((u * 0.62) % 1) - 0.5) + Math.abs((y - H + 2.9) / 3.4) < 0.42 ? C('#e2c065') : C('#2f6f9a', 0.92 + 0.12 * rnd(u * 2, y, 4));
      return brick(i, j, zz, f, fr);
    });
    arcade(s, o, o, z, w, w, H, wall, { step: 5.4, w: 1.6, spring: 8, top: mat('#7f9a4e', worn(k, 0.3)), dark: mat('#6e5236', worn(4, 0.3)) });
    const e = o + w;
    for (const [i, j, a, b] of [[o, e - 0.7, w, 0.7], [e - 0.7, o, 0.7, w]]) s.box(i, j, z + H, a, b, 2, mat('#d8b27c', brick));
    // planting: hedges along the edge, trailers over it, trees behind
    for (let u = o + 1; u < e; u += 2.1) {
      const r1 = rnd(u * 3, k, 2), r2 = rnd(u * 3, k, 6);
      const put = (i: number, j: number, q: number, seed: number) => {
        s.blob(i, j, z + H + 1.4, 1.2 + q * 0.6, 3 + q * 2, bush[seed % bush.length], seed);
        if (q > 0.35) for (let t = 0; t < 1 + q * 4; t++) s.blob(i + (rnd(seed, t) - 0.5), j + (rnd(t, seed) - 0.5), z + H - 1 - t * 2.4, 0.85 - t * 0.08, 2.2, bush[(seed + 1) % bush.length], seed + t);
        if (q > 0.7) s.blob(i, j, z + H + 3.6, 0.7, 1.6, bloom[seed % 3], seed, 1);
      };
      if (Math.abs(u - o - w * 0.5) > 2.4) put(u, e + 0.1, r1, Math.floor(u * 7) + k);
      put(e + 0.1, u, r2, Math.floor(u * 5) + k + 40);
    }
    if (k < tiers - 1) for (let u = 0; u < 4 - (k >> 1); u++) {
      const q = o + 6 + u * (w / (4 - (k >> 1))), d = e - 5.5;
      if (u % 2) palm(s, q, d, z + H, 15, u + k); else tree(s, q, d, z + H, 2.4, 13, u * 3 + k, GREEN);
      if (u % 2) tree(s, d, q, z + H, 2.4, 13, u * 5 + k, GREEN); else palm(s, d, q, z + H, 15, u + k + 5);
    }
    // the cascade, terrace by terrace
    const m = o + w * 0.5;
    s.box(m - 1.5, e, z, 3, 0.35, H + 0.6, fall);
    s.box(m - 1.7, e - 5, z + H, 3.4, 5.2, 0.7, water('#5aa9cf'));
  }
  const top = 2 + tiers * H;
  const o = 1 + 5 * 3;
  arcade(s, o + 1, o + 1, top, 8, 8, 13, mat('#c98f5a', brick), { step: 4, w: 1.2, spring: 6 });
  s.dome(o + 5, o + 5, top + 13, 3.8, 9, mat('#3f86ad', (_i, _j, z) => (Math.floor(z / 2) % 3 === 0 ? 0.82 : 1)));
  palm(s, o + 3, o + 12, top, 17, 3); tree(s, o + 12, o + 5, top, 2.8, 14, 4); palm(s, o + 12, o + 11, top - H + H, 13, 9);
  return s.done(3, 6);
}
