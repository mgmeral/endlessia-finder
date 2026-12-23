/** Monuments that are above all a front: the Khazneh, library and church façades, theatres, Anıtkabir. */
import { flag, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  C, FRONT_SUN, GREEN, OLIVE, Scene, ZS, blocks, clamp, column, cypress, drums, fbm, inArch, mat, rnd, scatter, smooth, strata, tree, turf, vn, worn, type V3,
} from './ancient-scene';

const S = (v: unknown, d: string) => (typeof v === 'string' ? v : d);

// ---------------------------------------------------------------- Petra

export function petra(): LandmarkSprite {
  const s = new Scene(100, 28, FRONT_SUN);
  const rose = ['#c98465', '#c07a5e', '#d49a79', '#b5694f', '#cd8c6d', '#dba685'];
  const bed = strata(rose, 5, 7, 0.78);
  const rock = mat('#c98263', bed);
  const cu = 47, w = 20, top = 164; // the carved front: centre, half width, height
  const back = 12.5;
  // cliff: a sheet over (i, z) pushed in and out by buttresses, clefts and ledges
  const edge = (i: number) => 196 + 22 * vn(i * 0.07, 3, 5) + 12 * vn(i * 0.23, 1, 8) - 60 * smooth(76, 104, i) - 34 * smooth(10, -6, i);
  const dep = (i: number, z: number) => {
    const t = z / edge(i);
    const d = 21 - 7 * t + 7 * (vn(i * 0.11, z * 0.012, 2) - 0.5) + 3 * (vn(i * 0.36, z * 0.04, 4) - 0.5) + 1.4 * (vn(i * 0.9, z * 0.16, 6) - 0.5);
    // the smoothed recess, with sharp sides and an overhang above
    const n = Math.min(i > cu ? smooth(w + 10, w + 1, i - cu) : smooth(w + 2.6, w + 0.6, cu - i), smooth(top + 12, top + 4, z));
    return (d - 6 * smooth(0.93, 1, t)) * (1 - n) + back * n;
  };
  const g: V3[][] = [];
  for (let y = 46; y >= 0; y--) {
    const row: V3[] = [];
    for (let x = 0; x <= 86; x++) { const i = -2 + x * 1.19, z = (y / 46) * edge(i); row.push([i, dep(i, z), z]); }
    g.push(row);
  }
  s.sheet(g, rock);
  // the top of the massif and its right flank
  s.field(-2, -8, 102.3, 22, 1.4, (i, j) => edge(i) - 2 + 5 * (vn(i * 0.2, j * 0.2, 7) - 0.5) - 1.5 * Math.max(0, j - 9), rock, null);
  const side: V3[][] = [];
  for (let y = 40; y >= 0; y--) {
    const row: V3[] = [];
    for (let x = 0; x <= 24; x++) { const z = (y / 40) * edge(100), j = dep(100, z) - (x / 24) * (dep(100, z) + 8); row.push([100.3 + 3.4 * (vn(j * 0.3, z * 0.03, 3) - 0.35) * Math.min(1, x / 3), j, z]); }
    side.push(row);
  }
  s.sheet(side, rock);
  // boulders and sand drifted against the foot
  s.field(-4, 13, 108, 18, 1, (i, j) => 7 * (1 - (j - 14) / 11) * vn(i * 0.2, 2, 9) * smooth(w - 3, w + 6, Math.abs(i - cu)) + 1.6 * vn(i * 0.4, j * 0.4, 3) - 1.4, mat('#d6b083', worn(4, 0.18)), null);

  // ---- the Khazneh, all of it cut from the living rock
  const carved = mat('#e2a988', (i, j, z, f, fr) => (f === 0 ? 1.02 : 1) * (0.9 + 0.12 * vn(i * 0.5, z * 0.07, 3)) * (bed(i, j, z * 1, f, fr) % 7 ? 1 : 0.94) * (vn(i * 1.3, z * 0.05, 12) > 0.8 ? 0.86 : 1));
  const deep = mat('#8f5140', worn(3, 0.3)), dark = mat('#4b2a22', worn(5, 0.3));
  const b = (i: number, z: number, a: number, h: number, d: number, m = carved, from = back) => s.box(i, from - 0.2, z, a, d + 0.2, h, m);
  const H1 = 62, z0 = 5;
  b(cu - w, 0, 2 * w, z0, 7);
  for (let k = 0; k < 3; k++) b(cu - 5, 0, 10, z0 - 1.6 * k, 8 + k * 1.1);
  // portico: back wall with side bays, the great doorway in the shade
  b(cu - 7.2, z0, 14.4, H1, 0.4, deep);
  b(cu - 2.8, z0, 5.6, 40, 0.8, dark); b(cu - 3.8, z0 + 40, 7.6, 2.6, 1.3); b(cu - 3.6, z0, 0.9, 40, 1.2); b(cu + 2.7, z0, 0.9, 40, 1.2);
  for (const q of [-1, 1]) {
    b(cu + (q < 0 ? -w : 7.2), z0, w - 7.2, H1, 1.6);
    // rider reliefs between the outer columns
    const r = cu + q * 13.2;
    b(r - 2.2, z0 + 8, 4.4, 3, 2.6); s.lathe(r, back + 1.8, z0 + 11, [[1, 0], [1.3, 8], [1, 16], [0.6, 20], [0, 23]], carved, { seg: 10 });
  }
  for (const u of [-18.2, -10, -4.9, 4.9, 10, 18.2]) column(s, cu + u, back + 4.4, z0, 1.35, H1, carved, 'corinthian');
  const z1 = z0 + H1;
  b(cu - w - 0.6, z1, 2 * w + 1.2, 5, 6.2);
  b(cu - w - 0.4, z1 + 5, 2 * w + 0.8, 4.4, 5.8, mat('#e2a988', (i, _j, z, f) => (f && Math.abs(((i * 0.5) % 1) - 0.5) + Math.abs((z - z1 - 7.2) / 6) < 0.42 ? 0.76 : 1)));
  b(cu - w - 1.2, z1 + 9.4, 2 * w + 2.4, 2, 7.2);
  // low pediment over the porch
  s.roof(cu - 12, back, z1 + 11.4, 24, 6.4, 9, 'j', carved);
  b(cu - w, z1 + 11, 2 * w, 9, 3.4);
  // upper storey: broken pediment either side of the round tholos
  const z2 = z1 + 20, H2 = 38;
  b(cu - w + 0.6, z2, 2 * w - 1.2, H2, 0.5, deep);
  for (const q of [-1, 1]) {
    const x = cu + q * 13.2;
    b(x - 6, z2, 12, 3, 5);
    b(x - 4.4, z2 + 3, 8.8, H2 - 3, 2.4);
    b(x - 1.6, z2 + 7, 3.2, 18, 2.9, deep); s.lathe(x, back + 3.2, z2 + 7, [[0.8, 0], [1, 7], [0.7, 14], [0, 18]], carved, { seg: 9 });
    for (const u of [-4.7, 4.7]) column(s, x + u, back + 3.5, z2 + 3, 1.1, H2 - 3, carved, 'corinthian');
    b(x - 6.2, z2 + H2, 12.4, 5.4, 5);
    b(x - 6.8, z2 + H2 + 5.4, 13.6, 1.8, 5.8);
    // half gables, their inner ends cut away
    const y = z2 + H2 + 7.2, out = x + q * 6.6, inn = x - q * 6.6;
    s.face([[out, back + 5.4, y], [inn, back + 5.4, y], [inn, back + 5.4, y + 10]], carved);
    s.face([[out, back + 5.4, y], [inn, back + 5.4, y + 10], [inn, back, y + 10], [out, back, y]], carved);
    s.box(inn - (q > 0 ? 0 : 0.05), back, y, 0.05, 5.4, 10, carved);
    b(x - 1.4 + q * 5, y, 2.8, 5 + 0, 3.4);
  }
  s.lathe(cu, back + 1.6, z2, [[5, 0], [5, 3], [3.4, 3.1], [3.4, H2], [5, H2 + 0.5], [5.1, H2 + 5], [5.8, H2 + 6], [5.8, H2 + 7.6], [3.4, H2 + 12], [1.6, H2 + 21], [1.3, H2 + 22]], carved, { seg: 24 });
  for (const a of [0.35, 1.05, 1.75, 2.6]) column(s, cu + 4.3 * Math.cos(a), back + 1.6 + 4.3 * Math.sin(a), z2 + 3, 0.95, H2 - 3, carved, 'corinthian');
  s.lathe(cu + 0.4, back + 5.2, z2 + 6, [[0.8, 0], [1.1, 9], [0.8, 16], [0.5, 19], [0, 22]], carved, { seg: 9 });
  // capital and the urn that was shot at for its gold
  s.lathe(cu, back + 1.6, z2 + H2 + 22, [[1.4, 0], [2.6, 4], [2.6, 5], [1, 5.2], [2.4, 9], [2.6, 12], [1.6, 15], [0.8, 16], [1, 18], [0, 21]], carved, { seg: 16 });
  // footholds up both edges
  for (let k = 0; k < 16; k++) b(cu - w - 0.4, 14 + k * 8, 0.8, 1.6, 0.8, dark, back + 1.4);
  for (const [i, j, r] of [[6, 24, 2], [84, 24, 2.4], [92, 22, 1.8], [16, 25, 1.4]]) s.blob(i, j, 2, r, 5, mat('#c07f62', (x, y, z) => 0.85 + 0.25 * vn(x, y + z * 0.4, 4)), i, 0.25);
  scatter(s, 26, 0, 21, 100, 6, 0, mat('#c98a68'), 6, 0.9);
  tree(s, 74, 25, 0, 2, 9, 3, OLIVE);
  return s.done();
}

