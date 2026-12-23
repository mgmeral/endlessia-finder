/**
 * Part C, memorials, shrines and modern cities of the Far East and Central Asia: Mazar-e-Quaid,
 * Juche Tower, Chiang Kai-shek Memorial, Meiji, Shuri, Toshogu, Golden Gai, Gion, Lotte Tower,
 * Khan Shatyr, Minato Mirai.
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, area, ashlar, bay, bird, block, brick, bush, cells, clamp, crowd, cupola, cutTop, facade, fbm, field, finial, flowerTree, gableHouse, hall,
  highrise, humpBridge, lantern, merlons, nz, opening, pagoda, pave, person, pick, pine, planks, plaster, poplar, roof, scene, shade, sculpt, shadow, shoreD, skiff,
  solid, st, tree, turf, vn, wat, willow, type Limb, type Paint, type Sc, type XY,
} from './c-kit';

// ================================================================= monuments

function quaid(s: Sc) {
  const { ctx, f, L } = s;
  const axis = (k: number, l: number) => Math.abs(k - 60) < 8 && l > 50;
  const pond = (k: number, l: number) => Math.abs(k - 60) < 3.4 && l > 60 && l < 82;
  cells(s, 0, 0, SA, SB, (k, l) => (pond(k, l) ? wat('#7fc0cc', k, l, f) : axis(k, l) ? pave('#d9d2c4', k, l, 4, 4) : Math.abs(l - 32) < 5 || Math.abs(k - 60) < 6 ? pave('#cfc7b6', k, l, 4, 4) : turf('#6fa247', k, l)));
  const w = '#eeeae1';
  const m = ashlar(w, 3, 4, 5);
  // stepped terraces of pale stone
  L.add(80, () => {
    shadow(s, 28, 2, 64, 58, 14);
    for (let k = 0; k < 4; k++) block(s, 26 + k * 2.4, 1 + k * 2, k * 3.5, 68 - k * 4.8, 58 - k * 4, 3.5, (u, z) => (z > 2.8 ? '#f4f0e6' : ashlar('#d6cfc0', 2, 1.8, 4)(u, z)), '#e6e0d3');
    for (let k = 0; k < 12; k++) block(s, 50, 53 + k * 0.7, 0, 20, 0.8, 14 - k * 1.15, () => '#cfc7b6', '#f1ede3');
    block(s, 35, 8, 14, 50, 44, 2.6, (u, z) => (z > 2 || u % 1.2 < 0.4 ? '#f4f0e6' : null));
  });
  // the tomb: a cube with leaning walls, one Moorish arch on every side, a plain white dome
  L.add(84, () => {
    const R0 = 18;
    solid(s, 60, 30, 14, 46, 'sq', (t) => R0 - t * 4.4, (u, z, t) => {
      const r = R0 - t * 4.4;
      const d = u * r;
      if (z > 43) return z > 45 ? '#fbf9f3' : '#d2ccbf';
      if (opening(d, z, 4.2, 0, 17, 2)) {
        const y = z < 17 ? 1 : 0.8;
        // copper jali screen set deep in the arch
        return opening(d, z, 3.3, 0, 15.5, 2) ? (Math.abs(d) < 0.25 || (Math.floor(d * 2 + 40) + Math.floor(z * 0.8)) % 2 ? '#7f9fa6' : '#4f6c76') : shade('#b8b0a0', y);
      }
      if (opening(d, z, 5, 0, 17.4, 2)) return '#fbf9f3';
      return m(d + 20, z);
    }, { ledge: '#f1ede3' });
    solid(s, 60, 30, 60, 5, 'round', () => 12.8, (az, z) => (z < 1 ? '#d2ccbf' : (az * 60) % 1 < 0.14 ? '#d9d3c6' : w), { ledge: '#f4f1e9' });
    cupola(s, 60, 30, 65, 12.4, 30, '#f1eee6', { pat: (az, z) => ((az * 26) % 1 < 0.06 || z % 6 < 0.5 ? '#dfdacf' : null) });
    finial(s, 60, 30, 95, 5, '#c9a83a');
  });
  // guards at the arch and the fountains of the long pool
  for (const i of [54, 66]) {
    const q = s.q(i, 51, 14);
    L.add(112, () => person(ctx, q.x, q.y, '#f4f2ec', '#a8704a', '#2f5a3a'));
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(60, 62 + k * 3.6);
    L.add(q.y - s.gy, () => {
      for (let m2 = -2; m2 <= 2; m2++) for (let y = 0; y < 9; y++) px(ctx, q.x + m2 * (1 - y / 12) * 1.6, q.y - y - ((f + m2) & 1) * 0.5, 0.5, 1, y > 5 ? '#ffffff' : 'rgba(225,245,250,0.8)');
    });
  }
  for (let k = 0; k < 22; k++) {
    const i = k % 2 ? 4 + (k % 5) * 5 : 98 + (k % 6) * 5;
    const j = 4 + ((k * 13) % 76);
    const q = s.q(i, j);
    L.add(i + j, () => (k % 3 ? tree(ctx, q.x, q.y, 6 + (k % 3), '#4f8a3a') : poplar(ctx, q.x, q.y, 18, '#3f7a3a')));
  }
  for (let k = 0; k < 8; k++) for (const i of [50, 70]) {
    const q = s.q(i, 64 + k * 2.4);
    L.add(q.y - s.gy, () => bush(ctx, q.x, q.y, 2.5, k % 2 ? '#c84a5a' : '#4f8a3a'));
  }
  crowd(s, 40, 58, 40, 24, 18, 111, ['#f4f2ec', '#3f8f6a', '#8a4a7a', '#3a78ae', '#e0b83a']);
}

function juche(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (l > 68 ? wat('#5a8496', k, l, f) : l > 65 ? nz('#a9a398', k, l) : pave((k + l) % 11 === 0 ? '#cfc4b0' : '#c4bba9', k, l, 4, 4)));
  const g = '#d3ccbd';
  const m = ashlar(g, 4, 3, 3);
  // low colonnaded pavilions on both wings
  for (const i of [6, 92]) L.add(i + 24, () => {
    shadow(s, i, 12, 28, 12, 12);
    block(s, i, 12, 0, 28, 12, 3, (u, z) => m(u, z), '#ddd6c8');
    block(s, i + 1.5, 13, 3, 25, 10, 11, (u, z, len) => (Math.abs(bay(u, len, 3.2)) > 1.1 ? '#e2dbcc' : '#6a7078'), g);
    block(s, i, 12, 14, 28, 12, 3, (u, z) => (z > 2 ? '#efe9dc' : m(u, z)), '#ddd6c8');
  });
  L.add(82, () => {
    shadow(s, 48, 12, 32, 32, 40);
    for (let k = 0; k < 4; k++) block(s, 48 + k * 3, 14 + k * 3, k * 4, 32 - k * 6, 32 - k * 6, 4, (u, z) => (z > 3.2 ? '#eae4d6' : m(u, z)), '#ddd6c8');
    // the 150 m granite shaft, stepped in eighteen and seventeen courses
    solid(s, 64, 30, 16, 176, 'sq', (t) => 5 - Math.floor(t * 18) * 0.13 - t * 0.5, (u, z, t) => {
      const e = Math.abs(u);
      if ((t * 18) % 1 < 0.08) return shade(g, 0.8);
      if (e < 0.3) return e < 0.06 ? '#6d757c' : '#b9b2a3';
      return e > 0.86 ? '#e8e2d4' : m(u * 4 + 9, z);
    }, { ledge: '#efe9dc' });
    solid(s, 64, 30, 192, 5, 'sq', (t) => 2.6 + t * 1.4, () => '#8a6a4a', { ledge: '#a88a5a' });
    // the metal torch, glowing red
    const fl = f % 2;
    solid(s, 64, 30, 197, 20, 'round', (t) => 3.6 * Math.sin(Math.PI * (0.2 + t * 0.8)) ** 0.9 * (1 + 0.1 * Math.sin(t * 9 + fl * 2)) + 0.05, (az, z, t) => (vn(az * 16, z / 4 + fl * 2, 3) > 0.6 ? '#ff9a4a' : t > 0.6 ? '#f0502e' : '#d8321f'));
    const q = s.q(64, 30, 207);
    ell(ctx, q.x, q.y, 14, 14, 'rgba(255,110,60,0.12)');
  });
  // worker, farmer and intellectual raising hammer, sickle and brush
  L.add(116, () => {
    block(s, 54, 47, 0, 22, 11, 9, (u, z) => (z > 8 ? '#efe9dc' : ashlar('#b9b09f', 2, 3, 3)(u, z)), '#ddd6c8');
    const q = s.q(65, 52.5, 9);
    const man = (x: number, d: number, sk = 0): Limb[] => [
      [x - 3, 0, x - 1.4, 17, 2.8, 3, d], [x + 4, 0, x + 1.6, 17, 2.8, 3, d], ...(sk ? ([[x, 6, x, 18, 5, 3.4, d + 0.5]] as Limb[]) : []), [x, 18, x + 0.4, 28, 4, 4.8, d], [x - 3.4, 29, x + 3.8, 29, 2.4, 2.4, d], [x + 0.4, 35, x + 0.6, 37, 2.8, 2.8, d + 1],
    ];
    sculpt(ctx, q.x, q.y, [
      ...man(-12, -3, 1), ...man(12, -3), ...man(0, 3),
      [-15, 29, -10, 40, 1.8, 1.5, -2], [-10, 40, -4, 50, 1.5, 1.2, -1], [3.6, 30, 5, 42, 1.9, 1.5, 4], [5, 42, 1, 52, 1.5, 1.2, 4], [15.6, 29, 13, 41, 1.8, 1.5, -2], [13, 41, 6, 50, 1.5, 1.2, -1],
      [-3.4, 29, -8, 22, 1.8, 1.4, 5], [-12 + 3.6, 29, -4, 24, 1.8, 1.4, 1], [12 - 3.4, 29, 5, 24, 1.8, 1.4, 1],
      [-1, 48, 3, 64, 0.8, 0.8, 6], [-3, 62, 8, 65, 1.9, 1.9, 6], [-4, 46, -7, 56, 0.8, 0.8, 5], [-7, 56, -2, 63, 1.1, 0.9, 5], [-2, 63, 6, 60, 0.9, 0.4, 5], [6, 47, 9, 66, 0.8, 1.2, 7],
    ], '#8a6a46');
  });
  // twin jets in the Taedong
  for (const i of [30, 98]) {
    const q = s.q(i, 76);
    L.add(q.y - s.gy, () => {
      for (let k = 0; k < 220; k++) {
        const t = (h2(k, i) % 100) / 100;
        px(ctx, q.x + ((h2(k, i, 2) % 100) / 100 - 0.5) * (2 + t * 9), q.y - 56 * (1 - t * t) - ((k + f) % 3), 0.5, 2, k % 3 ? 'rgba(240,250,253,0.8)' : '#cfe4ec');
      }
      ell(ctx, q.x, q.y, 9, 3, 'rgba(240,250,253,0.6)');
    });
  }
  for (let k = 0; k < 10; k++) {
    const q = s.q(6 + k * 13, 62);
    L.add(q.y - s.gy, () => (Math.abs(k - 4.4) < 1.4 ? null : pine(ctx, q.x, q.y, 18, '#2f5f45')));
  }
  crowd(s, 12, 46, 104, 17, 26, 112, ['#b8322a', '#26262a', '#f1f0ea', '#4a5a78', '#e58aa8']);
}

function cks(s: Sc) {
  const { ctx, L } = s;
  const axis = (l: number) => Math.abs(l - 38) < 9;
  cells(s, 0, 0, SA, SB, (k, l) => (axis(l) || k > 104 ? pave((Math.floor(k / 6) + Math.floor(l / 6)) % 2 ? '#dcd6c9' : '#c9c1b1', k, l, 6, 6) : k > 66 && (Math.abs(l - 20) < 5 || Math.abs(l - 56) < 5) && k < 100 ? (Math.floor(k / 3) % 2 ? nz('#d04a4a', k, l) : nz('#e8c23a', k, l)) : turf('#6fa348', k, l)));
  const w = '#f0eee7';
  const blue = '#2f5fb0';
  const m = ashlar(w, 3, 3, 4);
  L.add(68, () => {
    shadow(s, 6, 12, 52, 52, 30);
    for (let k = 0; k < 3; k++) {
      const a = 52 - k * 8;
      block(s, 6 + k * 4, 12 + k * 4, k * 9, a, a, 9, (u, z) => (z > 8 ? '#fbfaf5' : m(u, z)), '#e4e0d6');
      block(s, 6 + k * 4, 12 + k * 4, k * 9 + 9, a, a, 2.4, (u, z) => (z > 1.8 || u % 1.3 < 0.4 ? '#fbfaf5' : null));
    }
    // the octagonal hall: white marble, a great arched door, two tiers of cobalt tiles
    solid(s, 32, 38, 27, 30, 'oct', () => 14, (u, z, _t, fc) => {
      if (z > 27) return z > 29 ? blue : '#d6cfbe';
      if (Math.abs(u) > 0.92) return '#fbfaf5';
      const d = u * 5.8;
      if (fc === 0 && opening(d, z, 3, 0, 14, 1)) return z < 1 ? '#5a4a3a' : '#2a3038';
      if (opening(d, z, fc === 0 ? 3.7 : 1.7, fc === 0 ? 0 : 8, 14.6, 1)) return fc === 0 ? '#c9b26a' : '#6f8490';
      return m(d + 9, z);
    }, { rot: 0 });
    const tier = (z: number, r: number, h: number, top: number) => solid(s, 32, 38, z, h, 'oct', (t) => r * (1 - (1 - top) * t ** 0.72) + (t < 0.05 ? 0.3 : 0), (u, zz) => (zz < 1.4 ? shade(blue, 0.6) : Math.abs(u) > 0.93 ? shade(blue, 1.3) : Math.floor((u + 1) * 9) % 2 ? shade(blue, 1.12) : shade(blue, 0.86)), { rot: 0, ledge: shade(blue, 0.92) });
    tier(56, 19, 14, 0.62);
    solid(s, 32, 38, 69, 8, 'oct', () => 10.6, (u, z) => (z > 6 ? '#c9a83a' : Math.abs(u) > 0.9 || Math.abs((((u + 1) * 2.5) % 1) - 0.5) > 0.36 ? '#fbfaf5' : '#4f6478'), { rot: 0 });
    tier(76, 14.6, 26, 0.04);
    solid(s, 32, 38, 101, 9, 'round', (t) => (t < 0.4 ? 1.2 : 1.7 * (1 - t)) + 0.1, () => '#e0b83a');
  });
  // eighty-nine steps on the axis with the carved emblem ramp between
  L.add(104, () => {
    for (let k = 0; k < 24; k++) {
      const h = 27 - k * 1.1;
      block(s, 50 + k * 0.95, 30, 0, 1, 16, h, () => '#d2ccbe', (_u, v) => (Math.abs(v - 8) < 2 ? (h2(k, Math.floor(v * 2)) % 3 ? '#cfc8ba' : '#e8e3d8') : k % 2 ? '#f4f1e9' : '#dcd6c9'));
    }
    for (const j of [29, 45.4]) block(s, 50, j, 0, 23, 1.4, 30, cutTop((u, z) => m(u, z), (u, len) => (len > 5 ? 30 - u * 1.12 : 5), '#fbfaf5'), null);
  });
  // the five-arched Gate of Integrity
  L.add(172, () => {
    const i = 112;
    shadow(s, i, 8, 5, 62, 24);
    block(s, i, 9, 0, 5, 60, 26, (u, z, len, face) => {
      if (!face) return m(u, z);
      const c = Math.abs(u - len / 2);
      const top = c < 8 ? 26 : c < 19 ? 21 : 17;
      if (z > top) return null;
      for (const [d, ww, h] of [[c, 4, 13], [c - 13, 3, 10], [c - 24, 2.4, 8]] as [number, number, number][]) {
        if (opening(d, z, ww, 0, h, 1)) return null;
        if (opening(d, z, ww + 0.7, 0, h + 0.5, 1)) return '#d6cfc0';
      }
      return z > top - 3 ? '#e2ddd1' : m(u, z);
    });
    for (const [j, b, z] of [[11, 10, 17], [58, 10, 17], [20.5, 11, 21], [47.5, 11, 21]] as [number, number, number][]) roof(s, i - 1.5, j - 1, z, 8, b + 1, 6, blue, { kind: 'xie', curl: 3, along: 'j' });
    roof(s, i - 2, 30, 26, 9, 18, 8, blue, { kind: 'xie', curl: 3, along: 'j' });
  });
  for (let k = 0; k < 18; k++) {
    const i = 62 + (k % 9) * 5;
    const j = k < 9 ? 11 + (k % 2) * 2 : 65 + (k % 2) * 3;
    const q = s.q(i, j);
    L.add(i + j, () => tree(ctx, q.x, q.y, 6, k % 3 ? '#4f8a3a' : '#e79ab4'));
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(4 + k * 9, 76);
    L.add(q.y - s.gy, () => pine(ctx, q.x, q.y, 17, '#3a6a48'));
  }
  for (let k = 0; k < 7; k++) bird(ctx, s.q(78 + k * 4, 38).x, s.q(78 + k * 4, 38).y - 26 - ((k * 5) % 17), s.f + k, '#7d848c');
  crowd(s, 74, 30, 48, 17, 22, 113);
}

export function memorial(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'quaid' ? quaid(s) : style === 'juche' ? juche(s) : cks(s)), 2, 1);
}

// ================================================================= shrines and castles of Japan

/** Myojin torii standing across the j axis: posts at i0 and i1, h px tall. */
function torii(s: Sc, i0: number, i1: number, j: number, h: number, c: string, cap = '#3a332c') {
  const r = h / 34;
  shadow(s, i0 - r, j - r, i1 - i0, 2 * r, h * 0.4);
  for (const i of [i0, i1]) {
    solid(s, i, j, 0, 3, 'round', () => r * 1.3, () => '#4a453e');
    solid(s, i, j, 0, h * 0.92, 'round', (t) => r * (1 - t * 0.14), (az, z) => (vn(az * 20, z / 14, 3) > 0.64 ? shade(c, 0.88) : c));
  }
  block(s, i0 - 3, j - r * 0.5, h * 0.7, i1 - i0 + 6, r, h * 0.075, () => c, shade(c, 1.1));
  block(s, (i0 + i1) / 2 - 0.8, j - r * 0.5, h * 0.76, 1.6, r, h * 0.13, () => shade(c, 0.9));
  const a = i1 - i0 + 11;
  block(s, i0 - 5.5, j - r, h * 0.88, a, 2 * r, h * 0.17, (u, z) => {
    const y = z - ((Math.abs(u - a / 2) / (a / 2)) ** 3) * h * 0.05;
    return y < 0 || y > h * 0.12 ? null : y > h * 0.075 ? cap : c;
  });
  for (let u = 0; u < a; u += 0.25) {
    const y = h * (1 + 0.05 * (Math.abs(u - a / 2) / (a / 2)) ** 3);
    const p0 = s.q(i0 - 5.5 + u, j - r, y);
    const p1 = s.q(i0 - 5.5 + u, j + r, y);
    line(s.ctx, p0.x, p0.y, p1.x, p1.y, shade(cap, 1.3), 1);
  }
}

