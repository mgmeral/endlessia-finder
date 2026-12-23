/** Domed churches and the domed civic halls filed with them, one model per place. Main fronts face +X, where the light falls. */
import { S as str, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  Scene, arcade, ashlar, ballP, band, brickwork, bulbP, column, coneP, courses, cross, cypress, domeP, finial, hx, lantern, lawn, model, mul, over, palm, paving, peristyle, plain, portico, ribs,
  rose, seams, slab, spire, statueRow, strips, tiles, tree, water, win, within, type Mat,
} from './sacred-kit';

const GLASS = 0x3f4c5a;
const GOLD = 0xe3b23a;
const A = 68;

const ground = (s: Scene, c: number, z = 3) => s.box(0, 0, 0, A, A, z, paving(c, 4, 2), ashlar(mul(c, 0.86), 2, 2, 4));
const fountain = (s: Scene, i: number, j: number, z: number, r: number, c = 0xd8d0c0) => {
  s.rev(i, j, z, [[r, 0], [r, 2]], c, undefined, 0x63b4d6);
  s.rev(i, j, z, [[r * 0.2, 0], [r * 0.2, 5], [r * 0.5, 6], [r * 0.5, 6.6]], c, undefined, 0x9fd4ea);
  s.rod(i, j, z + 6, z + 10, 0.5, 0xe6f4fa);
};
const obelisk = (s: Scene, i: number, j: number, z: number, h: number, c = 0xb98a74) => {
  s.box(i - 1.4, j - 1.4, z, 2.8, 2.8, 5, 0xd8d0c0, 0xcfc6b4);
  s.ngon(i, j, z + 5, [[1.2, 0], [0.8, h - 4], [0, h]], 4, 1 / 8, ashlar(c, 3, 5, 9));
  cross(s, i, j, z + 5 + h, 4);
};
/** Classical wall: pilasters between windows, base, string course and cornice. */
const classic = (c: number, z0: number, z1: number, o: number, p: number, rows: number, seed = 1, k: 'r' | 'q' = 'q', pil = true): Mat => {
  const h = (z1 - z0 - 7) / rows;
  const l: Mat[] = [];
  for (let r = 0; r < rows; r++) l.push(win({ o, p, w: p * 0.15, z0: z0 + 4 + r * h + h * 0.15, zs: z0 + 4 + r * h + h * 0.62, k: r ? 'q' : k, g: GLASS, f: mul(c, 1.1), fw: 0.3 }));
  if (pil) l.push(strips(o + p / 2, p, p * 0.11, z0 + 3, z1 - 4, mul(c, 1.04)));
  return over(ashlar(c, seed), ...l, band(z0, z0 + 3, mul(c, 0.86)), band(z1 - 4, z1 - 3.2, mul(c, 0.84)), band(z1 - 3.2, z1, mul(c, 1.06)));
};
const balus = (c: number, z: number): Mat => (u, y) => (y > z ? (y > z + 2.2 || Math.floor(u * 2) & 1 ? c : mul(c, 0.72)) : -1);

function stPeters(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e6dccb'));
  const lead = hx(str(p.dome, '#8fa3b0'));
  return model(A, A, (s) => {
    ground(s, 0xbdb4a4);
    s.flat(39, 2, 29, 64, 3.2, (i, j) => {
      // travertine rays from the obelisk over dark cobbles
      const a = (Math.atan2(j - 34, (i - 53) * 1.7) / Math.PI) * 8;
      return Math.abs(a - Math.round(a)) < 0.07 ? 0xe6ddcc : h2(Math.floor(i * 2), Math.floor(j * 2)) % 5 ? 0xb3aa9b : 0xa79e90;
    });
    const side = classic(c, 3, 44, 5, 6, 2, 3);
    s.box(2, 14, 3, 34, 40, 41, seams(lead, 2), side, side);
    s.gable(2, 27, 44, 34, 14, 9, seams(mul(lead, 1.05), 2), ashlar(c, 4));
    s.box(12, 9, 3, 13, 50, 41, seams(lead, 2), side, side);
    // Maderno's front: giant order, attic, statues and two clocks
    const f = over(
      ashlar(c, 7),
      win({ o: 34, p: 7, w: 1.5, z0: 4, zs: 15, k: 'q', g: 0x4a4036, f: mul(c, 1.1), fw: 0.4 }), win({ o: 34, p: 7, w: 1.2, z0: 21, zs: 27, g: GLASS, f: mul(c, 1.12), fw: 0.4 }), win({ o: 34, p: 7, w: 1.1, z0: 41.5, zs: 45, k: 'q', g: GLASS, f: mul(c, 1.1) }),
      strips(37.5, 7, 0.85, 4, 35, mul(c, 1.09)), band(18, 19, mul(c, 0.9)), band(35, 36, mul(c, 0.8)), band(36, 39, mul(c, 1.07)), band(48, 50, mul(c, 1.08)), band(3, 5, mul(c, 0.86)),
    );
    slab(s, 'x', 39, 8, 60, 3, 50, 4, f, mul(c, 1.02), classic(c, 3, 50, 37, 4, 2, 3));
    portico(s, 'x', 40.4, 34, 7.4, 3, 32, 1.6, 6, mul(c, 1.03), mul(c, 0.95), { r: 0.75, steps: 0, ped: 6 });
    for (let k = 0; k < 7; k++) s.box(39, 22 - k * 0.3, 3, 1.4 + (7 - k) * 0.7, 24 + k * 0.6, 0.6 + k * 0.5, mul(c, 1.03), mul(c, 0.93));
    statueRow(s, 'x', 38.4, 13, 55, 13, 50, mul(c, 1.06));
    for (const j of [10, 58]) {
      s.box(36, j - 1.6, 50, 2.6, 3.2, 5, c, over(c, win({ o: j, w: 1, z0: 51, zs: 52.6, g: 0xf6f2e8, f: 0x7a6a58, fw: 0.2 })));
    }
    // two lesser domes, then Michelangelo's
    for (const j of [21, 47]) {
      s.ngon(26, j, 44, [[3.8, 0], [3.8, 8]], 8, 1 / 16, over(c, win({ o: 0, w: 0.8, z0: 1.5, zs: 5, g: GLASS, f: mul(c, 1.08) })), c);
      s.rev(26, j, 52, domeP(3.9, 10), ribs(lead, 8));
      lantern(s, 26, j, 61.5, 0.9, 3, c, lead, 0);
    }
    const [ci, cj] = [16, 34];
    s.box(ci - 11, cj - 11, 44, 22, 22, 7, seams(lead, 2), ashlar(c, 5));
    s.rev(ci, cj, 51, [[10.6, 0], [10.6, 4]], c, undefined, c);
    peristyle(s, ci, cj, 55, 8.8, 22, 32, c, { cr: 0.4, gap: 1 });
    s.rev(ci, cj, 77, [[9.4, 0], [9.4, 5]], (az) => (((az * 16) % 1) < 0.3 ? mul(c, 1.05) : mul(c, 0.92)), undefined, c);
    s.rev(ci, cj, 82, domeP(9.3, 34, 0.15), (az, z) => {
      const a = (az * 16) % 1;
      if (a < 0.2) return mul(lead, a < 0.06 ? 0.74 : 1.24);
      return Math.abs(a - 0.6) < 0.1 && [8, 17, 25].some((y) => Math.abs(z - y) < 1.4) ? 0x3a444e : z % 5 < 0.5 ? mul(lead, 0.92) : lead;
    });
    lantern(s, ci, cj, 115, 1.7, 9, c, lead, 7);
    // Bernini's arms: a roofed double row of Doric columns, saints on the balustrade
    const arm = (sg: number) => {
      const N = 18;
      const at = (k: number, r: number): [number, number] => {
        const a = (-0.38 + (k / N) * 0.96) * Math.PI * 0.62;
        return [54 + Math.sin(a) * r * 0.62, 34 + sg * Math.cos(a) * r];
      };
      for (let k = 0; k <= N; k++) for (const r of [27, 24]) {
        const [i, j] = at(k, r);
        column(s, i, j, 3, 0.5, 12, c);
      }
      for (let k = 0; k < N; k++) {
        const [a, b, d, e] = [at(k, 28), at(k + 1, 28), at(k + 1, 23), at(k, 23)];
        s.poly([[...a, 18.4], [...b, 18.4], [...d, 18.4], [...e, 18.4]], mul(c, 0.98), 15);
        for (const [q, w] of [[a, b], [d, e]]) s.poly([[...q, 15], [...w, 15], [...w, 18.4], [...q, 18.4]], (_i, _j, z) => (z > 17.4 ? mul(c, 1.08) : mul(c, 0.95)), 15);
        if (k % 2 === 0) s.rod(...at(k + 0.5, 23.6), 18.4, 22, 1, mul(c, 1.06));
      }
    };
    arm(-1);
    arm(1);
    obelisk(s, 54, 34, 3, 30);
    fountain(s, 54, 23.5, 3.2, 2);
    fountain(s, 54, 44.5, 3.2, 2);
  });
}

/** Prato, green and Siena-red marble panels of Tuscan churches. */
const tuscan = (c: number, green: number, pink: number, o: number, pw: number, ph: number, z0: number): Mat => {
  const m = plain(c, 3);
  return (u, z) => {
    const x = (((u - o) % pw) + pw) % pw;
    const y = (((z - z0) % ph) + ph) % ph;
    if (y < 0.7) return pink;
    if (x < 0.25 || x > pw - 0.25) return m(u, z);
    if (x < 0.55 || x > pw - 0.55 || y < 1.8 || y > ph - 1) return green;
    return m(u, z);
  };
};

