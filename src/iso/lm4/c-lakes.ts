/**
 * Part C, lakes and shores: Dal, Phewa, Lake Pichola (Udaipur), Pangong, Attabad, Issyk-Kul,
 * the stilt fishermen of Koggala, Inle.
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, ashlar, bay, beast, bird, block, bumps, grid, bush, cells, chedi, chhatri, clamp, crowd, cupola, fbm, field, flowerTree, lotus, merlons, mist, nz, palm,
  person, pick, pine, planks, poplar, rocky, roof, scene, shade, shadow, shoreD, skiff, skyline, solid, st, tree, turf, vn, wat, type Col, type Sc, type XY, crags, teeth,
} from './c-kit';

/** Lake with shallows, a beach and the land round it, wherever the hills leave the floor free. */
function lakeFloor(s: Sc, H: (i: number, j: number) => number, D: (k: number, l: number) => number, o: { deep: string; mid: string; shoal: string; beach: string; land: Col; at?: [number, number] }) {
  const [a, b] = o.at ?? [0.6, 0.88];
  cells(s, 0, 0, SA, SB, (k, l) => {
    if (H(k, l) > 0.4) return null;
    const d = D(k, l) + (vn(k / 4, l / 4, 12) - 0.5) * 0.05;
    return d < a ? wat(o.deep, k, l, s.f) : d < b ? wat(o.mid, k, l, s.f) : d < 0.97 ? wat(o.shoal, k, l, s.f) : d < 1.05 ? nz(o.beach, k, l) : o.land(k, l);
  });
}

function dal(s: Sc) {
  const { ctx, f, L } = s;
  // the Zabarwan hills with the snowy Pir Panjal behind
  const far = bumps([[-8, 36, 126, 1.05], [28, 34, 150, 1.05], [66, 36, 122, 1.05], [-52, 34, 92, 1.1], [104, 34, 88, 1.1]]);
  const hill = bumps([[-30, 44, 60, 1.4], [48, 50, 66, 1.4], [100, 40, 50, 1.4]]);
  const A = skyline(far, 14, 31, 0.36, 1.1);
  const B2 = skyline(hill, 21, 32, 0.2, 1.1);
  const H = (i: number, j: number) => Math.max(A(i, j), B2(i, j));
  const hi = grid(A);
  const lo = grid(B2);
  const rock = rocky({ rock: '#7d8590', green: '#5f7a56', greenTop: 34, snow: 66 });
  field(s, 'h', { H, cut: true, g: 0.75, col: (i, j, z, sl, t) => (lo(i, j) >= hi(i, j) ? shade(fbm(i / 6, j / 6, 3) > 0.5 ? '#6f8a50' : '#547546', 0.8 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.4) : rock(i, j, z, sl, t)) });
  const D = (k: number, l: number) => shoreD(k, l, 66, 46, 66, 28, 4);
  lakeFloor(s, H, D, { deep: '#4f8894', mid: '#649ba2', shoal: '#83b0a8', beach: '#9a9a72', land: (k, l) => (l > 73 && l < 77 ? nz('#c4b698', k, l) : turf('#6f9a48', k, l)) });
  mist(ctx, s.q(14, 16).x, s.q(14, 16).y - 20, 80, f, 0.25);
  mist(ctx, s.q(70, 14).x, s.q(70, 14).y - 18, 90, f + 1, 0.22);
  lotus(s, 6, 52, 34, 16, 90, (i, j) => D(i, j) < 0.94);
  // carved cedar houseboats moored end to end
  for (let k = 0; k < 4; k++) L.add(30 + k * 28, () => {
    const i = 16 + k * 26;
    const j = 24 + (k % 2) * 2;
    const c = pick(['#a06a3e', '#8f5c34', '#b0784a', '#986238'], k);
    shadow(s, i, j, 22, 7, 8, 0.3);
    block(s, i - 1.6, j, 0, 25, 7, 3, (u, z) => (z > 2.2 ? '#c89a66' : planks('#5f3d24', 1)(u, z)), '#a87a4c');
    block(s, i, j + 0.8, 3, 21, 5.4, 9, (u, z, len) => {
      const d = bay(u, len, 2.6);
      if (z > 7.6) return Math.floor(u * 3) % 2 ? '#d8a870' : '#6f4526'; // fretwork eaves
      if (Math.abs(d) < 0.8 && z > 2.6 && z < 6.8) return Math.abs(d) < 0.12 ? '#e6cfa6' : z > 5.6 ? '#b8453a' : '#3a3230';
      return planks(c, 0.8, k)(u, z);
    });
    roof(s, i - 0.8, j + 0.2, 12, 22.6, 6.6, 3, '#7a5236', { kind: 'gable', gable: c, rib: 0.7 });
    // veranda with cushions at the bow
    block(s, i + 21, j + 1, 3, 2.4, 5, 2, () => '#c8453a', '#e0b04a');
    for (const v of [1, 6]) block(s, i + 23, j + v - 0.2, 3, 0.4, 0.4, 8, () => '#c89a66');
    block(s, i + 20.6, j + 0.6, 11, 3.4, 6, 0.8, () => '#8a5c38', '#a5744a');
  });
  // shikaras under embroidered canopies; the floating vegetable market
  for (let k = 0; k < 7; k++) {
    const i = 24 + ((k * 31) % 84);
    const j = 38 + ((k * 13) % 26);
    const q = s.q(i, j);
    L.add(i + j, () => {
      const cargo = k % 3 === 1;
      skiff(ctx, q.x, q.y, 14, '#7a4e2c', f + k, cargo ? undefined : pick(['#c8453a', '#e0b83a', '#3f8f5a', '#b84a7a', '#d8782e'], k));
      if (cargo) for (let m = 0; m < 22; m++) ell(ctx, q.x - 7 + (h2(m, k) % 13), q.y - 5 + (h2(m, k) % 13) * 0.4 + (m % 3), 1.2, 1, pick(['#6fa83a', '#d8503f', '#e8b83a', '#e87aa8', '#f0ead8', '#8a5aa0'], m + k));
      person(ctx, q.x + 10, q.y + 1, pick(['#7a6a58', '#5a6a7a', '#8a7a5f'], k), '#e0b48a');
      line(ctx, q.x + 11, q.y - 6, q.x + 15, q.y + 3, '#b08a54', 0.7);
    });
  }
  // chinars in autumn, a poplar row
  for (let k = 0; k < 8; k++) {
    const q = s.q(6 + k * 16, 79 + (k % 2) * 2);
    L.add(q.y - s.gy, () => (k % 4 === 3 ? poplar(ctx, q.x, q.y, 26, '#c8a23a') : tree(ctx, q.x, q.y, 9 + (k % 2) * 2, pick(['#c86a2a', '#b84e26', '#d8903a'], k))));
  }
  for (let k = 0; k < 4; k++) bird(ctx, s.q(50 + k * 9, 40).x, s.q(50 + k * 9, 40).y - 44 - (k % 2) * 8, f + k, '#e8e8e4');
  crowd(s, 6, 73, 116, 4, 12, 170);
}

