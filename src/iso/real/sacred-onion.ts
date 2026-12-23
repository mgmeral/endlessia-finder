/** Orthodox churches with onion domes. West fronts face +X. */
import { S as str, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  Scene, ballP, band, brickwork, cross, domeP, hx, lawn, model, mul, onionP, over, paving, plain, ribs, seams, strips, tiles, tree, win,
  type Mat,
} from './sacred-kit';

const GOLD = 0xe6b437;
const WHITE = 0xf2eee4;
const fr = (v: number) => v - Math.floor(v);

/** Dome skins: every pattern is a function of the turn (0..1) and the height. */
const swirl = (a: number, b: number, n: number, k: number): Mat => (az, z) => {
  const t = fr(az * n + z * k);
  return t < 0.5 ? (t < 0.1 ? mul(a, 0.8) : a) : t > 0.9 ? mul(b, 1.12) : b;
};
const zigzag = (a: number, b: number, n: number, h: number): Mat => (az, z) => {
  const t = Math.abs(fr(az * n) - 0.5) * 2;
  const v = fr((z + t * h * 0.7) / h);
  return v < 0.5 ? (v < 0.12 ? mul(a, 0.8) : a) : b;
};
/** Faceted studs, each lit on one side. */
const studs = (a: number, b: number, n: number, h: number): Mat => (az, z) => {
  const row = Math.floor(z / h);
  const x = fr(az * n + (row & 1) * 0.5) - 0.5;
  const y = fr(z / h) - 0.5;
  const d = Math.abs(x) + Math.abs(y);
  return d > 0.42 ? mul(b, 0.9) : x + y > 0 ? mul(a, 1.18) : mul(a, 0.84);
};
function onion(s: Scene, i: number, j: number, z: number, r: number, h: number, m: Mat | number, cr = 6, k = 0.85) {
  s.rev(i, j, z, onionP(r, h, 0.7, k), m);
  s.rev(i, j, z + h - 1.5, ballP(Math.max(0.4, r * 0.14), 2.4), GOLD);
  if (cr) cross(s, i, j, z + h, cr, GOLD, 2);
}
/** Ring of round-headed gables (kokoshniki) leaning in toward the drum. */
function kokoshniks(s: Scene, i: number, j: number, z: number, r0: number, r1: number, h: number, n: number, edge: number, fill: number) {
  s.rev(i, j, z, [[r0, 0], [r1, h]], (az, y) => {
    const x = Math.abs(fr(az * n) - 0.5) * 2;
    const t = y / h;
    const d = Math.hypot(x, t);
    return d > 1 ? -1 : d > 0.76 ? edge : d > 0.62 ? mul(edge, 0.62) : fill;
  }, undefined, -1);
  s.rev(i, j, z, [[r0 - 0.4, 0], [r1 - 0.4, h * 0.7]], mul(fill, 0.8), undefined, mul(fill, 0.9));
}
/** Slim lit drum with windows. */
const drum = (s: Scene, i: number, j: number, z: number, r: number, h: number, n: number, c: number, trim: number, g = 0x3a3430) =>
  s.rev(i, j, z, [[r, 0], [r, h - 1.6], [r + 0.3, h - 1.4], [r + 0.3, h]], (az, y) => {
    const a = fr(az * n);
    if (y > h - 1.7 || y < 1) return mul(trim, 1.02);
    const d = Math.abs(a - 0.5);
    if (d < 0.16 && y > h * 0.2 && y < h * 0.74) return g;
    if (d < 0.27 && y > h * 0.14 && y < h * 0.82) return trim;
    return d > 0.44 ? mul(trim, 0.96) : c;
  }, undefined, trim);

