/**
 * Mosques beyond the Ottoman imperial type, and the shrines and squares filed with them: Mughal
 * marble, Persian tile, Moroccan square minarets, modern glass and tents. Two or more minarets
 * carry the mahya wire (landmarkProps.ts), so those stand on its anchors: (62, 6) and (6, 62), or
 * (58, 8) and (8, 58) for a pair.
 */
import { S as str, type LandmarkSprite, type Params } from '../landmarkProps';
import { bursaUlu, minaret, muhammadAli, ortakoy, ottoman, smallDome, drumDome } from './sacred-ottoman';
import {
  Scene, arcade, ashlar, band, brickwork, bulbP, onionP, chattri, coneP, courses, cypress, domeP, finial, hx, iwan, lawn, model, mosaic, mul, ngonRing, over, palm, paving, plain, ribs, seams,
  slab, strips, tiles, tree, water, win, within, type Mat, type Pt,
} from './sacred-kit';

const GLASS = 0x36424f;
const GOLD = 0xe3b23a;
const FOUR: [number, number][] = [[6, 6], [62, 6], [6, 62], [62, 62]];
const PAIR: [number, number][] = [[58, 8], [8, 58]];

const ground = (s: Scene, c: number, a = 68, b = 68) => s.box(0, 0, 0, a, b, 4, paving(c, 4, 2), ashlar(mul(c, 0.86), 2, 2, 4));
const pool = (s: Scene, i: number, j: number, a: number, b: number, z = 4, rim = 0xe6dfd0, c = 0x4aa3cf) => {
  s.box(i, j, z, a, b, 1.2, rim, mul(rim, 0.95));
  s.flat(i + 0.8, j + 0.8, a - 1.6, b - 1.6, z + 1.3, water(c));
};

// ---------------------------------------------------------------- Mughal

/** Mughal minaret: tapering shaft, bracketed galleries and a domed kiosk on top. */
function mughalMinaret(s: Scene, i: number, j: number, z: number, h: number, r: number, c: number, line: number, top = c) {
  s.ngon(i, j, z, [[r + 0.9, 0], [r + 0.9, 4]], 8, 1 / 16, c, c);
  const m: Mat = (_, y) => (y % 7 < 0.6 ? mul(line, 0.9) : c);
  for (let k = 0; k < 3; k++) {
    const a = 4 + ((h - 4) * k) / 3;
    const b = 4 + ((h - 4) * (k + 1)) / 3;
    const ra = r - k * 0.22;
    s.rev(i, j, z, [[ra, a], [ra - 0.18, b - 2.4], [ra + 0.75, b - 0.4], [ra + 0.75, b]], m, undefined, mul(c, 0.85));
    s.rev(i, j, z, [[ra + 0.75, b], [ra + 0.75, b + 1.4]], mul(c, 1.05), undefined, mul(c, 0.8));
  }
  chattri(s, i, j, z + h, r * 0.78, 6, c, top, r * 2.2);
}

function tajMahal(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f4f1ea'));
  const sand = 0xb9694c;
  const inlay = 0x7d8f86;
  return model(68, 68, (s) => {
    s.box(0, 0, 0, 68, 68, 4, paving(0xcfa98c, 4, 2), over(ashlar(sand, 2, 2, 4), strips(2, 4, 0.7, 1, 3.4, mul(sand, 1.14))));
    // garden: long pool between lawns and cypresses
    s.flat(2, 58.5, 27, 8.5, 4.2, lawn());
    s.flat(39, 58.5, 27, 8.5, 4.2, lawn());
    if (p.pool) pool(s, 31, 58, 6, 10, 4, 0xe6d5c2);
    for (const i of [4, 9, 14, 19, 24, 29, 39, 44, 49, 54, 59, 64]) cypress(s, i, 60.2, 4, 0.9, 11, i);
    // marble plinth with its blind arcade
    const P0 = 14;
    s.box(5, 0.5, 4, 58, 57, P0 - 4, paving(mul(c, 0.97), 3, 5), over(plain(c, 2), win({ o: 6.6, p: 2.9, w: 1, z0: 5, zs: 9, k: 'p', g: mul(c, 0.84) }), band(12.6, 14, mul(c, 1.05))));
    s.box(31, 57.5, 4, 6, 1.4, 6, mul(c, 1.02), mul(c, 0.95));
    s.box(31, 57.5, 4, 6, 2.6, 3, mul(c, 1.02), mul(c, 0.95));
    for (const [i, j] of [[8.5, 4], [59.5, 4], [8.5, 54], [59.5, 54]]) mughalMinaret(s, i, j, P0, 78, 1.9, c, inlay);
    // the tomb: a square with cut corners, a great iwan on each side
    const [ci, cj] = [34, 29];
    const w = 19;
    const cut = 6;
    const z1 = 57;
    const niches = (o: number): Mat => (u, z) => {
      const d = Math.abs(u - o);
      const m = over(plain(c, 4), ...[P0 + 2, P0 + 23].map((b) => iwan(d > 8 ? o + Math.sign(u - o) * 11 : o, 1.75, b, b + 11, mul(c, 0.84), 0x6d675c, mul(c, 1.06))), band(P0 + 20.4, P0 + 21.2, inlay), band(z1 - 1.6, z1, mul(c, 1.05)), band(z1 - 3.2, z1 - 2.6, inlay), band(P0, P0 + 1.6, mul(c, 0.86)));
      return m(u, z);
    };
    const bay = [niches(cj), niches(ci)];
    s.wx(ci + w, cj - w + cut, cj + w - cut, P0, z1, bay[0]);
    s.wy(cj + w, ci - w + cut, ci + w - cut, P0, z1, bay[1]);
    const chamfer: Pt[] = [[ci + w, cj + w - cut, P0], [ci + w - cut, cj + w, P0], [ci + w - cut, cj + w, z1], [ci + w, cj + w - cut, z1]];
    const ch = over(plain(c, 4), ...[P0 + 2, P0 + 23].map((b) => iwan(0, 1.75, b, b + 11, mul(c, 0.84), 0x6d675c, mul(c, 1.06))), band(P0 + 20.4, P0 + 21.2, inlay), band(z1 - 1.6, z1, mul(c, 1.05)), band(P0, P0 + 1.6, mul(c, 0.86)));
    s.poly(chamfer, (i, j, z) => ch((i - ci - j + cj) / Math.SQRT2, z));
    s.poly([[ci - w + cut, cj - w, z1], [ci + w - cut, cj - w, z1], [ci + w, cj - w + cut, z1], [ci + w, cj + w - cut, z1], [ci + w - cut, cj + w, z1], [ci - w + cut, cj + w, z1], [ci - w, cj + w - cut, z1], [ci - w, cj - w + cut, z1]], mul(c, 0.96));
    const portal = (o: number): Mat => over(plain(c, 7), win({ o, w: 5.6, z0: P0 + 1, zs: z1 + 1, k: 'q', g: mul(c, 0.8) }), win({ o, w: 5.2, z0: P0 + 1, zs: z1 + 0.6, k: 'q', g: mul(c, 1.02) }), within(o - 5, o + 5, (u, z) => ((Math.floor(u * 2) * 3 + Math.floor(z)) % 5 === 0 ? 0xb98a74 : (Math.floor(u * 2) + Math.floor(z)) % 4 === 0 ? 0x8fa08a : mul(c, 1.02)), P0 + 34, z1 - 1), iwan(o, 4.3, P0, P0 + 27, mul(c, 0.83), 0x5a5348, mul(c, 1.08)), band(z1 + 3, z1 + 5, mul(c, 1.05)));
    slab(s, 'x', ci + w + 0.9, cj - 6.6, cj + 6.6, P0, z1 + 5, 2.6, portal(cj), mul(c, 0.98), c);
    slab(s, 'y', cj + w + 0.9, ci - 6.6, ci + 6.6, P0, z1 + 5, 2.6, portal(ci), mul(c, 0.98), c);
    const spike = (i: number, j: number, z: number) => {
      s.rod(i, j, P0, z, 1, mul(c, 0.96));
      s.rev(i, j, z, [[0.5, 0], [0.8, 1], [0.3, 3], [0, 5]], c);
    };
    for (const d of [-6.6, 6.6]) {
      spike(ci + w + 0.9, cj + d, z1 + 7);
      spike(ci + d, cj + w + 0.9, z1 + 7);
    }
    for (const [i, j] of [[ci + w, cj - w + cut], [ci + w, cj + w - cut], [ci + w - cut, cj + w], [ci - w + cut, cj + w]]) spike(i, j, z1 + 4);
    for (const [di, dj] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) chattri(s, ci + di * 11.4, cj + dj * 11.4, z1, 3.7, 11, c, c, 11);
    // the great dome: tall drum, swelling bulb, lotus crown and gilded spire
    s.rev(ci, cj, z1, [[8.9, 0], [8.9, 13], [9.3, 13.6], [9.3, 15]], (_, z) => (z > 11 && z < 12.4 ? inlay : z > 13.4 ? mul(c, 1.05) : c));
    s.rev(ci, cj, z1 + 15, onionP(10.6, 55, 0.86, 0.62), (az, z) => {
      if (z > 48) return mul(c, Math.floor(az * 16) & 1 ? 0.88 : 1.02);
      return z < 3.2 && (az * 28 + (Math.floor(z) & 1) * 0.5) % 1 < 0.4 ? mul(inlay, 1.1) : (az * 20) % 1 < 0.06 || z % 8 < 0.5 ? mul(c, 0.95) : c;
    });
    finial(s, ci, cj, z1 + 69, 12);
  });
}

/** Badshahi, Lahore: red sandstone, three white marble domes behind a vast walled court. */
function badshahi(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#b5473a'));
  const w = hx(str(p.dome, '#f5f3ee'));
  return model(68, 68, (s) => {
    ground(s, 0xc98a6e);
    const wall = (o: number) => over(ashlar(c, 3), win({ o, p: 4, w: 1.2, z0: 6, zs: 10, k: 'p', g: mul(c, 0.55), f: mul(w, 0.92), fw: 0.25 }), band(14.5, 15.3, mul(w, 0.9)), (u, z) => (z > 17 && Math.floor(u * 1.6) & 1 ? -1 : -1));
    // cloisters round the court
    s.box(5, 26, 4, 4, 38, 13, mul(c, 1.12), wall(28), wall(7));
    s.box(59, 26, 4, 4, 38, 13, mul(c, 1.12), wall(28), wall(61));
    s.box(5, 60, 4, 58, 4, 13, mul(c, 1.12), wall(62), wall(8));
    s.flat(9, 26, 50, 34, 4.4, paving(0xd59a7c, 3, 6));
    pool(s, 29, 40, 10, 10, 4, 0xe9dccb);
    // gateway in the front range
    s.box(27, 59, 4, 14, 7, 22, mul(c, 1.1), ashlar(c, 4), over(ashlar(c, 4), iwan(34, 2.6, 4, 14, mul(c, 0.6), 0x3a2418, w), win({ o: 34, p: 9.4, a: 27, b: 41, w: 1.3, z0: 7, zs: 14, k: 'p', g: mul(c, 0.6), f: mul(w, 0.95), fw: 0.2 }), band(22, 23, mul(w, 0.94)), band(24.6, 26, mul(c, 1.15))));
    for (const i of [28, 34, 40]) chattri(s, i, 62.5, 26, 1.3, 4, c, w, 4);
    // the prayer hall across the back
    const z1 = 34;
    const hall = over(ashlar(c, 5), win({ o: 34, p: 5.6, a: 8, b: 60, w: 1.9, z0: 5, zs: 17, k: 'p', g: mul(c, 0.5), f: mul(w, 0.95), fw: 0.35 }), band(27, 28, mul(w, 0.92)), win({ o: 34, p: 2.8, w: 0.8, z0: 29, zs: 31, k: 'p', g: mul(c, 0.75) }), band(z1 - 1.4, z1, mul(c, 1.16)));
    s.box(9, 6, 4, 50, 18, z1 - 4, mul(c, 1.12), over(hall, () => -1), hall);
    slab(s, 'y', 25.4, 27, 41, 4, 45, 3, over(ashlar(c, 8), win({ o: 34, w: 6, z0: 4, zs: 43, k: 'q', g: mul(w, 0.9) }), win({ o: 34, w: 5.5, z0: 4, zs: 42, k: 'q', g: c }), iwan(34, 4.4, 4, 22, mul(c, 0.58), 0x3a2418, w), band(43.6, 45, mul(c, 1.18))), mul(c, 1.1));
    for (const u of [27, 41]) chattri(s, u, 24.4, 45, 1, 4, c, w, 3.4);
    for (const [i, r, h] of [[18, 6.2, 24], [50, 6.2, 24], [34, 7.8, 31]]) {
      s.rev(i, 14, z1, [[r * 0.86, 0], [r * 0.86, 9], [r * 0.95, 9.6], [r * 0.95, 10.4]], (az, z) => (z > 7 && z < 8 ? mul(c, 1.1) : z < 6 && (az * 18) % 1 > 0.55 ? mul(w, 0.84) : w));
      s.rev(i, 14, z1 + 10.4, bulbP(r, h, 0.88), (az, z) => (z > h * 0.86 ? mul(w, Math.floor(az * 14) & 1 ? 0.86 : 1) : (az * 24) % 1 < 0.08 ? mul(w, 0.94) : w));
      finial(s, i, 14, z1 + 10 + h, 7);
    }
    // corner minarets: octagonal sandstone shafts with white kiosks
    for (const [i, j] of FOUR) {
      s.ngon(i, j, 4, [[3.2, 0], [3.2, 20], [2.7, 21]], 8, 1 / 16, ashlar(c, 6));
      for (const [a, b, r] of [[21, 58, 2.6], [58, 86, 2.4], [86, 104, 2.2]]) {
        s.ngon(i, j, 4, [[r, a], [r - 0.1, b - 2], [r + 0.8, b]], 8, 1 / 16, over(ashlar(c, 6), win({ o: 0, w: 0.4, z0: b - 12, zs: b - 8, k: 'p', g: mul(c, 0.55) })), mul(c, 1.1));
        s.ngon(i, j, 4, [[r + 0.8, b], [r + 0.8, b + 1.8]], 8, 1 / 16, mul(w, 0.92), mul(c, 0.9));
      }
      chattri(s, i, j, 108, 1.9, 7, w, w, 7.5);
    }
  });
}

