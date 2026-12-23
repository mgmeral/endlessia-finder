/** Gothic churches and town halls, Sagrada Família, Hallgrímskirkja and the Borgund stave church. West fronts face +X. */
import { S as str, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  Scene, arcade, ashlar, band, column, coneP, cross, domeP, finial, hx, lawn, model, mul, over, paving, pinnacle, rose, seams, slab, spire, strips, tiles, tree, win, 
  type Mat, type Pt,
} from './sacred-kit';

const GLASS = 0x3b4a5e;
const GOLD = 0xe3b23a;
const base = (s: Scene, c: number, z = 2) => s.box(0, 0, 0, 70, 44, z, paving(c, 4, 2), ashlar(mul(c, 0.84), 2, 2, 4));

interface Nave {
  c: number;
  z0: number;
  i0: number; // east end of the straight nave
  i1: number;
  cj: number;
  w: number; // half width of the nave
  ow: number; // half width with aisles
  za: number; // top of the aisle walls
  zn: number; // top of the nave walls
  rh: number;
  roof: Mat;
  aisle: number; // roof colour of aisles
  bay: number;
  fly?: boolean;
  pin?: number; // height of buttress pinnacles
  tr?: [number, number, number]; // transept: start, width, half length
  apse?: boolean;
}
/** Nave, aisles, apse and transept with buttresses and flying arches. */
function nave(s: Scene, o: Nave) {
  const { c, z0, i0, i1, cj, w, ow, za, zn, bay } = o;
  const wall = ashlar(c, 3, 2.6, 2.2);
  const o0 = i0 + bay / 2;
  const low = over(wall, win({ o: o0, p: bay, w: bay * 0.27, z0: z0 + (za - z0) * 0.24, zs: z0 + (za - z0) * 0.62, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.3, bars: true }), band(z0, z0 + 3, mul(c, 0.84)), band(za - 1.6, za, mul(c, 1.08)));
  s.box(i0, cj - ow, z0, i1 - i0, 2 * ow, za - z0, seams(o.aisle, 2), low);
  const zr = za + (ow - w) * 1.1;
  s.poly([[i0, cj + ow + 0.2, za], [i1, cj + ow + 0.2, za], [i1, cj + w, zr], [i0, cj + w, zr]], (i, _, z) => tiles(o.aisle, 4)(i, zr - z));
  const hi = over(wall, win({ o: o0, p: bay, w: bay * 0.3, z0: zr + (zn - zr) * 0.14, zs: zr + (zn - zr) * 0.62, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.3, bars: true }), band(zn - 1.6, zn, mul(c, 1.1)));
  s.box(i0, cj - w, za, i1 - i0, 2 * w, zn - za, o.aisle, hi);
  s.gable(i0, cj - w, zn, i1 - i0, 2 * w, o.rh, o.roof, wall, false, 0.2);
  for (let i = i0; i < i1; i += 1.4) s.rod(i, cj, zn + o.rh, zn + o.rh + 1.4, 0.5, mul(c, 0.8)); // ridge crest
  if (o.apse) {
    s.ngon(i0, cj, z0, [[ow, 0], [ow, (za - z0) * 0.8]], 10, 0, over(wall, win({ o: 0, w: 1, z0: 4, zs: (za - z0) * 0.5, k: 'p', g: GLASS, f: mul(c, 1.08) })));
    s.ngon(i0, cj, z0 + (za - z0) * 0.8, [[ow, 0], [w, 5]], 10, 0, tiles(o.aisle, 5));
    s.ngon(i0, cj, za, [[w, -6], [w, zn - za]], 10, 0, over(wall, win({ o: 0, w: 0.8, z0: 4, zs: (zn - za) * 0.6, k: 'p', g: GLASS, f: mul(c, 1.08) })));
    s.ngon(i0, cj, zn, [[w + 0.2, 0], [0, o.rh]], 10, 0, (u, z) => o.roof(u, z));
  }
  const pin = o.pin ?? 9;
  const skip = (i: number) => !!o.tr && i > o.tr[0] - 0.8 && i < o.tr[0] + o.tr[1] + 0.8;
  for (let i = i0; i <= i1 + 0.01; i += bay) {
    if (skip(i)) continue;
    const jo = cj + ow;
    const zb = o.fly ? za + 9 : za;
    s.box(i - 0.55, jo - 0.4, z0, 1.1, 2.2, zb - z0, mul(c, 1.05), wall, over(wall, band(za - 3, za - 2, mul(c, 1.1))));
    pinnacle(s, i, jo + 0.7, zb, pin, 0.85, mul(c, 1.03));
    pinnacle(s, i, cj + w, zn, pin * 0.6, 0.5, mul(c, 1.03));
    if (o.fly)
      for (const [d, k] of [[0, 1], [-6, 0.6]] as const) {
        // half arch leaning on the clerestory: side face, then its sloping back
        const n = 6;
        const at = (t: number, off: number): Pt => [i + 0.35, jo - 0.2 - t * (ow - w - 0.2), zb - 2 + d + (zn - 5 - zb + 2 + d * 0.2) * t ** 0.8 + off];
        for (let q = 0; q < n; q++) {
          const [a, b] = [at(q / n, 0), at((q + 1) / n, 0)];
          const [a2, b2] = [at(q / n, -2.4 * k), at((q + 1) / n, -2.4 * k)];
          s.poly([a, b, b2, a2], mul(c, 1.02), a2[2]);
          s.poly([a, b, [i - 0.35, b[1], b[2]], [i - 0.35, a[1], a[2]]], mul(c, 1.06), a2[2]);
        }
      }
  }
  if (o.tr) {
    const [ti, ta, tl] = o.tr;
    const cu = ti + ta / 2;
    const h = zn - z0;
    s.box(ti, cj - tl, z0, ta, 2 * tl, h, o.aisle, over(wall, win({ o: cj + tl - 2.2, w: 0.9, z0: z0 + h * 0.5, zs: z0 + h * 0.76, k: 'p', g: GLASS, f: mul(c, 1.08) })), over(wall,
      win({ o: cu, w: 1.5, z0, zs: z0 + h * 0.2, k: 'p', g: 0x4a3626, f: mul(c, 1.12), fw: 0.6 }), win({ o: cu, p: ta * 0.17, a: ti + 1, b: ti + ta - 1, w: ta * 0.06, z0: z0 + h * 0.36, zs: z0 + h * 0.5, k: 'p', g: GLASS, f: mul(c, 1.08), fw: 0.15 }),
      rose(cu, z0 + h * 0.76, ta * 0.33, mul(c, 1.1)), band(zn - 1.4, zn, mul(c, 1.1))));
    s.gable(ti, cj - tl, zn, ta, 2 * tl, o.rh, o.roof, over(wall, rose(cu, zn + o.rh * 0.35, ta * 0.1, mul(c, 1.1))), true, 0.2);
    for (const i of [ti, ti + ta]) {
      s.box(i - 0.8, cj + tl - 0.8, z0, 1.6, 1.8, h + 3, mul(c, 1.05), wall);
      pinnacle(s, i, cj + tl + 0.1, zn + 3, pin * 1.3, 1, mul(c, 1.03));
    }
    cross(s, cu, cj + tl, zn + o.rh, 4, mul(c, 1.05));
  }
}

/** Square west tower in stages with corner buttresses and tall paired belfry lights. */
function tower(s: Scene, i: number, j: number, w: number, z0: number, h: number, c: number, bel: [number, number], strings: number[], seed = 1) {
  const f = (o: number) => over(
    ashlar(c, seed, 2.6, 2.2),
    win({ o, p: w * 0.36, a: o - w * 0.37, b: o + w * 0.37, w: w * 0.115, z0: z0 + bel[0], zs: z0 + bel[1], k: 'p', g: 0x34302c, f: mul(c, 1.1), fw: 0.25 }),
    strips(o + w / 2 - w * 0.07, w - w * 0.14, w * 0.075, z0, z0 + h, mul(c, 1.04)),
    ...strings.map((z) => band(z0 + z, z0 + z + 1.8, mul(c, 1.09))),
  );
  s.box(i - w / 2, j - w / 2, z0, w, w, h, mul(c, 0.92), f(j), f(i));
}
const portals = (c: number, cj: number, p: number, w: number, z0: number, zs: number): Mat => {
  // recessed doors with rings of carved arches under a gable
  return (u, z) => {
    const k = Math.max(-1, Math.min(1, Math.round((u - cj) / p)));
    const d = Math.abs(u - cj - k * p);
    if (z < z0 || d > w) return -1;
    const top = (r: number) => (z < zs ? r : r * (1 - Math.min(1, (z - zs) / (r * 4.2)) ** 1.6));
    if (z > zs + w * 4.2) return -1;
    if (d < top(w * 0.42)) return z > zs - 1 ? (h2(Math.floor(u * 2), Math.floor(z), 3) & 1 ? mul(c, 0.8) : mul(c, 0.96)) : d < 0.15 ? mul(c, 0.8) : 0x5a3424;
    if (d < top(w)) return Math.floor(d * 3) & 1 ? mul(c, 0.62) : mul(c, 0.84);
    return -1;
  };
};

function notreDame(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#cfc6b4'));
  const lead = 0x6f7b84;
  return model(70, 44, (s) => {
    base(s, 0xc4baa6);
    const cj = 21;
    s.flat(12, 37.5, 40, 6, 2.2, lawn());
    nave(s, { c, z0: 2, i0: 14, i1: 58, cj, w: 5.6, ow: 11, za: 26, zn: 50, rh: 15, roof: seams(lead, 1.6), aisle: lead, bay: 4.4, fly: true, pin: 10, tr: [31, 8.4, 12.6], apse: true });
    // the flèche with its copper saints
    s.ngon(35.2, cj, 60, [[2, 0], [2, 9]], 8, 1 / 16, over(mul(lead, 0.95), win({ o: 0, w: 0.45, z0: 1, zs: 6, k: 'p', g: 0x2f353a })));
    spire(s, 35.2, cj, 69, 1.9, 42, lead);
    cross(s, 35.2, cj, 110, 7);
    for (let k = 0; k < 4; k++) for (const [a, b] of [[1, 0], [0, 1]]) s.rod(35.2 + a * (2.4 + k), cj + b * (2.4 + k), 66 - k * 2.6, 70 - k * 2.6, 1, 0x7fa593);
    // west front: portals, gallery of kings, the rose, an open gallery and two flat towers
    const front = over(
      ashlar(c, 7, 2.6, 2.2),
      portals(c, cj, 8, 3, 2, 12),
      (u, z) => (z > 23.4 && z < 28 ? (Math.floor(u * 1.7) & 1 ? mul(c, 0.66) : mul(c, 1.08)) : -1),
      win({ o: cj, p: 15.8, a: cj - 11, b: cj + 11, w: 2.4, z0: 32, zs: 40, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.4, bars: true }),
      rose(cj, 39.6, 3.5, mul(c, 1.08)),
      (u, z) => (z > 50 && z < 57.5 ? (Math.abs(((u - cj + 40) % 1.5) - 0.75) < 0.36 ? 0x5a5348 : mul(c, 1.04)) : -1),
      strips(cj + 4, 8, 0.6, 2, 50, mul(c, 1.05)), strips(cj + 11.4, 22.8, 0.8, 2, 58, mul(c, 1.05)), band(22, 23.4, mul(c, 1.1)), band(28, 29.4, mul(c, 1.1)), band(48.4, 50, mul(c, 1.1)), band(57.5, 59, mul(c, 1.1)),
    );
    s.box(56.4, cj - 12, 2, 9.6, 24, 57, mul(lead, 1), front, over(ashlar(c, 5, 2.6, 2.2), win({ o: 61.2, w: 1.8, z0: 32, zs: 42, k: 'p', g: GLASS, f: mul(c, 1.1), bars: true }), strips(61.2 + 4.4, 8.8, 0.6, 2, 58, mul(c, 1.05)), band(22, 23.4, mul(c, 1.1)), band(48.4, 50, mul(c, 1.1)), band(57.5, 59, mul(c, 1.1))));
    for (const j of [cj - 7.4, cj + 7.4]) {
      tower(s, 61.2, j, 8.8, 59, 27, c, [2, 17], [24.8], j | 0);
      for (const [a, b] of [[-4.2, 4.2], [4.2, -4.2], [4.2, 4.2]]) s.ngon(61.2 + a, j + b, 59, [[0.8, 0], [0.8, 28]], 8, 1 / 16, mul(c, 1.03));
      s.wx(65.65, j - 4.4, j + 4.4, 86, 88.4, (u) => (Math.floor(u * 2) & 1 ? mul(c, 0.72) : mul(c, 1.05)));
      s.wy(j + 4.45, 56.8, 65.6, 86, 88.4, (u) => (Math.floor(u * 2) & 1 ? mul(c, 0.72) : mul(c, 1.05)));
    }
    for (const [i, j, r] of [[16, 40.5, 2.4], [26, 41, 2.6], [44, 41, 2.4], [52, 40.6, 2.2]]) tree(s, i, j, 2.2, r, 0x5f8f3e, i);
  });
}