function meiji(s: Sc) {
  const { ctx, f, L } = s;
  const path = (k: number, l: number) => Math.abs(k - 64) < 7.4 + (vn(l / 4, 3, 2) - 0.5) * 2 && l > 38;
  const court = (k: number, l: number) => k > 26 && k < 104 && l > 6 && l < 44;
  cells(s, 0, 0, SA, SB, (k, l) => (court(k, l) ? pave('#cfc8ba', k, l, 5, 5) : path(k, l) ? nz(h2(k, l) % 4 ? '#c9c2b2' : '#b3ab9a', k, l) : turf(fbm(k / 7, l / 7, 4) > 0.55 ? '#4f7a3a' : '#446c34', k, l)));
  const cu = '#6fa08a';
  const wood = '#6d4a32';
  // main hall and its wings under verdigris copper
  L.add(52, () => {
    hall(s, 30, 9, 0, 66, 6, 12, '#e6dfcc', cu, 6, 2, '#d9cba4', wood, { rib: 0.5 });
    block(s, 44, 14, 0, 40, 18, 3, (u, z) => ashlar('#b9b2a2', 2, 1.6)(u, z), '#d2cbbb');
    hall(s, 47, 15, 3, 34, 14, 14, '#ece5d4', cu, 13, 4, '#d9cba4', wood, { rib: 0.5, ridge: '#4f7a68' });
    // the wave-shaped porch gable
    block(s, 58, 32.4, 14, 12, 1, 6, cutTop(() => '#8fb8a4', (u, len) => 5.6 * Math.cos(((u - len / 2) / len) * 2.6) ** 2 + 0.6, '#c9a83a'), null);
    for (const i of [58.5, 69]) px(ctx, s.q(i, 33).x, s.q(i, 33).y - 16, 1, 14, wood);
    for (let k = 0; k < 4; k++) block(s, 58, 32 + k * 0.8, 0, 12, 0.9, 3 - k * 0.8, () => '#a9a292', '#ded7c8');
  });
  L.add(72, () => {
    for (const [i, a] of [[28, 27], [74, 27]] as XY[]) hall(s, i, 42, 0, a, 4, 9, '#e6dfcc', cu, 5, 1.6, '#d9cba4', wood, { rib: 0.5 });
  });
  L.add(108, () => hall(s, 56, 40, 0, 16, 7, 15, '#e6dfcc', cu, 9, 3, '#4a3626', wood, { rib: 0.5, ridge: '#4f7a68' }));
  // the great cypress torii with three gold chrysanthemums
  L.add(130, () => {
    torii(s, 54.5, 73.5, 63, 48, '#94694a', '#6d5842');
    for (const i of [58, 64, 70]) {
      const q = s.q(i, 64, 46.6);
      ell(ctx, q.x, q.y, 1.6, 1.8, '#e0b83a');
      px(ctx, q.x, q.y, 0.5, 0.5, '#8a6a1a');
    }
  });
  // wall of straw-wrapped sake barrels
  L.add(150, () => {
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) solid(s, 78 + k * 3, 57, r * 5, 5, 'round', () => 1.4, (az, z) => (Math.abs(z - 2.6) < 1.6 && Math.abs(az - 0.17) < 0.09 ? pick(['#c8392f', '#2f5f9a', '#2f8a5a', '#26262a', '#d88a2e'], k * 3 + r) : z % 2 < 0.5 ? '#c4b48c' : '#ece4cc'), { ledge: '#e2d6b4' });
    roof(s, 76, 55, 20, 29, 4.4, 4, '#6a5a48', { kind: 'gable', rib: 0.5 });
  });
  // stone lanterns
  for (let k = 0; k < 4; k++) for (const i of [53, 75]) L.add(i + 47 + k * 9, () => solid(s, i, 47 + k * 9, 0, 11, 'sq', (t) => (t < 0.12 ? 1.2 : t < 0.5 ? 0.6 : t < 0.58 ? 1.2 : t < 0.78 ? 0.9 : 1.6 * (1 - (t - 0.78) * 4)), (u, z) => (z > 6.6 && z < 8.4 && Math.abs(u) < 0.5 ? (f ? '#ffe39a' : '#f2cf7a') : '#9c988c')));
  // the hundred-year forest
  for (let k = 0; k < 120; k++) {
    const i = 2 + (h2(k, 241) % 124);
    const j = 2 + (h2(k, 242) % 80);
    if ((i > 18 && i < 110 && j < 48) || Math.abs(i - 64) < 13 || (i > 74 && i < 108 && j > 50 && j < 80)) continue;
    const q = s.q(i, j);
    L.add(i + j, () => (k % 4 === 0 ? pine(ctx, q.x, q.y, 26 + (k % 3) * 5, '#2f5f40') : tree(ctx, q.x, q.y, 8 + (k % 4) * 1.6, pick(['#3f7434', '#2f6434', '#548a3c', '#46803a'], k))));
  }
  // a wedding procession under the red parasol
  for (let k = 0; k < 7; k++) {
    const q = s.q(61 + (k % 2) * 5, 68 + k * 2);
    L.add(q.y - s.gy, () => {
      person(ctx, q.x, q.y, pick(['#f4f2ec', '#f4f2ec', '#26262a', '#c8392f', '#26262a', '#8a5a8a', '#3a4a6a'], k), '#f0c8a0', k < 2 ? '#26262a' : k === 3 ? '#ffffff' : undefined);
      if (k === 3) {
        px(ctx, q.x + 3, q.y - 15, 0.5, 14, '#5a3a24');
        for (let m = -7; m <= 7; m += 0.5) px(ctx, q.x + 3 + m, q.y - 15 - 3 * Math.sqrt(1 - (m / 7.2) ** 2), 0.5, 3, Math.floor(m + 8) % 3 ? '#cf3a2c' : '#a82c22');
      }
    });
  }
  crowd(s, 58, 48, 12, 34, 12, 121);
}