function phewa(s: Sc) {
  const { ctx, f, L } = s;
  // the Annapurna range; the twin horns of Machapuchare stand alone in the middle
  const range = bumps([[-58, 34, 120, 0.95], [-26, 32, 146, 0.95], [6, 30, 142, 0.95], [70, 34, 132, 0.95], [102, 34, 104, 0.95]]);
  const fish = bumps([[38, 28, 160, 1.25], [33.5, 15, 176, 1.1], [43, 13, 171, 1.1]]);
  const A = crags((x) => Math.max(range(x), fish(x)) * (0.9 + 0.14 * teeth(x, 5)), 15, 41, 0.42, 1.05);
  const B2 = skyline(bumps([[-60, 40, 56, 1.4], [-14, 44, 66, 1.4], [36, 42, 52, 1.4], [82, 48, 64, 1.4]]), 23, 42, 0.18, 1.1);
  const H = (i: number, j: number) => Math.max(A(i, j), B2(i, j));
  const hi = grid(A);
  const lo = grid(B2);
  const rock = rocky({ rock: '#8590a2', snow: 62, shed: 3 });
  field(s, 'h', { H, cut: true, g: 0.75, col: (i, j, z, sl, t) => {
    if (lo(i, j) < hi(i, j)) return rock(i, j, z, sl, t);
    // terraces low down, forest above
    return z < 30 && i < 127 && z % 6 < 1.4 ? '#a9a85a' : shade(fbm(i / 6, j / 6, 3) > 0.5 ? '#4f8240' : '#3f7038', 0.8 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.42);
  } });
  const D = (k: number, l: number) => shoreD(k, l, 68, 47, 64, 25, 5);
  lakeFloor(s, H, D, { deep: '#3f8a94', mid: '#559ea2', shoal: '#7cb8aa', beach: '#a59c74', land: (k, l) => (l > 74 && l < 78 ? nz('#c9b48e', k, l) : turf('#6aa046', k, l)) });
  mist(ctx, s.q(10, 14).x, s.q(10, 14).y - 40, 80, f, 0.3);
  mist(ctx, s.q(80, 12).x, s.q(80, 12).y - 44, 90, f + 1, 0.3);
  // Tal Barahi: a two-tiered pagoda temple on its islet
  const isle = (k: number, l: number) => Math.hypot((k - 62) / 11, (l - 43) / 8);
  cells(s, 50, 34, 24, 18, (k, l) => (isle(k, l) < 0.72 ? nz('#c9bda4', k, l) : isle(k, l) < 0.9 ? turf('#5f9a40', k, l) : isle(k, l) < 1 ? nz('#8f8672', k, l) : null));
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * 6.28;
    const q = s.q(62 + Math.cos(a) * 9, 43 + Math.sin(a) * 6.6);
    if (k !== 1 && k !== 2) L.add(105 + (Math.cos(a) * 9 + Math.sin(a) * 6.6), () => tree(ctx, q.x, q.y, 5, k % 2 ? '#3f7f3a' : '#4f9040'));
  }
  L.add(106, () => {
    block(s, 56, 37, 0, 12, 12, 3, (u, z) => ashlar('#c4b8a0', 2, 1.6)(u, z), '#d8ceb8');
    block(s, 58.4, 39.4, 3, 7.2, 7.2, 9, (u, z, len) => (Math.abs(bay(u, len, 3.4)) < 1 && z < 6 ? '#4a2c1e' : '#e6dcc8'));
    roof(s, 55.6, 36.6, 10, 12.8, 12.8, 6, '#a8452f', { kind: 'hip', curl: 1.4, hem: '#e8c04a' });
    block(s, 60, 41, 14, 4, 4, 6, () => '#d8c8a8');
    roof(s, 58.2, 39.2, 18, 7.6, 7.6, 8, '#b34a32', { kind: 'hip', curl: 1.4, hem: '#e8c04a' });
    solid(s, 62, 43, 25, 6, 'round', (t) => 0.9 * (1 - t) + 0.1, () => '#e8c04a');
  });
  // doongas in a painted row along the shore, some out on the water
  for (let k = 0; k < 15; k++) {
    const out = k > 10;
    const i = out ? [26, 44, 92, 112][k - 11] : 12 + k * 10;
    const j = out ? [44, 60, 52, 46][k - 11] : 67 + (k % 2);
    const q = s.q(i, j);
    L.add(i + j, () => {
      skiff(ctx, q.x, q.y, out ? 11 : 9, pick(['#c8453a', '#3a78b8', '#e0b83a', '#3f9a5c', '#d8782e', '#8a5aa0'], k), out ? f + k : 0);
      if (out) for (const u of [-3, 4]) person(ctx, q.x + u, q.y + u / 2, pick(['#e8823a', '#e8e4da', '#3a6f9e'], k + u + 9), '#a8704a');
    });
  }
  // paragliders from Sarangkot
  for (let k = 0; k < 3; k++) {
    const q = s.q(20 + k * 30, 30);
    const x = q.x + f * 1.5;
    const y = q.y - 92 + k * 14;
    const c = pick(['#d8503f', '#e8b83a', '#3f8ac0'], k);
    for (let m = -7; m <= 7; m += 0.5) px(ctx, x + m, y - 4 * Math.sqrt(1 - (m / 7.4) ** 2), 0.5, 2, Math.floor((m + 8) / 2) % 2 ? c : shade(c, 1.25));
    for (const m of [-6, -2, 2, 6]) line(ctx, x + m, y - 1, x, y + 8, 'rgba(60,60,70,0.7)', 0.5);
    px(ctx, x - 0.5, y + 7, 1.5, 3, '#33363c');
  }
  for (let k = 0; k < 9; k++) {
    const q = s.q(5 + k * 14, 81);
    L.add(q.y - s.gy, () => (k % 2 ? tree(ctx, q.x, q.y, 8, '#4f8a3a') : bush(ctx, q.x, q.y, 3.6, '#d85a7a')));
  }
  crowd(s, 6, 73, 118, 5, 16, 171, ['#e8823a', '#c8453a', '#f0ece0', '#3a6f9e', '#8a5aa0']);
}

