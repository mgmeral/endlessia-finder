/** Temples and wonders of Asia, and the stepwells. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { px } from '../raster';
import {
  C, GREEN, JUNGLE, Scene, ZS, arcade, blocks, fbm, inArch, mat, palm, rnd, scatter, smooth, strata, tint, tree, turf, vn, water, worn, type Mat, type V3,
} from './ancient-scene';

/** Dressed bush or jungle edge along a line. */
function jungle(s: Scene, n: number, i0: number, j0: number, a: number, b: number, h: number, seed: number, z = 0) {
  const at = Array.from({ length: n }, (_, k) => [i0 + rnd(k, 1, seed) * a, j0 + rnd(k, 2, seed) * b, k]);
  for (const [i, j, k] of at) if (rnd(k, 9, seed) < 0.25) palm(s, i, j, z, h * 1.15, k + seed); else tree(s, i, j, z, 3 + rnd(k, 3, seed) * 2, h * (0.7 + 0.5 * rnd(k, 4, seed)), k + seed, JUNGLE);
}

// ---------------------------------------------------------------- Great Wall

export function greatWall(): LandmarkSprite {
  const s = new Scene(128, 22);
  const path = (i: number) => 7.5 + 4 * Math.sin(i / 14 + 0.6) + 1.2 * Math.sin(i / 5.5);
  const crest = (i: number) => 32 + 17 * Math.sin(i / 17 + 2.2) + 9 * Math.sin(i / 8.3) + 10 * (1 - i / 128);
  const back = (i: number) => 64 + 20 * Math.sin(i / 21 + 4) + 12 * Math.sin(i / 9.5 + 1) - 16 * smooth(90, 132, i);
  const land = (i: number, j: number) => {
    const d = j - path(i), z = crest(i);
    const near = d > 0 ? z * (1 - smooth(1.5, 22 - path(i) + 1, d + 2 * vn(i * 0.3, j * 0.3, 3))) : z - 4 * Math.min(4, -d);
    const far = back(i) - Math.abs(j + 9) * (j > -9 ? 6.5 : 2);
    return Math.max(near, far) + 5 * (fbm(i * 0.2, j * 0.2, 5) - 0.5) * smooth(23, 18, j) - (j > 21.5 ? 3 : 0);
  };
  const ground = mat('#6f9148', turf('#64883f', '#93a052', '#8d8468', 5, 0.76));
  s.field(-2, -11, 130, 34, 1, land, ground, mat('#8d8468', strata(['#93896c', '#7f765c', '#a59a7c'], 2, 5)));
  // forest on the slopes, some of it turning
  const autumn = [...GREEN, ...JUNGLE, mat('#b5793a', (i, j, z) => 0.86 + 0.28 * rnd(i * 2, j * 2 + z)), mat('#a89a3e', (i, j, z) => 0.86 + 0.28 * rnd(i * 2, j * 2 + z))];
  for (let k = 0; k < 420; k++) {
    const i = rnd(k, 1, 7) * 127, j = -11 + rnd(k, 2, 7) * 31, d = j - path(i);
    if (Math.abs(d) < 5.2 || Math.abs(j + 9) < 2 || rnd(k, 8) > 0.8) continue;
    const z = land(i, j), r = 1.5 + rnd(k, 3, 7) * 1.1;
    if (z > 1) { s.blob(i, j, z + 3.2, r, 4.6, autumn[Math.floor(rnd(k, 4, 7) * autumn.length)], k); s.blob(i + 0.5, j - 0.3, z + 5.6, r * 0.66, 3.4, autumn[Math.floor(rnd(k, 4, 7) * autumn.length)], k + 5); }
  }
  /** A run of wall: battered faces, paved walk that breaks into steps, crenellated parapets. */
  const run = (at: (i: number) => number, base: (i: number) => number, i0: number, i1: number, hw: number, h: number, st: number) => {
    const brick = mat('#a99a80', (i, j, z, f) => {
      const y = z - base(i);
      return y < h * 0.45 ? blocks(2.6, 2.2, 3, 0.78, 0.2)(i, j, y + 40, f, 0) * 0.94 : blocks(1.4, 1.2, 6, 0.8, 0.22)(i, j, y + 40, f, 0) * (y > h ? 1.08 : 1);
    });
    const walk = mat('#c2b498', (i, j, _z, f) => { const g = Math.abs(base(i + 0.5) - base(i - 0.5)); return f === 0 && g < 0.9 ? blocks(2, 1.4, 4, 0.86, 0.12)(i, j, 0, 0, 0) : (i * 1.3) % 1 < 0.42 ? 0.72 : 1.06; });
    const top = (i: number) => base(i) + h;
    const line = (off: number, z: (i: number) => number) => { const r: V3[] = []; for (let i = i0; i <= i1; i += st) r.push([i, at(i) + off, z(i)]); return r; };
    const merlon = (i: number) => (i / 1.5) % 1 < 0.4;
    s.sheet([line(hw, top), line(hw + h * 0.035, (i) => base(i) - 12)], brick, false, true, true);
    s.sheet([line(-hw, top), line(hw, top)], walk, false, true, true);
    s.cut = (i, _j, z) => merlon(i) && z > top(i) + 2.4;
    for (const o of [-hw, hw]) {
      s.sheet([line(o + 0.35, (i) => top(i) + 4.6), line(o + 0.35, top)], brick, false, true, true);
      s.sheet([line(o - 0.35, (i) => top(i) + 4.6), line(o + 0.35, (i) => top(i) + 4.6)], brick, false, true, true);
      s.sheet([line(o - 0.35, (i) => top(i) + 2.4), line(o + 0.35, (i) => top(i) + 2.4)], brick, false, true, true);
    }
    s.cut = null;
  };
  const tower = (i: number, j: number, z: number, a: number, b: number, h: number, hut = false) => {
    const brick = mat('#a4947a', (x, y, zz, f) => (zz < z + 9 ? blocks(2.8, 2.4, 3, 0.78, 0.2)(x, y, zz, f, 0) : blocks(1.4, 1.2, 8, 0.8, 0.22)(x, y, zz, f, 0)));
    s.box(i - a / 2, j - b / 2, z - 14, a, b, 26, brick, undefined, 0.3);
    arcade(s, i - a / 2 + 0.3, j - b / 2 + 0.3, z + 12, a - 0.6, b - 0.6, h - 12, brick, { step: 3, w: 0.72, spring: 5, from: 1.4, dark: mat('#4a4032') });
    s.box(i - a / 2 - 0.1, j - b / 2 - 0.1, z + h, a + 0.2, b + 0.2, 1.1, mat('#b8a98c', worn(3, 0.2)));
    s.cut = (x, y, zz) => zz > z + h + 3.4 && ((Math.abs(x - i) > a / 2 - 0.75 ? y : x) / 1.5) % 1 < 0.42;
    for (const [x, y, p, q] of [[-a / 2, -b / 2, a, 0.7], [-a / 2, -b / 2, 0.7, b], [-a / 2, b / 2 - 0.7, a, 0.7], [a / 2 - 0.7, -b / 2, 0.7, b]]) s.box(i + x, j + y, z + h + 1, p, q, 4.6, brick);
    s.cut = null;
    if (hut) {
      s.box(i - a * 0.26, j - b * 0.26, z + h + 1, a * 0.52, b * 0.52, 8, mat('#b5a488', blocks(1.4, 1.2, 5)));
      s.roof(i - a * 0.36, j - b * 0.36, z + h + 9, a * 0.72, b * 0.72, 5.5, 'i', mat('#6e6a62', (x, _y, zz) => ((x * 1.8) % 1 < 0.4 ? 0.78 : 1) * (zz > z + h + 13.6 ? 1.2 : 1)));
    }
  };
  // the wall climbing the far ridge, small with distance
  run(() => -9, (i) => back(i) - 2, -1, 122, 0.9, 5, 1);
  for (const i of [6, 40, 73, 104]) tower(i, -9, back(i) - 1, 4.4, 4, 13);
  // and the restored stretch in front
  run(path, crest, -1, 128.6, 2.6, 13, 0.5);
  for (const [i, hut] of [[14, 1], [57, 0], [101, 1]]) tower(i, path(i), crest(i), 12, 9.4, 33, !!hut);
  return s.done();
}

// ---------------------------------------------------------------- Angkor

