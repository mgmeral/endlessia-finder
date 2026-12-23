/** Greek and Roman monuments, and the classicist ones that follow them. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import {
  C, FRONT_SUN, GREEN, OLIVE, Scene, blocks, column, cypress, drums, fbm, inArch, mat, rnd, scatter, smooth, strata, tree, vn, worn, type Mat,
} from './ancient-scene';

const S = (v: unknown, d: string) => (typeof v === 'string' ? v : d);

// ---------------------------------------------------------------- temples

interface Peristyle { i: number; j: number; z: number; a: number; b: number; ni: number; nj: number; r: number; h: number; kind: 'doric' | 'ionic' | 'corinthian'; m: Mat; skip?: (i: number, j: number) => number }
/** Ring of columns; `skip` gives 0 = whole, 1 = missing, between = broken at that height. */
function peristyle(s: Scene, o: Peristyle) {
  for (let y = 0; y < o.nj; y++)
    for (let x = 0; x < o.ni; x++) {
      if (x > 0 && x < o.ni - 1 && y > 0 && y < o.nj - 1) continue;
      const i = o.i + (o.a * x) / (o.ni - 1), j = o.j + (o.b * y) / (o.nj - 1);
      const k = o.skip?.(x, y) ?? 0;
      if (k < 1) column(s, i, j, o.z, o.r, o.h, o.m, o.kind, k);
    }
}
/** Architrave, frieze with triglyphs and a projecting cornice. */
function entablature(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, c: string, step: number) {
  const plain = mat(c, worn(4, 0.1));
  const frieze = mat(c, (x, y, zz, f) => {
    if (f === 0) return 1;
    const u = ((f === 2 ? y - j : x - i) / step) * 2, t = u - Math.floor(u);
    return t < 0.36 ? (((t / 0.12) % 1) < 0.35 ? 0.72 : 1.05) : 0.86 + 0.08 * rnd(u, zz, 3);
  });
  s.box(i, j, z, a, b, h * 0.36, plain);
  s.box(i + 0.15, j + 0.15, z + h * 0.36, a - 0.3, b - 0.3, h * 0.4, frieze);
  s.box(i - 0.8, j - 0.8, z + h * 0.76, a + 1.6, b + 1.6, h * 0.24, plain);
}