function florence(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#ecebe4'));
  const brick = hx(str(p.dome, '#b85c38'));
  const green = 0x5f7d6e;
  const pink = 0xd39a8a;
  return model(A, A, (s) => {
    ground(s, 0xb9b2a6);
    const cj = 36;
    const panel = (o: number, pw: number, ph: number) => tuscan(c, green, pink, o, pw, ph, 3);
    const [oi, R] = [16, 13.4];
    // nave with its clerestory, terracotta roofs
    const low = over(panel(27, 3, 8), win({ o: 33, p: 7, w: 0.8, z0: 9, zs: 20, k: 'p', g: GLASS, f: c, fw: 0.45 }), band(26, 28, c), band(28, 30, pink), band(30, 32, c));
    s.box(26, cj - 13, 3, 26, 26, 29, tiles(brick, 4), low, low);
    const hi = over(panel(27, 3, 8), win({ o: 33, p: 7, w: 1.4, z0: 42, zs: 42.1, g: GLASS, f: c, fw: 0.5 }), band(50, 52, c));
    s.box(26, cj - 7, 32, 26, 14, 20, tiles(brick, 5), hi, hi);
    s.gable(26, cj - 7, 52, 26, 14, 8, tiles(brick, 6), panel(27, 3, 8));
    s.poly([[26, cj + 13.4, 31.5], [52, cj + 13.4, 31.5], [52, cj + 7, 38], [26, cj + 7, 38]], (i, _, z) => tiles(brick, 8)(i, 38 - z));
    // octagon and its three tribunes with half domes
    const body = over(panel(0, 2.6, 8), win({ o: 0, w: 1, z0: 14, zs: 28, k: 'p', g: GLASS, f: c, fw: 0.45 }), band(44, 46, c));
    s.ngon(oi, cj, 3, [[R, 0], [R, 62]], 8, 1 / 16, body, c);
    for (const [di, dj] of [[0, 1], [0, -1], [-1, 0]]) {
      const [a, b] = [oi + di * 12.6, cj + dj * 12.6];
      s.ngon(a, b, 3, [[8, 0], [8, 36]], 8, 1 / 16, over(panel(0, 2.4, 8), win({ o: 0, w: 0.8, z0: 8, zs: 19, k: 'p', g: GLASS, f: c, fw: 0.4 }), band(33, 36, c)), c);
      s.ngon(a, b, 39, domeP(7.8, 14).filter((_, k) => k % 3 === 0) as [number, number][], 8, 1 / 16, (u, z) => tiles(brick, 3)(u, z));
    }
    // drum with round windows, then Brunelleschi's ribbed brick shell
    s.ngon(oi, cj, 65, [[R - 0.4, 0], [R - 0.4, 16], [R - 0.1, 17], [R - 0.1, 19]], 8, 1 / 16, over(panel(0, 2.5, 7), win({ o: 0, w: 1.9, z0: 9, zs: 9.1, g: GLASS, f: c, fw: 0.55 }), win({ o: 0, w: 1.9, z0: 9, zs: 9.1, g: GLASS, f: c, fw: 0.55 }), band(16.6, 19, mul(c, 1.03))), c);
    const N = 14;
    const prof = Array.from({ length: N + 1 }, (_, k) => {
      const t = (k / N) * 1.27;
      return [Math.max(1.8, (R - 0.5) * (Math.cos(t) * 1.25 - 0.25)), 43 * Math.sin(t) * 1.048] as [number, number];
    });
    s.ngon(oi, cj, 84, prof, 8, 1 / 16, (u, z) => {
      let k = 0;
      while (k < N - 1 && prof[k + 1][1] < z) k++;
      const t = (z - prof[k][1]) / Math.max(0.1, prof[k + 1][1] - prof[k][1]);
      const w = (prof[k][0] + (prof[k + 1][0] - prof[k][0]) * t) * Math.sin(Math.PI / 8);
      if (Math.abs(u) > w - 0.42) return mul(c, 1.02); // white marble ribs
      return Math.abs(u) < 0.4 && [10, 20, 29].some((y) => Math.abs(z - y) < 1) ? 0x3a2a22 : tiles(brick, 2)(u, z);
    }, c);
    s.ngon(oi, cj, 126, [[1.9, 0], [1.9, 10]], 8, 1 / 16, over(c, win({ o: 0, w: 0.4, z0: 2, zs: 7, g: GLASS })));
    s.rev(oi, cj, 136, coneP(2.2, 9), c);
    s.rev(oi, cj, 144, ballP(0.8, 4), GOLD);
    cross(s, oi, cj, 148, 6);
    // the front: three gabled portals, rose windows, pink and green bands
    const fr = over(panel(cj, 3.2, 7), win({ o: cj, p: 9, a: cj - 14, b: cj + 14, w: 1.8, z0: 3, zs: 13, k: 'p', g: 0x5a4030, f: c, fw: 0.8 }), (u, z) => {
      const d = Math.abs(u - cj - Math.round((u - cj) / 9) * 9);
      return z > 18 && z < 28 && d < (28 - z) * 0.3 ? (d > (28 - z) * 0.3 - 0.4 ? pink : 0xd9b968) : -1;
    }, strips(cj + 4.5, 9, 0.8, 3, 36, mul(c, 1.03)), band(29, 34, c), (u, z) => (z > 30 && z < 33 && Math.floor(u * 1.2) & 1 ? green : -1));
    slab(s, 'x', 53, cj - 14, cj + 14, 3, 40, 1.4, fr, c);
    slab(s, 'x', 53, cj - 7.4, cj + 7.4, 40, 56, 1.4, over(panel(cj, 3, 7), rose(cj, 47, 2.6, c), band(54, 56, pink)), c);
    s.gable(51.6, cj - 7.4, 56, 1.4, 14.8, 8, 0xd8d4c8, over(panel(cj, 3, 7), rose(cj, 59, 1, c)), false, 0.2);
    for (const j of [cj - 9.2, cj + 9.2]) s.rod(52.4, j, 40, 45, 2, c);
    // Giotto's campanile
    const gi = [55, 6, 9] as const;
    const g = (o: number) => over(panel(o - 4.5, 3, 7), win({ o, p: 3.6, a: o - 3.8, b: o + 3.8, w: 0.75, z0: 40, zs: 49, k: 'p', g: 0x4a3a34, f: c, fw: 0.35 }), win({ o, p: 3.6, a: o - 3.8, b: o + 3.8, w: 0.75, z0: 60, zs: 69, k: 'p', g: 0x4a3a34, f: c, fw: 0.35 }), win({ o, w: 2.2, z0: 80, zs: 93, k: 'p', g: 0x4a3a34, f: c, fw: 0.6, bars: true }), ...[24, 36, 56, 76, 102].map((z) => band(z, z + 2, c)), strips(o + 4.5, 9, 0.6, 3, 104, c));
    s.box(gi[0], gi[1], 3, 9, 9, 103, c, g(10.5), g(59.5));
    s.box(gi[0] - 0.7, gi[1] - 0.7, 106, 10.4, 10.4, 4, mul(brick, 1.05), (u, z) => (z > 108.4 || Math.floor(u * 2) & 1 ? c : mul(c, 0.7)));
    // corner of the baptistery square: the eight-sided baptistery
    s.ngon(61, 53, 3, [[6.4, 0], [6.4, 26]], 8, 1 / 16, over(panel(0, 2.4, 8), win({ o: 0, w: 0.9, z0: 1, zs: 7, g: 0xb08a3a, f: c, fw: 0.4 }), band(23, 26, c)), c);
    s.ngon(61, 53, 29, [[6.6, 0], [1, 13]], 8, 1 / 16, seams(0xe9e6dd, 1.4), c);
    lantern(s, 61, 53, 42, 0.8, 3, c, c, 4);
  });
}

function stPauls(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e6e1d6'));
  const lead = hx(str(p.dome, '#9aa5ad'));
  return model(A, A, (s) => {
    ground(s, 0xc2bbae);
    s.flat(2, 56, 40, 11, 3.2, lawn());
    const cj = 32;
    const wall = classic(c, 3, 44, 6, 5.4, 2, 3, 'r');
    s.box(3, cj - 12, 3, 52, 24, 41, seams(lead, 2), wall, wall);
    s.box(15, cj - 21, 3, 17, 42, 41, seams(lead, 2), wall, wall);
    for (const [i, j, a, b] of [[3, cj - 12, 52, 24], [15, cj - 21, 17, 42]] as const) {
      s.wx(i + a, j, j + b, 44, 47, balus(c, 44));
      s.wy(j + b, i, i + a, 44, 47, balus(c, 44));
    }
    s.gable(3, cj - 6, 44, 50, 12, 6, seams(mul(lead, 1.04), 2), ashlar(c, 5));
    // semicircular south porch and pediment
    s.gable(15, cj + 17, 44, 17, 4, 7, seams(lead, 2), over(ashlar(c, 5)), true, 0.2);
    for (let k = 0; k < 6; k++) {
      const a = (k / 5) * Math.PI;
      column(s, 23.5 + Math.cos(a) * 4.6, cj + 21 + Math.sin(a) * 4.2, 5, 0.55, 17, c);
    }
    s.rev(23.5, cj + 21, 3, [[5.6, 0], [5.6, 2]], c, undefined, c);
    s.rev(23.5, cj + 21, 22, [[5.4, 0], [5.4, 3], [5, 3.2], [2.6, 6], [0, 7]], (_, z) => (z > 3 ? lead : c));
    // dome: colonnaded drum, stone gallery, lead shell, tall lantern
    const [ci] = [23.5];
    s.box(ci - 10, cj - 10, 44, 20, 20, 5, seams(lead, 2), ashlar(c, 6));
    s.rev(ci, cj, 49, [[10.8, 0], [10.8, 8]], over(ashlar(c, 5)), undefined, c);
    peristyle(s, ci, cj, 57, 8.6, 23, 32, c, { cr: 0.42, gap: 1.3 });
    s.rev(ci, cj, 80, [[10.4, 0], [10.4, 2.4]], (az, z) => (z > 1.7 || Math.floor(az * 80) & 1 ? c : mul(c, 0.7)), undefined, mul(c, 0.92));
    s.rev(ci, cj, 80, [[8.2, 0], [8.2, 9], [8.6, 10]], (az, z) => ((az * 32) % 1 > 0.4 && z > 2.4 && z < 7 ? GLASS : c));
    s.rev(ci, cj, 90, domeP(8.7, 31, 0.1), ribs(lead, 32, 29));
    s.rev(ci, cj, 119, [[2.2, 0], [2.2, 2]], c, undefined, c);
    lantern(s, ci, cj, 121, 1.7, 12, c, lead, 7);
    // west front: two orders of coupled columns, pediment and the baroque towers
    const back = over(ashlar(mul(c, 0.8), 3), win({ o: cj, p: 5, w: 1, z0: 6, zs: 15, g: 0x4a4036 }));
    portico(s, 'x', 59.4, cj, 9.4, 6, 20, 4, 12, c, c, { r: 0.55, ped: 0, back, steps: 6 });
    portico(s, 'x', 59.4, cj, 7.4, 30, 17, 4, 8, c, lead, { r: 0.5, ped: 9, steps: 0, back });
    s.rod(59, cj, 59, 65, 1.5, c);
    for (const j of [cj - 13.4, cj + 13.4]) {
      const t = over(classic(c, 3, 50, j, 8.6, 2, 5, 'r'));
      s.box(50.6, j - 4.3, 3, 8.6, 8.6, 47, c, t, classic(c, 3, 50, 54.9, 8.6, 2, 5, 'r'));
      s.box(51.6, j - 3.3, 50, 6.6, 6.6, 9, c, over(ashlar(c, 3), win({ o: j, w: 1.3, z0: 54.4, zs: 54.5, g: j > cj ? 0xf4f0e4 : GLASS, f: mul(c, 0.8), fw: 0.25 })), ashlar(c, 3));
      s.rev(54.9, j, 59, [[2.6, 0], [2.6, 13]], (az, z) => ((az * 8) % 1 > 0.3 && (az * 8) % 1 < 0.7 && z > 1 && z < 11 ? 0x4a4e52 : c), undefined, c);
      for (let k = 0; k < 8; k++) column(s, 54.9 + Math.cos((k * Math.PI) / 4) * 3.2, j + Math.sin((k * Math.PI) / 4) * 3.2, 59, 0.36, 12, c);
      s.rev(54.9, j, 71, [[3.8, 0], [3.8, 2], [2.6, 2.4], [2.4, 7], [2.8, 8], [2.4, 11], [1.2, 15], [0.9, 19], [0, 22]], (_, z) => (z > 8 ? lead : c));
      s.rev(54.9, j, 92, ballP(0.7, 3.6), GOLD);
    }
    for (const [i, j] of [[8, 61], [18, 62], [38, 61], [8, 6], [46, 60]]) tree(s, i, j, 3.2, 3, 0x5f8f3e, i + j);
    s.rev(63.5, cj, 3, [[1.4, 0], [1.4, 4], [0.7, 5], [0.7, 11], [0, 13]], mul(c, 1.03)); // Queen Anne
  });
}