function stBasil(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#b5473a'));
  const green = 0x3f8f5f;
  const wall = brickwork(c, 4);
  return model(64, 64, (s) => {
    s.box(0, 0, 0, 64, 64, 2, (i, j) => (h2(Math.floor(i * 1.4), Math.floor(j * 1.4)) % 4 ? 0xa39c94 : 0x928b84), 0x77716b);
    const ci = 30;
    const cj = 31;
    // white-arched podium with its covered gallery
    const pod = (o: number) => over(wall, win({ o, p: 4.6, w: 1.5, z0: 2, zs: 7, g: 0x3f2a26, f: WHITE, fw: 0.45 }), band(13, 14.4, WHITE), win({ o, p: 2.3, w: 0.62, z0: 17, zs: 20, g: 0x4a322c, f: WHITE, fw: 0.28 }), strips(o + 2.3, 4.6, 0.35, 14, 25, mul(WHITE, 0.95)), band(24.4, 26, WHITE));
    s.box(ci - 21, cj - 21, 2, 42, 42, 12, mul(c, 0.9), pod(cj), pod(ci));
    s.box(ci - 19.6, cj - 19.6, 14, 39.2, 39.2, 12, tiles(green, 3), pod(cj), pod(ci));
    s.hip(ci - 20.6, cj - 20.6, 26, 41.2, 41.2, 5, 7, tiles(green, 5), mul(green, 0.9));
    // two stair porches under tented roofs
    for (const [i, j] of [[ci + 23, cj - 12], [ci - 12, cj + 23]]) {
      s.box(i - 3, j - 3, 2, 6, 6, 17, WHITE, over(wall, win({ o: j, w: 1.7, z0: 2, zs: 9, g: 0x3f2a26, f: WHITE, fw: 0.5 }), band(17, 19, WHITE)), over(wall, win({ o: i, w: 1.7, z0: 2, zs: 9, g: 0x3f2a26, f: WHITE, fw: 0.5 }), band(17, 19, WHITE)));
      s.ngon(i, j, 19, [[4.6, 0], [0, 19]], 4, 1 / 8, (u, z) => (fr((z + Math.abs(u) * 2) / 5) < 0.5 ? green : 0xe9e2cc));
      s.rod(i, j, 37, 41, 1, GOLD);
    }
    /** Chapel tower: octagon, kokoshniki, drum, and a dome of its own. */
    const chapel = (di: number, dj: number, r: number, h: number, dr: number, dh: number, skin: Mat, tiers: number) => {
      const [i, j] = [ci + di, cj + dj];
      const w = r * Math.sin(Math.PI / 8);
      s.ngon(i, j, 24, [[r, 0], [r, h]], 8, 1 / 16, over(wall, win({ o: 0, w: w * 0.42, z0: 7, zs: 7 + h * 0.3, g: 0x3a2a28, f: WHITE, fw: 0.32 }), (u) => (Math.abs(u) > w - 0.4 ? WHITE : -1), band(h * 0.72, h * 0.72 + 1.4, WHITE), (u, z) => (z > h * 0.72 + 1.4 && z < h - 1.6 && fr(u * 1.4) < 0.4 ? mul(WHITE, 0.95) : -1), band(h - 1.6, h, WHITE)));
      let z = 24 + h;
      let k = r;
      for (let t = 0; t < tiers; t++) {
        kokoshniks(s, i, j, z, k, k * 0.82, 6, 8, WHITE, t & 1 ? green : c);
        z += 4.4;
        k *= 0.82;
      }
      drum(s, i, j, z, k * 0.92, 9, 8, c, WHITE);
      onion(s, i, j, z + 9, dr, dh, skin, 7);
    };
    const [B, Y, R, G, W] = [0x2f6db5, 0xeebf3a, 0xc23f35, 0x2f8f56, 0xf4f0e6];
    // the four small ones on the diagonals, then the four great ones
    chapel(-13, -13, 4.4, 26, 4.6, 22, swirl(R, W, 6, 0.045), 1);
    chapel(13, -13, 4.4, 27, 4.7, 23, studs(G, Y, 9, 4), 1);
    chapel(-13, 13, 4.4, 27, 4.7, 23, swirl(G, Y, 7, -0.05), 1);
    chapel(13, 13, 4.4, 24, 4.6, 22, studs(R, G, 10, 3.6), 1);
    chapel(-16.5, 0, 5.6, 42, 6.2, 29, zigzag(B, W, 8, 7), 2);
    chapel(0, -16.5, 5.6, 42, 6.2, 29, zigzag(G, R, 7, 8), 2);
    chapel(16.5, 0, 5.6, 40, 6.4, 30, zigzag(R, W, 8, 7), 2);
    chapel(0, 16.5, 5.6, 40, 6.4, 30, swirl(B, W, 9, 0.02), 2);
    // the central church: octagon on a square, ringed gables, tall tent with a small gold dome
    s.box(ci - 7, cj - 7, 24, 14, 14, 58, c, over(wall, win({ o: cj, p: 4.4, w: 0.8, z0: 60, zs: 70, g: 0x3a2a28, f: WHITE }), band(78, 82, WHITE)));
    kokoshniks(s, ci, cj, 82, 8.6, 7, 8, 8, WHITE, c);
    s.ngon(ci, cj, 88, [[6.8, 0], [6.8, 24]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.9, z0: 5, zs: 14, g: 0x3a2a28, f: WHITE, fw: 0.4 }), (u) => (Math.abs(u) > 2.2 ? WHITE : -1), band(20, 24, WHITE)));
    kokoshniks(s, ci, cj, 112, 7.2, 6, 7, 16, WHITE, green);
    s.ngon(ci, cj, 116, [[6, 0], [1.9, 52]], 8, 1 / 16, (u, z) => {
      const w = (6 - (4.1 * z) / 52) * Math.sin(Math.PI / 8);
      if (Math.abs(u) > w - 0.3) return fr(z / 4) < 0.5 ? Y : G;
      return z % 13 < 2 ? WHITE : z % 13 > 5 && z % 13 < 10 && Math.abs(u) < w * 0.34 ? (Math.abs(u) < w * 0.16 ? 0x3a2a28 : WHITE) : wall(u, z);
    });
    drum(s, ci, cj, 168, 1.9, 9, 8, c, WHITE);
    onion(s, ci, cj, 177, 3.2, 17, ribs(GOLD, 12), 10);
    // bell tower at the south-east corner
    const [bi, bj] = [ci - 18, cj + 24];
    s.ngon(bi, bj, 2, [[4.2, 0], [4.2, 46]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.8, z0: 32, zs: 40, g: 0x3a2a28, f: WHITE, fw: 0.35 }), band(26, 28, WHITE), band(44, 46, WHITE), (u) => (Math.abs(u) > 1.3 ? WHITE : -1)));
    s.ngon(bi, bj, 48, [[4.6, 0], [1, 28]], 8, 1 / 16, (u, z) => (fr((z + Math.abs(u) * 3) / 6) < 0.5 ? green : 0xd8b45a));
    onion(s, bi, bj, 75, 1.8, 10, GOLD, 6);
    // Minin and Pozharsky
    s.box(55, 50, 2, 4, 4, 5, 0xb0665a, 0xa05a4e);
    s.rod(56.4, 52, 7, 14, 2, 0x4f6f62);
    s.rod(57.8, 52.6, 7, 11, 2, 0x557a6c);
    s.bar([56.4, 52, 12], [58, 50.6, 16], 0.5, 0x4f6f62);
    for (const [i, j] of [[58, 60], [6, 60], [60, 6]]) tree(s, i, j, 2, 2.3, 0x5f8f3e, i);
  });
}