function parthenon(c: string): LandmarkSprite {
  const s = new Scene(68, 44);
  const marble = mat(c, drums(1, 5));
  const wall = mat(c, blocks(3, 2.4, 5, 0.84, 0.14));
  // the sacred rock: a limestone table with retaining walls and scrub
  const top = 24;
  const rock = mat('#b3a68e', strata(['#b8ab93', '#a99b82', '#c2b69f', '#9d9079'], 3, 6));
  const ground = mat('#c4b89f', (i, j, z, f) => (f !== 0 && z < top - 2 ? strata(['#b8ab93', '#a99b82', '#c2b69f', '#9d9079'], 3, 6)(i, j, z, f, 0) : fbm(i * 0.2, j * 0.2, 4) > 0.6 ? C('#93945f', 0.9 + 0.2 * rnd(i * 2, j * 2)) : 0.92 + 0.14 * vn(i, j, 2)));
  s.field(-4, -4, 76, 52, 1, (i, j) => {
    const e = Math.min(i + 3, 71 - i, j + 3, 47 - j) + 2.6 * vn(i * 0.25, j * 0.25, 8) - 1.4;
    return top * smooth(0, 3.4, e) + 9 * smooth(-3, 1, e) - 6 + (e > 3 ? 0.5 * vn(i * 0.6, j * 0.6, 1) : 0) + 2.6;
  }, ground, rock);
  const z = top - 1;
  for (let k = 0; k < 3; k++) s.box(5 + k * 0.9, 6 + k * 0.9, z + k * 2, 58 - k * 1.8, 31 - k * 1.8, 2, wall, mat(c, blocks(2, 3, 2, 0.88, 0.1)));
  const f = z + 6;
  // the cella walls survive in part, roofless
  const cella = (i: number, j: number, a: number, b: number, h: number, seed: number) => {
    s.cut = (x, y, zz) => zz > f + h * (0.55 + 0.6 * vn((x + y) * 0.22, seed, seed)) - (Math.floor((x + y) / 1.4) % 2) * 1.5;
    s.box(i, j, f, a, b, h, wall);
    s.cut = null;
  };
  cella(17, 13, 34, 1.4, 21, 2);
  cella(17, 13, 1.4, 17, 25, 3);
  cella(17, 28.6, 34, 1.4, 16, 5);
  cella(51, 13, 1.4, 5, 24, 6);
  cella(51, 25, 1.4, 5, 24, 7);
  for (let k = 0; k < 6; k++) { column(s, 13, 11 + k * 4, f, 0.9, 22, marble); column(s, 56, 11 + k * 4, f, 0.9, 22, marble); }
  const H = 25;
  // the south flank lost its middle columns' beams in 1687
  peristyle(s, { i: 8.5, j: 9.5, z: f, a: 51, b: 24, ni: 17, nj: 8, r: 1.12, h: H, kind: 'doric', m: marble, skip: (x, y) => (y === 7 && x > 5 && x < 9 ? [0.75, 0.4, 0.6][x - 6] : 0) });
  const e = f + H;
  // only the outer beams still span the columns
  entablature(s, 7, 8, e, 54, 2.8, 6.5, c, 3.2);
  entablature(s, 7, 8, e, 2.8, 27, 6.5, c, 3.2);
  s.cut = (i, j, zz) => i > 26 + 1.5 * rnd(zz / 2, 1) && i < 36.5 - 1.2 * rnd(zz / 2, 2);
  entablature(s, 7, 32.2, e, 54, 2.8, 6.5, c, 3.2);
  s.cut = null;
  entablature(s, 58.2, 8, e, 2.8, 27, 6.5, c, 3.2);
  // east pediment: only the corners are left
  const ped = mat(c, worn(8, 0.16));
  s.cut = (_i, j, zz) => { const d = Math.abs(j - 21.5); return zz > e + 6.5 + 9.5 * (1 - d / 14) || (d < 5 + 2 * rnd(zz / 1.6, 1, 4) && zz > e + 9 + 2 * rnd(j, 2)); };
  s.box(58.6, 7.4, e + 6.5, 2, 28.2, 10, ped);
  s.cut = (_i, j, zz) => { const d = Math.abs(j - 21.5); return zz > e + 6.5 + 9.5 * (1 - d / 14); };
  s.box(7, 7.4, e + 6.5, 1.6, 28.2, 10, ped);
  s.cut = null;
  scatter(s, 26, 2, 36.5, 62, 6, z, wall, 4, 1.1);
  scatter(s, 10, 62.5, 6, 4, 30, z, wall, 9, 1.1);
  column(s, 64.5, 39, z, 0.9, 20, marble, 'doric', 0.3);
  for (const [i, j, h] of [[-1, 41, 13], [20, 44, 11], [66, 2, 13], [43, 44.5, 10]]) cypress(s, i, j, i === 66 ? z - 2 : 4, 1.8, h + 6, i + 9);
  tree(s, 56, 44, 6, 3, 13, 3, OLIVE);
  tree(s, 9, 43.5, 7, 2.8, 12, 5, OLIVE);
  return s.done();
}
function artemision(c: string): LandmarkSprite {
  const s = new Scene(68, 44);
  const marble = mat(c, drums(2, 6));
  const step = mat(c, blocks(2, 4, 3, 0.86, 0.1));
  for (let k = 0; k < 7; k++) s.box(k * 0.8, k * 0.8, k * 1.6, 68 - k * 1.6, 44 - k * 1.6, 1.6, step);
  const z = 11.2, H = 32;
  s.box(17, 14, z, 32, 16, H, mat(c, blocks(3.4, 3, 5, 0.85, 0.12)));
  s.box(49, 19.5, z, 0.3, 5, 22, mat('#5a4030'));
  // two rings of slender Ionic columns; the front drums carry painted reliefs
  peristyle(s, { i: 11.5, j: 11.2, z, a: 46, b: 21.6, ni: 14, nj: 6, r: 0.95, h: H, kind: 'ionic', m: marble });
  peristyle(s, { i: 7.5, j: 7.5, z, a: 53, b: 29, ni: 16, nj: 8, r: 0.95, h: H, kind: 'ionic', m: marble });
  for (let k = 0; k < 8; k++) s.cyl(60.5, 7.5 + (k * 29) / 7, z + 1.6, 1.22, 5.5, mat('#d9b98a', (i, j, zz) => 0.8 + 0.35 * rnd((i - j) * 3, zz, k)), 1.2, 10);
  const e = z + H;
  entablature(s, 6, 6, e, 56, 32, 7.5, c, 3.5);
  const roof = mat('#c98a5e', (i, j, _z, f) => (f === 2 ? 1 : ((j < 22 ? j : 44 - j) * 1.1) % 1 < 0.26 ? 0.8 : ((i * 1.1) % 1 < 0.26 ? 0.86 : 0.92 + 0.14 * rnd(i * 1.1, j * 1.1, 4))));
  const py = e + 7.5;
  s.roof(5, 4.8, py, 58, 34.4, 14, 'i', roof, mat(c, (_i, j, zz) => {
    // three pediment windows between reliefs, a painted ground behind
    const d = Math.abs(j - 22), t = (zz - py) / 14;
    if (t > 1 - d / 17.2 - 0.12) return 1.06;
    if (t < 0.1) return 1;
    if ((d < 1.4 && t < 0.62) || (Math.abs(d - 6) < 1 && t < 0.42)) return C('#4a3a34');
    return rnd(j * 1.5, zz / 2, 6) > 0.55 ? 1.02 : C('#8a5a4a');
  }));
  for (const [j, z2] of [[5.4, 0], [38.6, 0], [22, 14]]) s.lathe(62.4, j, py + z2, [[0.7, 0], [0.4, 1.2], [0.9, 2.4], [0, 5]], mat('#dcae52'), { seg: 8 });
  // the altar street in front
  for (const [i, j] of [[2, 41.5], [66, 3]]) cypress(s, i, j, 0, 2, 24, i);
  return s.done();
}
function lincoln(c: string): LandmarkSprite {
  const s = new Scene(68, 44, FRONT_SUN);
  const marble = mat(c, drums(3, 6));
  const wall = mat(c, blocks(4, 3.6, 5, 0.88, 0.07));
  // granite terrace, then the marble steps on the long front
  s.box(0, 0, 0, 68, 37, 9, mat('#cfc7b6', blocks(3, 4, 1, 0.82, 0.1)), mat('#b9cf9a', worn(2, 0.1)));
  s.box(4, 3, 9, 60, 31, 5, wall);
  for (let k = 0; k < 9; k++) s.box(20, 34, 0, 28, 10 - k * 1.1, 1.55 * (k + 1), wall);
  for (const i of [17.6, 48]) { s.box(i, 33, 0, 2.4, 9, 11, wall); s.lathe(i + 1.2, 40.6, 11, [[0.5, 0], [0.7, 2], [1.5, 3], [1.5, 4], [0, 4.2]], wall, { seg: 10 }); }
  const z = 14, H = 30;
  // the hall, open to the front, with the seated Lincoln in the shade
  s.cut = (i, j, zz) => j > 26 && Math.abs(i - 34) < 6.6 && zz < z + 26;
  s.box(12, 9, z, 44, 18.5, H, wall);
  s.cut = null;
  s.box(12.5, 11, z, 43, 1, H - 1, mat('#b9ae9a', worn(3, 0.1)));
  const w = mat('#f6f2ea', worn(1, 0.06));
  s.box(31.4, 15, z, 5.4, 5, 5, w);
  s.box(31.8, 15.2, z + 5, 4.6, 1.4, 11, w);
  s.box(32.6, 16, z + 5, 3, 3.6, 3.4, w);
  s.box(32.8, 16.2, z + 8, 2.6, 1.8, 6, w, w, 0.3);
  s.blob(34.1, 17.4, z + 16, 0.85, 2.3, w, 1, 0.2);
  s.box(32.4, 19, z, 1.1, 1, 6, w); s.box(34.8, 19, z, 1.1, 1, 6, w);
  peristyle(s, { i: 8, j: 6.5, z, a: 52, b: 24, ni: 12, nj: 8, r: 1.35, h: H, kind: 'doric', m: marble });
  const e = z + H;
  entablature(s, 6.4, 5, e, 55.2, 27, 8, c, 4.7);
  // set-back attic with festoons, no pediment
  s.box(11, 9, e + 8, 46, 19, 12, mat(c, (i, j, zz, f) => {
    if (f === 0) return 0.98;
    const u = ((f === 2 ? j - 9 : i - 11) / 3.83) % 1, t = zz - e - 8;
    return t > 10.6 || t < 0.8 ? 1.05 : Math.abs(t - 7 + 2.4 * (1 - ((u - 0.5) * 2) ** 2)) < 0.7 ? 0.76 : u < 0.08 ? 0.88 : 1;
  }));
  s.box(10.4, 8.4, e + 20, 47.2, 20.2, 1.6, wall);
  for (const [i, j, r] of [[3, 38, 3], [10, 41, 2.6], [58, 41, 2.8], [65, 39, 3]]) tree(s, i, j, 0, r, 13, i, GREEN);
  return s.done();
}
export function greekTemple(p: Params): LandmarkSprite {
  const c = S(p.c, '#efe6d2');
  return p.k === 'acropolis' ? parthenon(c) : p.k === 'lincoln' ? lincoln(c) : artemision(c);
}