function sacreCoeur(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  const d = hx(str(p.dome, '#f5f3ee'));
  return model(A, A, (s) => {
    // the hill: lawns and flights of steps
    s.box(0, 0, 0, A, A, 3, lawn(0x7fa653, 2), 0x8a8474);
    s.box(2, 10, 3, 52, 48, 7, paving(0xd8d2c4, 3, 2), ashlar(0xc4bcab, 3));
    for (let k = 0; k < 9; k++) s.box(53, 21, 3, 1.6 + k * 1.2, 26, 7 - k * 0.75, 0xe4dfd2, 0xcbc4b5);
    const z0 = 10;
    const cj = 34;
    const wall = (o: number, z1: number) => over(ashlar(c, 3, 3, 2.6, 0.04), win({ o, p: 5, w: 0.95, z0: z0 + 6, zs: z0 + 15, g: GLASS, f: mul(c, 0.92), fw: 0.4 }), band(z0 + 21, z0 + 22, mul(c, 0.9)), band(z1 - 2, z1, c), (u, z) => (z > z1 - 3.4 && z < z1 - 2 && Math.floor(u * 1.6) & 1 ? mul(c, 0.78) : -1));
    // campanile at the back of the choir
    s.box(3, cj - 4, z0, 8, 8, 104, c, over(ashlar(c, 5), win({ o: cj, p: 2.4, a: cj - 3.6, b: cj + 3.6, w: 0.65, z0: 84, zs: 100, g: GLASS, f: mul(c, 0.92) }), band(80, 82, mul(c, 0.94)), band(110, 114, c)), over(ashlar(c, 5), win({ o: 7, p: 2.4, a: 3.4, b: 10.6, w: 0.65, z0: 84, zs: 100, g: GLASS, f: mul(c, 0.92) }), band(80, 82, mul(c, 0.94)), band(110, 114, c)));
    s.ngon(7, cj, 114, [[4.4, 0], [4, 5], [2.6, 14], [0, 22]], 8, 1 / 16, tiles(mul(d, 0.96), 3, 2));
    cross(s, 7, cj, 135, 6);
    s.box(8, cj - 11, z0, 42, 22, 38, mul(c, 0.96), wall(cj, 48), wall(11, 48));
    s.box(14, cj - 19, z0, 28, 38, 34, mul(c, 0.96), wall(cj, 44), wall(18, 44));
    s.gable(8, cj - 8, 48, 42, 16, 9, tiles(mul(c, 0.94), 5, 2), over(ashlar(c, 5), win({ o: cj, w: 1.2, z0: 48, zs: 51, g: GLASS })));
    const egg = (i: number, j: number, z: number, r: number, dh: number, h: number, n: number) => {
      s.rev(i, j, z, [[r + 0.5, 0], [r + 0.5, 1.5], [r, 1.5], [r, dh - 2], [r + 0.6, dh - 1.4], [r + 0.6, dh]], (az, y) => {
        const a = (az * n) % 1;
        return y > dh * 0.2 && y < dh * 0.8 && a > 0.3 && a < 0.72 ? GLASS : y > dh - 1.4 ? mul(c, 1.03) : c;
      });
      const eggP: [number, number][] = domeP(r + 0.1, h).map(([a, b], k, q) => [k === q.length - 1 ? r * 0.16 : Math.max(r * 0.16, a), b]);
      s.rev(i, j, z + dh, eggP, (az, y) => {
        const a = (az * n * 2) % 1;
        const row = Math.floor(y / 1.8);
        return a < 0.12 ? mul(d, 1.05) : (Math.floor(az * n * 8) + row) & 1 ? mul(d, 0.94) : y % 1.8 < 0.5 ? mul(d, 0.88) : d;
      }, undefined, d);
      lantern(s, i, j, z + dh + h - 0.5, r * 0.2, r * 0.75, c, d, r > 5 ? 6 : 3);
    };
    for (const [i, j] of [[18, cj - 14], [38, cj - 14], [18, cj + 14], [38, cj + 14]]) {
      s.ngon(i, j, 44, [[4, 0], [4, 4]], 8, 1 / 16, c, c);
      egg(i, j, 48, 3.3, 12, 17, 8);
    }
    s.box(28 - 9.4, cj - 9.4, 44, 18.8, 18.8, 14, mul(c, 0.97), ashlar(c, 6));
    egg(28, cj, 58, 8.6, 22, 40, 20);
    // porch of three arches with the two bronze riders
    s.box(46, cj - 9.5, z0, 8, 19, 24, mul(c, 0.98), over(ashlar(c, 8), arcade({ o: cj, p: 6, w: 2.1, z0, zs: z0 + 11, c, f: mul(c, 0.93), fw: 0.45 }), band(z0 + 21, z0 + 24, mul(c, 1.03))), ashlar(c, 3));
    slab(s, 'x', 50.4, cj - 6, cj + 6, 34, 56, 2, over(ashlar(c, 9), win({ o: cj, p: 3.6, a: cj - 5.4, b: cj + 5.4, w: 0.9, z0: 38, zs: 44, g: GLASS, f: mul(c, 0.9) }), win({ o: cj, w: 1.3, z0: 48.4, zs: 51, g: 0xd9cfa8, f: mul(c, 0.86) })), c);
    s.gable(48.4, cj - 6, 56, 2, 12, 9, mul(c, 0.97), ashlar(c, 2));
    cross(s, 50, cj, 65, 5, mul(c, 0.96));
    for (const j of [cj - 7, cj + 7]) {
      s.box(51.4, j - 1, 34, 3, 2, 2, c, mul(c, 0.94));
      s.box(51.6, j - 0.5, 37.6, 2.6, 1, 2.2, 0x6fa58f, 0x5b8f7a);
      s.rod(54, j, 38, 41.6, 1.5, 0x6fa58f);
      s.rod(52.8, j, 39.6, 44, 1.5, 0x7cb39c);
      for (const q of [51.9, 54]) s.rod(q, j, 36, 38, 0.5, 0x5b8f7a);
    }
    for (const [i, j, r] of [[60, 9, 3.4], [50, 5, 3], [61, 60, 3.2], [50, 62, 3], [20, 63, 3], [34, 63, 2.8], [8, 62, 2.8]]) tree(s, i, j, 3, r, 0x5f8f3e, i + j);
  });
}

function sanMarco(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#d9c6a5'));
  const lead = hx(str(p.dome, '#8a9a8a'));
  const brick = 0xb5644a;
  const white = 0xeee6d6;
  return model(A, A, (s) => {
    // the square: grey trachyte with white Istrian lines
    s.box(0, 0, 0, A, A, 3, (i, j) => (Math.abs(((j + 1) % 9) - 4.5) < 0.4 || Math.abs(((i + 2) % 13) - 6.5) < 0.35 ? 0xe9e3d6 : h2(Math.floor(i), Math.floor(j)) % 4 ? 0xa9a297 : 0x9f988d), 0x8f887c);
    const cj = 27;
    // basilica
    const wall = over(ashlar(c, 3), win({ o: 6, p: 7, w: 1.7, z0: 4, zs: 14, g: 0x5a4a3a, f: white, fw: 0.6 }), band(21, 23, white), win({ o: 6, p: 7, w: 1.6, z0: 26, zs: 31, g: GLASS, f: white, fw: 0.5 }), band(39, 41, white));
    s.box(2, cj - 20, 3, 36, 40, 38, seams(lead, 2), wall, wall);
    const front = over(plain(c, 5), (u, z) => {
      // five deep portals with gold mosaics, five lunettes above the terrace
      const k = Math.round((u - cj) / 7.8);
      if (Math.abs(k) > 2) return -1;
      const d = Math.abs(u - cj - k * 7.8);
      const lo = z < 24;
      const w = lo ? (k ? 2.9 : 3.4) : 2.9;
      const zb = lo ? 3 : 27;
      const zs = lo ? 13 : 33;
      const r = z < zs ? w : w * Math.sqrt(Math.max(0, 1 - ((z - zs) / (w * 2.45)) ** 2));
      if (z < zb || d > r + 0.5 || r === 0) return -1;
      if (d > r - 0.25) return white;
      if (z < zs) return lo ? (d < 1 ? 0x4a3626 : Math.floor(d * 3) & 1 ? 0xa8705c : 0xcdbfa6) : k ? 0xd0a94a : 0x3f4a56;
      const n = h2(Math.floor(u * 2.5), Math.floor(z), 7) % 9;
      return n < 2 ? 0x3f6d9a : n === 2 ? 0xb5443a : n === 3 ? 0xf6ecd0 : GOLD;
    }, band(23.6, 25, white), balus(white, 99));
    slab(s, 'x', 42, cj - 20, cj + 20, 3, 26, 5, front, white, over(ashlar(c, 3), win({ o: 39, w: 1.4, z0: 4, zs: 14, g: 0x5a4a3a, f: white })));
    slab(s, 'x', 39.6, cj - 20, cj + 20, 26, 42, 3, front, white);
    // ogee gables bristling with saints
    for (let k = -2; k <= 2; k++) {
      const u = cj + k * 7.8;
      const h = k ? 12 : 16;
      s.wx(39.7, u - 3.8, u + 3.8, 42, 42 + h, (a, z) => {
        const t = (z - 42) / h;
        const w = 3.7 * (t < 0.55 ? Math.sqrt(Math.max(0, 1 - (t / 0.72) ** 2)) : 0.645 * ((1 - t) / 0.45) ** 1.4);
        const d = Math.abs(a - u);
        return d > w ? -1 : d > w - 0.5 ? white : k ? 0x3f6d9a : (Math.floor(a * 3) + Math.floor(z)) % 5 === 0 ? 0xf2d66a : 0x2f5a88;
      });
      s.rod(39.6, u, 42 + h, 47 + h, 1, GOLD);
      s.rod(39.6, u + 3.9, 42, 52, 1.5, white);
    }
    s.rod(39.6, cj - 19.8, 42, 52, 1.5, white);
    for (const j of [cj - 2.4, cj - 0.9, cj + 0.9, cj + 2.4]) {
      s.rod(41.4, j, 27, 30, 0.5, 0x5b8f7a); // the four horses
      s.bar([40.8, j, 30], [42, j, 31], 1, 0x6fa58f);
      s.rod(42, j, 31, 33, 0.5, 0x6fa58f);
    }
    // five lead domes with onion lanterns
    for (const [i, j, r] of [[10, cj, 5], [21, cj - 13, 5], [21, cj + 13, 5], [21, cj, 6.6], [32, cj, 5.6]]) {
      s.rev(i, j, 41, [[r, 0], [r, 6]], (az, z) => ((az * 18) % 1 > 0.5 && z > 1.5 && z < 4.8 ? GLASS : c));
      s.rev(i, j, 47, domeP(r + 0.3, r * 3), ribs(lead, 20));
      s.rev(i, j, 47 + r * 3 - 0.6, [[1, 0], [1, 3]], (az) => (Math.floor(az * 10) & 1 ? GLASS : c));
      s.rev(i, j, 49.6 + r * 3, bulbP(1.6, 5, 0.7), ribs(mul(lead, 1.1), 8));
      cross(s, i, j, 54 + r * 3, 5);
    }
    // the campanile, brick with a white belfry and a green pyramid
    const [ti, tj] = [37, 60];
    const shaft = (o: number) => over(brickwork(brick, 4), strips(o, 2.6, 0.55, 12, 96, mul(brick, 1.1)), band(3, 6, white));
    s.box(ti - 5, tj - 5, 3, 10, 10, 94, white, shaft(tj), shaft(ti));
    const bel = (o: number) => over(plain(white, 3), win({ o, p: 2.2, a: o - 4.6, b: o + 4.6, w: 0.75, z0: 99, zs: 107, g: 0x4a3a34 }));
    s.box(ti - 5.4, tj - 5.4, 97, 10.8, 10.8, 15, white, bel(tj), bel(ti));
    s.box(ti - 4.6, tj - 4.6, 112, 9.2, 9.2, 13, white, over(brickwork(brick, 6), win({ o: tj, w: 1.6, z0: 115, zs: 120, k: 'q', g: white })), over(brickwork(brick, 6), win({ o: ti, w: 1.6, z0: 115, zs: 120, k: 'q', g: white })));
    s.ngon(ti, tj, 125, [[6.6, 0], [0, 30]], 4, 1 / 8, seams(0x6fa58a, 1.4));
    s.rod(ti, tj, 154, 161, 1.5, GOLD);
    // Doge's palace corner behind on the right: pink lozenges over two arcades
    const doge = (o: number) => over((u, z) => (z < 23 ? white : (Math.floor(u * 1.5 + z * 0.35) + Math.floor(u * 1.5 - z * 0.35 + 60)) % 3 ? 0xeed3c4 : 0xdba58f), arcade({ o, p: 3.4, w: 1.2, z0: 3, zs: 8, k: 'p', c: white, f: mul(white, 0.93), fw: 0.2 }), arcade({ o, p: 1.7, w: 0.58, z0: 14, zs: 18, k: 'p', c: white, f: mul(white, 0.9), fw: 0.12 }), win({ o, p: 6.8, w: 1.2, z0: 27, zs: 33, k: 'p', g: 0x5a4a44, f: white }), (u, z) => (z > 40 ? (Math.abs(((u - o + 80) % 2) - 1) < (43 - z) * 0.3 ? white : -1) : -1));
    s.box(44, 1, 3, 22, 5, 40, 0xb0785a, over(doge(3.5)), over(doge(45)));
    // three flag masts
    for (const j of [cj - 12, cj, cj + 12]) {
      s.rev(47.4, j, 3, [[1, 0], [0.7, 4]], 0x6b8f7a, undefined, 0x6b8f7a);
      s.rod(47.4, j, 7, 48, 0.5, 0xa8483a);
      s.rod(47.4, j, 47, 49, 1, GOLD);
    }
  });
}

