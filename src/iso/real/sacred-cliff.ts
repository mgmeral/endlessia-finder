/** Holy places on rock faces: Sumela, the Hanging Temple, Tiger's Nest and the gorge church of Las Lajas. */
import { type LandmarkSprite, type Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  Scene, ashlar, band, cross, finial, model, mix, mul, noise, over, paving, pinnacle, plain, rose, seams, spire, strips, tiles, tree, win,
  type Mat,
} from './sacred-kit';

type Depth = (i: number, z: number) => number;

/** Broken rock: fractured blocks over broad bulges around the given profile. */
const rough = (base: Depth, seed: number, amp = 1): Depth => (i, z) =>
  base(i, z) + amp * ((noise(i / 11, z / 46, seed) - 0.5) * 5 + (noise(i / 3.4 + z / 60, z / 15, seed + 1) - 0.5) * 2.6 + (noise(i / 1.3, z / 4, seed + 2) - 0.5) * 0.9);

/** Keep the rock within the footprint. */
const inside = (d: Depth, j: number): Depth => (i, z) => Math.min(j, d(i, z));

/** Stone colour with strata, dark cracks and water stains; grass settles where the rock lies flat. */
const stone = (c: number, dark: number, seed: number, strata: number, grass = -1) => (i: number, z: number, flat: number): number => {
  if (grass >= 0 && flat > 0.62 && noise(i / 2, z / 6, seed + 7) > 0.4) return mul(grass, 0.8 + 0.4 * noise(i * 2, z, seed));
  const n = noise(i / 6, z / 20, seed + 3) * 0.6 + noise(i * 1.2, z / 3, seed + 4) * 0.4;
  let q = mix(dark, c, Math.min(1, Math.max(0, Math.round((n * 1.5 - 0.1) * 6) / 6)));
  if (strata && (z + noise(i / 14, z / 40, seed + 5) * 16) % strata < 1.1) q = mul(q, 0.8);
  if (noise(i / 1.8, z / 34, seed + 6) > 0.8) q = mul(q, 0.82);
  if (Math.abs(noise(i / 2.4 + z / 40, z / 60, seed + 8) - 0.5) < 0.03 && noise(i / 5, z / 12, seed + 9) > 0.5) q = mul(q, 0.7);
  return q;
};

function conifer(s: Scene, i: number, j: number, z: number, r: number, h: number, seed: number, c = 0x3f6f42) {
  const t = mul(c, 0.86 + (h2(seed, 5) % 5) * 0.07);
  s.rod(i, j, z, z + h * 0.3, 1, 0x4a3526);
  for (let k = 0; k < 3; k++)
    s.rev(i, j, z + h * (0.16 + k * 0.24), [[r * (1 - k * 0.24), 0], [0, h * 0.4]], (az, y) => mul(t, h2(Math.floor(az * r * 9), Math.floor(y / 1.4), seed + k) % 5 < 2 ? 0.76 : 1.04));
}

/** The massif between i0 and i1: rough face, its cut end on +X, and the grassy top. */
function massif(s: Scene, i0: number, i1: number, d: Depth, top: Depth, mat: (i: number, z: number, flat: number) => number, grass: number) {
  const z1 = (i: number) => top(i, 0);
  const e = i1 - 0.1;
  s.relief(i0, i1, 0, z1, d, mat);
  // the end wall is fractured too: ledges catch grass, clefts go dark
  s.wx(e, 0, 32, 0, 215, (j, z) => {
    if (z > z1(e) || j > d(e, z)) return -1;
    const k = noise(j / 2.6 + z / 70, z / 26, 51) - noise(j / 2.6 + z / 70 + 0.25, z / 26, 51);
    return mul(mat(j * 1.1 + 60, z, noise(j / 4, z / 9, 52) * 0.75), 0.9 + Math.round(k * 8) / 14);
  });
  const g = (x: number, y: number) => mul(grass, 0.84 + 0.3 * noise(x * 1.6, y * 1.6, 3));
  for (let i = i0; i < i1; i += 2) {
    const n = Math.min(i1, i + 2);
    s.poly([[i, 0, z1(i)], [n, 0, z1(n)], [n, d(n, z1(n)), z1(n)], [i, d(i, z1(i)), z1(i)]], g, 0);
  }
}

