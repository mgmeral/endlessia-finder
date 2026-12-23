/**
 * Part C, temples of South and South-East Asia: Wat Pho, Doi Suthep, the Golden Rock, Mahabodhi,
 * the Temple of the Tooth, Meenakshi, Konark, Khajuraho, Bhaktapur, Punakha Dzong.
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, ashlar, bay, beast, bird, block, boulder, brick, bumps, bush, cells, chedi, clamp, crowd, cupola, cutTop, facade, fbm, field, finial, flowerTree,
  lotus, nz, opening, palm, pave, person, pick, pine, planks, plaster, prayerFlags, rocky, roof, scene, shade, sculpt, shadow, skiff, skyline, solid, st,
  tree, turf, vn, wat, type Limb, type Paint, type Sc, type XY, still,
} from './c-kit';

const SAFFRON = ['#e07a28', '#c8602a', '#e8902e', '#f1ece0', '#b84a34'];
const forest = (a: string, b: string) => (i: number, j: number, z: number) => shade(fbm(i / 6, j / 6, 3) > 0.5 ? a : b, 0.78 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.44);

// ================================================================= Buddhist temples

/** Thai roof: stacked gables of glazed tile with a contrasting border and gilded chofa horns. */
function thaiRoof(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, c: string, hem: string, n = 3) {
  for (let k = 0; k < n; k++) {
    const y = z + k * 3.4;
    const i0 = i - (n - 1 - k) * 0.2 + k * 4;
    const w = a - k * 8;
    roof(s, i0, j, y, w, b, h, c, { kind: 'gable', gable: '#c8902a', ridge: '#e8b83a', hem, along: 'i', sag: 0.3 });
    for (const u of [0, w]) {
      const q = s.q(i0 + u, j + b / 2, y + h);
      const d = u ? 1 : -1;
      line(s.ctx, q.x, q.y, q.x + d * 1.5, q.y - 5, '#e8b83a', 1.2);
      line(s.ctx, q.x + d * 1.5, q.y - 5, q.x + d * 3.5, q.y - 8, '#f2d060', 0.7);
      const g = s.q(i0 + u, j + b, y);
      line(s.ctx, g.x, g.y, g.x + d * 2.5, g.y - 3, '#e8b83a', 0.8);
    }
  }
}

function watPho(s: Sc) {
  const { ctx, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => pave('#d6cdb9', k, l, 5, 5));
  // viharn of the Reclining Buddha: white piers, black-and-gold shutters; open bays show the giant figure
  still(s, 58, 'viharn', [-18, 6, 120, 42, 74], (ctx) => {
    shadow(s, 10, 12, 88, 30, 30);
    block(s, 8, 10, 0, 92, 34, 3, (u, z) => (z > 2.2 ? '#efe9dc' : ashlar('#c9c0ac', 2, 2)(u, z)), '#ded6c4');
    // inside: painted back wall, red floor, gilded plinth
    block(s, 14, 18, 3, 80, 8, 34, (u, z) => {
      const d = bay(u, 80, 8);
      if (Math.abs(d) > 3.5) return Math.floor(z * 1.4) % 3 ? '#a8842e' : '#8a3226';
      return h2(Math.floor(u * 2), Math.floor(z * 1.5), 7) % 9 === 0 ? '#b98a3a' : z < 5 ? '#5a2a20' : '#74342a';
    });
    block(s, 14, 26, 3, 80, 13.8, 0.3, () => '#5a2a20', '#8a4a38');
    block(s, 20, 30, 3.3, 68, 8.6, 3, (u, z) => (z > 2.3 || z < 0.6 ? '#e8bc48' : Math.abs(bay(u, 68, 2.4)) < 0.7 ? '#a8382c' : '#c8962e'), '#8a5a2a');
    // the 46 m Buddha, all gold, lying on the right side with the head propped on one hand
    const q = s.q(23, 38, 6);
    const robe = '#e2a92e';
    const fig: Limb[] = [
      [6, 4, 22, 4, 4, 4, -9, '#9a3a30'], [8, 10, 19, 10, 3.2, 3.2, -9, '#b8483a'],
      [28, 14.5, 46, 12.5, 11, 9.6, 0, robe], [46, 12, 62, 11.4, 9.4, 10, 0, robe], [62, 11.4, 94, 8.4, 10, 6.6, 0, robe], [94, 8.4, 108, 7, 6.6, 5.6, 0, robe],
      [108, 6.6, 113, 6.4, 4.4, 4.2, 0], [113, 5, 114, 12, 3.4, 2.8, 2],
      [19, 19, 25, 17, 4, 5, 1], [14, 24, 15, 23, 6.6, 6, 4], [12, 27.4, 13.4, 27.8, 6, 5.6, 1, '#8a682c'], [8.6, 32, 8, 33, 3.2, 2.4, 0, '#8a682c'], [7, 34.5, 5.6, 38, 1.3, 0.4, 1, '#f6dc7a'],
      [26, 9, 15, 5, 4, 3.4, 7], [15, 5, 12.6, 16, 3.2, 2.6, 8], [12.6, 16, 12.4, 20, 2.6, 2, 9],
      [33, 22, 50, 21, 4, 3.4, 7], [50, 21, 67, 18.4, 3.2, 2.4, 7], [67, 18.4, 75, 17, 2.4, 1.2, 7],
    ];
    sculpt(ctx, q.x, q.y, fig, '#f2c24a', 1, 0.5);
    const at = (u: number, v: number): XY => [q.x + u, q.y + u / 2 - v];
    // face, robe folds, mother-of-pearl soles
    line(ctx, ...at(11.6, 23.6), ...at(13.6, 23.2), '#5a3c14', 0.8);
    line(ctx, ...at(16, 23.4), ...at(18, 24), '#5a3c14', 0.8);
    line(ctx, ...at(15, 23), ...at(15.4, 21.2), '#b07c20', 0.6);
    line(ctx, ...at(13.8, 19.8), ...at(16.6, 20), '#8a4a20', 0.8);
    for (let k = 0; k < 9; k++) for (let t = 0; t < 1; t += 0.04) {
      const u = 38 + k * 7.6 + t * 9;
      const top = u < 62 ? 21 : 21 - (u - 62) * 0.2;
      px(ctx, ...at(u, top * (1 - t * 0.86) - 2), 0.5, 1, k % 2 ? '#b57f1c' : '#fbe08a');
    }
    for (let v = 3; v < 14; v += 1) for (let u = 0; u < 3; u += 1) px(ctx, ...at(113 + u, v), 1, 1, (u + v) % 2 ? '#f0ece0' : '#7f94a8');
    // the hall in front, its long side opened up so the figure is seen whole
    block(s, 12, 14, 3, 84, 26, 40, (u, z, len, face) => {
      if (face) {
        const d = Math.abs(u - len / 2);
        return opening(d, z, 2.6, 1, 15, 2) ? (d < 0.3 ? '#e8b83a' : '#5a2a1e') : opening(d, z, 3.6, 0, 16.6, 2) ? '#e0aa34' : z > 30 ? '#e0aa34' : '#f4efe3';
      }
      const e = Math.min(u - 7, 77 - u);
      if (e > 0 && z < 35.4 - Math.max(0, 1 - e / 4) * 3) return null;
      if (e > -0.9 && z < 36.4) return '#e0aa34';
      if (z > 37) return Math.floor(u * 2) % 3 ? '#e0aa34' : '#b8482f';
      return z < 1.6 ? '#cfc6b0' : Math.abs(bay(u, 7, 7)) < 1.2 && z > 5 && z < 20 && e < 0 ? '#2a2420' : '#fbf7ec';
    });
    thaiRoof(s, 8, 12, 42, 92, 29.4, 17, '#d8702a', '#2f7a54');
  });
  // the four great chedis in green, white, yellow and blue porcelain
  [['#3f8f62', 104, 14], ['#efece2', 118, 28], ['#e0b43a', 103, 38], ['#3a6fb4', 117, 52]].forEach(([c, i, j]) => L.add(Number(i) + Number(j), () => {
    const I = Number(i);
    const J = Number(j);
    const cc = String(c);
    shadow(s, I - 6, J - 6, 12, 12, 30);
    solid(s, I, J, 0, 17, 'sq', (t) => 6.4 - Math.floor(t * 6) * 0.6, (u, z) => (z % 2.8 < 0.7 ? '#f6f1e4' : Math.abs(((u + 1) * 4) % 1 - 0.5) < 0.2 ? pick(['#e8c84a', '#d86a4a', '#f6f1e4'], Math.floor((u + 1) * 4) + Math.floor(z / 2.8)) : cc), { ledge: '#f6f1e4' });
    solid(s, I, J, 17, 15, 'sq', (t) => 3.3 - 1.7 * t ** 0.7 + (t < 0.1 ? 0.5 : 0), (u, z) => (Math.abs(u) > 0.84 ? '#f6f1e4' : (Math.floor((u + 1) * 5) + Math.floor(z / 1.6)) % 3 === 0 ? '#f0e2a8' : cc));
    solid(s, I, J, 32, 32, 'round', (t) => 1.7 * (1 - t) ** 0.9 + 0.12, (_a, z, t) => (t > 0.85 ? '#e8c04a' : z % 2.4 < 1.1 ? shade(cc, 1.16) : shade(cc, 0.8)));
  }));
  // prangs, a sala and stone giants at the gate
  for (let k = 0; k < 6; k++) L.add(18 + k * 17 + 50, () => solid(s, 14 + k * 17, 54, 0, 19, 'oct', (t) => (t < 0.2 ? 2.4 : t < 0.7 ? 1.6 - (t - 0.2) * 0.8 : 1.2 * (1 - (t - 0.7) / 0.32) + 0.1), (_u, z, t) => (t > 0.86 ? '#e0b43a' : z % 2.4 < 0.7 ? '#a89c88' : '#c9bda6'), { ledge: '#e0d6c2' }));
  L.add(104, () => {
    const i = 22;
    const j = 64;
    shadow(s, i, j, 22, 12, 10);
    block(s, i, j, 0, 22, 12, 2, () => '#cfc6b2', '#e6decc');
    for (const u of [1, 7.4, 13.8, 20]) for (const v of [0.6, 10.4]) block(s, i + u, j + v, 2, 1, 1, 9, () => '#b8432f');
    thaiRoof(s, i - 1.6, j - 1.6, 10, 25, 15, 9, '#c8562e', '#3f8f62', 2);
  });
  for (const i of [60, 72]) L.add(i + 62, () => {
    const q = s.q(i, 62);
    block(s, i - 2, 60, 0, 4, 4, 2.4, () => '#8f897c', '#b0aa9c');
    sculpt(ctx, q.x, q.y - 2.4, [[-1.6, 0, -1, 7, 1.2, 1.4], [1.8, 0, 1.2, 7, 1.2, 1.4], [0, 8, 0, 14, 2.4, 2.6], [-2.6, 13, -3, 8, 1, 0.9, 1], [2.6, 13, 3, 8, 1, 0.9, 1], [0, 17.4, 0, 18, 1.5, 1.4, 1], [0, 19.6, 0, 20.6, 2, 0.8, 1], [3.4, 0, 3.4, 15, 0.5, 0.5, 2]] as Limb[], '#a39c8d');
  });
  for (let k = 0; k < 7; k++) {
    const q = s.q(8 + k * 19, 80);
    L.add(q.y - s.gy, () => (k % 2 ? palm(ctx, q.x, q.y, 24, 3) : tree(ctx, q.x, q.y, 6.5, '#4f8a3a')));
  }
  crowd(s, 50, 62, 70, 18, 22, 151, SAFFRON);
}

