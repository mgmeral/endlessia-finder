/**
 * Zeugma Mosaic Museum (Gaziantep): the museum hall seen from above. Big Roman floor mosaics lie in
 * sunken frames with guilloche and meander borders and figural centres, visitors walk raised
 * boardwalks round them, the famous "Gypsy Girl" portrait hangs on its own dark wall, and fragments
 * of the villas' red-painted walls, columns and the bronze Mars stand at the back.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import { drawText } from '../../assets/procedural/font';
import { free, head, limb, metal, nude, pose } from '../real/modern-figure';
import { along, cloudy, meshProp, mix, mul, worn, type Mat, type Mesh, type Paint, type V3 } from '../real/modern-mesh';

const TAU = Math.PI * 2;
const fl = Math.floor;
const FLOOR = 3;
const T = { cream: 0xeadcbc, ochre: 0xc98f45, terra: 0xa84e34, black: 0x35302c, blue: 0x54758c, sky: 0x8fabb8, green: 0x6d8557, gold: 0xd9ab4c, rose: 0xcf8d74, skin: 0xddb08a, tan: 0xb98360 };

/** A picture in tesserae: x across and y up from the centre, in steps; returns a colour. */
type Picture = (x: number, y: number, a: number, b: number) => number;

/** Bust `s` high centred on (0, 0): face, curls, eyes, and shoulders in a cloak. Returns -1 outside. */
function bust(x: number, y: number, s: number, cloak: number, beard: boolean, side: number): number {
  const u = x / s, v = y / s;
  const face = (u / 0.23) ** 2 + ((v - 0.1) / 0.3) ** 2;
  if (face < 1) {
    if (Math.abs(v - 0.15) < 0.035 && Math.abs(Math.abs(u) - 0.095) < 0.05) return T.black;
    if (Math.abs(v - 0.225) < 0.022 && Math.abs(Math.abs(u) - 0.1) < 0.075) return 0x6b4a32;
    if (Math.abs(u - side * 0.03) < 0.022 && v > 0.01 && v < 0.17) return T.tan;
    if (Math.abs(v + 0.065) < 0.022 && Math.abs(u) < 0.075) return T.terra;
    if (beard && v < -0.02 + Math.abs(u) * 0.5) return fl(u * 22 + v * 9) & 1 ? 0x7d8a86 : 0xaab3aa;
    return u * side < -0.07 ? T.tan : T.skin;
  }
  const curl = 0.055 * Math.sin(Math.atan2(v - 0.12, u) * 9);
  if ((u / 0.36) ** 2 + ((v - 0.17) / 0.38) ** 2 < 1 + curl * 4) return beard ? (fl(Math.atan2(v, u) * 7) & 1 ? 0x72807d : 0x9aa59f) : fl(Math.atan2(v, u) * 7) & 1 ? 0x5a3a26 : 0x7c5234;
  if (Math.abs(u) < 0.1 && v < 0 && v > -0.3) return T.tan;
  if (v < -0.2 && v > -0.56 && Math.abs(u) < 0.56 - (v + 0.56) * 0.75) return (fl((u + v * side * 0.6) * 13) & 1) === 0 ? mul(cloak, 0.78) : cloak;
  return -1;
}
/** Dolphin or fish `l` long at (cx, cy), `d` = heading. */
function fish(x: number, y: number, cx: number, cy: number, l: number, d: number): number {
  const u = ((x - cx) * d) / l, v = (y - cy) / l - 0.12 * Math.cos(u * 3);
  if (u > -0.42 && u < 0.5 && Math.abs(v) < 0.15 * Math.cos(u * 2.7)) return u > 0.3 && Math.abs(v - 0.02) < 0.03 ? T.black : v < -0.02 ? T.cream : 0x4e6470;
  if (u > -0.62 && u <= -0.4 && Math.abs(v) < (-0.3 - u) * 0.7) return T.terra;
  return -1;
}