// ---------------------------------------------------------------- amphitheatres

interface Arena {
  c: string; ri: number; rj: number;
  /** Bays round the outside, storeys of arches, px per storey, plain attic on top. */
  bays: number; st: number; sh: number; attic: number;
  /** Storeys standing at azimuth (radians, 0 = right corner of the view, PI/2 = left). */
  left: (az: number) => number;
  /** Radius of the inner ring as a fraction: shows where the outer ring has gone. */
  floor: 'hypogeum' | 'sand' | 'grass' | 'stage';
  seats: string; ruin: number; towers?: boolean; rectTop?: boolean;
}
function amphitheatre(o: Arena): LandmarkSprite {
  const s = new Scene(72, 72);
  const ci = 36, cj = 36, sj = o.rj / o.ri;
  const az = (i: number, j: number) => Math.atan2((j - cj) / sj, i - ci);
  const stone = blocks(2.4, 1.7, 3, 0.82, 0.2);
  const bay = (i: number, j: number) => { const u = ((az(i, j) / (2 * Math.PI)) * o.bays + o.bays) % 1; return u - 0.5; };
  const wide = (2 * Math.PI * (o.ri + o.rj)) / 2 / o.bays;
  const total = o.st * o.sh + o.attic;
  const ragged = (i: number, j: number) => {
    const a = az(i, j);
    return Math.min(total + 0.3, o.left(a) * o.sh + (o.left(a) > o.st ? o.attic : 0) + 0.3) - (o.ruin ? 2.4 * rnd(a * 24, 1, 4) * o.ruin : 0);
  };
  const hole = (i: number, j: number, z: number) => {
    const k = Math.floor(z / o.sh), t = z - k * o.sh, u = bay(i, j) * wide;
    if (k >= o.st) return (Math.floor(((az(i, j) / (2 * Math.PI)) * o.bays + o.bays)) & 1) === 0 && Math.abs(u) < 0.42 && t > o.attic * 0.35 && t < o.attic * 0.62;
    if (o.rectTop && k === o.st - 1) return Math.abs(u) < wide * 0.27 && t > 2.5 && t < o.sh * 0.72;
    return inArch(u, t, 0, wide * 0.31, 0.8, o.sh * 0.5);
  };
  const face = mat(o.c, (i, j, z, f) => {
    const k = Math.min(o.st, Math.floor(z / o.sh)), t = z - k * o.sh, u = bay(i, j) * wide;
    // engaged half columns between the bays, moulded arch heads
    if (Math.abs(u) > wide / 2 - 0.3) return Math.abs(u) > wide / 2 - 0.12 ? 1.12 : 0.86;
    if (k < o.st && inArch(u, t, 0, wide * 0.31 + 0.3, 0.8, o.sh * 0.5)) return 0.9;
    return stone(az(i, j) * o.ri, az(i, j) * o.ri, z, f === 0 ? 0 : 1, 0) * (0.86 + 0.2 * vn(az(i, j) * 9, z * 0.06, 6));
  });
  const inner = mat(o.c, (i, j, z) => 0.52 + 0.1 * vn(az(i, j) * 30, z * 0.3, 2));
  const gone = (i: number, j: number, z: number) => z > ragged(i, j);
  const seg = 96;
  // outer ring: pierced front, dark corridor wall behind it, broken top
  s.cut = (i, j, z) => gone(i, j, z) || hole(i, j, z);
  s.lathe(ci, cj, 0, [[o.ri, 0], [o.ri - 0.4, total]], face, { seg, sj });
  s.lathe(ci, cj, 0, [[o.ri - 2.2, 0], [o.ri - 2.2, total]], mat(o.c, (i, j, z) => 0.86 * stone(az(i, j) * o.ri, 0, z, 1, 0)), { seg, sj, open: true });
  s.cut = gone;
  for (let k = 0; k < o.st + (o.attic ? 1 : 0); k++) {
    const z = k < o.st ? (k + 1) * o.sh : total;
    s.lathe(ci, cj, z - 1.8, [[o.ri - 0.2, 0], [o.ri + 0.55, 1], [o.ri + 0.55, 1.8], [o.ri - 2.4, 1.9]], mat(o.c, worn(2, 0.2)), { seg, sj });
  }
  // broken top of the wall, seen as rough rubble
  s.cut = null;
  for (let k = 0; k < seg * 2; k++) {
    const a = (k / (seg * 2)) * 2 * Math.PI, i = ci + Math.cos(a) * (o.ri - 1.2), j = cj + Math.sin(a) * (o.rj - 1.2), t = ragged(i, j);
    if (t < total - 3 && t > 2) s.box(i - 1, j - 1, t - 3, 2, 2, 3, mat(o.c, worn(7, 0.4)));
  }
  // the second ring carries the seating
  const r1 = o.ri - 4.6, lip = o.sh * Math.min(2, o.st) + (o.ruin ? 2 : 4);
  const lipAt = (i: number, j: number) => lip + (o.left(az(i, j)) > 2.2 ? o.sh * 0.55 : 0) - o.ruin * 5 * vn(az(i, j) * 5, 2, 9);
  s.cut = (i, j, z) => z > lipAt(i, j) || inArch(bay(i, j) * wide, z % o.sh, 0, wide * 0.29, 0.8, o.sh * 0.5);
  s.lathe(ci, cj, 0, [[r1 + 0.8, 0], [r1 + 0.6, lip + o.sh]], face, { seg, sj });
  s.cut = null;
  s.lathe(ci, cj, 0, [[r1 - 1.4, 0], [r1 - 1.4, lip - 6]], inner, { seg, sj });
  const ar = o.ri * 0.46, wall = 5;
  const seat = mat(o.seats, (i, j, z, f) => {
    const a = az(i, j), r = Math.hypot(i - ci, (j - cj) / sj);
    if (!o.ruin) {
      // whole rows of benches with stairs between the wedges
      if (Math.abs(((a / (2 * Math.PI)) * 24 + 24) % 1 - 0.5) < 0.035) return 0.86;
      return Math.floor(r * 1.25) % 2 ? 1.06 : 0.8;
    }
    // the marble is gone: radial brick vaults and rubble, a few restored seats
    if (a > 0.2 && a < 0.75 && r < o.ri * 0.7) return C('#e9e2d2', Math.floor(r * 1.25) % 2 ? 1 : 0.8);
    const u = ((a / (2 * Math.PI)) * o.bays + o.bays) % 1;
    const n = vn(a * 14, r * 0.5, 5);
    if (o.floor !== 'grass' && Math.abs(r - o.ri * 0.68) < 0.7) return 0.62;
    if (o.floor === 'grass') return n > 0.62 ? C('#cfc8b2', 0.8 + 0.3 * rnd(a * 60, r * 1.5, 3)) : 0.84 + 0.24 * n + 0.08 * rnd(a * 90, r * 2, 3);
    return (u < 0.24 ? 1.1 : 0.72 + 0.2 * n) * (0.88 + 0.2 * rnd(a * 90, r * 2 + z, 3)) * (f === 0 ? 1 : 0.95);
  });
  const rough = (a: number, r: number) => (o.ruin ? 3.4 * (vn(a * 11, r * 0.45, 5) - 0.4) + (((a / 6.2832) * o.bays + o.bays) % 1 < 0.24 && r > ar + 3 ? 1.8 : 0) : 0);
  const rows = 14, g: [number, number, number][][] = [];
  for (let y = 0; y <= rows; y++) {
    const t = y / rows, r = ar + (r1 - 0.2 - ar) * t;
    g.push(Array.from({ length: seg * 2 + 1 }, (_, k) => {
      const a = (k / (seg * 2)) * 2 * Math.PI, i = ci + Math.cos(a) * r, j = cj + Math.sin(a) * r * sj;
      return [i, j, Math.max(1, wall + (lipAt(i, j) - 1 - wall) * t ** 1.08 + rough(a, r))];
    }));
  }
  s.sheet(g, seat, true, true, true);
  s.lathe(ci, cj, 0, [[ar, 0], [ar, wall + 1]], mat(o.c, (i, j, z) => (z > wall - 1 ? 1.05 : 0.7 + 0.1 * rnd(az(i, j) * 30, 1))), { seg: 60, sj, open: true });
  const inside = (i: number, j: number) => Math.hypot(i - ci, (j - cj) / sj) < ar;
  s.cut = (i, j) => !inside(i, j);
  const sand = mat('#d8c096', worn(4, 0.16));
  if (o.floor === 'hypogeum') {
    s.box(ci - ar, cj - ar, 0, 2 * ar, 2 * ar, 0.6, mat('#7a6248', worn(3, 0.3)));
    // the cells under the lost floor, a wooden platform at one end
    for (let k = -4; k <= 4; k++) s.box(ci - ar, cj + k * 2 * sj - 0.35, 0.6, 2 * ar * 0.74, 0.7, 4.2, mat('#a88660', blocks(1.6, 1.2, k + 9, 0.8, 0.3)));
    for (let k = 0; k < 7; k++) s.box(ci - ar + 3 + k * 3.4, cj - ar, 0.6, 0.6, 2 * ar, 2.8, mat('#96765a', worn(k, 0.3)));
    s.box(ci + ar * 0.5, cj - ar, 0.6, ar, 2 * ar, 4.6, mat('#caa877', (i) => ((i * 1.6) % 1 < 0.2 ? 0.8 : 1)));
  } else s.box(ci - ar, cj - ar, 0, 2 * ar, 2 * ar, 1, o.floor === 'grass' ? mat('#87a35a', worn(4, 0.3)) : sand);
  s.cut = null;
  if (o.floor === 'stage') {
    // the opera stage and stalls of the summer season
    s.box(ci - ar * 0.86, cj - 7, 1, 6.5, 14, 3, mat('#4d4a52'));
    s.box(ci - ar * 0.86, cj - 6, 4, 0.8, 12, 13, mat('#c9a24a', (_i, j, z) => ((j * 0.7) % 1 < 0.25 || z > 15 ? 1.1 : 0.7)));
    s.cut = (i, j) => Math.hypot(i - ci, (j - cj) / sj) > ar - 1.5 || i < ci - ar * 0.4;
    s.box(ci - ar, cj - ar, 1, 2 * ar, 2 * ar, 0.8, mat('#a63a34', (i, j) => ((i * 1.1) % 1 < 0.4 ? 0.62 : Math.abs(j - cj) < 0.6 ? 0.5 : (j * 1.4) % 1 < 0.25 ? 0.8 : 1)));
    s.cut = null;
  }
  if (o.towers) for (const a of [0.25, 1.35, 3.4, 4.5]) {
    const i = ci + Math.cos(a) * (o.ri + 0.6), j = cj + Math.sin(a) * (o.rj + 0.6);
    s.box(i - 2.4, j - 2.4, 0, 4.8, 4.8, total + 1, mat(o.c, (x, y, z, f) => (f && Math.abs((f === 2 ? y - j : x - i)) < 0.7 && z % o.sh > 3 && z % o.sh < 10 ? C('#5a5046') : stone(x, y, z, f, 0))));
  }
  return s.done();
}
export function colosseum(p: Params): LandmarkSprite {
  const wrap = (a: number) => (a + 2 * Math.PI) % (2 * Math.PI);
  switch (p.k) {
    case 'veronaArena':
      // two storeys all round, and the four bays of the "ala" left of a third ring
      return amphitheatre({ c: '#d9b39a', ri: 35, rj: 29, bays: 72, st: 3, sh: 13, attic: 2.5, left: (a) => (wrap(a) > 1.95 && wrap(a) < 2.42 ? 3.5 : 2.05), floor: 'stage', seats: '#dccab6', ruin: 0 });
    case 'elJem':
      return amphitheatre({ c: '#d6a765', ri: 35.5, rj: 30, bays: 64, st: 3, sh: 15, attic: 5, left: (a) => (wrap(a) > 0.1 && wrap(a) < 1 ? 1.25 + 0.9 * vn(a * 6, 1, 3) : wrap(a) > 5.6 || wrap(a) < 0.1 ? 2.6 : 3.4), floor: 'sand', seats: '#cfa56c', ruin: 0.8 });
    case 'pulaArena':
      return amphitheatre({ c: '#e3dac6', ri: 35, rj: 28, bays: 72, st: 3, sh: 14, attic: 2, left: () => 3.5, floor: 'grass', seats: '#9aa56a', ruin: 0.35, towers: true, rectTop: true });
    default:
      // the full four storeys stand on the left and behind, the inner ring is bare on the right
      return amphitheatre({ c: '#d2b48c', ri: 36, rj: 30.5, bays: 80, st: 3, sh: 13.5, attic: 13, left: (a) => { const w = wrap(a); return w > 1.0 && w < 4.5 ? 4 : w > 0.86 && w <= 1.0 ? 2 + (w - 0.86) * 14 : 1.95; }, floor: 'hypogeum', seats: '#c4a27c', ruin: 1 });
  }
}