function udaipur(s: Sc) {
  const { ctx, f, L } = s;
  const H = skyline(bumps([[-62, 34, 74, 1.2], [-30, 30, 88, 1.2], [0, 30, 96, 1.2], [36, 34, 90, 1.2], [76, 38, 84, 1.2], [110, 30, 62, 1.2]]), 13, 51, 0.24, 1.1);
  field(s, 'h', { H, cut: true, col: rocky({ rock: '#a08d6a', green: '#7f8a50', greenTop: 74 }) });
  const D = (k: number, l: number) => shoreD(k, l, 66, 56, 74, 26, 2);
  lakeFloor(s, H, D, { deep: '#4a7f94', mid: '#5c93a2', shoal: '#7fb0ae', beach: '#c4b48e', land: (k, l) => nz('#c2b190', k, l) });
  const w = '#f0e5cc';
  // City Palace: a cliff of cream stone, storeys of jharokhas, octagonal towers and cupolas
  L.add(18, () => {
    shadow(s, 8, 12, 116, 14, 30);
    for (let k = 0; k < 4; k++) block(s, 6, 26 + k * 1.4, 0, 120, 1.5, 4 - k, () => '#b8a88a', '#ddd0b4'); // ghats
    let i = 8;
    for (let k = 0; i < 120; k++) {
      const a = [14, 11, 16, 12, 18, 12, 15, 14][k % 8];
      const h = [38, 52, 44, 60, 48, 56, 42, 34][k % 8];
      const at = i;
      const m = ashlar(shade(w, 0.96 + (k % 3) * 0.03), k + 2, 3, 4);
      block(s, at, 13, 0, a, 13, h, (u, z, len, face) => {
        if (z > h - 1) return '#fffaf0';
        if (z < 14) return z < 9 && Math.abs(bay(u, len, 4.4)) < 1.4 && Math.abs(bay(u, len, 4.4)) < 1.5 - Math.max(0, z - 7) * 0.6 ? '#7a6a54' : m(u, z);
        const d = bay(u, len, 3.4);
        const y = (z - 14) % 11;
        if (Math.abs(z - 14) < 0.7 || y < 0.6) return '#d8c8a4';
        if (Math.abs(d) < 1 && y > 3 && y < 8.4 - Math.abs(d) * 1.2) return (face + Math.floor(z / 11) + Math.floor(u / 3.4)) % 4 === 0 ? pick(['#4f8a9a', '#c8a03a', '#7a9a6a'], Math.floor(u)) : '#5f5648';
        if (Math.abs(d) < 1.4 && y > 2.2 && y < 9) return '#fffaf0';
        return m(u, z);
      }, '#d8cbae');
      merlons(s, at, 13, h, a, 13, w, 2, 1.4);
      // projecting balcony with a curved roof
      if (k % 2 === 0) {
        block(s, at + a / 2 - 2.4, 26, h - 16, 4.8, 1.8, 8, (u, z, len) => (z < 2.2 ? '#e2d4b4' : Math.abs(bay(u, len, 1.6)) < 0.55 && z < 6.6 ? '#4f463a' : '#fbf4e2'), '#fffaf0');
        roof(s, at + a / 2 - 3, 25.4, h - 8.4, 6, 3, 2.6, '#e8dcc0', { kind: 'hip', rib: 0 });
      } else {
        solid(s, at + a / 2, 25, h - 20, 26, 'oct', () => 3.6, (u, z) => (z % 12 > 4 && z % 12 < 9.4 && Math.abs(u) < 0.5 ? '#5f5648' : z % 12 < 1 ? '#d8c8a4' : w));
        cupola(s, at + a / 2, 25, h + 6, 3.7, 8, '#f8f0dc', { ribs: 12, tip: '#e0b83a' });
      }
      for (const u of [2, a - 2]) chhatri(s, at + u, 16, h, 1.7, '#f4ead2', '#fbf4e2');
      i += a;
    }
  });
  // the Lake Palace, white marble rising straight from the water
  L.add(112, () => {
    const i = 48;
    const j = 45;
    const a = 38;
    const b = 22;
    const m = ashlar('#f7f5f0', 4, 3, 4);
    // reflection
    for (let u = 0; u < 60; u++) {
      const q = u < 38 ? s.q(i + u, j + b) : s.q(i + a, j + b - (u - 38));
      for (let y = 1; y < 13; y += 2) px(ctx, q.x - 1 + ((y + f * 2) % 4) * 0.5, q.y + y, 1.5, 0.5, `rgba(250,250,246,${0.5 - y * 0.035})`);
    }
    const arc = (h: number) => (u: number, z: number, len: number) => {
      const d = bay(u, len, 3.2);
      if (z < 1.2) return '#b9c4bf';
      if (z > h - 0.8) return '#ffffff';
      if (z > h - 2.6) return '#dcdad2';
      const y = (z - 1) % 9.4;
      return Math.abs(d) < 1 && y > 2.4 && y < 7.4 - Math.abs(d) ** 2 * 1.4 ? (y < 3.6 ? '#ffffff' : '#7f93a2') : m(u, z);
    };
    // four ranges round a garden court
    block(s, i, j, 0, a, 6, 16, arc(16), '#efece4');
    block(s, i, j + 6, 0, 7, b - 12, 16, arc(16), '#efece4');
    cells(s, i + 7, j + 6, a - 14, b - 12, (k, l) => (Math.hypot((k - i - a / 2) / 5, (l - j - b / 2) / 2.4) < 1 ? wat('#5fa8b4', k, l, f) : turf('#5f9a40', k, l)), 8);
    for (let k = 0; k < 5; k++) palm(ctx, s.q(i + 10 + k * 5, j + 8 + (k % 2) * 5, 8).x, s.q(i + 10 + k * 5, j + 8 + (k % 2) * 5, 8).y, 17, k % 2 ? 2 : -2);
    block(s, i + a - 8, j + 5, 0, 8, b - 5, 19, arc(19), '#f3f0e8');
    block(s, i, j + b - 7, 0, a - 8, 7, 13, arc(13), '#f3f0e8');
    block(s, i + 12, j + b - 7.4, 13, 9, 7, 8, arc(8), '#f7f4ee');
    for (const [u, v, z] of [[2, 2, 16], [a - 3, 2, 16], [a - 6, 8, 19], [a - 2, 8, 19], [2, b - 2, 13], [13.6, b - 2, 21], [19.6, b - 2, 21], [a - 6, b - 2, 19], [a - 2, b - 2, 19]] as [number, number, number][]) chhatri(s, i + u, j + v, z, 1.8, '#fbfaf6', '#ffffff');
    // landing stage
    block(s, i + 14, j + b, 0, 6, 3, 1.4, () => '#d8d4c8', '#f4f1e8');
  });
  for (let k = 0; k < 4; k++) {
    const i = [30, 46, 98, 112][k];
    const j = [50, 74, 66, 50][k];
    const q = s.q(i, j);
    L.add(i + j, () => skiff(ctx, q.x, q.y, 13, '#f1efe8', f + k, pick(['#c8453a', '#e8e4da', '#d8902e'], k)));
  }
  for (let k = 0; k < 3; k++) bird(ctx, s.q(76 + k * 7, 40).x, s.q(76 + k * 7, 40).y - 54 - k * 5, f + k, '#efefe8');
  crowd(s, 12, 27, 108, 4, 16, 175, ['#d8453a', '#e8a02e', '#d85a9a', '#f0ece0', '#3f8a9a']);
}