function pantheon(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#cbbfa8'));
  const roof = hx(str(p.dome, '#a9a29a'));
  const br = 0xb98a68;
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, (i, j) => (h2(Math.floor(i * 1.4), Math.floor(j * 1.4)) % 5 ? 0xaaa294 : 0x9c9486), 0x8f887c);
    const [ci, cj, R] = [23, 34, 20];
    // brick rotunda in three rings with relieving arches
    const ring: Mat = (az, z) => {
      if (z < 3 || Math.abs(z - 20) < 1 || Math.abs(z - 38) < 1 || z > 55) return mul(c, 0.98);
      const a = (az * 28) % 1;
      const x = (a - 0.5) * 5;
      for (const b of [8, 25, 43]) {
        const r = Math.hypot(x, (z - b) / 2.45);
        if (z > b && r < 2.1 && r > 1.6) return mul(br, 0.78);
      }
      return brickwork(br, 3)(az * 125, z);
    };
    s.rev(ci, cj, 3, [[R, 0], [R, 56], [R + 0.5, 57], [R + 0.5, 58.4]], ring, undefined, mul(roof, 0.98));
    // step rings, then the shallow shell with its open eye
    for (let k = 0; k < 6; k++) s.rev(ci, cj, 61 + k * 2, [[R - 1 - k * 1.05, 0], [R - 1 - k * 1.05, 2]], mul(roof, 1.02), undefined, mul(roof, 0.96));
    s.rev(ci, cj, 73, [[13.8, 0], [11.4, 4.6], [8.4, 8.2], [5.4, 10.4], [3.6, 11.2]], (az, z) => ((az * 28) % 1 < 0.07 || z % 3 < 0.4 ? mul(roof, 0.88) : h2(Math.floor(az * 40), Math.floor(z / 2)) % 5 ? roof : mul(roof, 1.08)));
    s.rev(ci, cj, 84.2, [[3.6, 0], [3.6, 0.7]], mul(roof, 1.1), undefined, mul(roof, 1.15));
    s.rev(ci, cj, 84.9, [[2.7, 0], [2.7, 0.1]], 0x2c2622, undefined, 0x2c2622);
    // the linking block and the great porch of Egyptian granite
    s.box(39, cj - 13, 3, 8, 26, 56, seams(roof, 2), over(brickwork(br, 5), band(56, 59, c)), over(brickwork(br, 5), band(38, 39.6, c), band(56, 59, c)));
    s.gable(39, cj - 13, 59, 8, 26, 12, tiles(roof, 3, 2), brickwork(br, 6), false, 0.3);
    portico(s, 'x', 61, cj, 13, 5, 34, 14, 8, c, 0xb07a5a, { r: 1.05, ped: 14, col: 0xb3a59a, steps: 2, back: over(ashlar(mul(c, 0.72), 3), win({ o: cj, w: 2.4, z0: 5, zs: 26, k: 'q', g: 0x5f7a5e, f: mul(c, 0.95), fw: 0.5 })) });
    for (const j of [cj - 9.6, cj - 3.4, cj + 3.4, cj + 9.6]) column(s, 54, j, 5, 1, 34, 0xb3a59a, c);
    // M AGRIPPA inscription on the frieze
    s.wx(61.06, cj - 9.5, cj + 9.5, 40, 41.6, (u, z) => (h2(Math.floor(u * 1.8), 3) % 5 && Math.floor(u * 3.6) & 1 && z < 41.4 ? 0x6a5a48 : -1));
    // fountain with its little obelisk
    s.rev(64.4, 60, 3, [[3, 0], [3, 3]], mul(c, 1.03), undefined, 0x63b4d6);
    obelisk(s, 64.4, 60, 4, 18);
  });
}

/** Capitol, Washington: two chambers, east front with stairs, the cast-iron dome in two drums. */
function capitol(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f6fa'));
  const d = hx(str(p.dome, '#f5f6fa'));
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, lawn(0x7fae58, 2), 0x9a9488);
    s.flat(46, 0, 22, A, 3.2, paving(0xd9d3c6, 3, 3));
    const cj = 34;
    const w = (o: number, z1 = 34) => over(classic(c, 6, z1, o, 3.1, 2, 3), (u, z) => (z < 12 && z > 6 ? (z % 2 < 0.4 ? mul(c, 0.84) : mul(c, 0.94)) : -1));
    s.box(14, 1, 3, 30, 66, 3, 0xe2ddd2, mul(c, 0.9));
    for (const j of [2, 50]) {
      s.box(16, j, 6, 26, 16, 28, 0xd8dade, w(j + 1.6), w(17.5));
      s.wx(42, j, j + 16, 34, 36.6, balus(c, 34));
      s.wy(j + 16, 16, 42, 34, 36.6, balus(c, 34));
      portico(s, 'x', 47, j + 8, 6, 15, 15, 5, 8, c, 0xd3d6da, { r: 0.42, ped: 6, steps: 0, back: mul(c, 0.72) });
      for (let k = 0; k < 9; k++) s.box(46.6, j + 3, 3, 1.4 + (9 - k) * 0.72, 10, 1 + k * 1.2, mul(c, 0.98), mul(c, 0.88));
      s.rev(29, j + 8, 34, domeP(3.4, 5), ribs(0xc9ced4, 12));
    }
    s.box(19, 17, 6, 19, 34, 28, 0xd8dade, w(18.6), w(20));
    s.box(16, 21, 6, 27, 26, 30, 0xd8dade, w(22.4, 36), w(17.5, 36));
    s.wx(43, 21, 47, 36, 38.6, balus(c, 36));
    s.wy(47, 16, 43, 36, 38.6, balus(c, 36));
    portico(s, 'x', 49, cj, 8.6, 15, 16, 6, 10, c, 0xd3d6da, { r: 0.45, ped: 8, steps: 0, back: mul(c, 0.72) });
    for (let k = 0; k < 9; k++) s.box(48.6, cj - 7, 3, 1.4 + (9 - k) * 0.8, 14, 1 + k * 1.2, mul(c, 0.98), mul(c, 0.88));
    const ci = 29;
    s.ngon(ci, cj, 36, [[12.4, 0], [12.4, 9]], 8, 1 / 16, over(plain(c, 3), band(7.6, 9, mul(c, 1.03))), mul(c, 0.95));
    peristyle(s, ci, cj, 45, 8.4, 24, 36, c, { cr: 0.36, gap: 1.3 });
    s.rev(ci, cj, 69, [[9.8, 0], [9.8, 2.4]], (az, z) => (z > 1.8 || Math.floor(az * 80) & 1 ? c : mul(c, 0.72)), undefined, mul(c, 0.9));
    s.rev(ci, cj, 69, [[8.4, 0], [8.4, 13], [9, 14], [9, 16]], (az, z) => ((az * 36) % 1 > 0.36 && (az * 36) % 1 < 0.78 && z > 3.4 && z < 11 ? GLASS : c));
    s.rev(ci, cj, 85, domeP(8.7, 29, 0.1), (az, z) => {
      const a = (az * 36) % 1;
      const n = Math.abs(a - 0.56) < 0.2 && [4, 10, 16, 21].some((y) => Math.abs(z - y) < 1.1);
      return n ? mul(d, 0.66) : a < 0.16 ? mul(d, 1.04) : a < 0.26 ? mul(d, 0.8) : mul(d, 0.95);
    });
    s.rev(ci, cj, 112, [[2.6, 0], [2.6, 2]], d, undefined, d);
    s.rev(ci, cj, 114, [[1.6, 0], [1.6, 9]], (az) => (Math.floor(az * 12) & 1 ? 0x5a6470 : d));
    s.rev(ci, cj, 123, [[2.2, 0], [1.6, 3], [0.8, 5]], d, undefined, d);
    s.rod(ci, cj, 127, 135, 1.5, 0x5f7a6e); // Freedom, in bronze
    s.rod(ci, cj, 134.6, 137, 1, 0x7a9a8a);
    for (const j of [14, 54]) flagpole(s, 60, j, 3, [0xb5343a, 0xf5f6fa, 0xb5343a, 0xf5f6fa], 0x2f4a80);
    for (const [i, j, r] of [[6, 58, 3.4], [6, 40, 3], [64, 5, 2.8], [64, 63, 2.8], [10, 65, 2.6]]) tree(s, i, j, 3, r, 0x5f8f3e, i + j);
  });
}
function flagpole(s: Scene, i: number, j: number, z: number, st: number[], canton = -1) {
  s.rod(i, j, z, z + 34, 0.5, 0xd8dde0);
  s.wy(j, i, i + 5, z + 25, z + 33, (u, y) => (canton >= 0 && u < i + 2.2 && y > z + 29 ? canton : st[Math.min(st.length - 1, Math.floor(((z + 33 - y) / 8) * st.length))]));
}

function reichstag(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#cfc6b0'));
  const g = hx(str(p.dome, '#bcd7e6'));
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, lawn(0x74a84e, 2), 0x9a9488);
    s.flat(50, 0, 18, A, 3.2, paving(0xd4ccbc, 3, 3));
    const cj = 34;
    const w = (o: number, z1 = 42) => over(classic(c, 5, z1, o, 4, 2, 3, 'r'), (u, z) => (z < 14 && z > 5 && z % 3 < 0.5 ? mul(c, 0.8) : -1));
    s.box(8, 4, 3, 40, 60, 2, mul(c, 1), mul(c, 0.86));
    s.box(12, 8, 5, 34, 52, 37, mul(c, 0.94), w(10), w(14));
    s.wx(46, 8, 60, 42, 44.6, balus(c, 42));
    s.wy(60, 12, 46, 42, 44.6, balus(c, 42));
    s.flat(18, 14, 22, 40, 42.4, (i, j) => (i % 3 < 0.3 || j % 3 < 0.3 ? 0x8f9aa0 : 0xb4bfc4));
    // four corner towers
    for (const [i, j] of [[9.6, 5.6], [38, 5.6], [9.6, 51.4], [38, 51.4]]) {
      s.box(i, j, 5, 11, 11, 52, mul(c, 0.96), w(j + 1.5, 57), w(i + 1.5, 57));
      s.wx(i + 11, j, j + 11, 57, 59.6, balus(c, 57));
      s.wy(j + 11, i, i + 11, 57, 59.6, balus(c, 57));
      for (const [a, b] of [[0.8, 10.2], [10.2, 0.8], [10.2, 10.2]]) s.rod(i + a, j + b, 57, 65, 1.5, mul(c, 1.04));
      flagpole(s, i + 5.5, j + 5.5, 48, [0x222222, 0xc8323a, 0xf0c33c]);
    }
    portico(s, 'x', 53, cj, 10.4, 10, 25, 7, 6, c, mul(c, 0.9), { r: 0.95, ped: 10, steps: 0, back: over(ashlar(mul(c, 0.72), 3), win({ o: cj, p: 4, w: 1, z0: 11, zs: 24, g: GLASS })) });
    s.wx(53.06, cj - 8, cj + 8, 35.6, 37.4, (u) => (h2(Math.floor(u * 1.6), 5) % 6 && Math.floor(u * 3.2) & 1 ? 0x4a4238 : -1)); // the dedication
    for (let k = 0; k < 8; k++) s.box(52.6, cj - 12, 3, 1 + (8 - k) * 0.9, 24, 0.9 + k * 0.87, mul(c, 1.03), mul(c, 0.9));
    // Foster's glass dome with the spiral ramp and the mirrored cone
    const ci = 29;
    s.rev(ci, cj, 42, [[10, 0], [10, 4]], 0xd8dde0, undefined, 0xb8c2c8);
    s.rev(ci, cj, 46, domeP(9.6, 27).filter(([r]) => r > 2.2), (az, z) => {
      const a = (az * 24) % 1;
      if (a < 0.13 || z % 3.4 < 0.55) return 0xf2f6f8;
      const ramp = (az * 2 + z / 17) % 1; // ramps seen through the panes
      const core = Math.abs(((az - 0.125 + 1.5) % 1) - 0.5) < 0.05 + z * 0.004;
      return ramp < 0.16 ? mul(g, 0.72) : core ? mul(g, 1.35) : z > 18 ? mul(g, 1.15) : mul(g, 0.94);
    }, undefined, 0x9fb4c0);
    for (const [i, j] of [[4, 62], [22, 65], [42, 65], [4, 34]]) tree(s, i, j, 3, 2.8, 0x5f8f3e, i + j);
  });
}