const PICTURES: Picture[] = [
  // shield of spinning scales round a bust of Dionysus
  (x, y, a, b) => {
    const R = Math.min(a, b) / 2, r = Math.hypot(x, y) / R;
    if (r < 0.36) { const c = bust(x, y - 0.1, R * 0.62, 0x8c4a6a, false, 1); return c >= 0 ? c : 0x3f5550; }
    if (r < 0.41) return T.gold;
    if (r < 0.92) {
      const k = Math.log(r) * 3.4, t = (Math.atan2(y, x) / TAU) * 14;
      const p = ((t + k * 1.6) % 1 + 1) % 1, q = ((t - k * 1.6) % 1 + 1) % 1;
      const n = (fl(k * 1.6 + t) + fl(t - k * 1.6) + 80) % 4;
      return p < 0.12 || q < 0.12 ? T.black : [T.terra, T.cream, T.ochre, T.blue][n];
    }
    if (r < 0.97) return T.black;
    // vine scrolls and cups in the corners and at the ends
    const w = Math.sin(x * 1.3) * 1.5, d = Math.abs(Math.abs(y) - R * 0.55 - w * 0.6);
    return d < 0.24 ? T.green : Math.hypot(((Math.abs(x) + 0.6) % 2.4) - 1.2, Math.abs(y) - R * 0.55 + w * 0.5) < 0.42 ? 0x7c4468 : T.cream;
  },
  // tumbling cubes in three marbles
  (x, y) => {
    const s = 2.5, v = y / (s * 0.75), r = fl(v), u = x / s + (r & 1) * 0.5, k = fl(u);
    const p = Math.abs(u - k - 0.5) * 2, q = v - r;
    if (p < 0.06 && q < 0.66) return T.black;
    if (q > 1 - (1 - p) * 0.34 || q < 0.34 * p - 0.02) return (r + (q < 0.5 ? 1 : 0)) % 3 === 0 ? T.gold : T.cream;
    return u - k < 0.5 ? T.terra : 0x5b4a40;
  },
  // Oceanus and Tethys among fish, on a glittering sea
  (x, y, a) => {
    const s = 11.5;
    for (const k of [-1, 1]) {
      const c = bust(x - k * a * 0.2, y + 0.6, s, k < 0 ? 0x5e7a55 : 0xb5603f, k < 0, -k);
      if (c >= 0) return c;
      // crab-claw horns of the sea god, wings on the brow of Tethys
      if (Math.abs(Math.abs(x - k * a * 0.2) - 1.9 - (y - 4) * 0.25) < 0.4 && y > 3.6 && y < 5.6) return k < 0 ? T.terra : T.cream;
    }
    for (const [cx, cy, d] of [[-a * 0.42, 3.4, 1], [a * 0.42, 3.2, -1], [0, -3.8, 1], [0.3, 4.2, -1], [-a * 0.42, -4, 1], [a * 0.42, -4, -1]]) {
      const c = fish(x, y, cx, cy, 3.4, d);
      if (c >= 0) return c;
    }
    const w = y * 1.25 + Math.sin(x * 1.5) * 0.45;
    return w - fl(w) < 0.24 && h2(fl(x / 1.7), fl(w), 3) % 3 ? 0xd4dccb : 0x6f97a3;
  },
  // eight-lozenge stars with squares between
  (x, y) => {
    const s = 6.6;
    const u = ((x % s) + s * 1.5) % s - s / 2, v = ((y % s) + s * 1.5) % s - s / 2;
    const p = Math.abs(u), q = Math.abs(v), hi = Math.max(p, q), lo = Math.min(p, q);
    if (p + q > s * 0.68) { const e = s - p - q; return e < 0.65 ? T.gold : e < 1.2 ? T.terra : e < 1.9 ? T.cream : T.black; }
    if (lo < 0.12 || Math.abs(hi - lo) < 0.17) return T.cream;
    if (hi < 2.2 + lo * 0.4 && hi + lo < 3.3) return (p > q) === u * v > 0 ? T.blue : T.terra;
    return hi + lo < 3.6 ? T.black : T.cream;
  },
  // Poseidon's sea horses: dolphins either side of a medallion
  (x, y, a, b) => {
    const r = Math.hypot(x, y);
    const R = b * 0.46;
    if (r < R - 0.7) { const c = bust(x, y + 0.2, R * 1.75, 0x3f6d80, true, 1); return c >= 0 ? c : 0xb86a48; }
    if (r < R) return fl((Math.atan2(y, x) / TAU) * 26) & 1 ? T.black : T.gold;
    for (const k of [-1, 1]) {
      const c = fish(x, y, k * a * 0.28, 0.6, 7.5, -k);
      if (c >= 0) return c;
      const e = fish(x, y, k * a * 0.43, -1.6, 4, k);
      if (e >= 0) return e;
    }
    const w = y * 1.1 + Math.sin(x * 1.2 + 1) * 0.5;
    return w - fl(w) < 0.2 ? T.blue : 0xcfdccb;
  },
];