// ---------------------------------------------------------------- Ephesus and Macau

function celsus(c: string): LandmarkSprite {
  const s = new Scene(80, 40, FRONT_SUN);
  const marble = mat(c, drums(2, 9)), wall = mat(c, blocks(4, 3.2, 4, 0.84, 0.14)), trim = mat(c, worn(5, 0.12));
  const brick = mat('#b98d6c', blocks(1.6, 1.5, 7, 0.8, 0.26));
  const dark = mat('#4a3c30', worn(4, 0.3));
  s.box(0, 0, 0, 80, 40, 2, mat('#cfc4ae', blocks(3, 5, 2, 0.84, 0.18)));
  const i0 = 13, W = 46, y = 12, z0 = 13; // façade: left end, length, wall plane, floor
  // hall behind, in brick and rubble
  s.cut = (i, j, z) => z > 62 + 12 * vn(i * 0.2, j * 0.2, 4);
  s.box(i0 + 2, 1, 2, W - 4, y - 2, 74, brick);
  s.cut = null;
  for (let k = 0; k < 9; k++) s.box(i0 - 1, y, 2, W + 2, 13.4 - k * 0.9, (k + 1) * 1.23, wall);
  for (const i of [i0 - 3, i0 + W + 0.4]) { s.box(i, y, 2, 2.6, 13, 14, wall); s.lathe(i + 1.3, y + 10.6, 16, [[0.8, 0], [0.7, 6], [0.9, 9], [0.4, 11], [0.5, 13], [0, 14]], trim, { seg: 10 }); }
  // wall with three doors, four statue niches, windows above
  const bay = W / 8, H1 = 34, H2 = 28, z1 = z0 + H1 + 6, z2 = z1 + 3;
  const doors = [2, 4, 6].map((k) => i0 + k * bay), nich = [1, 3, 5, 7].map((k) => i0 + k * bay);
  s.cut = (i, j, z) => j > y - 0.9 && (doors.some((d, k) => Math.abs(i - d) < (k === 1 ? 2.1 : 1.7) && ((z > z0 && z < z0 + (k === 1 ? 25 : 21)) || (z > z2 + 5 && z < z2 + 20) || (z > z0 + 27 && z < z0 + 32 && k !== 1))) || nich.some((d) => inArch(i, z, d, 1.3, z0 + 5, z0 + 17)));
  s.box(i0, y - 2, 2, W, 2, z2 + H2 - 2, wall);
  s.cut = null;
  s.box(i0 + 1, y - 2, 2, W - 2, 0.9, z2 + H2 - 4, dark);
  for (const [k, d] of doors.entries()) { const w = k === 1 ? 2.7 : 2.3, h = k === 1 ? 26 : 22; s.box(d - w, y, z0 + h, 2 * w, 1.2, 2.4, trim); for (const q of [-w, w - 0.6]) s.box(d + q, y, z0, 0.6, 0.7, h, trim); }
  for (const d of nich) { s.box(d - 1.1, y - 0.7, z0, 2.2, 1.6, 6, trim); s.lathe(d, y + 0.1, z0 + 6, [[0.9, 0], [0.75, 5], [1, 10], [0.5, 12], [0.6, 14], [0, 15.5]], mat('#efe6d6', worn(6, 0.2)), { seg: 10 }); }
  // lower order: columns in pairs carry four projecting canopies
  const yc = y + 3.4;
  for (const d of nich) {
    for (const q of [-2.05, 2.05]) { s.box(d + q - 1.2, yc - 1.2, z0, 2.4, 2.4, 3.4, trim); column(s, d + q, yc, z0 + 3.4, 0.92, H1 - 3.4, marble, 'corinthian'); }
    s.box(d - 3.3, y, z0 + H1, 6.6, 4.6, 3.4, mat(c, (i, _j, z, f) => (f && z < z0 + H1 + 2 && (i * 2) % 1 < 0.3 ? 0.84 : 1)));
    s.box(d - 3.7, y, z0 + H1 + 3.4, 7.4, 5.2, 2.6, trim);
  }
  s.box(i0 - 0.6, y - 2, z0 + H1 + 2.6, W + 1.2, 3.4, 3.4, trim);
  // upper order steps sideways: canopies over the doors, single columns at the ends
  for (const d of doors) {
    for (const q of [-2.9, 2.9]) { s.box(d + q - 1, yc - 1, z1, 2, 2, 3, trim); column(s, d + q, yc, z2, 0.8, H2 - 3, marble, 'corinthian'); }
    s.box(d - 4, y, z2 + H2 - 3, 8, 4.4, 3, trim); s.box(d - 4.4, y, z2 + H2, 8.8, 5, 1.6, trim);
    const t = z2 + H2 + 1.6;
    if (d === doors[1]) s.roof(d - 4.4, y, t, 8.8, 4.8, 6.4, 'j', trim, mat(c, (i, _j, z) => (Math.abs(i - d) < 1.4 && z > t + 1.2 && z < t + 3.4 ? 0.78 : 1)));
    else s.lathe(d, y, t, [[4.4, 0], [4.4, 0.01]], trim, { seg: 6 }), arch(d, t);
  }
  function arch(d: number, t: number) {
    // rounded pediment
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI, e = ((k + 1) / 14) * Math.PI;
      const p: V3 = [d - 4.4 * Math.cos(a), 0, t + 6 * Math.sin(a)], q: V3 = [d - 4.4 * Math.cos(e), 0, t + 6 * Math.sin(e)];
      s.face([[p[0], y + 4.8, p[2]], [q[0], y + 4.8, q[2]], [q[0], y, q[2]], [p[0], y, p[2]]], trim);
      s.face([[p[0], y + 4.8, p[2]], [q[0], y + 4.8, q[2]], [d, y + 4.8, t]], mat(c, (i, _j, z) => (Math.abs(i - d) < 1.2 && z < t + 3.4 ? 0.8 : 0.96)));
    }
  }
  for (const d of [i0 + 1, i0 + W - 1]) { column(s, d, yc, z2 - 3, 0.8, H2, marble, 'corinthian'); s.box(d - 1.4, y, z2 + H2 - 3, 2.8, 4.6, 3.6, trim); }
  // gate of Mazaeus and Mithridates at right angles to the library
  const gx = 62, m2 = mat('#d9c8ac', blocks(4, 3, 9, 0.84, 0.16));
  s.cut = (i, j, z) => i > gx - 1 && (inArch(j, z, 9, 2, 2, 20) || inArch(j, z, 17, 2.3, 2, 22) || inArch(j, z, 25, 2, 2, 20));
  s.box(gx, 5, 2, 5, 24, 33, m2);
  s.cut = null;
  s.box(gx - 0.8, 4.2, 35, 6.6, 9, 5, trim); s.box(gx, 13, 33, 4.4, 8, 5, trim); s.box(gx - 0.8, 21, 35, 6.6, 8.8, 5, trim);
  s.box(gx + 0.6, 5, 40, 3.6, 24, 5, mat('#d9c8ac', blocks(2.4, 1.4, 4, 0.7, 0.2)));
  // marble street with its standing and broken columns
  for (let k = 0; k < 8; k++) {
    const i = 3 + k * 10.4, r = rnd(k, 3, 2);
    s.box(i - 1.2, 34.8, 2, 2.4, 2.4, 2, trim);
    column(s, i, 36, 4, 0.95, 26, marble, 'corinthian', r < 0.3 ? 0 : 0.2 + r * 0.6);
  }
  s.lathe(40, 31, 2, [[0.95, 0], [0.95, 0.1]], marble);
  scatter(s, 30, 2, 29, 76, 4, 2, trim, 5, 1.1);
  scatter(s, 14, 68, 2, 10, 30, 2, trim, 8, 1.2);
  for (const [i, j, h] of [[4, 4, 22], [8, 8, 17], [74, 5, 24], [76, 12, 18]]) cypress(s, i, j, 2, 2, h, i);
  tree(s, 5, 15, 2, 2.6, 11, 4, OLIVE);
  return s.done();
}
function stPaul(c: string): LandmarkSprite {
  const s = new Scene(80, 40, FRONT_SUN);
  const wall = mat(c, blocks(4, 3, 4, 0.86, 0.18)), trim = mat(c, worn(5, 0.2)), step = mat('#bdb3a0', blocks(1.7, 5, 3, 0.8, 0.14));
  const cu = 40, y = 11, z0 = 26, W = 25; // centre, wall plane, terrace height, half width
  // hill of steps with planted banks
  s.box(0, 0, 0, 80, 15, z0, mat('#a89c86', blocks(3, 2.4, 2, 0.8, 0.2)), mat('#cbbfa8', blocks(3, 3, 6, 0.86)));
  for (let k = 0; k < 15; k++) s.box(cu - 15, 14, 0, 30, 26 - k * 1.6, (k + 1) * (z0 / 15), step);
  for (const i of [cu - 17, cu + 15]) for (let k = 0; k < 3; k++) s.box(i, 14, 0, 2, 26 - k * 8, 10 + k * 8.4, mat(c, blocks(2.4, 2, k, 0.82)));
  for (const q of [0, 1]) for (let k = 0; k < 3; k++) s.box(q ? cu + 17 : 1, 14, 0, 22, 22 - k * 7, 6 + k * 6.4, mat('#a3977f', blocks(2.4, 2, k + 2, 0.8, 0.2)), mat(k % 2 ? '#7fa04e' : '#8fae58', worn(3, 0.3)));
  for (let k = 0; k < 30; k++) { const q = k & 1, t = k % 3; s.blob((q ? cu + 19 : 3) + rnd(k, 2) * 18, 19 + (2 - t) * 7.4, 8 + t * 6.4, 1.2, 3.4, k % 4 === 0 ? mat('#c4546a') : GREEN[k % 4], k); }
  // five tiers narrowing to a pediment; nothing stands behind
  const T = [[W, 25], [W, 22], [W - 6.5, 21], [W - 12, 15]] as const;
  const arches: [number, number, number, number, number][] = []; // centre, half width, bottom, spring, storey
  for (const [d, w] of [[-15, 2.2], [0, 3], [15, 2.2]]) arches.push([cu + d, w, z0, z0 + 13 + w, 0]);
  for (const d of [-15, 0, 15]) arches.push([cu + d, 2, z0 + 29, z0 + 38, 1]);
  s.cut = (i, _j, z) => arches.some(([u, w, b, t]) => inArch(i, z, u, w, b, t));
  let z = z0;
  for (const [w, h] of T) { s.box(cu - w, y - 2.6, z, 2 * w, 2.6, h, wall); z += h; }
  s.cut = null;
  // bronze figures in niches, columns, cornices
  z = z0;
  T.forEach(([w, h], t) => {
    const xs = t === 0 ? [-23.4, -19, -10.8, -5, 5, 10.8, 19, 23.4] : t === 1 ? [-23.4, -19, -10.8, -5, 5, 10.8, 19, 23.4] : t === 2 ? [-17, -10.8, -5, 5, 10.8, 17] : [-11.4, -5, 5, 11.4];
    for (const u of xs) { s.box(cu + u - 1.1, y, z, 2.2, 1.9, 2.6, trim); column(s, cu + u, y + 0.9, z + 2.6, 0.8, h - 5, trim, t ? 'corinthian' : 'ionic'); }
    s.box(cu - w - 0.9, y - 3, z + h - 2.6, 2 * w + 1.8, 5, 1.6, trim); s.box(cu - w - 0.5, y - 3, z + h - 1, 2 * w + 1, 4, 1.4, trim);
    const ns = t === 1 ? [-7.9, 7.9] : t === 2 ? [0, -7.9, 7.9, -14, 14] : t === 3 ? [0] : [];
    for (const u of ns) {
      const big = u === 0;
      s.box(cu + u - (big ? 2.2 : 1.4), y - 0.4, z + 4, big ? 4.4 : 2.8, 0.6, h - 9, mat('#6f6250', worn(2, 0.2)));
      if (big || t === 1) s.lathe(cu + u, y + 0.6, z + 4, [[0.8, 0], [0.9, 5], [0.5, 8], [0.55, 9.4], [0, 11]], mat('#5d6a58'), { seg: 9 });
    }
    z += h;
  });
  for (const q of [-1, 1]) {
    // obelisks and scrolls that ease the tiers in
    for (const [u, zz] of [[W - 2, z0 + 47], [W - 8.4, z0 + 68]]) { s.lathe(cu + q * u, y - 1, zz, [[1.3, 0], [1.3, 3], [0.8, 3.2], [0.45, 11], [0.9, 12], [0, 14]], trim, { seg: 8 }); }
    s.face([[cu + q * 18.5, y, z0 + 47], [cu + q * 23, y, z0 + 47], [cu + q * 18.5, y, z0 + 60]], wall);
  }
  s.roof(cu - 13, y - 2.6, z, 26, 3.4, 15, 'j', trim, mat(c, (i, _j, zz) => (Math.hypot((i - cu) * ZS, zz - z - 6) < 2.8 ? C('#5d6a58') : 0.96)));
  s.box(cu - 0.35, y - 1.2, z + 14, 0.7, 0.7, 9, trim); s.box(cu - 1.8, y - 1.2, z + 19, 3.6, 0.7, 1.6, trim);
  // steel props seen through the openings
  for (const u of [-15, 0, 15]) s.box(cu + u - 0.3, 4, z0, 0.6, 0.6, 44, mat('#7a6a5c'));
  tree(s, 6, 5, z0, 4, 20, 3, GREEN); tree(s, 75, 6, z0, 4, 21, 8, GREEN); tree(s, 70, 3, z0, 3, 15, 5, GREEN);
  return s.done();
}
export function facade(p: Params): LandmarkSprite {
  return p.k === 'stPaulMacau' ? stPaul(S(p.c, '#c9b48a')) : celsus(S(p.c, '#e6dccb'));
}