function shuri(s: Sc) {
  const { ctx, L } = s;
  const wj = (i: number) => 60 + 7 * Math.sin(i / 21);
  cells(s, 0, 0, SA, SB, (k, l) => {
    if (l > wj(k) + 2) return turf('#79a94c', k, l);
    if (k > 24 && k < 100 && l > 27 && l < 52) return Math.abs(k - 62) < 5 ? nz('#d9b8a0', k, l) : Math.floor(k / 3.2) % 2 ? nz('#b8604a', k, l) : nz('#e2d6c4', k, l); // the striped Una court
    return nz('#d2c6ae', k, l);
  });
  const red = '#b23a28';
  const tile = '#b4553c';
  // the Seiden: vermilion lacquer, wave gable with golden dragons, dragon pillars
  L.add(58, () => {
    shadow(s, 32, 6, 60, 20, 28);
    block(s, 31, 7, 0, 62, 20, 6, (u, z) => ashlar('#d3c8b0', 3, 2)(u, z), '#e2d8c2');
    block(s, 31, 26.4, 6, 62, 0.6, 3, (u, z, len) => (Math.abs(u - len / 2) < 6 ? null : z > 2.4 || u % 1.4 < 0.4 ? '#efe7d4' : null));
    hall(s, 36, 9, 6, 52, 14, 14, '#c4543a', tile, 6, 3.4, '#5a2018', red, { ridge: '#efe6d4', kind: 'hip' });
    hall(s, 40, 10.5, 25, 44, 11, 10, '#c4543a', tile, 13, 3.4, '#5a2018', red, { ridge: '#efe6d4' });
    // karahafu porch
    block(s, 54, 23, 6, 16, 3.6, 13, (u, z, len) => (Math.abs(bay(u, len, 4)) > 1.6 ? '#c8402c' : z > 10 ? '#e0b83a' : '#4a1c14'));
    block(s, 51, 26, 18, 22, 1.4, 12, cutTop((u, z, len) => {
      const d = Math.abs(u - len / 2);
      return Math.hypot(d / 2.2, (z - 5) / 2.6) < 1 ? '#f0d060' : (d > 3 && d < 7 && z > 1.4 && z < 4.4 && (Math.floor(u * 2) + Math.floor(z)) % 2) ? '#e0b83a' : '#a83222';
    }, (u, len) => 1.4 + 9.6 * Math.cos((Math.abs(u - len / 2) / len) * 2.7) ** 1.6, '#e0b83a'), null);
    for (const i of [54, 70]) {
      solid(s, i, 28.6, 0, 26, 'round', (t) => 0.9 + 0.3 * Math.sin(t * 22), (az, z) => ((az * 6 + z / 4) % 1 < 0.5 ? '#e0b83a' : '#4f8a7a'));
    }
    for (let k = 0; k < 5; k++) block(s, 57, 27 + k, 0, 10, 1.1, 6 - k * 1.2, () => '#b8ad96', '#ece3cf');
  });
  // side hall across the court
  L.add(98, () => gableHouse(s, 100, 26, 0, 16, 18, 12, '#8a5a40', tile, '#3a2418'));
  // the great curving wall of coral limestone, with the arched Kankaimon
  const m = ashlar('#c6b89a', 5, 2.4, 2.6);
  L.add(124, () => {
    const h = 15;
    for (let i = 0; i < 128; i += 0.5) {
      const j = Math.round(wj(i) * 2) / 2;
      block(s, i, j - 3, 0, 0.5, 3, h, (u, z) => (z > h - 1 ? '#ded2b6' : vn(i / 3, z / 5, 6) > 0.76 ? '#8f8c66' : m(i + u, z)), (_u, v) => (v < 0.5 || v > 2.5 ? '#d8ccb0' : '#c2b698'));
    }
    const j = wj(34);
    block(s, 26, j - 5, 0, 16, 6, 18, (u, z, len, face) => {
      const d = u - len / 2;
      return !face && opening(d, z, 2.8, 0, 8, 1) ? '#2f2820' : !face && opening(d, z, 3.6, 0, 8.6, 1) ? '#e2d8c2' : m(u, z);
    }, '#d8ccb0');
    hall(s, 28, j - 4.4, 18, 12, 5, 9, '#c4543a', tile, 6, 2, '#5a2018', red);
  });
  // Shureimon, the gate of courtesy
  L.add(166, () => {
    const i = 88;
    const j = 72;
    shadow(s, i, j, 22, 5, 20);
    for (const u of [1, 7.4, 14.6, 21]) for (const v of [0, 4]) block(s, i + u - 0.6, j + v, 0, 1.2, 1.2, 15, (_x, z) => (z < 1.4 ? '#c9bfa8' : '#c03a28'));
    block(s, i, j, 11, 22, 5, 3, (u) => (Math.floor(u * 1.4) % 2 ? '#c03a28' : '#8a2a1e'));
    roof(s, i - 2.6, j - 2.4, 14, 27.2, 10, 4, tile, { kind: 'hip', curl: 2, ridge: '#efe6d4' });
    block(s, i + 5, j, 17, 12, 5, 8, (u, z, len) => (Math.abs(u - len / 2) < 3 && z > 1.6 && z < 6 ? (Math.floor(u * 1.4) % 2 ? '#e0b83a' : '#26405a') : '#c03a28'));
    roof(s, i + 2, j - 2.4, 24, 18, 10, 7, tile, { kind: 'xie', curl: 3, ridge: '#efe6d4' });
  });
  for (let k = 0; k < 14; k++) {
    const i = [4, 14, 22, 120, 108, 100, 122, 8, 24, 44, 60, 74, 120, 14][k];
    const j = [6, 24, 8, 8, 14, 6, 46, 40, 78, 76, 80, 78, 76, 70][k];
    const q = s.q(i, j);
    L.add(i + j, () => (k % 3 === 0 ? pine(ctx, q.x, q.y, 20, '#3f6f48') : tree(ctx, q.x, q.y, 7 + (k % 3), '#4f8a3c')));
  }
  crowd(s, 28, 30, 68, 20, 18, 122);
  crowd(s, 34, 72, 86, 10, 12, 123);
}