/** Faisal Mosque: a concrete tent of eight slabs between four pencil minarets. */
function faisal(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  return model(68, 68, (s) => {
    ground(s, 0xd3cdbf);
    s.box(11, 11, 4, 46, 46, 5, paving(0xe2ddd0, 3, 3), over(plain(mul(c, 0.92), 3), strips(13, 3, 0.4, 4, 9, c)));
    pool(s, 22, 60, 24, 6, 4, 0xe6dfd0);
    const z0 = 9;
    const [ci, cj] = [34, 34];
    const w = 19; // half width of the prayer hall
    const top = 92;
    const rib = (a: Pt, b: Pt, d: [number, number]) => {
      const e: Pt = [a[0] + d[0], a[1] + d[1], a[2]];
      const f: Pt = [b[0] + d[0], b[1] + d[1], b[2]];
      s.poly([a, b, f, e], mul(c, 1.03));
    };
    // on each side two sloping shells fold up to a ridge; the triangle between them is glazed
    const louvre: Mat = (u, z) => (Math.floor(z) % 4 === 0 ? mul(c, 0.86) : Math.floor(u * 0.8) % 2 ? GLASS : mul(GLASS, 1.25));
    const pan = (u: number, z: number) => (z % 6 < 0.6 ? mul(c, 0.93) : (u * 0.7) % 1 < 0.1 ? mul(c, 0.95) : c);
    const apex = (k: number): Pt => [[ci + 3, cj, top], [ci, cj + 3, top], [ci - 3, cj, top], [ci, cj - 3, top]][k] as Pt;
    const corner = (di: number, dj: number, z: number): Pt => [ci + di * w, cj + dj * w, z];
    // back shells first, then the visible four
    for (const [di, dj] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const base = corner(di, dj, z0);
      const mx: Pt = [ci + di * w * 0.98, cj + dj * 2.5, z0 + 30];
      const my: Pt = [ci + di * 2.5, cj + dj * w * 0.98, z0 + 30];
      const ax = apex(di > 0 ? 0 : 2);
      const ay = apex(dj > 0 ? 1 : 3);
      s.poly([base, mx, ax], (i, j, z) => pan(j, z));
      s.poly([base, my, ay], (i, j, z) => pan(i, z));
      s.poly([base, ax, ay], (i, j, z) => pan(i - j, z));
    }
    s.poly([[ci + w * 0.96, cj - w + 1, z0], [ci + w * 0.96, cj + w - 1, z0], [ci + w * 0.94, cj, z0 + 34]], (_, j, z) => louvre(j, z));
    s.poly([[ci - w + 1, cj + w * 0.96, z0], [ci + w - 1, cj + w * 0.96, z0], [ci, cj + w * 0.94, z0 + 34]], (i, _, z) => louvre(i, z));
    for (const [di, dj] of [[1, -1], [1, 1]]) rib(corner(di, dj, z0), [ci + w * 0.98, cj + dj * 1.2, z0 + 34], [1.2, 0]);
    for (const [di, dj] of [[-1, 1], [1, 1]]) rib(corner(di, dj, z0), [ci + di * 1.2, cj + w * 0.98, z0 + 34], [0, 1.2]);
    finial(s, ci, cj, top, 11);
    // needle minarets, square with chamfered edges and a deep slot near the top
    for (const [i, j] of FOUR) {
      s.box(i - 2.4, j - 2.4, 4, 4.8, 4.8, 5, c, mul(c, 0.94));
      s.ngon(i, j, 9, [[1.9, 0], [1.5, 104]], 4, 1 / 8, (u, z) => (z > 88 && z < 98 && Math.abs(u) < 0.6 ? GLASS : z % 9 < 0.6 ? mul(c, 0.9) : Math.abs(u) < 0.2 ? mul(c, 0.94) : c));
      s.ngon(i, j, 113, [[2.1, 0], [2.1, 2]], 4, 1 / 8, mul(c, 1.03), c);
      s.ngon(i, j, 115, [[1.5, 0], [0.9, 12], [0, 34]], 4, 1 / 8, (_, z) => mul(c, z > 24 ? 0.9 : 0.98));
      finial(s, i, j, 148, 6);
    }
    for (const [i, j] of [[62, 24], [62, 44], [16, 63], [52, 63]]) tree(s, i, j, 4, 2.6, 0x4f8a3c, i + j);
  });
}

// ---------------------------------------------------------------- Persia and Central Asia

/** Portal of a madrasa or mosque: a tall tiled screen with an iwan, cable columns at the corners. */
function pishtaq(s: Scene, ax: 'x' | 'y', at: number, cu: number, w: number, z0: number, h: number, d: number, brick: number, blue: number, inside: number) {
  const z1 = z0 + h;
  const white = 0xf0ead8;
  const deep = mul(blue, 0.55);
  const m = over(
    mosaic(blue, deep, white, 1.5),
    within(cu - w + 1.7, cu + w - 1.7, mosaic(deep, blue, 0xe0b64a, 1), z0 + h * 0.4, z1 - 5),
    (u, z) => (Math.abs(u - cu) > w - 1.7 && Math.abs(u - cu) < w - 1.35 ? white : Math.abs(z - z1 + 5) < 0.5 && Math.abs(u - cu) < w - 1.35 ? white : -1),
    within(cu - w, cu + w, (u, z) => ((Math.floor(u * 2) + Math.floor(z)) % 3 ? deep : white), z1 - 4, z1 - 1.4), // inscription
    iwan(cu, w * 0.62, z0, z0 + h * 0.52, inside, 0x3d2a1c, white),
    band(z0, z0 + 3, mul(brick, 1.05)), band(z1 - 1.2, z1, mul(brick, 1.05)),
  );
  slab(s, ax, at, cu - w, cu + w, z0, z1, d, m, mul(brick, 1.02), brickwork(brick, 5));
}
const tileDome = (s: Scene, i: number, j: number, z: number, r: number, dh: number, h: number, c: number, line: number, body: number, flute = false) => {
  s.rev(i, j, z, [[r * 0.86, 0], [r * 0.86, dh - 1], [r * 0.93, dh]], (az, y) => (y > dh * 0.55 && y < dh * 0.85 ? ((Math.floor(az * 60) + Math.floor(y)) % 3 ? mul(c, 0.6) : 0xf0ead8) : mosaic(body, mul(c, 0.8), 0xf0ead8, 1)(az * r * 6, y)));
  s.rev(i, j, z + dh, bulbP(r, h, 0.9), (az, y) => {
    if (flute) return mul(c, (az * 34) % 1 < 0.3 ? 0.78 : (az * 34) % 1 > 0.75 ? 1.14 : 1);
    const v = Math.sin(az * Math.PI * 2 * 12 + Math.sin(y * 0.4) * 1.6);
    return v > 0.86 ? line : v < -0.92 ? mul(c, 0.72) : c;
  });
  finial(s, i, j, z + dh + h, 5);
};
/** Slightly tapering tiled minaret, crowned with a bracketed lantern. */
function tiledMinaret(s: Scene, i: number, j: number, z: number, h: number, r: number, brick: number, blue: number, lantern: boolean) {
  const m: Mat = (az, y) => {
    const t = az * 10 + y * 0.09;
    const b = az * 10 - y * 0.09;
    if (y < 5) return mul(brick, 0.9);
    if (y % 24 < 1.6) return 0xf0ead8;
    return t - Math.floor(t) < 0.16 ? blue : b - Math.floor(b) < 0.16 ? mul(blue, 0.65) : brick;
  };
  s.rev(i, j, z, [[r + 0.5, 0], [r + 0.5, 4], [r, 5], [r * 0.8, h - 8], [r * 1.25, h - 1], [r * 1.25, h]], m, undefined, mul(brick, 0.85));
  if (!lantern) return;
  s.rev(i, j, z + h, [[r * 0.62, 0], [r * 0.62, 9]], (az) => (Math.floor(az * 12) & 1 ? GLASS : brick));
  s.rev(i, j, z + h, [[r * 1.25, 0], [r * 1.25, 2]], (az) => (Math.floor(az * 24) & 1 ? mul(brick, 0.7) : brick));
  s.rev(i, j, z + h + 9, domeP(r * 0.85, 6, 0.6), blue);
  finial(s, i, j, z + h + 15, 4);
}

/** Registan: madrasas face the square on two sides, minarets at the ends, ribbed turquoise domes. */
function registan(p: Params): LandmarkSprite {
  const br = hx(str(p.c, '#c9a46a'));
  const blue = hx(str(p.dome, '#2e86de'));
  const turq = 0x3fb0bd;
  return model(68, 68, (s) => {
    ground(s, 0xcdb68f);
    s.flat(24, 24, 44, 44, 4.3, paving(0xdcc8a4, 4, 7));
    const wing = (o: number): Mat => over(brickwork(br, 4), win({ o, p: 5, w: 1.7, z0: 5, zs: 13, k: 'p', g: mul(br, 0.5), f: blue, fw: 0.45 }), win({ o, p: 5, w: 1.7, z0: 24, zs: 31, k: 'p', g: mul(br, 0.5), f: blue, fw: 0.45 }), (u, z) => (z > 20 && z < 22.6 ? mosaic(mul(blue, 0.7), blue, 0xf0ead8, 1)(u, z) : -1), band(40, 41.4, turq), band(41.4, 42, mul(br, 1.1)));
    // Tilya-Kori on the left side of the view, Sher-Dor on the right
    s.box(4, 4, 4, 16, 56, 38, mul(br, 1.04), wing(12.5), wing(12));
    s.box(4, 4, 4, 56, 16, 38, mul(br, 1.04), wing(12), wing(12.5));
    pishtaq(s, 'x', 22, 38, 9.5, 4, 66, 5, br, blue, 0xb99a68);
    pishtaq(s, 'y', 22, 38, 9.5, 4, 66, 5, br, blue, 0xb99a68);
    // the tiger mosaics of Sher-Dor above the arch
    for (const u of [32.6, 43.4]) {
      s.wy(22.05, u - 1.6, u + 1.6, 55, 58.5, (a, z) => ((a - u) ** 2 / 2.4 + (z - 56.6) ** 2 / 3 < 1 ? (Math.floor(a * 4) % 3 ? 0xe9a23a : 0x6b3d1c) : -1));
      s.wy(22.05, u - 0.8, u + 0.8, 58.5, 61.5, 0xf2d66a);
    }
    tileDome(s, 12, 12, 42, 6.8, 13, 24, turq, 0xf0ead8, br, true);
    tileDome(s, 12, 53, 42, 5, 11, 17, turq, 0xf0ead8, br, true);
    tileDome(s, 53, 12, 42, 5, 11, 17, turq, 0xf0ead8, br, true);
    for (const [i, j] of PAIR) tiledMinaret(s, i, j, 4, 112, 3.1, br, blue, false);
    for (const [i, j] of [[60, 30], [60, 44], [30, 60], [44, 60]]) tree(s, i, j, 4.3, 2.4, 0x5f8f3e, i + j);
  });
}