// ---------------------------------------------------------------- theatres

/** Fan of seats round (cu, cv) opening toward +Y; `rise` px per step of radius. */
function cavea(s: Scene, cu: number, cv: number, r0: number, r1: number, rows: number, zAt: (r: number, a: number) => number, m: ReturnType<typeof mat>, spread = 0.06) {
  const N = 72;
  for (let k = 0; k < rows; k++) {
    const a = r0 + ((r1 - r0) * k) / rows, b = r0 + ((r1 - r0) * (k + 1)) / rows;
    const top: V3[][] = [[], []], face: V3[][] = [[], []];
    for (let n = 0; n <= N; n++) {
      const t = Math.PI * (1 - spread) + (Math.PI * (1 + 2 * spread) * n) / N;
      const c = Math.cos(t), d = Math.sin(t), z = zAt(b, t), y = zAt(a, t);
      top[0].push([cu + c * a, cv + d * a, z]); top[1].push([cu + c * b, cv + d * b, z]);
      face[0].push([cu + c * a, cv + d * a, y]); face[1].push([cu + c * a, cv + d * a, z]);
    }
    s.sheet(face, m, false, false, true);
    s.sheet(top, m, false, false, true);
  }
}
const seats = (c: string, cu: number, cv: number, wedges: number, seed: number, worn2 = 0) => mat(c, (i, j, z, f) => {
  const a = Math.atan2(cv - j, i - cu) / Math.PI;
  const u = (a * wedges + 50) % 1;
  if (u < 0.05 || u > 0.95) return f === 0 ? 0.92 : 0.78;
  const n = vn(i * 0.5, j * 0.5 + z * 0.1, seed);
  if (worn2 && n > 1 - worn2) return C('#8f9a5c', 0.85 + 0.25 * rnd(i * 2, j * 2 + z, seed));
  return (f === 0 ? 1.04 : 0.82) * (0.92 + 0.14 * rnd(a * 90, Math.hypot(i - cu, j - cv), seed));
});
function aspendos(): LandmarkSprite {
  const s = new Scene(76, 60);
  const c = '#c9a878', cu = 38, cv = 43;
  const wall = mat(c, blocks(2.6, 2, 3, 0.8, 0.22)), pale = mat('#d9c39c', blocks(2.4, 2.2, 6, 0.84, 0.14));
  // hillside behind, scrubby
  s.field(-6, -8, 90, 58, 1.5, (i, j) => 46 * smooth(46, 26, Math.hypot(i - cu, j - cv + 0)) * smooth(-9, 12, j + 4) * (j < 44 ? 1 : 0) + 6 * vn(i * 0.15, j * 0.15, 3) - 8 - 60 * smooth(33, 31, Math.hypot(i - cu, j - cv)), mat('#93a055', turf('#7f9a48', '#b7a868', '#b09a74', 4)), null);
  cavea(s, cu, cv, 11, 33, 20, (r) => 2 + (r - 11) * 1.95 + (r > 24 ? 3 : 0), seats('#dcc8a4', cu, cv, 10, 4, 0.05));
  // vaulted gallery crowning the seats
  const zg = 2 + 22 * 1.95 + 3;
  const N = 46, arcAt = (i: number, j: number) => (Math.atan2(cv - j, i - cu) / Math.PI) * N;
  s.cut = (i, j, z) => { const u = ((arcAt(i, j) % 1) + 1) % 1 - 0.5; return inArch(u * 2.25, z - zg, 0, 0.72, 0, 5.4); };
  s.lathe(cu, cv, zg, [[33.2, 0], [33.2, 10.5]], pale, { a0: Math.PI, a1: 2 * Math.PI, seg: 60, open: true });
  s.cut = null;
  s.lathe(cu, cv, 0, [[36, 0], [36, zg + 10]], mat('#bb9a6c', (i, j, z) => blocks(2.6, 2, 8, 0.8, 0.24)(arcAt(i, j) * 2.3, 0, z, 1, 0)), { a0: Math.PI, a1: 2 * Math.PI, seg: 60, open: true });
  for (const i of [2, 68.6]) s.box(i, 42.8, 0, 5.4, 4.4, zg + 10.4, wall);
  s.lathe(cu, cv, zg + 10.5, [[33, 0], [36.4, 0.1]], wall, { a0: Math.PI, a1: 2 * Math.PI, seg: 60, open: true });
  // orchestra and stage
  s.lathe(cu, cv, 0, [[11.5, 2], [0, 2.1]], mat('#d9c096', worn(5, 0.16)), { seg: 30 });
  s.box(6, 43, 0, 64, 5, 5, mat('#9a7650', (i) => ((i * 1.2) % 1 < 0.2 ? 0.8 : 1)));
  // the stage building, whole to the cornice: gate, windows by storey, stair towers
  const H = 46, y1 = 55.5;
  const ports = [38, 27, 49, 17, 59];
  s.cut = (i, j, z) => j > y1 - 1 && (ports.some((q, k) => Math.abs(i - q) < (k ? 1.3 : 2.2) && z < (k ? 9 : 14)) || (z > 17 && z < 21 && (i * 0.31) % 1 < 0.34) || inArch(((i - 6) % 4) - 2, z, 0, 1, 25, 31) || (z > 37 && z < 41.5 && Math.abs(((i - 6) % 4) - 2) < 0.75));
  s.box(6, 48.5, 0, 64, 7, H, wall);
  s.cut = null;
  s.box(6.4, 48.8, 0, 63, 5.4, H - 1, mat('#5b4632', worn(3, 0.3)));
  for (const i of [2, 67]) {
    s.box(i, 46.5, 0, 7, 9.6, H + 3, mat(c, (x, j, z, f, fr) => (f && z % 13 > 6 && z % 13 < 10 && Math.abs((f === 2 ? j - 51 : x - i - 3.5)) < 0.7 ? C('#5a4632') : blocks(2.6, 2, 5, 0.8, 0.22)(x, j, z, f, fr))));
  }
  for (const z of [15, 23, 35, H]) s.box(5.6, 55.2, z, 64.8, 0.9, 1.2, pale);
  s.box(5.6, 48, H, 64.8, 8.2, 1.2, pale);
  for (let k = 0; k < 16; k++) s.box(8 + k * 4, 55.4, H - 5, 0.8, 1.3, 1.6, pale); // corbels for the awning masts
  s.box(35, 55.5, 0, 6, 0.8, 16, pale); s.box(36, 55.6, 0, 4, 1, 14, mat('#4a3826'));
  scatter(s, 22, 4, 57, 68, 3, 0, pale, 4, 1);
  for (const [i, j, r] of [[1, 44, 2.6], [74, 44, 2.6], [3, 57.5, 1.8]]) tree(s, i, j, 0, r, 12, i, OLIVE);
  return s.done();
}
function pergamon(): LandmarkSprite {
  const s = new Scene(76, 60);
  const cu = 36, cv = 45, top = 118;
  const seat = seats('#c9bfa6', cu, cv, 6, 4, 0.22);
  // the acropolis hill: one steep flank with the fan of seats sunk in it
  const R0 = 7, R1 = 33, rise = (r: number) => 6 + (r - R0) * 3.15;
  const hill = (i: number, j: number) => {
    const e = smooth(-2, 26, i + 5) * smooth(-2, 26, 79 - i);
    const y = clamp((52 - j) / 50);
    return top * y ** 0.85 * (0.12 + 0.88 * e) + 7 * (fbm(i * 0.12, j * 0.12, 4) - 0.5) * (y < 0.9 ? 1 : 0.2);
  };
  s.field(-5, -8, 84, 62, 1.2, (i, j) => { const d = Math.hypot(i - cu, j - cv), a = Math.atan2(cv - j, i - cu); return d < R1 && a > -0.05 && a < Math.PI + 0.05 && d > 2 ? Math.min(hill(i, j), rise(Math.max(R0, d)) - 9) : hill(i, Math.max(j, 3)); }, mat('#8c9a56', turf('#7d9448', '#b3a565', '#a89c86', 6)), mat('#a08c6a', strata(['#a89474', '#96825f', '#b5a382'], 3, 5)));
  cavea(s, cu, cv, R0, R1, 30, rise, seat, -0.12);
  for (const r of [15.6, 24.4]) s.lathe(cu, cv, rise(r) + 0.6, [[r, 0], [r + 1, 0.1]], mat('#dcd2bb'), { a0: Math.PI * 1.12, a1: Math.PI * 1.88, seg: 40 });
  // retaining walls and the ruined palaces round the rim
  const stone = mat('#c6b694', blocks(2.8, 2, 3, 0.8, 0.24)), marble = mat('#efe8da', drums(3, 7));
  s.cut = (i, _j, z) => z > top - 2 + 8 * vn(i * 0.25, 2, 5);
  s.box(2, 6, top - 34, 12, 1.4, 40, stone); s.box(58, 6, top - 34, 18, 1.4, 40, stone);
  s.cut = null;
  // temple of Trajan on its arched terrace
  const tz = top + 9;
  s.box(9, -8, top - 26, 40, 14.5, tz - top + 26, mat('#cdbf9f', blocks(3, 2.4, 6, 0.82, 0.18)), mat('#d8cdb4', blocks(3, 3, 2, 0.88)));
  for (let k = 0; k < 7; k++) { const i = 13 + k * 5.4; s.box(i, 6.5, top - 18, 2.4, 0.1, 13, mat('#5d4f3c')); }
  for (let k = 0; k < 3; k++) s.box(18 + k * 0.6, -7 + k * 0.5, tz + k * 1.6, 23 - k * 1.2, 12 - k, 1.6, stone);
  const z = tz + 4.8;
  s.cut = (i, _j, zz) => zz > z + 14 + 6 * vn(i * 0.3, 1, 2);
  s.box(24, -4, z, 11, 6.4, 20, stone);
  s.cut = null;
  for (let k = 0; k < 6; k++) for (const j of [-5.4, 3.6]) if (!(j > 0 && (k === 2 || k === 3))) column(s, 20.4 + k * 3.7, j, z, 0.72, 24, marble, 'corinthian');
  for (const j of [-2.4, 0.6]) column(s, 38.9, j, z, 0.72, 24, marble, 'corinthian');
  for (const [i, j, a, b] of [[19.4, -6.4, 20.6, 1.9], [19.4, 2.7, 5.4, 1.9], [34, 2.7, 6, 1.9], [38, -6.4, 2, 11]]) s.box(i, j, z + 24, a, b, 3.4, stone);
  s.roof(37.6, -6.6, z + 27.4, 2.6, 11.4, 5, 'i', stone, stone, 1.2);
  for (let k = 0; k < 7; k++) column(s, 51 + k * 3.4, 1 + rnd(k, 1) * 2, top - 3, 0.7, 20, marble, 'corinthian', rnd(k, 2, 3) < 0.4 ? 0 : 0.4 + rnd(k, 5) * 0.4);
  // terrace of the stage with the Dionysus temple's podium
  s.box(-1, 49, 0, 78, 6, 9, mat('#bca988', blocks(2.8, 2.2, 8, 0.8, 0.22)), mat('#cbbd9e', blocks(3, 3, 5, 0.86)));
  for (let k = 0; k < 24; k++) s.box(1 + k * 3.2, 55, 0, 1, 1.4, 7, stone);
  for (let k = 0; k < 5; k++) s.box(2, 49.6 + k * 0.6, 9 + k * 1.3, 10 - k * 0.8, 5 - k * 0.5, 1.3, marble);
  s.box(28, 50, 9, 16, 2, 4, stone);
  for (const [i, j, r] of [[70, 40, 2.4], [66, 46, 2.2], [4, 42, 2.4], [8, 46.5, 2], [73, 30, 2.2], [1, 30, 2.2]]) tree(s, i, j, Math.max(0, hill(i, j) - 1), r, 10, i, OLIVE);
  scatter(s, 24, 4, 57, 68, 3, 0, stone, 4, 1);
  return s.done();
}
function epidaurus(): LandmarkSprite {
  const s = new Scene(76, 60);
  const cu = 38, cv = 42, R0 = 9, R1 = 36;
  const rise = (r: number) => 3 + (r - R0) * 1.28 + (r > 26 ? 2.5 + (r - 26) * 0.4 : 0);
  const zt = rise(R1);
  const hill = (i: number, j: number) => {
    const d = Math.hypot(i - cu, j - cv);
    const w = smooth(54, 38, d) * smooth(43, 28, j);
    return (zt + 1.5) * w + 7 * fbm(i * 0.1, j * 0.1, 3) * smooth(44, 20, j) - 4 - (j > cv - 3 && d < R1 + 1 ? 9 : 0);
  };
  s.field(-9, -9, 92.4, 60, 1.2, (i, j) => { const d = Math.hypot(i - cu, j - cv), a = Math.atan2(cv - j, i - cu); return d < R1 + 0.5 && a > -0.16 && a < Math.PI + 0.16 ? (d < R0 ? -4 : Math.min(hill(i, j), rise(d) - 5)) : hill(i, j); }, mat('#7f9a4a', turf('#6f9144', '#b9a764', '#b7a27a', 6)), null);
  // pines on the slope above
  for (let k = 0; k < 40; k++) {
    const a = Math.PI * (1.02 + 0.96 * rnd(k, 1, 3)), d = 39.5 + 9 * rnd(k, 2, 3), i = cu + d * Math.cos(a), j = cv + d * Math.sin(a);
    if (i > -8 && i < 84 && j > -9) tree(s, i, j, Math.max(0, hill(i, j) - 1), 2.6 + rnd(k, 4), 15 + 6 * rnd(k, 5), k, GREEN);
  }
  // fifty-five rows, a broad walkway two thirds up, stairs in perfect order
  cavea(s, cu, cv, R0, R1, 26, rise, seats('#d8cfba', cu, cv, 13, 4), 0.07);
  s.lathe(cu, cv, rise(26) + 0.3, [[25, 0], [26.6, 0.1]], mat('#c3b89d', worn(2, 0.2)), { a0: Math.PI * 0.94, a1: Math.PI * 2.06, seg: 50 });
  const stone = mat('#d2c5a8', blocks(2.6, 2, 3, 0.8, 0.2));
  for (const q of [-1, 1]) s.face([[cu + q * R0, cv + 3, 0], [cu + q * R1, cv + 8, 0], [cu + q * R1, cv + 8, zt], [cu + q * R0, cv + 1.8, 4]], stone);
  // round orchestra with its stone ring and altar, the footings of the stage
  s.lathe(cu, cv, 0, [[9.4, 0], [9.4, 1.6], [8.7, 1.7]], mat('#e2d9c4'), { seg: 48 });
  s.lathe(cu, cv, 0, [[8.7, 1.2], [0, 1.25]], mat('#c9ad7e', worn(5, 0.2)), { seg: 40 });
  s.lathe(cu, cv, 1.2, [[0.7, 0], [0.7, 1], [0, 1]], stone, { seg: 10 });
  for (const [i, j, a, b, h] of [[24, 53, 28, 1, 3], [24, 57, 28, 1, 4], [24, 53, 1, 5, 4], [51, 53, 1, 5, 3], [33, 53, 1, 5, 2], [42, 53, 1, 5, 2]]) s.box(i, j, 0, a, b, h, stone);
  for (const q of [-1, 1]) {
    // the side gateways
    const i = cu + q * 17;
    for (const d of [-2.4, 0, 2.4]) s.box(i + d - 0.6, 52, 0, 1.2, 1.6, 17, stone);
    s.box(i - 3.4, 51.8, 17, 6.8, 2, 2.4, stone); s.box(i - 3.8, 51.5, 19.4, 7.6, 2.6, 1.4, stone);
  }
  scatter(s, 26, 4, 55, 68, 5, 0, stone, 7, 1);
  return s.done();
}
export function theater(p: Params): LandmarkSprite {
  return p.k === 'epidaurus' ? epidaurus() : p.hill ? pergamon() : aspendos();
}