export function sumela(p: Params): LandmarkSprite {
  if (p.style === 'chinese' || p.k === 'hangingTemple') return hangingTemple();
  if (p.k === 'tigersNest') return tigersNest();
  return model(110, 30, (s) => {
    // a forested foot, a ledge with an overhang, then the sheer face
    const base: Depth = (i, z) => {
      if (z < 78) return 16 + ((78 - z) / 78) * 9;
      const in0 = Math.min(1, Math.max(0, Math.min(i - 12, 102 - i) / 9));
      const v = Math.max(0, 1 - Math.abs(z - 104) / 34);
      return 14.5 - in0 * 5 * Math.min(1, v * 1.8) - Math.max(0, z - 150) * 0.05;
    };
    const d = inside(rough(base, 11), 29.5);
    const top: Depth = (i) => 186 + noise(i / 13, 1, 4) * 20;
    massif(s, 0, 110, d, top, stone(0xa79f92, 0x6f6a62, 5, 0, 0x5f8a44), 0x5f8a44);
    const cream = 0xe9dfca;
    const roof = 0xb4563a;
    const wallS = ashlar(0xb7a88e, 4, 2.6, 2, 0.14);
    // retaining wall carrying the terrace
    s.box(17, 10, 62, 74, 11, 20, paving(0xc0b196, 2, 2), wallS, over(wallS, win({ o: 24, p: 9, w: 0.6, z0: 68, zs: 72, g: 0x3d342a })));
    // monks' cells: tall plastered houses with rows of small windows under tiled roofs
    const house = (i: number, w: number, z: number, h: number, j1: number, n: number, seed: number, c = cream) => {
      const rows: Mat[] = [];
      for (let k = 0; k < n; k++) rows.push(win({ o: i + 1.8, p: 2.9, a: i + 0.5, b: i + w - 0.3, w: 0.52, z0: z + 5 + (k * (h - 8)) / n, zs: z + 8.6 + (k * (h - 8)) / n, k: k === n - 1 ? 'r' : 'q', g: 0x3d3833, f: mul(c, 0.8), fw: 0.18 }));
      const f = over(plain(c, seed, 0.06), (u, y) => (noise(u / 2.4, y / 9, seed) > 0.8 ? mul(0xc7b596, 0.98) : -1), ...rows, (u, y) => (y < z + 3 ? wallS(u, y) : -1), band(z + h - 1.4, z + h, mul(c, 1.05)));
      s.box(i, 9, z, w, j1 - 9, h, roof, over(plain(c, seed, 0.05), win({ o: j1 - 3, p: 4, w: 0.5, z0: z + h - 9, zs: z + h - 6, k: 'q', g: 0x3d3833 })), f);
      s.gable(i, 9, z + h, w, j1 - 9, 8, tiles(roof, seed), plain(c, seed), false, 0.7);
    };
    house(21, 11, 82, 30, 19, 3, 3);
    house(32, 22, 82, 46, 20, 5, 4);
    house(54, 13, 82, 34, 19.4, 3, 5, mul(0xd8c8aa, 1));
    house(67, 17, 82, 42, 20, 4, 6);
    house(84, 7, 82, 24, 18.6, 2, 7);
    s.rev(61, 21, 82, [[2.6, 0], [2.6, 10]], (az, z) => wallS(az * 16, z)); // rock church apse with a small dome
    s.rev(61, 21, 92, [[3, 0], [0, 8]], tiles(roof, 3));
    cross(s, 61, 21, 100, 5);
    // balcony of timber on the big house
    s.box(38, 20, 106, 10, 1.6, 1.2, 0x8a6444, 0x6f4e34);
    for (let i = 38.3; i < 48; i += 1.6) s.rod(i, 21.4, 107, 111, 0.5, 0x6f4e34);
    s.bar([38, 21.4, 111], [48, 21.4, 111], 0.5, 0x8a6444);
    // aqueduct leaning on the rock beside the gate
    s.box(91, 14, 58, 17, 4, 42, 0xb7a88e, wallS, over(wallS, win({ o: 95, p: 5.4, w: 1.9, z0: 62, zs: 84, g: 0x5a5146, f: 0xcdbfa4, fw: 0.4 }), band(98, 100, 0xcdbfa4)));
    // the long stair up to the gate
    for (let k = 0; k < 19; k++) s.box(1 + k, 17.4, 40 + k * 2.3, 1.2, 3.6, 3, 0xcdbfa4, 0x9d907a);
    s.bar([1, 21, 46], [20, 21, 89], 0.5, 0x6f4e34);
    // Altındere forest
    for (let k = 0; k < 74; k++) {
      const i = 1 + (h2(k, 1) % 1080) / 10;
      const z = 2 + (h2(k, 2) % 50);
      if (i < 21 && z > 34) continue;
      conifer(s, i, d(i, z) + 0.6, z, 1.5 + (h2(k, 3) % 6) * 0.14, 14 + (h2(k, 4) % 8), k);
    }
    for (let k = 0; k < 26; k++) {
      const i = 2 + (h2(k, 6) % 1060) / 10;
      conifer(s, i, 3 + (h2(k, 7) % 8), top(i, 0) - 2, 1.4, 13 + (h2(k, 8) % 5), k + 90);
    }
  });
}