function doiSuthep(s: Sc) {
  const { ctx, L } = s;
  // the temple terrace sits on a wooded shoulder of the mountain
  const Z0 = 34;
  const H = (i: number, j: number) => {
    const back = 46 * Math.max(0, 1 - Math.min(i, j) / 13) ** 1.3 * (0.7 + 0.5 * fbm((i - j) / 16, 3, 4));
    const d = Math.max(Math.abs(i - 74) / 46, Math.abs(j - 34) / 33);
    const n = (fbm(i / 7, j / 7, 8) - 0.5) * 9;
    return d < 0.8 ? Z0 : Math.max(back + Z0 * clamp((1.25 - d) / 0.42) + n * clamp((d - 0.8) * 6), 1);
  };
  const g = forest('#4f8238', '#3f6f34');
  field(s, 'h', { H, col: (i, j, z) => (Math.max(Math.abs(i - 74) / 46, Math.abs(j - 34) / 33) < 0.8 ? pave('#d8cdb6', Math.floor(i), Math.floor(j), 4, 4) : g(i, j, z)) });
  for (let k = 0; k < 70; k++) {
    const i = 2 + (h2(k, 151) % 124);
    const j = 2 + (h2(k, 152) % 80);
    if (Math.max(Math.abs(i - 74) / 46, Math.abs(j - 34) / 33) < 0.92 || (Math.abs(i - 74) < 11 && j > 56)) continue;
    const q = s.q(i, j, H(i, j));
    L.add(i + j, () => (k % 5 ? tree(ctx, q.x, q.y, 6 + (k % 4), pick(['#3f7a34', '#4f8c3a', '#5f9440'], k)) : palm(ctx, q.x, q.y, 20, 3)));
  }
  // cloister behind, chapel with Lanna roofs
  L.add(60, () => {
    block(s, 42, 8, Z0, 64, 5, 8, (u, z, len) => (Math.abs(bay(u, len, 4)) > 1.5 ? '#a8392c' : z > 6 ? '#e0b43a' : '#5a2a20'));
    roof(s, 41, 6.6, Z0 + 7, 66, 8, 5, '#b85a34', { kind: 'gable', ridge: '#e0b43a', gable: '#c8902a' });
    block(s, 42, 18, Z0, 13, 20, 11, (u, z, len, face) => (face && Math.abs(u - len / 2) < 2 && z < 8 ? '#e0b43a' : Math.abs(bay(u, len, 3.6)) > 1.4 ? '#a8392c' : z > 8.6 ? '#e0b43a' : '#7a2c22'));
    roof(s, 40, 16, Z0 + 10, 17, 24, 9, '#c0562f', { kind: 'gable', ridge: '#e0b43a', hem: '#3f7a54', gable: '#d8a02e', along: 'j' });
    roof(s, 42, 19, Z0 + 15, 13, 18, 9, '#c0562f', { kind: 'gable', ridge: '#e0b43a', hem: '#3f7a54', gable: '#d8a02e', along: 'j' });
  });
  // the gilded octagonal chedi inside its fence, umbrellas at the corners
  L.add(108, () => {
    const [i, j] = [76, 34];
    shadow(s, i - 11, j - 11, 22, 22, 40, 0.2, Z0);
    block(s, i - 12, j - 12, Z0, 24, 24, 3, (u, z) => (z > 2.2 ? '#e8b83a' : ashlar('#efe6d2', 2, 2)(u, z)), '#e6dcc4');
    const gd = '#e2ac34';
    solid(s, i, j, Z0 + 3, 26, 'oct', (t) => 10 - Math.floor(t * 9) * 0.72, (u, z) => (Math.abs(u) > 0.92 ? '#ffe28a' : z % 2.9 < 0.5 ? '#b8841e' : (Math.floor((u + 1) * 6) + Math.floor(z / 2.9)) % 4 === 0 ? '#d09a2a' : gd), { ledge: '#f6cf62' });
    solid(s, i, j, Z0 + 29, 16, 'oct', (t) => 4.4 * Math.cos(t * 1.1) + (t < 0.08 ? 0.5 : 0), (u, z) => (z > 6 && z < 7.4 ? '#b8841e' : Math.abs(u) > 0.9 ? '#ffe28a' : gd), { ledge: '#f6cf62' });
    solid(s, i, j, Z0 + 45, 38, 'round', (t) => 2.1 * (1 - t) ** 0.9 + 0.12, (_a, z, t) => (t > 0.86 ? '#fff0b0' : z % 2.4 < 1 ? '#b8841e' : '#eebc44'));
    block(s, i - 12, j + 11.6, Z0 + 3, 24, 0.5, 6, (u, z) => (u % 1 < 0.35 || z > 5.2 ? '#e8b83a' : null), null);
    block(s, i + 11.6, j - 12, Z0 + 3, 0.5, 24, 6, (u, z) => (u % 1 < 0.35 || z > 5.2 ? '#e8b83a' : null), null);
    for (const [u, v] of [[-13, 13], [13, -13], [13, 13]] as XY[]) {
      const q = s.q(i + u, j + v, Z0);
      px(ctx, q.x - 0.5, q.y - 34, 1, 34, '#d8a02e');
      for (let m = 0; m < 5; m++) for (let x = -(5 - m); x <= 5 - m; x += 0.5) px(ctx, q.x + x, q.y - 18 - m * 4 + (x * x) / 14, 0.5, 1.4, Math.floor(x * 2 + 20) % 3 ? '#e8b83a' : '#a8781c');
    }
  });
  // bells on their racks
  for (let k = 0; k < 3; k++) L.add(116 + k * 6, () => {
    const q = s.q(50 + k * 5, 55, Z0);
    px(ctx, q.x - 3, q.y - 9, 0.7, 9, '#8a3a2a');
    line(ctx, q.x - 3, q.y - 9, q.x + 4, q.y - 5.5, '#8a3a2a', 1);
    ell(ctx, q.x + 0.5, q.y - 4, 1.6, 2.4, '#b8892e');
    ell(ctx, q.x + 1, q.y - 4.6, 0.7, 1.4, '#e8c86a');
  });
  // the 306-step naga stair: serpent balustrades with green and gold scales
  L.add(158, () => {
    for (let k = 0; k < 44; k++) {
      const j = 60 + k * 0.52;
      block(s, 68, j, 0, 12, 0.6, Math.max(0.8, Z0 - k * 0.78), (u, z, len) => (z > Z0 - k * 0.78 - 0.5 ? '#efe6d2' : '#c8bca2'), k % 2 ? '#d6cbb4' : '#e4dac4');
    }
    for (const i of [66.4, 80]) {
      const pt = (t: number): XY => {
        const q = s.q(i + 0.8, 59 + t * 23.6, 4 + Z0 * (1 - t) + Math.sin(t * 26) * 0.8);
        return [q.x, q.y];
      };
      for (let t = 0; t <= 1; t += 0.006) {
        const [x, y] = pt(t);
        px(ctx, x - 1.6, y, 3.2, 5, '#cfc4aa');
        const sc = Math.floor(t * 70) % 3;
        px(ctx, x - 1.6, y - 2.4, 3.2, 3, sc === 0 ? '#e0b43a' : sc === 1 ? '#3f9a62' : '#2f7a50');
        px(ctx, x + 0.4, y - 2.4, 1, 0.8, '#a8dc9a');
      }
      // seven crowned heads rearing at the foot
      const [x, y] = pt(1);
      for (let m = 0; m < 5; m++) {
        const hx = x + (m - 2) * 2.4;
        const hy = y - 12 - (m === 2 ? 4 : m % 2 ? 2 : 0);
        line(ctx, x + (m - 2) * 0.7, y, hx, hy, '#3f9a62', 1.6);
        ell(ctx, hx, hy, 1.5, 1.8, m % 2 ? '#e0b43a' : '#4fae72');
        px(ctx, hx - 0.3, hy - 4, 0.7, 3, '#f2d060');
        px(ctx, hx + 0.4, hy, 0.7, 0.7, '#c8392c');
      }
    }
    for (let k = 0; k < 9; k++) {
      const t = (k + 0.5) / 9;
      const q = s.q(70 + (h2(k, 9) % 9), 60 + t * 22, Z0 * (1 - t));
      person(ctx, q.x, q.y, pick(SAFFRON, k), '#c68e5e');
    }
  });
  crowd(s, 48, 46, 50, 12, 12, 152, SAFFRON, undefined, () => Z0);
}