function toshogu(s: Sc) {
  const { ctx, f, L } = s;
  const wall = (z0: number, i: number, j: number, a: number, b: number) => block(s, i, j, 0, a, b, z0, (u, z) => ashlar('#8f8b7e', 4, 4, 5)(u, z), (u, v) => pave('#b8b1a2', u, v, 4, 4));
  cells(s, 0, 0, SA, SB, (k, l) => (Math.abs(k - 66) < 9 || (l > 50 && l < 62) ? pave('#b3ab9b', k, l, 4, 4) : vn(k / 6, l / 6, 4) > 0.5 ? nz('#7f8a5a', k, l) : nz('#a39c8a', k, l)));
  L.add(40, () => wall(12, 18, 0, 108, 34));
  const black = '#3f4446';
  const gold = '#e0b440';
  const wh = '#f0ebdd';
  // cloister with painted carvings, then the Yomeimon: white and gold under black lacquer tiles
  L.add(62, () => {
    for (const [i, a] of [[22, 30], [80, 44]] as XY[]) {
      block(s, i, 20, 12, a, 5, 11, (u, z, len) => {
        const d = bay(u, len, 4.4);
        if (Math.abs(d) > 1.9 || z < 1) return '#a83224';
        if (z > 9) return gold;
        if (z > 3 && z < 8) return pick(['#3f8a6a', '#3a6fae', '#e0b440', '#c8503f', '#f0ebdd'], h2(Math.floor(u * 1.6), Math.floor(z * 0.7), 5));
        return '#c8402e';
      });
      roof(s, i - 1, 18, 22, a + 2, 9, 5, black, { kind: 'gable', ridge: gold, along: 'i' });
    }
    // steps
    for (let k = 0; k < 13; k++) block(s, 58, 34 + k * 0.8, 0, 17, 0.9, 12 - k * 0.92, () => '#9a9486', k % 2 ? '#cfc8b8' : '#bdb6a6');
    const carved = (seed: number): Paint => (u, z, len) => {
      const d = bay(u, len, 4.6);
      if (Math.abs(d) > 1.8) return Math.abs(d) > 2.1 ? wh : '#d9d2c0';
      return z < 9 ? '#26201c' : pick([gold, wh, wh, '#3f8a7a', '#3a6fae', gold], h2(Math.floor(u * 2), Math.floor(z), seed));
    };
    block(s, 57, 17, 12, 19, 11, 15, carved(3));
    for (let k = 0; k < 3; k++) block(s, 56 - k * 0.7, 16 - k * 0.7, 27 + k * 2.2, 21 + k * 1.4, 13 + k * 1.4, 2.2, (u, z) => (z > 1.5 ? gold : Math.floor(u * 1.6 + k) % 2 ? wh : k % 2 ? '#3a6fae' : '#3f8a6a'), wh);
    block(s, 53, 13, 33.6, 27, 19, 2.6, (u, z) => (z > 2 || u % 0.8 < 0.3 ? '#a83224' : gold), '#8a2a1e');
    block(s, 57, 17, 36, 19, 11, 11, carved(8));
    for (let k = 0; k < 2; k++) block(s, 56 - k * 0.8, 16 - k * 0.8, 47 + k * 2.2, 21 + k * 1.6, 13 + k * 1.6, 2.2, (u, z) => (z > 1.5 ? gold : Math.floor(u * 1.6 + k) % 2 ? wh : '#3f8a6a'), wh);
    roof(s, 50.5, 10.5, 50, 32, 24, 14, black, { kind: 'xie', curl: 4, ridge: gold, hem: '#c9a03a', gable: '#c8942e' });
    // curved gable with the plaque
    block(s, 60, 34.2, 50, 13, 0.8, 8, cutTop((u, z, len) => (Math.abs(u - len / 2) < 2 && z < 5 ? '#26405a' : gold), (u, len) => 7.6 * Math.cos((Math.abs(u - len / 2) / len) * 2.7) ** 1.4 + 0.6, '#26262a'), null);
  });
  // the five-storey pagoda in vermilion among cedars
  L.add(66, () => {
    block(s, 14, 38, 0, 20, 20, 3, (u, z) => ashlar('#a39d8f', 2, 1.6)(u, z), '#c2bbac');
    pagoda(s, 24, 48, 3, 5, 6.4, '#c23a28', '#46504c', { shape: 'sq', h: 13, rh: 6, over: 3.4, taper: 0.94, win: '#2f6a5a', trim: '#8a2418' });
  });
  // the sacred stable with the three wise monkeys
  L.add(128, () => {
    gableHouse(s, 84, 44, 0, 20, 11, 11, '#8a6242', '#5a5f5e', '#3a281c');
    for (let k = 0; k < 3; k++) {
      const q = s.q(89 + k * 4, 55, 9);
      ell(ctx, q.x, q.y - 1, 2.6, 2, '#5f9a7a');
      ell(ctx, q.x, q.y - 0.6, 1.3, 1.4, '#b8926a');
      px(ctx, q.x - 0.5, q.y - 1.4, 1, 0.5, '#4a3626');
    }
  });
  L.add(146, () => torii(s, 57, 75, 70, 34, '#a8a294', '#8a8578'));
  for (let k = 0; k < 7; k++) for (const i of [52, 80]) {
    if (k < 2) continue;
    L.add(i + 40 + k * 6, () => solid(s, i, 40 + k * 6, 0, 13, 'round', (t) => (t < 0.12 ? 1.3 : t < 0.5 ? 0.6 : t < 0.58 ? 1.3 : t < 0.78 ? 0.95 : 1.8 * (1 - (t - 0.78) * 4)), (az, z) => (z > 8 && z < 10 && Math.abs(az - 0.12) < 0.06 ? (f ? '#ffe39a' : '#f0cc7a') : vn(az * 9, z / 2, k) > 0.66 ? '#6f8a58' : '#9a968a')));
  }
  for (let k = 0; k < 40; k++) {
    const i = 1 + (h2(k, 251) % 125);
    const j = 1 + (h2(k, 252) % 82);
    if ((i > 44 && i < 88) || (i > 9 && i < 40 && j > 30 && j < 64) || (i > 80 && i < 108 && j > 38 && j < 60) || (i > 18 && j > 12 && j < 34)) continue;
    const q = s.q(i, j, i > 18 && j < 34 ? 12 : 0);
    L.add(i + j, () => pine(ctx, q.x, q.y, 38 + (k % 4) * 7, pick(['#2f5a3c', '#38664a', '#2a5236'], k)));
  }
  crowd(s, 52, 48, 28, 34, 18, 124);
}