/** Hungarian Parliament on its quay: gothic gables, a forest of finials, the ribbed crimson dome. */
function hungarian(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#efe8dc'));
  const red = mul(hx(str(p.dome, '#c0392b')), 0.8);
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, 52, 4, paving(0xc9c1b2, 3, 2), ashlar(0xa39a89, 3));
    s.flat(0, 52, A, 16, 0.6, water(0x3f86a8));
    s.box(0, 52, 0, A, 2, 4, 0xd8d0c0, ashlar(0xb3aa98, 4, 2, 3));
    const got = (o: number, z1: number, pp = 3) => over(ashlar(c, 3), win({ o, p: pp, w: 0.85, z0: 7, zs: 12, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.25 }), win({ o, p: pp, w: 0.85, z0: 20, zs: 28, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.25, bars: true }), strips(o + pp / 2, pp, 0.35, 4, z1 - 3, mul(c, 1.06)), band(16.4, 18, mul(c, 0.9)), band(z1 - 3, z1, mul(c, 1.05)));
    const spk = (i: number, j: number, z: number, h: number) => s.ngon(i, j, z, [[0.5, 0], [0.5, h * 0.4], [0, h]], 4, 1 / 8, mul(c, 1.04));
    const wing = (i: number, j: number, a: number, b: number, h: number) => {
      s.box(i, j, 4, a, b, h, 0x8a4a40, got(j + 1.5, 4 + h), got(i + 1.5, 4 + h));
      s.gable(i, j + 0.6, 4 + h, a, b - 1.2, 11, tiles(red, 4), ashlar(c, 4), false, 0.2);
      for (let k = 0; k <= a; k += 3) spk(i + k, j + b, 2 + h, 11);
      for (let k = 0; k <= b; k += 3) spk(i + a, j + k, 2 + h, 11);
    };
    wing(2, 26, 64, 14, 34);
    wing(4, 22, 10, 25, 34);
    wing(54, 22, 10, 25, 34);
    // riverside arcade
    s.box(14, 40, 4, 40, 5, 12, 0xd8d0c0, got(41.5, 16), over(ashlar(c, 5), arcade({ o: 15.5, p: 2.6, w: 0.95, z0: 4, zs: 10, k: 'p', c, f: mul(c, 1.06), fw: 0.2 }), band(14.4, 16, mul(c, 1.06))));
    const tower = (i: number, j: number, r: number, h: number, sp: number) => {
      s.box(i - r, j - r, 4, 2 * r, 2 * r, h, c, over(got(j, 4 + h, r), win({ o: j, w: r * 0.4, z0: 4 + h - 16, zs: h - 4, k: 'p', g: GLASS, f: mul(c, 1.1) })), over(got(i, 4 + h, r), win({ o: i, w: r * 0.4, z0: 4 + h - 16, zs: h - 4, k: 'p', g: GLASS, f: mul(c, 1.1) })));
      for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) spk(i + a * r, j + b * r, h, 14);
      spire(s, i, j, 4 + h, r * 0.95, sp, 0x7d6a64, 0);
      finial(s, i, j, 3 + h + sp, 4);
    };
    tower(23, 35, 2.6, 56, 26);
    tower(45, 35, 2.6, 56, 26);
    for (const [i, j] of [[4.6, 23], [4.6, 46], [13.4, 46], [54.6, 46], [63.4, 46], [63.4, 23]]) tower(i, j, 1.5, 44, 19);
    // the dome: sixteen-sided drum behind a ring of buttresses
    const [ci, cj] = [34, 31];
    s.ngon(ci, cj, 38, [[9.4, 0], [9.4, 14]], 16, 0, over(ashlar(c, 5), win({ o: 0, w: 0.8, z0: 3, zs: 8, k: 'p', g: GLASS, f: mul(c, 1.08), fw: 0.25 })), mul(c, 0.95));
    s.ngon(ci, cj, 52, [[7.4, 0], [7.4, 20]], 16, 0, over(ashlar(c, 5), win({ o: 0, w: 0.7, z0: 3, zs: 12, k: 'p', g: GLASS, f: mul(c, 1.08), fw: 0.25 }), band(18, 20, mul(c, 1.05))), mul(c, 0.95));
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const [x, y] = [Math.cos(a), Math.sin(a)];
      spk(ci + x * 9.4, cj + y * 9.4, 44, 26);
      s.bar([ci + x * 9.2, cj + y * 9.2, 56], [ci + x * 7.4, cj + y * 7.4, 66], 1, mul(c, 1.02));
      spk(ci + x * 7.5, cj + y * 7.5, 68, 12);
    }
    s.rev(ci, cj, 72, domeP(7.2, 27, 0.3), (az, z) => {
      const a = (az * 16) % 1;
      return a < 0.2 ? mul(c, 0.95) : a < 0.3 ? mul(red, 0.7) : z % 3 < 0.5 ? mul(red, 0.86) : red;
    });
    s.ngon(ci, cj, 97, [[1.6, 0], [1.6, 7]], 8, 1 / 16, over(c, win({ o: 0, w: 0.3, z0: 1, zs: 5, k: 'p', g: GLASS })));
    spire(s, ci, cj, 104, 1.9, 24, c);
    finial(s, ci, cj, 127, 5);
    for (const i of [8, 20, 48, 60]) tree(s, i, 49.4, 4, 1.8, 0x5f8f3e, i);
    // river boat
    s.box(24, 60, 0.6, 18, 3.4, 2.6, 0xf4f1ea, 0x2f4a66);
    s.box(27, 60.5, 3.2, 12, 2.4, 3, 0xf4f1ea, (u) => (Math.floor(u * 1.5) & 1 ? 0x5a7488 : 0xf4f1ea));
  });
}

function helsinki(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f6fa'));
  const g = hx(str(p.dome, '#4a8a6a'));
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 2, paving(0xb9b2a8, 2, 2), 0x8f897f);
    // the hill of granite steps down to Senate Square
    s.box(1, 6, 2, 48, 56, 20, paving(0xcfc9be, 3, 3), over(ashlar(0xbab3a7, 3), band(20, 22, 0xd3cdc2)));
    for (let k = 0; k < 20; k++) s.box(48, 10, 2, 0.9 + (19 - k) * 0.88, 48, 1 + k, 0xd9d3c8, 0xaaa398);
    const z0 = 22;
    const cj = 34;
    const ci = 25;
    const w = (o: number) => classic(c, z0, z0 + 32, o, 4.4, 1, 3, 'r');
    s.box(ci - 11, cj - 11, z0, 22, 22, 32, seams(g, 2), w(cj), w(ci));
    s.box(ci - 17, cj - 7, z0, 34, 14, 32, seams(g, 2), w(cj), w(ci));
    s.box(ci - 7, cj - 17, z0, 14, 34, 32, seams(g, 2), w(cj), w(ci));
    portico(s, 'x', ci + 21, cj, 7.6, z0 + 2, 24, 4.4, 6, c, g, { r: 0.75, ped: 9, steps: 2, back: mul(c, 0.8) });
    portico(s, 'y', cj + 21, ci, 7.6, z0 + 2, 24, 4.4, 6, c, g, { r: 0.75, ped: 9, steps: 2, back: mul(c, 0.8) });
    statueRow(s, 'x', ci + 20.6, cj - 7, cj + 7, 3, z0 + 34, 0x8f9a94, 6);
    const dome = (i: number, j: number, z: number, r: number, dh: number, h: number) => {
      s.rev(i, j, z, [[r + 0.5, 0], [r + 0.5, 1.6], [r, 1.6], [r, dh - 1.6], [r + 0.6, dh - 1.2], [r + 0.6, dh]], (az, y) => {
        const a = (az * 12) % 1;
        return y > dh * 0.2 && y < dh * 0.76 && a > 0.35 && a < 0.7 ? GLASS : a < 0.12 || a > 0.93 ? mul(c, 1.03) : mul(c, 0.96);
      }, undefined, c);
      s.rev(i, j, z + dh, domeP(r, h), (az, y) => {
        // gilded stars on the copper
        const a = az * 12;
        const q = y / 5;
        const star = Math.abs(a - Math.floor(a) - 0.5) < 0.09 && Math.abs(q - Math.floor(q) - 0.5) < 0.16 && y < h * 0.85;
        return star ? 0xf0cf6a : (a - Math.floor(a)) < 0.08 ? mul(g, 0.82) : y % 4 < 0.4 ? mul(g, 0.93) : g;
      });
      s.rev(i, j, z + dh + h - 0.6, ballP(r * 0.16, r * 0.7), GOLD);
      cross(s, i, j, z + dh + h + r * 0.5, r * 0.8 + 1);
    };
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dome(ci + a * 9.4, cj + b * 9.4, z0 + 32, 3.2, 13, 9);
    s.box(ci - 9, cj - 9, z0 + 32, 18, 18, 5, seams(g, 2), plain(c, 3));
    dome(ci, cj, z0 + 37, 7.8, 26, 24);
    // chapels at the ends of the steps, and the tsar's statue
    for (const j of [8.6, 59.4]) {
      s.box(38, j - 2.6, z0, 6, 5.2, 12, c, over(plain(c, 4), win({ o: j, w: 0.8, z0: z0 + 2, zs: z0 + 7, g: GLASS, f: mul(c, 0.9) })), plain(c, 4));
      s.gable(38, j - 2.6, z0 + 12, 6, 5.2, 4, seams(g, 1.5), c);
    }
    s.box(64, cj - 1.6, 2, 3.2, 3.2, 5, 0xa8705c, 0x9a6250);
    s.rod(65.6, cj, 7, 14, 2, 0x4f5f58);
  });
}