/** Khmer tower: a lotus bud of shrinking tiers with upturned leaves, square with stepped corners. */
function prasat(s: Scene, i: number, j: number, z: number, r: number, h: number, m: Mat, body = 0.24) {
  const plan = (az: number) => { const a = Math.max(Math.abs(Math.cos(az)), Math.abs(Math.sin(az))); return 0.93 / a ** 0.62; };
  const b = h * body, n = 9, prof: [number, number][] = [[r, 0], [r, b * 0.86], [r * 1.12, b * 0.9], [r * 1.12, b]];
  for (let k = 0; k < n; k++) {
    const t = k / n, u = (k + 1) / n, w = (x: number) => r * 1.06 * Math.max(0.02, 1 - x ** 2.1) ** 0.8;
    const z0 = b + (h - b) * 0.9 * (1 - (1 - t) ** 1.35), z1 = b + (h - b) * 0.9 * (1 - (1 - u) ** 1.35);
    prof.push([w(t) * 0.88, z0 + 0.01], [w(t) * 0.86, z0 + (z1 - z0) * 0.62], [w(t) * 1.02, z0 + (z1 - z0) * 0.72], [w(t) * 1.0, z1]);
  }
  prof.push([r * 0.16, h * 0.93], [r * 0.2, h * 0.96], [0, h]);
  s.lathe(i, j, z, prof, m, { seg: 28, warp: plan });
}
/** Corridor with a corbelled vault: pillars toward the viewer, a ribbed stone roof. */
function gallery(s: Scene, i: number, j: number, z: number, a: number, b: number, h: number, w: number, wall: Mat, roof: Mat) {
  const side = (x: number, y: number, p: number, q: number, ax: 'i' | 'j') => {
    arcade(s, x, y, z, p, q, h, wall, { step: 1.9, w: 0.55, spring: h * 0.62, from: 1, deep: 1, dark: mat('#4d483c', worn(3, 0.2)) });
    s.roof(x - 0.4, y - 0.4, z + h, p + 0.8, q + 0.8, w * 1.5, ax, roof);
  };
  side(i, j, a, w, 'i'); side(i, j, w, b, 'j'); side(i, j + b - w, a, w, 'i'); side(i + a - w, j, w, b, 'j');
}
function angkorWat(): LandmarkSprite {
  const s = new Scene(100, 84);
  const c = '#a89c84';
  const lichen = (seed: number): Mat => mat(c, (i, j, z, f) => {
    const n = fbm((i - j) * 0.3, z * 0.12 + (i + j) * 0.1, seed);
    return blocks(2.6, 1.9, seed, 0.82, 0.18)(i, j, z, f, 0) * (n > 0.62 ? 0.76 : n < 0.36 ? 1.1 : 1);
  });
  const wall = lichen(3), pave = mat('#b5a98f', blocks(3, 2.4, 6, 0.86, 0.16));
  const roof = mat('#988c76', (i, j, z, f) => ((f === 2 ? j : f === 1 ? i : i + j) * 1.5 % 1 < 0.4 ? 0.82 : 1.02) * (0.9 + 0.16 * vn((i - j) * 0.3, z * 0.2, 8)));
  const bud = mat('#9f937c', (i, j, z) => (Math.floor((i - j) * 1.7) & 1 ? 0.9 : 1.04) * (0.8 + 0.32 * fbm((i - j) * 0.4, z * 0.1, 4)));
  // lawns, moat with its stone edge, and the western causeway
  s.box(0, 0, 0, 100, 72, 1.5, mat('#8a8064', blocks(1.5, 2)), mat('#82a04e', turf('#769a45', '#a9a75e', '#8a8064', 3)));
  s.box(0, 72, 0, 100, 1.4, 1.5, pave); s.box(0, 82.6, 0, 100, 1.4, 1.5, pave);
  s.box(0, 73.4, 0, 100, 9.2, 0.6, water('#56795f', 4));
  const cu = 50;
  s.box(cu - 3.4, 64, 0, 6.8, 20, 3, pave);
  for (const q of [-3.8, 3.2]) for (let k = 0; k < 7; k++) s.box(cu + q, 65 + k * 2.8, 3, 0.6, 0.6, 2, wall);
  for (const q of [-3.8, 3.2]) { s.box(cu + q, 65, 4.6, 0.6, 18, 0.9, wall); s.lathe(cu + q + 0.3, 83.4, 3, [[0.5, 0], [0.8, 3], [1.5, 5], [1, 7.4], [0, 8]], wall, { seg: 9 }); }
  // first enclosure with its long gallery of bas-reliefs
  s.box(6, 3, 1.5, 88, 61, 5, wall, pave);
  gallery(s, 8, 5, 6.5, 84, 57, 8, 3.4, wall, roof);
  // second enclosure
  s.box(22, 11, 6.5, 56, 44, 10, wall, pave, 1);
  gallery(s, 24, 13, 16.5, 52, 40, 8, 3, wall, roof);
  // the steep temple-mountain and its five towers
  s.box(34, 18, 16.5, 32, 30, 24, mat(c, (i, j, z, f) => (f && Math.floor(z / 2.6) % 3 === 0 ? 0.8 : 1) * lichen(5).t!(i, j, z, f, 0)), pave, 2.4);
  for (const [i, j, d] of [[50, 48, 'j'], [41, 48, 'j'], [59, 48, 'j'], [66, 33, 'i']] as const)
    for (let k = 0; k < 8; k++) d === 'j' ? s.box(i - 1.6, j - 3, 16.5, 3.2, 3.6 - k * 0.42, 3 * (k + 1), pave) : s.box(i - 3, j - 1.6, 16.5, 3.6 - k * 0.42, 3.2, 3 * (k + 1), pave);
  gallery(s, 36.6, 20.6, 40.5, 26.8, 24.8, 7, 2.4, wall, roof);
  const t = 40.5;
  for (const [i, j] of [[38, 22], [62, 22], [38, 44], [62, 44]]) prasat(s, i, j, t, 3.7, 50, bud);
  s.box(45, 28, t, 10, 10, 14, wall, undefined, 0.6);
  s.roof(48, 38, t + 5, 4, 8, 5, 'j', roof); s.roof(54, 31, t + 5, 8, 4, 5, 'i', roof);
  s.box(48.4, 38, t, 3.2, 7, 5, wall); s.box(54, 31.4, t, 7, 3.2, 5, wall);
  prasat(s, 50, 33, t + 13, 4.8, 66, bud, 0.18);
  // corner towers of the second level have lost their tops
  for (const [i, j] of [[25.5, 14.5], [74.5, 14.5], [25.5, 51.5], [74.5, 51.5]]) { s.cut = (_i, _j, z) => z > 42 + 5 * rnd(_i * 1.2, _j * 1.2, 4); prasat(s, i, j, 16.5, 3, 38, bud, 0.3); s.cut = null; }
  // gate pavilions on the west front
  for (const [i, j, z, w] of [[50, 60.5, 6.5, 7], [30, 60.5, 6.5, 4.6], [70, 60.5, 6.5, 4.6], [50, 51.6, 16.5, 5.6]]) {
    arcade(s, i - w, j - 2.4, z, w * 2, 5, 11, wall, { step: w * 0.66, w: 0.85, spring: 6, dark: mat('#4d483c') });
    s.roof(i - w - 0.4, j - 2.8, z + 11, w * 2 + 0.8, 5.8, 5.5, 'i', roof);
    s.roof(i - 2.4, j - 2, z + 10, 4.8, 5.6, 7.5, 'j', roof, wall);
  }
  // libraries on the lawn, sugar palms and jungle behind
  for (const i of [28, 66]) { s.box(i - 1, 66, 1.5, 8, 4.4, 2.4, wall); arcade(s, i, 66.7, 3.9, 6, 3, 5, wall, { step: 2, w: 0.5, spring: 3 }); s.roof(i - 0.3, 66.4, 8.9, 6.6, 3.6, 4, 'i', roof); }
  for (const [i, j, h] of [[4, 68, 26], [10, 70, 21], [18, 68.5, 28], [84, 69, 25], [91, 70, 30], [96, 66, 22], [97, 50, 26], [97, 30, 22]]) palm(s, i, j, 1.5, h, i);
  jungle(s, 22, -4, -6, 100, 6, 22, 3);
  jungle(s, 8, -5, 2, 6, 60, 22, 9);
  return s.done(3, 1);
}
/** Tower with a calm smiling face on each side. */
function faceTower(s: Scene, i: number, j: number, z: number, r: number, h: number, seed: number) {
  const f0 = h * 0.2, f1 = h * 0.72;
  // angle from the nearest face; turned an eighth so that one looks straight at the viewer
  const turn = (az: number) => { const v = az / (Math.PI / 2) - 0.5; return (v - Math.round(v)) * (Math.PI / 2); };
  const m = mat('#9c927c', (x, y, zz) => {
    const az = Math.atan2(y - j, x - i), a = turn(az);
    const t = (zz - z - f0) / (f1 - f0), u = a / 0.62;
    let k = blocks(2, 1.5, seed, 0.86, 0.16)((x - y) * 0.7, 0, zz, 1, 0) * (0.86 + 0.24 * fbm((x - y) * 0.4, zz * 0.15, seed));
    if (t > 0 && t < 1) {
      const e = Math.abs(u);
      if (Math.abs(t - 0.62 - 0.05 * (1 - (Math.abs(e - 0.45) / 0.3) ** 2)) < 0.035 && e > 0.18 && e < 0.74) k *= 0.6; // lowered eyelids
      else if (Math.abs(t - 0.74 - 0.05 * (1 - (Math.abs(e - 0.42) / 0.4) ** 2)) < 0.03 && e < 0.85) k *= 0.78; // brows
      else if (e < 0.16 && t > 0.4 && t < 0.72) k *= 1.12; // nose
      else if (Math.abs(t - 0.27 - 0.09 * u * u) < 0.03 && e < 0.62) k *= 0.55; // smile
      else if (Math.abs(t - 0.34 - 0.03 * u * u) < 0.04 && e < 0.42) k *= 1.1;
      if (t > 0.86) k *= Math.floor(zz) % 2 ? 0.84 : 1.05; // diadem
      if (e > 0.9 && e < 1.12) k *= 0.7;
    }
    return k;
  });
  const warp = (az: number, zz: number) => {
    const u = turn(az) / 0.62, t = (zz - f0) / (f1 - f0);
    if (t < 0 || t > 1) return 0.93 / Math.max(Math.abs(Math.cos(az)), Math.abs(Math.sin(az))) ** 0.6;
    return 1 + 0.16 * Math.exp(-((u / 0.16) ** 2)) * smooth(0.34, 0.42, t) * smooth(0.75, 0.6, t) + 0.09 * Math.exp(-((u / 0.4) ** 2) - ((t - 0.3) / 0.07) ** 2) - 0.07 * Math.exp(-(((Math.abs(u) - 0.45) / 0.2) ** 2) - ((t - 0.64) / 0.07) ** 2);
  };
  const prof: [number, number][] = [[r * 1.05, 0], [r * 1.05, f0 * 0.9]];
  for (let k = 0; k <= 14; k++) { const t = k / 14; prof.push([r * (0.92 + 0.12 * Math.sin(t * 2.6)), f0 + (f1 - f0) * t]); }
  prof.push([r * 0.95, h * 0.75], [r * 0.7, h * 0.79], [r * 0.76, h * 0.84], [r * 0.5, h * 0.87], [r * 0.52, h * 0.92], [r * 0.2, h * 0.95], [0, h]);
  s.lathe(i, j, z, prof, m, { seg: 40, warp });
}
function bayon(): LandmarkSprite {
  const s = new Scene(100, 84);
  const c = '#a0957e';
  const wall = mat(c, (i, j, z, f) => blocks(2.4, 1.8, 3, 0.8, 0.2)(i, j, z, f, 0) * (fbm((i - j) * 0.3, z * 0.1 + i * 0.1, 5) > 0.6 ? 0.76 : 1));
  const pave = mat('#ab9f88', blocks(2.4, 2, 6, 0.82, 0.2));
  const roof = mat('#8f8570', (i, j, z, f) => ((f === 2 ? j : i) * 1.5 % 1 < 0.4 ? 0.8 : 1) * (0.88 + 0.2 * vn(i * 0.4, j * 0.4 + z * 0.1, 3)));
  s.box(2, 0, 0, 96, 80, 1.2, mat('#8a7a58'), mat('#93995a', turf('#84994c', '#b7a26c', '#9a8a66', 5)));
  s.box(8, 6, 1.2, 84, 68, 4, wall, pave);
  s.cut = (i, j, z) => z > 13 && fbm(i * 0.14, j * 0.14, 6) > 0.52; // the outer gallery lost much of its roof
  gallery(s, 10, 8, 5.2, 80, 64, 8, 3.4, wall, roof);
  s.cut = null;
  s.box(20, 15, 5.2, 60, 50, 9, wall, pave, 0.8);
  gallery(s, 22, 17, 14.2, 56, 46, 7, 3, wall, roof);
  s.lathe(50, 40, 14.2, [[21, 0], [20, 12], [20, 14], [0, 14.1]], wall, { seg: 36, warp: (az) => 1 + 0.05 * Math.sign(Math.sin(az * 8)) });
  s.lathe(50, 40, 28, [[12, 0], [11.4, 16], [0, 16.1]], wall, { seg: 30, warp: (az) => 1 + 0.06 * Math.sign(Math.sin(az * 8)) });
  // the forest of towers, rising to the round central one
  const list: [number, number, number, number, number][] = [];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283 + 0.2; list.push([50 + 16 * Math.cos(a), 40 + 16 * Math.sin(a), 28, 3.6, 34 + 5 * rnd(k, 1)]); }
  for (const [i, j] of [[23.5, 18.5], [50, 18.5], [76.5, 18.5], [23.5, 40], [76.5, 40], [23.5, 61.5], [37, 61.5], [63, 61.5], [76.5, 61.5], [50, 61.5]]) list.push([i, j, 14, 3.8, 33 + 6 * rnd(i, j)]);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + 0.5; list.push([50 + 8.4 * Math.cos(a), 40 + 8.4 * Math.sin(a), 44, 3, 28]); }
  list.push([50, 40, 44, 5.4, 58]);
  list.forEach(([i, j, z, r, h], k) => faceTower(s, i, j, z, r, h, k + 2));
  for (const [i, j] of [[50, 72], [90, 40]]) { const f = i === 50; s.box(i - (f ? 6 : 2.4), j - (f ? 2.4 : 6), 5, f ? 12 : 5, f ? 5 : 12, 9, wall, pave); for (let k = 0; k < 4; k++) f ? s.box(47, 74, 0, 6, 5 - k * 1.2, 1.4 * (k + 1), pave) : s.box(92, 37, 0, 5 - k * 1.2, 6, 1.4 * (k + 1), pave); }
  scatter(s, 60, 6, 75, 86, 5, 1.2, wall, 4, 1.4);
  scatter(s, 30, 93, 6, 4, 60, 1.2, wall, 8, 1.4);
  jungle(s, 24, -4, -6, 104, 6, 34, 5);
  jungle(s, 9, -6, 2, 7, 66, 32, 11);
  tree(s, 6, 77, 1, 4.4, 28, 4, JUNGLE); tree(s, 95, 74, 1, 4, 24, 9, JUNGLE);
  return s.done(3, 1);
}
export const angkor = (p: Params): LandmarkSprite => (p.k === 'bayon' ? bayon() : angkorWat());