export function shrine(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'meiji' ? meiji(s) : style === 'shuri' ? shuri(s) : toshogu(s)), 2, 1);
}

// ================================================================= old streets of Japan

function goldenGai(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => {
    const n = vn(k / 5, l / 3, 7);
    // wet asphalt catching the neon
    return n > 0.85 ? pick(['#5a3a52', '#3a4a62', '#5f4a34'], Math.floor(k / 12) + f) : nz(l % 9 === 0 ? '#3a393e' : '#46454a', k, l);
  });
  const neon = ['#ff5f8f', '#5fd8ff', '#ffd84a', '#7dff8a', '#ff8a3a', '#e8e8f8'];
  const row = (j: number, b: number, h: number, sd: number) => {
    let i = 1;
    for (let k = 0; i < 122; k++) {
      const v = h2(k, sd, 3);
      const a = 7 + (v % 4);
      const hh = h + (v % 3) * 3;
      const at = i;
      const c = pick(['#7a5a44', '#5f5a55', '#8a7a66', '#4f5a5a', '#7a4a3a', '#a08f78'], v >> 3);
      L.add(at + j + b, () => {
        const m = v % 2 ? planks(c, 0.9, k) : plaster(c, k);
        const sign = pick(neon, k + sd + (v % 7 === 0 ? f : 0));
        block(s, at, j, 0, a, b, hh, (u, z, len, face) => {
          if (face) return Math.floor(u * 3) % 5 === 0 ? shade(c, 0.6) : shade(c, 0.8);
          const d = u - len * 0.32;
          if (Math.abs(d) < 1 && z < 7) return Math.abs(d) > 0.8 ? '#2a2420' : z > 4 && v % 3 ? '#ffce7a' : pick(['#6a2a24', '#2f4a44', '#4a3424'], v);
          if (u > len * 0.6 && u < len - 0.8 && z > 2.6 && z < 6.4) return Math.floor(u * 3) % 3 === 0 ? '#3a2c22' : '#ffd890';
          if (z > 8 && z < 10.6) return Math.floor(u * 2) % 5 === 4 ? shade(sign, 0.6) : (Math.floor(u * 3) + Math.floor(z * 2)) % 3 === 0 ? '#26262a' : sign;
          if (z > 12.4 && z < hh - 3 && Math.abs(bay(u, len, 4)) < 1.2) return Math.abs(bay(u, len, 4)) < 0.15 ? '#3a342e' : (v >> 5) % 3 ? '#e8b868' : '#38424c';
          return z > hh - 1 ? shade(c, 0.6) : m(u, z);
        }, null);
        roof(s, at - 0.4, j - 0.6, hh - 1, a + 0.8, b + 1.4, 3 + (v % 3), pick(['#5a5f66', '#6a5a50', '#4a5a5f'], v >> 4), { kind: v % 3 ? 'gable' : 'hip', gable: c, rib: v % 2 ? 0.6 : 0.9 });
        // lit sign boxes hanging over the lane, air conditioner, crates
        const sq = s.q(at + a - 0.8, j + b + 1.6, 9);
        const sh = 8 + (v % 4);
        px(ctx, sq.x - 1, sq.y - sh, 3, sh + 1, '#1f1f24');
        px(ctx, sq.x - 0.5, sq.y - sh + 0.5, 2, sh, shade(sign, 1.05));
        for (let m2 = 1; m2 < sh - 1; m2 += 2) px(ctx, sq.x, sq.y - sh + m2 + 0.5, 1, 1, '#3a2030');
        if (v % 2) lantern(ctx, s.q(at + 1, j + b + 1, 8).x, s.q(at + 1, j + b + 1, 8).y, '#e0402e', (k + f) % 4 !== 0);
        if (v % 3 === 0) block(s, at + 3, j + b, 12, 2, 1, 2.4, (u, z) => (z % 0.8 < 0.4 ? '#c9c9c4' : '#9a9a96'), '#d8d8d2');
      });
      i += a + 0.3;
    }
  };
  row(4, 13, 19, 2);
  row(30, 12, 14, 5);
  row(56, 9, 11, 9);
  // poles and a tangle of wires over the lanes
  for (let r = 0; r < 2; r++) {
    const j = 20 + r * 26;
    for (let k = 0; k < 4; k++) L.add(12 + k * 34 + j, () => {
      const q = s.q(12 + k * 34, j);
      px(ctx, q.x, q.y - 34, 1, 34, '#8a867e');
      px(ctx, q.x - 3, q.y - 32, 7, 0.5, '#5a5650');
      ell(ctx, q.x + 2, q.y - 27, 1.6, 2.2, '#6a6a6a');
      if (k < 3) for (let m = 0; m < 3; m++) {
        const e = s.q(46 + k * 34, j);
        for (let t = 0; t < 1; t += 0.02) px(ctx, q.x + (e.x - q.x) * t, q.y - 32 + m * 2 + (e.y - q.y) * t + Math.sin(t * Math.PI) * 4, 0.7, 0.5, '#1f1f22');
      }
    });
  }
  crowd(s, 2, 19, 122, 9, 18, 131, ['#26262a', '#3a4a6a', '#c8453a', '#e8e4da', '#6a4a7a']);
  crowd(s, 2, 45, 122, 9, 18, 132, ['#26262a', '#3a4a6a', '#c8453a', '#e8e4da', '#6a4a7a']);
  crowd(s, 6, 70, 116, 12, 16, 133, ['#26262a', '#3a4a6a', '#c8453a', '#e8e4da', '#6a4a7a']);
}