function spilledBlood(p: Params): LandmarkSprite {
  const c = 0xb0603f;
  const pale = hx(str(p.c, '#c8b07a'));
  const wall = brickwork(c, 5);
  const [T, B, Y, G, W] = [0x2f9a9a, 0x2f62ac, 0xe8bd43, 0x3f9a58, 0xf1ece0];
  return model(64, 64, (s) => {
    s.box(0, 0, 0, 64, 64, 2, paving(0xb9b0a2, 3, 2), 0x7f786e);
    const cj = 27;
    // body: brick with tile bands, mosaic gables and white window frames
    const f = (o: number): Mat => over(wall, win({ o, p: 5, w: 1, z0: 11, zs: 24, g: 0x37485c, f: W, fw: 0.45, bars: true }), band(2, 6, 0x8a8a8a), band(7, 8.4, pale), (u, z) => (z > 31 && z < 35 ? (fr(u) < 0.5 ? T : Y) : -1), band(35, 36.4, W), strips(o + 2.5, 5, 0.4, 8, 36, mul(pale, 1.06)), band(41, 43, W), (u, z) => (z > 37 && z < 41 && fr(u * 1.2) < 0.45 ? W : -1));
    s.box(10, cj - 15, 2, 38, 30, 41, tiles(G, 4), f(cj), f(29));
    // the great mosaic gables in the middle of each side
    const gable = (o: number): Mat => (u, z) => {
      const d = Math.hypot(u - o, (z - 46) / 2.45);
      if (z < 46 ? Math.abs(u - o) > 6 : d > 6) return -1;
      if (z > 46 && d > 5.3) return W;
      if (z > 34 && d < 4.8) return d < 1.5 ? 0xe9c9a0 : (h2(Math.floor(u * 3), Math.floor(z), 3) % 3 ? 0x4f86c0 : Y);
      return f(o)(u, z);
    };
    s.box(23, cj - 17, 2, 12, 34, 44, tiles(G, 4), wall, gable(29));
    s.wy(cj + 17.02, 23, 35, 2, 62, gable(29));
    s.vault(23, cj - 17, 46, 12, 34, 14.4, (u, z) => tiles(G, 4)(u, z), gable(29), true);
    // apses toward the park end
    for (const [j, r] of [[cj - 9, 4], [cj, 5], [cj + 9, 4]]) {
      s.rev(10, j, 2, [[r, 0], [r, 34]], (az, z) => (z > 31 ? W : z > 26 ? (fr(az * 24) < 0.5 ? T : Y) : fr(az * 8) > 0.36 && fr(az * 8) < 0.62 && z > 9 && z < 21 ? 0x37485c : fr(az * 8) > 0.26 && fr(az * 8) < 0.72 && z > 7 && z < 23 ? W : wall(az * 30, z)));
      s.rev(10, j, 36, domeP(r + 0.4, 9), ribs(GOLD, 16));
      onion(s, 10, j, 45, 1.6, 9, GOLD, 4);
    }
    // four corner domes in enamel
    const small = (i: number, j: number, z: number, r: number, h: number, skin: Mat) => {
      kokoshniks(s, i, j, z, r * 1.25, r, 6, 8, W, T);
      drum(s, i, j, z + 4, r * 0.86, 17, 8, c, W);
      onion(s, i, j, z + 21, r * 1.32, h, skin, 7);
    };
    small(18, cj - 9, 43, 3.9, 25, swirl(G, W, 7, 0.05));
    small(40, cj - 9, 43, 3.9, 25, studs(Y, B, 9, 4.4));
    small(18, cj + 9, 43, 3.9, 25, zigzag(B, W, 7, 7));
    small(40, cj + 9, 43, 3.9, 25, swirl(T, Y, 8, -0.05));
    // central tent, eight-sided, crowned with a spiralled dome
    kokoshniks(s, 29, cj, 48, 8, 6.4, 9, 8, W, B);
    s.ngon(29, cj, 50, [[6.2, 0], [6.2, 34]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.95, z0: 8, zs: 22, g: 0x37485c, f: W, fw: 0.4 }), (u) => (Math.abs(u) > 2 ? pale : -1), band(28, 30, T), band(31, 34, W)));
    kokoshniks(s, 29, cj, 84, 6.6, 5.4, 7, 16, W, Y);
    s.ngon(29, cj, 88, [[5.4, 0], [1.7, 48]], 8, 1 / 16, (u, z) => {
      const w = (5.4 - (3.7 * z) / 48) * Math.sin(Math.PI / 8);
      return Math.abs(u) > w - 0.3 ? W : z % 12 < 1.6 ? W : z % 12 < 4 ? T : fr((z + Math.abs(u) * 4) / 3) < 0.4 ? pale : mul(c, 1.04);
    });
    drum(s, 29, cj, 136, 1.8, 10, 8, c, W);
    onion(s, 29, cj, 146, 3.6, 20, swirl(G, W, 6, 0.06), 10);
    // bell tower by the canal, gold helmet
    const [bi, bj] = [50, cj];
    s.ngon(bi, bj, 2, [[8, 0], [8, 68]], 8, 1 / 16, over(wall, win({ o: 0, w: 1.4, z0: 2, zs: 13, g: 0x4a3028, f: W, fw: 0.6 }), (u, z) => {
      const d = Math.hypot(u, (z - 36) / 2.45);
      return d < 2.2 ? (d > 1.8 ? W : d < 0.8 ? 0xe9c9a0 : 0x4f86c0) : -1;
    }, win({ o: 0, w: 1.3, z0: 50, zs: 58, g: 0x33302e, f: W, fw: 0.4 }), (u) => (Math.abs(u) > 2.6 ? mul(pale, 1.05) : -1), band(20, 22, W), (u, z) => (z > 22 && z < 26 ? (fr(u * 1.3) < 0.5 ? T : Y) : -1), band(45, 47, W), band(65, 68, W)));
    kokoshniks(s, bi, bj, 70, 7.8, 6.4, 7, 8, W, c);
    drum(s, bi, bj, 73, 5.8, 10, 12, c, W);
    onion(s, bi, bj, 83, 7.2, 34, over(ribs(GOLD, 18), band(9, 10.4, mul(GOLD, 0.8))), 11);
    for (const [i, j] of [[4, 48], [16, 48], [28, 49], [58, 46], [5, 6]]) tree(s, i, j, 2, 2.4, 0x5f8f3e, i + j);
  });
}
function stMichael(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#7fb3d5'));
  return model(64, 64, (s) => {
    s.box(0, 0, 0, 64, 64, 2, paving(0xcfc8ba, 3, 2), 0x8f897c);
    s.flat(2, 50, 60, 12, 2.2, lawn());
    s.flat(28, 50, 7, 12, 2.4, paving(0xcfc8ba, 3, 2));
    const cj = 27;
    const roof = 0x5f8f7c;
    const wall = plain(c, 3, 0.03);
    // sky blue walls, white twin pilasters, gilt cornices, baroque gables
    const f = (o: number): Mat => over(wall, win({ o, p: 7, w: 1.1, z0: 10, zs: 19, g: 0x3d5468, f: WHITE, fw: 0.45, bars: true }), win({ o, p: 7, w: 0.95, z0: 30, zs: 38, g: 0x3d5468, f: WHITE, fw: 0.45, bars: true }), strips(o + 2.9, 7, 0.4, 5, 46, WHITE), strips(o - 2.9, 7, 0.4, 5, 46, WHITE), band(2, 5, 0xb9c2c6), band(24.6, 26, WHITE), (u, z) => (z > 26 && z < 27 ? GOLD : -1), band(45, 48, WHITE), (u, z) => (z > 43.6 && z < 45 && fr(u * 1.2) < 0.5 ? GOLD : -1));
    s.box(12, cj - 17, 2, 38, 34, 46, seams(roof, 1.8), f(cj), f(31));
    s.hip(11.6, cj - 17.4, 48, 38.8, 34.8, 6, 7, seams(roof, 1.8), mul(roof, 0.95));
    const ped = (o: number, w: number): Mat => (u, z) => {
      const d = Math.abs(u - o) / w;
      const t = (z - 48) / 19;
      const lim = t < 0.45 ? 1 - t * 0.7 : 0.62 * Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.55) ** 2));
      if (t > 1 || d > lim) return -1;
      if (d > lim - 0.13 || t < 0.08) return WHITE;
      return Math.hypot(u - o, (z - 56) / 2.45) < 1.5 ? (Math.hypot(u - o, (z - 56) / 2.45) < 1.1 ? 0xe9c98a : GOLD) : h2(Math.floor(u * 2), Math.floor(z / 1.5), 3) % 5 === 0 ? GOLD : c;
    };
    for (const o of [cj - 10.6, cj, cj + 10.6]) {
      s.wx(50.2, o - 5.4, o + 5.4, 48, 67, ped(o, o === cj ? 5.4 : 4.4));
      s.rod(50.2, o, 66, 70, 1, GOLD);
    }
    s.wy(cj + 17.2, 25, 37, 48, 67, ped(31, 5.4));
    s.rod(31, cj + 17.2, 66, 70, 1, GOLD);
    // portal
    s.box(50, cj - 3.6, 2, 3, 7.2, 18, 0x5f8f7c, over(WHITE, win({ o: cj, w: 1.7, z0: 2, zs: 12, g: 0x6a4a30, f: GOLD, fw: 0.4 })), WHITE);
    s.gable(50, cj - 3.8, 20, 3.2, 7.6, 6, seams(roof), over(WHITE, () => -1), false, 0.2);
    // apses at the east end
    for (const j of [cj - 11, cj, cj + 11]) {
      s.rev(12, j, 2, [[4.6, 0], [4.6, 38]], (az, z) => (z > 35 ? WHITE : fr(az * 9) < 0.14 ? WHITE : fr(az * 9) > 0.44 && fr(az * 9) < 0.7 && z > 12 && z < 26 ? 0x3d5468 : c));
      s.rev(12, j, 40, domeP(4.8, 9), seams(roof, 0.06));
    }
    // seven gilded domes
    const top = (i: number, j: number, z: number, r: number, h: number, n: number) => {
      drum(s, i, j, z, r, h, n, c, WHITE, 0x3d5468);
      s.rev(i, j, z + h, [[r + 0.4, 0], [r * 0.8, 1.4]], GOLD);
      onion(s, i, j, z + h + 1, r * 1.22, r * 4.6, ribs(GOLD, 14), 5 + r * 0.7, 0.75);
      s.rev(i, j, z + h + r * 3.55, [[r * 0.36, 0], [r * 0.36, r * 0.7], [r * 0.5, r * 0.9], [0, r * 2]], mul(GOLD, 1.06));
    };
    for (const [i, j] of [[18, cj - 11], [18, cj + 11], [43, cj - 11], [43, cj + 11]]) top(i, j, 52, 3.4, 20, 8);
    top(17, cj, 52, 2.8, 15, 8);
    top(45, cj, 52, 2.8, 15, 8);
    top(31, cj, 54, 6, 28, 12);
    for (const [i, j] of [[6, 56], [16, 57], [44, 56], [56, 57], [58, 8]]) tree(s, i, j, 2, 2.6, 0x5f8f3e, i);
  });
}