/** One floor mosaic: `band` picks the border (0 guilloche, 1 Greek key, 2 running wave) round a picture. */
function mosaic(m: Mesh, i0: number, j0: number, a: number, b: number, kind: number, band: number) {
  m.box(i0 - 1.2, j0 - 1.2, FLOOR - 0.5, a + 2.4, b + 2.4, 1.1, '#8a8378', '#b9b1a3');
  const paint: Paint = (q) => {
    const i = q.i - i0, j = q.j - j0;
    const di = Math.min(i, a - i), dj = Math.min(j, b - j), e = Math.min(di, dj);
    const run = di < dj ? j : i;
    const n = h2(fl(q.i * 4), fl(q.j * 4), kind) % 9; // tessera-to-tessera variation
    let c: number;
    if (e < 0.35) c = T.cream;
    else if (e < 0.75) c = T.black;
    else if (e < 3.1) {
      const v = (e - 0.75) / 2.35;
      if (band === 0) {
        // guilloche: two strands plaited on black
        const s = Math.sin(run * 1.7) * 0.27, o = Math.cos(run * 0.85) > 0;
        const p = Math.abs(v - 0.5 - s), r = Math.abs(v - 0.5 + s);
        const top = o ? p : r, low = o ? r : p;
        c = top < 0.15 ? (top < 0.05 ? T.cream : o ? T.terra : T.blue) : low < 0.15 ? (low < 0.05 ? T.cream : o ? T.blue : T.terra) : T.black;
      } else if (band === 1) {
        // Greek key
        const u = (((run / 2.9) % 1) + 1) % 1;
        const hit = v < 0.16 || (u < 0.17 && v < 1) || (v > 0.8 && u < 0.72) || (u > 0.55 && u < 0.72 && v > 0.38) || (v > 0.36 && v < 0.54 && u > 0.33 && u < 0.72);
        c = hit ? T.black : T.cream;
      } else {
        const u = (((run / 2) % 1) + 1) % 1;
        c = v < 0.35 + 0.45 * Math.sin(u * Math.PI) ** 1.5 && Math.hypot(u - 0.68, (v - 0.52) * 1.1) > 0.17 ? T.blue : T.cream;
      }
    } else if (e < 3.45) c = T.black;
    else if (e < 4) c = T.terra;
    else c = PICTURES[kind](i - a / 2, b / 2 - j, a - 8, b - 8);
    // lost patches filled with plain plaster, as excavated
    const gone = cloudy(q.i * 0.19 + kind * 7, q.j * 0.19, 21) + 0.13 * cloudy(q.i * 1.3, q.j * 1.3, 5);
    if (gone > 0.985 && e < 7) return mul(0xcbbd9f, 1 + (n - 4) * 0.008);
    return mul(c, 0.95 + n * 0.013);
  };
  m.face([[i0, j0, FLOOR + 0.62], [i0 + a, j0, FLOOR + 0.62], [i0 + a, j0 + b, FLOOR + 0.62], [i0, j0 + b, FLOOR + 0.62]], { c: paint, fill: 0.25 });
}