function cologne(p: Params): LandmarkSprite {
  const c = mul(hx(str(p.c, '#6d6a64')), 1.1);
  const lead = 0x6d7b84;
  return model(70, 44, (s) => {
    base(s, 0xb9b3a8);
    const cj = 22;
    nave(s, { c, z0: 2, i0: 13, i1: 54, cj, w: 5.4, ow: 11.4, za: 30, zn: 62, rh: 17, roof: seams(lead, 1.6), aisle: lead, bay: 4.1, fly: true, pin: 14, tr: [28, 8.2, 14], apse: true });
    s.ngon(32.1, cj, 74, [[1.7, 0], [1.7, 10]], 8, 1 / 16, over(lead, win({ o: 0, w: 0.4, z0: 1, zs: 6, k: 'p', g: 0x2f353a })));
    spire(s, 32.1, cj, 84, 1.7, 34, lead);
    cross(s, 32.1, cj, 117, 5);
    const front = over(ashlar(c, 7, 2.6, 2.2), portals(c, cj, 9.4, 2.7, 2, 14), win({ o: cj, w: 2.8, z0: 34, zs: 52, k: 'p', g: GLASS, f: mul(c, 1.12), fw: 0.5, bars: true }), band(30, 31.6, mul(c, 1.12)), band(66, 68, mul(c, 1.12)));
    s.box(54, cj - 11, 2, 10, 22, 66, lead, front, ashlar(c, 5));
    s.gable(62, cj - 4, 68, 2, 8, 17, lead, over(ashlar(c, 5), rose(cj, 73, 1.1, mul(c, 1.12))), false, 0.1);
    // twin towers: four stages, open octagon, pierced spires
    for (const j of [cj - 9, cj + 9]) {
      const i = 60;
      const w = 10.4;
      const f = (o: number) => over(
        ashlar(c, 9, 2.6, 2.2),
        ...[[5, 20], [35, 52], [70, 88]].map(([a, b]) => win({ o, p: w * 0.36, a: o - w * 0.36, b: o + w * 0.36, w: w * 0.12, z0: a, zs: b, k: 'p', g: a > 60 ? 0x2f2c2a : GLASS, f: mul(c, 1.14), fw: 0.28, bars: true })),
        strips(o, 2.6, 0.22, 24, 32, mul(c, 1.14)), strips(o, w * 0.36, 0.3, 58, 68, mul(c, 1.12)), strips(o + w * 0.44, w * 0.88, w * 0.07, 2, 102, mul(c, 1.06)),
        ...[31, 66, 100].map((z) => band(z, z + 1.8, mul(c, 1.14))),
      );
      s.box(i - w / 2, j - w / 2, 2, w, w, 100, mul(c, 0.9), f(j), f(i));
      for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        const x = i + a * w * 0.47;
        const y = j + b * w * 0.47;
        for (const z of [32, 67]) pinnacle(s, x + a * 0.4, y + b * 0.4, z, 12, 0.7, mul(c, 1.06));
        pinnacle(s, x, y, 102, 28, 1.3, mul(c, 1.05));
      }
      s.ngon(i, j, 102, [[4.3, 0], [4.3, 25]], 8, 1 / 16, over(ashlar(c, 4, 2.6, 2.2), win({ o: 0, w: 0.95, z0: 3, zs: 16, k: 'p', g: 0x2f2c2a, f: mul(c, 1.14), fw: 0.25, bars: true }), band(23, 25, mul(c, 1.14))));
      for (let k = 0; k < 8; k++) {
        const a = ((k + 0.5) / 8) * Math.PI * 2;
        pinnacle(s, i + Math.cos(a) * 4.2, j + Math.sin(a) * 4.2, 127, 9, 0.55, mul(c, 1.06));
      }
      spire(s, i, j, 127, 4.1, 74, c, 6);
      cross(s, i, j, 199, 7, mul(c, 1.1));
    }
    for (const j of [4, 40]) tree(s, 8, j, 2, 2.4, 0x5f8f3e, j);
  });
}

function milan(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#f0ebe0'));
  const pink = 0xe0c4b8;
  return model(70, 44, (s) => {
    s.box(0, 0, 0, 70, 44, 2, (i, j) => (Math.abs((i % 8) - 4) < 0.3 || Math.abs((j % 8) - 4) < 0.3 ? 0xd8d2c4 : 0xb3aa9c), 0x968d80);
    const cj = 21;
    const marble: Mat = (u, z) => {
      const n = h2(Math.floor(u / 1.6 + (Math.floor(z / 3) & 1) * 0.5), Math.floor(z / 3), 5) % 9;
      return n < 2 ? mul(pink, 1.05) : n === 2 ? mul(c, 0.94) : c;
    };
    const roof = seams(0xe2dccf, 2);
    // five naves stepping up under white marble roof terraces
    const steps = [[17, 34], [11.6, 45], [6, 56]] as const;
    let zl = 2;
    for (const [w, zt] of steps) {
      s.box(10, cj - w, zl, 52, 2 * w, zt - zl, roof, marble, over(marble, win({ o: 12.4, p: 4.8, w: zl < 5 ? 1.25 : 0.8, z0: zl + 3, zs: zt - 10 + (zl < 5 ? 0 : 3), k: 'p', g: GLASS, f: mul(c, 1.04), fw: 0.35, bars: true }), strips(14.8, 4.8, 0.5, zl, zt, mul(c, 1.03)), band(zt - 1.5, zt, mul(c, 1.03)), band(2, 5, mul(c, 0.86))));
      s.wy(cj + w + 0.02, 10, 62, zt, zt + 3, (u, z) => (Math.abs(((u % 1.2) - 0.6)) < 0.28 + (z - zt) * 0.06 ? -1 : mul(c, 1.02)));
      zl = zt;
    }
    // transept with its own polygonal chapel
    s.box(26, cj - 20.5, 2, 12, 41, 43, roof, marble, over(marble, win({ o: 32, p: 4, a: 26.4, b: 37.6, w: 1.2, z0: 7, zs: 30, k: 'p', g: GLASS, f: mul(c, 1.04), bars: true }), strips(30, 4, 0.5, 2, 45, mul(c, 1.03))));
    s.ngon(16, cj, 2, [[15, 0], [15, 32]], 8, 1 / 16, over(marble, win({ o: 0, w: 2.6, z0: 6, zs: 20, k: 'p', g: 0x54708c, f: mul(c, 1.04), bars: true })), mul(c, 0.95));
    s.ngon(13, cj, 34, [[8, 0], [8, 18]], 8, 1 / 16, marble, mul(c, 0.95));
    // the forest of spires, one on every buttress and pier
    const pin = (i: number, j: number, z: number, h: number) => {
      pinnacle(s, i, j, z, h, 0.72, mul(c, 1.02));
      s.rod(i, j, z + h - 1, z + h + 2.4, 1, mul(c, 1.03));
    };
    for (let i = 10; i <= 60; i += 4.8) {
      for (const [w, zt] of steps) for (const sg of [-1, 1]) if (!(w > 15 && i > 25 && i < 39)) pin(i + 0.6, cj + sg * w, zt, 17 + (h2(i | 0, w | 0) % 4));
      for (const sg of [1]) for (const [a, b] of [[0, 1], [1, 2]] as const) {
        // flying arches between the terraces
        const [w0, z0] = steps[a];
        const [w1, z1] = steps[b];
        s.poly([[i + 0.8, cj + sg * w0, z0 + 5], [i + 0.8, cj + sg * w1, z1 + 1], [i + 0.8, cj + sg * w1, z1 - 2], [i + 0.8, cj + sg * w0, z0 + 1.5]], c, z0 + 2);
      }
    }
    for (const i of [26, 30, 34, 38]) pin(i, cj + 20.5, 45, 17);
    for (let k = 0; k < 8; k++) pin(16 + Math.cos((k + 0.5) * 0.785) * 15, cj + Math.sin((k + 0.5) * 0.785) * 15, 34, 16);
    // the façade: a stepped gable cut by six buttresses, five doors
    const top = (u: number) => 74 - Math.abs(u - cj) * 1.85;
    s.wx(64, cj - 18.4, cj + 18.4, 2, 76, over((u, z) => (z > top(u) ? -1 : marble(u, z)),
      win({ o: cj, p: 7.2, w: 1.7, z0: 2, zs: 13, k: 'q', g: 0x5a4030, f: mul(c, 0.9), fw: 0.5 }), win({ o: cj, p: 7.2, a: cj - 18, b: cj + 18, w: 1.3, z0: 22, zs: 27, k: 'q', g: GLASS, f: mul(c, 0.9), fw: 0.45 }), win({ o: cj, w: 2.2, z0: 32, zs: 50, k: 'p', g: GLASS, f: mul(c, 0.94), fw: 0.45, bars: true }),
      win({ o: cj, p: 14.4, a: cj - 9.6, b: cj + 9.6, w: 1.3, z0: 35, zs: 43, k: 'p', g: GLASS, f: mul(c, 0.94), bars: true }), (u, z) => (z > top(u) - 3 && z <= top(u) ? (Math.floor(u * 2) & 1 ? mul(c, 0.8) : mul(c, 1.04)) : -1)));
    s.box(61, cj - 18.4, 2, 2.9, 36.8, 36, roof, marble, over(marble, strips(62.4, 9, 0.5, 2, 38, c)));
    for (let k = -2; k <= 3; k++) {
      const u = cj + (k - 0.5) * 7.2;
      const h = top(u) + 3;
      s.box(63.4, u - 1, 2, 1.9, 2, h, c, over(marble, (v, z) => (z % 11 < 1.2 ? mul(c, 0.84) : -1)));
      pin(64.4, u, h + 2, 19);
    }
    pin(64, cj, 75, 16);
    // octagonal lantern, great spire and the gilded Madonnina
    s.ngon(32, cj, 56, [[5, 0], [5, 17]], 8, 1 / 16, over(marble, win({ o: 0, w: 0.9, z0: 3, zs: 11, k: 'p', g: GLASS, f: mul(c, 0.94) })), mul(c, 0.95));
    for (let k = 0; k < 8; k++) {
      const a = ((k + 0.5) / 8) * Math.PI * 2;
      pin(32 + Math.cos(a) * 5, cj + Math.sin(a) * 5, 71, 18);
      s.bar([32 + Math.cos(a) * 5, cj + Math.sin(a) * 5, 76], [32 + Math.cos(a) * 1.6, cj + Math.sin(a) * 1.6, 90], 1, c);
    }
    s.ngon(32, cj, 73, [[2, 0], [1.8, 20]], 8, 1 / 16, over(c, win({ o: 0, w: 0.4, z0: 3, zs: 15, k: 'p', g: mul(c, 0.5) })));
    spire(s, 32, cj, 93, 1.8, 36, c);
    s.rod(32, cj, 128, 135, 1.5, GOLD);
    s.rod(32, cj, 134.4, 136.6, 1, mul(GOLD, 1.3));
    s.rod(32.5, cj, 131, 140, 0.5, GOLD);
  });
}