function goldenRock(s: Sc) {
  const { ctx, f, L } = s;
  const Z0 = 46;
  // Mount Kyaiktiyo: a granite ledge above the forest
  const edge = (i: number) => 52 + 5 * Math.sin(i / 13) + (vn(i / 4, 3, 5) - 0.5) * 5;
  const back = skyline(bumps([[-62, 36, 56, 1.2], [-26, 36, 74, 1.2], [14, 40, 92, 1.2], [58, 40, 78, 1.2], [100, 36, 60, 1.2]]), 15, 111, 0.2, 1.1);
  const H = (i: number, j: number) => {
    const t = clamp((edge(i) - j) / 6);
    const u = clamp((i - 18) / 8);
    const led = Z0 * Math.min(t, u) ** 0.5;
    const slope = 11 * clamp((90 - j) / 30) * fbm(i / 9, j / 9, 6) * 1.5;
    return Math.max(back(i, j) * (i > 100 || j < 9 || i < 24 ? 1 : 0.55), led, slope, 0.6);
  };
  const g = forest('#4c7a3c', '#3c6636');
  const rk = rocky({ rock: '#a39685', strata: 0 });
  field(s, 'h', { H, col: (i, j, z, sl, t) => {
    if (i > 22 && j > 8 && j < edge(i) - 1.5 && z > Z0 - 2 && z < Z0 + 2) return pave('#cdc3b0', Math.floor(i), Math.floor(j), 4, 4);
    if (i > 16 && j < edge(i) + 7 && j > 10 && z > 7 && z < Z0 + 1) return vn(i / 2, z / 9, 7) > 0.74 ? '#5f7a44' : rk(i, j, z, sl, t);
    return g(i, j, z);
  } });
  for (let k = 0; k < 60; k++) {
    const i = 3 + (h2(k, 161) % 122);
    const j = 61 + (h2(k, 162) % 21);
    const q = s.q(i, j, H(i, j));
    L.add(i + j, () => tree(ctx, q.x, q.y, 6 + (k % 4) * 1.3, pick(['#3f7434', '#4f843a', '#2f6434'], k)));
  }
  // shrine halls with tiered pyatthat spires behind the terrace
  L.add(70, () => {
    block(s, 26, 9, Z0, 98, 1, 5, (u, z) => (z > 4.2 || u % 1.6 < 0.5 ? '#efe6d2' : null));
    for (const [i, a] of [[32, 18], [96, 16]] as XY[]) {
      block(s, i, 12, Z0, a, 11, 9, (u, z, len) => (Math.abs(bay(u, len, 3.4)) > 1.3 ? '#e0b43a' : z > 7 ? '#c89a2e' : '#6a2c20'));
      for (let k = 0; k < 4; k++) roof(s, i - 1.6 + k * 2, 10.4 + k * 1.4, Z0 + 8 + k * 4.4, a + 3.2 - k * 4, 14.2 - k * 2.8, 4, k % 2 ? '#c89a2e' : '#a8432e', { kind: 'hip', curl: 1.4, hem: '#e8c04a' });
      solid(s, i + a / 2, 17.5, Z0 + 24, 14, 'round', (t) => 1.1 * (1 - t) + 0.1, (_a, z) => (z % 2 < 1 ? '#b8841e' : '#eebc44'));
    }
  });
  // the boulder: a gilded egg of granite overhanging the brink, chedi on its crown
  L.add(120, () => {
    const [ci, cj] = [66, 49];
    const q = s.q(ci, cj, Z0);
    // footbridge for the men who press on the gold leaf
    block(s, 74, 40, Z0, 5, 8, 2, () => '#c9a23a', '#e6dcc4');
    for (let k = 0; k < 3; k++) person(ctx, s.q(78, 42 + k * 3, Z0 + 2).x, s.q(78, 42 + k * 3, Z0 + 2).y, pick(['#f1ece0', '#c8602a', '#7a3a4a'], k), '#a8704a');
    boulder(ctx, q.x - 3, q.y + 6, 13, '#a39685');
    ell(ctx, q.x - 2, q.y + 1, 15, 4, 'rgba(40,30,24,0.4)');
    solid(s, ci + 1.4, cj + 1.4, Z0 + 1, 41, 'round', (t) => 10.6 * Math.sqrt(Math.max(0, 1 - ((t - 0.56) / 0.5) ** 2)) * (t < 0.5 ? 0.8 + t * 0.4 : 1) + (t < 0.05 ? 3 : 0.2), (az, z, t) => {
      const n = vn(az * 26, z / 5, 9);
      const crack = Math.abs(vn(az * 12, z / 11, 15) - 0.5) < 0.012;
      // leaf thickest where hands reach, thinner patches of rock near the foot
      return crack ? '#a87818' : t < 0.12 && n > 0.45 ? '#9a7d4a' : n > 0.72 ? '#ffd766' : n < 0.26 ? '#cf9524' : '#e8b236';
    });
    chedi(s, ci + 1.4, cj + 1.4, Z0 + 39, 23, '#e8b83a', { tip: '#fff0b0' });
    const h = s.q(ci + 1.4, cj + 1.4, Z0 + 26);
    ell(ctx, h.x + 9, h.y - 6, 6, 4, 'rgba(255,246,200,0.28)');
    if (f) for (const [x, y] of [[8, -8], [-9, 2], [13, 6]] as XY[]) {
      px(ctx, h.x + x, h.y + y - 1.5, 0.5, 3.5, '#fffbe0');
      px(ctx, h.x + x - 1.5, h.y + y, 3.5, 0.5, '#fffbe0');
    }
  });
  for (let k = 0; k < 14; k++) {
    const q = s.q(84 + (k % 7) * 3, 36 + Math.floor(k / 7) * 4, Z0);
    L.add(q.y - s.gy + 60, () => {
      px(ctx, q.x, q.y - 2.5, 1, 2.5, '#f4efe0');
      px(ctx, q.x, q.y - 3.5, 1, 1, (k + f) % 2 ? '#ffd766' : '#ff9a3a');
    });
  }
  crowd(s, 28, 26, 84, 15, 24, 153, ['#c8602a', '#7a2f34', '#f1ece0', '#d88aa0', '#7a2f34'], undefined, () => Z0);
}

/** Bodh Gaya pyramid tower: tiers of blind arches narrowing in a straight line to an amalaka. */
function bodhTower(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string) {
  const n = Math.round(h / 9);
  solid(s, i, j, z, h, 'sq', (t) => r * (1 - t * 0.7), (u, zz, t) => {
    const e = Math.abs(u);
    const y = (zz % (h / n)) / (h / n);
    if (y < 0.13) return shade(c, 1.16);
    if (y < 0.22) return shade(c, 0.7);
    if (e < 0.2) return opening(u * 5, y * 4, 0.5, 0.9, 2.6, 1) && t < 0.92 ? '#4a3828' : shade(c, 1.1);
    if (e > 0.86) return shade(c, 1.12);
    const d = Math.abs((((u + 1) * 5) % 1) - 0.5);
    return d < 0.2 && y > 0.32 && y < 0.82 ? shade(c, 0.64) : d > 0.42 ? shade(c, 1.1) : c;
  }, { ledge: shade(c, 1.14) });
  solid(s, i, j, z + h, r * 0.62, 'round', (t) => r * 0.42 * Math.sin(0.5 + t * 2.4), (az) => ((az * 20) % 1 < 0.4 ? shade(c, 0.8) : shade(c, 1.1)));
  solid(s, i, j, z + h + r * 0.6, r * 1.5, 'round', (t) => r * 0.24 * (1 - t) + 0.12, (_a, zz) => (zz % 1.6 < 0.7 ? '#b8841e' : '#eebc44'));
}

function mahabodhi(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => {
    if (k > 98 && l > 14 && l < 52) return k > 101 && k < 125 && l > 17 && l < 49 ? wat('#5a9088', k, l, f) : nz('#b8a88c', k, l);
    return k > 26 && k < 92 && l > 6 && l < 70 ? pave('#cdbfa4', k, l, 4, 4) : turf('#72a048', k, l);
  });
  const c = '#b8946a';
  // the Bodhi tree behind the temple, prayer flags in its boughs
  L.add(34, () => {
    const q = s.q(24, 20);
    for (const [dx, dy, r] of [[-16, -34, 13], [14, -38, 14], [0, -48, 15], [-6, -30, 11], [10, -26, 10]] as [number, number, number][]) line(ctx, q.x, q.y - 12, q.x + dx * 0.7, q.y + dy + r * 0.3, '#7a5c42', 2.5);
    for (let y = 0; y < 22; y++) px(ctx, q.x - 3.6 - (y < 4 ? 2 - y / 2 : 0), q.y - y, 7 + (y < 4 ? 4 - y : 0), 1, y % 4 ? '#8a6a4e' : '#745840');
    for (const [dx, dy, r] of [[-16, -34, 12], [14, -38, 13], [0, -50, 14], [-4, -32, 10], [16, -24, 8]] as [number, number, number][]) tree(ctx, q.x + dx, q.y + dy + r * 1.4, r, '#4f8f3c');
    block(s, 17, 13, 0, 14, 14, 3, (u, z) => (z > 2.2 || u % 1.4 < 0.5 ? '#c9a23a' : null), null);
  });
  // plinth with a sculpted dado, corner towers, the 55 m great tower
  L.add(100, () => {
    shadow(s, 40, 16, 40, 40, 60);
    const dado: Paint = (u, z, len, face) => {
      if (!face && Math.abs(u - len / 2) < 4 && z < 14) return opening(u - len / 2, z, 2.4, 0, 8.4, 1) ? '#3a2c20' : opening(u - len / 2, z, 3.6, 0, 9.8, 1) ? '#d8bc8a' : c;
      const y = z % 10;
      if (z > 21 || y < 1.4) return shade(c, 1.16);
      if (y < 2.2) return shade(c, 0.66);
      const d = bay(u, len, 3.4);
      if (Math.abs(d) > 1.3) return shade(c, 1.1);
      if (opening(d, y, 0.95, 3, 7, 1)) return Math.hypot(d, y - 7) < 0.5 || Math.hypot(d / 1.4, (y - 5) / 1.8) < 0.5 ? '#d8b478' : '#5f4830';
      return c;
    };
    block(s, 40, 16, 0, 40, 40, 23, dado, '#cbb088');
    for (const [i, j] of [[46, 22], [74, 22]] as XY[]) bodhTower(s, i, j, 23, 5, 38, c);
    bodhTower(s, 60, 36, 23, 13.4, 128, c);
    for (const [i, j] of [[46, 50], [74, 50]] as XY[]) bodhTower(s, i, j, 23, 5, 38, c);
    block(s, 52, 53, 23, 16, 3, 10, (u, z, len) => (opening(u - len / 2, z, 2, 0, 6, 1) ? '#4a3828' : shade(c, 1.06)), '#cbb088');
    for (let k = 0; k < 6; k++) block(s, 54, 56 + k * 0.8, 0, 12, 0.9, 5 - k * 0.8, () => '#a8906a', '#dcc8a4');
  });
  // votive stupas of every size
  for (let k = 0; k < 22; k++) {
    const i = [32, 34, 86, 88, 33, 86, 84, 90, 32, 36, 87][k % 11] + (h2(k, 171) % 3);
    const j = 30 + ((k * 17) % 40);
    L.add(i + j, () => {
      const r = 1.3 + (k % 3) * 0.5;
      const cc = pick(['#b0a088', '#c4b496', '#9a8c78'], k);
      solid(s, i, j, 0, r * 1.6, 'sq', () => r * 1.2, () => shade(cc, 0.92), { ledge: shade(cc, 1.1) });
      solid(s, i, j, r * 1.6, r * 6, 'round', (t) => (t < 0.45 ? r * Math.cos(t * 1.5) : r * 0.36 * (1 - (t - 0.45) / 0.56) + 0.1), (_a, z) => (z > r * 2.7 && z % 1 < 0.5 ? shade(cc, 0.8) : cc));
    });
  }
  // Muchalinda pond: the Buddha sheltered by the serpent
  L.add(146, () => {
    const q = s.q(113, 33, 1);
    solid(s, 113, 33, 0, 4, 'round', (t) => 5 - t, (_a, z) => (z % 1.4 < 0.4 ? '#5f8a78' : '#7fae96'), { ledge: '#8fc0a6' });
    sculpt(ctx, q.x, q.y - 3, [[-3.6, 1.2, 3.6, 1.2, 1.6, 1.6], [0, 3, 0, 8, 2.6, 2.4], [-2.6, 7.6, -3, 3, 0.9, 0.9, 1], [2.6, 7.6, 3, 3, 0.9, 0.9, 1], [0, 11.6, 0, 12, 1.5, 1.4, 1]] as Limb[], '#e6c472');
    for (let m = -3; m <= 3; m++) ell(ctx, q.x + m * 1.7, q.y - 21 + m * m * 0.4, 1.2, 1.8, m % 2 ? '#5f8a78' : '#7fae96');
  });
  L.add(60, () => {
    const a = s.q(28, 30, 26);
    const b = s.q(42, 54, 23);
    prayerFlags(ctx, a.x, a.y, b.x, b.y, f);
    const d = s.q(28, 60, 12);
    prayerFlags(ctx, d.x, d.y, b.x, b.y, f);
  });
  for (let k = 0; k < 8; k++) {
    const q = s.q(6 + k * 17, 79);
    L.add(q.y - s.gy, () => (k % 2 ? tree(ctx, q.x, q.y, 7, '#4f8a3a') : bush(ctx, q.x, q.y, 3.5, '#e0903a')));
  }
  crowd(s, 30, 60, 60, 12, 20, 154, ['#c8602a', '#7a2f34', '#e8902e', '#f1ece0', '#8a8578']);
}