// ---------------------------------------------------------------- Borobudur and Bagan

export function borobudur(): LandmarkSprite {
  const s = new Scene(76, 76);
  const c = '#8d8575';
  const st = (seed: number): Mat => mat(c, (i, j, z, f) => {
    const n = fbm((i - j) * 0.35, z * 0.15 + (i + j) * 0.12, seed);
    return blocks(1.8, 1.5, seed, 0.78, 0.26)(i, j, z, f, 0) * (n > 0.6 ? 0.8 : n < 0.34 ? 1.14 : 1);
  });
  const wall = st(3), pave = mat('#a09783', blocks(2, 1.8, 5, 0.82, 0.24));
  const bell = mat('#9c927f', (i, j, z) => (Math.abs((((i - j) * 1.3 + z * 0.28) % 1 + 1) % 1 - 0.5) < 0.2 && Math.abs((((j - i) * 1.3 + z * 0.28) % 1 + 1) % 1 - 0.5) < 0.3 ? 0.62 : 1.05));
  const cu = 38;
  // terraces with stepped corners: three overlapping blocks per level
  const level = (z: number, h: number, w: number, top: Mat = pave, m = wall) => { for (const [p, q] of [[w, w - 9], [w - 9, w], [w - 4.5, w - 4.5]]) s.box(cu - p, cu - q, z, 2 * p, 2 * q, h, m, top); };
  const relief = mat(c, (i, j, z, f) => {
    if (f === 0) return 1;
    const u = f === 2 ? j : i, k = Math.floor(u / 2.6), v = u / 2.6 - k;
    const t = wall.t!(i, j, z, f, 0);
    return v < 0.1 ? t * 1.12 : t * (rnd(u * 3, z, k) > 0.62 ? 0.76 : 1);
  });
  level(0, 6, 38, pave, wall);
  const W = [33, 29.4, 25.8, 22.4], H = 9;
  W.forEach((w, k) => {
    const z = 6 + k * H;
    level(z, H, w, pave, relief);
    // balustrade with a niche Buddha and a little stupa on every bay
    const y = z + H;
    for (let q = 0; q < 2; q++)
      for (let u = -w + 9.6; u < w - 9; u += 3.1) {
        const [i, j] = q ? [cu + w - 0.9, cu + u] : [cu + u, cu + w - 0.9];
        if (Math.abs(u) < 2.4) continue;
        s.box(i - (q ? 0.7 : 1.2), j - (q ? 1.2 : 0.7), y - 0.5, q ? 1.4 : 2.4, q ? 2.4 : 1.4, 4.6, mat(c, (x, x2, zz, f) => (f && inArch((f === 2 ? x2 - j : x - i), zz, 0, 0.62, y + 0.4, y + 2.4) ? (Math.abs(f === 2 ? x2 - j : x - i) < 0.32 && zz < y + 2.8 ? 1.1 : 0.5) : 1)));
        s.lathe(i, j, y + 4, [[0.8, 0], [0.85, 1.4], [0.5, 2.6], [0.15, 3], [0, 5]], wall, { seg: 7 });
      }
    for (const [i, j] of [[cu + w - 4.6, cu + w - 4.6], [cu + w - 9, cu + w - 0.9], [cu + w - 0.9, cu + w - 9], [cu - w + 9, cu + w - 0.9], [cu + w - 0.9, cu - w + 9], [cu - w + 4.6, cu + w - 4.6], [cu + w - 4.6, cu - w + 4.6]])
      s.lathe(i, j, y, [[1.1, 0], [1.1, 4], [1.2, 5], [0.7, 7], [0.2, 7.6], [0, 10.5]], wall, { seg: 8 });
  });
  // stairways up the middle of the sides, each under a kala gate
  const T = 6 + 4 * H;
  for (const q of [0, 1]) {
    for (let k = 0; k < 28; k++) { const z = (T * (k + 1)) / 28, o = 38 - (k * 17) / 28; q ? s.box(cu, cu - 1.7, 0, o, 3.4, z, pave) : s.box(cu - 1.7, cu, 0, 3.4, o, z, pave); }
    for (const e of [-2.5, 1.7]) for (let k = 0; k < 7; k++) { const z = (T * (k + 1)) / 7 + 1, o = 38.6 - (k * 17) / 7; q ? s.box(cu, cu + e, 0, o, 0.8, z, wall) : s.box(cu + e, cu, 0, 0.8, o, z, wall); }
    for (const [k, w] of W.entries()) {
      const z = 6 + k * H + H, d = cu + w - 1.6;
      s.cut = (i, j, zz) => inArch(q ? j : i, zz, cu, 1, 0, z + 4);
      q ? s.box(d, cu - 2.4, z, 1.8, 4.8, 9, wall, undefined, 0.3) : s.box(cu - 2.4, d, z, 4.8, 1.8, 9, wall, undefined, 0.3);
      s.cut = null;
    }
  }
  // three round terraces of latticed bells, then the great stupa
  const R3: [number, number, number][] = [[19.6, 32, T], [14.8, 24, T + 4], [10.2, 16, T + 8]];
  s.lathe(cu, cu, T - 1, [[21.4, 0], [21.4, 1.5], [0, 1.6]], pave, { seg: 40 });
  for (const [r, n, z] of R3) {
    s.lathe(cu, cu, z, [[r + 1.3, 0], [r + 1.3, 3.2], [0, 3.3]], wall, { seg: 40 });
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 6.2832 + 0.1, i = cu + r * Math.cos(a), j = cu + r * Math.sin(a);
      s.lathe(i, j, z + 3.2, [[1.6, 0], [1.6, 0.7], [1.45, 0.8], [1.45, 2.4], [1.05, 4.3], [0.5, 5], [0.5, 6], [0.16, 6.2], [0, 8.6]], bell, { seg: 10 });
    }
  }
  s.lathe(cu, cu, T + 11, [[6.4, 0], [6.4, 1.2], [5.6, 1.4], [5.9, 3], [5.7, 8], [4.4, 13], [2.4, 16], [1.7, 16.4], [1.7, 19.6], [1, 20], [0.7, 27], [0, 31]], mat('#959087', (i, j, z) => (Math.floor(z / 1.8) % 2 ? 0.92 : 1.04) * (0.9 + 0.16 * vn((i - j) * 0.5, z * 0.2, 4))), { seg: 26 });
  for (const [i, j, r] of [[2, 73, 2.6], [73, 2, 2.6], [2, 2, 4], [8, -3, 4], [-3, 10, 4], [18, -5, 3.6], [-5, 22, 3.6]]) i > 60 || j > 60 ? tree(s, i, j, 0, r, 13, i, JUNGLE) : palm(s, i, j, 0, 24, i + j);
  return s.done();
}
/** Burmese brick temple: porches, receding terraces and a ribbed spire. */
function pagan(s: Scene, i: number, j: number, w: number, m: Mat, spire: Mat, seed: number, tall = 1) {
  const h = w * ZS * 0.42;
  s.box(i - w * 0.62, j - w * 0.62, 0, w * 1.24, w * 1.24, h * 0.16, m);
  const front = mat('#000000', (x, y, z, f) => {
    const t = m.t!(x, y, z, f, 0), u = f === 2 ? y - j : x - i;
    if (f && inArch(u, z, 0, w * 0.075, h * 0.1, h * 0.42)) return C('#3a2a20');
    if (f && (inArch(u, z, w * 0.3, w * 0.05, h * 0.42, h * 0.58) || inArch(u, z, -w * 0.3, w * 0.05, h * 0.42, h * 0.58))) return C('#4a3428');
    return tint(m.c, t);
  });
  s.box(i - w / 2, j - w / 2, h * 0.16, w, w, h * 0.84, front, m);
  for (const [a, b] of [[0.15, 0.62], [0.62, 0.15]]) { s.box(i - w * a, j - w * b, h * 0.16, w * a * 2, w * b * 2, h * 0.6, front, m); s.roof(i - w * a, j - w * b, h * 0.76, w * a * 2, w * b * 2, h * 0.34, a < b ? 'j' : 'i', m, m); }
  let z = h, r = w * 0.45;
  for (let k = 0; k < 3; k++) {
    const t = w * 0.13 * tall;
    s.box(i - r, j - r, z, 2 * r, 2 * r, t * 1.5, m);
    for (const [p, q] of [[1, 1], [-1, 1], [1, -1]]) s.lathe(i + p * r * 0.88, j + q * r * 0.88, z + t * 1.5, [[w * 0.05, 0], [w * 0.05, w * 0.07], [0, w * 0.26]], m, { seg: 6 });
    z += t * 1.5; r *= 0.78;
  }
  const u = w * 0.2;
  s.box(i - u, j - u, z, 2 * u, 2 * u, w * 0.2, m); z += w * 0.2;
  s.lathe(i, j, z, [[u * 1.02, 0], [u * 1.1, w * 0.16 * tall], [u * 0.8, w * 0.5 * tall], [u * 0.36, w * 0.72 * tall], [u * 0.44, w * 0.76 * tall], [u * 0.14, w * 0.96 * tall], [u * 0.2, w * tall], [0, w * 1.24 * tall]], spire, { seg: 14, warp: (az) => 1 + 0.07 * Math.abs(Math.cos(az * 2)) });
}
export function bagan(): LandmarkSprite {
  const s = new Scene(128, 80);
  const brick = (c: string, seed: number): Mat => mat(c, (i, j, z, f) => blocks(1.3, 1.1, seed, 0.84, 0.2)(i, j, z, f, 0) * (0.84 + 0.28 * fbm((i - j) * 0.35, z * 0.12 + (i + j) * 0.1, seed)));
  const red = [brick('#b5704a', 2), brick('#a9623f', 4), brick('#c07f57', 6)];
  const white = brick('#e6dcc6', 8), gold = mat('#e0b040', (_i, _j, z) => (Math.floor(z / 1.6) % 3 ? 1.04 : 0.84));
  // dry plain with tracks and scrub
  s.field(0, -4, 128, 84, 2, (i, j) => 0.4 + 2 * vn(i * 0.1, j * 0.1, 3), mat('#c9a86c', (i, j) => {
    const p = Math.abs(j - 46 - 7 * Math.sin(i / 15)), q = Math.abs(i - 78 - 5 * Math.sin(j / 11));
    if (p < 1.6 || q < 1.3) return C('#dcc08a', 0.94 + 0.1 * rnd(i * 2, j * 2));
    const n = fbm(i * 0.16, j * 0.16, 4);
    return n > 0.56 ? C('#8f9a4e', 0.86 + 0.24 * rnd(i * 2, j * 2, 3)) : n > 0.48 ? C('#b3a460', 0.92 + 0.12 * rnd(i * 2, j * 2)) : 0.92 + 0.12 * rnd(i * 2, j * 2, 5);
  }), null);
  const big: [number, number, number, Mat, Mat, number][] = [
    [24, 18, 21, red[0], red[0], 0.62], [62, 24, 22, white, gold, 1.05], [104, 20, 17, red[2], red[2], 1], [34, 58, 15, red[2], red[2], 1.1], [98, 58, 18, red[1], red[1], 0.95],
  ];
  // small stupas and shrines fill the plain
  const taken = (i: number, j: number, r: number) => big.some(([a, b, w]) => Math.max(Math.abs(a - i), Math.abs(b - j)) < w * 0.66 + r);
  for (let k = 0; k < 80; k++) {
    const i = 3 + rnd(k, 1, 6) * 122, j = -2 + rnd(k, 2, 6) * 78, w = 3.6 + 4 * rnd(k, 3, 6) ** 2;
    if (taken(i, j, w * 0.7)) continue;
    const m = red[k % 3];
    if (k % 3 === 0) s.lathe(i, j, 0, [[w * 0.6, 0], [w * 0.6, w * 0.4], [w * 0.48, w * 0.5], [w * 0.48, w * 0.9], [w * 0.36, w], [w * 0.4, w * 1.5], [w * 0.26, w * 2.1], [w * 0.14, w * 2.4], [0, w * 3.6]], k % 9 === 0 ? gold : m, { seg: 12 });
    else pagan(s, i, j, w, m, m, k, 0.9);
  }
  for (const [i, j, w, m, sp, t] of big) pagan(s, i, j, w, m, sp, i, t);
  for (let k = 0; k < 90; k++) {
    const i = 2 + rnd(k, 4, 8) * 124, j = -3 + rnd(k, 5, 8) * 81;
    if (!taken(i, j, 2)) k % 7 === 0 ? palm(s, i, j, 1, 17, k) : tree(s, i, j, 1, 1.6 + rnd(k, 6) * 1.4, 7 + 5 * rnd(k, 7), k, k % 3 ? GREEN : JUNGLE);
  }
  return s.done();
}