function stIsaac(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#c4bba8'));
  const gold = hx(str(p.dome, '#d4a52a'));
  const granite = 0xa05a4a;
  return model(A, A, (s) => {
    ground(s, 0xbdb7ab);
    s.flat(2, 58, 64, 9, 3.2, lawn());
    const [ci, cj] = [32, 31];
    const w = (o: number) => over(classic(c, 5, 44, o, 7, 1, 3, 'r'), within(-99, 99, (u, z) => (Math.floor(u * 1.5) & 1 ? mul(c, 0.85) : c), 38, 40));
    s.box(ci - 22, cj - 17, 3, 44, 34, 2, c, granite);
    s.box(ci - 20, cj - 15, 5, 40, 30, 39, mul(c, 0.95), w(cj), w(ci));
    s.box(ci - 18, cj - 13, 44, 36, 26, 6, 0x8f9a96, over(ashlar(c, 4), band(48.6, 50, mul(c, 1.06))));
    portico(s, 'x', ci + 26, cj, 9.4, 6, 28, 7, 8, c, 0x8f9a96, { r: 0.85, col: granite, ped: 9, steps: 3, back: mul(c, 0.7) });
    portico(s, 'y', cj + 24, ci, 12, 6, 28, 10, 8, c, 0x8f9a96, { r: 0.85, col: granite, ped: 10, steps: 3, back: mul(c, 0.7) });
    statueRow(s, 'x', ci + 25.6, cj - 9, cj + 9, 3, 38, 0x5f7a6e, 6);
    // four gilded belfries at the corners
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [i, j] = [ci + a * 14.6, cj + b * 11];
      s.box(i - 3, j - 3, 50, 6, 6, 5, c, ashlar(c, 3));
      s.rev(i, j, 55, [[2.3, 0], [2.3, 12]], (az, z) => ((az * 8) % 1 > 0.35 && (az * 8) % 1 < 0.75 && z < 10 ? 0x4a4e52 : c));
      for (let k = 0; k < 8; k++) column(s, i + Math.cos(k * 0.785) * 2.7, j + Math.sin(k * 0.785) * 2.7, 55, 0.32, 11, granite, c);
      s.rev(i, j, 66, [[3.3, 0], [3.3, 1.6]], c, undefined, c);
      s.rev(i, j, 67.6, domeP(2.8, 7.5), ribs(gold, 12));
      cross(s, i, j, 75, 5);
    }
    s.box(ci - 10, cj - 10, 50, 20, 20, 5, 0x8f9a96, ashlar(c, 5));
    peristyle(s, ci, cj, 55, 7.6, 25, 24, c, { cr: 0.52, gap: 1.8, col: granite });
    statueRow(s, 'x', ci + 9.4, cj, cj, 2, 80, 0x5f7a6e, 4);
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      s.rod(ci + Math.cos(a) * 9.4, cj + Math.sin(a) * 9.4, 80, 84, 1, 0x5f7a6e);
    }
    s.rev(ci, cj, 80, [[7.6, 0], [7.6, 11], [8.2, 12], [8.2, 13]], (az, z) => ((az * 24) % 1 > 0.4 && z > 2 && z < 9 ? GLASS : c));
    s.rev(ci, cj, 93, domeP(8, 27), (az, z) => {
      const a = (az * 24) % 1;
      return a < 0.16 ? mul(gold, 1.35) : a < 0.26 ? mul(gold, 0.72) : z % 6 < 0.4 ? mul(gold, 0.92) : gold;
    });
    lantern(s, ci, cj, 119, 1.5, 9, c, gold, 8);
    for (const i of [8, 20, 44, 58]) tree(s, i, 63, 3.2, 2.8, 0x5f8f3e, i);
  });
}

function nevsky(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e6e0d0'));
  const gold = hx(str(p.dome, '#c9a227'));
  const g = 0x6fa58f;
  return model(A, A, (s) => {
    // the yellow bricks of Sofia
    s.box(0, 0, 0, A, A, 3, (i, j) => (j % 1.4 < 0.25 || i % 3 < 0.2 ? 0xc9a85a : 0xdcbf74), 0x9a8f7a);
    const cj = 34;
    const stripe = courses(c, 0xc9bda2, 3, 1.4);
    const w = (o: number, z1: number) => over(stripe, win({ o, p: 4.4, w: 0.9, z0: 9, zs: 17, g: GLASS, f: mul(c, 1.1), fw: 0.4 }), win({ o, p: 4.4, w: 0.7, z0: z1 - 13, zs: z1 - 8, g: GLASS, f: mul(c, 1.1), fw: 0.3 }), band(z1 - 2.4, z1, mul(c, 1.08)));
    s.box(4, cj - 15, 3, 50, 30, 22, seams(g, 2), w(cj, 25), w(8, 25));
    s.box(8, cj - 11, 25, 40, 22, 14, seams(g, 2), w(cj, 39), w(12, 39));
    // stepped gables rounded like Byzantine vaults
    const vault = (i: number, j: number, a: number, b: number, z: number, h: number, y: boolean) => s.vault(i, j, z, a, b, h, seams(g, 1.8), over(stripe, () => -1), y);
    vault(8, cj - 6, 42, 12, 39, 12, false);
    vault(19, cj - 17, 12, 34, 32, 13, true);
    s.wy(cj + 17.05, 19, 31, 3, 32, over(stripe, win({ o: 25, w: 3, z0: 12, zs: 24, g: GLASS, f: mul(c, 1.12), fw: 0.6, bars: true })));
    s.wx(31, cj + 11, cj + 17, 3, 32, stripe);
    const small = (i: number, j: number, z: number, r: number, col: number) => {
      s.rev(i, j, z, [[r, 0], [r, 5]], (az, y) => ((az * 12) % 1 > 0.5 && y > 1 && y < 4 ? GLASS : c));
      s.rev(i, j, z + 5, domeP(r + 0.3, r * 2), ribs(col, 14));
      cross(s, i, j, z + 4.6 + r * 2, r * 0.8 + 1.4);
    };
    for (const [i, j] of [[10, cj - 11], [10, cj + 11], [44, cj + 11.5], [44, cj - 11.5]]) small(i, j, 25, 3.2, g);
    for (const j of [cj - 7, cj + 7]) small(36, j, 39, 2.8, g);
    // the great gold dome over a triple arcade of windows
    s.box(17, cj - 8, 39, 16, 16, 12, seams(g, 2), stripe);
    s.rev(25, cj, 51, [[8.4, 0], [8.4, 11], [9, 11.6], [9, 13]], (az, z) => ((az * 24) % 1 > 0.42 && z > 2 && z < 9 ? GLASS : z > 11.4 ? mul(c, 1.06) : c));
    s.rev(25, cj, 64, domeP(8.8, 21), ribs(gold, 24, 19, 0.76, 1.25));
    cross(s, 25, cj, 85, 9);
    // belfry over the west door, also gilded
    s.box(48, cj - 9, 3, 10, 18, 30, seams(g, 2), over(stripe, win({ o: cj, p: 5.4, a: cj - 8.5, b: cj + 8.5, w: 1.7, z0: 3, zs: 14, g: 0x5a4030, f: mul(c, 1.12), fw: 0.6 }), band(24, 25.4, mul(c, 1.08)), band(31, 33, mul(c, 1.08))), over(stripe, win({ o: 53, w: 1.7, z0: 3, zs: 14, g: 0x5a4030, f: mul(c, 1.12), fw: 0.6 })));
    s.box(49, cj - 4.6, 33, 9, 9.2, 30, c, over(stripe, win({ o: cj, p: 3, a: cj - 4.6, b: cj + 4.6, w: 0.9, z0: 47, zs: 55, g: 0x4a3a34, f: mul(c, 1.12) }), band(43, 44.6, mul(c, 1.08))), over(stripe, win({ o: 53.5, p: 3, a: 49, b: 58, w: 0.9, z0: 47, zs: 55, g: 0x4a3a34, f: mul(c, 1.12) }), band(43, 44.6, mul(c, 1.08))));
    s.rev(53.5, cj, 63, [[4, 0], [4, 5], [4.5, 5.6], [4.5, 6.4]], (az, z) => ((az * 12) % 1 > 0.45 && z > 1 && z < 4.4 ? GLASS : c));
    s.rev(53.5, cj, 69.4, domeP(4.3, 11), ribs(gold, 16, 1e9, 0.76, 1.25));
    cross(s, 53.5, cj, 80, 8);
    for (let k = 0; k < 4; k++) s.box(58, cj - 8 - k * 0.4, 3, 1 + (3 - k) * 0.9, 16 + k * 0.8, 0.8 + k * 0.7, mul(c, 1.05), mul(c, 0.92));
    for (const [i, j] of [[6, 58], [22, 60], [38, 60], [62, 60], [62, 8]]) tree(s, i, j, 3, 2.8, 0x5f8f3e, i + j);
  });
}

function yamoussoukro(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#efeae0'));
  const d = hx(str(p.dome, '#a9bccb'));
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, paving(0xe2d9c8, 3, 2), ashlar(0xc4baa6, 2, 2, 4));
    const [ci, cj] = [25, 34];
    // Doric ring round the drum of stained glass
    s.rev(ci, cj, 3, [[22, 0], [22, 3]], c, undefined, paving(c, 3)(1, 1));
    s.rev(ci, cj, 6, [[16, 0], [16, 34]], (az, z) => ((az * 36) % 1 > 0.25 && z > 3 && z < 30 ? [0x3f6d9a, 0x4f86b4, 0x7a4f8e, 0xc9803a, 0x3f8a6a][h2(Math.floor(az * 108), Math.floor(z / 3), 2) % 5] : c));
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      if (Math.cos(a) + Math.sin(a) > -0.7) column(s, ci + Math.cos(a) * 20, cj + Math.sin(a) * 20, 6, 0.75, 32, c);
    }
    s.rev(ci, cj, 38, [[21, 0], [21, 5], [21.6, 5.4], [21.6, 7]], (_, z) => (z > 3.4 && z < 4.4 ? mul(c, 0.84) : c), undefined, mul(c, 0.95));
    s.rev(ci, cj, 45, [[14.5, 0], [14.5, 6]], c, undefined, c);
    peristyle(s, ci, cj, 51, 11.4, 20, 36, c, { cr: 0.42, gap: 1.5, g: 0x4f7a9a });
    s.rev(ci, cj, 71, [[12, 0], [12, 5]], c, undefined, c);
    s.rev(ci, cj, 76, domeP(11.8, 38, 0.1), (az, z) => {
      const a = (az * 24) % 1;
      return a < 0.18 ? mul(d, a < 0.06 ? 0.76 : 1.3) : z % 7 < 0.5 ? mul(d, 0.9) : Math.abs(a - 0.58) < 0.12 && z % 9 > 4 && z % 9 < 6.4 && z < 28 ? mul(d, 0.6) : d;
    });
    lantern(s, ci, cj, 113, 2.1, 11, c, d, 9);
    portico(s, 'x', ci + 26, cj, 11, 6, 32, 8, 8, c, d, { r: 0.85, ped: 11, steps: 3, back: mul(c, 0.7) });
    // the two arms of the esplanade
    for (const sg of [-1, 1]) {
      const n = 13;
      const at = (k: number, r: number): [number, number] => {
        const a = (k / n) * Math.PI * 0.4;
        return [48 + Math.sin(a) * r * 0.72, cj + sg * (4 + Math.cos(a) * r)];
      };
      for (let k = 0; k <= n; k++) for (const r of [28, 24.6]) if (Math.abs(at(k, r)[1] - 34) < 33) column(s, ...at(k, r), 3, 0.55, 14, c);
      for (let k = 0; k < n; k++) {
        const q = [at(k, 29), at(k + 1, 29), at(k + 1, 23.6), at(k, 23.6)];
        s.poly(q.map((v) => [...v, 20.6] as [number, number, number]), mul(c, 0.98), 17);
        for (const [a, b] of [[q[0], q[1]], [q[2], q[3]]]) s.poly([[...a, 17], [...b, 17], [...b, 20.6], [...a, 20.6]], (_i, _j, z) => (z > 19.6 ? mul(c, 1.06) : mul(c, 0.95)), 17);
      }
    }
    for (const j of [26, 42]) palm(s, 62, j, 3, 16, j);
    for (const [i, j] of [[4, 62], [4, 6], [14, 64]]) palm(s, i, j, 3, 16, i + j);
  });
}