function stSophia(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f3efe4'));
  const roof = 0x4f9470;
  return model(64, 64, (s) => {
    s.box(0, 0, 0, 64, 64, 2, lawn(0x79a951, 3), 0x8f897c);
    s.flat(47, 0, 17, 64, 2.2, paving(0xcdc4b4, 3, 2));
    s.flat(0, 48, 64, 7, 2.2, paving(0xcdc4b4, 3, 2));
    const cj = 25;
    const wall = plain(c, 3, 0.03);
    const shade = mul(c, 0.86);
    const f = (o: number, z: number, h: number): Mat => over(wall, win({ o, p: 5.6, w: 0.95, z0: z + 6, zs: z + h * 0.45, g: 0x44545c, f: mul(c, 1.04), fw: 0.45, bars: true }), strips(o + 2.8, 5.6, 0.42, z, z + h, mul(c, 1.05)), band(z + h - 6, z + h - 5, shade), (u, y) => (y > z + h - 5 && y < z + h - 2.4 && fr(u * 1.3) < 0.45 ? 0xd9b45a : -1), band(z + h - 2, z + h, mul(c, 1.04)), band(z, z + 3, 0xb9b2a4));
    // stepped galleries climb to the crossing
    s.box(8, cj - 20, 2, 38, 40, 24, seams(roof, 1.8), f(cj, 2, 24), f(27, 2, 24));
    s.hip(7.6, cj - 20.4, 26, 38.8, 40.8, 5, 5, seams(roof, 1.8), mul(roof, 0.95));
    s.box(12, cj - 14, 26, 30, 28, 18, seams(roof, 1.8), f(cj, 26, 18), f(27, 26, 18));
    s.hip(11.6, cj - 14.4, 44, 30.8, 28.8, 5, 6, seams(roof, 1.8), mul(roof, 0.95));
    s.box(20, cj - 7, 44, 14, 14, 12, seams(roof, 1.8), wall);
    const ped = (o: number, z: number, w: number): Mat => (u, y) => {
      const t = (y - z) / 13;
      const lim = w * (t < 0.4 ? 1 - t * 0.6 : 0.7 * Math.sqrt(Math.max(0, 1 - ((t - 0.4) / 0.6) ** 2)));
      const d = Math.abs(u - o);
      return t > 1 || d > lim ? -1 : d > lim - 0.5 ? mul(c, 1.05) : Math.hypot(d, (y - z - 5) / 2.45) < 1.1 ? 0xd9b45a : shade;
    };
    for (const o of [cj - 11.2, cj, cj + 11.2]) s.wx(46.3, o - 5, o + 5, 26, 39, ped(o, 26, 4.6));
    for (const o of [15.8, 27, 38.2]) s.wy(cj + 20.3, o - 5, o + 5, 26, 39, ped(o, 26, 4.6));
    s.box(46, cj - 3, 2, 2.6, 6, 15, roof, over(wall, win({ o: cj, w: 1.5, z0: 2, zs: 10, g: 0x5a4030, f: 0xd9b45a, fw: 0.4 })));
    s.gable(46, cj - 3.2, 17, 2.8, 6.4, 5, seams(roof), wall, false, 0.2);
    // pear-shaped green domes with gilt tops round the gold one
    const top = (i: number, j: number, z: number, r: number, h: number, gold = false) => {
      drum(s, i, j, z, r, h, r > 3 ? 12 : 8, mul(c, 0.96), mul(c, 1.04), 0x44545c);
      const m = gold ? GOLD : roof;
      s.rev(i, j, z + h, domeP(r * 1.12, r * 2.3), ribs(m, 12));
      s.rev(i, j, z + h + r * 2.1, [[r * 0.42, 0], [r * 0.42, r * 0.9]], mul(c, 1.03));
      onion(s, i, j, z + h + r * 3, r * 0.55, r * 2.3, GOLD, 4 + r * 0.7);
    };
    for (const sg of [-1, 1]) {
      top(12, cj + sg * 16.4, 28, 2.5, 13);
      top(42, cj + sg * 16.4, 28, 3, 20);
      top(27, cj + sg * 16.6, 28, 2.4, 13);
      top(17, cj + sg * 9.6, 46, 2.5, 13);
      top(37, cj + sg * 9.6, 46, 2.5, 13);
    }
    top(15.4, cj, 47, 2.5, 13);
    top(39, cj, 47, 2.5, 13);
    top(27, cj, 54, 5, 24, true);
    // the bell tower: four tiers in turquoise and white under a gilt pear dome
    const teal = 0x8fc4c4;
    const [bi, bj] = [57, 7];
    let z = 2;
    for (const [w, h] of [[10, 30], [9, 32], [8, 30], [6.8, 24]]) {
      const m = (o: number): Mat => over(plain(teal, 2), win({ o, w: w * 0.17, z0: z + 5, zs: z + h * 0.56, g: 0x4a5a5c, f: WHITE, fw: 0.45 }), strips(o + w * 0.41, w * 0.82, w * 0.07, z, z + h - 3, WHITE), (u, y) => (y > z + h * 0.78 && y < z + h - 4 && h2(Math.floor(u * 2.4), Math.floor(y / 1.4), 5) % 3 === 0 ? WHITE : -1), band(z + h - 3, z + h, WHITE), band(z, z + 1.6, WHITE));
      const [mx, my] = [m(bj), m(bi)];
      s.box(bi - w / 2, bj - w / 2, z, w, w, h, 0xd6d8cc, mx, my);
      z += h;
    }
    s.rev(bi, bj, z, [[3.9, 0], [4.2, 3], [3.5, 8], [2, 12], [1.5, 14], [1.5, 20]], ribs(GOLD, 14));
    onion(s, bi, bj, z + 19, 2, 11, GOLD, 8);
    for (const [i, j] of [[5, 58], [16, 59], [28, 58], [41, 59], [57, 57], [4, 3]]) tree(s, i, j, 2, 2.8, 0x5f8f3e, i);
  });
}