// ---------------------------------------------------------------- Anıtkabir

export function anitkabir(): LandmarkSprite {
  const s = new Scene(100, 50, FRONT_SUN);
  const c = '#e3d5b4';
  const trav = blocks(3.6, 3.4, 3, 0.88, 0.1);
  const wall = mat(c, trav), trim = mat('#ecdfc2', worn(3, 0.08));
  const pave = mat('#d3c3a2', blocks(3, 3, 5, 0.88, 0.14));
  const f = 20; // floor of the hall of honour
  // podium with its long relief panels either side of the 42 steps
  s.box(8, 2, 0, 84, 36, f - 6, wall, pave);
  s.box(18, 3, f - 6, 64, 33, 6, wall, pave);
  for (let k = 0; k < 14; k++) s.box(33, 35, 0, 34, 15 - k * 0.92, ((k + 1) * f) / 14, mat('#e0d3b4', worn(k, 0.06)));
  for (const i of [30, 67]) { s.box(i, 35, 0, 3, 14, 9, wall, trim); s.box(i, 35, 9, 3, 7, 7, wall, trim); }
  const carve = (a: number) => mat(c, (i, _j, z, q) => {
    if (q !== 1 || z < 2.4 || z > 12) return 1;
    // low relief of soldiers, ox carts and women carrying shells
    const u = (i - a) * ZS, n = Math.floor(u / 4.6), v = u - n * 4.6 - 2.3 + rnd(n, 4) - 0.5, h = 6 + 3 * rnd(n, a, 2), y = z - 2.4;
    return y < h * 0.8 ? (Math.abs(v) < 1.5 - (y > h * 0.55 ? 0.4 : 0) ? (y < h * 0.4 && Math.abs(v) < 0.4 ? 0.86 : 1.06) : 0.84) : Math.hypot(v, y - h * 0.92) < 1 ? 1.06 : 0.86;
  });
  s.box(11, 38, 0, 18, 0.6, f - 6, carve(11)); s.box(71, 38, 0, 18, 0.6, f - 6, carve(71));
  // the hall: a tall block ringed by square piers
  const i0 = 22, W = 56, j0 = 5, D = 28, H = 40;
  s.box(i0 + 6, j0 + 5, f, W - 12, D - 10, H, mat(c, (i, j, z, q, fr) => {
    // gilded lines of the Address to Youth and the Tenth Anniversary speech flank the bronze door
    const y = z - f, u = Math.abs(i - 50);
    if (q === 1 && u > 6 && u < 18 && y > 9 && y < 31 && y % 2 < 1 && rnd(i * 2.4, y / 2, 7) > 0.22) return C('#c79a3a');
    return trav(i, j, z, q, fr);
  }));
  s.box(45.5, j0 + D - 5, f, 9, 0.5, 29, trim); s.box(46.7, j0 + D - 4.8, f, 6.6, 0.6, 27, mat('#5a4630', (i, _j, z) => ((i * 0.6) % 1 < 0.14 || z % 5 < 0.7 ? 1.4 : 0.9)));
  const pier = (i: number, j: number) => { s.box(i - 1, j - 1, f, 2, 2, H, wall); s.box(i - 1.25, j - 1.25, f, 2.5, 2.5, 1.6, trim); s.box(i - 1.25, j - 1.25, f + H - 2, 2.5, 2.5, 2, trim); };
  for (let k = 0; k < 14; k++) { const i = i0 + 1.6 + (k * (W - 3.2)) / 13; pier(i, j0 + 1.6); pier(i, j0 + D - 1.6); }
  for (let k = 1; k < 7; k++) { const j = j0 + 1.6 + (k * (D - 3.2)) / 7; pier(i0 + 1.6, j); pier(i0 + W - 1.6, j); }
  const e = f + H;
  s.box(i0, j0, e, W, D, 6, mat(c, (i, j, z, q) => (q && z > e + 2 && z < e + 4.6 && ((q === 2 ? j : i) * 1.1) % 1 < 0.5 ? 0.84 : 1)));
  s.box(i0 - 0.8, j0 - 0.8, e + 6, W + 1.6, D + 1.6, 1.6, trim);
  s.box(i0 + 1, j0 + 1, e + 7.6, W - 2, D - 2, 3.4, wall, trim);
  // the raised roof block of the hall, with its row of bosses
  s.box(i0 + 8, j0 + 5, e + 11, W - 16, D - 10, 8, mat(c, (i, j, z, q) => (q && z > e + 13 && z < e + 15.6 && ((q === 2 ? j : i) * 0.55) % 1 < 0.45 ? 0.82 : 1)), mat('#cfc3a6', worn(2, 0.1)));
  s.box(i0 + 7.4, j0 + 4.4, e + 19, W - 14.8, D - 8.8, 1.4, trim);
  // corner towers with their bronze spearheads, and the porticoes between
  for (const i of [1, 88]) {
    s.box(i, 6, 0, 11, 11, 33, mat(c, (x, j, z, q, fr) => {
      const u = Math.abs(q === 2 ? j - 11.5 : x - i - 5.5);
      if (q && inArch(u, z, 0, 1.7, 0, 13)) return C('#5e4f3c');
      if (q && z > 22 && z < 27 && u < 3.6 && (u * 0.9) % 1 < 0.55) return C('#5e4f3c');
      return trav(x, j, z, q, fr);
    }));
    s.box(i - 0.7, 5.3, 33, 12.4, 12.4, 2, trim);
    s.box(i - 0.4, 5.6, 35, 11.8, 11.8, 9, mat('#9c8b6c', (x, j, z) => (z % 2 < 0.6 ? 0.84 : 0.95 + 0.1 * rnd(x + j, z))), undefined, 5.9);
    s.lathe(i + 5.5, 11.5, 43.6, [[0.4, 0], [0.7, 2.4], [0.25, 6], [0, 8]], mat('#b9964a'), { seg: 6 });
  }
  // lions of the ceremonial road and clipped trees
  const lion = mat('#e8dfcb', worn(6, 0.14));
  for (const i of [16, 82]) {
    s.box(i - 4, 42.5, 0, 8, 4.4, 5, wall, trim);
    s.lathe(i, 44.7, 5, [[3.1, 0], [3.2, 2], [2.4, 5], [0, 6.4]], lion, { seg: 16, sj: 0.5 });
    s.blob(i + 2.5, 44.7, 11, 1.4, 4, lion, 2, 0.3); s.box(i + 2.2, 43.5, 5, 3, 0.8, 1.6, lion); s.box(i + 2.2, 45.1, 5, 3, 0.8, 1.6, lion);
  }
  for (const [i, j, h] of [[3, 24, 20], [3, 32, 17], [97, 24, 20], [97, 32, 17]]) cypress(s, i, j, 0, 1.9, h, i, mat('#4a6b3c'));
  // flagpole on the axis of the court
  s.lathe(94.6, 44, 0, [[1.8, 0], [1.8, 2], [1, 2.2], [1, 4], [0.32, 4.1], [0.22, 82], [0.5, 82.6], [0, 85]], mat('#d6dade'), { seg: 8 });
  return s.done(2, 2, (ctx, gx, gy, fr) => { flag(ctx, gx + 2 * (94.6 - 44) + 1, gy + 94.6 + 44 - 80, fr); });
}