/** Xuankong Si: halls on beams and thin red posts under a hollowed cliff. */
function hangingTemple(): LandmarkSprite {
  return model(110, 30, (s) => {
    const base: Depth = (_, z) => (z < 34 ? 24 - z * 0.12 : z < 40 ? 20 - (z - 34) * 1.6 : 10.5 + ((z - 105) / 100) ** 2 * 11);
    const d = inside(rough(base, 23, 0.8), 29.5);
    const top: Depth = (i) => 190 + noise(i / 12, 1, 9) * 14;
    massif(s, 0, 110, d, top, stone(0xcbae82, 0x8d7452, 7, 13, 0x8a9455), 0x8a9455);
    const red = 0xa63a2c;
    const post = 0x7e2f22;
    const tile = 0x5f6a62;
    const J = 18.4;
    /** One hall: plank gallery, red posts and lattice, flying-eaved roof; `n` storeys. */
    const hall = (i: number, w: number, z: number, n: number, j1 = J) => {
      for (let k = 0; k <= 4; k++) s.rod(i + 0.6 + ((w - 1.2) * k) / 4, j1 + 0.6, 36, z, 0.5, k & 1 ? 0x8a4a34 : post);
      let y = z;
      for (let t = 0; t < n; t++) {
        const b = j1 - t * 1.1;
        const u0 = i + t * 0.9;
        const w1 = w - t * 1.8;
        s.box(u0 - 0.4, 7, y, w1 + 0.8, b + 1.6 - 7, 1.4, 0xa07a54, 0x7a5638);
        for (let q = u0 - 0.2; q < u0 + w1 + 0.6; q += 1.3) s.rod(q, b + 1.4, y + 1.4, y + 5, 0.5, red);
        s.bar([u0 - 0.4, b + 1.4, y + 5], [u0 + w1 + 0.4, b + 1.4, y + 5], 0.5, 0xc85a44);
        const f: Mat = (u, v) => {
          const x = (u - u0) / (w1 / Math.max(3, Math.round(w1 / 3)));
          const e = Math.abs(x - Math.floor(x) - 0.5);
          const r = v - y - 1.4;
          if (e > 0.4) return e > 0.45 ? red : mul(red, 0.75);
          if (r > 11) return Math.floor(u * 2) & 1 ? 0x3f7f8a : 0xd9b45a;
          if (r < 4) return mul(red, 0.85);
          return (Math.floor(u * 4) + Math.floor(v)) & 1 ? 0xd9b98a : 0x6a4030;
        };
        s.box(u0, 7, y + 1.4, w1, b - 7, 13.4, tile, f, f);
        y += 14.8;
        // eaves sweep up at the corners
        s.gable(u0 - 1, 7, y, w1 + 2, b + 1.4 - 7, t === n - 1 ? 9 : 4, tiles(tile, t + i, 1.7), over(red, (u, v) => (v < y + 1 ? 0xd9b45a : -1)), false, 0.9);
        for (const q of [u0 - 1.8, u0 + w1 + 1.8]) s.bar([q, b + 2.2, y - 0.6], [q + (q > i + w / 2 ? 0.8 : -0.8), b + 2.8, y + 2.2], 1, mul(tile, 1.12));
        if (t < n - 1) y += 1.4;
      }
      s.bar([i, (7 + j1) / 2 + 0.7, y + 9.4], [i + w, (7 + j1) / 2 + 0.7, y + 9.4], 1, 0xc9a24a);
      for (const q of [i + 0.2, i + w - 0.2]) s.rod(q, (7 + j1) / 2 + 0.7, y + 9, y + 12, 1, 0xc9a24a);
    };
    // brick gatehouse on the rock at the near end, then the two great pavilions and the bridge halls
    const brick = ashlar(0xa89c88, 4, 2, 2, 0.1);
    s.box(3, 8, 36, 12, 13, 30, 0x9a8e7a, brick, over(brick, win({ o: 9, w: 1.4, z0: 36, zs: 46, g: 0x3a2a20, f: 0xc9bda6, fw: 0.4 })));
    hall(4, 10, 66, 1, 19);
    hall(20, 13, 74, 2);
    hall(36, 9, 82, 1);
    hall(49, 15, 80, 3);
    hall(68, 9, 92, 1);
    hall(81, 15, 86, 3);
    // plank walks between them, with rails
    for (const [a, b, z0, z1] of [[14, 20, 70, 75], [33, 36, 76, 83], [45, 49, 83, 81], [64, 68, 82, 93], [77, 81, 93, 87]]) {
      s.poly([[a, 14, z0], [b, 14, z1], [b, J, z1], [a, J, z0]], 0xa07a54);
      s.bar([a, J, z0], [b, J, z1], 1, 0x7a5638);
      s.bar([a, J, z0 + 4], [b, J, z1 + 4], 0.5, 0xc85a44);
      for (let k = 0; k <= 3; k++) {
        const t = k / 3;
        s.rod(a + (b - a) * t, J, z0 + (z1 - z0) * t, z0 + (z1 - z0) * t + 4, 0.5, red);
      }
    }
    // stair at the foot, scrub on the ledges
    for (let k = 0; k < 14; k++) s.box(14 + k, 20.6, 2 + (13 - k) * 2.5, 1.2, 4, 2.6, 0xc4b394, 0x978769);
    for (let k = 0; k < 40; k++) {
      const i = 2 + (h2(k, 1) % 1060) / 10;
      const z = k < 26 ? 1 + (h2(k, 2) % 24) : top(i, 0) - 1;
      if (i < 30 && k < 26) continue;
      tree(s, i, k < 26 ? d(i, z) + 0.6 : 3 + (h2(k, 4) % 8), z, 1 + (h2(k, 3) % 5) * 0.22, k & 1 ? 0x7f8f4a : 0x64803f, k);
    }
  });
}