/** Naqsh-e Jahan: two-storey arcades round the pool, the Shah Mosque and Lotfollah's cream dome. */
function naqshJahan(p: Params): LandmarkSprite {
  const br = hx(str(p.c, '#c9b48a'));
  const blue = hx(str(p.dome, '#3fa7c9'));
  return model(68, 68, (s) => {
    ground(s, 0xcfc0a0);
    const arc = (o: number): Mat => over(brickwork(br, 4), win({ o, p: 3.6, w: 1.3, z0: 5, zs: 10, k: 'p', g: mul(br, 0.42), f: mul(br, 1.15), fw: 0.25 }), win({ o, p: 3.6, w: 1.3, z0: 18, zs: 23, k: 'p', g: mul(br, 0.6), f: mul(br, 1.2), fw: 0.25 }), band(15, 16.2, mul(blue, 0.9)), band(27.6, 29, mul(br, 1.1)));
    s.box(4, 4, 4, 12, 58, 25, mul(br, 1.05), arc(5.8), arc(6));
    s.box(4, 4, 4, 58, 12, 25, mul(br, 1.05), arc(6), arc(5.8));
    // Shah Mosque: turned portal, twin minarets and the great turquoise dome
    pishtaq(s, 'y', 18, 34, 8.5, 4, 54, 5, br, blue, 0x8fb4b8);
    tileDome(s, 12, 14, 29, 9.5, 16, 33, blue, 0xf0ead8, br);
    s.box(4, 4, 29, 17, 20, 6, mul(br, 1.04), mosaic(blue, mul(blue, 0.6), 0xf0ead8, 1.5));
    // Sheikh Lotfollah: low cream dome with a black and white arabesque
    pishtaq(s, 'x', 18, 40, 7, 4, 38, 4, br, blue, 0xc8b48e);
    s.rev(10, 41, 29, [[5.6, 0], [5.6, 9]], (az, z) => (z > 5 && z < 8 ? ((Math.floor(az * 50) + Math.floor(z)) % 3 ? mul(blue, 0.6) : 0xf0ead8) : (az * 16) % 1 > 0.6 && z > 1 ? GLASS : br));
    s.rev(10, 41, 38, domeP(5.9, 16, 0.5), (az, z) => {
      const v = Math.sin(az * 75 + Math.sin(z * 0.8) * 1.8);
      return v > 0.8 ? 0x3c4a5a : v < -0.7 ? 0xf4ecd8 : 0xe0c596;
    });
    finial(s, 10, 41, 54, 4);
    // Ali Qapu's columned porch at the far end of the right range
    s.box(46, 5, 29, 12, 12, 5, mul(br, 1.05), brickwork(br, 7));
    s.box(46, 5, 47, 12, 13, 3, 0x9a6b42, 0x8a5c38);
    s.box(46.5, 5.5, 34, 7, 7, 13, br, over(mul(br, 0.8), win({ o: 9, w: 1.3, z0: 34, zs: 41, k: 'p', g: 0x4a3a2a })));
    for (let k = 0; k < 4; k++) {
      s.rod(57, 6.5 + k * 3.3, 34, 47, 1, 0x9a6b42);
      s.rod(47.5 + k * 3, 17, 34, 47, 1, 0x9a6b42);
    }
    for (const [i, j] of PAIR) tiledMinaret(s, i, j, 4, 104, 2.4, br, blue, true);
    // the square: long pool, lawns and clipped trees
    if (p.pool) pool(s, 28, 28, 22, 30, 4, 0xe2d8c0);
    s.flat(20, 28, 7, 38, 4.3, lawn());
    s.flat(51, 28, 15, 30, 4.3, lawn(0x7fa653, 4));
    s.flat(28, 60, 38, 7, 4.3, lawn(0x7fa653, 7));
    s.rod(39, 40, 5, 14, 1, 0xe6f4fa);
    for (const [i, j] of [[23, 30], [23, 41], [23, 52], [23, 63], [55, 32], [55, 44], [62, 38], [62, 52], [34, 64], [46, 64], [58, 64]]) tree(s, i, j, 4.3, 2.1, 0x4f8a3c, i + j);
  });
}

/** Nasir al-Mulk: rose tiles, twin iwans across a pool, stained-glass doors of the winter hall. */
function nasirolmolk(p: Params): LandmarkSprite {
  const pink = hx(str(p.c, '#e8a6b8'));
  const rose = hx(str(p.dome, '#d98c9c'));
  const br = 0xd9b48c;
  const cream = 0xf6ead8;
  const PANES = [0xd8443c, 0xe9a53a, 0x3a78c2, 0x3f9b62, 0xd96aa0, 0x7a4fae];
  return model(68, 68, (s) => {
    ground(s, 0xd8c6aa);
    const glassDoor = (o: number, p2: number): Mat => {
      const open = win({ o, p: p2, w: p2 * 0.36, z0: 6, zs: 22, k: 'p', g: 0x000001, f: cream, fw: 0.4 });
      return (u, z) => {
        const v = open(u, z);
        if (v < 0 || v === cream || v === mul(cream, 1.1)) return v;
        const x = Math.floor(u * 1.6);
        const y = Math.floor(z / 2);
        return u * 1.6 - x < 0.2 || z % 2 < 0.5 ? 0x5a3a28 : z < 10 ? 0x7a4e34 : PANES[(x * 5 + y * 3 + ((x * y) & 3)) % 6];
      };
    };
    const floral: Mat = (u, z) => {
      const x = Math.floor(u * 2);
      const y = Math.floor(z);
      const n = (x * 7 + y * 13) % 11;
      return n === 0 ? 0xc75a78 : n === 4 ? 0xf3d774 : n === 7 ? 0x6b9ac4 : pink;
    };
    const wall = (o: number, p2: number) => over(brickwork(br, 3), within(-99, 99, floral, 28, 40), glassDoor(o, p2), strips(o + p2 / 2, p2, 0.5, 6, 28, cream), band(27, 28.4, cream), band(39.5, 41, mul(cream, 0.96)));
    s.box(4, 4, 4, 14, 60, 37, mul(br, 1.05), wall(24.4, 6), wall(11, 6));
    s.box(4, 4, 4, 60, 14, 37, mul(br, 1.05), wall(11, 6), wall(24.4, 6));
    const iw = (cu: number) => over(floral, within(cu - 7, cu + 7, mosaic(pink, rose, 0xf3d774, 1.5), 44, 60), (u, z) => (Math.abs(Math.abs(u - cu) - 6.6) < 0.3 ? cream : -1), iwan(cu, 4.9, 4, 34, mul(pink, 0.9), 0x5a3a28, cream), band(59, 62, cream), band(4, 7, mul(br, 0.9)));
    slab(s, 'y', 19.6, 32, 48, 4, 62, 5, iw(40), mul(br, 1.05), brickwork(br, 8));
    slab(s, 'x', 19.6, 32, 48, 4, 58, 5, iw(40), mul(br, 1.05), brickwork(br, 8));
    // two small tiled turrets on the great iwan
    for (const u of [33, 47]) {
      s.rev(u, 17.5, 62, [[1.4, 0], [1.3, 10], [1.8, 12], [1.8, 13]], floral, undefined, br);
      s.rev(u, 17.5, 75, domeP(1.4, 5, 0.6), rose);
      finial(s, u, 17.5, 80, 3);
    }
    s.rev(11, 11, 41, [[4.6, 0], [4.6, 5]], floral);
    s.rev(11, 11, 46, domeP(4.8, 10, 0.4), (az, z) => (Math.sin(az * 60 + z) > 0.75 ? cream : rose));
    finial(s, 11, 11, 56, 4);
    pool(s, 30, 28, 14, 32, 4, 0xe8dcc6, 0x3f96b8);
    for (let k = 0; k < 5; k++) for (const i of [28, 46]) {
      s.rev(i, 31 + k * 6.5, 4, [[0.9, 0], [1.2, 2.6]], 0xb9683f, undefined, 0x5a4030);
      tree(s, i, 31 + k * 6.5, 5.6, 1.1, k & 1 ? 0xd96a8a : 0x5f9a45, k + i);
    }
  });
}

// ---------------------------------------------------------------- Arabia and the Levant

function sheikhZayed(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#fbfbf8'));
  return model(68, 68, (s) => {
    ground(s, 0xe9e6de);
    // pools mirror the arcades on both visible sides
    pool(s, 60, 14, 6.5, 42, 4, 0xf3f1ea, 0x3d9ccb);
    pool(s, 14, 60, 42, 6.5, 4, 0xf3f1ea, 0x3d9ccb);
    const arcs = (o: number, z0: number, h: number) => over(plain(c, 3, 0.02), arcade({ o, p: 3.4, w: 1.25, z0: z0 + 0.5, zs: z0 + h * 0.5, k: 'o', c: mul(c, 0.98), f: mul(c, 0.93), fw: 0.2 }), band(z0 + h - 1.6, z0 + h, mul(c, 0.96)), (u, z) => (z > z0 + h * 0.5 - 1 && z < z0 + h * 0.5 && Math.abs(Math.abs(u - o - Math.round((u - o) / 3.4) * 3.4) - 1.7) < 0.4 ? GOLD : -1));
    const pale = mul(c, 0.985);
    const bulb = (i: number, j: number, z: number, r: number) => {
      s.rev(i, j, z, [[r * 0.84, 0], [r * 0.84, r * 0.8]], (az, y) => (r > 3 && y > 0.8 && y < r * 0.6 && (az * 22) % 1 > 0.5 ? 0x8ea3b3 : c));
      s.rev(i, j, z + r * 0.8, bulbP(r, r * 3.1, 0.88), (az, y) => (y > r * 2.8 ? GOLD : (az * 20) % 1 < 0.07 ? mul(c, 0.95) : pale));
      finial(s, i, j, z + r * 3.85, r * 0.9 + 1.4);
    };
    // court with domed arcades, then the prayer hall behind it
    s.flat(14, 34, 40, 20, 4.4, (i, j) => (Math.sin(i * 0.8 + Math.sin(j * 0.5) * 2) > 0.93 ? 0x8fae7a : Math.sin(j * 0.9 + Math.sin(i * 0.6) * 2) > 0.95 ? 0xd68a94 : 0xf6f4ee));
    s.box(9, 32, 4, 5, 26, 14, mul(c, 0.97), arcs(33.7, 4, 14));
    s.box(54, 32, 4, 5, 26, 14, mul(c, 0.97), arcs(33.7, 4, 14));
    s.box(9, 53, 4, 50, 5, 14, mul(c, 0.97), arcs(55.5, 4, 14), arcs(34, 4, 14));
    for (let k = 0; k < 10; k++) bulb(11.5 + k * 5, 55.5, 18, 1.8);
    for (let k = 0; k < 4; k++) for (const i of [11.5, 56.5]) bulb(i, 35 + k * 5, 18, 1.8);
    s.box(29, 51.5, 4, 10, 8, 21, mul(c, 0.97), plain(c, 4), over(plain(c, 4), iwan(34, 2.7, 4, 14, mul(c, 0.8), 0x9a8a64, GOLD)));
    bulb(34, 55.5, 25, 3.2);
    const hall = (o: number) => over(plain(c, 6, 0.02), win({ o, p: 4.6, w: 1.3, z0: 6, zs: 19, k: 'o', g: 0x9db4c4, f: mul(c, 0.93), fw: 0.4, bars: true }), band(26, 27, mul(c, 0.93)), (u, z) => (z > 28 && z < 31 && (Math.floor(u * 2) + Math.floor(z)) & 1 ? mul(c, 0.88) : -1), band(32.4, 34, mul(c, 0.97)));
    s.box(9, 7, 4, 50, 25, 30, mul(c, 0.97), hall(19.5), hall(34));
    slab(s, 'y', 33.2, 28, 40, 4, 42, 3, over(plain(c, 8, 0.02), iwan(34, 3.8, 4, 25, mul(c, 0.82), 0x9a8a64, GOLD), band(39, 40, GOLD)), c);
    for (const [i, j] of [[13, 11], [55, 11], [13, 28], [55, 28], [25, 27.5], [43, 27.5]]) bulb(i, j, 34, 2.6);
    s.box(26, 9, 34, 16, 17, 6, mul(c, 0.97), plain(c, 3));
    bulb(17.5, 18, 34, 5.4);
    bulb(50.5, 18, 34, 5.4);
    bulb(34, 18, 40, 8.2);
    // minarets: square foot, octagon, round top, gilded crown
    for (const [i, j] of FOUR) {
      s.box(i - 2.8, j - 2.8, 4, 5.6, 5.6, 34, c, over(plain(c, 2, 0.02), win({ o: i, w: 1.1, z0: 9, zs: 26, k: 'o', g: mul(c, 0.84) })), over(plain(c, 2, 0.02), win({ o: j, w: 1.1, z0: 9, zs: 26, k: 'o', g: mul(c, 0.84) })));
      s.ngon(i, j, 38, [[3.4, 0], [3.4, 3]], 8, 1 / 16, (u, z) => (Math.floor(u * 3) & 1 && z < 2.4 ? mul(c, 0.8) : c), mul(c, 0.9));
      s.ngon(i, j, 38, [[2.4, 0], [2.4, 34], [3.2, 36], [3.2, 39]], 8, 1 / 16, over(c, win({ o: 0, w: 0.55, z0: 6, zs: 24, k: 'o', g: mul(c, 0.82) }), (u, z) => (z > 36.5 && z < 38.4 && Math.floor(u * 3) & 1 ? mul(c, 0.78) : -1)), mul(c, 0.9));
      s.rev(i, j, 77, [[1.7, 0], [1.6, 28], [2.3, 30], [2.3, 33]], (az, z) => (z > 30.5 && Math.floor(az * 20) & 1 ? mul(c, 0.8) : z % 8 < 0.6 ? mul(c, 0.92) : c), undefined, mul(c, 0.9));
      s.rev(i, j, 110, [[1.1, 0], [1.1, 9]], (az) => (Math.floor(az * 10) & 1 ? mul(c, 0.6) : c));
      s.rev(i, j, 119, bulbP(1.7, 8, 0.8), p.gold ? GOLD : c);
      finial(s, i, j, 127, 7);
    }
  });
}