function gion(s: Sc) {
  const { ctx, f, L } = s;
  const brook = (l: number) => l > 50 && l < 57;
  cells(s, 0, 0, SA, SB, (k, l) => (brook(l) ? wat('#6f9a94', k, l, f) : l > 48.5 && l < 59 ? nz('#a9a292', k, l) : pave(l > 26 && l < 48 ? '#a8a194' : '#bdb4a2', k, l, l < 48 ? 2 : 4, l < 48 ? 3 : 4)));
  /** Machiya townhouse: slatted ground floor, insect-cage windows and reed blinds above, tiled eaves. */
  const machiya = (i: number, j: number, a: number, b: number, h: number, k: number) => {
    const c = pick(['#6a4530', '#5a3a2a', '#7a4a34', '#4f3a2e'], k);
    shadow(s, i, j, a, b, h);
    block(s, i, j, 0, a, b, h, (u, z, len, face) => {
      if (face) return z > h * 0.5 ? plaster('#d6c7a6', k)(u, z) : planks(c, 1.1)(u, z);
      if (z < h * 0.52) {
        const d = u - len * 0.72;
        if (Math.abs(d) < 1.3) return z > 6 ? pick(['#3a5a8a', '#a8392c', '#e0d4b8'], k) : '#241a14';
        if (z < 1.6) return '#8f897c';
        return u % 0.55 < 0.28 ? c : z > 3 && z < 8 ? '#d9a95a' : '#2f211a';
      }
      if (z > h - 2) return shade(c, 0.7);
      const e = bay(u, len, len / 2);
      if (Math.abs(e) < len / 4 - 0.7) return k % 2 ? (z % 1 < 0.5 ? '#d6bf86' : '#b89f68') : u % 0.6 < 0.3 ? c : '#e0b468';
      return plaster('#cbb48e', k)(u, z);
    });
    roof(s, i - 0.6, j - 1.4, h - 1, a + 1.2, b + 2.8, b * 0.36 + 2, '#5a6064', { kind: 'gable', along: 'i', gable: '#d6c7a6' });
    roof(s, i - 0.4, j + b - 1, h * 0.52, a + 0.8, 4, 2.4, '#5a6064', { kind: 'gable', along: 'i' });
    const q = s.q(i + a * 0.5, j + b + 1.6, 8);
    lantern(ctx, q.x, q.y, pick(['#e8402e', '#f3e6c8'], k), (k + f) % 4 !== 0);
  };
  for (let k = 0; k < 7; k++) L.add(44 + k * 12, () => machiya(38 + k * 12.8, 9, 12.4, 15, 18 + (k % 3) * 2, k));
  // the Yasaka pagoda above the roofs
  L.add(36, () => {
    block(s, 8, 8, 0, 22, 22, 3, (u, z) => ashlar('#a39d8f', 2, 1.6)(u, z), '#c2bbac');
    pagoda(s, 19, 19, 3, 5, 7.6, '#6a4632', '#54595c', { shape: 'sq', h: 17, rh: 7, over: 4, taper: 0.93, win: '#e6dcc4', trim: '#4a3022', tip: '#8a6a3a' });
  });
  L.add(116, () => humpBridge(s, 62, 47, 60, 6, 4, '#b8b09f'));
  // cherry blossom and willows along the Shirakawa
  for (let k = 0; k < 11; k++) {
    const i = 5 + k * 12;
    if (Math.abs(i - 65) < 6) continue;
    const j = k % 2 ? 60 : 47.6;
    const q = s.q(i, j);
    L.add(i + j, () => (k % 3 === 0 ? willow(ctx, q.x, q.y, 14) : flowerTree(ctx, q.x, q.y, 8, '#efb0c4')));
  }
  for (let k = 0; k < 60; k++) {
    const q = s.q(h2(k, 7) % 128, 50 + (h2(k, 8) % 7));
    px(ctx, q.x + f, q.y, 1, 0.5, '#f7d2de');
  }
  for (const k of [0, 1]) L.add(70 + k * 92, () => machiya(4 + k * 96, 66, 22, 11, 13, k + 4));
  // geiko and maiko with paper umbrellas
  for (let k = 0; k < 7; k++) {
    const i = 20 + k * 14;
    const j = 34 + (k % 3) * 4;
    const q = s.q(i, j);
    L.add(i + j, () => {
      const c = pick(['#c8457a', '#3a5f9a', '#8a5aa8', '#d8703a', '#3f8a7a'], k);
      px(ctx, q.x - 1, q.y - 4, 3, 4, c);
      px(ctx, q.x - 1, q.y - 7, 3, 3, shade(c, 1.1));
      px(ctx, q.x - 1, q.y - 5, 3, 1, '#e8c84a');
      px(ctx, q.x - 1.5, q.y - 5.5, 1, 3, '#b8322a');
      px(ctx, q.x, q.y - 9, 1.5, 2, '#fbf3ec');
      ell(ctx, q.x + 0.5, q.y - 10, 1.5, 1.2, '#1f1a1a');
      px(ctx, q.x + 1.5, q.y - 10.5, 0.5, 0.5, '#e8557a');
      if (k % 2 === 0) for (let m = -6; m <= 6; m += 0.5) px(ctx, q.x + 1 + m, q.y - 12 - 3 * Math.sqrt(1 - (m / 6.2) ** 2), 0.5, 3, Math.floor(m + 7) % 2 ? '#c8392c' : '#e25a48');
    });
  }
  crowd(s, 6, 28, 116, 18, 16, 134);
  crowd(s, 30, 62, 64, 18, 12, 135);
}

export function japanStreet(p: Params): LandmarkSprite {
  return st(p) === 'goldenGai' ? scene(goldenGai, 3, 2) : scene(gion, 2, 2);
}

// ================================================================= modern cities