function kandy(s: Sc) {
  const { ctx, f, L } = s;
  const H = skyline(bumps([[-60, 40, 50, 1.35], [-20, 44, 70, 1.35], [24, 44, 62, 1.35], [66, 44, 72, 1.35], [104, 34, 48, 1.35]]), 16, 121, 0.16, 1.2);
  field(s, 'h', { H, cut: true, col: forest('#548a3e', '#3f7336') });
  const bank = (k: number) => 62 + Math.sin(k / 19) * 1.6;
  cells(s, 0, 0, SA, SB, (k, l) => (H(k, l) > 0.4 ? null : l > bank(k) ? wat(l < bank(k) + 2 ? '#7fa890' : '#5f9288', k, l, f) : l > bank(k) - 6 ? pave('#d2c6ae', k, l, 4, 4) : turf('#79ab4c', k, l)));
  const red = '#a8573c';
  // the white palace shrine: wide hipped roofs, the golden canopy over the relic chamber
  L.add(56, () => {
    shadow(s, 34, 18, 70, 30, 24);
    block(s, 32, 17, 0, 74, 33, 5, (u, z) => ashlar('#d8d0be', 2, 2)(u, z), '#e6dfcf');
    block(s, 36, 20, 5, 66, 26, 15, (u, z, len) => {
      const d = bay(u, len, 5);
      if (z > 13.6) return '#d8cfba';
      if (opening(d, z, 1.2, 4, 8.4, 1)) return Math.abs(d) < 0.2 ? '#e8dcc0' : '#4a3c30';
      return Math.abs(d) > 2.2 ? '#fffdf6' : '#f3eee1';
    });
    roof(s, 33, 17, 19, 72, 32, 11, red, { kind: 'hip', curl: 1.6, ridge: '#d8c8a8' });
    block(s, 44, 25, 26, 50, 16, 8, (u, z, len) => (Math.abs(bay(u, len, 4)) < 1 && z > 2 && z < 6 ? '#4a3c30' : '#f6f1e4'));
    roof(s, 41, 22.6, 33, 56, 21, 9, red, { kind: 'hip', curl: 1.6, ridge: '#d8c8a8' });
    // golden canopy on pillars, tilted eaves, spire
    for (const [i, j] of [[60, 28], [78, 28], [60, 40], [78, 40]] as XY[]) block(s, i, j, 39, 1, 1, 12, () => '#e0a82e');
    roof(s, 56, 24, 50, 27, 20, 14, '#e8b436', { kind: 'hip', curl: 2.4, ridge: '#ffe48a', hem: '#ffd766' });
    finial(s, 69.5, 34, 63, 9, '#ffe48a');
  });
  // Paththirippuwa, the octagon
  L.add(148, () => {
    shadow(s, 92, 44, 16, 14, 20);
    solid(s, 100, 51, 0, 12, 'oct', () => 7.6, (u, z) => (z > 10.6 ? '#fffdf6' : z > 5 ? (Math.abs((((u + 1) * 2) % 1) - 0.5) < 0.2 && z < 9 ? '#4a3c30' : '#f3eee1') : ashlar('#d8d0be', 2, 2)(u * 7, z)), { ledge: '#efe8d8' });
    solid(s, 100, 51, 12, 11, 'oct', () => 6, (u, z) => (z > 9.6 ? '#fffdf6' : Math.abs((((u + 1) * 1.5) % 1) - 0.5) < 0.32 && z > 1 && z < 8 ? '#5f4e3e' : '#f8f4e9'));
    solid(s, 100, 51, 22, 15, 'oct', (t) => 8.6 * (1 - t) ** 1.25 + 0.2, (u, z) => (Math.abs(u) > 0.92 ? shade(red, 1.25) : Math.floor((u + 1) * 7) % 2 ? red : z % 2 < 0.5 ? shade(red, 0.75) : shade(red, 0.9)), { ledge: shade(red, 0.9) });
    finial(s, 100, 51, 37, 5, '#e8b83a');
  });
  // moat wall pierced for oil lamps
  L.add(121, () => {
    const h = 6;
    for (let i = 0; i < 128; i += 2) {
      const j = Math.round((bank(i) - 1) * 2) / 2;
      block(s, i, j, 0, 2, 1, h, cutTop((u, z) => (z < 5 && Math.hypot((u % 2) - 1, (z - 3) / 1.6) < 0.45 ? '#6a5a48' : '#f6f1e4'), (u) => h - 1.6 * Math.abs(Math.sin(((i + u) / 4) * Math.PI)), '#ffffff'), null);
    }
  });
  lotus(s, 4, 68, 120, 15, 80, (i, j) => j > bank(i) + 4);
  // island summer house and boats on the lake
  for (let k = 0; k < 2; k++) {
    const q = s.q(30 + k * 62, 74);
    L.add(q.y - s.gy, () => skiff(ctx, q.x, q.y, 12, '#f1efe8', f + k, k ? '#3a78b8' : '#c8453a'));
  }
  // the caparisoned tusker of the Perahera with its golden casket
  L.add(118, () => {
    const q = s.q(60, 55);
    beast(ctx, q.x, q.y, 'elephant', -1, f);
    poly(ctx, [[q.x - 6, q.y - 12], [q.x + 5, q.y - 12], [q.x + 6, q.y - 4], [q.x - 5, q.y - 5]], '#b8322c');
    for (let m = 0; m < 5; m++) px(ctx, q.x - 5 + m * 2.4, q.y - 9 + (m % 2), 1, 1, '#ffd766');
    line(ctx, q.x - 5, q.y - 4.6, q.x + 6, q.y - 4, '#e8b83a', 1);
    solid({ ctx, gx: q.x - 0.5, gy: q.y - 12 }, 0, 0, 0, 10, 'round', (t) => 1.6 * Math.cos(t * 1.4) + 0.1, (_a, z) => (z % 2 < 0.7 ? '#c8902a' : '#ffd766'));
  });
  for (let k = 0; k < 12; k++) {
    const i = [6, 14, 24, 28, 112, 120, 124, 10, 20, 116, 4, 110][k];
    const j = [32, 44, 30, 48, 30, 42, 24, 52, 40, 52, 48, 40][k];
    const q = s.q(i, j);
    L.add(i + j, () => (k % 2 ? palm(ctx, q.x, q.y, 24 + (k % 3) * 3, k % 4 === 1 ? 4 : -3) : tree(ctx, q.x, q.y, 8, '#4f8f3a')));
  }
  crowd(s, 8, 52, 112, 7, 26, 155, ['#f6f3ea', '#ffffff', '#f1ece0', '#e07a28']);
}

const BUDDHIST: Record<string, (s: Sc) => void> = { doiSuthep, goldenRock, mahabodhi, kandy, templeOfTooth: kandy };
export function buddhist(p: Params): LandmarkSprite {
  return scene(BUDDHIST[st(p)] ?? watPho, 2, 1);
}

// ================================================================= Hindu temples