/** The "Gypsy Girl": the surviving fragment, set in plaster on its own dark wall under spotlights. */
const gypsy: Paint = (q) => {
  // x to the viewer's right, y up, both from the bridge of the nose, in units of the panel's half height
  const x = (q.u - 0.5) * 2.36, y = (q.v - 0.5) * 2 - 0.08;
  const n = h2(fl(q.u * 34), fl(q.v * 62), 9) % 9;
  const tess = (c: number) => mul(c, 0.93 + n * 0.017);
  const rim = 0.92 + 0.13 * Math.sin(Math.atan2(y, x) * 5 + 1) + 0.05 * Math.sin(Math.atan2(y, x) * 13);
  if (Math.hypot(x * 1.02, y) > rim) return mul(0xc9b795, 0.95 + cloudy(q.u * 9, q.v * 9, 2) * 0.1);
  const fx = x + 0.03, face = (fx / 0.4) ** 2 + ((y + 0.06) / 0.58) ** 2;
  if (face < 1) {
    for (const k of [-1, 1]) {
      const ex = fx - k * 0.17 - 0.01, ey = y - 0.08;
      if (Math.abs(ey - 0.13 + ex * ex * 2.2) < 0.03 && Math.abs(ex) < 0.15) return tess(0x5b3c28);
      const lid = (ex / 0.125) ** 2 + (ey / 0.072) ** 2;
      if (lid < 1) return tess(Math.hypot(ex - 0.025, ey) < 0.056 ? (ex > 0.03 && ey > 0.015 ? 0xf4ecdc : 0x2a201c) : 0xf1e6d2);
      if (lid < 1.6) return tess(0x7a4f38);
    }
    if (Math.abs(fx - 0.035) < 0.02 && y > -0.2 && y < 0.05) return tess(0xb07a5a);
    if (Math.abs(y + 0.21) < 0.022 && Math.abs(fx - 0.01) < 0.075) return tess(0x9a6248);
    if (Math.abs(y + 0.35) < 0.035 && Math.abs(fx) < 0.12 - Math.abs(y + 0.35)) return tess(y > -0.35 ? 0xa3503f : 0xc4705a);
    return tess(fx < -0.2 ? 0xb9835f : fx < -0.06 ? 0xd2a07a : fx > 0.27 ? 0xcf9c78 : 0xe5bd99);
  }
  if (Math.abs(x) > 0.38 && Math.abs(x) < 0.47 && y < -0.16 && y > -0.34) return tess(T.gold); // earrings
  // kerchief over wild curls, a leaf at the temple
  if (y > 0.36 && Math.hypot(x, y - 0.12) < 0.6 && y > 0.5 - Math.abs(x) * 0.42) return tess(fl((x + y * 0.4) * 16) & 1 ? 0xb06a3c : 0xc98a4e);
  const t = Math.atan2(y, x), r = Math.hypot(x, y * 0.92);
  if (r < 0.66 + 0.07 * Math.sin(t * 8) && y > -0.52) return tess(Math.sin(t * 15 + r * 26) > 0.25 ? 0x7d5234 : 0x3d2a20);
  if (y < -0.52 && Math.abs(x) < 0.9) return tess(fl((x * 0.8 + y) * 13) & 1 ? 0x8f5b3e : 0xb98455);
  return tess(n % 3 ? 0x56695f : 0x475850);
};