function westminster(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#c9b99a'));
  const lead = 0x8d979d;
  return model(70, 44, (s) => {
    s.box(0, 0, 0, 70, 44, 2, lawn(0x74a84e, 3), 0x8a8474);
    s.flat(54, 0, 16, 44, 2.2, paving(0xc9c0ae, 3, 3));
    const cj = 17;
    nave(s, { c, z0: 2, i0: 14, i1: 57, cj, w: 5, ow: 10, za: 28, zn: 56, rh: 9, roof: seams(lead, 1.6), aisle: lead, bay: 4.3, fly: true, pin: 11, tr: [27, 8.6, 15], apse: true });
    // Henry VII's lady chapel at the east end, turreted like a crown
    s.box(1, cj - 5, 2, 12, 10, 32, lead, over(ashlar(c, 5), win({ o: cj, p: 3, w: 1, z0: 8, zs: 24, k: 'p', g: GLASS, f: mul(c, 1.1), bars: true })), over(ashlar(c, 5), win({ o: 2.5, p: 3, w: 1, z0: 8, zs: 24, k: 'p', g: GLASS, f: mul(c, 1.1), bars: true })));
    for (let k = 0; k < 5; k++) {
      s.ngon(1 + k * 3, cj + 5.6, 2, [[0.9, 0], [0.9, 38]], 8, 1 / 16, ashlar(c, 3));
      s.rev(1 + k * 3, cj + 5.6, 40, domeP(1, 4, 1), mul(c, 1.05));
    }
    // cloister garth on the south side
    const cl = over(ashlar(c, 6), arcade({ o: 38, p: 2.6, w: 0.95, z0: 3, zs: 8, k: 'p', c: mul(c, 1.06), f: mul(c, 1.08), fw: 0.2 }), band(12.6, 14, mul(c, 1.1)));
    s.box(37, 27, 2, 18, 3, 12, lead, cl);
    s.box(37, 27, 2, 3, 15, 12, lead, cl);
    s.box(37, 39, 2, 18, 3, 12, lead, cl);
    s.box(52, 27, 2, 3, 15, 12, lead, cl);
    s.ngon(18, 36, 2, [[6, 0], [6, 24]], 8, 1 / 16, over(ashlar(c, 4), win({ o: 0, w: 1.4, z0: 6, zs: 14, k: 'p', g: GLASS, f: mul(c, 1.1), bars: true }), band(22, 24, mul(c, 1.1))));
    s.ngon(18, 36, 26, [[6.2, 0], [0, 15]], 8, 1 / 16, seams(lead, 1.4));
    // west front with Hawksmoor's towers
    const front = over(ashlar(c, 7, 2.6, 2.2), portals(c, cj, 9, 2, 2, 11), win({ o: cj, w: 2.9, z0: 24, zs: 44, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.5, bars: true }), band(20, 21.4, mul(c, 1.1)), band(56, 58, mul(c, 1.1)));
    s.box(55, cj - 10, 2, 8, 20, 56, lead, front, ashlar(c, 5));
    s.gable(61, cj - 4, 58, 2, 8, 7, lead, ashlar(c, 5), false, 0.1);
    for (const j of [cj - 7.6, cj + 7.6]) {
      tower(s, 59.4, j, 7.6, 2, 84, c, [60, 74], [20, 38, 55, 82], j | 0);
      s.wx(63.25, j - 1.7, j + 1.7, 47, 55, (u, z) => ((u - j) ** 2 / 2.2 + (z - 51) ** 2 / 13 < 1 ? ((u - j) ** 2 / 1.4 + (z - 51) ** 2 / 8.4 < 1 ? 0xf0ead8 : mul(c, 0.72)) : -1));
      for (const [a, b] of [[-3.5, -3.5], [-3.5, 3.5], [3.5, -3.5], [3.5, 3.5]]) pinnacle(s, 59.4 + a, j + b, 86, 19, 1, mul(c, 1.05));
      for (const [a, b] of [[0, 3.6], [3.6, 0]]) pinnacle(s, 59.4 + a, j + b, 86, 9, 0.6, mul(c, 1.05));
    }
    for (const [i, j, r] of [[30, 38, 3], [66, 38, 2.6], [6, 38, 3], [8, 29, 2.2]]) tree(s, i, j, 2, r, 0x5f8f3e, i + j);
  });
}

/** St. Stephen's: the steep zigzag roof, the lone south tower, two Romanesque front towers. */
function stephansdom(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#bcae96'));
  return model(70, 44, (s) => {
    base(s, 0xbfb7aa);
    const cj = 16;
    const zig = (n: number, eagle: boolean): Mat => (u, z) => {
      const row = Math.floor(z / 1.2);
      const t = Math.abs((((u / n) % 1) + 1) % 1 - 0.5) * 2;
      const v = Math.floor((z / 5 + t * 1.6) * 1.0) % 4;
      const col = eagle ? [0x5f7d54, 0xe0d9c2, 0x5f7d54, 0x3f4a44][v] : [0x4f6d4a, 0xd9b64a, 0xefe9d6, 0x39443e][v];
      return z % 1.2 < 0.35 ? mul(col, 0.86) : h2(Math.floor(u * 2), row) % 6 ? col : mul(col, 0.9);
    };
    const wall = ashlar(c, 3, 2.6, 2.2);
    const lan = (o: number) => over(wall, win({ o, p: 5, w: 1.4, z0: 10, zs: 28, k: 'p', g: GLASS, f: mul(c, 1.1), fw: 0.35, bars: true }), strips(o + 2.5, 5, 0.6, 2, 38, mul(c, 1.05)), band(36, 38, mul(c, 1.1)), band(2, 6, mul(c, 0.84)));
    // choir, then the taller nave with its row of gables
    s.box(4, cj - 9, 2, 22, 18, 36, 0x5a5f58, lan(cj), lan(7));
    s.gable(4, cj - 9, 38, 22, 18, 26, zig(5.5, true), wall, false, 0.3);
    s.box(26, cj - 11, 2, 34, 22, 36, 0x5a5f58, lan(cj), lan(29));
    s.gable(26, cj - 11, 38, 34, 22, 40, zig(5.6, false), over(wall, win({ o: cj, w: 1.4, z0: 46, zs: 54, k: 'p', g: GLASS, f: mul(c, 1.1) })), false, 0.3);
    for (let k = 0; k < 6; k++) {
      const u = 29 + k * 5.6;
      if (k) s.poly([[u - 2.5, cj + 11.4, 36], [u + 2.5, cj + 11.4, 36], [u, cj + 11.4, 51]], (i, _, z) => (z > 50 - Math.abs(i - u) * 6.2 ? mul(c, 1.12) : Math.floor(i * 2.4) & 1 ? mul(c, 0.8) : c));
      pinnacle(s, u - 2.8, cj + 11.6, 38, 12, 0.7, mul(c, 1.04));
    }
    // west front with the Giants' Door and the Heathen Towers
    slab(s, 'x', 61.4, cj - 11, cj + 11, 2, 42, 2.4, over(wall, win({ o: cj, w: 2, z0: 2, zs: 12, g: 0x4a3626, f: mul(c, 1.12), fw: 1 }), win({ o: cj, w: 2.6, z0: 22, zs: 32, k: 'p', g: GLASS, f: mul(c, 1.12), fw: 0.5, bars: true }), rose(cj - 8.4, 30, 1.1, mul(c, 1.1)), rose(cj + 8.4, 30, 1.1, mul(c, 1.1)), band(18, 19.4, mul(c, 1.1)), band(40, 42, mul(c, 1.1))), c);
    for (const j of [cj - 5.6, cj + 5.6]) {
      s.box(56.4, j - 2.2, 38, 4.4, 4.4, 14, c, over(wall, win({ o: j, w: 0.7, z0: 42, zs: 47, g: GLASS, f: mul(c, 1.1) })));
      s.ngon(58.6, j, 52, [[2.3, 0], [2.3, 28], [2.6, 29]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.4, z0: 4, zs: 9, g: 0x34302c, f: mul(c, 1.1) }), win({ o: 0, w: 0.4, z0: 17, zs: 23, g: 0x34302c, f: mul(c, 1.1) }), band(13, 14, mul(c, 1.1))));
      spire(s, 58.6, j, 81, 2.4, 22, mul(c, 0.94));
      cross(s, 58.6, j, 102, 4);
    }
    // the unfinished north tower peeps over the roof with its little cap
    const nt = (o: number) => over(wall, ...[[44, 56], [66, 76]].map(([a, b]) => win({ o, p: 2.8, a: o - 3, b: o + 3, w: 0.85, z0: a, zs: b, k: 'p', g: 0x3a4048, f: mul(c, 1.12), fw: 0.28, bars: true })), strips(o + 3.1, 6.2, 0.5, 2, 84, mul(c, 1.06)), ...[38, 61, 82].map((z) => band(z, z + 1.8, mul(c, 1.12))));
    s.box(28, cj - 15.8, 2, 7, 7, 82, c, nt(cj - 12.3), nt(31.5));
    for (const [a, b] of [[-3.4, 3.4], [3.4, -3.4], [3.4, 3.4]]) pinnacle(s, 31.5 + a, cj - 12.3 + b, 84, 9, 0.7, mul(c, 1.05));
    s.ngon(31.5, cj - 12.3, 84, [[2.6, 0], [2.6, 6]], 8, 1 / 16, c);
    s.rev(31.5, cj - 12.3, 90, domeP(2.8, 7, 0.8), 0x6fa58f);
    // Steffl: gable upon gable melting into a needle, 136 m
    const [ti, tj] = [32, cj + 17];
    const st = (o: number, w: number, a: number, b: number) => over(wall, win({ o, p: w * 0.4, a: o - w * 0.42, b: o + w * 0.42, w: w * 0.13, z0: a, zs: b, k: 'p', g: 0x3a4048, f: mul(c, 1.12), fw: 0.28, bars: true }), strips(o + w * 0.44, w * 0.88, w * 0.07, 2, 200, mul(c, 1.06)));
    let z = 2;
    for (const [w, h] of [[11, 34], [9.8, 28], [8.4, 26]]) {
      s.box(ti - w / 2, tj - w / 2, z, w, w, h, mul(c, 0.92), over(st(tj, w, z + 5, z + h - 13), band(z + h - 1.6, z + h, mul(c, 1.12))), over(st(ti, w, z + 5, z + h - 13), band(z + h - 1.6, z + h, mul(c, 1.12))));
      for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) pinnacle(s, ti + a * w * 0.5, tj + b * w * 0.5, z + h, 20, 0.95, mul(c, 1.05));
      s.wx(ti + w / 2 + 0.05, tj - 2.6, tj + 2.6, z + h - 4, z + h + 10, (u, y) => (Math.abs(u - tj) < (z + h + 10 - y) * 0.19 ? (Math.abs(u - tj) > (z + h + 10 - y) * 0.19 - 0.4 ? mul(c, 1.14) : mul(c, 0.82)) : -1));
      s.wy(tj + w / 2 + 0.05, ti - 2.6, ti + 2.6, z + h - 4, z + h + 10, (u, y) => (Math.abs(u - ti) < (z + h + 10 - y) * 0.19 ? (Math.abs(u - ti) > (z + h + 10 - y) * 0.19 - 0.4 ? mul(c, 1.14) : mul(c, 0.82)) : -1));
      z += h;
    }
    s.ngon(ti, tj, z, [[3.4, 0], [3, 18]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.7, z0: 3, zs: 11, k: 'p', g: 0x34302c, f: mul(c, 1.12), fw: 0.22 })));
    for (let k = 0; k < 8; k++) pinnacle(s, ti + Math.cos((k + 0.5) * 0.785) * 3.3, tj + Math.sin((k + 0.5) * 0.785) * 3.3, z + 14, 15, 0.6, mul(c, 1.05));
    spire(s, ti, tj, z + 18, 2.8, 66, c, 7);
    cross(s, ti, tj, z + 82, 8, GOLD, 2);
    for (const [i, j] of [[12, 38], [52, 38], [60, 39]]) tree(s, i, j, 2, 2.2, 0x5f8f3e, i);
  });
}