function pangong(s: Sc) {
  const { ctx, f, L } = s;
  const H = skyline(bumps([[-66, 34, 76, 1.15], [-32, 36, 116, 1.15], [2, 34, 104, 1.15], [38, 40, 132, 1.15], [78, 36, 104, 1.15], [110, 32, 74, 1.15]]), 21, 61, 0.34, 1.2);
  const bands = ['#a58a68', '#94765a', '#b59a78', '#9a7f70', '#ab8a62'];
  const rock = rocky({ rock: '#a08666', snow: 92 });
  field(s, 'h', { H, cut: true, g: 0.75, col: (i, j, z, sl, t) => {
    const c = rock(i, j, z, sl, t);
    if (z > 84) return c;
    // bare Changthang slopes in ochre, rust and violet, fans of scree at the foot
    const b = Math.floor((z + i * 0.35 + vn(i / 12, j / 12, 5) * 30) / 15);
    return z < 12 ? shade('#c0a986', 0.92 + vn(i, j, 6) * 0.14) : shade(bands[((b % 5) + 5) % 5], 0.86 + vn(i / 1.4, j / 1.4 - z / 7, 7) * 0.28);
  } });
  const D = (k: number, l: number) => (l < 44 ? shoreD(k, l, 64, 44, 88, 21, 3) : shoreD(k, l, 64, 44, 88, 19, 5));
  lakeFloor(s, H, D, { deep: '#1f5fa8', mid: '#2f8cc0', shoal: '#74cdd0', beach: '#e2dac4', at: [0.5, 0.8], land: (k, l) => (Math.abs(l - 77 - Math.sin(k / 16)) < 1.6 ? nz('#a8977a', k, l) : h2(k, l, 3) % 23 === 0 ? '#9a8a6c' : nz('#c9b795', k, l)) });
  // camp domes and pitched tents
  for (let k = 0; k < 5; k++) {
    const i = 10 + k * 11;
    const j = 69 + (k % 2) * 3;
    L.add(i + j, () => {
      if (k % 2) {
        cupola(s, i, j, 0, 4.4, 9, '#f0eee6', { ribs: 6, pat: (az, z) => (Math.abs(az - 0.13) < 0.05 && z < 5 ? '#7a6a58' : null) });
      } else {
        roof(s, i - 4, j - 3, 0, 9, 7, 9, pick(['#e0913a', '#c8503f', '#4f8ab0'], k / 2), { kind: 'gable', gable: '#f2e6cc', rib: 0, along: 'i' });
      }
    });
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(74 + (h2(k, 3) % 44), 67 + (h2(k, 4) % 9));
    L.add(q.y - s.gy, () => beast(ctx, q.x, q.y, 'yak', k % 2 ? 1 : -1, f));
  }
  // motorcycles on the shore track
  for (let k = 0; k < 4; k++) {
    const q = s.q(24 + k * 15 + f * 2, 77);
    L.add(q.y - s.gy, () => {
      for (const u of [-4, 4]) {
        ell(ctx, q.x + u, q.y + u / 2 - 2, 2, 2.4, '#1e1f22');
        ell(ctx, q.x + u, q.y + u / 2 - 2, 1, 1.2, '#8a8d92');
      }
      line(ctx, q.x - 4, q.y - 4, q.x + 4, q.y - 2, '#5a5f66', 1.5);
      ell(ctx, q.x + 1, q.y - 5, 2.4, 1.6, pick(['#2f3338', '#b8392f', '#3a5a4a'], k));
      px(ctx, q.x - 5, q.y - 7, 3, 3, '#7a6a4a');
      person(ctx, q.x - 1, q.y - 3, pick(['#33424f', '#d8782e', '#3f7a6a'], k), '#c68e5e', '#22242a');
      for (let m = 0; m < 5; m++) px(ctx, q.x - 8 - m * 2, q.y - 3 - (m % 3), 1.5, 1, 'rgba(214,196,160,0.6)');
    });
  }
  // cairns with prayer flags
  L.add(150, () => {
    const a = s.q(88, 64);
    const b = s.q(108, 64);
    for (const q of [a, b]) {
      px(ctx, q.x, q.y - 17, 1, 17, '#8a6a4a');
      for (let m = 0; m < 4; m++) ell(ctx, q.x + 0.5, q.y - m * 1.6, 3.4 - m * 0.7, 1.5, m % 2 ? '#b0a08a' : '#978872');
    }
    for (let t = 0; t < 1; t += 0.04) px(ctx, a.x + (b.x - a.x) * t, a.y - 17 + (b.y - a.y) * t + Math.sin(t * Math.PI) * 5 + ((f + Math.floor(t * 25)) % 2) * 0.5, 1.5, 2.5, pick(['#3a78b8', '#f4f2ec', '#c8453a', '#3f9a5c', '#e8c23a'], Math.floor(t * 25)));
  });
  for (let k = 0; k < 5; k++) bird(ctx, s.q(50 + k * 8, 50).x, s.q(50 + k * 8, 50).y - 26 - (k % 2) * 7, f + k, '#f2f2ee');
}