/** Marble column with a leafy capital, whole or broken off at height h. */
function column(m: Mesh, i: number, j: number, h: number, broken: boolean) {
  const mar: Mat = { fill: 0.1, c: (q) => mul(0xe3dac9, ((q.u * 14) % 1 < 0.3 ? 0.84 : 1) * (0.95 + cloudy(q.u * 5, q.z * 0.2, i) * 0.1)) };
  m.box(i - 2.6, j - 2.6, FLOOR, 5.2, 5.2, 2, '#cfc5b3', '#e2d9c8');
  m.lathe(i, j, [[2.3, FLOOR + 2], [2.35, FLOOR + 3], [1.9, FLOOR + 3.6], [2.1, FLOOR + 4.4], [1.65, FLOOR + 5]], '#dcd2c0', 22);
  if (broken) {
    m.surf(22, 1, (u, v) => { const a = u * TAU; return [i + Math.cos(a) * 1.6, j + Math.sin(a) * 1.6, v ? FLOOR + h + 2.4 * Math.sin(a * 2 + i) + Math.sin(a * 5) : FLOOR + 5]; }, mar, true);
    m.surf(22, 1, (u, v) => { const a = u * TAU; return [i + Math.cos(a) * 1.6 * (1 - v), j + Math.sin(a) * 1.6 * (1 - v), FLOOR + h + (1 - v) * (2.4 * Math.sin(a * 2 + i) + Math.sin(a * 5))]; }, '#d6ccba', true);
    return;
  }
  m.lathe(i, j, [[1.6, FLOOR + 5], [1.4, FLOOR + h]], mar, 22);
  m.lathe(i, j, [[1.6, FLOOR + h], [1.6, FLOOR + h + 1], [1.5, FLOOR + h + 1], [2, FLOOR + h + 4], [1.8, FLOOR + h + 4], [2.7, FLOOR + h + 7.5]], (q) => mul(0xe0d5c0, (q.u * 9 + (q.v > 0.5 ? 0.5 : 0)) % 1 < 0.25 ? 0.7 : 1), 24);
  m.box(i - 2.4, j - 2.4, FLOOR + h + 7.5, 4.8, 4.8, 1.5, '#e4dbca');
}

/** Villa wall fragment with red fresco panels and painted figures, its top broken. */
function fresco(m: Mesh, i: number, j: number, a: number, h: number, seed: number) {
  const top = (x: number) => h - 5 * cloudy(x * 0.28, 1, seed) - (x < 3 ? (3 - x) * 1.6 : 0);
  const face: Paint = (q) => {
    const x = q.i - i, z = q.z - FLOOR, p = ((x - 1) % 7 + 7) % 7;
    const c = 0.94 + cloudy(x * 0.6, z * 0.25, seed) * 0.12;
    if (cloudy(x * 0.35, z * 0.16, seed + 4) > 0.86) return mul(0xcdbd9e, c); // lost plaster
    if (z < 4.5) return mul(fl(x * 0.6) % 2 ? 0x54483f : 0x6a5b4d, c);
    if (z < 5.5 || p < 0.5) return mul(0xe2cb98, c);
    if (p < 1.3 || p > 6.7) return mul(0x33443f, c);
    if (z < 7 || z > h - 6) return mul(0x8f3526, c);
    const u = p - 4, v = (z - 7) / (h - 13);
    // a painted figure in the middle of each panel
    if (Math.hypot(u * 1.5, (v - 0.86) * 9) < 0.85) return mul(0xd9a67e, c);
    if (v > 0.12 && v < 0.78 && Math.abs(u) < 1.15 - v * 0.75 + 0.2 * Math.sin(v * 9)) return mul(fl(u * 3 + 9) % 2 ? 0xd8c79f : 0x7f9a8a, c);
    return mul(0xb8452e, c);
  };
  m.surf(fl(a * 1.5), 1, (u, v) => [i + u * a, j + 2, FLOOR + (v ? top(u * a) : 0)], face);
  m.surf(fl(a * 1.5), 1, (u, v) => [i + u * a, j + 2 - v * 2, FLOOR + top(u * a)], '#d2c4a6');
  m.face([[i + a, j, FLOOR], [i + a, j + 2, FLOOR], [i + a, j + 2, FLOOR + top(a)], [i + a, j, FLOOR + top(a)]], '#c3b392');
}