function lotte(s: Sc) {
  const { ctx, f, L } = s;
  const lake = (k: number, l: number) => shoreD(k, l, 70, 60, 50, 17, 2);
  cells(s, 0, 0, SA, SB, (k, l) => {
    const d = lake(k, l);
    return d < 0.92 ? wat(d > 0.8 ? '#6fa6a4' : '#4a8a98', k, l, f) : d < 1.12 ? turf('#6fa14a', k, l) : d < 1.24 ? nz('#c9a58a', k, l) : k % 21 < 5 || Math.abs(l - 32) < 3 ? nz(l === 32 && k % 6 < 3 ? '#d8d4c4' : '#6d6d70', k, l) : pave('#b9b5ab', k, l, 4, 4);
  });
  for (let k = 0; k < 7; k++) L.add(k * 0.5, () => {
    const i = 1 + k * 18.4;
    if (k === 2) return;
    highrise(s, i, 3 + (k % 2) * 3, 12, 11, 44 + (h2(k, 9) % 34), pick(['#c9c2b4', '#aeb8c0', '#d8d2c4', '#9aa6b0'], k), pick(['#5a7488', '#48606f'], k), k);
  });
  // Lotte World Tower: a tapering pale-glass column with a seam running up to the open lantern
  L.add(52, () => {
    const H = 214;
    shadow(s, 32, 14, 24, 22, 60, 0.2);
    block(s, 26, 10, 0, 34, 26, 12, (u, z, len) => (z > 10.6 ? '#e8ecee' : Math.abs(bay(u, len, 2)) > 0.8 ? '#cfd6da' : '#5f7a8a'), '#d2d6d6');
    const prof = (t: number) => 8.6 * (1 - t ** 1.9 * 0.66) * (t > 0.97 ? 0.94 : 1);
    solid(s, 43, 23, 12, H - 12, 'round', prof, (az, z, t) => {
      const e = Math.abs(az - 0.125);
      // the seam opens into the lantern at the crown
      const seam = 0.008 + Math.max(0, t - 0.82) * 0.16;
      if (e < seam) return t > 0.82 ? (Math.floor(z / 3) % 2 ? '#7f97a6' : '#5f7888') : '#dfe9ee';
      const fl = z % 4 < 0.7;
      const fin = (az * 46) % 1 < 0.22;
      const g = Math.sin((az - 0.06) * 26) * 0.08 + vn(az * 24, z / 30, 4) * 0.12;
      if (t > 0.9 && fin) return '#f4f8fa';
      return fl ? '#dbe5ea' : fin ? '#d2dee5' : shade('#93b0c2', 0.94 + g + t * 0.1);
    });
    const q = s.q(43, 23, H);
    px(ctx, q.x - 0.5, q.y - 6, 0.5, 6, '#dfe5e8');
    px(ctx, q.x - 1, q.y - 7, 1.5, 1.5, f % 2 ? '#ff5a4a' : '#9a3a32');
  });
  // Magic Island: the fairytale castle on Seokchon Lake
  L.add(142, () => {
    const c = '#f1ead9';
    const blue = '#4a78c4';
    area(s, 70, 60, 17, 8.4, (k, l, d) => (d > 0.86 ? ashlar('#b8b0a0', 1)(k, l) : pave('#d6cbb8', k, l, 3, 3)), 0, 0);
    const tw = (i: number, j: number, h: number, r: number, rc = blue) => {
      solid(s, i, j, 0, h, 'round', (t) => r * (t > 0.86 ? 1.2 : 1), (az, z) => (Math.abs((az * 8) % 1 - 0.5) < 0.12 && z % 11 > 5 && z % 11 < 9 ? '#5a6a86' : z > h * 0.86 && (az * 26) % 1 < 0.5 && z > h - 1.6 ? '#cfc6b2' : c));
      solid(s, i, j, h, r * 6.4, 'round', (t) => r * 1.36 * (1 - t) + 0.08, (az, z) => ((az * 18 + Math.floor(z / 2) * 0.5) % 1 < 0.5 ? rc : shade(rc, 1.16)));
      finial(s, i, j, h + r * 6.4, 3, '#e8c23a');
    };
    tw(61, 56, 24, 2, '#c86a8a');
    tw(74, 54, 30, 2);
    block(s, 60, 56, 0, 18, 9, 17, facade({ mat: ashlar(c, 3, 2.4), h: 17, step: 4.5, rows: [[8, 12]], w: 0.8, kind: 2, glass: '#5a6a86', frame: '#ffffff', door: [2, 7, '#6a4a3a', 2] }), '#dcd2bf');
    merlons(s, 60, 56, 17, 18, 9, c, 2.4, 1.6);
    block(s, 64, 57, 17, 10, 6, 12, facade({ mat: ashlar(c, 4, 2.4), h: 12, step: 3.2, rows: [[3, 8]], w: 0.7, kind: 2, glass: '#5a6a86' }), '#dcd2bf');
    roof(s, 63.4, 56.4, 28, 11.2, 7.2, 10, blue, { kind: 'hip', rib: 0.7 });
    tw(69, 59, 42, 1.7);
    tw(60.5, 65, 22, 2.1);
    tw(78, 65, 22, 2.1);
    // swing ride
    const q = s.q(84, 62);
    px(ctx, q.x, q.y - 26, 1.5, 26, '#d8584a');
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2 + f * 0.35;
      const x = q.x + Math.cos(a) * 10;
      const y = q.y - 18 + Math.sin(a) * 4;
      line(ctx, q.x + Math.cos(a) * 5, q.y - 26 + Math.sin(a) * 2, x, y, '#8a8a8a', 0.5);
      px(ctx, x - 0.5, y, 1.5, 1.5, pick(['#e8c23a', '#4a78c4', '#4fae6a'], k));
    }
    ell(ctx, q.x + 0.5, q.y - 26, 6, 2.4, '#e8d8a8');
    ell(ctx, q.x + 0.5, q.y - 27, 5, 1.6, '#d8584a');
  });
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2;
    const q = s.q(70 + Math.cos(a) * 55, 60 + Math.sin(a) * 19);
    if (q.y - s.gy > 208) continue;
    L.add(q.y - s.gy, () => flowerTree(ctx, q.x, q.y, 6, k % 3 ? '#f2b6c8' : '#e8a0b8'));
  }
  for (let k = 0; k < 4; k++) {
    const q = s.q(36 + k * 22, 68 + (k % 2) * 3);
    L.add(q.y - s.gy, () => skiff(ctx, q.x, q.y, 6, pick(['#e8c23a', '#d8584a', '#f1f0ea'], k), f + k));
  }
  crowd(s, 4, 36, 118, 6, 14, 141);
  crowd(s, 6, 79, 116, 4, 14, 144);
}

function khanShatyr(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => {
    const d = Math.hypot((k - 62) / 37, (l - 44) / 32);
    return d < 1.12 ? pave('#cfc9bd', k, l, 3, 3) : d < 1.2 ? nz('#8f8a80', k, l) : (Math.abs(l - 76) < 3 || Math.abs(k - 112) < 3 ? pave('#c4beb2', k, l, 4, 4) : turf('#79a552', k, l));
  });
  for (let k = 0; k < 7; k++) L.add(k * 0.5, () => {
    const i = 1 + k * 18.6;
    if (k > 1 && k < 4) return;
    highrise(s, i, 2, 12, 9, 50 + (h2(k, 4) % 44), pick(['#d8d0be', '#c4ccd2', '#e2d6c0'], k), pick(['#6f8ea2', '#5a7f96'], k), k + 2);
  });
  // the tent: a leaning cone of clear cushions on a cable net, elliptical at the foot
  L.add(110, () => {
    const C: XY = [62, 44];
    const A: XY = [66, 30];
    const HT = 158;
    shadow(s, 34, 22, 56, 44, 40, 0.16);
    const solve = (i: number, j: number) => {
      // highest level whose ellipse still covers (i, j)
      let lo = -1;
      for (let t = 0; t <= 1; t += 0.02) {
        const r = (1 - t) ** 1.55 * 0.98 + 0.012;
        const d = Math.hypot((i - C[0] - (A[0] - C[0]) * t) / 32, (j - C[1] - (A[1] - C[1]) * t) / 27);
        if (d < r) lo = t + Math.min(0.02, (r - d) * 0.4);
      }
      return lo;
    };
    field(s, 'tent', {
      i0: 28, j0: 14, a: 68, b: 60, cut: true, con: 0.36, g: 0.5, grain: 0.02,
      H: (i, j) => {
        const t = solve(i, j);
        return t < 0 ? -4 : Math.min(1, t) * HT;
      },
      col: (i, j, z) => {
        const t = z / HT;
        const ci = C[0] + (A[0] - C[0]) * t;
        const cj = C[1] + (A[1] - C[1]) * t;
        const an = (Math.atan2((j - cj) / 27, (i - ci) / 32) / (2 * Math.PI)) * 48 + 48;
        const v = 13 * (1 - (1 - t) ** 0.8);
        const a = Math.abs(((an + v * 2) % 2) - 1);
        const b = Math.abs(((an - v * 2 + 80) % 2) - 1);
        if (z < 3) return '#e8ebec';
        if (Math.min(a, b) < 0.09 + t * 0.14) return '#8fa3ae';
        // the indoor park glimmering through the skin near the foot
        const n = vn(an, z / 9, 4);
        const deep = clamp(1 - z / 62);
        const c = deep > 0.2 && n > 0.62 ? '#a8c4a0' : deep > 0.3 && n < 0.24 ? '#e6cfa0' : '#cfdfe6';
        return shade(c, 0.96 + 0.14 * vn(an / 5, t * 3, 8) + t * 0.05);
      },
    });
    const top = s.q(66, 30, HT - 2);
    line(ctx, top.x, top.y + 3, top.x + 3, top.y - 17, '#d8dee2', 1.5);
    line(ctx, top.x + 1, top.y + 3, top.x + 4, top.y - 17, '#9aa6ae', 0.5);
    for (const d of [-7, 7, 0]) line(ctx, top.x + 3, top.y - 15, top.x + d, top.y + 8, 'rgba(210,220,226,0.8)', 0.5);
    px(ctx, top.x + 2.5, top.y - 18.5, 1.5, 1.5, f % 2 ? '#ff5a4a' : '#ffffff');
    // glazed entrance
    block(s, 52, 68, 0, 20, 5, 9, (u, z, len) => (z > 7.6 ? '#e8ebec' : Math.abs(bay(u, len, 2)) > 0.8 ? '#c9d2d6' : '#5f7f90'), '#dfe4e6');
  });
  for (let k = 0; k < 22; k++) {
    const i = k < 11 ? 4 + k * 12 : pick([8, 16, 104, 118, 122, 10, 20, 104, 120, 6, 118], k);
    const j = k < 11 ? 80 : 18 + (k - 11) * 5;
    if (Math.hypot((i - 62) / 40, (j - 44) / 35) < 1.05) continue;
    const q = s.q(i, j);
    L.add(i + j, () => (k % 3 ? tree(ctx, q.x, q.y, 6, '#4f8a3a') : pine(ctx, q.x, q.y, 16, '#3a6a48')));
  }
  crowd(s, 8, 73, 112, 7, 22, 142);
}