/** Paro Taktsang: white, red-banded temples with gilt roofs on a black-streaked precipice. */
function tigersNest(): LandmarkSprite {
  return model(110, 30, (s) => {
    const base: Depth = (i, z) => {
      const ledge = 74 + i * 0.16;
      const t = Math.min(1, Math.max(0, (z - ledge) / 9));
      return (19 + Math.max(0, 1 - z / ledge) * 5) * (1 - t) + (13 + ((z - 130) / 80) * 1.4) * t;
    };
    const d = inside(rough(base, 37, 1.1), 29.5);
    const top: Depth = (i) => 184 + noise(i / 15, 1, 6) * 20;
    const rock = stone(0xa99a88, 0x5a544e, 9, 0, 0x5d7f45);
    massif(s, 0, 110, d, top, (i, z, f) => {
      const k = noise(i / 1.6, z / 70, 41);
      const c = rock(i, z, f);
      return k > 0.72 ? mul(c, 0.7) : k < 0.2 ? mix(c, 0xc98f5a, 0.35) : c;
    }, 0x5d7f45);
    const white = 0xf2ede2;
    const maroon = 0x8a3328;
    const gold = 0xe2ae3a;
    const temple = (i: number, w: number, z: number, h: number, j1: number, tiers: number, seed: number) => {
      // battered walls, black trefoil windows, the dark red khemar band under the eaves
      const f: Mat = over(plain(white, seed, 0.04), win({ o: i + 2.4, p: 3.6, a: i + 0.6, b: i + w - 0.4, w: 0.72, z0: z + h * 0.52, zs: z + h * 0.68, k: 'q', g: 0x2f2620, f: 0xb5532f, fw: 0.3 }), win({ o: i + 2.4, p: 3.6, a: i + 0.6, b: i + w - 0.4, w: 0.4, z0: z + h * 0.22, zs: z + h * 0.32, k: 'q', g: 0x2f2620, f: 0x6a3a28, fw: 0.18 }), band(z + h * 0.8, z + h * 0.94, maroon), (u, y) => {
        const q = u - i - 1.8;
        return y > z + h * 0.8 && y < z + h * 0.94 && Math.hypot(q - Math.round(q / 3.6) * 3.6, (y - z - h * 0.87) / 2.45) < 0.55 ? gold : -1;
      });
      s.box(i, 9, z, w, j1 - 9, h, white, over(plain(white, seed, 0.04), win({ o: j1 - 3, w: 0.7, z0: z + h * 0.5, zs: z + h * 0.66, k: 'q', g: 0x2f2620, f: 0xb5532f, fw: 0.3 }), band(z + h * 0.8, z + h * 0.94, maroon)), f);
      let y = z + h;
      let [u0, w1, b0, b1] = [i, w, 9, j1];
      for (let t = 0; t < tiers; t++) {
        const last = t === tiers - 1;
        s.box(u0 + 0.6, b0 + 0.4, y, w1 - 1.2, b1 - b0 - 1, 2.4, 0x7a4a2a, 0x9a5a34);
        s.hip(u0 - 1.4, b0 - 0.6, y + 2.2, w1 + 2.8, b1 - b0 + 2, last ? 6 : 3, last ? (b1 - b0) / 2 : 2.4, tiles(gold, seed + t, 2), gold);
        y += last ? 8 : 5;
        u0 += 2.6;
        w1 -= 5.2;
        b0 += 1.6;
        b1 -= 2;
        if (!last) s.box(u0, b0, y - 1, w1, b1 - b0, 5, gold, over(maroon, win({ o: u0 + 1.4, p: 2, w: 0.45, z0: y, zs: y + 2.6, k: 'q', g: 0xe9c98a })));
        if (!last) y += 4;
      }
      finial(s, i + w / 2, (9 + j1) / 2 + 0.4, y, 5, mul(gold, 1.1));
    };
    // stone footings rooted in the cliff
    const foot = ashlar(0xd8cfbe, 5, 2.4, 2, 0.1);
    for (const [i, w, z, h] of [[21, 15, 64, 18], [37, 19, 66, 26], [57, 15, 74, 26], [74, 14, 72, 14]]) s.box(i, 10, z, w, 10, h, 0xcbbfa8, foot);
    temple(21.5, 14, 82, 28, 19.6, 1, 3);
    temple(37.5, 18, 92, 34, 20, 2, 4);
    temple(57.5, 14, 100, 27, 19.4, 2, 5);
    temple(74.5, 13, 86, 24, 19.6, 1, 6);
    temple(44, 11, 140, 18, 16.4, 1, 7);
    // stair cut along the face, waterfall and its little bridge
    for (let k = 0; k < 18; k++) s.box(105 - k * 0.98, 18.6, 46 + k * 2.3, 1.2, 3.4, 3, 0xcfc4b0, 0x9c907c);
    for (let z = 4; z < 180; z += 1) {
      const n = h2(z, 3) % 4;
      s.wy(d(98, z) + 1, 97.2 + n * 0.1, 99.2 + n * 0.12 + (180 - z) * 0.006, z, z + 1.2, (u, y) => (h2(Math.floor(u * 4), Math.floor(y / 5), 2) % 4 ? 0xeef6fa : 0xbcd8e4));
    }
    // prayer flags strung over the gorge
    const col = [0x3f78c0, 0xf4f1ea, 0xc93f36, 0x3f9a58, 0xeebf3a];
    for (const [a, b, za, zb] of [[4, 22, 126, 112], [108, 88, 138, 112], [14, 40, 150, 132]])
      for (let k = 0; k <= 34; k++) {
        const t = k / 34;
        const i = a + (b - a) * t;
        const j = d(a, za) * (1 - t) + 20 * t;
        const z = za + (zb - za) * t - Math.sin(t * Math.PI) * 9;
        s.rod(i, j, z, z + 0.6, 0.5, 0xd8d0c0);
        if (k % 2) s.rod(i, j, z - 2.6, z, 1.5, col[((k - 1) / 2) % 5]);
      }
    for (let k = 0; k < 62; k++) {
      const i = 1 + (h2(k, 1) % 1080) / 10;
      const z = 2 + (h2(k, 2) % 44);
      if (i > 94 && i < 102) continue;
      conifer(s, i, d(i, z) + 0.6, z, 1.3 + (h2(k, 3) % 6) * 0.14, 12 + (h2(k, 4) % 8), k, 0x44693f);
    }
    for (let k = 0; k < 24; k++) {
      const i = 2 + (h2(k, 6) % 1060) / 10;
      conifer(s, i, 3 + (h2(k, 7) % 8), top(i, 0) - 2, 1.3, 12 + (h2(k, 8) % 5), k + 90, 0x44693f);
    }
  });
}