/** Santiago: golden granite, the baroque Obradoiro front between two bell towers, ramped stairs. */
function santiago(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#b8a888'));
  const roof = 0xa8694c;
  const moss: Mat = (u, z) => {
    const n = h2(Math.floor(u * 1.2), Math.floor(z / 4), 6) % 12;
    return n === 0 ? 0xa99f5a : n === 1 ? 0x8f8c70 : ashlar(c, 5, 2.6, 2.2, 0.1)(u, z);
  };
  return model(70, 44, (s) => {
    base(s, 0xb5aa96);
    const cj = 22;
    nave(s, { c, z0: 6, i0: 10, i1: 50, cj, w: 5.6, ow: 11, za: 32, zn: 46, rh: 8, roof: tiles(roof, 3), aisle: roof, bay: 5, pin: 6, tr: [22, 9, 17] });
    s.ngon(26.5, cj, 46, [[5.4, 0], [5.4, 14]], 8, 1 / 16, over(moss, win({ o: 0, w: 0.8, z0: 3, zs: 8, g: GLASS, f: mul(c, 1.12) }), band(12.4, 14, mul(c, 1.1))));
    s.rev(26.5, cj, 60, domeP(5.2, 12), tiles(mul(c, 0.96), 3, 2));
    s.rev(26.5, cj, 71.6, [[1, 0], [1, 5], [1.3, 5.4], [0, 9]], c);
    // clock tower beside the transept
    s.box(14, cj + 12, 2, 8, 8, 60, c, over(moss, win({ o: cj + 16, w: 0.8, z0: 30, zs: 38, g: GLASS, f: mul(c, 1.1) }), band(50, 52, mul(c, 1.1))), over(moss, win({ o: 18, w: 0.8, z0: 20, zs: 28, g: GLASS, f: mul(c, 1.1) }), (u, z) => ((u - 18) ** 2 + ((z - 45) / 2.45) ** 2 < 3 ? 0xf2ecdc : -1), band(50, 52, mul(c, 1.1))));
    s.ngon(18, cj + 16, 62, [[3.4, 0], [3.4, 14]], 8, 1 / 16, over(moss, win({ o: 0, w: 0.7, z0: 2, zs: 9, g: 0x3a342c, f: mul(c, 1.1) }), band(12.4, 14, mul(c, 1.12))));
    s.rev(18, cj + 16, 76, [[3.4, 0], [2.6, 5], [1.2, 9], [1.2, 13], [0, 19]], c);
    s.rev(18, cj + 16, 94, coneP(0.3, 5), GOLD);
    // the front: tiers of columns around a glazed centre, scrolls and St James on top
    const half = (z: number) => (z < 44 ? 6.2 : z < 58 ? 5 : z < 70 ? 3.2 : 1.6);
    s.wx(60, cj - 6.4, cj + 6.4, 6, 79, (u, z) => {
      const d = Math.abs(u - cj);
      const w = half(z);
      if (d > w) return -1;
      if ([22, 43, 57, 69, 78].some((q) => z > q - 1.6 && z < q)) return mul(c, 1.16);
      if (d > w - 0.7 || (d > 2.5 && Math.floor(d * 1.7) & 1)) return mul(c, d * 3.4 % 1 < 0.4 ? 1.12 : 0.96);
      if (z > 24 && z < 41 && d < 2.1) return z % 4 < 0.6 || d % 1 < 0.2 ? mul(c, 0.8) : GLASS;
      if (z > 46 && z < 55 && d < 1.4) return GLASS;
      if (z > 60 && z < 67 && d < 1) return h2(Math.floor(u * 3), Math.floor(z)) & 1 ? 0x5a5040 : mul(c, 1.05);
      if (z < 20 && d < 2.2) return z < 15 ? 0x4a3322 : mul(c, 0.8);
      return h2(Math.floor(u * 2), Math.floor(z), 9) % 4 ? moss(u, z) : mul(c, 0.78);
    });
    s.box(50, cj - 12, 6, 9.8, 24, 34, roof, moss, moss);
    s.box(57, cj - 5, 40, 2.8, 10, 16, c, moss, moss);
    s.box(57.4, cj - 3, 56, 2.4, 6, 12, c, moss, moss);
    cross(s, 59.6, cj, 79, 5, mul(c, 1.1));
    for (const j of [cj - 10, cj + 10]) {
      const f = (o: number) => over(moss, strips(o, 2.4, 0.5, 8, 60, mul(c, 1.1)), win({ o, w: 0.9, z0: 28, zs: 34, g: GLASS, f: mul(c, 1.14) }), band(22, 23.6, mul(c, 1.14)), band(44, 45.6, mul(c, 1.14)), band(60, 62, mul(c, 1.16)));
      s.box(51.6, j - 4.2, 2, 8.4, 8.4, 60, c, f(j), f(55.8));
      const b = (o: number, z: number) => over(moss, win({ o, p: 3, a: o - 3.2, b: o + 3.2, w: 0.85, z0: z + 2, zs: z + 9, g: 0x3a342c, f: mul(c, 1.14) }), strips(o + 1.5, 3, 0.35, z, z + 14, mul(c, 1.12)), band(z + 14, z + 16, mul(c, 1.16)));
      s.box(52.4, j - 3.4, 62, 6.8, 6.8, 16, c, b(j, 62), b(55.8, 62));
      for (const [a, e] of [[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]]) pinnacle(s, 55.8 + a, j + e, 78, 9, 0.6, mul(c, 1.08));
      s.ngon(55.8, j, 78, [[2.7, 0], [2.7, 12], [3, 12.6], [3, 14]], 8, 1 / 16, over(moss, win({ o: 0, w: 0.55, z0: 2, zs: 8, g: 0x3a342c, f: mul(c, 1.14), fw: 0.2 })));
      s.rev(55.8, j, 92, [[2.8, 0], [2.5, 4], [1.4, 7], [1.1, 8], [1.1, 13], [1.4, 13.6], [0.9, 17], [0.3, 20], [0, 26]], (az, z) => ((az * 8) % 1 < 0.2 && z < 7 ? mul(c, 1.14) : z > 8 && z < 13 && Math.floor(az * 10) & 1 ? 0x3a342c : c));
      cross(s, 55.8, j, 117, 5, 0x4a4438);
    }
    // the diamond staircase
    s.box(59.8, cj - 6, 2, 4, 12, 4.4, mul(c, 1.05), moss);
    for (let k = 0; k < 6; k++) for (const sg of [-1, 1]) s.box(60.4, sg < 0 ? cj - 7 - k * 1.1 : cj + 6 + k * 1.1, 2, 4.4, 1.1, 4 - k * 0.7, mul(c, 1.08), mul(c, 0.94));
    s.wx(63.9, cj - 2.6, cj + 2.6, 2, 6.4, over(mul(c, 0.96), win({ o: cj, w: 1.2, z0: 2, zs: 3.6, g: 0x3a2c20, f: mul(c, 1.14) })));
  });
}

/** Notre-Dame Basilica, Montreal: twin square towers, a screen of three great arches, grey stone. */
function montreal(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#a8a090'));
  const cu = 0x6fa593;
  return model(70, 44, (s) => {
    base(s, 0xc0b8aa);
    const cj = 20;
    const wall = ashlar(c, 4, 3, 2.4, 0.09);
    const side = over(wall, win({ o: 9, p: 5.4, w: 1.2, z0: 8, zs: 20, k: 'p', g: GLASS, f: mul(c, 1.12), bars: true }), win({ o: 9, p: 5.4, w: 1.1, z0: 31, zs: 41, k: 'p', g: GLASS, f: mul(c, 1.12), bars: true }), strips(11.7, 5.4, 0.55, 2, 50, mul(c, 1.05)), band(27, 28, mul(c, 1.1)), band(50, 52, mul(c, 1.1)));
    s.box(5, cj - 12, 2, 48, 24, 50, cu, side);
    s.gable(5, cj - 12, 52, 48, 24, 13, seams(cu, 1.8), wall, false, 0.4);
    for (let i = 10; i < 52; i += 8) for (const u of [cj + 6]) {
      s.box(i, u - 1, 55, 2, 2.4, 4, cu, 0x4a5a58);
    }
    const front = over(wall, win({ o: cj, p: 5.6, a: cj - 8.5, b: cj + 8.5, w: 2, z0: 2, zs: 20, k: 'p', g: 0x3f3a36, f: mul(c, 1.14), fw: 0.5 }), win({ o: cj, p: 5.6, a: cj - 8.5, b: cj + 8.5, w: 0.8, z0: 33, zs: 39, k: 'p', g: mul(c, 0.7), f: mul(c, 1.14) }), win({ o: cj, w: 2.4, z0: 45, zs: 50, k: 'p', g: GLASS, f: mul(c, 1.14), bars: true }), band(29, 30.6, mul(c, 1.12)), band(43, 44, mul(c, 1.12)), band(58, 60, mul(c, 1.14)));
    s.box(53, cj - 8.6, 2, 8, 17.2, 58, cu, front, wall);
    s.wx(61.05, cj - 8.6, cj + 8.6, 60, 62.4, (u) => (Math.floor(u * 1.4) & 1 ? c : -1));
    for (const u of [-5.6, 0, 5.6]) {
      s.rod(60.6, cj + u, 33, 39, 1.5, mul(c, 1.12));
      s.rod(60, cj + u, 2, 6, 0.5, 0x4a3a2c);
    }
    for (const j of [cj - 12.6, cj + 12.6]) {
      const f = (o: number) => over(wall, win({ o, w: 1.3, z0: 8, zs: 20, k: 'p', g: GLASS, f: mul(c, 1.12), bars: true }), win({ o, w: 1.3, z0: 34, zs: 48, k: 'p', g: 0x3a3836, f: mul(c, 1.12), bars: true }), win({ o, w: 1.6, z0: 64, zs: 80, k: 'p', g: 0x34322f, f: mul(c, 1.12), bars: true }), strips(o + 3.5, 7, 0.8, 2, 96, mul(c, 1.05)), band(29, 30.6, mul(c, 1.12)), band(58, 60, mul(c, 1.12)), band(90, 92, mul(c, 1.14)));
      s.box(53.4, j - 4.4, 2, 8.8, 8.8, 90, mul(c, 0.9), f(j), f(57.8));
      s.wx(62.2, j - 4.4, j + 4.4, 92, 96, (u, z) => (z > 94 && Math.floor(u * 1.6) & 1 ? -1 : c));
      s.wy(j + 4.4, 53.4, 62.2, 92, 96, (u, z) => (z > 94 && Math.floor(u * 1.6) & 1 ? -1 : c));
      for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) {
        s.ngon(57.8 + a * 4.2, j + b * 4.2, 60, [[0.95, 0], [0.95, 40], [1.15, 41], [1.15, 43]], 8, 1 / 16, c, c);
      }
    }
    for (let k = 0; k < 4; k++) s.box(61, cj - 9, 2, 1 + (3 - k), 18, 0.6 + k * 0.6, mul(c, 1.12), mul(c, 0.94));
    for (const [i, j] of [[12, 38], [28, 39], [44, 38]]) tree(s, i, j, 2, 2.8, i === 28 ? 0xc9702f : 0x5f8f3e, i);
    s.rod(67, 38, 2, 14, 0.5, 0x2f3436);
    s.rod(67, 38, 13, 16, 1.5, 0xfff0b8);
  });
}