// ---------------------------------------------------------------- Kailasa

/** South Indian storeyed tower: rows of little shrines on every step, an octagonal cap. */
export function vimana(s: Scene, i: number, j: number, z: number, w: number, tiers: number, th: number, m: Mat, cap = true, b = w) {
  let r = w / 2, q = b / 2;
  for (let k = 0; k < tiers; k++) {
    s.box(i - r, j - q, z, 2 * r, 2 * q, th * 0.62, m);
    s.box(i - r - 0.35, j - q - 0.35, z + th * 0.62, 2 * r + 0.7, 2 * q + 0.7, th * 0.12, m);
    // parapet of miniature shrines
    for (const [len, along] of [[2 * r, 1], [2 * q, 0]] as const) {
      const n = Math.max(2, Math.round(len / 1.9));
      for (let u = 0; u <= n; u++) { const d = -len / 2 + (len * u) / n; const x = along ? i + d * 0.94 : i + r - 0.4, y = along ? j + q - 0.4 : j + d * 0.94; s.lathe(x, y, z + th * 0.72, [[0.62, 0], [0.62, th * 0.16], [0.7, th * 0.2], [0, th * 0.42]], m, { seg: 6 }); }
    }
    z += th * 0.74; const f = 1 - 0.74 / (tiers - k + 0.9); r *= f; q *= b === w ? f : f * 0.96;
  }
  if (!cap) return z;
  s.lathe(i, j, z, [[r * 1.02, 0], [r, th * 0.3], [r * 1.35, th * 0.36], [r * 1.3, th * 0.6], [r * 0.8, th * 1.02], [r * 0.2, th * 1.15], [r * 0.3, th * 1.3], [0, th * 1.6]], m, { seg: 8 });
  return z;
}
export function kailasa(): LandmarkSprite {
  const s = new Scene(90, 76);
  const rock = mat('#8d7f6c', strata(['#8f816d', '#7e715e', '#9d8f79', '#736754'], 4, 7, 0.76));
  const carve = mat('#a5957e', (i, j, z, f) => {
    if (f === 0) return 0.96 + 0.1 * vn(i, j, 4);
    const u = f === 2 ? j : i, n = fbm(u * 0.35, z * 0.08, 5);
    return (Math.floor(z / 1.6) % 4 === 0 ? 0.84 : 1) * ((u * 0.8) % 1 < 0.2 ? 0.86 : 1) * (0.86 + 0.24 * rnd(u * 2.4, z / 1.4, 6)) * (n > 0.62 ? 0.8 : 1);
  });
  const floor = mat('#9b8d77', worn(3, 0.24)), dark = mat('#3f362b', worn(2, 0.2));
  const rim = (k: number) => 92 + 12 * vn(k * 0.14, 1, 5) + 6 * vn(k * 0.4, 2, 5);
  // hillside the court was sunk into: sheer cut faces, scrub on top
  s.field(-8, -8, 98, 18, 1.5, (i, j) => (rim(i) + 1.2 * Math.max(-9, -j) * -1 + 4 * vn(i * 0.3, j * 0.3, 2)) * (i > 88 ? 0.9 : 1), mat('#8d9a58', turf('#7f944a', '#b0a366', '#8d7f6c', 4)), rock);
  s.field(-8, 9, 17, 66, 1.5, (i, j) => (rim(j + 40) * smooth(78, 50, j) ** 0.5 + 4 * vn(i * 0.3, j * 0.3, 2)), mat('#8d9a58', turf('#7f944a', '#b0a366', '#8d7f6c', 6)), rock);
  s.box(9, 10, 0, 81, 66, 1.5, rock, floor);
  // galleries hewn into the cliff behind the temple, several storeys deep
  for (const [z, h] of [[4, 15], [24, 14], [44, 12]]) {
    for (let i = 14; i < 86; i += 4.6) { s.box(i, 9.6, z, 3.3, 0.7, h, dark); s.box(i + 3.3, 9.6, z, 1.3, 1.2, h, carve); }
    s.box(12, 9.6, z + h, 76, 1.8, 2, carve);
    if (z < 40) for (let j = 14; j < 62; j += 4.6) { s.box(8.4, j, z, 0.9, 3.3, h, dark); s.box(8.4, j + 3.3, z, 1.5, 1.3, h, carve); }
    if (z < 40) s.box(8.4, 12, z + h, 2.2, 52, 2, carve);
  }
  // the temple: a plinth carried by a frieze of elephants
  const cu = 41;
  s.box(20, cu - 12.5, 1.5, 38, 25, 6, carve); s.box(21, cu - 11.5, 7.5, 36, 23, 10, carve);
  const el = mat('#b3a48c', worn(6, 0.2));
  const elephant = (i: number, j: number, k: number, d: 'i' | 'j') => {
    const f = (a: number, b: number): [number, number] => (d === 'j' ? [i + b * k, j + a * k] : [i + a * k, j + b * k]);
    const [bi, bj] = f(0, 0); s.box(bi - (d === 'j' ? 1.3 : 1.7) * k, bj - (d === 'j' ? 1.7 : 1.3) * k, 1.5 + 2.6 * k, (d === 'j' ? 2.6 : 3.4) * k, (d === 'j' ? 3.4 : 2.6) * k, 6.6 * k, el, undefined, 0.6 * k);
    const [hi, hj] = f(1.5, 0); s.box(hi - 0.9 * k, hj - 0.9 * k, 1.5 + 4 * k, 1.8 * k, 1.8 * k, 5.6 * k, el, undefined, 0.4 * k);
    const [ti, tj] = f(2.3, 0); s.lathe(ti, tj, 1.5, [[0.3 * k, 0], [0.34 * k, 3 * k], [0.5 * k, 6.4 * k]], el, { seg: 7 });
    for (const [a, b] of [[-0.8, -0.8], [-0.8, 0.8], [0.9, -0.8], [0.9, 0.8]]) { const [x, y] = f(a, b); s.cyl(x, y, 1.5, 0.5 * k, 4.5 * k, el, 0.5 * k, 7); }
  };
  for (let k = 0; k < 10; k++) elephant(22 + k * 3.7, cu + 12, 0.9, 'j');
  for (let k = 0; k < 6; k++) elephant(57.4, cu - 9 + k * 3.7, 0.9, 'i');
  s.box(20, cu - 12.8, 17.5, 38, 25.6, 1.8, carve);
  // pillared hall and the shrine tower
  const z = 19.3;
  s.box(36, cu - 9.4, z, 19, 18.8, 15, mat('#a5957e', (i, j, zz, f, fr) => (f && zz > z + 4 && zz < z + 11 && ((f === 2 ? j : i) * 0.4) % 1 < 0.34 ? 0.5 : carve.t!(i, j, zz, f, fr))));
  s.box(35.2, cu - 10.2, z + 15, 20.6, 20.4, 2.4, carve);
  s.lathe(45.5, cu, z + 17.4, [[7.4, 0], [7, 1], [6.2, 1.1], [5.8, 2.4], [3.4, 2.5], [2.6, 4], [0, 4.6]], carve, { seg: 28 });
  for (const j of [cu + 11, cu - 13.4]) s.box(42, j - 1.4, z, 6, 4, 12, carve);
  s.box(55, cu - 3, z, 5, 6, 11, mat('#a5957e', (_i, j, zz, f) => (f === 2 && Math.abs(j - cu) < 1.4 && zz < z + 8 ? C('#3a3026') : 1)));
  vimana(s, 28, cu, z, 16, 4, 15, carve);
  for (const [i, j] of [[21.6, cu + 10.4], [34.6, cu + 10.6], [21.6, cu - 10.4]]) vimana(s, i, j, z, 4, 2, 7, carve);
  // bridge to the Nandi pavilion and the gateway screen
  s.box(58, cu - 1.6, 13, 6, 3.2, 3, carve);
  s.box(63, cu - 5, 1.5, 10, 10, 15, carve); s.box(64, cu - 4, 16.5, 8, 8, 10, mat('#a5957e', (_i, j, zz, f) => (f && zz < 25 && Math.abs((f === 2 ? j - cu : _i - 68)) < 1.8 ? C('#3a3026') : 1))); s.box(63.2, cu - 4.8, 26.5, 9.6, 9.6, 2, carve);
  s.lathe(68, cu, 28.5, [[2.6, 0], [2, 3], [0, 5]], carve, { seg: 8 });
  s.cut = (i, j, zz) => i > 78 && inArch(j, zz, cu, 2, 0, 9);
  s.box(79, 14, 1.5, 4, 48, 15, carve); s.box(78, cu - 7, 1.5, 6, 14, 24, carve);
  s.cut = null;
  s.box(77.4, cu - 7.6, 25.5, 7.2, 15.2, 2, carve);
  // pair of victory pillars and the free-standing elephants
  for (const j of [cu + 15.5, cu - 17]) {
    s.box(65.4, j - 1.8, 1.5, 3.6, 3.6, 9, carve); s.box(65.9, j - 1.3, 10.5, 2.6, 2.6, 30, carve, undefined, 0.35);
    s.box(65.6, j - 1.6, 40.5, 3.2, 3.2, 2, carve); s.lathe(67.2, j, 42.5, [[1, 0], [1.3, 2], [0.4, 5], [0.7, 7], [0, 11]], carve, { seg: 8 });
  }
  elephant(74, cu + 18, 2, 'j'); elephant(74, cu - 16, 1.9, 'i');
  scatter(s, 14, 12, 68, 70, 6, 1.5, rock, 5, 0.7);
  return s.done();
}