function domeOfRock(p: Params): LandmarkSprite {
  const blue = hx(str(p.c, '#3c6fb0'));
  const gold = hx(str(p.dome, '#e1b12c'));
  const marble = 0xe9e2d2;
  return model(68, 68, (s) => {
    const st = 0xd6c8a8;
    s.box(0, 0, 0, 68, 68, 4, paving(0xc9ba98, 4, 2), ashlar(0xb8a888, 2, 2, 4));
    // raised platform, reached by stairs under free-standing arcades
    s.box(5, 5, 4, 56, 56, 7, paving(0xe0d5bb, 3, 5), ashlar(st, 3, 2.4, 3));
    for (let k = 0; k < 6; k++) {
      s.box(61, 26, 4, 1 + k * 0.9, 14, 6 - k, mul(st, 1.08), mul(st, 0.98));
      s.box(26, 61, 4, 14, 1 + k * 0.9, 6 - k, mul(st, 1.08), mul(st, 0.98));
    }
    const arc = (o: number) => over(ashlar(st, 6), win({ o, p: 3.5, a: o - 7, b: o + 7, w: 1.25, z0: 11, zs: 20, k: 'p', g: 0x8a7a60, f: mul(st, 1.1), fw: 0.25 }), band(27, 28.4, mul(st, 1.12)));
    s.box(58.6, 26, 11, 1.6, 14, 17.4, mul(st, 1.1), arc(33), ashlar(st, 2));
    s.box(26, 58.6, 11, 14, 1.6, 17.4, mul(st, 1.1), ashlar(st, 2), arc(33));
    const [ci, cj] = [32, 32];
    const R = 21;
    const z0 = 11;
    const H = 32;
    const side = 2 * R * Math.sin(Math.PI / 8);
    const tile = mosaic(blue, 0x2a4c86, 0xe9d27a, 1.5);
    const wall = over(
      plain(marble, 3),
      (u, z) => (z < 15 ? (Math.abs(((u + 40) % 2.6) - 1.3) > 1.12 ? 0x9a8f86 : z > 13.5 ? 0xb9aa90 : -1) : z > 16 ? tile(u, z) : 0x2a4c86),
      win({ o: 0, p: side / 7, a: -side / 2 + 0.3, b: side / 2 - 0.3, w: 0.72, z0: 17.5, zs: 23, g: 0x24365a, f: 0xe9e2d2, fw: 0.22 }),
      (u, z) => (z > 27 && z < 30 ? ((Math.floor(u * 2.5) * 5 + Math.floor(z)) % 3 ? 0x1f3d78 : 0xf3efe0) : -1),
      band(30.6, H, 0xe4d9b8),
    );
    const door = over(wall, win({ o: 0, w: 2.6, z0: 0, zs: 12, g: 0x6a7f9a, f: marble, fw: 0.5 }), win({ o: 0, w: 1.4, z0: 0, zs: 9, k: 'q', g: 0x4a3626, f: 0xe9d27a, fw: 0.25 }));
    s.ngon(ci, cj, z0, [[R, 0], [R, H]], 8, 1 / 16, (u, z, k) => (k & 1 ? door(u, z) : wall(u, z)), 0x8f9698);
    s.rev(ci, cj, z0 + H, [[13, 0], [9.6, 3]], ribs(0x8f9698, 32));
    // porches over the doors
    s.vault(ci + R * 0.92, cj - 3.4, z0, 3.4, 6.8, 6, () => mul(0x8f9698, 1.05), over(0x5a4a3a, () => -1));
    s.vault(ci - 3.4, cj + R * 0.92, z0, 6.8, 3.4, 6, () => mul(0x8f9698, 1.05), 0x5a4a3a, true);
    s.rev(ci, cj, z0 + H, [[9.4, 0], [9.4, 15], [9.9, 15.6], [9.9, 17]], (az, z) => {
      const a = (az * 16) % 1;
      if (z > 13) return z > 15.4 ? gold : (Math.floor(az * 90) + Math.floor(z)) % 3 ? 0x1f3d78 : 0xf3efe0;
      return a > 0.3 && a < 0.62 && z > 3 && z < 11 ? 0x24365a : a > 0.22 && a < 0.7 && z > 2 && z < 12 ? 0xe9e2d2 : tile(az * 60, z);
    });
    s.rev(ci, cj, z0 + H + 17, bulbP(10.1, 32, 0.95, 0.5), (az, z) => {
      const a = (az * 40) % 1;
      return mul(gold, a < 0.12 ? 0.82 : a < 0.24 ? 1.18 : z % 5 < 0.5 ? 0.92 : 1.04);
    });
    finial(s, ci, cj, z0 + H + 49, 8, gold);
    for (const [i, j, h] of [[64, 14, 24], [64, 50, 26], [14, 64, 26], [50, 64, 22], [64, 58, 20]]) cypress(s, i, j, 4, 1.5, h, i);
    // the little Dome of the Chain
    ngonRing(s, 53, 15, z0, 3.4, 11, 9, marble, 0x8f9698);
  });
}

/** Al-Aqsa: a long basilica with a seven-arched porch and a silver dome. */
function alAqsa(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#d8cfbd'));
  const lead = hx(str(p.dome, '#8a8f94'));
  return model(68, 68, (s) => {
    ground(s, 0xcfc2a4);
    const side = over(ashlar(c, 3), win({ o: 13, p: 5.5, w: 0.9, z0: 9, zs: 14, g: GLASS, f: mul(c, 1.12) }), band(23, 25, mul(c, 1.08)), band(4, 7, mul(c, 0.88)));
    s.box(8, 8, 4, 46, 44, 21, seams(lead, 2), side, side);
    // higher nave with a pitched roof, and the lead roofs of the aisles
    const nave = over(ashlar(c, 5), win({ o: 14, p: 4.4, w: 1, z0: 28, zs: 33, g: GLASS, f: mul(c, 1.12) }));
    s.box(25, 8, 25, 12, 44, 13, lead, nave);
    s.gable(25, 8, 38, 12, 44, 7, seams(mul(lead, 1.05), 2), over(ashlar(c, 5)), true);
    s.gable(12, 26, 25, 10, 26, 5, seams(lead, 2), ashlar(c, 5), true);
    s.gable(40, 26, 25, 10, 26, 5, seams(lead, 2), ashlar(c, 5), true);
    // front gable of the nave rising behind the porch
    slab(s, 'y', 52.6, 24.6, 37.4, 25, 42, 1.4, over(ashlar(c, 8), win({ o: 31, w: 2, z0: 28, zs: 33, g: GLASS, f: mul(c, 1.15), bars: true })), mul(c, 1.05));
    // the porch: a higher central bay, zigzag arches
    const porch = over(ashlar(c, 9, 2.4, 2), win({ o: 31, p: 6.6, a: 7.6, b: 54.4, w: 2.3, z0: 4, zs: 15, k: 'p', g: 0x54493c, f: mul(c, 1.13), fw: 0.6 }), band(26, 28, mul(c, 1.1)), (u, z) => (z > 26.8 && Math.floor(u * 1.4) & 1 ? mul(c, 0.8) : -1));
    s.box(7.6, 52, 4, 46.8, 5.4, 24, mul(c, 1.02), ashlar(c, 6), porch);
    s.box(26.8, 52, 4, 8.4, 6.2, 30, mul(c, 1.02), ashlar(c, 6), over(ashlar(c, 9, 2.4, 2), win({ o: 31, w: 2.8, z0: 4, zs: 18, k: 'p', g: 0x4a4034, f: mul(c, 1.18), fw: 0.8 }), win({ o: 31, p: 1.8, a: 27, b: 35, w: 0.5, z0: 27.5, zs: 29.5, g: 0x4a4034 }), band(32.4, 34, mul(c, 1.12))));
    for (const i of [15, 23, 39, 47]) s.rev(i, 54.7, 28, domeP(2, 3.6), lead);
    // silver dome over the crossing
    s.box(23, 11, 25, 16, 16, 15, mul(lead, 0.95), over(ashlar(c, 5), win({ o: 19, p: 4, w: 0.9, z0: 30, zs: 35, g: GLASS, f: mul(c, 1.12) })));
    drumDome(s, 31, 19, 40, 8.3, 9, 20, c, mul(lead, 1.12), 20, 7);
    // square minaret with a pillared lantern
    s.box(3, 3, 4, 7, 7, 72, mul(c, 1.05), over(ashlar(c, 11), band(30, 31.5, mul(c, 1.1)), band(56, 57.5, mul(c, 1.1)), win({ o: 6.5, w: 0.8, z0: 40, zs: 48, k: 'p', g: GLASS, f: mul(c, 1.12) })));
    s.box(2, 2, 76, 9, 9, 3, mul(c, 1.05), mul(c, 1.02));
    s.box(3.6, 3.6, 79, 5.8, 5.8, 15, mul(c, 1.05), over(ashlar(c, 11), win({ o: 6.5, p: 2.4, a: 3.8, b: 9.2, w: 0.75, z0: 81, zs: 88, g: 0x54493c })));
    s.rev(6.5, 6.5, 94, domeP(2.7, 8, 0.4), ribs(lead, 16));
    finial(s, 6.5, 6.5, 102, 5);
    for (const [i, j, r] of [[60, 16, 3.4], [61, 28, 3], [60, 42, 3.6], [14, 63, 3], [46, 63, 3.2]]) tree(s, i, j, 4, r, 0x7d8f55, i + j);
    for (const [i, j] of [[62, 54], [26, 64]]) cypress(s, i, j, 4, 1.5, 24, i);
    s.rev(36, 63.5, 4, [[3, 0], [3, 2.4]], mul(c, 1.05), undefined, 0x63b4d6);
  });
}