function minato(s: Sc) {
  const { ctx, f, L } = s;
  const quay = 52;
  cells(s, 0, 0, SA, SB, (k, l) => (l > quay + 1 ? wat(l < quay + 4 ? '#4a8296' : '#336f8e', k, l, f) : l > quay - 1 ? nz('#c9c4b8', k, l) : fbm(k / 9, l / 9, 6) > 0.6 && l > 20 ? turf('#6fa14a', k, l) : pave('#bdb8ac', k, l, 4, 4)));
  // Landmark Tower: tapering granite with chamfered corners and a stepped crown
  L.add(20, () => {
    shadow(s, 4, 4, 22, 22, 60, 0.2);
    block(s, 2, 2, 0, 28, 26, 14, (u, z, len) => (z > 12.4 ? '#e2dccf' : Math.abs(bay(u, len, 2.4)) > 0.9 ? '#cfc8ba' : '#5f7482'), '#d6d0c2');
    solid(s, 15, 14, 14, 170, 'oct', (t) => (t < 0.05 ? 9.6 : 9 - t * 1.7), (u, z) => {
      const y = z % 4.2;
      if (Math.abs(u) > 0.9) return '#e4ded1';
      const b = Math.abs((((u + 1) * 3.5) % 1) - 0.5);
      return y > 1.4 && b < 0.32 ? (h2(Math.floor((u + 1) * 3.5), Math.floor(z / 4.2)) % 6 === 0 ? '#93aab6' : '#647c8c') : '#d2cbbd';
    });
    solid(s, 15, 14, 184, 16, 'sq', (t) => 6.6 - Math.floor(t * 3) * 0.7, (u, z) => (z % 5 < 1 ? '#e8e2d6' : Math.abs((((u + 1) * 4) % 1) - 0.5) < 0.3 ? '#7a909c' : '#d2cbbd'), { ledge: '#e2dccf' });
  });
  // Queen's Square: three towers falling like waves toward the sea
  [[36, 118], [51, 94], [66, 72]].forEach(([i, h], k) => L.add(24 + k, () => {
    shadow(s, i, 4, 12, 13, 40);
    block(s, i, 4, 0, 12, 13, h + 10, cutTop((u, z, len) => {
      const y = z % 3.6;
      return y < 1 ? '#dfe3e4' : Math.abs(bay(u, len, 1.8)) > 0.7 ? '#cfd6d9' : h2(Math.floor(u), Math.floor(z / 3.6), k) % 5 === 0 ? '#a9c2ce' : '#7d99a8';
    }, (u, len) => (len < 12.5 ? h + 10 * Math.sin((u / len) * Math.PI * 0.5) : h + 10), '#eef1f1'), '#c9d0d2');
  }));
  // Cosmo Clock 21, turning in the plane of the quay
  L.add(116, () => {
    const c: [number, number, number] = [78, 38, 62];
    const R0 = 21;
    const rim = (a: number, r: number, j = c[1]) => s.q(c[0] + Math.cos(a) * r, j, c[2] + Math.sin(a) * r * 2.45);
    const hub = s.q(c[0], c[1], c[2]);
    for (const [di, dj, col] of [[-10, -4, '#b9bfc4'], [10, -4, '#b9bfc4']] as [number, number, string][]) {
      const q = s.q(c[0] + di, c[1] + dj);
      line(ctx, hub.x, hub.y, q.x, q.y, col, 1.5);
    }
    for (const j of [c[1] - 1, c[1] + 1]) for (const r of [R0, R0 - 1.6]) for (let k = 0; k < 720; k++) {
      const q = rim((k / 360) * Math.PI, r, j);
      px(ctx, q.x, q.y, 1, 0.5, j > c[1] ? '#f2f4f5' : '#b9c2c8');
    }
    for (let k = 0; k < 30; k++) {
      const a = (k / 30) * Math.PI * 2 + f * 0.05;
      const q = rim(a, R0);
      line(ctx, hub.x, hub.y, q.x, q.y, k % 2 ? '#dfe4e6' : '#a9b3b9', 0.5);
      const g = rim(a, R0 + 1.2);
      ell(ctx, g.x, g.y + 1, 1.8, 2, pick(['#e8557a', '#4ab0e0', '#e8c84a', '#5fc07a', '#a878d8'], k));
      px(ctx, g.x - 1, g.y + 0.5, 2, 1, '#33424c');
    }
    // digital clock at the hub
    const pq = (u: number, z: number): XY => {
      const q = s.q(c[0] + u, c[1] + 1.4, c[2] + z);
      return [q.x, q.y];
    };
    poly(ctx, [pq(-5, 5.5), pq(5, 5.5), pq(5, -5.5), pq(-5, -5.5)], '#22272c');
    const dig = [0, 1, 3, 4];
    for (const d of dig) for (let u = 0; u < 1.3; u += 0.2) for (let z = -3; z < 3; z += 0.5) if (u < 0.3 || u > 1 || z > 2 || z < -2.4) {
      const q = pq(-4 + d * 1.75 + u, z);
      px(ctx, q[0], q[1], 0.5, 0.5, '#6dffa0');
    }
    if (f % 2) for (const z of [-1.2, 1.2]) px(ctx, pq(0.1, z)[0], pq(0.1, z)[1], 1, 1, '#6dffa0');
    for (const di of [-10, 10]) {
      const q = s.q(c[0] + di, c[1] + 4);
      line(ctx, hub.x, hub.y, q.x, q.y, '#e8ecee', 1.5);
    }
    block(s, 66, 36, 0, 24, 8, 5, (u, z, len) => (z > 4 ? '#f2f4f5' : Math.abs(bay(u, len, 2.4)) > 0.9 ? '#e2e5e6' : '#5f7a8a'), '#dfe3e4');
  });
  // the InterContinental: a white sail filled by the wind
  L.add(140, () => {
    const h = 96;
    shadow(s, 104, 34, 20, 8, 40);
    block(s, 104, 33, 0, 20, 8, h, cutTop((u, z, len) => {
      if (z < 8) return Math.abs(bay(u, len, 2)) > 0.8 ? '#e2e5e6' : '#5f7a8a';
      const y = z % 3.4;
      return y < 1.5 ? '#f3f5f5' : Math.abs(bay(u, len, 1.3)) > 0.52 ? '#e6eaeb' : '#8fa8b6';
    }, (u, len) => (len > 9 ? 12 + (h - 13) * Math.max(0, 1 - ((20 - u) / 20.5) ** 2.1) ** 0.5 : h - 1), '#ffffff'), null);
  });
  // red-brick warehouses
  L.add(70, () => {
    const br = '#a8553e';
    block(s, 82, 6, 0, 40, 12, 17, facade({ mat: brick(br, 3), h: 17, step: 3.6, rows: [[3, 6.4], [10.4, 13.6]], w: 0.7, kind: 1, glass: '#3a3e44', frame: '#d6c4a8', belts: [8.6], eave: 1.6 }));
    roof(s, 81.4, 5.4, 16, 41.2, 13.2, 7, '#6d7276', { kind: 'gable', gable: br });
  });
  // the four-masted barque Nippon Maru
  L.add(126, () => {
    const q = s.q(38, 68);
    skiff(ctx, q.x, q.y, 34, '#f1f2f0', f);
    const at = (u: number, z: number): XY => [q.x + u * 0.94, q.y + u * 0.47 - z];
    line(ctx, ...at(-26, 6), ...at(26, 6), '#b8905a', 1);
    line(ctx, ...at(32, 8), ...at(42, 14), '#c9a86a', 1);
    [-22, -7, 8, 22].forEach((u, k) => {
      const [x, y] = at(u, 4);
      const h = k === 3 ? 50 : 56;
      px(ctx, x, y - h, 1, h, '#b8905a');
      for (let m = 0; m < 5; m++) {
        const w = 10 - m * 1.4;
        const yy = y - 12 - m * 8.6;
        // square sails braced across the deck
        poly(ctx, [[x - w, yy + w * 0.4], [x + w, yy - w * 0.4], [x + w * 0.88 + 1.5, yy - w * 0.4 - 6.6], [x - w * 0.88 + 1.5, yy + w * 0.4 - 6.6]], m % 2 ? '#f4f0e2' : '#fbf8ee');
        line(ctx, x - w, yy + w * 0.4, x + w, yy - w * 0.4, '#c9bfa4', 0.5);
      }
      if (k < 3) line(ctx, x, y - h, ...at(u + 15, 8), '#8a8a86', 0.5);
    });
  });
  for (let k = 0; k < 9; k++) {
    const q = s.q(6 + k * 14, 47);
    L.add(q.y - s.gy, () => (k === 5 ? null : tree(ctx, q.x, q.y, 6, '#4f8a3a')));
  }
  for (let k = 0; k < 4; k++) bird(ctx, s.q(80 + k * 8, 66).x, s.q(80 + k * 8, 66).y - 22 - (k % 2) * 7, f + k, '#f2f2ee');
  const b = s.q(92, 68);
  L.add(161, () => {
    skiff(ctx, b.x, b.y, 14, '#f1f2f0', f + 1);
    block({ ctx, gx: b.x, gy: b.y - 3 }, -4, -1.6, 0, 8, 2.8, 4, (u, z) => (z > 1.4 && z < 3 && u % 1.4 > 0.35 ? '#48606e' : '#f4f3ee'), '#3f86b8');
  });
  crowd(s, 6, 40, 114, 10, 22, 143);
}

export function modern(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'lotte' ? lotte(s) : style === 'khanShatyr' ? khanShatyr(s) : minato(s)), 2, 1);
}