function victoriaMemorial(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f4f2ec'));
  const d = hx(str(p.dome, '#eceae4'));
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, lawn(0x74a84e, 2), 0x9a8f7a);
    s.flat(46, 26, 22, 16, 3.2, paving(0xd8cdb8, 2, 2));
    for (const j of [3, 47]) {
      s.box(50, j, 3, 16, 18, 1, 0xe2dccf, 0xc9c2b4);
      s.flat(51, j + 1, 14, 16, 4.1, water(0x4a8fae));
    }
    const [ci, cj] = [24, 34];
    s.box(3, 6, 3, 42, 56, 4, paving(mul(c, 0.95), 3), plain(mul(c, 0.92), 2));
    const w = (o: number, z1: number) => over(plain(c, 3), arcade({ o, p: 4, w: 1.35, z0: 9, zs: 17, c, f: mul(c, 0.93), fw: 0.3 }), win({ o, p: 4, w: 0.9, z0: 25, zs: 29, g: 0x5a5f62, f: mul(c, 0.93) }), band(21.6, 23, mul(c, 0.92)), band(z1 - 2, z1, mul(c, 1.03)));
    s.box(8, 11, 7, 32, 46, 28, mul(c, 0.96), w(13, 35), w(10, 35));
    s.wx(40, 11, 57, 35, 37.6, balus(c, 35));
    s.wy(57, 8, 40, 35, 37.6, balus(c, 35));
    const cup = (i: number, j: number, z: number, r: number, h: number) => {
      s.ngon(i, j, z, [[r, 0], [r, h]], 8, 1 / 16, over(c, win({ o: 0, w: r * 0.25, z0: 1.5, zs: h - 4, g: 0x5a5f62 })), c);
      s.rev(i, j, z + h, [[r * 1.15, 0], ...domeP(r, r * 2.5, 0.2).map(([a, b]) => [a, b + 0.8] as [number, number])], ribs(d, 12));
      finial(s, i, j, z + h + r * 2.6, 3, mul(c, 0.9));
    };
    for (const [i, j] of [[7, 10], [41, 10], [7, 58], [41, 58]]) {
      s.box(i - 4, j - 4, 7, 8, 8, 34, mul(c, 0.97), over(w(j, 41)), over(w(i, 41)));
      cup(i, j, 41, 3.2, 11);
    }
    // entrance porches with tall arches
    slab(s, 'x', 43.4, cj - 7, cj + 7, 7, 46, 5, over(plain(c, 6), win({ o: cj, w: 3.6, z0: 7, zs: 27, g: 0x5a5f62, f: mul(c, 0.92), fw: 0.7 }), win({ o: cj, p: 11, a: cj - 7, b: cj + 7, w: 0.8, z0: 11, zs: 19, g: 0x5a5f62, f: mul(c, 0.92) }), band(43, 46, mul(c, 1.03))), mul(c, 0.97));
    for (const j of [cj - 5.6, cj + 5.6]) cup(41, j, 46, 1.6, 6);
    slab(s, 'y', 60.4, ci - 7, ci + 7, 7, 46, 5, over(plain(c, 6), win({ o: ci, w: 3.6, z0: 7, zs: 27, g: 0x5a5f62, f: mul(c, 0.92), fw: 0.7 }), band(43, 46, mul(c, 1.03))), mul(c, 0.97));
    for (const i of [ci - 5.6, ci + 5.6]) cup(i, 58, 46, 1.6, 6);
    s.box(ci - 11, cj - 11, 35, 22, 22, 10, mul(c, 0.96), plain(c, 5));
    peristyle(s, ci, cj, 45, 8.6, 18, 16, c, { cr: 0.55, gap: 1.4 });
    s.rev(ci, cj, 63, [[9.2, 0], [9.2, 4]], c, undefined, c);
    s.rev(ci, cj, 67, domeP(9.3, 25), (az, z) => ((az * 24) % 1 < 0.14 ? mul(d, 0.86) : z % 4 < 0.4 ? mul(d, 0.93) : h2(Math.floor(az * 48), Math.floor(z / 4)) % 6 ? d : mul(d, 0.96)));
    s.rev(ci, cj, 91, [[2, 0], [2, 7]], (az) => (Math.floor(az * 12) & 1 ? 0x5a5f62 : c));
    s.rev(ci, cj, 98, domeP(2.4, 5), d);
    s.rod(ci, cj, 103, 111, 1, 0x3f4f4a); // the turning Angel of Victory
    s.bar([ci - 1, cj + 1, 109], [ci + 1, cj - 1, 109.6], 0.5, 0x3f4f4a);
    s.box(50, cj - 1.6, 3, 4, 3.2, 7, mul(c, 0.96), mul(c, 0.9));
    s.rod(52, cj, 10, 17, 2, 0x4f5f58);
    for (const [i, j] of [[62, 24], [62, 44], [4, 64], [48, 64], [4, 4]]) tree(s, i, j, 3, 2.6, 0x4f8a3c, i + j);
  });
}

function aparecida(p: Params): LandmarkSprite {
  const b = mul(hx(str(p.c, '#a0522d')), 1.12);
  const d = hx(str(p.dome, '#5d6d7e'));
  const cream = 0xe0c8a4;
  return model(A, A, (s) => {
    ground(s, 0xd4c8b4);
    const [ci, cj] = [28, 36];
    const w = (o: number, z1: number) => over(brickwork(b, 3), win({ o, p: 5, w: 1.5, z0: 6, zs: 18, g: 0x4a3a34, f: cream, fw: 0.4, bars: true }), win({ o, p: 2.5, w: 0.65, z0: 27, zs: 31, g: 0x4a3a34, f: cream, fw: 0.25 }), band(23, 24.4, cream), band(z1 - 2, z1, cream), (u, z) => (z > z1 - 5 && z < z1 - 2 && Math.floor(u * 1.4) & 1 ? mul(b, 0.72) : -1));
    // Greek cross with chapels filling the corners
    s.box(ci - 16, cj - 16, 3, 32, 32, 24, tiles(0xa86a48, 2), w(cj, 27), w(ci, 27));
    s.box(ci - 25, cj - 9, 3, 50, 18, 38, tiles(0xa86a48, 3), w(cj, 41), w(ci, 41));
    s.box(ci - 9, cj - 25, 3, 18, 50, 38, tiles(0xa86a48, 3), w(cj, 41), w(ci, 41));
    s.gable(ci - 25, cj - 9, 41, 50, 18, 9, tiles(0xa86a48, 4), over(brickwork(b, 5), win({ o: cj, w: 2, z0: 43, zs: 43.1, g: 0x4a3a34, f: cream, fw: 0.5 })));
    s.gable(ci - 9, cj - 25, 41, 18, 50, 9, tiles(0xa86a48, 4), over(brickwork(b, 5), win({ o: ci, w: 2, z0: 43, zs: 43.1, g: 0x4a3a34, f: cream, fw: 0.5 })), true);
    for (const [ax, at, u] of [['x', ci + 27, cj], ['y', cj + 27, ci]] as const) slab(s, ax, at, u - 7.6, u + 7.6, 3, 27, 2.2, over(brickwork(b, 6), arcade({ o: u, p: 5, a: u - 7.4, b: u + 7.4, w: 1.9, z0: 3, zs: 15, c: cream, f: cream, fw: 0.4 }), band(25, 27, cream)), cream);
    s.ngon(ci, cj, 41, [[12, 0], [12, 12]], 8, 1 / 16, over(brickwork(b, 5), win({ o: 0, p: 2.6, a: -4.6, b: 4.6, w: 0.8, z0: 3, zs: 7, g: 0x4a3a34, f: cream }), band(10.4, 12, cream)), mul(b, 0.9));
    s.rev(ci, cj, 53, [[9.4, 0], [9.4, 10], [9.9, 11], [9.9, 12]], (az, z) => ((az * 24) % 1 > 0.42 && z > 1.6 && z < 8 ? 0x4a3a34 : z > 10.4 ? cream : brickwork(b, 7)(az * 60, z)));
    s.rev(ci, cj, 65, domeP(9.6, 24), ribs(d, 24, 22));
    lantern(s, ci, cj, 88, 1.5, 6, cream, d, 6);
    if (p.campanile) {
      // Torre Brasília: a slim concrete and brick tower
      const [ti, tj] = [60, 11];
      const t = (o: number): Mat => (u, z) => (Math.abs(u - o) > 3.2 ? cream : z > 118 ? (Math.abs(u - o) < 2 && z < 134 ? 0x4a3a34 : cream) : z % 7 < 1 ? cream : Math.abs(u - o) < 1.6 ? 0x4f5a62 : brickwork(b, 4)(u, z));
      s.box(ti - 4, tj - 4, 3, 8, 8, 138, cream, t(tj), t(ti));
      for (const j of [tj - 2, tj + 2]) s.wx(ti + 4.05, j - 0.9, j + 0.9, 122, 126, (u, z) => ((u - j) ** 2 + ((z - 124) / 2.4) ** 2 < 0.7 ? 0xf6f2e8 : -1));
      s.ngon(ti, tj, 141, [[5, 0], [0, 15]], 4, 1 / 8, seams(d, 1.4));
      cross(s, ti, tj, 155, 8);
    }
    for (const [i, j] of [[62, 30], [62, 44], [62, 58], [48, 63], [8, 63]]) palm(s, i, j, 3, 16, i + j);
  });
}

/** Cusco: Andean baroque in red-brown stone, low belfries, tiled roofs, the fountain of the plaza. */
function cusco(p: Params): LandmarkSprite {
  const c = mul(hx(str(p.c, '#8a7a6a')), 1.18);
  const roof = 0xb0664a;
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, paving(0xb3a896, 2, 2), 0x8a8072);
    s.box(4, 4, 3, 38, 60, 4, paving(0xa89c8a, 3), ashlar(mul(c, 0.8), 3));
    for (let k = 0; k < 6; k++) s.box(41.5, 8, 3, 1 + (5 - k) * 1, 52, 0.8 + k * 0.6, mul(c, 1.05), mul(c, 0.84));
    const cj = 32;
    const w = over(ashlar(c, 3, 4, 3, 0.12), win({ o: 10, p: 7, w: 0.9, z0: 20, zs: 25, g: 0x3a3230, f: mul(c, 1.15) }), strips(13.5, 7, 0.8, 7, 34, mul(c, 1.06)), band(34, 37, mul(c, 1.12)));
    s.box(8, cj - 14, 7, 30, 28, 30, tiles(roof, 3), w, w);
    for (const [j, r] of [[cj - 9, 9], [cj, 9], [cj + 9, 9]]) s.vault(8, j - r / 2, 37, 28, r, 8, tiles(roof, j), ashlar(c, 4));
    // two square towers with paired bells under small domes
    for (const j of [cj - 15, cj + 15]) {
      const t = (o: number) => over(ashlar(c, 6, 4, 3, 0.12), win({ o, w: 0.8, z0: 20, zs: 24, g: 0x3a3230, f: mul(c, 1.15) }), band(36, 38, mul(c, 1.14)));
      s.box(32, j - 5, 7, 10, 10, 31, mul(c, 1.05), t(j), t(37));
      const bell = (o: number) => over(ashlar(c, 5, 3, 2, 0.1), win({ o, p: 3.4, a: o - 3.6, b: o + 3.6, w: 1.05, z0: 40, zs: 46, g: 0x3a3230, f: mul(c, 1.18), fw: 0.35 }), strips(o + 1.7, 3.4, 0.35, 38, 51, mul(c, 1.12)), band(51, 53.4, mul(c, 1.15)));
      s.box(32.8, j - 4.2, 38, 8.4, 8.4, 15.4, mul(c, 1.05), bell(j), bell(37));
      for (const [a, b] of [[-3.4, -3.4], [3.4, -3.4], [-3.4, 3.4], [3.4, 3.4]]) s.rev(37 + a, j + b, 53, [[0.7, 0], [0.7, 2], [0, 6]], mul(c, 1.1));
      s.rev(37, j, 53, domeP(3.2, 8), tiles(mul(c, 1.02), 3));
      cross(s, 37, j, 61, 4, 0x4a4238);
    }
    // carved retable front rising to a rounded gable
    s.wx(38.4, cj - 9, cj + 9, 7, 58, (u, z) => {
      const d = Math.abs(u - cj);
      const top = d < 4.5 ? 52 + Math.sqrt(1 - (d / 4.5) ** 2) * 6 : 44;
      if (z > top) return -1;
      if (z > top - 1.6 || Math.abs(z - 27) < 0.9 || Math.abs(z - 41) < 0.7) return mul(c, 1.18);
      const door = d < 2 && (z < 18 || (d / 2) ** 2 + ((z - 18) / 4.4) ** 2 < 1);
      if (door) return 0x4a3020;
      if (Math.floor(d * 1.1) % 2 === 1 && d > 2) return mul(c, d * 1.1 - Math.floor(d * 1.1) < 0.4 ? 1.2 : 1.05);
      return d < 1.4 && z > 30 && z < 38 ? 0x3a3230 : h2(Math.floor(u * 2), Math.floor(z), 3) % 3 ? mul(c, 0.86) : mul(c, 1.08);
    });
    // side chapel, arcaded colonial houses behind
    s.box(12, 50, 7, 18, 12, 20, tiles(roof, 6), over(ashlar(c, 8, 4, 3, 0.12), win({ o: 56, w: 1.4, z0: 7, zs: 14, g: 0x4a3020, f: mul(c, 1.15) }), band(25, 27, mul(c, 1.12))));
    s.gable(12, 50, 27, 18, 12, 6, tiles(roof, 7), ashlar(c, 8));
    // plaza garden with the Inca on his fountain
    s.flat(49, 4, 17, 24, 3.2, lawn());
    s.flat(49, 40, 17, 24, 3.2, lawn(0x7fa653, 4));
    s.rev(57, 34, 3, [[4.4, 0], [4.4, 2]], 0xb9ad9a, undefined, 0x5aa6c4);
    s.rev(57, 34, 5, [[0.8, 0], [0.6, 5], [2.4, 6.4], [2.4, 7], [0.5, 7], [0.4, 11], [1.3, 12], [1.3, 12.6]], 0x5f7a68, undefined, 0x8fc8dc);
    s.rod(57, 34, 17.6, 24, 1.5, GOLD);
    for (const [i, j] of [[52, 8], [62, 12], [52, 24], [62, 46], [52, 48], [57, 60]]) tree(s, i, j, 3.2, 1.8, 0x5f8f3e, i + j);
  });
}