function masjidNabawi(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#efe8dc'));
  const green = hx(str(p.dome, '#27ae60'));
  const gray = 0xb9aea2;
  return model(68, 68, (s) => {
    ground(s, 0xece7dc);
    const wall = (o: number) => over(ashlar(c, 3), win({ o, p: 4.4, w: 1.25, z0: 6, zs: 14, k: 'p', g: 0x6a5a40, f: gray, fw: 0.45 }), win({ o, p: 4.4, w: 1.25, z0: 21, zs: 24.5, g: GLASS, f: gray, fw: 0.35 }), strips(o + 2.2, 4.4, 0.4, 4, 30, mul(c, 1.05)), band(18, 19.2, gray), band(30, 33, mul(c, 1.05)), (u, z) => (z > 31 && Math.floor(u * 2) & 1 ? gray : -1));
    s.box(9, 6, 4, 50, 46, 29, paving(mul(c, 0.96), 4.4, 3), wall(8.2), wall(11.2));
    // sliding domes in rows over the great extension
    for (let k = 0; k < 6; k++)
      for (let l = 0; l < 3; l++) {
        const i = 13.5 + k * 8.2;
        const j = 28.5 + l * 8.4;
        s.box(i - 2.6, j - 2.6, 33, 5.2, 5.2, 2, mul(c, 1.02), c);
        s.rev(i, j, 35, domeP(2.4, 5.4), (az, z) => ((Math.floor(az * 16) + Math.floor(z / 1.4)) & 1 ? 0xd8c9a4 : 0xeadfc4));
        finial(s, i, j, 40, 2.4);
      }
    // the old Ottoman hall: many small lead domes and the Green Dome over the tomb
    s.box(11, 7, 33, 46, 17, 4, mul(c, 0.94), ashlar(c, 4));
    for (let k = 0; k < 9; k++) for (let l = 0; l < 3; l++) if (!(k > 5 && k < 8 && l > 0)) smallDome(s, 14 + k * 5, 10 + l * 5.4, 37, 2.1, c, 0xa9b0b2, 1.4, 3.8);
    s.ngon(46.5, 17.5, 37, [[6, 0], [6, 7]], 8, 1 / 16, over(c, win({ o: 0, p: 2.2, w: 0.6, z0: 1.5, zs: 4, g: GLASS })), c);
    s.rev(46.5, 17.5, 44, domeP(5.9, 17, 0.25), ribs(green, 22, 15.5, 0.85, 1.1));
    finial(s, 46.5, 17.5, 60.5, 8);
    // gate block with two inner minarets
    s.box(27, 50, 4, 14, 4, 36, mul(c, 1.02), ashlar(c, 5), over(ashlar(c, 5), win({ o: 34, p: 4.2, a: 27.5, b: 40.5, w: 1.5, z0: 4, zs: 17, k: 'p', g: 0x8a6a34, f: gray, fw: 0.45 }), band(28, 29.4, gray), band(37.6, 40, mul(c, 1.06))));
    // the ten-tier Medina minarets: square, octagon, round, crescent
    for (const [i, j] of FOUR) {
      const m = over(ashlar(c, 8), win({ o: i, w: 0.9, z0: 16, zs: 30, k: 'p', g: gray, f: mul(c, 0.9) }));
      const m2 = over(ashlar(c, 8), win({ o: j, w: 0.9, z0: 16, zs: 30, k: 'p', g: gray, f: mul(c, 0.9) }));
      s.box(i - 2.7, j - 2.7, 4, 5.4, 5.4, 40, c, m2, m);
      s.box(i - 3.3, j - 3.3, 44, 6.6, 6.6, 3, mul(c, 0.94), (u, z) => (z < 46.2 && Math.floor(u * 2.4) & 1 ? gray : mul(c, 1.03)));
      s.ngon(i, j, 47, [[2.5, 0], [2.5, 26], [3.1, 28], [3.1, 31]], 8, 1 / 16, courses(c, gray, 3.4, 1.4), mul(c, 0.94));
      s.rev(i, j, 78, [[1.8, 0], [1.8, 24], [2.5, 26], [2.5, 28.6]], (az, z) => (z < 24 ? ((az * 8 + z * 0.08) % 1 < 0.25 ? gray : c) : Math.floor(az * 20) & 1 && z > 26 ? gray : c), undefined, mul(c, 0.94));
      s.rev(i, j, 106, [[1.2, 0], [1.2, 9], [1.6, 9.6], [1.1, 14], [0, 19]], (az, z) => (z < 9 ? (Math.floor(az * 10) & 1 ? 0x8a8074 : c) : mul(c, 1.03)));
      finial(s, i, j, 124, 7);
    }
    // the giant white umbrellas of the plaza
    for (let k = 0; k < 5; k++) {
      const i = 14.5 + k * 9.6;
      s.rod(i, 60.5, 4, 17, 1, 0xd8c08a);
      s.poly([[i - 3.7, 56.8, 19], [i + 3.7, 56.8, 19], [i + 3.7, 64.2, 19], [i - 3.7, 64.2, 19]], (u, v) => (Math.abs(Math.abs(u - i) - Math.abs(v - 60.5)) < 0.25 ? 0xd8c08a : Math.max(Math.abs(u - i), Math.abs(v - 60.5)) > 3.2 ? 0x8fb4c8 : 0xf8f6ef));
    }
  });
}

/** Sultan Qaboos: pale sandstone, a gilded lattice over the dome, arcades along both sides. */
function sultanQaboos(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e8dcc4'));
  const gold = hx(str(p.dome, '#c9a65a'));
  return model(68, 68, (s) => {
    ground(s, 0xe3dccb);
    s.flat(56, 14, 11, 40, 4.3, lawn(0x7fae58));
    s.flat(14, 58, 40, 9, 4.3, lawn(0x7fae58, 3));
    const rib = (o: number, z0: number, h: number) => over(ashlar(c, 4), arcade({ o, p: 3.6, w: 1.3, z0: z0 + 0.5, zs: z0 + h * 0.55, k: 'p', c, f: mul(c, 1.07), fw: 0.25 }), band(z0 + h - 1.8, z0 + h, mul(c, 1.07)));
    s.box(8, 8, 4, 46, 46, 14, paving(mul(c, 1.02), 3, 3), rib(10, 4, 14), rib(10, 4, 14));
    const wall = (o: number) => over(ashlar(c, 6), win({ o, p: 5, w: 1.1, z0: 20, zs: 32, k: 'p', g: 0x50606c, f: mul(c, 1.1), fw: 0.5, bars: true }), strips(o + 2.5, 5, 0.6, 18, 42, mul(c, 1.05)), band(39, 40, mul(c, 0.92)), (u, z) => (z > 42 ? (Math.floor(u * 1.2) & 1 ? mul(c, 1.08) : mul(c, 0.8)) : -1));
    s.box(14, 14, 18, 34, 34, 27, mul(c, 1.02), wall(31), wall(31));
    slab(s, 'y', 49.4, 25, 37, 4, 52, 3, over(ashlar(c, 8), iwan(31, 4, 4, 30, mul(c, 0.76), 0x6a4a2c, mul(c, 1.14)), band(50, 52, mul(c, 1.1))), c);
    slab(s, 'x', 49.4, 25, 37, 4, 52, 3, over(ashlar(c, 8), iwan(31, 4, 4, 30, mul(c, 0.76), 0x6a4a2c, mul(c, 1.14)), band(50, 52, mul(c, 1.1))), c);
    s.rev(31, 31, 45, [[11, 0], [11, 10], [11.5, 10.6], [11.5, 12]], (az, z) => ((az * 24) % 1 > 0.45 && z > 2 && z < 8 ? 0x50606c : c));
    // inner white shell under a gold net
    s.rev(31, 31, 57, bulbP(11.6, 36, 0.94, 0.7), (az, z) => {
      const t = az * 26 + z * 0.16;
      const b = az * 26 - z * 0.16;
      return t - Math.floor(t) < 0.22 || b - Math.floor(b) < 0.22 ? mul(gold, 1.1) : z > 33 ? gold : mul(gold, 0.62);
    });
    finial(s, 31, 31, 92, 9);
    // slender minarets, the tallest one behind the hall
    const m = (i: number, j: number, h: number, r: number) => {
      s.box(i - r - 0.5, j - r - 0.5, 4, 2 * r + 1, 2 * r + 1, 24, c, over(ashlar(c, 9), win({ o: 0, w: 0, z0: 0, zs: 0 })));
      s.ngon(i, j, 28, [[r, 0], [r, h * 0.45], [r + 0.8, h * 0.45 + 2], [r + 0.8, h * 0.45 + 4]], 8, 1 / 16, ashlar(c, 5), mul(c, 0.9));
      s.rev(i, j, 28 + h * 0.45 + 4, [[r * 0.75, 0], [r * 0.75, h * 0.3], [r * 1.15, h * 0.3 + 2], [r * 1.15, h * 0.3 + 4]], ashlar(c, 5), undefined, mul(c, 0.9));
      s.rev(i, j, 32 + h * 0.75 + 4, [[r * 0.55, 0], [r * 0.55, 8]], (az) => (Math.floor(az * 8) & 1 ? 0x6a5a48 : c));
      s.rev(i, j, 44 + h * 0.75, bulbP(r * 0.75, 7, 0.85), gold);
      finial(s, i, j, 51 + h * 0.75, 5);
    };
    for (const [i, j] of FOUR) m(i, j, i + j === 12 ? 130 : 90, i + j === 12 ? 2.4 : 1.9);
    for (const [i, j] of [[60, 20], [60, 34], [60, 48], [20, 62], [34, 62], [48, 62]]) palm(s, i, j, 4.3, 14, i + j);
  });
}

// ---------------------------------------------------------------- Maghreb: square minarets

/** Square tower with interlaced arches, a merloned crown and a small lantern with gilded balls. */
function squareMinaret(s: Scene, i: number, j: number, z: number, w: number, h: number, c: number, green: number, lantern: number, balls: number, tile: Mat) {
  const faces = (o: number): Mat => over(
    ashlar(c, 12, 2.6, 2),
    win({ o, w: w * 0.3, z0: z + h * 0.1, zs: z + h * 0.26, k: 'p', g: mul(c, 0.86), f: mul(c, 1.1), fw: 0.3 }),
    win({ o, w: w * 0.1, z0: z + h * 0.13, zs: z + h * 0.2, k: 'p', g: 0x4a3a2c }),
    win({ o, p: w * 0.42, a: o - w * 0.45, b: o + w * 0.45, w: w * 0.13, z0: z + h * 0.38, zs: z + h * 0.47, k: 'o', g: 0x5a4838, f: mul(c, 1.12), fw: 0.25 }),
    within(o - w * 0.4, o + w * 0.4, (u, zz) => {
      const a = Math.abs((((u - o) * 1.2 + (zz - z) * 0.32 + 40) % 2) - 1);
      const b = Math.abs((((u - o) * 1.2 - (zz - z) * 0.32 + 80) % 2) - 1);
      return a < 0.2 || b < 0.2 ? mul(c, 1.12) : mul(green, 0.9);
    }, z + h * 0.6, z + h * 0.84),
    within(-99, 99, tile, z + h * 0.89, z + h - 1.5), band(z + h * 0.87, z + h * 0.89, mul(c, 1.1)), band(z + h - 1.5, z + h, mul(c, 1.12)),
  );
  s.box(i - w / 2, j - w / 2, z, w, w, h, mul(c, 1.05), faces(j), faces(i));
  for (let k = 0; k < 5; k++) {
    const t = -w / 2 + (w / 5) * (k + 0.25);
    s.box(i + w / 2 - 0.6, j + t, z + h, 0.6, w / 10, 2.6, mul(c, 1.1), c);
    s.box(i + t, j + w / 2 - 0.6, z + h, w / 10, 0.6, 2.6, mul(c, 1.1), c);
  }
  const v = w * 0.5;
  s.box(i - v / 2, j - v / 2, z + h, v, v, lantern, mul(c, 1.05), over(ashlar(c, 3), win({ o: j, w: v * 0.22, z0: z + h + 3, zs: z + h + lantern * 0.55, k: 'p', g: 0x4a3a2c }), within(-99, 99, tile, z + h + lantern - 4, z + h + lantern - 1)), over(ashlar(c, 3), win({ o: i, w: v * 0.22, z0: z + h + 3, zs: z + h + lantern * 0.55, k: 'p', g: 0x4a3a2c }), within(-99, 99, tile, z + h + lantern - 4, z + h + lantern - 1)));
  s.rev(i, j, z + h + lantern, domeP(v * 0.46, v * 1.3, 0.3), ribs(c, 12));
  let at = z + h + lantern + v * 1.3;
  s.rod(i, j, at - 1, at + balls * 3 + 2, 0.5, GOLD);
  for (let k = 0; k < balls; k++) {
    const r = 1 - k * 0.22;
    s.rev(i, j, at, [[0, 0], [r * 0.8, r * 0.6], [r, r * 1.3], [r * 0.7, r * 2.1], [0, r * 2.6]], GOLD);
    at += r * 2.9;
  }
}

function koutoubia(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#c9a07a'));
  const green = hx(str(p.dome, '#2e7d32'));
  return model(68, 68, (s) => {
    ground(s, 0xd2a887);
    const wall = (o: number) => over(brickwork(c, 3), win({ o, p: 5, w: 1.3, z0: 5, zs: 11, k: 'p', g: 0x5a4030, f: mul(c, 1.13), fw: 0.35 }), (u, z) => (z > 21.4 && Math.floor(u * 1.4) & 1 ? mul(c, 0.72) : -1), band(18.6, 19.6, mul(c, 1.14)));
    s.box(16, 14, 4, 44, 40, 19, mul(c, 1.05), wall(16.5), wall(18.5));
    // parallel naves under green glazed tiles
    for (let k = 0; k < 7; k++) s.gable(18 + k * 5.8, 16, 23, 5.4, 36, 6, tiles(green, k), brickwork(c, k), true, 0.2);
    s.gable(18, 16, 23, 40, 6, 9, tiles(green, 9), brickwork(c, 3), false, 0.2);
    squareMinaret(s, 11, 50, 4, 14, 122, c, 0x9c7450, 30, 3, mosaic(0x3f9a8c, 0x2a6f66, 0xf0e4c8, 1));
    // rose garden and palms
    s.flat(24, 58, 42, 9, 4.3, lawn(0x7fa653, 5));
    s.flat(62, 14, 5, 42, 4.3, lawn(0x7fa653, 8));
    pool(s, 38, 60, 10, 5, 4, 0xe0c4a4);
    for (const [i, j, h] of [[27, 62, 26], [34, 65, 20], [54, 61, 28], [62, 64, 22], [64, 48, 26], [64, 34, 20], [64, 20, 24]]) palm(s, i, j, 4, h, i);
    for (let k = 0; k < 9; k++) tree(s, 25 + k * 4.4, 57.2, 4, 0.9, k & 1 ? 0xc94a5e : 0x5f8f3e, k);
  });
}