function attabad(s: Sc) {
  const { ctx, f, L } = s;
  // the Passu Cathedral: broad-based cones crowded into one saw-toothed ridge
  const cones = bumps([[-68, 34, 84, 1], [-38, 36, 122, 1], [-12, 34, 160, 1], [15, 36, 184, 1.05], [44, 34, 164, 1], [73, 36, 130, 1], [106, 34, 90, 1]]);
  const H = crags((x) => cones(x) * (0.86 + 0.2 * teeth(x, 3)), 21, 71, 0.42, 1.15);
  field(s, 'h', { H, cut: true, con: 0.52, col: rocky({ rock: '#8f8172', strata: 2, snow: 122, shed: 5 }) });
  const D = (k: number, l: number) => shoreD(k, l, 66, 45, 72, 24, 5);
  lakeFloor(s, H, D, { deep: '#1fa3b4', mid: '#35bcc4', shoal: '#7edcd4', beach: '#c0b295', at: [0.55, 0.85], land: (k, l) => (l > 76 && l < 81 ? nz(l === 78 && k % 7 < 4 ? '#d8d4c4' : '#77736c', k, l) : h2(k, l, 3) % 17 === 0 ? '#8f836c' : nz('#ab9c80', k, l)) });
  // jet boats and wooden ferries
  for (let k = 0; k < 4; k++) {
    const i = [30, 60, 88, 46][k] + (k < 3 ? f * 3 : 0);
    const j = [42, 36, 52, 58][k];
    const q = s.q(i, j);
    L.add(i + j, () => {
      if (k < 3) for (let m = 0; m < 26; m++) {
        const t = m / 26;
        for (const d of [-1, 1]) px(ctx, q.x - 9 - t * 20 + d * t * 6, q.y - 4 - t * 10 - d * t * 3, 2 - t, 0.7, `rgba(255,255,255,${0.9 - t * 0.8})`);
      }
      skiff(ctx, q.x, q.y, k < 3 ? 11 : 16, pick(['#f1f0ea', '#c8453a', '#e0b83a', '#3a6f9e'], k), f + k, k === 3 ? '#d8782e' : undefined);
      if (k < 3) px(ctx, q.x + 1, q.y - 6, 4, 2.5, '#48606e');
      person(ctx, q.x - 3, q.y - 1, pick(['#e8782e', '#3a78b8', '#d8453a'], k), '#c68e5e');
    });
  }
  // suspension footbridge over the inlet: cables, hangers, plank deck
  L.add(170, () => {
    const p = (t: number, z: number): XY => {
      const q = s.q(90 + t * 34, 62 + t * 6, 11 - Math.sin(t * Math.PI) * 5 + z);
      return [q.x, q.y];
    };
    for (const t of [0, 1]) for (const v of [-1.5, 1.5]) block(s, 90 + t * 34 - 0.6, 62 + t * 6 + v - 0.6, 0, 1.2, 1.2, 28, (u, z) => ashlar('#b4a78e', 2, 2)(u, z), '#cabda2');
    for (let t = 0; t <= 1; t += 0.004) {
      const a = p(t, 0);
      const k = Math.floor(t * 60);
      if (t * 60 - k < 0.7) line(ctx, a[0] + 2.6, a[1] - 1.3, a[0] - 2.6, a[1] + 1.3, k % 2 ? '#a87f50' : '#8f683e', 1);
      const c = 4 + 13 * (2 * t - 1) ** 2;
      for (const v of [2.6, -2.6]) {
        px(ctx, a[0] + v, a[1] - v / 2 - c, 0.7, 0.7, '#5f5a54');
        if (k % 3 === 0 && t * 60 - k < 0.25) px(ctx, a[0] + v, a[1] - v / 2 - c, 0.5, c, 'rgba(90,86,80,0.75)');
      }
    }
    const w = p(0.5, 0);
    person(ctx, w[0], w[1], '#c8453a', '#c68e5e');
  });
  // apricot orchards and poplars on the bank
  for (let k = 0; k < 9; k++) {
    const q = s.q(6 + k * 10, 72 + (k % 2) * 2);
    L.add(q.y - s.gy, () => (k % 3 === 1 ? flowerTree(ctx, q.x, q.y, 6, '#f0bccb') : poplar(ctx, q.x, q.y, 20, '#7a9a44')));
  }
  crowd(s, 10, 76, 100, 6, 14, 172);
}