const GOPURA = ['#4a9ab0', '#c8607a', '#d8a03a', '#6fa85a', '#b8744a', '#8a78b0', '#e0c06a', '#5f8ac0'];
/** Dravidian gateway tower: granite storeys, then a concave stack of painted stucco crowded with gods. */
function gopuram(s: Sc, i: number, j: number, w: number, d: number, h: number, seed: number, along: 'i' | 'j' = 'i') {
  shadow(s, i, j, w, d, h);
  const m = ashlar('#c9bda4', seed, 3, 4);
  const base = h * 0.17;
  block(s, i, j, 0, w, d, base, (u, z, len, face) => {
    const front = (face === 0) === (along === 'i');
    if (front && Math.abs(u - len / 2) < 2.4 && z < base * 0.72) return '#2f2620';
    if (front && Math.abs(u - len / 2) < 3.2 && z < base * 0.82) return '#e6dcc6';
    return Math.abs(bay(u, len, 3)) > 1.2 ? '#ddd2ba' : z % (base / 2) < 1 ? '#a89c86' : m(u, z);
  }, '#ddd2ba');
  const n = Math.max(5, Math.round(h / 17));
  const th = (h * 0.72) / n;
  for (let k = 0; k < n; k++) {
    const t = k / n;
    const e = (w / 2) * 0.46 * t ** 0.8 + 0.6;
    const ej = (d / 2) * 0.44 * t ** 0.8 + 0.6;
    const c = GOPURA[(k + seed) % GOPURA.length];
    block(s, i + e, j + ej, base + k * th, w - 2 * e, d - 2 * ej, th, (u, z, len) => {
      const y = z / th;
      if (y > 0.88) return Math.floor(u * 1.6) % 2 ? '#e8cf8a' : shade(c, 0.8);
      if (y < 0.1) return shade(c, 0.62);
      const mid = Math.abs(u - len / 2);
      if (mid < 1.3 && y < 0.7) return mid < 0.8 ? '#33283a' : '#ecd9a0';
      const col = Math.floor(u / 1.4);
      const d2 = u - col * 1.4 - 0.7;
      const v = h2(col, k, seed);
      // stucco deities: head, torso with a coloured robe, legs; niches of shadow between
      const top = 0.62 + (v % 3) * 0.06;
      if (y > top + 0.12) return Math.abs(d2) < 0.5 ? shade(c, 1.24) : shade(c, 0.86);
      if (y > top && Math.abs(d2) < 0.3) return pick(['#e8c090', '#6fa8c0', '#c88a5a', '#7fb070'], v);
      if (y > top + 0.05) return shade(c, 0.6);
      if (y > 0.36 && Math.abs(d2) < 0.46) return pick(['#c8453a', '#e8c04a', '#3f8a7a', '#f0e6d0', '#b85a94', '#4a78b8'], v >> 3);
      if (y > 0.1 && Math.abs(d2) < 0.4) return Math.abs(d2) < 0.1 ? shade(c, 0.55) : pick(['#e8d8b8', '#d8a03a', '#c87a5a'], v >> 5);
      return shade(c, 0.55);
    }, shade(c, 1.15));
  }
  // barrel vault with yali gables and a row of kalasams
  const zt = base + n * th;
  const e = (w / 2) * 0.5;
  const ej = (d / 2) * 0.46;
  const L0 = along === 'i' ? w - 2 * e : d - 2 * ej;
  for (let k = 0; k < 14; k++) {
    const t = k / 14;
    const r = (along === 'i' ? d / 2 - ej : w / 2 - e) * Math.sqrt(1 - t * t);
    const cz = (h * 0.1) * t;
    const [bi, bj, ba, bb] = along === 'i' ? [i + e, j + d / 2 - r, L0, 2 * r] : [i + w / 2 - r, j + ej, 2 * r, L0];
    block(s, bi, bj, zt + cz, ba, bb, h * 0.1 / 14 + 0.6, (u) => (Math.floor(u * 1.5) % 2 ? '#d8a03a' : '#b8604a'), '#e0b85a');
  }
  const nk = Math.max(3, Math.round(L0 / 2.4));
  for (let k = 0; k < nk; k++) {
    const u = ((k + 0.5) / nk) * L0;
    finial(s, along === 'i' ? i + e + u : i + w / 2, along === 'i' ? j + d / 2 : j + ej + u, zt + h * 0.1, 5, '#e8b83a');
  }
}

function meenakshi(s: Sc) {
  const { ctx, f, L } = s;
  const tank = (k: number, l: number) => Math.max(Math.abs(k - 54) / 23, Math.abs(l - 48) / 15);
  cells(s, 0, 0, SA, SB, (k, l) => {
    const d = tank(k, l);
    return d < 0.72 ? wat('#5a9a7a', k, l, f) : d < 1 ? (Math.floor((d - 0.72) * 34) % 2 ? nz('#c4b698', k, l) : nz('#a89a7e', k, l)) : pave('#d0c4aa', k, l, 5, 5);
  });
  // enclosure wall in red and white stripes
  const stripe: Paint = (u, z) => (z > 9 ? '#efe6d2' : Math.floor(u / 1.6) % 2 ? '#b8523c' : '#efe8da');
  L.add(6, () => {
    block(s, 0, 0, 0, 128, 2, 11, stripe, '#e6dcc6');
    block(s, 0, 2, 0, 2, 70, 11, stripe, '#e6dcc6');
  });
  L.add(30, () => gopuram(s, 6, 3, 21, 15, 176, 0));
  L.add(94, () => gopuram(s, 98, 5, 20, 15, 160, 3));
  L.add(172, () => gopuram(s, 101, 60, 17, 13, 118, 5));
  // pillared halls and the golden vimana of the sanctum
  L.add(58, () => {
    shadow(s, 40, 8, 50, 18, 16);
    block(s, 38, 6, 0, 54, 20, 12, (u, z, len) => (z > 10 ? '#e6dac0' : Math.abs(bay(u, len, 3.2)) > 1.1 ? '#c4b698' : z < 1.4 ? '#a89a7e' : '#4a3c30'), '#d8ccb2');
    solid(s, 60, 15, 12, 20, 'sq', (t) => 5.6 - Math.floor(t * 4) * 1.1, (u, z) => (z % 5 < 1 ? '#a8761a' : Math.abs((((u + 1) * 3) % 1) - 0.5) < 0.2 ? '#b8841e' : '#e8b436'), { ledge: '#ffd766' });
    cupola(s, 60, 15, 32, 3, 7, '#e8b436', { ribs: 10, tip: '#ffe48a' });
    solid(s, 80, 16, 12, 12, 'sq', (t) => 4 - Math.floor(t * 3) * 0.9, (u, z) => (z % 4 < 1 ? '#a8761a' : Math.abs(u) < 0.2 ? '#8a5e14' : '#e8b436'), { ledge: '#ffd766' });
    cupola(s, 80, 16, 24, 2.2, 5, '#e8b436', { ribs: 8, tip: '#ffe48a' });
  });
  // colonnade behind the Golden Lotus tank
  L.add(84, () => {
    block(s, 28, 29, 0, 52, 3, 10, (u, z, len) => (z > 8 ? pick(['#e6dac0', '#c8607a', '#e6dac0', '#4a9ab0'], Math.floor(u / 1.6)) : Math.abs(bay(u, len, 3.4)) > 1.2 ? '#e6dac0' : '#4f4032'), '#d8ccb2');
  });
  L.add(103, () => {
    const q = s.q(54, 48);
    ell(ctx, q.x, q.y + 1, 8, 3, 'rgba(255,220,120,0.4)');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) {
      const a = (k / 9) * 6.28 + r * 0.35;
      ell(ctx, q.x + Math.cos(a) * (6 - r * 1.8), q.y - 2 - r * 2 + Math.sin(a) * (2.6 - r * 0.7), 1.7, 2.4, Math.sin(a) > 0 ? '#ffd24a' : '#d89c26');
    }
    px(ctx, q.x - 0.5, q.y - 14, 1, 7, '#ffe48a');
  });
  // temple elephant with painted brow
  L.add(134, () => {
    const q = s.q(80, 68);
    beast(ctx, q.x, q.y, 'elephant', -1, f);
    line(ctx, q.x - 6, q.y - 11, q.x + 4, q.y - 11, '#c8453a', 1.5);
    for (let m = 0; m < 4; m++) px(ctx, q.x - 8 + m, q.y - 12 + m, 1, 1, m % 2 ? '#e8c04a' : '#f6f1e4');
  });
  // flower sellers
  for (let k = 0; k < 5; k++) L.add(12 + k * 13 + 72, () => {
    const i = 12 + k * 13;
    block(s, i, 72, 0, 6, 4, 4, planks('#8a6a4a'), (u, v) => pick(['#e8a02e', '#f4f0e4', '#d8503f', '#e87aa8', '#5f9a3c'], h2(Math.floor(u * 2), Math.floor(v * 2), k)));
    person(ctx, s.q(i + 3, 71).x, s.q(i + 3, 71).y - 3, pick(['#c8453a', '#3f8a7a', '#b85a94'], k), '#7a4a30');
  });
  crowd(s, 28, 66, 68, 14, 24, 181, ['#d8453a', '#e8a02e', '#3f8a7a', '#b85a94', '#f4efe2']);
}

/** Carved stone wheel of the Konark chariot on the +Y face: rim, sixteen spokes, medallions. */
function sunWheel(s: Sc, i: number, j: number, z: number, r: number, c: string) {
  const q0 = s.q(i, j, z);
  const R0 = r * 2.45;
  for (let y = -R0; y <= R0; y += 0.5) for (let u = -r; u <= r; u += 0.25) {
    const d = Math.hypot(u * 2.45, y) / R0;
    if (d > 1) continue;
    const a = ((Math.atan2(y, u * 2.45) / (2 * Math.PI)) * 16 + 16) % 1;
    const thick = Math.min(a, 1 - a) < (Math.round((Math.atan2(y, u * 2.45) / (2 * Math.PI)) * 16) % 2 ? 0.1 : 0.2) / Math.max(0.35, d);
    const v = d > 0.84 ? (Math.floor(d * 60) % 5 === 0 ? 0.8 : 1.22) : d < 0.2 ? 1.28 : Math.abs(d - 0.55) < 0.1 && thick ? 1.3 : thick ? 1.14 : 0.52;
    px(s.ctx, q0.x + u * 2, q0.y + u - y, 0.5, 0.7, shade(c, v * (0.95 + (h2(Math.round(u * 4), Math.round(y * 2)) % 10) / 100)));
  }
}