function hassanII(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e8e0d0'));
  const green = hx(str(p.dome, '#2e7d5a'));
  const tile = mosaic(0x3fa08a, 0x1f6f66, 0xf3ead2, 1);
  return model(68, 68, (s) => {
    ground(s, 0xe2d8c6);
    // sea wall washed by the Atlantic
    const wall = (o: number) => over(ashlar(c, 3), win({ o, p: 6, w: 2, z0: 5, zs: 18, k: 'o', g: 0x7d6a4c, f: green, fw: 0.45 }), win({ o, p: 6, w: 1.1, z0: 5, zs: 13, k: 'p', g: 0xb08a48 }), strips(o + 3, 6, 0.6, 4, 38, mul(c, 1.05)), within(-99, 99, tile, 29, 33), band(28, 29, mul(c, 1.08)), band(36.4, 38, mul(c, 1.1)));
    s.box(18, 12, 4, 46, 40, 34, mul(c, 1.03), wall(17), wall(23));
    const up = over(ashlar(c, 6), win({ o: 25, p: 4, w: 1, z0: 41, zs: 47, k: 'o', g: GLASS, f: mul(c, 1.1) }), band(52, 54, mul(c, 1.1)));
    s.box(20, 20, 38, 42, 24, 16, mul(c, 1.03), up);
    // the great sliding roof of green tiles in stepped hips
    const green2 = tiles(green, 3, 2);
    s.hip(17.4, 11.4, 38, 47, 41, 4, 3, green2, mul(green, 0.9));
    s.hip(19.4, 19.4, 54, 43, 25.2, 9, 7, green2, mul(green, 0.9));
    s.box(30, 28, 63, 22, 8, 3, mul(green, 1.1), mul(c, 1.02));
    s.hip(29.4, 27.4, 66, 23.2, 9.2, 5, 4.4, green2, mul(green, 0.9));
    // portal toward the esplanade
    slab(s, 'y', 53.4, 34, 48, 4, 46, 3, over(ashlar(c, 8), within(35, 47, tile, 34, 43), iwan(41, 4.2, 4, 22, mul(c, 0.74), 0xb08a48, green), band(44, 46, mul(c, 1.12))), mul(c, 1.05));
    squareMinaret(s, 10, 32, 4, 13, 164, c, green, 27, 3, tile);
    // esplanade arcades and fountains
    for (const i of [24, 58]) {
      s.rev(i, 61, 4, [[2.8, 0], [2.8, 2.2]], mul(c, 1.02), undefined, 0x63b4d6);
      s.rod(i, 61, 6, 11, 1, 0xe6f4fa);
    }
    s.flat(3, 57, 62, 0.8, 4.3, 0x8fa39a);
    s.flat(3, 65, 62, 0.8, 4.3, 0x8fa39a);
  });
}

function algiers(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  const blue = hx(str(p.dome, '#7aa6c2'));
  return model(68, 68, (s) => {
    ground(s, 0xe4dfd2);
    pool(s, 24, 57, 40, 8, 4, 0xefe9dc);
    const arcs = (o: number) => over(plain(c, 3), arcade({ o, p: 4, w: 1.5, z0: 5, zs: 15, k: 'p', c, f: mul(c, 0.92), fw: 0.25 }), band(21, 22, mul(c, 0.92)));
    s.box(18, 10, 4, 46, 44, 18, mul(c, 0.98), arcs(12), arcs(20));
    const lattice: Mat = (u, z) => ((Math.floor(u * 2) + Math.floor(z / 1.5)) & 1 ? 0x8fa6b4 : mul(c, 0.93));
    const hall = (o: number) => over(plain(c, 6), win({ o, p: 5, w: 1.6, z0: 24, zs: 40, k: 'q', g: 0x7d95a6, bars: true }), within(-99, 99, lattice, 42, 45), band(46, 48, mul(c, 1.03)));
    s.box(24, 14, 22, 34, 34, 26, mul(c, 0.98), hall(16.5), hall(26.5));
    s.ngon(41, 31, 48, [[14, 0], [14, 7]], 8, 1 / 16, over(plain(c, 3), (u, z) => (z > 1.5 && z < 5.5 ? lattice(u, z) : -1)), mul(c, 0.98));
    s.rev(41, 31, 55, domeP(12.6, 29), (az, z) => {
      const t = az * 24 + z * 0.07;
      const b = az * 24 - z * 0.07;
      return t - Math.floor(t) < 0.12 || b - Math.floor(b) < 0.12 ? mul(blue, 1.35) : z > 28.6 ? GOLD : blue;
    });
    finial(s, 41, 31, 84, 8);
    // the 265 m tower: a slab of screens, each stage divided by a sky lobby
    const w = 11;
    const [ti, tj] = [9, 54];
    const tower = (o: number): Mat => (u, z) => {
      const y = z - 4;
      const e = Math.abs(u - o);
      if (y < 7) return mul(c, 0.92);
      if (y % 33 < 4) return e < w * 0.42 ? 0x5a7488 : mul(c, 0.98);
      if (e > w * 0.4) return c;
      if (e < 0.5) return mul(c, 0.96);
      return (Math.floor((u - o) * 2.4) + Math.floor(y / 1.5)) & 1 ? 0x94aab8 : mul(c, 0.9);
    };
    s.box(ti - w / 2, tj - w / 2, 4, w, w, 168, mul(c, 0.96), tower(tj), tower(ti));
    s.box(ti - 3.6, tj - 3.6, 172, 7.2, 7.2, 20, 0x9fc3d6, (u, z) => ((u * 1.4) % 1 < 0.2 || z % 4 < 0.6 ? 0xdfe8ec : 0x7ba0b6));
    s.ngon(ti, tj, 192, [[4, 0], [0, 7]], 4, 1 / 8, 0xa9cada);
    finial(s, ti, tj, 198, 10);
    for (const [i, j] of [[21, 60], [66, 20], [66, 32], [66, 44]]) palm(s, i, j, 4, 15, i + j);
  });
}

// ---------------------------------------------------------------- South-East Asia, Russia, India

function putra(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e8c7b8'));
  const rose = hx(str(p.dome, '#d98c8c'));
  const net = (n: number, k: number): Mat => (az, z) => {
    const t = az * n + z * k;
    const b = az * n - z * k;
    const x = t - Math.floor(t);
    const y = b - Math.floor(b);
    return x < 0.16 || y < 0.16 ? 0xf6e6dc : x > 0.4 && x < 0.7 && y > 0.4 && y < 0.7 ? mul(rose, 0.8) : rose;
  };
  return model(68, 68, (s) => {
    // granite platform standing in the lake
    s.box(0, 0, 0, 68, 68, 4, paving(0xd8c3b4, 4, 2), over(ashlar(0xb69c8e, 2, 2, 4), win({ o: 2, p: 4, w: 1.2, z0: 0, zs: 1.4, g: 0x5a4a44 })));
    const wall = (o: number) => over(ashlar(c, 3), win({ o, p: 4.8, w: 1.6, z0: 6, zs: 19, k: 'p', g: 0x6d5a58, f: mul(c, 1.14), fw: 0.4, bars: true }), strips(o + 2.4, 4.8, 0.45, 4, 30, mul(c, 1.07)), band(26, 27, mul(rose, 0.95)), band(30, 32, mul(c, 1.1)));
    s.box(8, 6, 4, 46, 40, 28, mul(c, 1.03), wall(9.6), wall(11.8));
    s.ngon(31, 26, 32, [[16.5, 0], [16.5, 10]], 8, 1 / 16, over(ashlar(c, 5), win({ o: 0, p: 3, a: -6.2, b: 6.2, w: 0.95, z0: 2, zs: 6, k: 'p', g: 0x6d5a58, f: mul(c, 1.12) }), band(8.6, 10, mul(c, 1.1))), mul(c, 1.03));
    drumDome(s, 31, 26, 42, 13, 7, 1, c, rose, 30, 0);
    s.rev(31, 26, 49, domeP(13.2, 32, 0.35), net(22, 0.05));
    finial(s, 31, 26, 80, 9);
    for (const [i, j] of [[13, 11], [49, 11], [13, 41], [49, 41]]) {
      s.ngon(i, j, 32, [[3.8, 0], [3.8, 5]], 8, 1 / 16, over(c, win({ o: 0, w: 0.8, z0: 1, zs: 2.6, g: 0x6d5a58 })), c);
      s.rev(i, j, 37, domeP(3.9, 10, 0.35), net(12, 0.1));
      finial(s, i, j, 46.6, 4);
    }
    // sahn with a colonnade, and the monumental gate
    const col = (o: number) => over(ashlar(c, 7), arcade({ o, p: 4, w: 1.45, z0: 4.5, zs: 12, k: 'p', c: mul(c, 1.05), f: mul(c, 1.1), fw: 0.25 }), band(17.5, 19, mul(c, 1.1)));
    s.box(8, 46, 4, 4, 18, 15, mul(rose, 0.95), col(48), col(10));
    s.box(50, 46, 4, 4, 18, 15, mul(rose, 0.95), col(48), col(52));
    s.box(8, 60, 4, 46, 4, 15, mul(rose, 0.95), col(62), col(11));
    slab(s, 'y', 65, 24, 38, 4, 38, 6, over(ashlar(c, 9), within(25.5, 36.5, mosaic(c, rose, 0xf6e6dc, 1.5), 22, 35), iwan(31, 3.6, 4, 18, mul(c, 0.72), 0x5a4438, 0xf6e6dc), band(36, 38, mul(c, 1.12))), mul(c, 1.05), ashlar(c, 2));
    ngonRing(s, 31, 53, 4.4, 2.8, 6, 6, c, rose);
    // one tall minaret in five stages
    const [i, j] = [61, 9];
    s.box(i - 4, j - 4, 4, 8, 8, 20, mul(c, 1.05), over(ashlar(c, 4), iwan(j, 1.7, 4, 13, mul(c, 0.7), 0x5a4438, mul(c, 1.12))), over(ashlar(c, 4), iwan(i, 1.7, 4, 13, mul(c, 0.7), 0x5a4438, mul(c, 1.12))));
    let z = 24;
    for (const [r, h] of [[3.6, 44], [3.1, 34], [2.6, 26], [2.1, 18]]) {
      s.ngon(i, j, z, [[r, 0], [r, h - 4], [r + 1, h - 2], [r + 1, h]], 8, 1 / 16, over(ashlar(c, 5), win({ o: 0, w: r * 0.18, z0: 4, zs: h - 12, k: 'p', g: mul(rose, 0.85), f: mul(c, 1.1), fw: 0.2 }), band(h - 2, h, mul(c, 1.1))), mul(c, 0.95));
      z += h;
    }
    s.ngon(i, j, z, [[1.3, 0], [1.3, 9]], 8, 1 / 16, over(c, win({ o: 0, w: 0.33, z0: 1, zs: 6, g: 0x6d5a58 })));
    s.rev(i, j, z + 9, domeP(1.9, 8, 0.6), rose);
    finial(s, i, j, z + 17, 6);
    for (const [a, b] of [[60, 30], [60, 42], [60, 54]]) palm(s, a, b, 4, 16, a + b);
  });
}