function issyk(s: Sc) {
  const { ctx, f, L } = s;
  const A = skyline(bumps([[-68, 32, 88, 1], [-38, 32, 120, 1], [-6, 34, 146, 1], [28, 32, 136, 1], [62, 36, 150, 1], [100, 34, 108, 1]]), 14, 81, 0.34, 1.1);
  const B2 = skyline(bumps([[-54, 40, 46, 1.4], [6, 46, 50, 1.4], [70, 50, 52, 1.4]]), 20, 82, 0.16, 1.1);
  const H = (i: number, j: number) => Math.max(A(i, j), B2(i, j));
  const hi = grid(A);
  const lo = grid(B2);
  const rock = rocky({ rock: '#7a8798', snow: 58, green: '#4f6f4e', greenTop: 30 });
  field(s, 'h', { H, cut: true, g: 0.75, col: (i, j, z, sl, t) => (lo(i, j) >= hi(i, j) ? shade(fbm(i / 5, j / 5, 3) > 0.56 ? '#4a7450' : '#8fa458', 0.82 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.36) : rock(i, j, z, sl, t)) });
  const D = (k: number, l: number) => shoreD(k, l, 64, 39, 78, 23, 3);
  lakeFloor(s, H, D, { deep: '#2a68a8', mid: '#3f86b8', shoal: '#7fc2cc', beach: '#e2d4ac', land: (k, l) => (D(k, l) < 1.2 ? nz('#dccb9e', k, l) : turf('#8aa850', k, l)) });
  // felt yurts: lattice wall, domed roof, patterned bands, carved red door
  for (let k = 0; k < 4; k++) {
    const i = 14 + k * 19;
    const j = 72 + (k % 2) * 4;
    L.add(i + j, () => {
      const c = k === 2 ? '#d8cdb4' : '#f2eee2';
      shadow(s, i - 5, j - 5, 10, 10, 9);
      solid(s, i, j, 0, 8, 'round', () => 6, (az, z) => {
        const d = Math.abs(az - 0.16);
        if (d < 0.045 && z < 7) return d > 0.034 ? '#e0b04a' : (Math.floor(z) % 3 === 0 ? '#e0b04a' : '#a8392c');
        if (z > 6.4) return (az * 40) % 1 < 0.5 ? '#a8392c' : '#f0e2c0';
        return Math.abs(z - 3.4) < 0.4 ? '#a5895a' : (az * 70) % 1 < 0.12 ? shade(c, 0.92) : c;
      });
      solid(s, i, j, 8, 9, 'round', (t) => 6.5 * Math.sqrt(Math.max(0, 1 - t)) * (1 - t * 0.16) + 0.4, (az, z) => {
        const q2 = (az * 8) % 1;
        return Math.abs(q2 - 0.5) < 0.06 ? '#a5895a' : z < 2.4 && Math.abs(q2 - 0.5) < 0.42 - z * 0.14 ? '#b8453a' : z > 7.8 ? '#7a5a3c' : c;
      });
      if (f && k === 1) ell(ctx, s.q(i, j, 20).x, s.q(i, j, 20).y, 2, 1.4, 'rgba(220,220,220,0.5)');
    });
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(80 + (h2(k, 7) % 42), 66 + (h2(k, 8) % 15));
    L.add(q.y - s.gy, () => beast(ctx, q.x, q.y, 'horse', k % 2 ? 1 : -1, f));
  }
  // eagle hunter
  const hu = s.q(94, 78);
  L.add(172, () => {
    beast(ctx, hu.x, hu.y, 'horse', -1, 0);
    person(ctx, hu.x, hu.y - 5, '#6a4a34', '#c68e5e', '#5a3a24');
    line(ctx, hu.x - 1, hu.y - 11, hu.x - 5, hu.y - 13, '#6a4a34', 1.5);
    const up = f ? 2 : 0;
    poly(ctx, [[hu.x - 6, hu.y - 15], [hu.x - 13, hu.y - 18 - up], [hu.x - 11, hu.y - 14 - up]], '#4a321e');
    poly(ctx, [[hu.x - 5, hu.y - 15], [hu.x + 1, hu.y - 20 - up], [hu.x, hu.y - 16 - up]], '#5f4228');
    ell(ctx, hu.x - 5.5, hu.y - 15, 1.6, 2.4, '#5a3c22');
    px(ctx, hu.x - 6.5, hu.y - 18, 1.5, 1.5, '#c8a468');
  });
  for (let k = 0; k < 8; k++) {
    const q = s.q(6 + k * 17, 62 + (k % 2));
    if (k % 4 !== 2) L.add(q.y - s.gy, () => (k % 2 ? pine(ctx, q.x, q.y, 22, '#3a6650') : bush(ctx, q.x, q.y, 3, '#8a9a4a')));
  }
  const b = s.q(70, 40);
  L.add(110, () => {
    skiff(ctx, b.x, b.y, 13, '#f1f0ea', f);
    px(ctx, b.x, b.y - 26, 0.7, 24, '#8a7a5f');
    poly(ctx, [[b.x + 1, b.y - 25], [b.x + 1, b.y - 5], [b.x + 10, b.y - 3]], '#fbfaf4');
    poly(ctx, [[b.x - 0.5, b.y - 23], [b.x - 0.5, b.y - 6], [b.x - 7, b.y - 8]], '#dfe0dc');
  });
  crowd(s, 20, 62, 66, 7, 10, 173);
}