/** Parliament Hill: the Centre Block under green copper, Peace Tower with clock and flag. */
function ottawa(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#b8a888'));
  const cu = 0x6b9f8b;
  return model(70, 44, (s) => {
    s.box(0, 0, 0, 70, 44, 2, lawn(0x74b04e, 3), 0x8a8474);
    s.flat(31, 26, 8, 18, 2.2, paving(0xcfc6b4, 2, 2));
    const wall = ashlar(c, 4, 2.6, 2.2, 0.12);
    const f = (o: number, z1: number) => over(wall, ...[6, 17, 28].map((z) => win({ o, p: 2.8, w: 0.6, z0: z, zs: z + 5, k: z === 28 ? 'p' : 'q', g: GLASS, f: mul(c, 1.12), fw: 0.25 })), band(14, 15, mul(c, 1.1)), band(z1 - 1.8, z1, mul(c, 1.1)));
    // Library of Parliament, round behind the block
    s.ngon(35, 7.4, 2, [[7, 0], [7, 36]], 16, 0, over(wall, win({ o: 0, w: 0.6, z0: 20, zs: 30, k: 'p', g: GLASS, f: mul(c, 1.1) })));
    s.ngon(35, 7.4, 38, [[7.2, 0], [4, 12], [4, 22], [0, 40]], 16, 0, seams(cu, 1.4));
    s.box(3, 10, 2, 64, 13, 38, cu, f(12, 40), f(4.6, 40));
    s.hip(2.6, 9.6, 40, 64.8, 13.8, 11, 4.4, seams(cu, 1.5), mul(cu, 0.9));
    for (const [i, w] of [[3, 9], [58, 9], [24, 7], [39, 7]]) {
      s.box(i, 18, 2, w, 8.4, 44, cu, f(19.4, 46), f(i + 1.6, 46));
      s.hip(i - 0.3, 17.7, 46, w + 0.6, 9, 14, 3.2, seams(cu, 1.4), mul(cu, 0.9));
      for (const a of [i + 0.2, i + w - 0.2]) {
        s.ngon(a, 26.2, 2, [[0.9, 0], [0.9, 50]], 8, 1 / 16, wall);
        s.rev(a, 26.2, 52, coneP(1.1, 9), cu);
      }
      s.rod(i + w / 2, 22, 60, 66, 0.5, 0x3a4442);
    }
    for (let i = 7; i < 66; i += 4.6) if (Math.abs(i - 35) > 14) {
      s.box(i, 20.6, 41, 1.8, 2.4, 5, cu, 0x4a5a58, over(c, win({ o: i + 0.9, w: 0.5, z0: 42, zs: 44, g: GLASS })));
    }
    for (const i of [14, 28, 44, 56]) s.box(i, 15, 48, 1.4, 1.4, 12, mul(c, 1.05), mul(c, 0.95));
    // Peace Tower
    const [ti, tj] = [35, 26];
    const w = 7.4;
    const t = (o: number) => over(wall, win({ o, w: 1.8, z0: 2, zs: 13, k: 'p', g: 0x4a3a2c, f: mul(c, 1.14), fw: 0.5 }), win({ o, p: 2.2, a: o - 2.6, b: o + 2.6, w: 0.5, z0: 26, zs: 42, k: 'p', g: GLASS, f: mul(c, 1.12), fw: 0.2 }), win({ o, p: 2.1, a: o - 3.2, b: o + 3.2, w: 0.65, z0: 66, zs: 84, k: 'p', g: 0x34322f, f: mul(c, 1.12), fw: 0.25 }), strips(o + 3.3, 6.6, 0.5, 2, 92, mul(c, 1.06)), ...[20, 50, 62, 90].map((z) => band(z, z + 1.6, mul(c, 1.14))));
    s.box(ti - w / 2, tj - w / 2, 2, w, w, 92, c, t(tj), t(ti));
    s.box(ti - 3.2, tj - 3.2, 94, 6.4, 6.4, 13, c, wall);
    const clock = (o: number): Mat => (u, z) => {
      const d = Math.hypot(u - o, (z - 100.4) / 2.45);
      if (d > 2.3) return -1;
      if (d > 2) return 0x5a5040;
      return (Math.abs(u - o) < 0.16 && z > 100 && z < 104.4) || (Math.abs(z - 100.4) < 0.4 && u > o && u < o + 1.3) ? 0x2a2622 : 0xf4efe0;
    };
    s.wx(ti + 3.25, tj - 3, tj + 3, 94, 107, clock(tj));
    s.wy(tj + 3.25, ti - 3, ti + 3, 94, 107, clock(ti));
    for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) pinnacle(s, ti + a * 3.4, tj + b * 3.4, 94, 21, 0.7, mul(c, 1.05));
    s.ngon(ti, tj, 107, [[4.6, 0], [2.2, 14], [1.8, 20], [0, 32]], 4, 1 / 8, seams(cu, 1.3));
    s.rod(ti, tj, 138, 156, 0.5, 0xdfe6e9);
    s.wy(tj, ti, ti + 6, 148, 155, (u) => (u < ti + 1.5 || u > ti + 4.5 ? 0xd52b1e : -1));
    s.wy(tj, ti + 1.5, ti + 4.5, 148, 155, (u, z) => (Math.abs(u - ti - 3) < (z > 150 ? (154 - z) * 0.3 : 0.18) ? 0xd52b1e : 0xf6f7f9));
    // Centennial Flame
    s.ngon(35, 39, 2, [[2.4, 0], [2.4, 1.6]], 12, 0, 0xc9c0ae, 0x6fb4cc);
    s.rod(35, 39, 4, 7.4, 1.5, 0xf39c1a);
    s.rod(35, 39, 5, 9, 0.5, 0xffe08a);
    for (const i of [6, 16, 54, 64]) tree(s, i, 38, 2, 2.6, i % 4 ? 0x5f8f3e : 0xc9582f, i);
  });
}

const gabled = (s: Scene, ax: 'x' | 'y', at: number, u: number, w: number, d: number, z: number, h: number, c: number, trim: number, style: number) => {
  // narrow guild house: rows of tall windows, gilded trim, a stepped or scrolled gable
  const gh = 15;
  const m: Mat = (v, y) => {
    const x = Math.abs(v - u);
    const t = (y - z - h) / gh;
    if (t > 0) {
      const lim = style === 0 ? (w / 2) * (1 - Math.floor(t * 5) / 5.4) : style === 1 ? (w / 2) * (0.35 + 0.65 * Math.cos(Math.min(1, t) * 1.5) ** 1.6) : (w / 2) * Math.sqrt(Math.max(0, 1 - t * t));
      if (t >= 1 || x > lim) return -1;
      if (x > lim - 0.35) return trim;
      return x < 0.6 && t > 0.15 && t < 0.5 ? GLASS : c;
    }
    const f = (y - z) % 11;
    if (f > 9.6) return trim;
    if (f > 1.6 && f < 8.6) {
      const k = Math.abs((((v - u + w / 2) / (w / 3)) % 1) - 0.5);
      if (k < 0.3) return y - z < 9 ? 0x5a4030 : k < 0.04 ? mul(GLASS, 1.5) : GLASS;
    }
    return w / 2 - x < 0.4 ? mul(c, 1.1) : c;
  };
  slab(s, ax, at, u - w / 2, u + w / 2, z, z + h + 0.01, d, m, 0x7a5a4a, mul(c, 0.9));
  if (ax === 'x') {
    s.wx(at + 0.02, u - w / 2, u + w / 2, z + h, z + h + gh, m);
    s.gable(at - d, u - w / 2, z + h, d - 0.4, w, gh * 0.8, tiles(0x8a5a48, u | 0), c, false, 0);
  } else {
    s.wy(at + 0.02, u - w / 2, u + w / 2, z + h, z + h + gh, m);
    s.gable(u - w / 2, at - d, z + h, w, d - 0.4, gh * 0.8, tiles(0x8a5a48, u | 0), c, true, 0);
  }
  s.rod(ax === 'x' ? at : u, ax === 'x' ? u : at, z + h + gh - 1, z + h + gh + 3, 1, GOLD);
};

function grandPlace(p: Params): LandmarkSprite {
  const c = hx(str(p.c, '#c9b48a'));
  return model(70, 44, (s) => {
    s.box(0, 0, 0, 70, 44, 2, (i, j) => (h2(Math.floor(i * 1.3), Math.floor(j * 1.3)) % 4 ? 0xb3a898 : 0xa39888), 0x8a8072);
    const wall = ashlar(c, 4, 2.6, 2.2);
    // town hall: arcade, two rows of mullioned windows, statues between them, steep roof with dormers
    const f = (o: number) => over(wall, arcade({ o, p: 4, w: 1.45, z0: 2, zs: 10, k: 'p', c, f: mul(c, 1.12), fw: 0.3 }), win({ o, p: 4, w: 1.05, z0: 20, zs: 29, k: 'q', g: GLASS, f: mul(c, 1.12), fw: 0.3, bars: true }), win({ o, p: 4, w: 1.05, z0: 35, zs: 43, k: 'p', g: GLASS, f: mul(c, 1.12), fw: 0.3, bars: true }), (u, z) => {
      const d = Math.abs(u - o - 2 - Math.round((u - o - 2) / 4) * 4);
      return d < 0.42 && z > 18 && z < 46 && z % 14 > 3 ? (d < 0.2 ? mul(c, 1.16) : mul(c, 0.72)) : -1;
    }, band(16.4, 18, mul(c, 1.12)), band(32, 33, mul(c, 1.1)), band(50, 52, mul(c, 1.14)));
    s.box(14, 2, 2, 54, 14, 50, 0x5f6a72, f(4), f(16));
    s.wy(16.02, 14, 68, 52, 55, (u) => (Math.floor(u * 1.3) & 1 ? c : -1));
    s.gable(14, 2, 52, 54, 14, 24, tiles(0x5f6a72, 3), over(wall, win({ o: 9, w: 0.9, z0: 56, zs: 62, k: 'p', g: GLASS, f: mul(c, 1.12) })), false, 0.2);
    for (let r = 0; r < 3; r++) for (let i = 17 + r * 2; i < 66 - r * 2; i += 5) {
      const j = 14.6 - r * 2;
      s.box(i, j - 1.6, 56 + r * 7, 1.4, 2, 3, 0x4f5a62, 0x4f5a62, over(0x8a7a5a, () => -1));
    }
    for (const i of [14.4, 67.6]) {
      s.ngon(i, 15.8, 2, [[1.4, 0], [1.4, 62]], 8, 1 / 16, wall);
      spire(s, i, 15.8, 64, 1.6, 17, c);
    }
    // the off-centre belfry, square then octagon then openwork, St Michael on top
    const [ti, tj] = [36, 14];
    const t = (o: number) => over(wall, win({ o, w: 1.4, z0: 2, zs: 11, k: 'p', g: 0x4a3626, f: mul(c, 1.14), fw: 0.5 }), ...[22, 38, 56, 74].map((z) => win({ o, p: 2.8, a: o - 3, b: o + 3, w: 0.75, z0: z, zs: z + 9, k: 'p', g: GLASS, f: mul(c, 1.13), fw: 0.25, bars: true })), strips(o + 3.5, 7, 0.5, 2, 92, mul(c, 1.07)), ...[18, 34, 52, 70, 90].map((z) => band(z, z + 1.4, mul(c, 1.14))));
    s.box(ti - 4, tj - 4, 2, 8, 8, 90, c, t(tj), t(ti));
    for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) pinnacle(s, ti + a * 3.8, tj + b * 3.8, 92, 24, 1, mul(c, 1.05));
    for (const [r, z, h] of [[3.2, 92, 20], [2.7, 112, 18], [2.2, 130, 14]]) {
      s.ngon(ti, tj, z, [[r, 0], [r, h]], 8, 1 / 16, over(c, win({ o: 0, w: r * 0.24, z0: 2, zs: h - 7, k: 'p', g: 0x3a342c, f: mul(c, 1.13), fw: 0.2 }), band(h - 1.4, h, mul(c, 1.14))));
      for (let k = 0; k < 8; k++) pinnacle(s, ti + Math.cos((k + 0.5) * 0.785) * r, tj + Math.sin((k + 0.5) * 0.785) * r, z + h - 1, 8, 0.4, mul(c, 1.06));
    }
    spire(s, ti, tj, 144, 1.9, 30, c, 6);
    s.rod(ti, tj, 173, 180, 1.5, GOLD);
    s.bar([ti - 0.8, tj + 0.8, 178], [ti + 0.8, tj - 0.8, 180], 0.5, GOLD);
    // guild houses closing the square on the left
    const cols: [number, number, number][] = [[0xd8c49a, GOLD, 1], [0xc9a878, 0xf0e2b8, 0], [0xe2d6b8, GOLD, 2], [0xb99a74, GOLD, 1], [0xd9cba8, 0xe9c65a, 0]];
    cols.forEach(([a, b, k], n) => gabled(s, 'x', 11, 20.4 + n * 5.1, 5, 10, 2, 40 + (h2(n, 3) % 3) * 3, a, b, k));
    // flower stalls on the setts
    for (let k = 0; k < 4; k++) {
      const [i, j] = [24 + k * 10, 33 + (k & 1) * 4];
      s.box(i, j, 2, 5, 2.4, 1.6, (u, v) => [0xd9534f, 0xf0c33c, 0xe98ab0, 0x7fae58][h2(Math.floor(u * 2), Math.floor(v * 2), k) % 4], 0x8a6a48);
      s.poly([[i - 0.4, j - 0.4, 9], [i + 5.4, j - 0.4, 9], [i + 5.4, j + 3, 7.4], [i - 0.4, j + 3, 7.4]], (u) => (Math.floor(u) & 1 ? 0xf3efe4 : 0xb5443a), 7);
      for (const a of [i, i + 5]) s.rod(a, j + 2.6, 2, 7.6, 0.5, 0xd8d0c0);
    }
  });
}