function christSaviour(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  return model(64, 64, (s) => {
    s.box(0, 0, 0, 64, 64, 2, paving(0xc9c2b4, 3, 2), 0x8f897c);
    const [ci, cj] = [31, 26];
    const wall = plain(c, 3, 0.025);
    const gilt = 0xd3a945;
    // cross plan: every bay ends in a keel arch, bronze reliefs between slim shafts
    const face = (o: number, w: number, n: number, z1: number): Mat => {
      const p2 = (2 * w) / n;
      return (u, z) => {
        const k = Math.max(0, Math.min(n - 1, Math.floor((u - o + w) / p2)));
        const d = Math.abs(u - (o - w + (k + 0.5) * p2));
        const lim = z1 + 12 * Math.sqrt(Math.max(0, 1 - (d / (p2 / 2)) ** 2)) + (d < 0.5 ? 2 : 0);
        if (z > lim) return -1;
        if (z > lim - 2) return mul(c, 1.03);
        if (p2 / 2 - d < 0.42) return mul(c, 0.97);
        if (p2 / 2 - d < 0.72) return mul(c, 0.82);
        if (z < 6) return 0xb98f7a;
        if (z > 24 && z < 30) return h2(Math.floor(u * 2.6), Math.floor(z / 1.4), 7) % 3 ? mul(c, 0.82) : mul(0x9a8a6a, 1);
        if (z > 33 && z < 34.4) return mul(c, 0.86);
        const h = z < 24 ? [2, 15] : [37, 47];
        if (d < 0.95 && z > h[0] && z < h[1] + Math.sqrt(Math.max(0, 0.9 - d * d)) * 2.4) return z < 24 ? 0x7a5236 : 0x4a5866;
        if (d < 1.4 && z > h[0] && z < h[1] + 3.4) return mul(c, 0.88);
        return wall(u, z);
      };
    };
    s.box(ci - 19, cj - 11, 2, 38, 22, 54, gilt, face(cj, 11, 3, 56));
    s.box(ci - 11, cj - 19, 2, 22, 38, 54, gilt, wall, face(ci, 11, 3, 56));
    s.wx(ci + 19.02, cj - 11, cj + 11, 2, 70, face(cj, 11, 3, 56));
    s.wy(cj + 19.02, ci - 11, ci + 11, 2, 70, face(ci, 11, 3, 56));
    s.box(ci - 16.4, cj - 16.4, 2, 32.8, 32.8, 44, gilt, face(cj, 16.4, 5, 46), face(ci, 16.4, 5, 46));
    // roof backs behind the gables
    for (const k of [-1, 0, 1]) {
      s.vault(ci - 19, cj + k * 7.33 - 3.6, 56, 38, 7.2, 10, () => mul(gilt, 0.96), c);
      s.vault(ci + k * 7.33 - 3.6, cj - 19, 56, 7.2, 38, 10, () => mul(gilt, 0.96), c, true);
    }
    s.ngon(ci, cj, 56, [[12.4, 0], [12.4, 12]], 8, 1 / 16, wall, mul(c, 0.95));
    // four belfries
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [i, j] = [ci + a * 12.6, cj + b * 12.6];
      s.ngon(i, j, 46, [[4.6, 0], [4.6, 30]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.95, z0: 13, zs: 23, g: 0x5a5a58, f: mul(c, 0.86), fw: 0.35 }), (u) => (Math.abs(u) > 1.45 ? mul(c, 1.03) : -1), band(9, 10.4, mul(c, 0.86)), band(27.6, 30, mul(c, 1.03))));
      onion(s, i, j, 76, 4.7, 21, ribs(GOLD, 14), 8, 0.68);
    }
    // the vast central drum and gilded dome
    s.rev(ci, cj, 66, [[10.4, 0], [10.4, 30], [10.9, 30.6], [10.9, 33]], (az, z) => {
      const a = fr(az * 16);
      const d = Math.abs(a - 0.5);
      if (z > 29 || z < 3) return mul(c, 1.02);
      if (d > 0.36) return mul(c, d > 0.46 ? 1.03 : 0.86);
      const arch = 22 + Math.sqrt(Math.max(0, 0.13 - d * d)) * 12;
      return z > arch ? mul(c, 0.9) : d < 0.22 && z > 7 && z < arch - 2 ? 0x4a5866 : mul(c, 0.97);
    }, undefined, mul(c, 0.95));
    onion(s, ci, cj, 99, 11.3, 50, (az, z) => (z < 3 ? mul(GOLD, 0.84) : ribs(GOLD, 24, 44)(az, z)), 14, 0.6);
    // broad stairs, river terrace lamps
    for (let k = 0; k < 4; k++) s.box(ci + 19, cj - 8, 2, 4 - k, 16, 1 + k, mul(c, 0.98), mul(c, 0.86));
    for (const i of [6, 20, 42, 58]) {
      s.rod(i, 49.6, 2, 14, 0.5, 0x2f3a3c);
      s.rod(i, 49.6, 13, 16, 1.5, 0xfff0c0);
    }
    for (const [i, j] of [[4, 6], [4, 44], [60, 5], [59, 45]]) tree(s, i, j, 2, 2.5, 0x5f8f3e, i + j);
  });
}

/** Onion-domed churches by key. */
export function onionChurch(p: Params): LandmarkSprite | null {
  const f: Record<string, (q: Params) => LandmarkSprite> = { stBasil, spilledBlood, stMichael, stSophiaKyiv: stSophia, christSaviour };
  return f[String(p.k)]?.(p) ?? null;
}