function konark(s: Sc) {
  const { ctx, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (k > 12 && k < 124 && l > 2 && l < 64 ? pave('#b59c7c', k, l, 5, 5) : turf('#74a34a', k, l)));
  const c = '#a47a5a';
  const m = ashlar(c, 3, 2.4, 4);
  const frieze: Paint = (u, z, len) => {
    const y = z % 6;
    if (y < 1) return shade(c, 1.16);
    if (y < 1.6) return shade(c, 0.62);
    const v = h2(Math.floor(u * 1.4), Math.floor(z / 6), 7);
    const d = Math.abs(((u * 1.4) % 1) - 0.5);
    return d < 0.3 && y < 2.4 + (v % 4) * 0.7 ? shade(c, 1.2) : d > 0.44 ? shade(c, 1.06) : shade(c, 0.76);
  };
  // the high chariot platform with its great wheels
  L.add(74, () => {
    shadow(s, 14, 10, 84, 40, 40);
    block(s, 12, 8, 0, 88, 44, 17, frieze, '#b8906c');
    // stump of the fallen sanctuary behind the porch
    for (let q = 0; q < 28; q++) {
      const [u, v] = [q % 4, Math.floor(q / 4)];
      block(s, 16 + u * 7, 12 + v * 5, 17, 7, 5, 13 + (h2(q, 6) % 13) + (v < 2 ? 8 : 0), (x, z) => (vn((x + u * 7) / 2, z / 5, 9) > 0.7 ? shade(c, 0.66) : m(x + u * 7, z)), h2(q, 8) % 3 ? '#8f6a4c' : '#7f7a4a');
    }
    // jagamohana: walled up doors, then three steps of a pyramid crowned by a flattened wheel of stone
    block(s, 48, 11, 17, 40, 38, 38, (u, z, len) => {
      const d = u - len / 2;
      if (Math.abs(d) < 4 && z < 28) return Math.abs(d) < 2.6 && z < 25 ? (z > 23.8 ? '#5a4030' : shade(c, 0.6 + (Math.floor(z / 2) % 2) * 0.06)) : (Math.floor(z * 1.4) + Math.floor(u * 2)) % 2 ? shade(c, 1.24) : shade(c, 0.9);
      const e = bay(u, len, 6.6);
      if (z > 35) return shade(c, 1.18);
      if (Math.abs(e) > 2.7) return shade(c, 0.66);
      if (Math.abs(e) < 1 && z % 13 > 3 && z % 13 < 9.4) return Math.abs(e) < 0.5 && z % 13 < 8 ? shade(c, 1.28) : shade(c, 0.56);
      return z % 13 < 1 ? shade(c, 1.16) : m(u, z);
    }, shade(c, 1.1));
    let z = 55;
    let e = -1.4;
    for (let t = 0; t < 3; t++) {
      for (let k = 0; k < 5 - (t === 2 ? 1 : 0); k++) {
        block(s, 48 + e, 11 + e, z, 40 - 2 * e, 38 - 2 * e, 2.6, (u, y) => (y < 0.8 ? shade(c, 0.58) : y > 2 ? shade(c, 1.2) : h2(Math.floor(u * 1.4), k + t * 7) % 3 ? c : shade(c, 0.84)), shade(c, 1.12));
        z += 2.6;
        e += 1.05;
      }
      if (t < 2) {
        block(s, 48 + e + 1, 11 + e + 1, z, 38 - 2 * e, 36 - 2 * e, 7, (u, y, len) => (Math.abs(bay(u, len, 3)) < 0.7 && y < 5.6 ? shade(c, 1.26) : shade(c, 0.66)), shade(c, 1.06));
        z += 7;
        e += 0.6;
      }
    }
    const [ci, cj] = [68, 30];
    solid(s, ci, cj, z, 5, 'round', () => 4.6, () => shade(c, 0.8));
    solid(s, ci, cj, z + 5, 7, 'round', (t) => 6.2 * Math.sin(0.5 + t * 2.2), (az) => ((az * 30) % 1 < 0.4 ? shade(c, 0.76) : shade(c, 1.12)), { ledge: shade(c, 1.1) });
    solid(s, ci, cj, z + 12, 7, 'round', (t) => 3.4 * (1 - t) + 0.2, () => shade(c, 1.06));
  });
  for (let k = 0; k < 6; k++) L.add(112 + k, () => sunWheel(s, 20 + k * 14.6, 52.2, 9.4, 3.8, '#b58862'));
  // stairs and the straining horses in front
  L.add(134, () => {
    for (let k = 0; k < 17; k++) block(s, 100 + k * 0.7, 22, 0, 0.8, 16, 17 - k, () => c, k % 2 ? '#b8906c' : '#cda680');
  });
  for (let k = 0; k < 4; k++) L.add(138 + k * 7, () => {
    const i = 104 + (k % 2) * 8;
    const j = k < 2 ? 15 : 44;
    const q = s.q(i, j, 4);
    block(s, i - 4, j - 2, 0, 9, 5, 4, (u, z) => m(u, z), '#b8906c');
    sculpt(ctx, q.x, q.y, [[-5, 0, -4, 7, 1, 1.4, -1], [-3, 0, -3, 7, 1, 1.4, 1], [4, 3, 4, 8, 0.9, 1.4, -1], [6, 4, 5, 9, 0.9, 1.4, 1], [-4, 9, 4, 11, 3, 3], [4, 12, 7, 18, 2.2, 1.6], [7, 18.6, 10, 17, 1.6, 1], [-6, 10, -8, 5, 0.9, 0.6]] as Limb[], '#a98263');
  });
  // the dance hall platform with carved piers
  L.add(166, () => {
    block(s, 60, 66, 0, 26, 14, 6, frieze, '#b8906c');
    for (let k = 0; k < 10; k++) block(s, 62 + (k % 5) * 5, 68 + Math.floor(k / 5) * 8, 6, 2, 2, 12 - (h2(k, 3) % 5), (u, z) => (z % 3 < 0.8 ? shade(c, 1.2) : shade(c, 0.94)), shade(c, 1.14));
  });
  for (let k = 0; k < 14; k++) {
    const i = [4, 6, 3, 8, 122, 124, 6, 20, 34, 48, 98, 110, 122, 16][k];
    const j = [6, 24, 44, 62, 6, 60, 78, 76, 80, 74, 78, 74, 78, 68][k];
    const q = s.q(i, j);
    L.add(i + j, () => (k % 3 === 0 ? palm(ctx, q.x, q.y, 26, 4) : tree(ctx, q.x, q.y, 7 + (k % 3), '#4f8a3a')));
  }
  crowd(s, 18, 54, 100, 10, 20, 182, ['#d8453a', '#e8a02e', '#3f8a7a', '#b85a94', '#f4efe2']);
}

/** Nagara spire: curved square tower with a raised spine, horizontal mouldings, amalaka and kalasha. */
function nagara(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string) {
  solid(s, i, j, z, h, 'sq', (t) => r * (1 - 0.72 * t ** 1.9), (u, zz) => {
    const e = Math.abs(u);
    if (e < 0.24) return (Math.floor(u * 14 + 20) + Math.floor(zz * 1.2)) % 2 ? shade(c, 1.16) : shade(c, 0.96);
    if (e < 0.3 || (e > 0.62 && e < 0.68)) return shade(c, 0.58);
    if (e > 0.68) return zz % 4 < 1.4 ? shade(c, 0.74) : shade(c, 1.1);
    return zz % 2 < 0.7 ? shade(c, 0.72) : c;
  }, { ledge: shade(c, 1.08) });
  solid(s, i, j, z + h, r * 0.5, 'round', (t) => r * 0.48 * Math.sin(0.6 + t * 2), (az) => ((az * 16) % 1 < 0.4 ? shade(c, 0.72) : shade(c, 1.12)));
  finial(s, i, j, z + h + r * 0.45, r * 0.8 + 1, shade(c, 1.12));
}

/** Khajuraho temple on its platform: porch, halls and sanctum rising like a mountain range along i. */
function khajTemple(s: Sc, i: number, j: number, k: number, c: string) {
  const m = ashlar(c, 5, 2.2, 3.4);
  shadow(s, i, j, 52 * k, 24 * k, 60 * k);
  const pz = 9 * k;
  block(s, i, j, 0, 54 * k, 25 * k, pz, (u, z) => (z > pz - 1 ? shade(c, 1.18) : z < 1.4 ? shade(c, 0.86) : m(u, z)), shade(c, 1.1));
  const jm = j + 12.5 * k;
  // walls wrapped in three bands of figures
  const wall = (z1: number): Paint => (u, z) => {
    if (z < 3 * k) return z % 1.6 < 0.6 ? shade(c, 0.74) : shade(c, 1.08);
    if (z > z1 - 1.6) return shade(c, 1.2);
    const y = ((z - 3 * k) % 4.6) / 4.6;
    if (y > 0.86) return shade(c, 1.16);
    const d = Math.abs(((u * 1.1) % 1) - 0.5);
    const v = h2(Math.floor(u * 1.1), Math.floor((z - 3 * k) / 4.6), 3);
    return d < 0.2 && y > 0.68 && y < 0.82 ? shade(c, 1.3) : d < 0.3 && y < 0.7 && y > 0.06 ? shade(c, v % 2 ? 1.24 : 1.12) : shade(c, 0.58);
  };
  const part = (u: number, a: number, b: number, h: number) => block(s, i + u * k, jm - (b * k) / 2, pz, a * k, b * k, h * k, wall(h * k), shade(c, 1.06));
  // sanctum with its clustered spires
  part(6, 19, 19, 21);
  for (const [du, dv, r, h] of [[2, -5, 3, 22], [2, 5, 3, 22], [14, -5, 3, 22]] as [number, number, number, number][]) nagara(s, i + (8 + du) * k, jm + dv * k, pz + 20 * k, r * k, h * k, c);
  nagara(s, i + 15 * k, jm, pz + 20 * k, 7.6 * k, 74 * k, c);
  for (const [du, dv, r, h] of [[7, 5.6, 4, 40], [0.6, 6.6, 2.8, 24], [14, 0, 4.4, 44], [14, 6, 3, 24], [7, 8, 3, 22]] as [number, number, number, number][]) nagara(s, i + (8 + du) * k, jm + dv * k, pz + 20 * k, r * k, h * k, c);
  // halls with stepped pyramid roofs, lower toward the door
  for (const [u, a, b, h, rh] of [[25, 13, 17, 19, 26], [38, 8, 12, 16, 17], [46, 6, 9, 13, 11]] as number[][]) {
    part(u, a, b, h - 5);
    block(s, i + u * k, jm - (b * k) / 2, pz + (h - 5) * k, a * k, b * k, 5 * k, (x, z, len) => (z > 4 * k ? shade(c, 1.2) : Math.abs(bay(x, len, 3 * k)) > 1.1 * k ? shade(c, 1.1) : '#4a3626'));
    solid(s, i + (u + a / 2) * k, jm, pz + h * k, rh * k, 'sq', (t) => (Math.min(a, b) / 2 + 1) * k * (1 - Math.floor(t * 9) / 10), (x, z) => (z % ((rh * k) / 9) < 0.8 ? shade(c, 0.64) : Math.abs(x) < 0.16 ? shade(c, 1.2) : c), { ledge: shade(c, 1.14), sq: b > a ? 1.24 : 1 });
    finial(s, i + (u + a / 2) * k, jm, pz + (h + rh) * k, 3, shade(c, 1.1));
  }
  for (let q = 0; q < 8; q++) block(s, i + 54 * k + q * 0.8, jm - 3 * k, 0, 0.9, 6 * k, pz - q * (pz / 8), () => shade(c, 0.9), q % 2 ? shade(c, 1.1) : shade(c, 1.2));
}