// ---------------------------------------------------------------- Wat Rong Khun, Ulun Danu, Tanah Lot

export function whiteTemple(): LandmarkSprite {
  const s = new Scene(80, 64);
  const w = '#f4f6f8';
  const lace = mat(w, (i, j, z, f) => (f && rnd((f === 2 ? j : i) * 2.6, z * 0.9, 4) > 0.72 ? 0.86 : 1.02));
  const flash = mat(w, (i, j, z, f, fr) => { const n = rnd((f === 2 ? j : i) * 3 + fr * 7, z * 1.2, 6); return n > 0.95 ? C('#ffffff') : n > 0.86 ? C('#b9d9ea') : f && (z * 0.8) % 1 < 0.2 ? 0.86 : 1; }, { anim: true });
  const tile = mat('#eef1f4', (i, j, z, f, fr) => { const u = f === 2 ? j : i; const n = rnd(u * 2 + fr * 5, z * 0.8, 3); return n > 0.975 ? C('#ffffff') : ((u * 1.2) % 1 < 0.22 ? 0.88 : 1) * ((z / 1.7) % 1 < 0.28 ? 0.86 : 1); }, { anim: true });
  // pool with fish, white parapet round it
  s.box(0, 0, 0, 80, 64, 1.6, mat('#dfe3e6', blocks(1.6, 3)), mat('#a9c46c', turf('#86ab54', '#a4bd6a', '#dfe3e6', 3)));
  s.box(1, 33, 1.6, 78, 30, 0.3, water('#7fb4c4', 4));
  for (const [i, j, a, b] of [[0, 32, 80, 1], [0, 63, 80, 1], [0, 32, 1, 32], [79, 32, 1, 32]]) s.box(i, j, 1.6, a, b, 2.4, lace);
  for (let k = 0; k < 21; k++) for (const j of [63.5]) s.lathe(k * 4, j, 4, [[0.5, 0], [0.7, 1], [0, 4.4]], lace, { seg: 6 });
  // ubosot on its plinth, front toward the pool
  const cu = 40;
  s.box(cu - 15, 2, 1.6, 30, 31, 4, lace); s.box(cu - 13.6, 3, 5.6, 27.2, 29, 3, lace);
  const z = 8.6;
  const body = mat(w, (i, j, zz, f) => {
    const u = f === 2 ? j - 16 : i - cu;
    if (f === 2 && zz > z + 5 && zz < z + 14 && Math.abs(((u + 50) % 5.2) - 2.6) < 0.7) return C('#8fa9bb');
    if (f === 1 && inArch(u, zz, 0, 2.2, z, z + 11)) return C('#5b6c7c');
    return f && rnd((f === 2 ? j : i) * 2.6, zz * 0.9, 4) > 0.8 ? 0.88 : 1.02;
  });
  s.box(cu - 8.5, 5, z, 17, 24, 17, body); s.box(cu - 12, 9, z, 24, 14, 12, body);
  for (const i of [-10.6, -6.4, 6.4, 10.6]) s.cyl(cu + i, 30.4, z, 0.7, 15, lace, 0.6, 9);
  /** Swept gable roof along Y with flame ends and a chofa at the tip. */
  const thai = (j0: number, j1: number, hw: number, zb: number, h: number) => {
    const row = (t: number, q: number): [number, number] => [cu + q * hw * (1 - t), zb + h * t ** 1.45];
    for (const q of [-1, 1]) for (let k = 0; k < 6; k++) { const [a, za] = row(k / 6, q), [b, zc] = row((k + 1) / 6, q); s.face([[a, j0, za], [a, j1, za], [b, j1, zc], [b, j0, zc]], tile); }
    for (let k = 0; k < 6; k++) { const [a, za] = row(k / 6, 1), [b, zc] = row((k + 1) / 6, 1); s.face([[2 * cu - a, j1 - 0.4, za], [a, j1 - 0.4, za], [b, j1 - 0.4, zc], [2 * cu - b, j1 - 0.4, zc]], flash); }
    for (const q of [-1, 1]) {
      for (let k = 0; k < 9; k++) { const [a, za] = row(k / 9, q); s.lathe(a, j1, za - 0.4, [[0.45, 0], [0.5, 1.4], [0, 4.6]], lace, { seg: 5 }); }
      const [a, za] = row(0, q); for (let t = 0; t < 4; t++) s.box(a + q * t * 0.5 - 0.3, j1 - 0.3, za + t * 1.2 - 1, 0.8, 0.7, 2, lace);
    }
    for (let t = 0; t < 6; t++) s.box(cu - 0.35, j1 - 0.2 + Math.sin(t * 0.7) * 1.3, zb + h - 1 + t * 1.9, 0.7, 0.7, 2.4, lace);
    for (let j = j0; j < j1 - 1; j += 1.6) s.lathe(cu, j, zb + h - 0.5, [[0.35, 0], [0.4, 0.8], [0, 2.8]], lace, { seg: 5 });
  };
  thai(6, 23, 13.4, z + 11, 12); thai(4, 27, 9.6, z + 16, 15); thai(7, 30, 7.4, z + 20, 17); thai(10, 32.4, 5.4, z + 25, 17);
  // white spires at the corners
  const spire = (i: number, j: number, h: number, r = 1.5) => s.lathe(i, j, 1.6, [[r * 1.4, 0], [r * 1.4, 3], [r, 3.4], [r * 0.9, h * 0.35], [r * 1.2, h * 0.38], [r * 0.7, h * 0.52], [r * 0.85, h * 0.55], [r * 0.4, h * 0.7], [r * 0.5, h * 0.73], [0, h]], lace, { seg: 9 });
  for (const [i, j, h] of [[cu - 17, 30, 32], [cu + 17, 30, 32], [cu + 17, 5, 30], [cu - 17, 5, 30]]) spire(i, j, h);
  // the bridge over the pit of reaching hands
  for (let k = 0; k < 28; k++) { const j = 33 + k, y = 5.5 + 4.6 * Math.sin((k / 27) * Math.PI); s.box(cu - 2.6, j, 1.6, 5.2, 1.05, y, lace); for (const q of [-2.9, 2.3]) s.box(cu + q, j, 1.6 + y, 0.6, 1.05, k % 2 ? 2.8 : 2, lace); }
  for (const q of [-1, 1]) { spire(cu + q * 5.4, 61, 26, 1.1); for (let t = 0; t < 7; t++) s.blob(cu + q * (4.6 + 2 * Math.sin(t * 0.9)), 59 - t * 0.5, 5 + t * 3, 0.9 - t * 0.06, 2.2, lace, t, 0.1); }
  for (let k = 0; k < 70; k++) {
    const i = cu + (rnd(k, 1) < 0.5 ? -1 : 1) * (4.4 + 8.4 * rnd(k, 2)), j = 41 + 16 * rnd(k, 3), h = 3.4 + 3 * rnd(k, 4);
    s.cyl(i, j, 1.6, 0.28, h, lace, 0.22, 5); s.box(i - 0.35, j - 0.2, 1.6 + h, 0.7, 0.4, 1.3, lace);
  }
  for (const [i, j, r] of [[8, 6, 3.2], [5, 18, 2.8], [72, 7, 3.4], [75, 20, 2.8], [14, 25, 2]]) tree(s, i, j, 1.6, r, 14, i, GREEN);
  for (const i of [20, 60]) { s.lathe(i, 24, 1.6, [[3, 0], [3, 2], [2.4, 2.2], [2.4, 9], [0, 9.1]], lace, { seg: 8 }); s.lathe(i, 24, 10.6, [[3.6, 0], [2, 4], [2.2, 5], [0.7, 9], [0, 15]], tile, { seg: 8 }); }
  return s.done(3, 2, (ctx, gx, gy, f) => {
    for (let k = 0; k < 9; k++) { const i = 6 + ((k * 23 + f * 1.3) % 68), j = 38 + ((k * 7) % 22); if (Math.abs(i - cu) > 14) px(ctx, gx + 2 * (i - j), gy + i + j - 2, 2, 1, k % 2 ? '#f0a04a' : '#f6f2ea'); }
  });
}
const THATCH = mat('#4c443c', (i, j, z) => (Math.floor(z * 1.1) % 2 ? 0.86 : 1.06) * (0.86 + 0.3 * rnd((i - j) * 3, z, 3)));
const REDBRICK = mat('#b0603f', (i, j, z, f) => blocks(1.4, 1.2, 4, 0.82, 0.2)(i, j, z, f, 0));
const GILT = mat('#dcae48', (i, j, z, f) => (rnd((f === 2 ? j : i) * 3, z * 1.2, 5) > 0.6 ? 0.74 : 1.06));
const TUFF = mat('#8d887c', blocks(1.6, 1.4, 5, 0.78, 0.2));
/** Balinese meru: a timber shrine under an odd number of black thatched roofs. */
function pagoda(s: Scene, i: number, j: number, z: number, w: number, tiers: number, gap: number) {
  s.box(i - w * 0.72, j - w * 0.72, z, w * 1.44, w * 1.44, 3, TUFF); s.box(i - w * 0.56, j - w * 0.56, z + 3, w * 1.12, w * 1.12, 3, REDBRICK);
  const y = z + 6;
  s.box(i - w * 0.34, j - w * 0.34, y, w * 0.68, w * 0.68, 8, GILT);
  for (const [a, b] of [[-1, 1], [1, 1], [1, -1]]) s.box(i + a * w * 0.44 - 0.25, j + b * w * 0.44 - 0.25, y, 0.5, 0.5, 8, mat('#8f4a2c'));
  for (let k = 0; k < tiers; k++) {
    const r = w * (0.86 - (0.52 * k) / Math.max(1, tiers - 1)), q = y + 8 + k * gap;
    s.box(i - r * 0.4, j - r * 0.4, q, r * 0.8, r * 0.8, gap, GILT);
    s.box(i - r, j - r, q, 2 * r, 2 * r, 1, THATCH);
    s.box(i - r, j - r, q + 1, 2 * r, 2 * r, gap * 0.82, THATCH, undefined, r * 0.56);
  }
  const t = y + 8 + tiers * gap;
  s.box(i - w * 0.2, j - w * 0.2, t - gap * 0.3, w * 0.4, w * 0.4, 3.6, THATCH, undefined, w * 0.18);
  s.lathe(i, j, t + 2, [[0.35, 0], [0.6, 1.4], [0.2, 2.6], [0, 5]], mat('#e2b84a'), { seg: 6 });
}
/** Split gate: two mirrored halves of a carved tower. */
function candi(s: Scene, i: number, j: number, z: number, h: number, m = TUFF) {
  for (const q of [-1, 1]) for (let k = 0; k < 5; k++) { const w = 3.6 * (1 - k / 6), x = q < 0 ? i - 1.2 - w : i + 1.2; s.box(x, j - w * 0.35, z + (h * k) / 5, w, w * 0.7, h / 5 + 0.2, m); }
}
function boat(s: Scene, i: number, j: number, c: string) {
  const m = mat(c), g: V3[][] = [];
  for (const [z, w, l] of [[0, 0.5, 4.4], [1.4, 1, 5], [2.8, 1.15, 5.4]]) g.unshift(Array.from({ length: 11 }, (_, k) => { const t = (k / 10) * 2 - 1; return [i + t * l, j + w * Math.sqrt(1 - t * t * 0.96), z + 1.6 * t ** 4] as V3; }));
  s.sheet(g, m, false, true, true);
  s.sheet(g.map((r) => r.map(([a, b, z]) => [a, 2 * j - b, z] as V3)), m, false, false, true);
  s.box(i - 3.8, j - 0.8, 1.2, 7.6, 1.6, 0.3, mat('#8a6a48')); s.box(i - 1.8, j - 0.9, 2.2, 0.8, 1.8, 0.5, mat('#e8dcc4')); s.box(i + 1.4, j - 0.9, 2.2, 0.8, 1.8, 0.5, mat('#e8dcc4'));
}
export function meru(p: Params): LandmarkSprite {
  const s = new Scene(50, 50);
  if (p.k === 'tanahLot') {
    // sea stack with an undercut foot, the shrines on its green top, surf all round
    const top = 44, rock = mat('#6f675b', strata(['#756c5f', '#625a4e', '#847a6a', '#574f45'], 5, 4, 0.74));
    const out = (az: number, z: number) => 1 + 0.16 * Math.sin(az * 3 + 1) + 0.2 * (vn(az * 2.6 + 9, z * 0.05, 3) - 0.5) + 0.12 * (vn(az * 7 + 9, z * 0.16, 6) - 0.5);
    const prof: [number, number][] = []; for (let k = 0; k <= 16; k++) { const t = k / 16; prof.push([21.5 - 2.6 * Math.sin(Math.min(1, t * 3) * Math.PI) - 5 * t ** 3, top * t]); }
    s.lathe(25, 25, 0, prof, rock, { seg: 64, warp: out });
    s.field(3, 3, 44, 44, 1.2, (i, j) => { const a = Math.atan2(j - 25, i - 25) + (j < 25 ? 6.2832 : 0), d = Math.hypot(i - 25, j - 25) / (16.7 * out(a, top)); return d > 1.04 ? -9 : top - 1 + 3 * vn(i * 0.3, j * 0.3, 4) - 5 * smooth(0.7, 1.04, d); }, mat('#6f9446', turf('#5f8a3c', '#8f9a52', '#7a7060', 5)), null);
    s.field(-7, -7, 64, 64, 1.2, (i, j) => { const d = Math.hypot(i - 25, j - 25); return 5 * vn(i * 0.35, j * 0.35, 8) + 4 * smooth(31, 21, d) - 4.6 - 5 * smooth(28, 32, d); }, mat('#5d574d', (i, j) => 0.86 + 0.3 * rnd(i * 2, j * 2)), null);
    const wall = mat('#8d887c', blocks(1.5, 1.3, 7));
    s.box(16, 14, top, 18, 21, 3, wall, mat('#a39a88', blocks(2, 2, 3)));
    pagoda(s, 21, 20, top + 3, 7, 5, 6.4); pagoda(s, 30, 18, top + 3, 5.4, 3, 5.4); pagoda(s, 29.5, 28.5, top + 3, 4.6, 1, 6); pagoda(s, 20, 30, top + 3, 4.6, 1, 6);
    candi(s, 25, 35.4, top, 13);
    for (const [i, j, r] of [[14, 27, 3], [35, 30, 3], [36, 21, 2.6], [15, 19, 2.6], [25, 13, 3], [31, 36, 2]]) tree(s, i, j, top - 1, r, 13, i, JUNGLE);
    for (let k = 0; k < 24; k++) s.blob(12 + rnd(k, 1) * 26, 12 + rnd(k, 2) * 26, top + 1, 1, 2.6, JUNGLE[k % 4], k);
    // steps cut into the flank, foot of the priests' path
    for (let k = 0; k < 13; k++) s.box(31 - k * 0.35, 42.5 - k * 0.42, 0, 3, 2.4, (k + 1) * 3.4, mat('#9a917f', worn(k, 0.2)));
    return s.done(2, 1, (ctx, gx, gy, f) => {
      for (let k = 0; k < 90; k++) {
        const a = (k / 90) * 3.6 - 0.95 + 0.0, r = 29 + 3 * rnd(k, 1) + (f ? 1.2 : 0), i = 25 + r * Math.cos(a), j = 25 + r * Math.sin(a);
        px(ctx, gx + 2 * (i - j), gy + i + j, 2 + 3 * rnd(k, f, 3), 0.5 + (k % 3 === 0 ? 0.5 : 0), k % 4 ? '#eaf6fa' : '#bfe0ea');
      }
    });
  }
  // Ulun Danu Bratan: two walled islets in the crater lake, the taller with eleven roofs
  const islet = (i: number, j: number, r: number) => {
    s.lathe(i, j, 0, [[r + 1.2, 0], [r + 0.5, 3], [r, 3.1], [r, 5.6], [r - 0.7, 5.7], [r - 0.7, 4.4], [0, 4.5]], mat('#8d887c', (x, y, z, f) => (f === 0 && z < 5 ? tint(C('#6f9a48'), 0.86 + 0.26 * rnd(x * 2, y * 2)) : blocks(1.5, 1.3, 4, 0.76, 0.24)((x - y) * 0.7, 0, z, 1, 0))), { seg: 32 });
    for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.283; k % 2 ? s.blob(i + (r - 1.6) * Math.cos(a), j + (r - 1.6) * Math.sin(a), 6, 0.9, 2.4, k % 6 === 1 ? mat('#d8553f') : k % 6 === 3 ? mat('#e3b53c') : GREEN[k % 4], k) : s.lathe(i + (r - 0.3) * Math.cos(a), j + (r - 0.3) * Math.sin(a), 5.6, [[0.5, 0], [0.5, 1.6], [0, 3.6]], TUFF, { seg: 6 }); }
    scatter(s, 26, i - r - 2.5, j - r - 2.5, 2 * r + 4, 2 * r + 4, 0, mat('#6d675c'), i, 1);
  };
  islet(17, 18, 13); islet(38, 35, 9.5);
  pagoda(s, 17, 18, 4.5, 9, 11, 6.6);
  candi(s, 17, 29, 4.5, 11);
  pagoda(s, 38, 35, 4.5, 7, 3, 7);
  s.box(26, 26, 0, 8, 2.4, 3.4, TUFF);
  // ceremonial parasols
  const shade2 = (i: number, j: number, c: string) => { s.cyl(i, j, 4.5, 0.16, 15, mat('#d9c27a'), 0.16, 5); s.lathe(i, j, 17, [[1.9, 0], [1.9, 1.4], [0, 4]], mat(c), { seg: 12 }); };
  shade2(11, 27, '#f2f2ee'); shade2(24, 26, '#e2b53a'); shade2(32, 40, '#f2f2ee'); shade2(43, 41, '#d8553f');
  tree(s, 9, 12, 4.4, 2.2, 10, 3, GREEN); tree(s, 44, 29.5, 4.4, 1.8, 9, 5, GREEN);
  boat(s, 40, 8, '#c4452f'); boat(s, 8, 43, '#2f78a8'); boat(s, 20, 47.5, '#e0b13c');
  return s.done(2, 1, (ctx, gx, gy, f) => {
    // ripples round the islets
    for (const [ci, cj, r] of [[17, 18, 15.6], [38, 35, 12]]) for (let k = 0; k < 40; k++) { if ((k + f * 2) % 4 > 1) continue; const a = (k / 40) * 6.283, i = ci + (r + f * 0.7) * Math.cos(a), j = cj + (r + f * 0.7) * Math.sin(a); if (Math.sin(a) + Math.cos(a) > -0.3) px(ctx, gx + 2 * (i - j), gy + i + j, 3, 0.5, '#cfe9f2'); }
  });
}