function stilt(s: Sc) {
  const { ctx, f, L } = s;
  const sh = (k: number) => 66 + Math.sin(k / 12) * 2.4 + Math.sin(k / 5) * 0.8;
  // evening sea: gold far out, teal in the shallows, lines of surf over the reef
  cells(s, 0, 0, SA, SB, (k, l) => {
    const e = sh(k);
    const wv = Math.sin((l + Math.sin(k / 9) * 2.4 + f * 1.4) / 2.2);
    if (l > e + 3) return nz(l > e + 8 ? '#e6d2a4' : '#d4bb8a', k, l);
    if (l > e) return vn(k / 3, l / 2, f) > 0.42 ? '#fbf6ea' : '#d9e6dc';
    if (l > e - 14 && wv > 0.86 && vn(k / 8, l / 9, 3 + f) > 0.4) return '#eef4ee';
    const t = clamp(l / e + (vn(k / 9, l / 5, 6) - 0.5) * 0.22);
    // the low sun's path across the water
    const glow = Math.abs(k - 34 - l * 0.5) < 5 + (1 - t) * 6 && vn(k / 3, l / 1.2, 9 + f) > 0.44 && t < 0.72;
    return wat(glow ? '#f4c078' : t < 0.2 ? '#c98f72' : t < 0.36 ? '#a48a82' : t < 0.52 ? '#74898e' : t < 0.76 ? '#4b8490' : '#66a49c', k, l, f);
  });
  // reef rocks awash
  for (let k = 0; k < 12; k++) {
    const i = 6 + (h2(k, 21) % 116);
    const j = 50 + (h2(k, 22) % 13);
    const q = s.q(i, j);
    L.add(i + j, () => {
      ell(ctx, q.x, q.y + 1, 5, 2, 'rgba(250,250,244,0.7)');
      ell(ctx, q.x, q.y, 3.4, 2, '#4a443c');
      ell(ctx, q.x + 0.6, q.y - 0.8, 2.2, 1, '#6f675a');
    });
  }
  // fishermen on the cross-bars of forked poles, rods out, sarongs hitched up
  for (let k = 0; k < 10; k++) {
    const i = 12 + k * 11.4;
    const j = 28 + ((k * 3) % 4) * 7;
    const q = s.q(i, j);
    const c = pick(['#c8453a', '#3a78b8', '#e8e2d0', '#3f8f6a', '#d8902e'], k);
    const sk = '#6e432a';
    L.add(i + j, () => {
      for (let y = 0; y < 16; y += 1.5) px(ctx, q.x - 1 + (h2(y, k) % 3) * 0.5, q.y + 1 + y * 0.6, 1.5, 0.5, 'rgba(50,40,36,0.32)'); // broken reflection
      ell(ctx, q.x, q.y + 1, 3.4, 1.2, 'rgba(250,250,244,0.7)');
      line(ctx, q.x, q.y + 1, q.x + 1, q.y - 46, '#5a4028', 1.5);
      line(ctx, q.x + 0.5, q.y + 1, q.x + 1.5, q.y - 46, '#8a6844', 0.5);
      line(ctx, q.x - 6, q.y - 25, q.x + 6, q.y - 21, '#7a5836', 1.5);
      line(ctx, q.x - 3, q.y - 11, q.x + 5, q.y - 22, '#6a4a2e', 1);
      // legs crossed on the bar, bare back, turban
      poly(ctx, [[q.x + 1, q.y - 29], [q.x + 6, q.y - 27], [q.x + 5, q.y - 21], [q.x + 1, q.y - 24]], c);
      line(ctx, q.x + 5, q.y - 23, q.x + 3, q.y - 15, sk, 1.5);
      line(ctx, q.x + 6, q.y - 24, q.x + 6, q.y - 17, shade(sk, 0.8), 1.5);
      ell(ctx, q.x + 3, q.y - 31, 2.2, 3.4, sk);
      ell(ctx, q.x + 3.8, q.y - 32, 1.2, 2.2, shade(sk, 1.25));
      ell(ctx, q.x + 3.4, q.y - 36, 1.7, 1.9, sk);
      ell(ctx, q.x + 3.2, q.y - 37.4, 2, 1.1, pick(['#e8e2d0', '#c8453a', '#e0a83a'], k));
      line(ctx, q.x + 2, q.y - 33, q.x - 0.5, q.y - 36, sk, 1);
      line(ctx, q.x + 4, q.y - 32, q.x + 8, q.y - 33, shade(sk, 1.1), 1);
      // rod and line
      const d = k % 2 ? 1 : -1;
      const tx = q.x + 4 + d * 19;
      const ty = q.y - 42 + ((k + f) % 2);
      line(ctx, q.x + (d > 0 ? 7 : 1), q.y - 32, tx, ty, '#a8824e', 0.8);
      line(ctx, tx, ty, tx + d, q.y + d * 9, 'rgba(235,235,230,0.55)', 0.5);
      px(ctx, q.x - 5, q.y - 24, 3, 4, '#c8b48a'); // catch bag
    });
  }
  // outrigger pulled up on the sand
  L.add(118, () => {
    const q = s.q(34, 74);
    skiff(ctx, q.x, q.y, 18, '#3f7f9a', 0);
    line(ctx, q.x - 4, q.y - 5, q.x - 16, q.y + 3, '#8a6844', 1);
    line(ctx, q.x + 6, q.y, q.x - 6, q.y + 8, '#8a6844', 1);
    line(ctx, q.x - 22, q.y, q.x, q.y + 11, '#a8824e', 2);
  });
  for (let k = 0; k < 9; k++) {
    const i = 5 + k * 14.4;
    const q = s.q(i, 78 + (k % 2) * 3);
    L.add(q.y - s.gy, () => {
      palm(ctx, q.x, q.y, 27 + (k % 3) * 5, k % 2 ? 6 : -5);
      if (k % 3 === 0) bush(ctx, q.x + 5, q.y + 1, 3, '#5a8a3e');
    });
  }
  for (let k = 0; k < 5; k++) bird(ctx, s.q(40 + k * 10, 20).x, s.q(40 + k * 10, 20).y - 30 - (k % 2) * 8, f + k, '#4a444a');
  crowd(s, 40, 71, 80, 8, 10, 174);
}