function khajuraho(s: Sc) {
  const { ctx, L } = s;
  const path = (k: number, l: number) => Math.abs(l - 41 - Math.sin(k / 15) * 1.2) < 2.2 || Math.abs(k - 72) < 2 || Math.abs(l - 76) < 2;
  cells(s, 0, 0, SA, SB, (k, l) => (path(k, l) ? nz('#d2b48a', k, l) : turf('#74a848', k, l)));
  const c = '#cfa36c';
  L.add(60, () => khajTemple(s, 6, 6, 1.12, c));
  L.add(130, () => khajTemple(s, 78, 8, 0.78, '#c99a64'));
  L.add(141, () => khajTemple(s, 16, 48, 0.72, '#d4aa76'));
  // a flat-topped shrine with the great boar
  L.add(158, () => {
    block(s, 88, 52, 0, 20, 18, 6, (u, z) => ashlar(c, 2, 2)(u, z), shade(c, 1.1));
    for (const [u, v] of [[2, 2], [16, 2], [2, 14], [16, 14]] as XY[]) block(s, 88 + u, 52 + v, 6, 1.8, 1.8, 12, (_x, z) => (z % 4 < 1 ? shade(c, 1.2) : c));
    beast(ctx, s.q(98, 61, 6).x, s.q(98, 61, 6).y, 'buffalo', -1);
    solid(s, 98, 61, 18, 20, 'sq', (t) => 10 * (1 - Math.floor(t * 8) / 9), (x, z) => (z % 2.5 < 0.8 ? shade(c, 0.64) : Math.abs(x) < 0.12 ? shade(c, 1.2) : c), { ledge: shade(c, 1.12) });
    finial(s, 98, 61, 38, 4, shade(c, 1.1));
  });
  for (let k = 0; k < 20; k++) {
    const i = [4, 70, 76, 124, 122, 68, 8, 6, 64, 76, 116, 122, 118, 82, 66, 30, 48, 100, 112, 10][k];
    const j = [44, 4, 34, 36, 50, 30, 60, 74, 56, 66, 64, 80, 40, 80, 80, 80, 80, 80, 74, 80][k];
    const q = s.q(i, j);
    L.add(i + j, () => (k % 3 === 1 ? flowerTree(ctx, q.x, q.y, 6, '#d85a9a') : k % 3 ? bush(ctx, q.x, q.y, 3.4, '#4f8f3a') : tree(ctx, q.x, q.y, 7, '#4f8a3a')));
  }
  crowd(s, 6, 74, 116, 5, 14, 183, ['#d8453a', '#e8a02e', '#3f8a7a', '#b85a94', '#f4efe2']);
}

export function hinduTemple(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'konark' ? konark(s) : style === 'khajuraho' ? khajuraho(s) : meenakshi(s)), 2, 1);
}

// ================================================================= Bhaktapur

/** Newar temple: brick cella in dark carved timber under n tiled roofs propped on slanting struts. */
function newarTiers(s: Sc, i: number, j: number, z: number, r: number, n: number, h: number, rh: number) {
  const wood = '#5f3a26';
  let y = z;
  for (let k = 0; k < n; k++) {
    const q = r * (1 - k * (0.72 / n));
    const wr = q * 0.56;
    block(s, i - wr, j - wr, y, 2 * wr, 2 * wr, h, (u, zz, len) => {
      const d = bay(u, len, len / Math.max(1, Math.round(len / 3.4)));
      if (k === 0 && zz < h * 0.7) return Math.abs(d) > 1.2 ? wood : zz < 0.8 ? '#8f8878' : Math.abs(d) < 0.7 ? '#2e1e16' : shade(wood, 1.35);
      return Math.abs(d) < 0.8 && zz > h * 0.2 && zz < h * 0.74 ? (Math.floor(u * 4) % 2 ? '#2e1e16' : shade(wood, 1.3)) : zz > h * 0.84 ? wood : brick('#b05f42', 3)(u, zz);
    });
    // struts
    const m = Math.max(3, Math.round(q));
    for (let t = 0; t <= m; t++) for (const face of [0, 1]) {
      const u = -wr + (t / m) * 2 * wr;
      const o = -q + (t / m) * 2 * q;
      const a = face ? s.q(i + wr, j - u, y + h * 0.35) : s.q(i + u, j + wr, y + h * 0.35);
      const b = face ? s.q(i + q * 0.94, j - o * 0.9, y + h - 0.6) : s.q(i + o * 0.9, j + q * 0.94, y + h - 0.6);
      line(s.ctx, a.x, a.y, b.x, b.y, t % 2 ? '#a8693c' : '#7a4a2c', 1);
    }
    roof(s, i - q, j - q, y + h - 1, 2 * q, 2 * q, k === n - 1 ? rh * 1.5 : rh, '#8f5a42', { kind: 'hip', ridge: '#c08a5e', hem: '#d8a84a' });
    y += h - 1 + rh * 0.62;
  }
  solid(s, i, j, y + rh * 0.8, 8, 'round', (t) => (t < 0.3 ? 1.3 : 1.2 * (1 - t) + 0.1), () => '#e8b83a');
}

export function newar(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    cells(s, 0, 0, SA, SB, (k, l) => {
      // herringbone brick with stone bands
      if (k % 21 === 0 || l % 21 === 0) return nz('#b8ac98', k, l);
      return nz((k + (l >> 1)) % 3 === 0 ? '#9a5a44' : h2(k, l, 4) % 5 === 0 ? '#c07a5c' : '#ae6a50', k, l);
    });
    // terrace of old brick houses with carved windows
    for (let k = 0; k < 7; k++) {
      if (k === 2 || k === 3) continue;
      L.add(k * 18 + 6, () => {
        const i = 2 + k * 18;
        const h = 28 + (h2(k, 5) % 3) * 4;
        shadow(s, i, 3, 17, 12, h);
        block(s, i, 3, 0, 17, 12, h, facade({ mat: brick(pick(['#b8694c', '#a85c42', '#c07a58'], k), k), h, step: 4, rows: [[10.5, 15], [19, 24]], w: 1, kind: 0, glass: '#2e1e16', frame: '#5f3a26', belts: [9, 17.6], door: [2.4, 6.4, '#4a2c1c', 0], eave: 2 }));
        roof(s, i - 1.6, 1.4, h - 1, 20.2, 15.2, 8, '#8f5a42', { kind: 'gable', gable: '#a85c42', along: 'i' });
      });
    }
    // Nyatapola: five roofs over five terraces, guardians in pairs up the stair
    L.add(82, () => {
      const [i, j] = [54, 28];
      shadow(s, 34, 8, 40, 40, 50);
      for (let k = 0; k < 5; k++) {
        const r = 21 - k * 2.9;
        block(s, i - r, j - r, k * 6.4, 2 * r, 2 * r, 6.4, (u, z) => (z > 5.4 ? '#d8a888' : brick('#b4684c', k + 2)(u, z)), '#c89878');
      }
      newarTiers(s, i, j, 32, 15.6, 5, 14.6, 9);
    });
    L.add(106, () => {
      for (let k = 0; k < 20; k++) block(s, 50, 41.4 + k * 0.7, 0, 8, 0.8, 32 - k * 1.6, () => '#a88a74', k % 2 ? '#cbb8a4' : '#ddd0be');
      for (let k = 0; k < 5; k++) for (const d of [-1, 1]) {
        const j = 54 - k * 2.9;
        const z = k * 6.4 + 4;
        const q = s.q(54 + d * 6, j, z);
        block(s, 54 + d * 6 - 1.3, j - 1, z - 4, 2.6, 2.6, 4, () => '#a89a86', '#cbbfa8');
        // wrestlers, elephants, lions, griffins, goddesses
        const c = '#b0a48e';
        if (k === 0 || k === 4) sculpt(ctx, q.x, q.y, [[-1, 0, -0.7, 3.4, 0.9, 1], [1, 0, 0.7, 3.4, 0.9, 1], [0, 4, 0, 7, 1.7, 1.6], [-2, 7, -2.4, 3.6, 0.7, 0.7], [2, 7, 2.4, 3.6, 0.7, 0.7], [0, 9.6, 0, 10, 1.2, 1.1]] as Limb[], c);
        else sculpt(ctx, q.x, q.y, [[-1.6, 0, -1.4, 3, 0.8, 1], [1.4, 0, 1.2, 4, 0.8, 1], [-1.4, 3.4, 1.2, 6, 1.7, 1.7], [1.6, 8.4, 2, 8.8, k === 1 ? 1.9 : 1.6, 1.4], ...(k === 1 ? [[3, 7.6, 3.4, 3, 0.7, 0.5]] : [])] as Limb[], c);
      }
    });
    // Bhairavnath, broad under three roofs
    L.add(134, () => {
      shadow(s, 92, 22, 24, 24, 30);
      block(s, 91, 21, 0, 28, 26, 4, (u, z) => brick('#b4684c', 2)(u, z), '#c89878');
      newarTiers(s, 105, 34, 4, 14.4, 3, 14, 9);
    });
    // stone pillar with the kneeling king
    L.add(104, () => {
      const q = s.q(80, 40, 38);
      solid(s, 80, 40, 0, 4, 'sq', (t) => 3 - Math.floor(t * 2), () => '#a89a86', { ledge: '#cbbfa8' });
      solid(s, 80, 40, 4, 30, 'oct', () => 0.9, () => '#b8ac98');
      solid(s, 80, 40, 34, 4, 'round', (t) => 1.2 + t * 1.6, (az) => ((az * 10) % 1 < 0.5 ? '#c8902a' : '#e8b83a'), { ledge: '#ffd766' });
      sculpt(ctx, q.x, q.y, [[-1.6, 1, 1.8, 1, 1.3, 1.3], [0, 2, 0, 5, 1.4, 1.3], [0, 7, 0, 7.4, 1, 1], [1, 5, 2.4, 6, 0.6, 0.5]] as Limb[], '#e8b83a');
    });
    // Potters' Square: rows of clay pots drying on straw, wheels turning
    for (let r = 0; r < 4; r++) for (let k = 0; k < 13; k++) {
      const i = 16 + k * 2.6 + r * 0.6;
      const j = 60 + r * 3;
      const q = s.q(i, j);
      L.add(i + j, () => {
        if (k % 4 === 0) ell(ctx, q.x, q.y + 1, 6, 2.6, '#c8a868');
        const c = pick(['#8a4a34', '#b86a48', '#5a4a44'], r);
        ell(ctx, q.x, q.y - 1.4, 1.8, 1.7, c);
        ell(ctx, q.x + 0.5, q.y - 1.8, 0.8, 0.8, shade(c, 1.35));
        ell(ctx, q.x, q.y - 3, 1.1, 0.5, shade(c, 0.6));
      });
    }
    for (let k = 0; k < 3; k++) {
      const q = s.q(60 + k * 12, 66 + (k % 2) * 4);
      L.add(q.y - s.gy, () => {
        ell(ctx, q.x, q.y - 1, 5, 2.4, '#6f6458');
        ell(ctx, q.x, q.y - 2, 4.6, 2.1, '#a09484');
        px(ctx, q.x - 1.5, q.y - 7, 3, 5, '#a8603f');
        px(ctx, q.x + (f ? 0 : -1), q.y - 6.5, 1, 4, '#cf8a64');
        person(ctx, q.x - 6, q.y - 1, pick(['#e8e2d2', '#3a5a7a', '#c8453a'], k), '#c68e5e', '#d8b84a');
      });
    }
    crowd(s, 6, 50, 114, 32, 26, 191, ['#c8453a', '#2f3338', '#e8a02e', '#f0ece0', '#3f7a8a']);
  }, 2, 1);
}