function marienplatz(p: Params): LandmarkSprite {
  const c = mul(hx(str(p.c, '#8a8070')), 1.12);
  return model(70, 44, (s) => {
    s.box(0, 0, 0, 70, 44, 2, paving(0xbdb5a8, 3, 2), 0x8a8072);
    const wall = ashlar(c, 4, 2.6, 2.2, 0.1);
    // Frauenkirche behind the town hall: brick towers with green "welsche Hauben"
    for (const i of [6, 17]) {
      const br = 0xa8583f;
      const t = (o: number) => over(ashlar(br, 6, 2, 1.6), win({ o, w: 0.9, z0: 70, zs: 80, g: 0x3a302a, f: mul(br, 1.15) }), ...[30, 48, 66, 86].map((z) => band(z, z + 1.2, 0xd8c9ae)), strips(o + 3.4, 6.8, 0.5, 2, 100, mul(br, 0.9)));
      s.box(i - 3.8, 1, 2, 7.6, 7.6, 100, br, t(4.8), t(i));
      s.ngon(i, 4.8, 102, [[3.7, 0], [3.7, 10]], 8, 1 / 16, over(br, win({ o: 0, w: 0.6, z0: 2, zs: 6, g: 0x3a302a, f: 0xd8c9ae }), (u, z) => (z > 8.6 ? 0xf0ead8 : -1)));
      s.rev(i, 4.8, 112, [[3.8, 0], [4.1, 3], [3.7, 7], [2.4, 11], [1.2, 13], [1, 16], [1.1, 17], [0, 21]], seams(0x7fae94, 0.08));
      finial(s, i, 4.8, 132, 5);
    }
    // the neo-gothic front: arcade, balconies, tracery gables
    const f = (o: number) => over(wall, arcade({ o, p: 4.4, w: 1.6, z0: 2, zs: 9, k: 'p', c, f: mul(c, 1.14), fw: 0.3 }), ...[19, 32].map((z) => win({ o, p: 4.4, w: 1.25, z0: z, zs: z + 7, k: 'p', g: GLASS, f: mul(c, 1.15), fw: 0.3, bars: true })), win({ o, p: 2.2, w: 0.45, z0: 45, zs: 48, k: 'p', g: GLASS, f: mul(c, 1.14), fw: 0.2 }), strips(o + 2.2, 4.4, 0.4, 14, 52, mul(c, 1.1)), band(15, 17.4, mul(c, 1.16)), band(29, 30.6, mul(c, 1.14)), band(42, 43.4, mul(c, 1.14)), (u, z) => (z > 15.4 && z < 17 && Math.floor(u * 3) & 1 ? mul(c, 0.72) : -1), band(51, 53, mul(c, 1.16)), (u, z) => (z > 17.4 && z < 19 ? (h2(Math.floor(u * 2), 4) % 4 ? 0xc9404a : 0x5f8f3e) : -1));
    s.box(3, 10, 2, 64, 12, 51, 0x6a4a40, f(12), f(5.2));
    s.gable(3, 10, 53, 64, 12, 17, tiles(0x9a5540, 3), wall, false, 0.2);
    for (let i = 7.4; i < 66; i += 8.8) if (Math.abs(i - 37) > 6) {
      s.wy(22.05, i - 2.6, i + 2.6, 53, 70, (u, z) => (Math.abs(u - i) < (70 - z) * 0.16 ? (Math.abs(u - i) > (70 - z) * 0.16 - 0.35 ? mul(c, 1.16) : Math.abs(u - i) < 0.5 && z < 61 ? GLASS : wall(u, z)) : -1));
      s.rod(i, 22, 69, 73, 1, mul(c, 1.1));
      for (const d of [-2.8, 2.8]) pinnacle(s, i + d, 22, 53, 12, 0.5, mul(c, 1.08));
    }
    s.ngon(66, 21, 2, [[2.4, 0], [2.4, 62]], 8, 1 / 16, over(wall, ...[20, 34, 48].map((z) => win({ o: 0, w: 0.6, z0: z, zs: z + 6, k: 'p', g: GLASS, f: mul(c, 1.14) })), band(60, 62, mul(c, 1.14))));
    s.ngon(66, 21, 64, [[2.7, 0], [0, 20]], 8, 1 / 16, tiles(0x9a5540, 4));
    // tower with the Glockenspiel
    const [ti, tj] = [37, 20.4];
    const t = (o: number) => over(wall, win({ o, w: 1.6, z0: 2, zs: 11, k: 'p', g: 0x3a2e24, f: mul(c, 1.16), fw: 0.5 }), win({ o, p: 2.6, a: o - 2.9, b: o + 2.9, w: 0.7, z0: 20, zs: 30, k: 'p', g: GLASS, f: mul(c, 1.14), bars: true }), win({ o, w: 2.2, z0: 42, zs: 50, k: 'p', g: 0x34302c, f: mul(c, 1.18), fw: 0.4 }), win({ o, w: 2.2, z0: 58, zs: 64, k: 'p', g: 0x34302c, f: mul(c, 1.18), fw: 0.4 }), win({ o, p: 2.4, a: o - 3, b: o + 3, w: 0.6, z0: 78, zs: 90, k: 'p', g: 0x34302c, f: mul(c, 1.14) }), strips(o + 3.6, 7.2, 0.45, 2, 100, mul(c, 1.08)), ...[36, 54, 74, 98].map((z) => band(z, z + 1.8, mul(c, 1.18))));
    s.box(ti - 4, tj - 4, 2, 8, 8, 98, c, t(tj), t(ti));
    for (const z of [43, 58.6]) {
      for (let k = 0; k < 6; k++) s.rod(ti - 1.8 + k * 0.72, tj + 4.4, z, z + 4.4, 1, [0xc0392b, 0x2f6fae, 0xe3b23a, 0x3f8a5a, 0xf0ead8, 0x8e44ad][(k + (z | 0)) % 6]);
      s.box(ti - 2.4, tj + 4, z - 2, 4.8, 1, 1.4, GOLD, mul(c, 1.1));
    }
    s.wy(tj + 4.05, ti - 2, ti + 2, 91, 99, (u, z) => (Math.hypot(u - ti, (z - 95) / 2.45) < 1.6 ? 0x2f5a86 : Math.hypot(u - ti, (z - 95) / 2.45) < 1.9 ? GOLD : -1));
    for (const [a, b] of [[-1, 1], [1, -1], [1, 1], [-1, -1]]) pinnacle(s, ti + a * 3.8, tj + b * 3.8, 100, 20, 0.9, mul(c, 1.08));
    s.ngon(ti, tj, 100, [[3.2, 0], [3.2, 18]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.75, z0: 2, zs: 11, k: 'p', g: 0x34302c, f: mul(c, 1.14), fw: 0.22 }), band(16.4, 18, mul(c, 1.16))));
    s.ngon(ti, tj, 118, [[3.3, 0], [2, 9], [1.4, 11], [1.4, 18]], 8, 1 / 16, 0x6f9f8a);
    spire(s, ti, tj, 136, 1.7, 24, 0x6f9f8a);
    s.rod(ti, tj, 159, 164, 1, 0x3a2e24); // the Münchner Kindl
    // Mariensäule and the fish fountain
    s.box(35, 34, 2, 4, 4, 4, 0xcfc6b8, 0xb9a99a);
    column(s, 37, 36, 6, 0.8, 28, 0xb06a54, 0xd8c9b4);
    s.rod(37, 36, 34, 41, 1.5, GOLD);
    s.rod(37, 36, 40, 43, 1, mul(GOLD, 1.3));
    s.ngon(58, 35, 2, [[3, 0], [3, 2.4]], 8, 1 / 16, 0x9a9488, 0x63b4d6);
    s.rev(58, 35, 2, [[0.6, 0], [0.6, 8], [1.4, 9], [1.4, 10]], 0x7a7468, undefined, 0x9fd4ea);
  });
}

// ---------------------------------------------------------------- Gaudí