/** Crystal Mosque: steel ribs and smoked glass, bulbs of mirrored panes. */
function crystal(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#9fd3e6'));
  const blue = hx(str(p.dome, '#74b9ff'));
  const steel = 0xe6edf0;
  const pane = (w: number, h: number, seed: number): Mat => (u, z) => {
    const x = u / w;
    const y = z / h;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    if (fx * w < 0.25 || fy * h < 0.6) return steel;
    const n = (Math.floor(x) * 7 + Math.floor(y) * 13 + seed) % 7;
    return mul(c, fx + fy > 1.35 ? 1.35 : n < 2 ? 0.66 : n < 4 ? 0.8 : 0.92);
  };
  const shell = (r: number, h: number): Mat => (az, z) => {
    const a = (az * Math.round(r * 3 + 8)) % 1;
    const y = (z / 3) % 1;
    if (a < 0.14 || y < 0.17) return steel;
    return mul(blue, (Math.floor(az * Math.round(r * 3 + 8)) + Math.floor(z / 3)) % 3 ? 0.92 : z > h * 0.55 ? 1.3 : 0.75);
  };
  return model(68, 68, (s) => {
    ground(s, 0xdadfe0);
    const dome = (i: number, j: number, z: number, r: number, h: number) => {
      s.rev(i, j, z, [[r * 0.84, 0], [r * 0.84, 4], [r * 0.95, 4.5], [r * 0.95, 6]], (az, y) => (y > 4 || (az * 24) % 1 < 0.25 ? steel : mul(c, 0.7)));
      s.rev(i, j, z + 6, bulbP(r, h, 0.86), shell(r, h));
      finial(s, i, j, z + 5 + h, r * 0.7 + 1.5);
    };
    const front = (o: number) => over(pane(2, 5, 3), win({ o, p: 8, w: 2.5, z0: 5, zs: 18, k: 'o', g: 0x33505f, f: steel, fw: 0.5, bars: true }), band(32, 34, steel), band(4, 6, 0xb9c4c8));
    s.box(12, 12, 4, 42, 42, 30, 0xcfd8dc, front(33), front(33));
    s.box(20, 20, 34, 26, 26, 14, 0xcfd8dc, over(pane(2, 4.6, 5), band(46, 48, steel)));
    slab(s, 'y', 57, 25, 41, 4, 42, 4, over(pane(2, 5, 8), iwan(33, 4.6, 4, 22, 0x4d7384, 0x223a46, steel), band(40, 42, steel)), 0xdfe8ec);
    slab(s, 'x', 57, 25, 41, 4, 42, 4, over(pane(2, 5, 8), iwan(33, 4.6, 4, 22, 0x4d7384, 0x223a46, steel), band(40, 42, steel)), 0xdfe8ec);
    dome(33, 33, 48, 10.5, 36);
    for (const [i, j] of [[16, 16], [50, 16], [16, 50], [50, 50]]) dome(i, j, 34, 4.4, 16);
    for (const [i, j] of FOUR) {
      s.ngon(i, j, 4, [[3, 0], [3, 34]], 8, 1 / 16, pane(1.15, 5, 2), steel);
      s.ngon(i, j, 38, [[3.7, 0], [3.7, 3]], 8, 1 / 16, (u, z) => (z > 2.2 || (u * 2) % 1 < 0.3 ? steel : mul(c, 0.8)), 0xcfd8dc);
      s.ngon(i, j, 41, [[2.4, 0], [2.4, 38]], 8, 1 / 16, pane(0.95, 5, 5), steel);
      s.ngon(i, j, 79, [[3.2, 0], [3.2, 3]], 8, 1 / 16, (u, z) => (z > 2.2 || (u * 2) % 1 < 0.3 ? steel : mul(c, 0.8)), 0xcfd8dc);
      s.ngon(i, j, 82, [[1.9, 0], [1.9, 24]], 8, 1 / 16, pane(0.75, 4, 1), steel);
      s.rev(i, j, 106, bulbP(2.6, 12, 0.75), shell(2, 12));
      finial(s, i, j, 118, 6);
    }
    for (const [i, j] of [[62, 22], [62, 46], [22, 62], [46, 62]]) palm(s, i, j, 4, 16, i + j);
  });
}

/** Omar Ali Saifuddien: white walls, a golden dome and the stone royal barge in its lagoon. */
function omarAli(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  const gold = hx(str(p.dome, '#e1b12c'));
  return model(68, 68, (s) => {
    s.box(0, 0, 0, 68, 68, 4, paving(0xe0dacb, 4, 2), ashlar(0xc3bba8, 2, 2, 4));
    if (p.pool) s.flat(10, 45, 48, 21, 4.4, water(0x3f8fb0));
    const wall = (o: number) => over(plain(c, 3), arcade({ o, p: 4, w: 1.45, z0: 6, zs: 16, c, f: mul(c, 0.93), fw: 0.3 }), win({ o, p: 4, w: 0.7, z0: 24, zs: 27, g: 0x4f7a6a, f: mul(c, 0.94) }), band(21, 22, 0xc8b06a), band(30, 32, mul(c, 1.02)), (u, z) => (z > 32 ? (Math.floor(u) & 1 ? mul(c, 0.8) : c) : -1));
    s.box(10, 8, 4, 48, 32, 29, mul(c, 0.96), wall(10), wall(14));
    slab(s, 'y', 42, 27, 41, 4, 40, 3, over(plain(c, 6), iwan(34, 3.6, 4, 20, mul(c, 0.78), 0x3f6a5a, 0xc8b06a), band(37.6, 38.6, 0xc8b06a), band(38.6, 40, c)), c);
    s.ngon(34, 24, 33, [[13, 0], [13, 12]], 8, 1 / 16, over(plain(c, 3), win({ o: 0, p: 3, a: -4.8, b: 4.8, w: 0.9, z0: 3, zs: 7, g: 0x4f7a6a, f: mul(c, 0.93) }), band(10.6, 12, mul(c, 1.02))), mul(c, 0.96));
    s.rev(34, 24, 45, [[10.6, 0], [10.6, 7]], (az, z) => ((az * 24) % 1 > 0.5 && z > 1.5 && z < 5.4 ? 0x4f7a6a : c));
    s.rev(34, 24, 52, bulbP(11.2, 32, 0.93, 0.6), (az, z) => ((az * 30 + (Math.floor(z / 2.5) & 1) * 0.5) % 1 < 0.12 || z % 2.5 < 0.5 ? mul(gold, 0.84) : (Math.floor(az * 30) * 5 + Math.floor(z / 2.5)) % 7 === 0 ? mul(gold, 1.35) : gold));
    finial(s, 34, 24, 83, 10);
    for (const [i, j] of [[14, 12], [54, 12], [14, 36], [54, 36]]) {
      s.ngon(i, j, 33, [[2.6, 0], [2.6, 9]], 8, 1 / 16, over(c, win({ o: 0, w: 0.6, z0: 1.5, zs: 5, g: mul(c, 0.5) })), c);
      s.rev(i, j, 42, bulbP(2.8, 9, 0.9), gold);
      finial(s, i, j, 51, 4);
    }
    for (const [i, j] of FOUR) {
      s.box(i - 2.4, j - 2.4, 4, 4.8, 4.8, 26, c, over(plain(c, 4), win({ o: j, w: 0.8, z0: 9, zs: 20, g: mul(c, 0.8) })), over(plain(c, 4), win({ o: i, w: 0.8, z0: 9, zs: 20, g: mul(c, 0.8) })));
      s.ngon(i, j, 30, [[2.1, 0], [2, 52], [2.9, 54], [2.9, 57]], 8, 1 / 16, (u, z) => (z > 54.5 && z < 56.4 && Math.floor(u * 3) & 1 ? mul(c, 0.72) : z % 13 < 0.8 ? 0xc8b06a : c), mul(c, 0.9));
      s.ngon(i, j, 87, [[1.5, 0], [1.5, 20]], 8, 1 / 16, over(c, win({ o: 0, w: 0.4, z0: 3, zs: 14, g: mul(c, 0.45) })), c);
      s.rev(i, j, 107, bulbP(2.1, 9, 0.85), gold);
      finial(s, i, j, 115.5, 6);
    }
    // the mahligai barge with raised prow and stern, joined to the mosque by a bridge
    if (p.pool) {
      const hull = (x: number) => 3.2 + ((x - 34) / 13) ** 4 * 7;
      for (let x = 21; x < 47; x += 0.5) {
        const w = 3.4 * Math.sqrt(Math.max(0.05, 1 - ((x - 34) / 13.4) ** 2));
        s.box(x, 57 - w, 4.4, 0.5, 2 * w, hull(x), mul(c, 0.94), mul(c, 0.9), (u, z) => (z > 4.4 + hull(x) - 1 ? gold : mul(c, 0.92)));
      }
      ngonRing(s, 34, 57, 7.6, 3, 9, 8, c, gold);
      s.box(33, 43, 5.4, 2, 11, 1.2, mul(c, 1.02), c);
    }
  });
}

function kulSharif(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  const blue = hx(str(p.dome, '#2e86de'));
  const turq = mix2(blue);
  return model(68, 68, (s) => {
    ground(s, 0xcfc9bc);
    s.box(10, 10, 4, 48, 48, 6, paving(0xd9d4c8, 3, 4), ashlar(0xb9a99a, 3));
    // eight-pointed plan: two squares, one turned
    const lancet = (o: number, z0: number, h: number, p2 = 5) => over(plain(c, 5), win({ o, p: p2, w: 1.15, z0: z0 + 3, zs: z0 + h * 0.58, k: 'p', g: 0x4f86a8, f: mul(c, 0.9), fw: 0.4, bars: true }), band(z0 + h - 1.6, z0 + h, mul(c, 1.02)), band(z0 + h - 3, z0 + h - 2.2, turq));
    s.box(17, 17, 10, 34, 34, 38, mul(c, 0.95), lancet(34, 10, 38), lancet(34, 10, 38));
    s.ngon(34, 34, 10, [[19, 0], [19, 30]], 4, 0, over(plain(c, 7), win({ o: 0, p: 5.4, w: 1.2, z0: 3, zs: 17, k: 'p', g: 0x4f86a8, f: mul(c, 0.9), fw: 0.4, bars: true }), band(27, 28, turq)), mul(c, 0.95));
    // pointed gables with great tulip windows
    const big = (o: number) => over(plain(c, 8), win({ o, w: 5, z0: 14, zs: 34, k: 'p', g: 0x4f86a8, f: turq, fw: 0.7, bars: true }), win({ o, w: 1.6, z0: 10, zs: 20, k: 'p', g: 0x3a4a56, f: c }));
    slab(s, 'x', 53, 27, 41, 10, 42, 3, big(34), c);
    slab(s, 'y', 53, 27, 41, 10, 42, 3, big(34), c);
    s.gable(34, 27, 52, 19, 14, 15, plain(mul(c, 0.96), 2), c, false, 0.3);
    s.gable(27, 34, 52, 14, 19, 15, plain(mul(c, 0.96), 2), c, true, 0.3);
    // ring of small spires, then the drum and the blue dome like the Kazan crown
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      const [i, j] = [34 + Math.cos(a) * 15, 34 + Math.sin(a) * 15];
      s.ngon(i, j, 40, [[1.6, 0], [1.6, 18], [2, 19]], 8, 1 / 16, c);
      s.rev(i, j, 59, coneP(1.9, 13), ribs(turq, 8));
    }
    s.ngon(34, 34, 48, [[12, 0], [12, 16], [12.6, 17]], 8, 1 / 16, over(plain(c, 3), win({ o: 0, p: 3, a: -4.6, b: 4.6, w: 0.9, z0: 3, zs: 9, k: 'p', g: 0x4f86a8, f: mul(c, 0.9) }), band(15, 17, turq)), c);
    s.rev(34, 34, 65, [[11.6, 0], [11.8, 4], [11, 12], [9, 21], [6, 29], [3.2, 34], [1.6, 38], [0.8, 44]], (az, z) => {
      const a = (az * 16) % 1;
      return z > 36 ? GOLD : a < 0.1 ? mul(turq, 1.4) : Math.abs(a - 0.55) < 0.45 * Math.max(0, 1 - z / 15) ? mul(c, 0.96) : a < 0.2 ? mul(turq, 0.75) : turq;
    });
    finial(s, 34, 34, 108, 9);
    for (const [i, j] of FOUR) {
      s.ngon(i, j, 4, [[3.2, 0], [3.2, 24], [2.6, 27]], 8, 1 / 16, over(plain(c, 4), win({ o: 0, w: 0.6, z0: 6, zs: 18, k: 'p', g: 0x4f86a8, f: mul(c, 0.9) })));
      s.ngon(i, j, 4, [[2.4, 27], [2, 100], [3, 103], [3, 107]], 8, 1 / 16, (u, z) => (z > 104 && z < 106 && Math.floor(u * 3) & 1 ? mul(c, 0.7) : z % 18 < 0.9 ? turq : Math.abs(u) < 0.25 ? mul(c, 0.92) : c), mul(c, 0.9));
      s.ngon(i, j, 111, [[1.6, 0], [1.6, 12], [2.1, 13]], 8, 1 / 16, over(c, win({ o: 0, w: 0.4, z0: 2, zs: 8, k: 'p', g: 0x4f6a78 })));
      s.rev(i, j, 124, [[2.2, 0], [1.4, 9], [0.6, 22], [0, 32]], ribs(turq, 8));
      finial(s, i, j, 154, 6);
    }
  });
}
const mix2 = (b: number) => (((b >> 16) & 255) << 16) | (Math.min(255, ((b >> 8) & 255) + 34) << 8) | Math.max(0, (b & 255) - 14);