export function zeugma(_p: Params): LandmarkSprite {
  return meshProp(110, 80, (m) => {
    // polished limestone floor in large slabs
    m.box(0, 0, 0, 110, 80, FLOOR, '#b3a78f', (q) => {
      const a = q.i / 7, b = q.j / 7, k = fl(a), r = fl(b);
      return mul(0xddd2bd, a - k < 0.05 || b - r < 0.05 ? 0.9 : 0.985 + (h2(k, r, 2) % 4) * 0.012 + (cloudy(q.i * 0.3, q.j * 0.3, 7) - 0.5) * 0.05);
    });
    // back walls: honed stone panels, slit windows, the name in dark metal letters
    const name = new Set<number>();
    drawText((x, y) => name.add(y * 100 + x), 0, 0, 'ZEUGMA', '#000000', 1);
    const L = 2.1, x0 = 32, zTop = 60;
    const slit = (s: number, z: number) => z > 17 && z < 47 && s > 8 && (s - 8) % 9 < 1.7;
    const wall: Paint = (q) => {
      const s = along(q), z = q.z, r = fl(z / 9.5), k = fl(s / 9 + (r & 1) * 0.5);
      if (q.nz > 0.8) return 0xd8cbb0;
      if (q.nj > 0.5) {
        const u = fl((s - x0) / (L * 0.72)), v = fl((zTop - z) / L);
        if (u >= 0 && u < 40 && v >= 0 && v < 5 && name.has(v * 100 + u)) return 0x4b3d30;
      }
      if (z > 12 && z < 13) return 0xa39274;
      if (slit(s, z)) return (s - 8) % 9 < 0.4 || z > 46.2 ? 0x9b8d74 : mix(0x86b0c8, 0xe2eff4, cloudy(s * 0.2, z * 0.09, 3));
      const joint = z - r * 9.5 < 0.5 || (s / 9 + (r & 1) * 0.5 - k) * 9 < 0.3;
      return mul(0xcdbc9a, (joint ? 0.88 : 0.97 + (h2(k, r, 5) % 5) * 0.015) * (0.98 + cloudy(s * 0.2, z * 0.06, 9) * 0.05));
    };
    m.box(0, 0, FLOOR, 110, 4, 61, wall, wall);
    m.box(0, 4, FLOOR, 4, 76, 61, wall, wall, wall);
    m.box(0, 0, FLOOR + 61, 110, 4.8, 2, '#c5b595', '#e0d4bb');
    m.box(0, 4.8, FLOOR + 61, 4.8, 75.2, 2, '#c5b595', '#e0d4bb');
    // a geometric panel lifted from its floor onto the left wall
    m.box(4, 24, 16, 1, 38, 28, '#6b6257');
    m.face([[5.06, 61.4, 16.6], [5.06, 24.6, 16.6], [5.06, 24.6, 43.4], [5.06, 61.4, 43.4]], (q) => {
      const x = q.j - 43, y = (q.z - 30) / 1.25, e = Math.min(18.4 - Math.abs(x), 10.7 - Math.abs(y));
      const n = h2(fl(q.j * 4), fl(q.z * 2), 1) % 9;
      const c = e < 0.4 ? T.cream : e < 0.8 ? T.black : e < 2.4 ? ((x * 0.7 + (Math.abs(x) > 16 ? y : 0) + 60) % 1 < 0.5 ? T.terra : T.cream) : e < 2.8 ? T.black : PICTURES[3](x, y, 30, 16);
      return mul(c, 0.95 + n * 0.013);
    });
    fresco(m, 8, 8, 23, 29, 3);
    fresco(m, 71, 8, 17, 22, 8);
    for (const [i, h, b] of [[36, 32, 0], [43, 13, 1], [92.5, 17, 1]]) column(m, i, 11, h, !!b);
    // the bronze Mars with spear and torch on his plinth
    m.box(98.4, 8.4, FLOOR, 6.4, 6.4, 9, '#8d8577', '#aaa193');
    pose(m, 101.6, 11.6, FLOOR + 9, 3.4, 40);
    const br = metal('#6f6a4c', '#7fa08a', 0.35, 0.3);
    nude(m, {
      pelvis: [0, 0, 4.1], chest: [0.05, 0.05, 5.7], neck: [0.05, 0.05, 6.6], sh: [[0.95, 0, 6.25], [-0.95, 0, 6.25]], el: [[1.75, 0.2, 6.0], [-1.35, 0.15, 5.1]], wr: [[1.85, 0.65, 7.1], [-1.2, 0.85, 4.5]],
      hip: [[0.4, 0, 3.95], [-0.4, 0, 3.95]], kn: [[0.45, 0.15, 2.1], [-0.55, 0.45, 2.15]], an: [[0.45, -0.1, 0.3], [-0.7, -0.05, 0.35]], toe: [[0.6, 0.6, 0.12], [-0.8, 0.65, 0.12]],
    }, br);
    head(m, [0.05, 0.1, 7.35], 1.15, br, { hair: 'curls', turn: 0.3 });
    limb(m, [[1.88, 0.75, 1.2], [1.86, 0.72, 6], [1.84, 0.7, 10.6]], [0.09, 0.09, 0.04], br, 8, 6);
    free(m);
    // the Gypsy Girl
    m.box(48, 21, FLOOR, 30, 3, 42, '#332c28', '#4a423c', '#2b2521');
    m.box(54.4, 24, 8.4, 17.2, 0.5, 33.2, '#a98c55');
    const g: V3[] = [[55, 24.56, 9], [71, 24.56, 9], [71, 24.56, 41], [55, 24.56, 41]];
    m.face(g, { c: gypsy, fill: 0.6 }, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    for (const i of [58, 68]) {
      m.tube([[i, 24, 44.5], [i, 27, 47]], 0.14, '#1d1a18', 5);
      m.ball([i, 27.2, 46.3], [0.7, 0.7, 1.2], '#f3dfa8', 8, 6);
    }
    mosaic(m, 10, 30, 30, 22, 0, 0);
    mosaic(m, 48, 34, 26, 18, 2, 2);
    mosaic(m, 80, 28, 22, 26, 1, 1);
    mosaic(m, 18, 58, 40, 16, 3, 1);
    mosaic(m, 66, 60, 34, 14, 4, 0);
    // boardwalks: planked decks with slim steel posts and a handrail on both sides
    for (const [i, j, a, b] of [[6, 54, 100, 3], [44, 28, 3, 26], [76, 26, 3, 28]]) {
      const x = a > b;
      m.box(i, j, FLOOR, a, b, 2.6, '#5f4630', (q) => { const s = x ? q.i : q.j, k = fl(s / 1.3); return s / 1.3 - k < 0.16 ? 0x6b4c33 : mul(0xa87c52, 0.92 + (h2(k, 3) % 5) * 0.04); });
      const n = Math.round((x ? a : b) / 6);
      for (const o of [0.2, 2.8]) {
        // leave the rail open where another deck joins
        const gap = (s: number) => x && o < 1 && [44, 76].some((g0) => s > g0 - 0.5 && s < g0 + 3.5);
        for (let k = 0; k <= n; k++) {
          const s = (k / n) * (x ? a : b), p: V3 = x ? [i + s, j + o, 5.6] : [i + o, j + s, 5.6];
          if (!gap(i + s)) m.tube([p, [p[0], p[1], 12]], 0.13, '#8f9498', 5);
        }
        const rail: Mat = { spec: 0.5, c: 0xb4babd };
        const at = (s: number): V3 => (x ? [i + s, j + o, 12] : [i + o, j + s, 12]);
        const cuts = x && o < 1 ? [0, 38, 41, 70, 73, a] : [0, x ? a : b];
        for (let k = 0; k < cuts.length; k += 2) m.tube([at(cuts[k]), at(cuts[k + 1])], 0.2, rail, 5);
      }
    }
    // stone bench by the entrance side
    m.box(4.8, 64, FLOOR, 3.2, 12, 3.4, worn('#6e6257'), '#8d7f70');
  });
}