export function sagrada(): LandmarkSprite {
  const c = 0xc7b28c;
  return model(68, 60, (s) => {
    s.box(0, 0, 0, 68, 60, 2, paving(0xcdc3b0, 3, 2), 0x9a9080);
    const st = ashlar(c, 4, 2.4, 2, 0.1);
    // nave along the Y axis, transept along X; windows between leaning mullions, fruit-topped gables
    const wall = (o: number, z0: number, h: number) => over(st, win({ o, p: 5.4, w: 1.2, z0: z0 + 4, zs: z0 + h * 0.5, k: 'p', g: 0x4f6f86, f: mul(c, 1.14), fw: 0.35, bars: true }), rose(o, z0 + h * 0.78, 1.2, mul(c, 1.14)), strips(o + 2.7, 5.4, 0.5, z0, z0 + h, mul(c, 1.07)));
    s.box(15, 4, 2, 28, 52, 32, 0xa8987a, wall(9, 2, 32), wall(18, 2, 32));
    s.box(20, 6, 34, 18, 46, 18, 0xa8987a, wall(9, 34, 18), wall(23.7, 34, 18));
    s.box(8, 20, 2, 46, 18, 48, 0xa8987a, wall(29, 2, 46), wall(12, 2, 46));
    for (let j = 9; j < 56; j += 5.4) {
      // steep gables with mosaic fruit along the nave
      if (j > 19 && j < 38) continue;
      s.poly([[43.1, j - 2.4, 33], [43.1, j + 2.4, 33], [43.1, j, 48]], (_, u, z) => (Math.abs(u - j) > (48 - z) * 0.16 - 0.4 ? mul(c, 1.16) : st(u, z)));
      s.rev(43, j, 47, [[0, 0], [0.9, 1.4], [0.8, 3], [0, 4.4]], [0xc9503a, 0xe0a83a, 0x7a9a4a][(j | 0) % 3]);
    }
    for (let i = 18; i < 42; i += 5.4) {
      s.poly([[i - 2.4, 56.1, 33], [i + 2.4, 56.1, 33], [i, 56.1, 48]], (u, _, z) => (Math.abs(u - i) > (48 - z) * 0.16 - 0.4 ? mul(c, 1.16) : st(u, z)));
      s.rev(i, 56, 47, [[0, 0], [0.9, 1.4], [0.8, 3], [0, 4.4]], [0xe0a83a, 0xc9503a, 0x7a9a4a][(i | 0) % 3]);
    }
    /** Bell tower: parabolic, ribbed, pierced by slanting louvres in a rising spiral, with a mosaic pinnacle. */
    const bell = (i: number, j: number, z: number, r: number, h: number, tip: number) => {
      const P: [number, number][] = Array.from({ length: 25 }, (_, k) => {
        const t = k / 24;
        return [r * (1 - 0.78 * t ** 2.1), h * t];
      });
      s.rev(i, j, z, P, (az, y) => {
        const a = (az * 12) % 1;
        if (a < 0.3) return mul(c, a < 0.12 ? 1.12 : 1.02);
        if (y > h * 0.24 && y < h * 0.95 && (y + az * 18) % 4 > 1.7) return 0x4a4032;
        return mul(c, 0.86);
      });
      const top = z + h;
      s.rev(i, j, top, [[r * 0.24, 0], [r * 0.34, 2], [r * 0.2, 5], [r * 0.16, 9], [r * 0.34, 11], [r * 0.2, 14], [0, 17]], (az, y) => (y > 9.5 ? (Math.floor(az * 6) & 1 ? tip : 0xf3ecd8) : y > 4 ? [0xd9a93a, 0xc9503a][Math.floor(y / 1.5) & 1] : c));
      s.rev(i, j, top + 15, [[0, 0], [0.7, 1.2], [0, 2.6]], 0xf6f1e2);
    };
    /** Central towers: pale faceted stone with rows of triangular windows. */
    const great = (i: number, j: number, z: number, r: number, h: number) => {
      const pts: [number, number][] = Array.from({ length: 13 }, (_, k) => [r * (1 - 0.86 * (k / 12) ** 1.5), (h * k) / 12]);
      s.ngon(i, j, z, pts, 12, 0, (u, y) => {
        const w = r * (1 - 0.86 * (y / h) ** 1.5) * Math.sin(Math.PI / 12);
        const t = (y % 7) / 7;
        if (Math.abs(u) > w - 0.22) return mul(c, 1.2);
        return y > 8 && y < h * 0.92 && t < 0.7 && Math.abs(u) < w * 0.6 * (1 - t / 0.7) ? 0x4a4438 : mul(c, 1.08);
      });
      return z + h;
    };
    // Passion side behind, then the evangelists round the tower of Jesus, Mary's over the apse
    for (const [j, h] of [[17, 62], [23.4, 74], [34.6, 74], [41, 62]]) bell(8, j, 40, 3, h, 0x7a9ac0);
    for (const [i, j] of [[21.6, 21.6], [36.4, 21.6], [21.6, 36.4], [36.4, 36.4]]) {
      const t = great(i, j, 50, 4.2, 92);
      s.rev(i, j, t - 1, [[0.6, 0], [1.5, 3], [1.3, 5], [0, 8]], 0xf3efe2);
      s.bar([i - 1.4, j + 1.4, t + 4], [i + 1.4, j - 1.4, t + 5], 1, 0xf6f3ea);
    }
    const m = great(29, 10, 50, 4.4, 84);
    s.rev(29, 10, m, [[0, 0], [1.4, 3], [0, 6]], 0xf6fbff); // Mary's star
    for (const [a, b] of [[2.4, 0], [-2.4, 0]]) s.bar([29, 10, m + 3], [29 + a, 10 - a, m + 3 + b], 1, 0xeaf4ff);
    s.rod(29, 10, m, m + 9, 1, 0xeaf4ff);
    const t = great(29, 29, 50, 6.6, 134);
    s.rev(29, 29, t - 1, [[1, 0], [1.3, 1], [0.9, 3]], 0xf3efe2);
    s.rod(29, 29, t, t + 14, 2, 0xf6f3ea);
    s.bar([27.4, 30.6, t + 9], [30.6, 27.4, t + 9], 2, 0xf6f3ea);
    // Nativity façade: three caves dripping with stone, the cypress of doves, four bell towers
    s.wx(57, 13, 45, 2, 74, (u, z) => {
      const d = Math.abs(u - 29);
      const bayC = d < 6 ? 0 : 9.6;
      const x = Math.abs(d - bayC);
      const gab = d < 6 ? 72 - x * 5 : 50 - x * 6;
      if (z > gab) return -1;
      const w = bayC ? 2.6 : 3.4;
      const zs = bayC ? 13 : 18;
      const r = z < zs ? w : w * Math.max(0, 1 - ((z - zs) / 14) ** 1.7);
      if (x < r) return z < zs * 0.62 && x > 0.2 && x < w * 0.7 ? 0x5f7a5a : mul(0x4a3c2c, z > zs ? 1.12 : 1);
      const n = h2(Math.floor(u * 2.2), Math.floor(z / 1.3), 8) % 7;
      return x < r + 0.7 ? mul(c, 1.15) : n < 2 ? mul(c, 0.68) : n === 2 ? mul(c, 1.16) : mul(c, 0.9);
    });
    s.box(50, 14, 2, 6.8, 30, 42, 0xa8987a, st, over(st, win({ o: 53.4, w: 1.2, z0: 10, zs: 24, k: 'p', g: 0x4f6f86, f: mul(c, 1.14) })));
    s.rev(56.8, 29, 66, [[1.2, 0], [1.9, 3], [1.2, 12], [0, 20]], (az, z) => (h2(Math.floor(az * 14), Math.floor(z / 2)) % 6 === 0 ? 0xf4f4ee : 0x4f7a4a));
    cross(s, 56.8, 29, 85, 5, 0xc0392b);
    for (const [j, h] of [[16.6, 82], [23.6, 96], [34.4, 96], [41.4, 82]]) bell(54, j, 30, 3.5, h, 0xc9503a);
    // unfinished Glory side: scaffolding and the crane
    for (let i = 20; i <= 38; i += 3) s.rod(i, 58.4, 2, 34, 0.5, 0x8a8f94);
    for (let z = 10; z < 36; z += 8) s.bar([20, 58.4, z], [38, 58.4, z], 0.5, 0xb0764a);
    const [ci, cj] = [8.5, 54];
    for (const [a, b] of [[0, 0], [1.4, 0], [0, 1.4], [1.4, 1.4]]) s.rod(ci + a, cj + b, 2, 176, 0.5, 0xe3b23a);
    for (let z = 4; z < 174; z += 6) {
      s.bar([ci, cj + 1.4, z], [ci + 1.4, cj + 1.4, z + 6], 0.5, 0xc99a2a);
      s.bar([ci + 1.4, cj, z], [ci + 1.4, cj + 1.4, z + 6], 0.5, 0xc99a2a);
    }
    s.box(ci, cj + 1.4, 172, 2, 1.6, 5, 0xdfe6e9, 0x9fb8c6);
    const boom = (d: number, z: number): Pt => [ci + 0.7 + d, cj + 0.7 - d * 0.55, z];
    s.bar(boom(-8, 178), boom(27, 178), 0.5, 0xe3b23a);
    s.bar(boom(-8, 181), boom(25, 181), 0.5, 0xe3b23a);
    for (let d = -8; d < 26; d += 1.6) s.bar(boom(d, 178), boom(d + 0.8, 181), 0.5, 0xc99a2a);
    s.bar(boom(0, 190), boom(18, 181), 0.5, 0x5a5f64);
    s.bar(boom(0, 190), boom(-7, 181), 0.5, 0x5a5f64);
    s.rod(ci + 0.7, cj + 0.7, 176, 191, 0.5, 0xe3b23a);
    s.box(ci - 7, cj + 4, 172, 2.6, 1.6, 5, 0x8a8f94, 0x7a7f84);
    s.bar(boom(19, 178), boom(19, 150), 0.5, 0x3a3f44);
    for (const [i, j] of [[62, 6], [63, 54], [48, 56], [62, 48]]) tree(s, i, j, 2, 2.4, 0x5f8f3e, i + j);
  });
}

// ---------------------------------------------------------------- the north