// ================================================================= Punakha Dzong

export function dzong(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const far = skyline(bumps([[-62, 38, 78, 1.25], [-24, 38, 112, 1.25], [14, 40, 128, 1.25], [56, 42, 106, 1.25], [100, 38, 82, 1.25]]), 16, 131, 0.24, 1.15);
    field(s, 'h', { H: far, cut: true, col: (i, j, z) => (z < 22 && i < 127 && z % 6 < 1.3 ? '#a3a858' : z > 86 ? shade('#6f927c', 0.86 + vn(i, j - z / 5, 4) * 0.3) : forest('#5a8a44', '#42703a')(i, j, z)) });
    // the Mo Chhu and Pho Chhu meet at the tip of the spit
    const spit = (k: number, l: number) => Math.hypot(Math.max(0, k - 88) / 30, (l - 40 - (k > 88 ? (k - 88) * 0.2 : 0)) / 25);
    cells(s, 0, 0, SA, SB, (k, l) => {
      if (far(k, l) > 0.4) return null;
      const d = spit(k, l) + (vn(k / 5, l / 5, 7) - 0.5) * 0.06;
      if (d < 0.86) return Math.abs(l - 58) < 1.6 && k < 100 ? nz('#d2c4a6', k, l) : turf('#7bab4c', k, l);
      if (d < 0.96) return h2(k, l, 3) % 3 ? nz('#b8b0a0', k, l) : '#d0c9ba';
      if (l > 79) return turf('#74a548', k, l);
      return l > 58 ? wat(d < 1.05 ? '#8fc4bc' : '#5aa0a4', k, l, f) : wat(d < 1.05 ? '#a4ccc8' : '#6fb0b8', k, l, f);
    });
    const wall = (h: number, seed: number, rows: number[]): Paint => {
      const m = plaster('#f4f0e6', seed);
      return (u, z, len) => {
        if (z > h - 1.4) return Math.floor(u * 2) % 2 ? '#e0a83a' : '#7a3a24';
        if (z > h - 6) return Math.abs(bay(u, len, 5)) < 0.9 && Math.abs(z - h + 3.6) < 1.5 ? '#e8b83a' : '#8f3a2a'; // khemar band with gilded discs
        for (const r of rows) if (z > r && z < r + 6) {
          const d = bay(u, len, 5.4);
          // rabsel windows in painted timber
          if (Math.abs(d) < 1.7) return Math.abs(d) > 1.3 || z > r + 5 ? '#b8683a' : z < r + 0.8 ? '#e0a83a' : Math.abs(d) < 0.2 ? '#d8a45a' : '#3a2a22';
        }
        return z < 1.6 ? '#cfc8b8' : m(u, z);
      };
    };
    const rf = (i: number, j: number, z: number, a: number, b: number, h: number, c = '#c8a24a') => roof(s, i, j, z, a, b, h, c, { kind: 'hip', ridge: '#f0d078', hem: '#a8452f', rib: 0.9 });
    // four ranges round the courtyards, battered white walls
    L.add(76, () => {
      const [I, J, A, B0] = [22, 20, 74, 34];
      shadow(s, I, J, A, B0, 40);
      block(s, I + 5, J, 0, A - 10, 9, 32, wall(32, 1, [18]), '#d2c4a6');
      rf(I + 2, J - 3, 31, A - 4, 15, 9);
      block(s, I, J + 4, 0, 10, B0 - 8, 32, wall(32, 2, [18]), '#d2c4a6');
      rf(I - 3, J + 1, 31, 16, B0 - 2, 9);
      // the utse, six storeys, with a gilded lantern
      block(s, I + 28, J + 9, 0, 20, 17, 62, wall(62, 4, [22, 36, 48]), '#d2c4a6');
      rf(I + 24, J + 5, 61, 28, 25, 9);
      block(s, I + 32, J + 12, 66, 12, 11, 8, wall(8, 5, []), '#d2c4a6');
      rf(I + 29, J + 9, 73, 18, 17, 10, '#e2b448');
      solid(s, I + 38, J + 17.5, 82, 9, 'round', (t) => (t < 0.35 ? 1.6 : 1.5 * (1 - t) + 0.1), () => '#f6cf62');
      block(s, I + A - 12, J + 4, 0, 12, B0 - 8, 32, wall(32, 6, [10, 18]), '#d2c4a6');
      rf(I + A - 15, J + 1, 31, 18, B0 - 2, 9);
      block(s, I, J + B0 - 10, 0, A, 10, 30, (u, z, len, face) => {
        const d = Math.abs(u - len * 0.3);
        if (!face && d < 4 && z < 17) return d > 3 || z > 15 ? '#e0a83a' : z > 12 ? '#a8452f' : '#3a2a22';
        return wall(30, 7, [9, 17])(u, z, len, face);
      }, '#d2c4a6');
      rf(I - 3, J + B0 - 13, 29, A + 6, 16, 10);
      // corner towers
      for (const [i, j] of [[I - 1, J + B0 - 11], [I + A - 11, J + B0 - 11]] as XY[]) {
        block(s, i, j, 0, 12, 12, 42, wall(42, 8, [18, 28]), '#d2c4a6');
        rf(i - 3, j - 3, 41, 18, 18, 9);
        finial(s, i + 6, j + 6, 49, 5, '#f6cf62');
      }
      // steep timber stair to the door
      for (let k = 0; k < 12; k++) block(s, I + A * 0.3 - 3, J + B0 + k * 0.6, 0, 6, 0.7, 8 - k * 0.65, () => '#8a5a38', k % 2 ? '#b88a5a' : '#a87a4c');
    });
    // cantilevered bridge between two white gate towers
    L.add(140, () => {
      const i = 34;
      for (const j of [59, 77]) {
        block(s, i - 2, j, 0, 11, 6, 20, wall(20, 9, [8]), '#d2c4a6');
        rf(i - 4, j - 2, 19, 15, 10, 6);
      }
      block(s, i, 65, 6, 7, 12, 2, planks('#7a5236'), '#a87a4c');
      for (let k = 0; k < 4; k++) for (const [j, d] of [[65, 1], [77, -1]] as XY[]) {
        const a = s.q(i + 7, j, 1 + k * 1.5);
        const b = s.q(i + 7, j + d * (1.4 + k * 1.3), 1 + k * 1.5);
        line(ctx, a.x, a.y, b.x, b.y, '#6a4630', 1.2);
      }
      block(s, i + 6.4, 65, 8, 0.6, 12, 8, (u, z, len) => (z < 3 || z > 7 || Math.abs(bay(u, len, 2)) > 0.8 ? '#8a5a38' : null), null);
      roof(s, i - 1, 63, 15, 9, 16, 4, '#8a6a4a', { kind: 'gable', along: 'j', rib: 0.8 });
    });
    // jacarandas in bloom, cypress, prayer flag poles
    for (let k = 0; k < 13; k++) {
      const i = [14, 22, 50, 64, 78, 92, 100, 104, 12, 16, 108, 56, 86][k];
      const j = [56, 62, 61, 60, 61, 60, 52, 40, 40, 26, 48, 63, 63][k];
      const q = s.q(i, j);
      L.add(i + j, () => (k % 4 === 3 ? pine(ctx, q.x, q.y, 24, '#3a6a48') : flowerTree(ctx, q.x, q.y, 7 + (k % 2), k % 2 ? '#9a7ad0' : '#8a68c4')));
    }
    for (let k = 1; k < 6; k++) {
      const q = s.q(8 + k * 21, 81);
      L.add(q.y - s.gy, () => {
        px(ctx, q.x, q.y - 30, 1, 30, '#7a6650');
        for (let y = 0; y < 22; y += 0.5) px(ctx, q.x + 0.7, q.y - 29 + y, 3 + Math.sin(y / 3 + f * 2) * 0.8, 0.5, pick(['#f4f2ec', '#3a78b8', '#e8c23a', '#c8453a', '#3f9a5c'], k));
      });
    }
    for (let k = 0; k < 4; k++) bird(ctx, s.q(100 + k * 6, 60).x, s.q(100 + k * 6, 60).y - 40 - k * 5, f + k, '#f2f2ee');
    crowd(s, 40, 57, 58, 4, 14, 192, ['#8a2f34', '#a83a34', '#e07a28', '#3a4a6a']);
  }, 2, 1);
}