// ---------------------------------------------------------------- Sigiriya

export function sigiriya(): LandmarkSprite {
  const s = new Scene(80, 80);
  const ci = 36, cj = 34, H = 138;
  const rock = mat('#a5663f', (i, j, z, f) => {
    // long dark water stains over orange gneiss
    const a = Math.atan2(j - cj, i - ci), n = vn(a * 9 + 20, z * 0.012, 3), m = vn(a * 30 + 50, z * 0.03, 5);
    const c = n > 0.62 ? C('#6b5042') : n > 0.5 ? C('#8d5b3e') : m > 0.72 ? C('#c98a5c') : C('#ab6c45');
    return tint(c, Math.round((0.86 + 0.26 * fbm(a * 16 + 30, z * 0.09, 7)) * (f === 0 ? 1.06 : 1) * 18) / 18);
  });
  // plan of a few broad faces, each leaning its own way: [azimuth, distance, lean outward to the top]
  const sides: [number, number, number][] = [[0.12, 1.02, 0.1], [0.98, 0.9, -0.1], [1.75, 0.98, 0.16], [2.7, 1.12, 0.02], [3.7, 1, 0], [4.7, 0.95, 0], [5.55, 1.08, -0.06]];
  const out = (az: number, z: number) => {
    const t = z / H, u = Math.abs(az - Math.PI);
    let q = 1.26 + 0.05 * Math.sin(t * 7);
    for (const [a, d, l] of sides) { const c = Math.cos(az - a); if (c > 0.35) q = Math.min(q, (d + l * (t - 0.4)) / c); }
    // slabs have come away: the rock steps back above slanting ledges
    const w = t * 4.2 + 1.5 * vn(u * 1.3 + 3, 1, 8), k = Math.floor(w);
    q += 0.075 * (0.5 - (w - k)) * smooth(0.16, 0.3, t) * (0.4 + rnd(k, Math.floor(u * 1.7), 3)) * smooth(1, 0.94, t);
    return q + 0.12 * (vn(u * 2.2 + 3, z * 0.02, 4) - 0.5) + 0.07 * (vn(u * 7 + 3, z * 0.05, 9) - 0.5);
  };
  const prof: [number, number][] = [];
  for (let k = 0; k <= 34; k++) { const t = k / 34; prof.push([31 - 9 * smooth(0, 0.28, t) + 2.4 * smooth(0.35, 0.85, t) - 2 * smooth(0.95, 1, t), H * t]); }
  // skirt of forest and boulders round the foot
  const foot = (i: number, j: number) => { const d = Math.hypot(i - ci, j - cj); return 26 * smooth(46, 22, d) + 5 * fbm(i * 0.2, j * 0.2, 3) - 3.4 - 6 * smooth(74, 82, Math.max(i, j)) - 6 * smooth(43, 49, d); };
  s.field(-9, -9, 90, 90, 1.5, foot, mat('#7d9a4e', turf('#66893f', '#a3994f', '#9c8a68', 4)), null);
  s.lathe(ci, cj, 0, prof, rock, { seg: 72, warp: out });
  // summit: stepped palace foundations, the pool and trees
  const rim = Array.from({ length: 361 }, (_, k) => 22.4 * out((k / 360) * 6.2832, H));
  const rad = (i: number, j: number) => { const x = i - ci, y = j - cj, a = Math.atan2(y, x) * 57.29; return Math.sqrt(x * x + y * y) / rim[(a < 0 ? a + 360 : a) | 0]; };
  // the top falls away from the palace mound in uneven, half buried terraces
  const top = (i: number, j: number) => {
    const d = rad(i, j), n = vn(i * 0.16, j * 0.16, 6);
    const w = 5 * smooth(1.02, 0.12, Math.hypot((i - 29) / 24, (j - 27) / 21) + 0.3 * (n - 0.5)), k = Math.floor(w);
    return H - 3 + 2.4 * smooth(1, 0.82, d) + 3.4 * (k + smooth(0.62, 0.9, w - k)) + 1.1 * vn(i * 0.5, j * 0.5, 2);
  };
  const brick = mat('#b78766', blocks(1.5, 1.4, 5, 0.78, 0.24)), grass = turf('#7f9c4a', '#b5a865', '#a5663f', 7);
  s.cut = (i, j) => rad(i, j) > 1;
  s.field(6, 4, 62, 62, 0.9, top, mat('#87a050', (i, j, z, f) => (f ? brick.t!(i, j, z, f, 0) * (vn(i * 0.4, j * 0.4, 3) > 0.62 ? 0.8 : 1) : vn(i * 0.35 + 5, j * 0.35, 8) > 0.72 ? C('#c08d62', 0.9 + 0.16 * rnd(i * 2, j * 2)) : grass(i, j, z, 0, 0))), null);
  // stubs of brick walls, broken to different heights
  s.cut = (i, j, z) => z > H + 26 || z > top(i, j) + 0.8 + 4.4 * vn(i * 0.45, j * 0.45, 12) || rad(i, j) > 0.86;
  for (const [i, j, a, b] of [[26, 24, 13, 1], [26, 24, 1, 9], [32, 18, 1, 13], [20, 33, 15, 1], [38, 27, 1, 12], [28, 39, 14, 1], [28, 33, 1, 7], [43, 36, 10, 1], [47, 25, 1, 12], [34, 45, 11, 1], [20, 40, 1, 9]]) s.box(i, j, H - 2, a, b, 26, brick);
  s.cut = null;
  s.box(38.4, 38, H - 3, 9, 6.4, 5.4, brick); s.box(39.2, 38.8, H - 3, 7.4, 4.8, 5.6, water('#4f8a80'));
  for (const [i, j] of [[24, 48], [51, 31], [33, 52], [49, 47], [19, 34], [44, 19], [36, 34], [55, 40]]) if (rad(i, j) < 0.95) tree(s, i, j, top(i, j) - 0.6, 1.5 + rnd(i, j) * 1.3, 7 + 5 * rnd(j, i), i, JUNGLE);
  for (let k = 0; k < 34; k++) { const a = rnd(k, 3, 5) * 6.283, q = 21 * out(a, H) * (0.93 + 0.08 * rnd(k, 4)), i = ci + q * Math.cos(a), j = cj + q * Math.sin(a); s.blob(i, j, H - 1 + rnd(k, 5) * 2, 0.9 + rnd(k, 6), 2.4, JUNGLE[k % 4], k); }
  // Mirror Wall and the gallery of the frescoes along the west face, iron stairs above
  const ledge = mat('#d99a62', worn(4, 0.14));
  for (let k = 0; k < 40; k++) { const a = 1.25 + (k / 40) * 1.25, z = 48 + k * 0.26, r = 22.2 * out(a, z) + 2.2; s.box(ci + r * Math.cos(a) - 0.7, cj + r * Math.sin(a) - 0.7, z, 1.6, 1.6, 7, ledge); }
  const iron = mat('#cfd3d0');
  const flight = (a0: number, z0: number, a1: number, z1: number) => { const n = 26; for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n, z = z0 + ((z1 - z0) * k) / n, r = 22.4 * out(a, z) + 2; s.box(ci + r * Math.cos(a) - 0.6, cj + r * Math.sin(a) - 0.6, z, 1.3, 1.3, 0.8, iron); if (k % 3 === 0) s.box(ci + (r + 0.5) * Math.cos(a), cj + (r + 0.5) * Math.sin(a), z, 0.25, 0.25, 4, iron); } };
  // Lion Gate terrace: two huge brick paws either side of the stair
  const ta = 0.42, tr = 27, li = ci + tr * Math.cos(ta), lj = cj + tr * Math.sin(ta), lz = 44;
  s.box(li - 9, lj - 9, 0, 18, 18, lz, mat('#a98566', blocks(2.4, 2, 8, 0.78, 0.24)), mat('#c9ab82', worn(5, 0.16)), 1);
  const paw = mat('#c79468', blocks(1.5, 1.4, 6, 0.82, 0.18));
  for (const q of [-4.6, 4.6]) {
    s.box(li - 4, lj + q - 2, lz, 7.4, 4, 9, paw, undefined, 0.8);
    for (const e of [-1.35, 0, 1.35]) s.lathe(li + 3.6, lj + q + e, lz, [[0.95, 0], [1, 2.6], [0.6, 5.4], [0, 6]], paw, { seg: 8 });
  }
  for (let k = 0; k < 9; k++) s.box(li - 6 - k * 0.3, lj - 1.8, lz, 8 - k * 0.8, 3.6, (k + 1) * 2, ledge);
  flight(0.36, 62, 0.95, 98); flight(0.95, 98, 0.45, H + 2); flight(1.2, 14, 1.35, 48);
  // garden pools and the forest
  for (const [i, j] of [[16, 71], [29, 71], [42, 71]]) { s.box(i, j, 0, 10, 7, 2.6, brick); s.box(i + 1, j + 1, 0, 8, 5, 2.8, water('#5b978c', i)); }
  for (let k = 0; k < 120; k++) {
    const a = rnd(k, 1, 4) * 6.283, d = 33 + 13 * rnd(k, 2, 4), i = ci + d * Math.cos(a), j = cj + d * Math.sin(a);
    if (i < -7 || j < -7 || i > 78 || j > 69 || (Math.abs(i - li) < 11 && Math.abs(j - lj) < 11)) continue;
    k % 9 === 0 ? palm(s, i, j, Math.max(0, foot(i, j) - 1), 18, k) : tree(s, i, j, Math.max(0, foot(i, j) - 1), 2.4 + 1.5 * rnd(k, 3), 13 + 6 * rnd(k, 4), k, JUNGLE);
  }
  return s.done();
}