/** Rila: striped arcades round a court, the frescoed church with its lead domes, Hrelyu's tower. */
function rila(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#e8d8b8'));
  const lead = hx(str(p.dome, '#6a6a6a'));
  const red = 0xa8443a;
  const black = 0x4a4440;
  const roof = 0x9a5f48;
  return model(A, A, (s) => {
    s.box(0, 0, 0, A, A, 3, paving(0xb9b0a0, 2.4, 2), 0x8a8072);
    // residential wings, four tiers of white arches striped black and red
    const gal = (o: number): Mat => {
      const rows = [4, 16, 28, 40];
      const l = rows.map((z) => win({ o, p: 3.6, w: 1.35, z0: z, zs: z + 6, g: 0x6a5342, f: undefined }));
      return (u, z) => {
        for (const f of l) {
          const v = f(u, z);
          if (v >= 0) return z % 12 < 6 && z > 14 && z % 12 > 5 ? mul(v, 1.3) : v;
        }
        const y = (z - 4) % 12;
        const d = Math.abs(u - o - Math.round((u - o) / 3.6) * 3.6);
        if (y > 4 && y < 9.6 && d > 0.9) return Math.floor(y * 1.1) & 1 ? 0xf3ead8 : Math.floor(z / 12) & 1 ? red : black;
        return y > 10.4 ? (Math.floor(u * 2) & 1 ? red : 0xf3ead8) : 0xf3ead8;
      };
    };
    s.box(2, 2, 3, 11, 64, 49, roof, gal(4), gal(4.5));
    s.box(2, 2, 3, 64, 11, 49, roof, gal(4.5), gal(4));
    s.gable(2, 2, 52, 11, 64, 9, tiles(roof, 3), plain(0xf3ead8, 2), true, 1.1);
    s.gable(2, 2, 52, 64, 11, 9, tiles(roof, 4), plain(0xf3ead8, 2), false, 1.1);
    for (const k of [22, 40, 56]) {
      s.box(6, k, 58, 1.4, 1.4, 9, 0x8a7a68, 0xe0d4bc);
      s.box(k, 6, 58, 1.4, 1.4, 9, 0x8a7a68, 0xe0d4bc);
    }
    // church of the Nativity with its open porch
    const stripes: Mat = (u, z) => (Math.floor(z / 2) % 3 === 0 ? red : Math.floor(z / 2) % 3 === 1 ? 0xf3ead8 : mul(c, 0.95));
    s.box(24, 27, 3, 26, 22, 25, seams(lead, 2), over(stripes, win({ o: 31, p: 5, w: 0.8, z0: 10, zs: 17, g: GLASS, f: c })), over(stripes, win({ o: 27, p: 5, w: 0.8, z0: 10, zs: 17, g: GLASS, f: c })));
    const fresco: Mat = (u, z) => [0x3f6d9a, 0xd8a94a, 0xb5443a, 0x4f8a6a, 0xf0dcb4, 0x2f4f7a][h2(Math.floor(u * 1.6), Math.floor(z / 1.6), 6) % 6];
    const porch = (o: number) => over((u, z) => (Math.floor(u * 1.8 + z * 0.0) & 1 && z > 13 ? black : 0xf3ead8), win({ o, p: 4.6, w: 1.75, z0: 3, zs: 11, g: 0x000001, f: red, fw: 0.35 }));
    const inner = (o: number): Mat => {
      const f = porch(o);
      return (u, z) => {
        const v = f(u, z);
        return v >= 0 && v < 3 ? (z > 7 ? fresco(u, z) : 0x6a4a38) : v;
      };
    };
    s.box(22, 49, 3, 32, 5, 17, seams(lead, 2), inner(51.5), inner(25.5));
    s.box(50, 25, 3, 5, 29, 17, seams(lead, 2), inner(28), inner(52.5));
    const dome = (i: number, j: number, z: number, r: number, dh: number) => {
      s.rev(i, j, z, [[r, 0], [r, dh], [r + 0.5, dh + 0.6], [r + 0.5, dh + 1.4]], (az, y) => ((az * 8) % 1 > 0.35 && (az * 8) % 1 < 0.62 && y > 1.5 && y < dh - 1.6 ? GLASS : Math.floor(y / 1.5) & 1 ? red : 0xf3ead8));
      s.rev(i, j, z + dh + 1.4, domeP(r + 0.4, r * 1.9), ribs(lead, 16));
      cross(s, i, j, z + dh + 1 + r * 1.9, 5);
    };
    dome(29, 38, 28, 3.4, 9);
    dome(39, 38, 28, 4.8, 12);
    dome(47, 31, 28, 2.8, 7);
    dome(47, 45, 28, 2.8, 7);
    dome(52.4, 51.4, 20, 1.9, 3);
    // the medieval tower
    const t = (o: number) => over(ashlar(0x9f9484, 5, 3, 2, 0.14), strips(o, 7.4, 1, 3, 52, 0xb0a594), win({ o, w: 0.7, z0: 40, zs: 45, g: 0x3a3230 }), band(50, 52, 0xb9ad9a), (u, z) => (z > 55 && Math.floor(u) & 1 ? 0x7a7062 : -1));
    s.box(26, 57, 3, 9, 9, 55, 0x8f8676, t(61.5), t(30.5));
    s.ngon(30.5, 61.5, 58, [[5, 0], [0, 9]], 4, 1 / 8, tiles(roof, 5));
    fountain(s, 60, 60, 3, 2.4);
    for (const [i, j] of [[46, 62], [62, 20], [18, 58]]) cypress(s, i, j, 3, 1.8, 26, i);
  });
}

function bellasArtes(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f5f3ee'));
  const o1 = hx(str(p.dome, '#e67e22'));
  return model(A, A, (s) => {
    ground(s, 0xd8d0c0);
    for (const j of [3, 47]) {
      s.flat(54, j, 13, 18, 3.2, lawn());
      for (let k = 0; k < 5; k++) tree(s, 60.5, j + 2 + k * 3.6, 3.2, 1.1, k & 1 ? 0xd9534f : 0x5f8f3e, k);
    }
    const cj = 34;
    const w = (o: number, z1: number) => over(classic(c, 3, z1, o, 5, 2, 3, 'r'), band(20, 21, mul(c, 0.88)));
    s.box(5, 5, 3, 42, 58, 34, mul(c, 0.95), w(9, 37), w(8, 37));
    s.box(3, 9, 3, 46, 14, 40, mul(c, 0.95), w(11.5, 43), w(6, 43));
    s.box(3, 45, 3, 46, 14, 40, mul(c, 0.95), w(47.5, 43), w(6, 43));
    s.wx(49, 9, 23, 43, 45.6, balus(c, 43));
    s.wx(49, 45, 59, 43, 45.6, balus(c, 43));
    s.wy(59, 3, 49, 43, 45.6, balus(c, 43));
    // semicircular entrance arch with its sculpted tympanum
    slab(s, 'x', 51.4, cj - 10, cj + 10, 3, 44, 6, over(plain(c, 4), win({ o: cj, w: 7.4, z0: 3, zs: 22, g: mul(c, 0.86), f: mul(c, 1.03), fw: 0.9 }), (u, z) => (z > 23 && (u - cj) ** 2 / 50 + ((z - 22) / 17) ** 2 < 0.8 ? (h2(Math.floor(u * 1.6), Math.floor(z / 1.4), 8) % 3 ? mul(c, 0.94) : mul(c, 0.74)) : -1), win({ o: cj, p: 5, a: cj - 7.4, b: cj + 7.4, w: 1.5, z0: 3, zs: 13, g: 0x5a4a3a, f: 0xb08a3a, fw: 0.25, bars: true }), strips(cj + 2.5, 5, 0.6, 3, 20, c), band(20.4, 22.4, mul(c, 1.03)), band(41, 44, mul(c, 1.03))), mul(c, 0.97));
    for (const j of [cj - 11, cj + 11]) {
      s.box(48, j - 1.4, 3, 4, 2.8, 24, c, plain(c, 3));
      s.rod(50.4, j, 27, 34, 2, mul(c, 0.96));
    }
    for (let k = 0; k < 4; k++) s.box(51, cj - 10, 3, 1 + (3 - k) * 0.9, 20, 0.8 + k * 0.7, mul(c, 1), mul(c, 0.88));
    // stage house, then the tiled domes in bands of yellow, orange and red
    s.box(8, cj - 12, 37, 16, 24, 14, mul(c, 0.96), plain(c, 6));
    const tile = (n: number, h: number): Mat => (az, z) => {
      const a = (az * n) % 1;
      const t = z / h;
      if (a < 0.12) return mul(c, 0.94);
      const b = Math.floor(t * 9);
      return (Math.floor(az * n * 5) + Math.floor(z * 1.2)) % 5 === 0 ? 0xf6d27a : b % 4 === 0 ? 0xf0b23a : b % 4 === 2 ? mul(o1, 0.82) : o1;
    };
    const dome = (i: number, j: number, z: number, r: number, h: number, n: number) => {
      s.ngon(i, j, z, [[r + 1, 0], [r + 1, 7]], 8, 1 / 16, over(plain(c, 3), win({ o: 0, w: r * 0.24, z0: 1.4, zs: 3.6, g: GLASS, f: mul(c, 0.9) }), band(5.8, 7, mul(c, 1.03))), mul(c, 0.96));
      s.rev(i, j, z + 7, domeP(r, h), tile(n, h));
    };
    dome(34, cj, 37, 10.4, 24, 12);
    dome(41, cj - 12.6, 43, 3.8, 9, 8);
    dome(41, cj + 12.6, 43, 3.8, 9, 8);
    s.rev(34, cj, 67.4, [[1.6, 0], [1.6, 4], [0.9, 4.6], [0.9, 6]], mul(c, 0.96), undefined, c);
    s.rod(34, cj, 73, 80, 1.5, 0x6a5a3a); // the eagle of Mexico
    s.bar([33, cj + 1.6, 79], [35, cj - 1.6, 79], 1, 0x8a6f3a);
  });
}

/** Domed landmarks by key. */
export function domeChurch(p: Params): LandmarkSprite | null {
  const f: Record<string, (q: Params) => LandmarkSprite> = {
    stPeters, florence, stPauls, sacreCoeur, sanMarco, pantheon, capitol, reichstag, stIsaac, yamoussoukro, victoriaMemorial, aparecida, cusco, rila, bellasArtes,
    hungarianParliament: hungarian, helsinkiCathedral: helsinki, nevskySofia: nevsky,
  };
  return f[String(p.k)]?.(p) ?? null;
}