/** Las Lajas: a neo-gothic basilica standing on a two-arched bridge across the Guáitara gorge. */
export function lasLajas(): LandmarkSprite {
  const c = 0x9fa3a6;
  const w = 0xeceae2;
  return model(128, 22, (s) => {
    // river between boulders
    s.flat(26, 0, 78, 22, 1, (i, j) => {
      const n = noise(i / 1.6 + noise(j / 4, i / 6, 2) * 2, j / 7, 5);
      return n > 0.86 ? 0xeef6fa : n > 0.72 ? 0x64a8ce : n > 0.3 ? 0x1f659c : 0x1a578c;
    });
    const rockM = stone(0x8f8a78, 0x57564a, 13, 0, 0x5c8a44);
    const green = (i: number, z: number, f: number) => {
      const n = noise(i / 2.4, z / 6, 21) * 0.55 + noise(i / 0.7, z / 1.8, 22) * 0.45 + f * 0.2;
      return n > 0.6 ? mul([0x46713a, 0x55823f, 0x6b9a4a][Math.min(2, Math.floor((n - 0.6) * 18))], 1) : rockM(i, z, f);
    };
    const rimL: Depth = (i) => 108 + noise(i / 7, 1, 4) * 26;
    const rimR: Depth = (i) => 60 + noise(i / 7, 1, 8) * 5;
    massif(s, 0, 26, inside(rough((_, z) => 18.6 + (1 - z / 130) * 1.4, 31, 0.7), 21.9), rimL, green, 0x6a9a4a);
    massif(s, 104, 128, inside(rough(() => 19.4, 33, 0.6), 21.9), rimR, green, 0x6a9a4a);
    // the bridge: two tall arches on tapering piers
    const st = ashlar(c, 4, 3, 2.4, 0.1);
    const [Z, H] = [52, 60];
    const arches = [[28, 58], [66, 98]] as const;
    const open = (u: number, z: number, g = 0) => arches.some(([a, b]) => {
      const r = (b - a) / 2 + g;
      const x = Math.abs(u - (a + b) / 2);
      const spring = Z - 6 - (r - g) * 1.9;
      return x < r && (z < spring || (z - spring) / 1.9 < Math.sqrt(r * r - x * x));
    });
    for (const j of [5, 18]) s.wy(j, 24, 105, 0, H, (u, z) => (open(u, z) ? -1 : open(u, z, 1) ? mul(w, j < 9 ? 0.7 : 0.96) : z > H - 2 ? w : j < 9 ? mul(st(u, z), 0.78) : st(u, z)));
    for (const [a, b] of arches) {
      s.wx(a, 5, 18, 0, 46, (u, z) => mul(st(u, z), 0.8));
      const r = (b - a) / 2;
      const m = (a + b) / 2;
      for (let k = 0; k < 24; k++) {
        const [p, q] = [(k / 24) * Math.PI, ((k + 1) / 24) * Math.PI];
        const at = (t: number): [number, number] => [m - Math.cos(t) * r, Z - 6 - r * 1.9 + Math.sin(t) * r * 1.9];
        const [i0, z0] = at(p);
        const [i1, z1] = at(q);
        if (i0 < m) s.poly([[i0, 5, z0], [i0, 18, z0], [i1, 18, z1], [i1, 5, z1]], mul(c, 0.7));
      }
    }
    s.box(59, 17.8, 0, 6, 1.6, H - 8, w, st, over(st, strips(62, 5, 0.5, 0, 52, w)));
    s.box(24, 4.6, H, 82, 14, 2, paving(0xcfcabd, 2, 2), w, over(c, band(H, H + 2, w)));
    for (let i = 82; i < 105; i += 1.3) s.rod(i, 18.4, H + 2, H + 6, 0.5, w);
    s.bar([82, 18.4, H + 6], [105, 18.4, H + 6], 0.5, w);
    // the church: grey stone edged in white, buttresses, lancets, crocketed pinnacles
    const z0 = H + 2;
    const cj = 11.5;
    const side = over(st, win({ o: 33, p: 6, w: 1.5, z0: z0 + 6, zs: z0 + 20, k: 'p', g: 0x34507a, f: w, fw: 0.45, bars: true }), band(z0, z0 + 3, mul(c, 0.8)), band(z0 + 32, z0 + 34, w));
    s.box(30, cj - 6, z0, 46, 12, 34, 0x6f7f8c, side);
    s.gable(30, cj - 6, z0 + 34, 46, 12, 17, over(tiles(0x74848f, 3), (u, z) => (Math.floor(u / 3) % 2 && z % 8 < 2 ? 0xdfe3e4 : -1)), st, false, 0.3);
    for (let i = 36; i < 74; i += 6) {
      s.box(i - 0.7, cj + 6, z0, 1.4, 1.5, 36, w, mul(w, 0.98), over(st, strips(i, 9, 0.35, z0, z0 + 36, w)));
      pinnacle(s, i, cj + 6.6, z0 + 36, 14, 0.8, w);
    }
    // transept gable and the tall flèche over the crossing
    s.box(46, cj - 7, z0, 8, 14.4, 38, 0x6f7f8c, st, over(st, win({ o: 50, w: 2, z0: z0 + 6, zs: z0 + 20, k: 'p', g: 0x34507a, f: w, fw: 0.5, bars: true }), strips(54, 8, 0.6, z0, z0 + 38, w)));
    s.gable(46, cj - 7, z0 + 38, 8, 14.4, 13, tiles(0x74848f, 3), over(st, rose(50, z0 + 42, 1.3, w)), true, 0.2);
    for (const i of [46, 54]) pinnacle(s, i, cj + 7.2, z0 + 38, 18, 0.9, w);
    s.ngon(50, cj, z0 + 48, [[2.4, 0], [2.4, 16]], 8, 1 / 16, over(st, win({ o: 0, w: 0.5, z0: 2, zs: 10, k: 'p', g: 0x34406a, f: w, fw: 0.2 })));
    spire(s, 50, cj, z0 + 64, 2.5, 34, mul(w, 0.97));
    cross(s, 50, cj, z0 + 97, 6);
    // west front on the bridge plaza: gabled centre between two spired towers
    const front = over(st, win({ o: cj, w: 1.7, z0, zs: z0 + 10, k: 'p', g: 0x5a3a28, f: w, fw: 0.7 }), rose(cj, z0 + 30, 2, w), band(z0 + 18, z0 + 19.6, w), band(z0 + 40, z0 + 42, w));
    s.box(74, cj - 4, z0, 4, 8, 42, w, front, st);
    s.gable(74, cj - 4, z0 + 42, 4.2, 8, 17, seams(0x74848f, 1.6), over(st, win({ o: cj, w: 0.8, z0: z0 + 45, zs: z0 + 49, k: 'p', g: 0x34507a, f: w }), (u, z) => (Math.abs(u - cj) > (z0 + 59 - z) * 0.235 - 0.6 ? w : -1)), false, 0.1);
    cross(s, 78, cj, z0 + 58, 6);
    for (const j of [cj - 5.4, cj + 5.4]) {
      const f = (o: number): Mat => over(st, win({ o, w: 0.8, z0: z0 + 7, zs: z0 + 14, k: 'p', g: 0x34507a, f: w, fw: 0.3 }), win({ o, w: 0.8, z0: z0 + 25, zs: z0 + 34, k: 'p', g: 0x34507a, f: w, fw: 0.3 }), win({ o, w: 0.9, z0: z0 + 47, zs: z0 + 56, k: 'p', g: 0x33383c, f: w, fw: 0.3 }), strips(o + 2, 4, 0.36, z0, z0 + 64, w), band(z0 + 18, z0 + 19.6, w), band(z0 + 40, z0 + 41.6, w), band(z0 + 61, z0 + 64, w));
      s.box(73.4, j - 2.3, z0, 4.6, 4.6, 64, w, f(j), f(75.7));
      for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) pinnacle(s, 75.7 + a, j + b, z0 + 64, 12, 0.65, w);
      spire(s, 75.7, j, z0 + 64, 2.1, 30, mul(w, 0.97));
      cross(s, 75.7, j, z0 + 93, 5);
    }
    // angels and lamps along the plaza
    for (const i of [85, 92, 99]) for (const j of [6.4, 17]) {
      s.box(i - 0.6, j - 0.6, z0, 1.2, 1.2, 4, w, mul(w, 0.9));
      s.rod(i, j, z0 + 4, z0 + 9, 1.5, w);
      s.bar([i - 0.9, j + 0.9, z0 + 9], [i + 0.9, j - 0.9, z0 + 9], 1, mul(w, 0.92));
    }
    // thread of a waterfall and the woods on either rim
    for (let z = 2; z < 100; z++) s.wx(26.5 + (100 - z) * 0.01, 19 - (h2(z, 1) % 2) * 0.12, 20 + (100 - z) * 0.008, z, z + 1.2, (u, y) => (h2(Math.floor(u * 4), Math.floor(y / 4), 2) % 3 ? 0xf0f8fa : 0xb9d6de));
    for (let k = 0; k < 40; k++) {
      const left = k < 22;
      const i = left ? 1 + (h2(k, 1) % 230) / 10 : 107 + (h2(k, 1) % 200) / 10;
      const j = 1.5 + (h2(k, 2) % 170) / 10;
      if (!left && j > 7 && j < 15) continue;
      tree(s, i, j, (left ? rimL : rimR)(i, 0) - 1, 1.5 + (h2(k, 3) % 5) * 0.25, [0x4f7f3c, 0x639447, 0x44713a][k % 3], k);
    }
    for (let k = 0; k < 16; k++) {
      const i = 28 + (h2(k, 4) % 740) / 10;
      const j = 12 + (h2(k, 5) % 90) / 10;
      s.rev(i, j, 0.5, [[1.3, 0], [1.1, 1.4], [0, 2.8]], (az, z) => (z > 1.6 ? 0x7f9468 : az * 9 % 1 < 0.3 ? 0x77766c : 0x8f8d82));
    }
  });
}