export function hallgrim(): LandmarkSprite {
  const c = 0xd9d6cd;
  const roof = 0x66757f;
  return model(64, 40, (s) => {
    s.box(0, 0, 0, 64, 40, 2, paving(0xb9b6ae, 3, 2), 0x8a8780);
    const cj = 20;
    const conc: Mat = (u, z) => mul(c, z % 6 < 0.4 ? 0.95 : h2(Math.floor(u * 1.4), Math.floor(z / 9), 3) % 6 ? 1 : 0.96);
    // nave of thin buttresses and very tall lancets, choir with a round glazed cap
    const side = over(conc, win({ o: 10.6, p: 3.6, w: 0.75, z0: 5, zs: 26, k: 'p', g: 0x5a6e7c, f: mul(c, 0.92), fw: 0.25 }));
    s.box(9, cj - 9, 2, 36, 18, 36, roof, conc, side);
    s.gable(9, cj - 9, 38, 36, 18, 22, seams(roof, 1.6), conc, false, 0.2);
    for (let i = 9; i < 45; i += 3.6) {
      s.box(i - 0.4, cj + 8.8, 2, 0.8, 1.6, 40, mul(c, 1.04), conc);
      s.poly([[i - 0.4, cj + 10.4, 42], [i + 0.4, cj + 10.4, 42], [i, cj + 9.2, 47]], c);
    }
    s.rev(9, cj, 2, [[8.4, 0], [8.4, 40]], (az, z) => ((az * 26) % 1 < 0.3 ? mul(c, 1.03) : z > 12 && z < 36 ? 0x5a6e7c : c));
    s.rev(9, cj, 42, domeP(8.4, 20), seams(roof, 0.05));
    // transept stubs
    s.box(38, cj - 11, 2, 8, 22, 34, roof, conc, over(conc, win({ o: 42, p: 2.4, a: 38.4, b: 45.6, w: 0.5, z0: 6, zs: 26, k: 'p', g: 0x5a6e7c })));
    // the front like cooling basalt: hexagonal columns climb in ever longer steps to the tower
    const hex = (i: number, j: number, r: number, h: number) => {
      s.ngon(i, j, 2, [[r, 0], [r, h]], 6, 0, (u, z) => (Math.abs(u) > r * 0.36 ? mul(c, 1.05) : conc(u + j, z)), mul(c, 1.06));
    };
    const H = [132, 112, 95, 80, 67, 56, 47, 39, 32, 26, 21, 16];
    H.forEach((h, k) => {
      const d = 4 + k * 1.24;
      for (const sg of [-1, 1]) {
        hex(55.4 - k * 0.5, cj + sg * d, 0.95, h);
        hex(52.8 - k * 0.35, cj + sg * d, 0.95, h * 0.92);
      }
    });
    s.box(47, cj - 4, 2, 8, 8, 128, c, conc);
    const slit = (o: number) => over(conc, strips(o, 1.5, 0.3, 14, 142, mul(c, 1.06)), win({ o, w: 0.9, z0: 34, zs: 112, k: 'p', g: 0x54646f, f: mul(c, 0.94), fw: 0.25 }));
    s.box(48, cj - 3.2, 2, 8.4, 6.4, 144, c, over(slit(cj), win({ o: cj, w: 1.3, z0: 2, zs: 15, k: 'p', g: 0x4a4036, f: mul(c, 1.08), fw: 0.4 })), slit(52.2));
    // belfry with clock faces, stepped pinnacles and the short spire
    for (const o of ['x', 'y'] as const) {
      const cu = o === 'x' ? cj : 52.2;
      const clock: Mat = (u, z) => {
        const d = Math.hypot(u - cu, (z - 129) / 2.45);
        return d > 1.9 ? -1 : d > 1.65 ? 0x7a7c78 : (Math.abs(u - cu) < 0.14 && z > 129 && z < 132.6) || (Math.abs(z - 129) < 0.35 && u > cu && u < cu + 1) ? 0x2a2a2a : 0xf6f5ef;
      };
      if (o === 'x') s.wx(56.45, cj - 3, cj + 3, 122, 136, clock);
      else s.wy(cj + 3.25, 49, 55.4, 122, 136, clock);
    }
    for (const [a, b] of [[-3.8, -2.8], [-3.8, 2.8], [3.8, -2.8], [3.8, 2.8]]) hex(52.2 + a, cj + b, 0.8, 152);
    s.ngon(52.2, cj, 146, [[3, 0], [2.4, 14], [0.4, 32]], 8, 1 / 16, (u, z) => (z < 14 && Math.abs(u) < 0.5 && z > 2 ? 0x54646f : z % 4 < 0.4 ? mul(c, 0.9) : c));
    cross(s, 52.2, cj, 177, 9, 0xb9bec0);
    // Leif Eriksson on his prow of stone
    s.box(60, cj - 1.4, 2, 3.4, 2.8, 7, 0xb08a78, 0xa07c6a);
    s.rod(61.6, cj, 9, 17, 2, 0x5f7a6e);
    s.rod(61.6, cj, 16.4, 19, 1, 0x6f8a7e);
    s.bar([62, cj - 1, 9], [62, cj - 1, 18], 0.5, 0x5f7a6e);
  });
}

export function stave(): LandmarkSprite {
  const wood = 0x6a4630;
  const roofC = 0x4f3a2b;
  return model(44, 44, (s) => {
    s.box(0, 0, 0, 44, 44, 1.6, lawn(0x6fa24a, 3), 0x7a7462);
    s.flat(37, 19, 7, 6, 1.8, paving(0xa39c8c, 1.6, 2));
    // round-ended shingles, tarred and weathered
    const sh = (seed: number): Mat => (u, z) => {
      const row = Math.floor(z / 1.8);
      const x = u * 1.7 + (row & 1) * 0.5;
      const f = z / 1.8 - row;
      const n = h2(Math.floor(x), row, seed) % 9;
      const e = Math.abs(x - Math.floor(x) - 0.5);
      return mul(roofC, f > 0.72 && e > 0.28 ? 0.6 : f < 0.2 ? 0.8 : n === 0 ? 1.12 : n < 3 ? 0.86 : 1);
    };
    const plank: Mat = (u, z) => {
      const x = u * 1.5;
      const n = h2(Math.floor(x), 2, 5) % 5;
      return mul(wood, x - Math.floor(x) < 0.2 ? 0.66 : n === 0 ? 1.12 : n === 1 ? 0.88 : (z * 0.5 + n) % 7 < 0.4 ? 0.9 : 1);
    };
    const [ci, cj] = [24, 22];
    const stone = ashlar(0x9a948a, 3, 1.6, 1.4, 0.14);
    const tier = (a: number, b: number, z: number, wallH: number, rh: number, inset: number, seed: number, layer?: Mat) => {
      s.box(ci - a, cj - b, z, 2 * a, 2 * b, wallH, wood, layer ? over(plank, layer) : plank);
      s.hip(ci - a - 1.2, cj - b - 1.2, z + wallH - 1, 2 * a + 2.4, 2 * b + 2.4, rh, inset, sh(seed));
    };
    // stone sill, open gallery, then the aisles, each under its own skirt of shingles
    s.box(ci - 14, cj - 12, 1.6, 28, 24, 2, 0xaaa498, stone);
    const gal = win({ o: 0, p: 1.7, w: 0.55, z0: 7, zs: 9.6, g: 0x2a1c14, f: mul(wood, 1.2), fw: 0.15 });
    tier(13, 11, 3.6, 10, 9, 4.4, 3, gal);
    tier(9.6, 7.6, 19, 10, 9, 3.6, 5, win({ o: 0, p: 3.2, w: 0.4, z0: 23, zs: 23.1, g: 0x2a1c14, f: mul(wood, 1.2), fw: 0.2 }));
    // tall nave with the steep main roof, ridge along X
    const w = 5.4;
    s.box(ci - 7.6, cj - w, 33, 15.2, 2 * w, 13, wood, over(plank, win({ o: cj, p: 2.6, a: cj - 4.6, b: cj + 4.6, w: 0.45, z0: 40, zs: 40.1, g: 0x2a1c14, f: mul(wood, 1.2), fw: 0.2 })), over(plank, win({ o: ci, p: 2.6, w: 0.45, z0: 40, zs: 40.1, g: 0x2a1c14, f: mul(wood, 1.2), fw: 0.2 })));
    const gableM = over(plank, (u, z) => (Math.abs(u - cj) < 0.25 || z % 6 < 0.7 ? mul(wood, 0.7) : -1));
    s.gable(ci - 7.6, cj - w, 46, 15.2, 2 * w, 28, sh(7), gableM, false, 1);
    // dragon heads rear from the gable ends, crosses stand on the lower gables
    const dragon = (i: number, j: number, z: number, d: number) => {
      const c = mul(wood, 1.12);
      s.bar([i, j, z - 1], [i + d * 1.4, j, z + 4], 1.5, c);
      s.bar([i + d * 1.4, j, z + 4], [i + d * 1.2, j, z + 7.5], 1, c);
      s.bar([i + d * 1.2, j, z + 7.5], [i + d * 2.8, j, z + 7], 1, mul(c, 1.1));
      s.bar([i + d * 1.1, j, z + 7.6], [i + d * 0.5, j, z + 9.4], 0.5, c);
    };
    dragon(ci + 8.4, cj, 73, 1);
    dragon(ci - 8.4, cj, 73, -1);
    // ridge turret in three stages
    s.box(ci - 2.6, cj - 2.6, 62, 5.2, 5.2, 18, wood, over(plank, win({ o: cj, p: 1.6, a: cj - 2.4, b: cj + 2.4, w: 0.45, z0: 72, zs: 76, g: 0x2a1c14, f: mul(wood, 1.2), fw: 0.15 })), over(plank, win({ o: ci, p: 1.6, a: ci - 2.4, b: ci + 2.4, w: 0.45, z0: 72, zs: 76, g: 0x2a1c14, f: mul(wood, 1.2), fw: 0.15 })));
    s.hip(ci - 3.6, cj - 3.6, 79, 7.2, 7.2, 8, 2, sh(9));
    s.box(ci - 1.6, cj - 1.6, 86, 3.2, 3.2, 8, wood, plank);
    s.ngon(ci, cj, 93, [[3.2, 0], [1.4, 8], [0, 32]], 4, 1 / 8, sh(11));
    s.rod(ci, cj, 124, 131, 0.5, 0x4a4036);
    s.rod(ci, cj, 128, 129.4, 2, 0x4a4036);
    // choir and its round apse at the back
    s.box(ci - 15, cj - 4, 3.6, 8, 8, 28, wood, plank);
    s.gable(ci - 16, cj - 4, 31, 9, 8, 15, sh(4), plank, false, 0.8);
    s.rev(ci - 16.4, cj, 3.6, [[4.4, 0], [4.4, 20]], (az, z) => plank(az * 28, z));
    s.rev(ci - 16.4, cj, 23, coneP(5.2, 13), (az, z) => sh(6)(az * 22, 13 - z));
    s.rev(ci - 16.4, cj, 34, [[1.4, 0], [1.4, 5], [2, 5], [0, 15]], (az, z) => (z > 5 ? sh(8)(az * 8, 15 - z) : plank(az * 9, z)));
    // west and south porches with carved portals and crossed gables
    s.box(ci + 13, cj - 3, 3.6, 3.4, 6, 11, wood, over(plank, win({ o: cj, w: 1.2, z0: 3.6, zs: 9, g: 0x24170f, f: mul(wood, 1.3), fw: 0.5 })), plank);
    s.gable(ci + 11, cj - 3.4, 14.6, 5.6, 6.8, 12, sh(5), over(plank, (u, z) => (Math.abs(u - cj) < 0.3 || Math.abs(z - 19) < 0.5 ? mul(wood, 1.25) : -1)), false, 0.6);
    cross(s, ci + 17, cj, 26, 6, mul(wood, 1.15));
    s.box(ci - 3, cj + 11, 3.6, 6, 3.4, 11, wood, plank, over(plank, win({ o: ci, w: 1.2, z0: 3.6, zs: 9, g: 0x24170f, f: mul(wood, 1.3), fw: 0.5 })));
    s.gable(ci - 3.4, cj + 9, 14.6, 6.8, 5.6, 12, sh(5), over(plank, (u, z) => (Math.abs(u - ci) < 0.3 || Math.abs(z - 19) < 0.5 ? mul(wood, 1.25) : -1)), true, 0.6);
    cross(s, ci, cj + 15, 26, 6, mul(wood, 1.15));
    for (const [i, j] of [[ci + 9.6, cj], [ci, cj + 8.6]]) {
      // small gables over the middle roof
      const y = j === cj;
      if (y) s.gable(i - 3, cj - 2.6, 29, 4.4, 5.2, 11, sh(3), plank, false, 0.6);
      else s.gable(ci - 2.6, j - 3, 29, 5.2, 4.4, 11, sh(3), plank, true, 0.6);
      cross(s, y ? i + 1.8 : i, y ? j : j + 1.8, 40, 5, mul(wood, 1.15));
    }
    // churchyard: leaning stones and a dry wall
    for (const [i, j, h] of [[6, 38, 5], [11, 40, 4], [17, 41, 5.4], [35, 38, 4.6], [40, 34, 5], [40, 10, 4.4], [39, 5, 5]]) s.box(i, j, 1.6, 0.8, 1.7, h, 0xb0aaa0, ashlar(0x9f998e, i, 9, 9));
    for (let k = 0; k < 42; k += 2) s.box(k, 42.6, 1.6, 1.9, 1.2, 2.4 + (h2(k, 3) % 3) * 0.4, 0xa8a296, stone);
    tree(s, 5, 8, 1.6, 3, 0x4f7a3c, 3);
  });
}

/** Gothic landmarks by key. */
export function gothic(p: Params): LandmarkSprite | null {
  const f: Record<string, (q: Params) => LandmarkSprite> = {
    notreDame, cologne, milan, westminster, stephansdom, grandPlace, marienplatz, santiagoCompostela: santiago, notreDameMontreal: montreal, ottawaParliament: ottawa,
  };
  return f[String(p.k)]?.(p) ?? null;
}