function inle(s: Sc) {
  const { ctx, f, L } = s;
  const H = skyline(bumps([[-60, 40, 58, 1.35], [-20, 40, 82, 1.35], [22, 40, 72, 1.35], [62, 42, 86, 1.35], [102, 34, 60, 1.35]]), 19, 91, 0.2, 1.2);
  field(s, 'h', { H, cut: true, col: (i, j, z) => shade(z > 48 ? '#6f9088' : fbm(i / 7, j / 7, 3) > 0.5 ? '#5f8a54' : '#4b7850', 0.8 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.4) });
  const D = (k: number, l: number) => shoreD(k, l, 64, 50, 78, 34, 3);
  lakeFloor(s, H, D, { deep: '#5f98a2', mid: '#6fa5a8', shoal: '#8db8a4', beach: '#7f9a58', land: (k, l) => turf('#6f9f48', k, l) });
  mist(ctx, s.q(20, 14).x, s.q(20, 14).y - 24, 90, f, 0.32);
  mist(ctx, s.q(84, 12).x, s.q(84, 12).y - 26, 80, f + 1, 0.3);
  // floating gardens: long beds of tomatoes staked between channels
  for (let r = 0; r < 4; r++) for (let i = 6; i < 118; i += 2) {
    const j = 63 + r * 5.4;
    if (i % 42 > 35 || D(i, j) > 0.97) continue;
    const q = s.q(i, j);
    L.add(i + j, () => {
      ell(ctx, q.x, q.y + 0.5, 3.4, 1.6, '#4f5a34');
      ell(ctx, q.x, q.y - 1, 2.8, 1.8, h2(i, r) % 2 ? '#5f9a3c' : '#4c8534');
      px(ctx, q.x - 0.5, q.y - 5, 0.5, 5, '#b89a62');
      px(ctx, q.x + 1, q.y - 2.5, 1, 1, h2(i, r, 2) % 3 ? '#7fb84a' : '#d8503a');
    });
  }
  // village on teak stilts: woven walls, rusted tin and thatch
  for (let k = 0; k < 7; k++) {
    const i = 6 + k * 15;
    const j = 21 + (k % 2) * 3;
    L.add(i + j, () => {
      const c = pick(['#a8794c', '#8f6640', '#b88e5c', '#7f9a94'], k);
      shadow(s, i, j, 12, 10, 8, 0.28);
      for (const u of [0.5, 4, 7.5, 11]) for (const v of [0.5, 9.4]) block(s, i + u, j + v, -1, 0.7, 0.7, 8, () => '#5a4230');
      block(s, i - 1, j - 0.6, 6, 14, 12.6, 1, () => '#7a5a3c', '#a88458');
      block(s, i, j, 7, 12, 10, 10, (u, z, len) => {
        const d = bay(u, len, 4);
        if (Math.abs(d) < 1 && z > 2.6 && z < 7) return Math.abs(d) > 0.75 ? '#e8dcc0' : '#33291f';
        return (Math.floor(u * 2) + Math.floor(z)) % 2 ? c : shade(c, 0.88);
      });
      roof(s, i - 1.2, j - 1.2, 16, 14.4, 12.4, 7, pick(['#8a7a68', '#9a5f42', '#7f8a8a', '#a08a5a'], k), { kind: 'gable', gable: shade(c, 0.9), rib: k % 2 ? 0.6 : 0.9 });
      const q = s.q(i + 5, j + 12, 6);
      for (let m = 0; m < 7; m++) line(ctx, q.x - 2, q.y + m * 1.4, q.x + 1, q.y + m * 1.4 + 1.5, '#8a6844', 0.5);
    });
  }
  // Phaung Daw U and its little stupas
  L.add(140, () => {
    block(s, 110, 20, 0, 18, 18, 4, (u, z) => ashlar('#e8dfca', 2, 2)(u, z), '#f0e8d6');
    chedi(s, 119, 29, 4, 44, '#e0ac38', { tip: '#ffe08a' });
    for (const [i, j] of [[112, 22], [126, 22], [112, 36], [126, 36]] as XY[]) chedi(s, i, j, 4, 17, '#f2ede0', { tip: '#e0b83a' });
  });
  // Intha fishermen: one leg wrapped round the oar, tall conical nets
  for (let k = 0; k < 5; k++) {
    const i = [22, 40, 62, 84, 98][k];
    const j = [44, 56, 42, 57, 46][k];
    const q = s.q(i, j);
    L.add(i + j, () => {
      ell(ctx, q.x, q.y + 2, 13, 3, 'rgba(30,50,60,0.2)');
      skiff(ctx, q.x, q.y, 15, '#5a4030', f + k);
      const x = q.x + 11;
      const y = q.y + 2;
      const c = pick(['#a8452f', '#3f5a7a', '#5a4a6a'], k);
      px(ctx, x - 1, y - 6, 1.5, 6, '#33363f');
      line(ctx, x, y - 6, x + 4, y - 4, '#33363f', 1.5);
      line(ctx, x + 4, y - 4, x + 3 + f, y + 1, '#a8704a', 1);
      px(ctx, x - 1.5, y - 11, 3, 5, c);
      px(ctx, x + 0.5, y - 11, 1, 5, shade(c, 1.25));
      ell(ctx, x, y - 13, 1.4, 1.6, '#a8704a');
      poly(ctx, [[x - 3.4, y - 13.4], [x + 3.4, y - 13.4], [x, y - 16.4]], '#dcc48a');
      line(ctx, x + 1, y - 16, x + 5 + f, y + 6, '#9a7444', 0.8);
      // net: ribs, hoops, fine mesh
      const nx = q.x - 5;
      const ny = q.y - 5;
      for (let z = 0; z < 24; z += 0.5) {
        const w = 6.4 * (1 - z / 25) ** 0.8;
        for (let m = -w; m <= w; m += 0.5) {
          const rib = Math.abs(Math.abs(m / w) - 0.5) < 0.06 || Math.abs(m) > w - 0.6;
          if (rib) px(ctx, nx + m, ny - z, 0.5, 0.5, '#b08a50');
          else if (z % 7 < 0.5) px(ctx, nx + m, ny - z, 0.5, 0.5, '#c8a468');
          else if ((Math.floor(m * 2) + Math.floor(z * 2)) % 2) px(ctx, nx + m, ny - z, 0.5, 0.5, 'rgba(236,226,196,0.62)');
        }
      }
    });
  }
  lotus(s, 30, 34, 60, 10, 60, (i, j) => D(i, j) < 0.95);
  for (let k = 0; k < 4; k++) bird(ctx, s.q(50 + k * 8, 40).x, s.q(50 + k * 8, 40).y - 34 - (k % 2) * 7, f + k, '#f2f2ee');
}

const STYLES: Record<string, (s: Sc) => void> = { dal, phewa, udaipur, pangong, attabad, issyk, stilt };
export function lakeLife(p: Params): LandmarkSprite {
  return scene(STYLES[st(p)] ?? inle, 2, 1);
}