/** Mevlana, Konya: the turquoise fluted tower over the tomb, small lead domes, dervish cells. */
function mevlana(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e8e0d0'));
  const turq = 0x2fa39a;
  const deep = hx(str(p.dome, '#2e8b57'));
  const lead = 0x8b98a3;
  return model(68, 68, (s) => {
    ground(s, 0xcfc4ae);
    const wall = (o: number, z1: number) => over(ashlar(c, 3), win({ o, p: 5, w: 1, z0: 8, zs: 14, k: 'q', g: GLASS, f: mul(c, 1.1) }), win({ o, p: 5, w: 0.8, z0: 20, zs: 23, k: 'p', g: GLASS, f: mul(c, 1.1) }), band(z1 - 2, z1, mul(c, 1.08)), band(4, 7, mul(c, 0.88)));
    // tomb block on the left, semahane and mosque with bigger domes on the right
    s.box(6, 8, 4, 28, 30, 30, seams(lead, 2), wall(12, 34), wall(9, 34));
    s.box(34, 8, 4, 26, 26, 27, seams(lead, 2), wall(11, 31), wall(37, 31));
    drumDome(s, 46, 21, 31, 9.4, 6, 17, c, lead, 24, 6);
    for (const [i, j] of [[36.5, 11], [56, 11], [36.5, 31], [56, 31]]) smallDome(s, i, j, 31, 1.7, c, lead);
    for (const [i, j] of [[29, 13], [29, 22], [29, 31], [11, 33], [20, 33]]) smallDome(s, i, j, 34, 3.7, c, lead, 3);
    // Kubbe-i Hadra: sixteen rounded flutes and a pointed cone, all in turquoise tile
    const [ci, cj] = [16, 19];
    s.box(ci - 8, cj - 8, 34, 16, 16, 9, lead, over(ashlar(c, 6), win({ o: ci, p: 4, w: 0.8, z0: 36, zs: 39.5, k: 'p', g: GLASS, f: mul(c, 1.1) })));
    const flute = (z0: number, z1: number, r0: number, r1: number, f: (az: number, z: number) => number) => s.rev(ci, cj, 0, [[r0, z0], [r1, z1]], f);
    const fl = (az: number) => {
      const a = (az * 16) % 1;
      return a < 0.12 ? 0.62 : a < 0.3 ? 0.84 : a < 0.62 ? 1.02 : a < 0.85 ? 1.14 : 0.9;
    };
    flute(43, 82, 7.4, 7.4, (az, z) => mul(z > 76 && z < 80 ? ((Math.floor(az * 80) + Math.floor(z)) % 3 ? 0x1d4f86 : 0xf0ead8) : z % 5 < 0.5 ? mul(turq, 0.9) : turq, fl(az)));
    s.rev(ci, cj, 82, [[7.4, 0], [8.1, 1], [8.1, 2.4]], 0x1f7f78);
    flute(84.4, 126, 8, 0.4, (az, z) => mul(z % 4 < 0.5 ? mul(turq, 0.86) : z < 89 ? mul(deep, 1.05) : turq, fl(az)));
    finial(s, ci, cj, 125, 12);
    // one minaret, brick with a lead cap
    minaret(s, 38, 6, 4, 0xc78f6c, { h: 92, r: 1.7, galleries: [68], capC: mul(lead, 0.85), cap: 18 });
    // dervish cells: a low row with a dome and a chimney each, round the marble court
    const cell = (o: number) => over(ashlar(c, 8), win({ o, p: 5, w: 0.85, z0: 6, zs: 11, k: 'q', g: 0x4a3626, f: mul(c, 1.1) }), band(14.6, 16, mul(c, 1.06)));
    s.box(4, 40, 4, 6, 26, 12, seams(lead, 2), cell(43), cell(7));
    s.box(4, 60, 4, 42, 6, 12, seams(lead, 2), cell(63), cell(13));
    for (let k = 0; k < 5; k++) smallDome(s, 7, 43 + k * 4.6, 16, 1.9, c, lead, 1);
    for (let k = 0; k < 8; k++) {
      smallDome(s, 12.5 + k * 4.6, 63, 16, 1.9, c, lead, 1);
      s.box(14.6 + k * 4.6, 61.2, 16, 0.9, 0.9, 6, mul(c, 0.9), mul(c, 0.92));
    }
    ngonRing(s, 24, 50, 4, 4, 8, 7, 0xf0ebdf, lead);
    // rose garden
    s.flat(48, 40, 18, 26, 4.3, lawn());
    for (let k = 0; k < 12; k++) tree(s, 50.5 + (k % 3) * 6, 43 + Math.floor(k / 3) * 6.4, 4.3, k % 2 ? 1.2 : 1.6, k % 2 ? 0xc9455a : 0x5f8f3e, k);
  });
}

function goldenTemple(p: Params): LandmarkSprite {
  const gold = hx(str(p.dome, '#e1b12c'));
  const m = 0xf2ede2;
  return model(68, 68, (s) => {
    // the marble walk round the holy tank
    s.box(0, 0, 0, 68, 68, 4, (i, j) => ((Math.floor(i / 2) + Math.floor(j / 2)) & 1 ? 0xece6d8 : 0xe0d8c6), ashlar(0xd8d0be, 2, 2, 4));
    s.flat(6, 6, 56, 56, 4.4, (i, j) => {
      // golden reflection in front of the temple
      const d = Math.abs(i - 34) + Math.abs(j - 45);
      return d < 12 && Math.sin(i * 2 + j * 3) > 0.1 ? 0xb79a52 : water(0x2f7fa6)(i, j);
    });
    for (let k = 7; k < 62; k += 3.4) {
      for (const [i, j] of [[62.4, k], [k, 62.4]]) s.rod(i, j, 4, 7.4, 0.5, mul(m, 0.9));
    }
    s.bar([62.4, 7, 7.4], [62.4, 61, 7.4], 0.5, m);
    s.bar([7, 62.4, 7.4], [61, 62.4, 7.4], 0.5, m);
    // causeway from the side gate
    s.box(44, 29.5, 4, 24, 5, 2.6, (i) => (Math.floor(i) & 1 ? 0xe9e2d2 : 0xf6f2e8), m);
    for (let k = 46; k < 60; k += 3) for (const j of [29.8, 34.2]) {
      s.rod(k, j, 6.6, 12, 0.5, gold);
      s.rod(k, j, 12, 13.6, 1.5, 0xf7e08a);
    }
    s.box(60, 25, 4, 7, 14, 22, mul(m, 1), over(plain(m, 3), iwan(32, 2.4, 6, 14, mul(m, 0.7), 0x6a5a40, gold), band(23.4, 26, mul(m, 1.02))));
    for (const j of [26.5, 32, 37.5]) chattri(s, 63.5, j, 26, 1.2, 3.6, m, gold, 4);
    // the shrine: marble below, gilded copper above
    s.box(20, 18, 4, 28, 28, 2.6, paving(m, 2, 3), m);
    const low = (o: number) => over(plain(m, 5), win({ o, p: 5, w: 1.4, z0: 7, zs: 14, k: 'o', g: 0x5a4a38, f: 0xc9a04a, fw: 0.3 }), (u, z) => (z > 19 && z < 22 && (Math.floor(u * 2) * 3 + Math.floor(z)) % 4 === 0 ? 0xb86a4a : -1));
    const emboss: Mat = (u, z) => {
      const n = (Math.floor(u * 2) * 5 + Math.floor(z) * 3) % 7;
      return mul(gold, n === 0 ? 0.76 : n === 3 ? 1.25 : (u * 1.1) % 1 < 0.14 ? 0.82 : 1);
    };
    const up = (o: number, z0: number) => over(emboss, win({ o, p: 4, w: 1.15, z0: z0 + 2, zs: z0 + 8, k: 'o', g: 0x6a4412, f: mul(gold, 1.3), fw: 0.3 }), band(z0 + 14, z0 + 16, mul(gold, 1.2)));
    s.box(23, 21, 6.6, 22, 22, 16.4, m, low(32), low(34));
    s.box(21.8, 19.8, 23, 24.4, 24.4, 1.4, mul(gold, 1.1), mul(gold, 0.95));
    s.box(23, 21, 24.4, 22, 22, 16, mul(gold, 0.95), up(32, 24.4), up(34, 24.4));
    s.box(22, 20, 40.4, 24, 24, 1.4, mul(gold, 1.1), mul(gold, 0.95));
    for (let k = 0; k < 7; k++) {
      for (const [i, j] of [[45.2, 21.4 + k * 3.5], [23.4 + k * 3.5, 43.2]]) {
        s.rev(i, j, 41.8, [[0.7, 0], [0.7, 1.6]], gold);
        s.rev(i, j, 43.4, domeP(0.9, 2.6, 0.5), mul(gold, 1.1));
      }
    }
    for (const [i, j] of [[24.4, 22.4], [43.6, 22.4], [24.4, 41.6], [43.6, 41.6]]) chattri(s, i, j, 41.8, 2.2, 7, gold, gold, 6.5);
    s.box(28, 26, 41.8, 12, 12, 12, mul(gold, 1.05), over(emboss, win({ o: 32, p: 3.4, w: 0.9, z0: 44, zs: 48.5, k: 'o', g: 0x6a4412, f: mul(gold, 1.3) })), over(emboss, win({ o: 34, p: 3.4, w: 0.9, z0: 44, zs: 48.5, k: 'o', g: 0x6a4412, f: mul(gold, 1.3) })));
    // low fluted lotus dome
    s.rev(34, 32, 53.8, [[5.4, 0], [6, 1], [6.7, 4], [6.6, 8], [5.4, 13], [3.4, 17], [1.3, 19], [0, 20]], (az, z) => mul(gold, z > 16 ? 1.2 : (az * 24) % 1 < 0.25 ? 0.76 : (az * 24) % 1 > 0.7 ? 1.22 : 1));
    finial(s, 34, 32, 73, 9, gold);
    // white ranges of the precinct on the far sides
    const far = (o: number) => over(plain(m, 8), arcade({ o, p: 3.6, w: 1.3, z0: 4, zs: 11, k: 'o', c: m, f: mul(m, 0.93), fw: 0.2 }), win({ o, p: 3.6, w: 0.8, z0: 20, zs: 24, k: 'o', g: 0x7d8a92, f: 0xc9a04a }), band(16, 17, mul(m, 0.92)), band(27, 28.4, 0xc9a04a));
    s.box(0, 0, 4, 5, 68, 25, 0xe6dfd0, far(3), far(2.5));
    s.box(0, 0, 4, 68, 5, 25, 0xe6dfd0, far(2.5), far(3));
    for (const k of [14, 34, 54]) {
      chattri(s, 2.6, k, 29, 2, 6, m, gold, 6);
      chattri(s, k, 2.6, 29, 2, 6, m, gold, 6);
    }
    // clock tower over the main gate
    s.box(0.2, 0.2, 29, 8, 8, 24, m, over(plain(m, 4), win({ o: 4.2, w: 1.6, z0: 42, zs: 46, g: 0xf8f4ea, f: 0xc9a04a })));
    s.rev(4.2, 4.2, 53, bulbP(4.2, 14, 0.9), m);
    finial(s, 4.2, 4.2, 67, 5);
  });
}

/** Every mosque (and the shrines filed with them) by landmark key. */
export function mosque(p: Params): LandmarkSprite | null {
  switch (p.k) {
    case 'tajMahal': return tajMahal(p);
    case 'ortakoy': return ortakoy(p);
    case 'muhammadAli': return muhammadAli(p);
    case 'bursaUlu': return bursaUlu(p);
    case 'badshahi': return badshahi(p);
    case 'faisalMosque': return faisal(p);
    case 'registan': return registan(p);
    case 'naqshJahan': return naqshJahan(p);
    case 'nasirolmolk': return nasirolmolk(p);
    case 'sheikhZayed': return sheikhZayed(p);
    case 'domeOfRock': return domeOfRock(p);
    case 'alAqsa': return alAqsa(p);
    case 'masjidNabawi': return masjidNabawi(p);
    case 'sultanQaboos': return sultanQaboos(p);
    case 'koutoubia': return koutoubia(p);
    case 'hassanII': return hassanII(p);
    case 'algiers': return algiers(p);
    case 'putra': return putra(p);
    case 'crystal': return crystal(p);
    case 'omarAliSaifuddien': return omarAli(p);
    case 'kulSharif': return kulSharif(p);
    case 'mevlana': return mevlana(p);
    case 'goldenTemple': return goldenTemple(p);
    case 'blueMosque': case 'suleymaniye': case 'selimiye': case 'camlica': case 'kocatepe': case 'eyupSultan': return ottoman(p);
    default: return null;
  }
}