// ---------------------------------------------------------------- stepwells

/** Ground round an opening: gives the rim its thickness and shades the pit. */
function rimField(s: Scene, i: number, j: number, a: number, b: number, hole: (i: number, j: number) => boolean, m: Mat, z = 0.3) {
  s.cut = (x, y) => hole(x, y);
  s.quad([i, j, z], [i + a, j, z], [i + a, j + b, z], [i, j + b, z], [0, 0, 1], m);
  s.cut = null;
}
function chandBaori(): LandmarkSprite {
  const s = new Scene(76, 76);
  const c = '#c9a86f', o = 5, w = 66, N = 13, D = 8.2, run = 2.05;
  const wall = mat(c, blocks(2.05, 1.9, 3, 0.84, 0.16)), tread = mat('#dcbf88', worn(4, 0.14)), stair = mat('#d3b27a', (_i, _j, z, f) => (f === 0 || (z * 1.0 + 400) % 1.6 < 0.8 ? 1.06 : 0.8));
  s.pit = (i, j) => i > o && j > o && i < o + w && j < o + w;
  rimField(s, 0, 0, 76, 76, s.pit, mat('#d8bd8c', blocks(3, 3.4, 5, 0.86, 0.14)));
  for (let k = 0; k < N; k++) {
    // each storey: a wall, a ledge, and pairs of little stairs that meet at the top
    const e = o + k * run, z1 = -k * D, z0 = z1 - D, L = w - 2 * k * run, far = e + L;
    s.quad([e, e, z0], [e, far, z0], [e, far, z1], [e, e, z1], [1, 0, 0], wall);
    s.quad([e, e, z0], [far, e, z0], [far, e, z1], [e, e, z1], [0, 1, 0], wall);
    s.quad([e, e, z0], [e + run, e, z0], [e + run, far, z0], [e, far, z0], [0, 0, 1], tread);
    s.quad([e, e, z0], [far, e, z0], [far, e + run, z0], [e, e + run, z0], [0, 0, 1], tread);
    s.quad([e, far, z0], [far, far, z0], [far, far - run, z0], [e, far - run, z0], [0, 0, 1], tread);
    s.quad([far, e, z0], [far, far, z0], [far - run, far, z0], [far - run, e, z0], [0, 0, 1], tread);
    const u = 5.2, n = Math.floor((L - 2 * run) / u), pad = (L - n * u) / 2;
    for (let q = 0; q < n; q++) {
      const m = e + pad + (q + 0.5) * u, h = u / 2 - 0.15, d = run * 0.62;
      for (let side = 0; side < 2; side++) {
        if (side && Math.abs(m - 38) < 13 - k * 0.2) continue; // the palace side
        for (let t = 0; t < 6; t++) {
          const a = h * (1 - t / 6), y = z0 + (D * (t + 1)) / 6;
          side ? s.box(m - a, e, z0, 2 * a, d, y - z0, stair) : s.box(e, m - a, z0, d, 2 * a, y - z0, stair);
        }
      }
    }
  }
  const e = o + N * run, L = w - 2 * N * run;
  s.box(e, e, -N * D - 2, L, L, 1.4, water('#4c7d54', 3));
  // the arcaded palace built into the fourth side, stacked above the water
  const pal = mat('#cfae78', blocks(2.4, 2, 7, 0.86, 0.14));
  for (let k = 0; k < 4; k++) {
    const z = -84 + k * 21, y = o + (3 - k) * 3.2, a = 24 - (3 - k) * 1.6;
    arcade(s, 38 - a / 2, o - 1, z, a, y - o + 4.4, 21, pal, { step: a / 5, w: 1.25, spring: 11, from: 3, deep: 1.6, dark: mat('#5b442c', worn(3, 0.2)) });
    s.box(38 - a / 2 - 0.6, o - 1, z + 19.6, a + 1.2, y - o + 5.2, 1.6, tread);
    for (const q of [-a * 0.3, a * 0.3]) { s.box(38 + q - 1.6, y + 3, z + 8, 3.2, 2, 7, pal); s.dome(38 + q, y + 4.2, z + 15, 1.7, 3.6, pal, { sj: 0.7 }); }
  }
  // galleries round the rim and the pavilion above the palace
  arcade(s, 2, 0, 0, 72, 4, 14, pal, { step: 4, w: 1.2, spring: 7.4, dark: mat('#6b5236', worn(3, 0.2)) });
  arcade(s, 0, 2, 0, 4, 72, 14, pal, { step: 4, w: 1.2, spring: 7.4, dark: mat('#6b5236', worn(3, 0.2)) });
  arcade(s, 28, -1, 14, 20, 5.4, 14, pal, { step: 4, w: 1.2, spring: 7.6 });
  for (const i of [30, 38, 46]) s.dome(i, 1.8, 28, 2.4, 6, pal);
  for (const [i, j] of [[2, 2], [73, 2], [2, 73]]) { s.cyl(i, j, 14, 1.8, 1, pal); for (let k = 0; k < 6; k++) s.cyl(i + 1.4 * Math.cos(k * 1.05), j + 1.4 * Math.sin(k * 1.05), 15, 0.25, 6, pal, 0.25, 5); s.dome(i, j, 21, 2, 5, pal); }
  // low parapet on the near sides
  s.box(2, 73.4, 0, 72, 1.4, 4, pal); s.box(73.4, 2, 0, 1.4, 72, 4, pal);
  return s.done(2, 1);
}
function raniKiVav(): LandmarkSprite {
  const s = new Scene(76, 76);
  const c = '#cba473';
  const j0 = 16, j1 = 62, i0 = 3, i1 = 74;
  const figure = mat(c, (i, j, z, f) => {
    // tiers of niches with gods and dancers between carved mouldings
    const u = (f === 2 ? j : i) / 2.3, k = Math.floor(u), v = Math.abs(u - k - 0.5) * 2, r = 12.6, y = ((z % r) + r) % r;
    if (y < 1.4 || y > 11.2) return y < 0.6 ? 0.76 : (u * 5) % 1 < 0.4 ? 0.88 : 1.06;
    if (v > 0.78) return 1.1;
    const t = (y - 1.6) / 9, body = t < 0.44 ? 0.24 + 0.1 * Math.sin(t * 9 + k) : t < 0.74 ? 0.34 : t < 0.95 ? 0.2 : 0;
    return v < body + 0.02 ? 1.08 : v < body + 0.2 ? 0.58 : 0.78 + 0.14 * rnd(u * 7, z, 3);
  });
  const wall = mat(c, blocks(2, 2, 3, 0.84, 0.16)), tread = mat('#d8b684', blocks(2, 2.4, 5, 0.88, 0.12));
  const lawn = mat('#8fa455', turf('#86a04c', '#b3a560', '#cba473', 4));
  s.pit = (i, j) => i > i0 && i < i1 && j > j0 && j < j1;
  rimField(s, 0, 0, 76, 76, s.pit, lawn);
  s.box(0, j0 - 2.4, 0, 76, 2.4, 1.6, tread); s.box(0, j1, 0, 76, 2.4, 1.6, tread); s.box(0, j0, 0, i0, j1 - j0, 1.6, tread);
  // side walls step back in terraces as they go down; the floor drops from the entrance to the well
  const T = 5, step = 2.4, L = 12.6;
  const floor = (i: number) => -63 * smooth(74, 27, i);
  for (let k = 0; k < T; k++) {
    const y = j0 + k * step, z1 = k ? -k * L : 0, z0 = z1 - L;
    s.quad([i0, y, z0], [i1, y, z0], [i1, y, z1], [i0, y, z1], [0, 1, 0], figure);
    s.quad([i0 + k * 1.6, j0, z0], [i0 + k * 1.6, j1, z0], [i0 + k * 1.6, j1, z1], [i0 + k * 1.6, j0, z1], [1, 0, 0], figure);
    if (k === T - 1) break; // the lowest wall stands in the water
    const q = j1 - k * step;
    s.quad([i0, y, z0], [i1, y, z0], [i1, y + step, z0], [i0, y + step, z0], [0, 0, 1], tread);
    s.quad([i0, q - step, z0], [i1, q - step, z0], [i1, q, z0], [i0, q, z0], [0, 0, 1], tread);
    s.quad([i0 + k * 1.6, j0, z0], [i0 + (k + 1) * 1.6, j0, z0], [i0 + (k + 1) * 1.6, j1, z0], [i0 + k * 1.6, j1, z0], [0, 0, 1], tread);
  }
  // the long flight of steps
  const n = 52;
  for (let k = 0; k < n; k++) { const i = i1 - (k * (i1 - 27)) / n, d = (i1 - 27) / n, z = floor(i); s.quad([i - d, j0, z], [i, j0, z], [i, j1, z], [i - d, j1, z], [0, 0, 1], tread); s.quad([i, j0, z], [i, j1, z], [i, j1, floor(i + d)], [i, j0, floor(i + d)], [1, 0, 0], wall); }
  s.quad([i0, j0, -54], [30, j0, -54], [30, j1, -54], [i0, j1, -54], [0, 0, 1], water('#4c8a6c', 2));
  // open pavilions bridge the stair on carved pillars; the upper storeys have fallen, so the well lies open
  const pil = mat('#d6b281', (_i, _j, z) => (((z % 5) + 5) % 5 < 1 ? 0.78 : 1.04));
  const deck = (i: number, k: number, w: number, gone: (j: number) => boolean) => {
    const z = -(k + 1) * L, a = j0 + k * step, b = j1 - k * step, y0 = Math.max(z, floor(i + w / 2));
    s.cut = (_x, y) => gone(y + 0.8 * vn(_x * 0.9, 1, k));
    s.box(i - w / 2, a, z + L - 2.2, w, b - a, 2.2, tread);
    s.cut = null;
    for (let j = a + 2; j < b; j += 5.4) for (const e of [0.3, w - 1.2]) {
      const x = i - w / 2 + e, cutOff = gone(j) || gone(j + 1);
      s.box(x, j, y0, 0.9, 0.9, cutOff ? 3 + 5 * rnd(j, k) : z + L - 2.2 - y0, pil);
      if (!cutOff) s.box(x - 0.4, j - 0.4, z + L - 4.2, 1.7, 1.7, 2, pil);
    }
  };
  for (let k = 1; k < 5; k++) deck(35, k, 5, (j) => j > [0, 32, 38, 46, 99][k]);
  for (let k = 2; k < 4; k++) deck(51, k, 5, (j) => k === 2 && j > 41);
  for (const [i, j, r] of [[8, 6, 4], [24, 5, 3.4], [44, 7, 4], [64, 5, 3.6], [6, 71, 3], [38, 71, 2.6], [68, 71, 3]]) tree(s, i, j, 0, r, 14, i, GREEN);
  return s.done(2, 1);
}
function regaleira(): LandmarkSprite {
  const s = new Scene(76, 76);
  const ci = 39, cj = 39, R = 21, pitch = 26, D = 5 * pitch;
  const moss = (u: number, z: number, k = 0.6): number => fbm(u * 0.3, z * 0.09, 5) + (z + D) / D * 0.12 > k ? 1 : 0;
  const stone = mat('#a39a86', (i, j, z, f) => { const u = Math.atan2(j - cj, i - ci) * R; const t = blocks(3, 2.4, 3, 0.78, 0.22)(u, 0, z + 400, 1, 0); return moss(u, z) ? tint(C('#72854a'), t) : t * (f === 0 ? 1.05 : 1); });
  const deep = mat('#4c473c', worn(4, 0.3)), step = mat('#b5ac97', worn(5, 0.2));
  s.pit = (i, j) => Math.hypot(i - ci, j - cj) < R + 0.4;
  // mossy garden slope round the mouth, boulders and camellias
  const land = (i: number, j: number) => { const d = Math.hypot(i - ci, j - cj); return d < R + 3 ? -2 : (7 + 6 * fbm(i * 0.15, j * 0.15, 4)) * smooth(R + 3, R + 9, d) * smooth(-2, 5, Math.min(i, j, 78 - i, 78 - j)) * (i + j > 86 ? 0.35 : 1) + 0.4; };
  s.cut = s.pit;
  s.field(-1, -1, 78, 78, 1.5, land, mat('#6b8a42', turf('#5f8239', '#86944c', '#8a8270', 3)), null);
  s.cut = null;
  rimField(s, 5, 5, 68, 68, s.pit, mat('#a59b85', blocks(3, 2.4, 5, 0.8, 0.2)), 0.5);
  // the spiral: each turn of the ramp is an arcade on slim columns, sunk behind the shaft wall
  const seg = 72, turns = 5;
  const lift = (a: number) => (a / 6.2832) * pitch;
  const ring = (r: number, z0: number, z1: number, m: Mat, hole: boolean) => {
    const bays = 16;
    s.cut = hole ? (i, j, z) => {
      const a = (Math.atan2(j - cj, i - ci) + 6.2832) % 6.2832, y = ((((z - lift(a)) % pitch) + pitch) % pitch), u = ((a / 6.2832) * bays) % 1 - 0.5;
      return inArch(u * ((2 * Math.PI * R) / bays), y, 0, 3.1, 7, 13.5);
    } : null;
    s.lathe(ci, cj, 0, [[r, z0], [r, z1]], m, { seg, open: true });
    s.cut = null;
  };
  ring(R + 5, -D, 0, deep, false);
  for (let t = 0; t < turns; t++) {
    const inner: V3[] = [], outer: V3[] = [], rail: V3[] = [];
    for (let k = 0; k <= seg; k++) { const a = (k / seg) * 6.2832, z = -D + t * pitch + lift(a) + 6; const c = Math.cos(a), d = Math.sin(a); inner.push([ci + R * c, cj + R * d, z]); outer.push([ci + (R + 5) * c, cj + (R + 5) * d, z]); rail.push([ci + (R - 0.6) * c, cj + (R - 0.6) * d, z - 5]); }
    s.sheet([outer, inner], mat('#b5ac97', (i, j) => (((Math.atan2(j - cj, i - ci) * 12) % 1) + 1) % 1 < 0.3 ? 0.76 : 1), false, false, true);
    s.sheet([inner.map(([i, j, z]) => [i - (i - ci) * 0.03, j - (j - cj) * 0.03, z + 1] as V3), rail], step, false, false, true);
  }
  ring(R, -D, 0.5, stone, true);
  // column shafts between the arches
  for (let k = 0; k < 16; k++) { const a = ((k) / 16) * 6.2832 + 0.0; if (Math.cos(a) + Math.sin(a) > 0.6) continue; s.cyl(ci + (R - 0.25) * Math.cos(a), cj + (R - 0.25) * Math.sin(a), -D, 0.62, D, stone, 0.62, 8); }
  s.lathe(ci, cj, -D, [[R, 0], [0, 0.1]], mat('#c8bda4', (i, j) => {
    // compass rose over a cross on the floor
    const x = i - ci, y = j - cj, d = Math.hypot(x, y), a = Math.atan2(y, x), star = (0.34 + 0.66 * Math.abs(((a / 0.7854 + 80) % 1) - 0.5) * 2) * 13;
    return d < star ? C('#9d4d3c') : d < 14.5 && d > 13.4 ? 0.7 : 1;
  }), { seg: 30 });
  // parapet of rough boulders, trees leaning over
  for (let k = 0; k < 80; k++) { const a = (k / 46) * 6.2832, r = R + 1.6 + rnd(k, 1); const back = Math.cos(a) + Math.sin(a) < 0.4; s.blob(ci + r * Math.cos(a), cj + r * Math.sin(a), 1 + rnd(k, 3) * 2, 1.5 + rnd(k, 2) * 0.8, back ? 6 + 3 * rnd(k, 4) : 2.6, mat('#8b8371', (i, j, z) => (vn(i * 0.8, j * 0.8 + z * 0.3, k) > 0.56 ? C('#6d8344') : 0.9 + 0.2 * rnd(i * 2, z, k))), k, 0.3); }
  for (const [i, j, r, h] of [[8, 10, 5, 34], [22, 4, 4.4, 28], [4, 28, 4.6, 30], [40, 5, 4, 26], [5, 48, 4, 26], [58, 6, 4, 24], [6, 66, 4, 22], [70, 12, 3.4, 20], [70, 69, 3, 14], [14, 72, 3, 16], [72, 34, 3, 16]]) tree(s, i, j, Math.max(0, land(i, j) - 1), r, h, i + j, JUNGLE);
  for (let k = 0; k < 40; k++) { const a = rnd(k, 7) * 6.283, d = 27 + rnd(k, 8) * 9, i = ci + d * Math.cos(a), j = cj + d * Math.sin(a); s.blob(i, j, land(i, j) + 1.4, 1.3, 3.4, k % 5 === 0 ? mat('#c96a86') : GREEN[k % 4], k); }
  return s.done(2, 1);
}
export function stepwell(p: Params): LandmarkSprite {
  return p.k === 'regaleira' ? regaleira() : p.style === 'chand' ? chandBaori() : raniKiVav();
}
