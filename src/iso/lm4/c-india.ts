/**
 * Part C, forts, tombs and railways of the subcontinent: Jaisalmer, Lahore, Mehrangarh, Charminar,
 * Mazar-i-Sharif, Humayun's Tomb, Howrah Bridge, the Darjeeling toy train; and the Maeklong market.
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, ashlar, bay, beast, bird, block, brick, bumps, bush, cells, chhatri, clamp, cliff, crowd, cube, cupola, facade, fbm, field, finial, gableHouse, grid,
  merlons, mist, nz, opening, palm, pave, person, pick, pine, planks, plume, rocky, roof, sandy, scene, shade, shadow, skiff, skyline, solid, st, tree, tuktuk,
  turf, vn, wat, type Paint, type Sc, type XY, patch, still,
} from './c-kit';

const SARI = ['#d8453a', '#e8a02e', '#3f8a7a', '#b85a94', '#f4efe2', '#3a5f9a'];

// ================================================================= Indian forts

/** Round bastion with a batter, corbelled lip and crenels. */
function bastion(s: Sc, i: number, j: number, z: number, r: number, h: number, c: string, seed: number) {
  const m = ashlar(c, seed, 2.6, 3.4);
  solid(s, i, j, z, h, 'round', (t) => r * (1.12 - t * 0.12) * (t > 0.9 ? 1.06 : 1), (az, zz) => (zz > h - 1 ? shade(c, 1.16) : zz > h * 0.9 - 1 && zz < h * 0.9 ? shade(c, 0.66) : zz > h * 0.66 && zz < h * 0.66 + 1 ? shade(c, 1.14) : m(az * r * 6.3 + 20, zz)), { ledge: shade(c, 1.1) });
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 6.283;
    const q = s.q(i + Math.cos(a) * r, j + Math.sin(a) * r, z + h);
    px(s.ctx, q.x - 0.8, q.y - 2.4, 1.6, 2.8, Math.cos(a) > Math.sin(a) ? shade(c, 1.12) : shade(c, 0.86));
  }
}

function jaisalmer(s: Sc) {
  const { ctx, L } = s;
  const c = '#d9a94e';
  const Z0 = 40;
  // Trikuta hill: a flat-topped mound of sandstone scree
  const D = (i: number, j: number) => Math.hypot(Math.max(0, Math.abs(i - 66) - 34) / 22, Math.max(0, Math.abs(j - 30) - 10) / 24) + (fbm(i / 7, j / 7, 4) - 0.5) * 0.14;
  const H = (i: number, j: number) => {
    const d = D(i, j);
    return d < 0.12 ? Z0 : Math.max(0.8 + 2 * vn(i / 9, j / 7, 6), Z0 * clamp((1 - d) / 0.88) ** 0.8);
  };
  const sd = sandy('#dcb673');
  const rk = rocky({ rock: '#c99c55', strata: 1 });
  field(s, 'h', { H, col: (i, j, z, sl, t) => (z > 7 ? rk(i, j, z, sl, t) : sd(i, j, z, sl, t)) });
  const m = ashlar(c, 3, 2.6, 4);
  // curtain walls and ninety-nine bastions
  still(s, 20, 'wall', [24, 9, 86, 40, 78], () => {
    block(s, 30, 14, Z0 - 6, 74, 3, 28, (u, z) => m(u, z), shade(c, 1.1));
    block(s, 28, 14, Z0 - 6, 3, 30, 28, (u, z) => m(u, z), shade(c, 1.1));
    for (let k = 0; k < 6; k++) bastion(s, 36 + k * 13, 14, Z0 - 6, 4, 32, c, k);
  });
  // havelis, the maharawal's palace and Jain spires inside
  still(s, 60, 'town', [32, 17, 72, 26, 106], () => {
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) {
      const v = h2(k, r, 5);
      cube(s, 33 + k * 7.6, 19 + r * 7, Z0, 7, 6.4, 15 + (v % 4) * 3 + (r === 0 ? 7 : 0), pick(['#e2b862', '#d4a24a', '#e8c478', '#cf9a48'], v), '#6a4824', true, { step: 2.6, kind: 1 });
    }
    block(s, 60, 24, Z0, 15, 12, 44, facade({ mat: ashlar('#e2b862', 7, 2.4), h: 44, step: 3, rows: [[6, 11], [16, 21], [26, 31], [35, 40]], w: 0.8, kind: 2, glass: '#5f4020', frame: '#f2d490', belts: [13.6, 23.6, 33] }), '#efcf88');
    merlons(s, 60, 24, Z0 + 44, 15, 12, '#e8c478', 2.4, 1.6);
    for (const [u, v] of [[2, 2], [13, 2], [13, 10], [2, 10]] as XY[]) chhatri(s, 60 + u, 24 + v, Z0 + 44, 1.8, '#efcf88');
    for (const [i, j, h] of [[44, 34, 40], [50, 36, 30], [86, 32, 36]]) {
      solid(s, i, j, Z0, h, 'sq', (t) => 3.6 * (1 - 0.7 * t ** 2), (u, z) => (Math.abs(u) < 0.25 ? '#f2d490' : z % 2.6 < 0.9 ? '#a87a34' : '#e2b862'), { ledge: '#f2d490' });
      finial(s, i, j, Z0 + h, 5, '#f2d490');
    }
  });
  still(s, 116, 'front', [22, 10, 88, 46, 78], () => {
    block(s, 101, 14, Z0 - 6, 3, 32, 28, (u, z) => m(u, z), shade(c, 1.1));
    for (let k = 0; k < 3; k++) bastion(s, 103, 16 + k * 10, Z0 - 6, 4, 31, c, k + 9);
    block(s, 28, 43, Z0 - 7, 76, 3, 28, (u, z) => m(u, z), shade(c, 1.1));
    for (let k = 0; k < 9; k++) bastion(s, 29 + k * 9.4, 46, Z0 - 8, 4.2, 32 + (k % 2) * 2, c, k + 20);
    // Suraj Pol and the paved ramp
    block(s, 76, 47, 12, 12, 6, 34, (u, z, len) => {
      const d = u - len / 2;
      return opening(d, z, 2.6, 0, 11, 2) ? '#3a2a18' : opening(d, z, 3.4, 0, 12.4, 2) ? '#f2d490' : z > 20 && z < 27 && Math.abs(bay(u, len, 3)) < 0.9 ? '#6a4824' : m(u, z);
    }, shade(c, 1.12));
    merlons(s, 76, 47, 46, 12, 6, c, 2.6, 1.6);
  });
  still(s, 140, 'ramp', [76, 52, 12, 20, 16], () => {
    for (let k = 0; k < 40; k++) block(s, 77, 53 + k * 0.42, 0, 10, 0.5, Math.max(1.4, 13 - k * 0.3), (u, z) => m(u, z), k % 3 ? '#d6b478' : '#c8a262');
  });
  // the town below and a camel train crossing the Thar
  for (let k = 0; k < 9; k++) {
    const i = 4 + k * 7;
    const j = 64 + (h2(k, 6) % 5);
    L.add(i + j, () => cube(s, i, j, 1, 6, 6, 8 + (h2(k, 4) % 3) * 4, pick(['#e2b862', '#d4a24a', '#e8c478'], k), '#6a4824'));
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(76 + k * 8, 78 - k * 0.5, 1);
    L.add(q.y - s.gy, () => {
      beast(ctx, q.x, q.y, 'camel', 1, s.f + k);
      if (k % 2 === 0) person(ctx, q.x, q.y - 9, pick(SARI, k), '#8d5a3b', '#e0702a');
      else ell(ctx, q.x, q.y - 10, 4, 2, pick(['#c8453a', '#3f8a7a'], k));
    });
  }
  for (let k = 0; k < 9; k++) {
    const q = s.q([6, 16, 116, 122, 112, 8, 120, 66, 100][k], [22, 50, 30, 52, 62, 38, 10, 80, 70][k], 1);
    L.add(q.y - s.gy, () => bush(ctx, q.x, q.y, 2.6, '#8a8a4a'));
  }
  for (let k = 0; k < 6; k++) bird(ctx, s.q(40 + k * 11, 40).x, s.q(40 + k * 11, 40).y - 96 - ((k * 7) % 22), s.f + k, '#5a4630');
  crowd(s, 60, 68, 60, 10, 12, 201, SARI, undefined, () => 1);
}

function lahore(s: Sc) {
  const { ctx, L } = s;
  const r = '#b5583f';
  const w = '#efe9dc';
  cells(s, 0, 0, SA, SB, (k, l) => (l > 40 ? (Math.abs(k - 58) < 6 || Math.abs(l - 62) < 3 ? pave('#d2b08e', k, l, 4, 4) : turf('#74a34a', k, l)) : pave('#c08464', k, l, 5, 5)));
  const m = brick(r, 4);
  // the Badshahi Mosque across Hazuri Bagh: red arcade, three marble domes, four tall minarets
  L.add(20, () => {
    shadow(s, 6, 4, 60, 12, 40);
    block(s, 4, 3, 0, 66, 15, 30, (u, z, len, face) => {
      const d = u - len / 2;
      if (face) return m(u, z);
      if (opening(d, z, 5, 0, 17, 2)) return Math.abs(d) < 3 && z < 13 ? '#4a2c22' : '#e8d8c4';
      if (Math.abs(d) < 7.4) return Math.abs(d) > 6.6 || z > 26 ? w : '#c8664a';
      const e = bay(u, len, 6);
      if (z > 28) return w;
      if (z > 24) return Math.floor(u * 1.4) % 2 ? '#c8664a' : '#8f4230';
      return opening(e, z, 1.7, 0, 13, 2) ? '#5a3226' : opening(e, z, 2.2, 0, 14.6, 2) ? w : m(u, z);
    }, '#c8765a');
    for (const [i, rr, h] of [[20, 5, 17], [37, 6.8, 23], [54, 5, 17]]) {
      solid(s, i, 10, 30, 6, 'round', () => rr * 0.92, (az, z) => (z > 5 ? '#ffffff' : (az * 16) % 1 < 0.2 ? '#cfc8ba' : w));
      cupola(s, i, 10, 36, rr, h, '#f4f1e8', { bulge: 0.24, tip: '#e0b83a' });
    }
    for (const [i, j] of [[3, 3], [71, 3], [3, 19], [71, 19]] as XY[]) {
      solid(s, i, j, 0, 72, 'oct', (t) => 2.5 - t * 0.5 + (t % 0.33 > 0.3 ? 0.6 : 0), (u, z) => (z % 23.8 > 21.6 ? w : Math.abs(u) > 0.86 ? shade(r, 1.2) : m(u * 3 + 9, z)));
      chhatri(s, i, j, 72, 2.2, '#c8664a', '#f4f1e8');
    }
  });
  // the fort's picture wall and the Alamgiri Gate between fluted bastions
  L.add(120, () => {
    shadow(s, 26, 42, 94, 6, 30);
    block(s, 4, 40, 0, 118, 6, 34, (u, z, len, face) => {
      if (face || z < 2) return m(u, z);
      if (z > 31) return Math.floor(u * 1.2) % 2 ? shade(r, 1.14) : shade(r, 0.8);
      if (z > 29.6 || z < 3) return '#d8b48a';
      const e = bay(u, len, 5);
      const y = (z - 3) % 13.2;
      // glazed kashi-kari panels in arched niches
      if (opening(e, y, 1.6, 1.4, 8, 2)) return (Math.floor(e * 3 + 9) + Math.floor(y)) % 3 === 0 ? pick(['#3a7aa0', '#d8a83a', '#4f9a7a'], Math.floor(u / 5)) : '#e8d2a4';
      return opening(e, y, 2, 0.8, 9.4, 2) ? '#8a3f2e' : m(u, z);
    }, '#c8866a');
    merlons(s, 4, 40, 34, 118, 6, r, 3, 2);
    block(s, 48, 44, 0, 20, 7, 40, (u, z, len) => {
      const d = u - len / 2;
      if (opening(d, z, 4, 0, 16, 2)) return opening(d, z, 2.8, 0, 11, 2) ? '#33241c' : '#d8b48a';
      if (opening(d, z, 5, 0, 18, 2)) return w;
      if (z > 24 && z < 33) return opening(bay(u, len, 4), z - 24, 1.2, 1, 5, 2) ? '#4a2c22' : '#d8b48a';
      return z > 37 ? '#d8b48a' : m(u, z);
    }, '#c8866a');
    merlons(s, 48, 44, 40, 20, 7, r, 3.4, 2);
    for (const i of [44, 72]) {
      // lotus-petalled base, fluted drum, cupola on top
      solid(s, i, 50, 0, 46, 'round', (t) => 6.6 * (t < 0.12 ? 1.16 - t : 1.02 - t * 0.1) * (t > 0.93 ? 1.07 : 1), (az, z) => {
        const a = (az * 20) % 1;
        if (z < 6) return a < 0.5 - Math.abs(z - 3) * 0.06 ? '#d8a078' : shade(r, 0.86);
        if (z > 43) return a < 0.5 ? shade(r, 1.16) : shade(r, 0.84);
        return Math.abs(z - 34) < 0.7 ? '#e0c09a' : a < 0.16 ? shade(r, 0.72) : a > 0.8 ? shade(r, 1.14) : m(az * 40, z);
      }, { ledge: shade(r, 1.1) });
      chhatri(s, i, 50, 46, 3.2, '#d8a078', '#f4f1e8');
    }
  });
  // Naulakha pavilion: curved Bengal roof in white marble, the Sheesh Mahal's mirrors
  L.add(100, () => {
    block(s, 88, 14, 0, 34, 20, 10, (u, z) => m(u, z), '#d8b89a');
    block(s, 90, 16, 10, 30, 14, 14, (u, z, len) => {
      const d = bay(u, len, 6);
      if (z > 12.6) return '#ffffff';
      if (opening(d, z, 2, 0, 8, 2)) return h2(Math.floor(u * 3), Math.floor(z * 1.5)) % 4 ? '#8fa0ae' : '#f6f4e8'; // mirror mosaic glints
      return Math.abs(d) > 2.7 ? '#dcd6ca' : (Math.floor(u * 2) + Math.floor(z)) % 5 === 0 ? '#c8a06a' : '#f8f6f0';
    }, '#efe9dc');
    block(s, 98, 28, 10, 13, 8, 10, (u, z, len) => (opening(bay(u, len, 4.2), z, 1.4, 0, 6, 2) ? '#5f6a74' : '#fbfaf5'), null);
    roof(s, 96.6, 26.6, 19, 15.8, 10.8, 8, '#f1eee4', { kind: 'hip', curl: -1.6, rib: 0 });
    for (const i of [92, 118]) chhatri(s, i, 18, 24, 2, '#f8f6f0');
  });
  // the marble baradari in its garden
  L.add(150, () => {
    const [i, j] = [84, 60];
    shadow(s, i, j, 18, 14, 14);
    block(s, i - 1, j - 1, 0, 20, 16, 2, () => '#c8664a', '#d8a088');
    block(s, i, j, 2, 18, 14, 13, (u, z, len) => {
      const d = bay(u, len, 4.4);
      return z > 11 ? '#ffffff' : opening(d, z, 1.6, 0, 7, 2) ? '#7a6f66' : '#f2eee4';
    }, '#f8f6f0');
    for (const [u, v] of [[2, 2], [16, 2], [16, 12], [2, 12]] as XY[]) chhatri(s, i + u, j + v, 15, 1.8, '#f8f6f0');
  });
  for (let k = 0; k < 16; k++) {
    const i = 5 + (k % 8) * 17;
    const j = k < 8 ? 56 : 74;
    if (Math.abs(i - 58) < 7 || (i > 78 && i < 106 && k < 8)) continue;
    const q = s.q(i, j);
    L.add(i + j, () => (k % 2 ? pine(ctx, q.x, q.y, 20, '#3a6a48') : tree(ctx, q.x, q.y, 7, '#4f8a3a')));
  }
  for (let k = 0; k < 7; k++) bird(ctx, s.q(36 + k * 9, 30).x, s.q(36 + k * 9, 30).y - 84 - ((k * 7) % 26), s.f + k, '#5a5f66');
  crowd(s, 14, 60, 60, 18, 24, 202, ['#f4efe2', '#3f8a7a', '#5a6a7a', '#c8453a', '#e8d8b0']);
}

function mehrangarh(s: Sc) {
  const { ctx, f } = s;
  const c = '#b9764e';
  const Z0 = 62;
  const foot = (i: number) => 38 + 4 * Math.sin(i / 15);
  // Bhakurcheeria: a sheer rhyolite cliff
  const H = cliff(() => Z0 * 1.02, foot, 141, 6, 1);
  field(s, 'h', { H, cut: true, col: (i, j, z, _sl, t) => {
    const n = fbm(i / 2.4, z / 13, 5);
    const col = i < 126.5 && Math.abs(((i + vn(i / 6, z / 22, 3) * 3) % 4.4) - 2.2) < 0.36 ? 0.64 : 0.8 + n * 0.46;
    return z > t - 2 && j < foot(i) - 6 ? '#b0885e' : shade(vn(i / 5, z / 12, 8) > 0.76 ? '#8a7a4a' : '#a5704e', col);
  } });
  cells(s, 0, 34, SA, SB - 34, (k, l) => (l < foot(k) ? null : nz(l > 78 ? '#b8a68c' : '#a89880', k, l)));
  const m = ashlar(c, 3, 3, 5);
  // 36 m curtain with half-round bastions growing out of the rock
  still(s, 44, 'fort', [4, 9, 120, 34, 176], (ctx) => {
    block(s, 6, 12, Z0 - 10, 116, 20, 44, (u, z) => (z > 41 ? shade(c, 1.14) : z > 32 && z < 33.4 ? shade(c, 1.16) : m(u, z)), shade(c, 1.06));
    merlons(s, 6, 12, Z0 + 34, 116, 20, c, 3.4, 2);
    // palaces: Moti Mahal, Phool Mahal, Zenana, stacked with lattice jharokhas
    let i = 10;
    for (let k = 0; k < 7; k++) {
      const a = [18, 13, 17, 14, 18, 13, 14][k];
      const h = [44, 58, 50, 66, 52, 42, 34][k];
      const cc = pick(['#c98a5c', '#c07c50', '#d09668'], k);
      const mm = ashlar(cc, k + 2, 2.4, 3);
      block(s, i, 13, Z0 + 34, a, 16, h - 14, (u, z, len) => {
        const y = z % 12;
        const d = bay(u, len, 4.2);
        if (z > h - 15.4) return '#e8c09a';
        if (y < 0.8) return '#e0b088';
        // pierced screens in projecting window frames
        if (Math.abs(d) < 1.4 && y > 3 && y < 9.6 - Math.abs(d) ** 2 * 0.8) return Math.abs(d) > 1.1 ? '#e8c09a' : (Math.floor(u * 4) + Math.floor(z * 1.6)) % 2 ? '#4a2c1e' : '#a06844';
        return Math.abs(d) < 1.8 && y > 2 && y < 3 ? '#efcaa4' : mm(u, z);
      }, '#d8a478');
      merlons(s, i, 13, Z0 + 20 + h, a, 16, cc, 2.2, 1.5);
      for (let t = 0; t < 2; t++) {
        const jj = i + 3 + t * (a - 9);
        block(s, jj, 29, Z0 + 38 + t * 9, 4, 1.8, 9, (u, z, len) => (z < 2.4 || z > 7.8 ? '#e8c09a' : Math.abs(bay(u, len, 1.3)) > 0.5 ? '#d8a478' : '#4a2c1e'), '#efcaa4');
        roof(s, jj - 0.6, 28.4, Z0 + 46.4 + t * 9, 5.2, 3, 2.6, '#d8a478', { kind: 'hip', rib: 0, curl: -0.8 });
      }
      if (k % 2) for (const u of [2, a - 2]) chhatri(s, i + u, 27, Z0 + 20 + h, 1.7, '#d8a478', '#e8c09a');
      i += a + 0.4;
    }
    for (let k = 0; k < 7; k++) bastion(s, 12 + k * 17.4, 32, Z0 - 20 - (k % 2) * 5, 4.8, 54 + (k % 2) * 5, c, k);
    // cannon on the ramparts
    for (let k = 0; k < 6; k++) {
      const q = s.q(20 + k * 17, 33, Z0 + 36);
      line(ctx, q.x, q.y - 1, q.x - 7, q.y + 2, '#33302e', 1.8);
      ell(ctx, q.x + 0.5, q.y + 0.5, 1.6, 1.8, '#5a4030');
    }
  });
  // the blue houses of Brahmapuri packed below the rock
  const blues = ['#6f9fd0', '#4f86c4', '#8fb8dc', '#5f94cc', '#7aa8d6', '#a8c8e2', '#cfd8dc'];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) {
    const v = h2(k, r, 14);
    const i = 1 + k * 9 + (r % 2) * 1.6;
    const j = 45 + r * 8.6 + (v % 2);
    if (i + 8 > 127 || (v % 13 === 0 && r)) continue;
    still(s, i + j + 4, 'blue' + r + '.' + k, [i - 1, j - 1, 10, 9, 28], (ctx) => {
      const h = 10 + (v % 4) * 3.4;
      cube(s, i, j, 0, 7.6, 6.6, h, blues[v % 7], pick(['#2f3f5a', '#5a3a2a', '#33475f'], v >> 3), v % 3 > 0, { step: 2.8 });
      if (v % 4 === 0) block(s, i + 4.4, j + 0.6, h, 3, 3, 5, () => shade(blues[v % 7], 0.96), shade(blues[v % 7], 1.14));
      if (v % 5 === 0) {
        const a = s.q(i + 1, j + 5, h + 5);
        for (let t = 0; t < 4; t++) px(ctx, a.x + t * 2.4, a.y + t * 1.2, 1.8, 2.6, pick(SARI, v + t));
      }
      if (v % 6 === 1) solid(s, i + 2, j + 2, h, 4, 'round', () => 1.2, () => '#3a3f44', { ledge: '#5a6066' });
    });
  }
  for (let k = 0; k < 5; k++) bird(ctx, s.q(30 + k * 14, 40).x, s.q(30 + k * 14, 40).y - 70 - (k % 2) * 12, f + k, '#4a3a30');
  crowd(s, 6, 80, 116, 3, 14, 203, SARI);
}

export function indiaFort(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'jaisalmer' ? jaisalmer(s) : style === 'lahore' ? lahore(s) : mehrangarh(s)), 2, 1);
}

// ================================================================= Mughal and Deccan monuments

function charminar(s: Sc) {
  const { ctx, f, L } = s;
  const c = '#dccba4';
  cells(s, 0, 0, SA, SB, (k, l) => (Math.hypot(k - 62, l - 30) < 27 ? pave('#cdbf9f', k, l, 4, 4) : Math.abs(k - 62) < 12 || Math.abs(l - 60) < 9 ? nz('#8f8a82', k, l) : pave('#b8ab92', k, l, 4, 4)));
  // Laad Bazaar behind: arcaded shops under old balconies
  for (let k = 0; k < 6; k++) {
    if (k === 2 || k === 3) continue;
    L.add(k * 21, () => {
      const i = 1 + k * 21.4;
      const h = 26 + (h2(k, 9) % 3) * 5;
      shadow(s, i, 2, 19, 13, h);
      block(s, i, 2, 0, 19, 13, h, facade({ mat: (u, z) => (z < 9 ? '#c8b48a' : ashlar(pick(['#e0cfa8', '#d8b48a', '#c8c4a4'], k), k, 3)(u, z)), h, step: 4, rows: [[12, 18], [21, 26]], w: 1.1, kind: 2, glass: '#4f6a5a', frame: '#f4ead0', belts: [10, 20], eave: 2 }), '#cfc0a0');
      merlons(s, i, 2, h, 19, 13, '#e0cfa8', 2, 1.6);
      for (let t = 0; t < 3; t++) block(s, i + 1 + t * 6, 15, 7, 5.4, 3, 0.8, () => shade(pick(SARI, k + t), 0.8), (u) => (Math.floor(u) % 2 ? pick(SARI, k + t) : '#f4ead0'));
    });
  }
  // the four-square monument: grand arches, arcaded storeys with stucco lattice, a small mosque on the roof
  L.add(92, () => {
    const [I, J, W] = [45, 13, 34];
    shadow(s, I, J, W, W, 60);
    const m = ashlar(c, 5, 3, 4);
    const T = 46;
    const wall: Paint = (u, z, len, face) => {
      const d = u - len / 2;
      if (z < T) {
        if (opening(d, z, 9, 0, 22, 2)) {
          // view through the arch to the far one
          const e = d + (face ? 4 : -4);
          return opening(e, z - 3, 7.6, -3, 17, 2) ? (z < 5 ? '#b8a684' : '#8f866f') : opening(e, z - 2, 8.6, -3, 19, 2) ? '#8a7850' : '#a8946a';
        }
        if (opening(d, z, 10.4, 0, 24, 2)) return '#f4e8c8';
        if (opening(d, z, 11.4, 0, 25.6, 2)) return '#b8a478';
        const e = Math.abs(d) - 13.6;
        if (Math.abs(e) < 1.3 && z % 14 > 3 && z % 14 < 10.6) return Math.abs(e) > 1 ? '#f4e8c8' : '#b8a478';
        if (Math.hypot(Math.abs(d) - 9, z - 38) < 2) return Math.hypot(Math.abs(d) - 9, z - 38) < 1.2 ? '#b8a478' : '#f4e8c8';
        return m(u, z);
      }
      // cornice on brackets and two arcaded floors
      if (z < T + 3) return Math.floor(u * 1.4) % 2 ? '#f4e8c8' : '#a8946a';
      const y = z - T - 3;
      if (y < 11) return opening(bay(u, len, 4.6), y, 1.6, 1, 5, 2) ? '#5a4a34' : opening(bay(u, len, 4.6), y, 2, 0, 6, 2) ? '#f4e8c8' : c;
      if (y < 12.4) return '#f4e8c8';
      if (y < 20) return opening(bay(u, len, 2.6), y - 12.4, 0.85, 1, 3.6, 2) ? '#5a4a34' : c;
      return (Math.floor(u * 2) + Math.floor(z * 1.2)) % 2 ? '#f4e8c8' : '#a8946a';
    };
    const mina = (i: number, j: number) => {
      // each storey stands inside the balcony below it
      const lv = [0, 48, 71, 93, 115, 134];
      for (let k = 0; k < 5; k++) {
        const z0 = lv[k];
        if (k) {
          solid(s, i, j, z0 - 3, 3, 'oct', (t) => 2.8 + t * 1.3, (u) => (Math.floor((u + 1) * 5) % 2 ? '#f4e8c8' : '#a8946a'), { rot: 0, ledge: '#c8b68c' });
          solid(s, i, j, z0, 2.4, 'oct', () => 4.1, (u, zz) => (zz > 1.7 || Math.floor((u + 1) * 9) % 2 ? '#f4e8c8' : '#b8a478'), { rot: 0, ledge: '#c8b68c' });
        }
        solid(s, i, j, z0 + (k ? 1 : 0), lv[k + 1] - z0 - (k ? 1 : 0), 'oct', () => 3.2 - z0 / 134, (u, z) => {
          if (Math.abs(u) > 0.88) return shade(c, 1.14);
          if (k) return opening(u * 2.4, z, 1.1, 4, 10, 2) ? '#5a4a34' : opening(u * 2.4, z, 1.5, 3, 11, 2) ? '#f4e8c8' : '#e2d2aa';
          return z % 7 < 0.8 ? shade(c, 0.8) : m(u * 3 + 9, z);
        }, { rot: 0 });
      }
      solid(s, i, j, 134, 4, 'round', (t) => 2 + Math.sin(t * 3.14) * 1.4, (az) => ((az * 14) % 1 < 0.4 ? '#c8b486' : '#f4e8c8')); // petals under the dome
      cupola(s, i, j, 137, 3.1, 14, '#eadbb6', { bulge: 0.2, ribs: 14, tip: '#e0b83a' });
    };
    mina(I, J);
    block(s, I, J, 0, W, W, T + 23, wall, '#e8dab6');
    block(s, I + 8, J + 4, T + 23, 18, 8, 9, (u, z, len) => (opening(bay(u, len, 3.6), z, 1.3, 0, 5, 2) ? '#5a4a34' : '#efe2c0'), '#f4e8c8');
    mina(I + W, J);
    mina(I, J + W);
    mina(I + W, J + W);
  });
  // bangle stalls glittering by the kerb, green and yellow autos
  for (let k = 0; k < 9; k++) {
    const i = 3 + k * 14;
    if (Math.abs(i - 58) < 7) continue;
    L.add(i + 74, () => {
      block(s, i, 72, 0, 9, 5, 4.6, planks('#8a5a3a'), (u, v) => pick(['#e8c23a', '#d8453a', '#3fa07a', '#e87ab0', '#5a8ad0', '#f4efe2'], h2(Math.floor(u * 2), Math.floor(v * 2), k)));
      for (const u of [0, 8.6]) block(s, i + u, 72, 4, 0.4, 0.4, 11, () => '#6a4a34');
      const cc = pick(SARI, k);
      roof(s, i - 1, 70.6, 14, 11, 8, 3.4, cc, { kind: 'gable', rib: 0, gable: shade(cc, 0.8) });
      person(ctx, s.q(i + 4, 71.5).x, s.q(i + 4, 71.5).y - 3, pick(['#f4efe2', '#3a4a5a', '#26262a'], k), '#8d5a3b', k % 2 ? '#f4f2ec' : undefined);
    });
  }
  for (let k = 0; k < 7; k++) {
    const q = s.q(8 + k * 18 + f, 57 + (k % 2) * 6);
    L.add(q.y - s.gy, () => tuktuk(ctx, q.x, q.y, k % 3 ? '#e0b42e' : '#3f8a4a'));
  }
  for (let k = 0; k < 26; k++) {
    const q = s.q(30 + (h2(k, 211) % 64), 49 + (h2(k, 212) % 7));
    L.add(q.y - s.gy, () => beast(ctx, q.x, q.y, 'pigeon', k % 2 ? 1 : -1));
  }
  for (let k = 0; k < 6; k++) bird(ctx, s.q(62, 30).x - 50 + k * 20, s.q(62, 30).y - 100 - (k % 3) * 12, f + k, '#6a7078');
  crowd(s, 4, 50, 118, 20, 34, 213, ['#26262a', '#f4efe2', '#d8453a', '#3f8a7a', '#e8a02e', '#5a4a7a']);
}

function mazar(s: Sc) {
  const { ctx, f, L } = s;
  const tq = ['#2f8fae', '#3aa0b8', '#2a6fa8', '#e8e4d0', '#d8b04a', '#1f5a94', '#4fb4b8'];
  cells(s, 0, 0, SA, SB, (k, l) => {
    const star = (Math.floor((k + l) / 7) + Math.floor((k - l + 200) / 7)) % 2;
    return pave(star ? '#e8e4da' : '#dad4c8', k, l, 7, 7);
  });
  // tile faces: inscription frieze, girih fields, arched niches in blue, turquoise, ochre
  const tile = (h: number, step: number): Paint => (u, z, len, face) => {
    if (z < 2.4) return '#c9c2b2';
    if (z > h - 1) return '#4fb4b8';
    if (z > h - 5) return h2(Math.floor(u * 2.4), Math.floor(z * 1.4), 3) % 3 ? '#1f5a94' : '#e8e4d0';
    const d = bay(u, len, step);
    const half = len / Math.max(1, Math.round(len / step)) / 2;
    if (Math.abs(d) > half - 0.5) return Math.floor(z * 0.8) % 2 ? '#d8b04a' : '#2a6fa8';
    const y = (z - 2.4) % ((h - 7.4) / 2);
    const hh = (h - 7.4) / 2;
    if (opening(d, y, half * 0.52, 0.8, hh * 0.56, 2)) return y < hh * 0.5 && Math.abs(d) < half * 0.36 && z < h * 0.45 && Math.floor(u / step) % 2 === 0 ? '#23405a' : (Math.floor(d * 3 + 30) + Math.floor(y * 1.6)) % 3 ? '#3aa0b8' : '#e8e4d0';
    if (opening(d, y, half * 0.66, 0.4, hh * 0.62, 2)) return '#e8e4d0';
    const v = (Math.floor(u * 2 + z) + 200) % 5 === 0 || (Math.floor(u * 2 - z) + 400) % 5 === 0;
    return v ? '#7fd0d0' : tq[(h2(Math.floor(u * 1.2), Math.floor(z * 0.6), face + 2) % 3)];
  };
  const pish = (i: number, j: number, a: number, h: number, face: 0 | 1) => {
    const p: Paint = (u, z, len, fc) => {
      if (fc !== face) return tile(h, 3)(u, z, len, fc);
      const d = u - len / 2;
      if (opening(d, z, len * 0.29, 0, h * 0.5, 2)) {
        if (opening(d, z, 2, 0, h * 0.24, 2)) return '#2f2a28';
        const y = z - h * 0.42;
        return y > 0 && (Math.floor(d * 1.4 + 30) + Math.floor(z / 2)) % 2 ? '#e8e4d0' : y > 0 ? '#2a6fa8' : (Math.floor(d * 2 + 40) + Math.floor(z)) % 3 ? '#3aa0b8' : '#7fd0d0';
      }
      if (opening(d, z, len * 0.34, 0, h * 0.54, 2)) return '#d8b04a';
      if (Math.abs(d) > len / 2 - 1.8 || z > h - 5) return h2(Math.floor(u * 2.4), Math.floor(z * 1.2), 6) % 3 ? '#1f5a94' : '#e8e4d0';
      return h2(Math.floor(u * 1.6), Math.floor(z * 0.8), 8) % 4 ? '#3aa0b8' : pick(['#d8b04a', '#e8e4d0', '#4f9a6a'], Math.floor(z));
    };
    if (face) block(s, i, j, 0, 5, a, h, p, '#4fb4b8');
    else block(s, i, j, 0, a, 5, h, p, '#4fb4b8');
    for (const t of [0, a]) {
      const [x, y] = face ? [i + 4, j + t] : [i + t, j + 4];
      solid(s, x, y, 0, h + 8, 'round', () => 1.2, (az, z) => ((az * 6 + z / 6) % 1 < 0.4 ? '#e8e4d0' : '#2a6fa8'));
      cupola(s, x, y, h + 8, 1.5, 4, '#4fb4b8', { tip: '#e0b83a' });
    }
  };
  const drumDome = (i: number, j: number, z: number, r: number, h: number) => {
    solid(s, i, j, z, r * 1.6, 'round', () => r * 0.9, (az, zz) => (zz > r * 1.6 - 1.4 ? '#d8b04a' : (az * 14) % 1 < 0.42 && zz > 1.4 && zz < r * 1.2 ? '#23405a' : h2(Math.floor(az * 60), Math.floor(zz), 4) % 3 ? '#2a6fa8' : '#e8e4d0'));
    cupola(s, i, j, z + r * 1.6, r, h, '#3aa8b8', { bulge: 0.16, pat: (az, zz) => {
      const q = (az * 22) % 1;
      return zz < 1.6 ? '#e8e4d0' : q < 0.18 ? '#23809a' : q > 0.8 ? '#8fdcdc' : Math.abs(zz - h * 0.3) < 0.8 ? '#e8e4d0' : null;
    }, tip: '#e0b83a' });
  };
  L.add(84, () => {
    shadow(s, 20, 8, 86, 40, 34);
    block(s, 18, 6, 0, 90, 44, 2.4, () => '#c9c2b2', '#efeae0');
    block(s, 24, 10, 0, 76, 34, 30, tile(30, 6), '#cfd6d0');
    // low domes over the arcades
    for (let k = 0; k < 5; k++) if (k !== 2) cupola(s, 32 + k * 15, 16, 30, 4, 6, '#4fb4b8', { ribs: 12 });
    drumDome(48, 28, 30, 9.4, 24);
    drumDome(78, 28, 30, 9.4, 24);
    pish(52, 42, 22, 48, 0);
    pish(97, 18, 18, 44, 1);
    for (const [i, j] of [[24, 44], [100, 44], [100, 10], [24, 10]] as XY[]) {
      if (i === 24 && j === 10) continue;
      solid(s, i, j, 0, 66, 'round', (t) => 2.6 - t * 0.7 + (t > 0.8 && t < 0.84 ? 1.1 : 0), (az, z) => (z % 16 < 1.6 ? '#d8b04a' : (az * 7 + z / 9) % 1 < 0.3 ? '#e8e4d0' : (az * 7 - z / 9 + 20) % 1 < 0.3 ? '#1f5a94' : '#3aa0b8'));
      cupola(s, i, j, 66, 2.6, 8, '#3aa8b8', { bulge: 0.2, ribs: 10, tip: '#e0b83a' });
    }
  });
  // the famous white doves
  for (let k = 0; k < 60; k++) {
    const q = s.q(14 + (h2(k, 221) % 96), 58 + (h2(k, 222) % 14));
    L.add(q.y - s.gy, () => beast(ctx, q.x, q.y, 'dove', k % 2 ? 1 : -1));
  }
  for (let k = 0; k < 16; k++) bird(ctx, s.q(20 + ((k * 23) % 90), 56).x, s.q(20 + ((k * 23) % 90), 56).y - 16 - (h2(k, 5) % 46), f + k, '#ffffff');
  for (let k = 0; k < 10; k++) {
    const q = k < 6 ? s.q(8 + k * 22, 80) : s.q(114 + (k % 2) * 7, 10 + (k - 6) * 16);
    L.add(q.y - s.gy, () => (k % 2 ? pine(ctx, q.x, q.y, 22, '#3a6a48') : tree(ctx, q.x, q.y, 7, '#5a8f3e')));
  }
  crowd(s, 10, 56, 106, 20, 26, 223, ['#4a7ab8', '#f4efe2', '#8a7a5f', '#3f6a5a', '#5a8ac8', '#33363c']);
}

function humayun(s: Sc) {
  const { ctx, f, L } = s;
  const r = '#b85a3f';
  const w = '#f4f0e6';
  const rill = (k: number, l: number) => Math.abs(k - 60) < 1.6 || Math.abs(l - 34) < 1.6;
  cells(s, 0, 0, SA, SB, (k, l) => (rill(k, l) ? wat('#6fb0c0', k, l, f) : Math.abs(k - 60) < 4.6 || Math.abs(l - 34) < 4.6 || k % 32 === 0 || l === 74 || l === 2 ? pave('#cf9a7c', k, l, 3, 3) : turf('#6da244', k, l)));
  const m = ashlar(r, 4, 2.6, 4);
  // arcaded platform of red sandstone
  L.add(94, () => {
    shadow(s, 28, 6, 64, 60, 30);
    block(s, 28, 4, 0, 64, 60, 3, () => '#a8503a', '#d08a6c');
    block(s, 30, 6, 3, 60, 56, 17, (u, z, len) => {
      const d = bay(u, len, 5);
      if (z > 15.6) return w;
      if (z > 14.4) return '#8f4230';
      return opening(d, z, 1.7, 0, 9, 2) ? (Math.abs(d) < 0.7 && z < 7 ? '#33201a' : '#6a3226') : opening(d, z, 2.1, 0, 10.6, 2) ? w : m(u, z);
    }, (u, v) => ((Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? '#d69a7c' : '#c98668'));
    block(s, 30, 61.4, 20, 60, 0.6, 2.4, (u, z) => (z > 1.8 || (Math.floor(u * 2) + Math.floor(z * 2)) % 2 ? '#d89a80' : null), null);
    block(s, 89.4, 6, 20, 0.6, 56, 2.4, (u, z) => (z > 1.8 || (Math.floor(u * 2) + Math.floor(z * 2)) % 2 ? '#d89a80' : null), null);
    // the tomb: chamfered corner blocks and a tall recessed iwan on each side
    const Z = 20;
    const iwan = (h: number): Paint => (u, z, len) => {
      const d = u - len / 2;
      if (z > h - 1.2) return w;
      if (opening(d, z, 4.4, 0, 18, 2)) return opening(d, z, 2.2, 0, 9, 2) ? '#33201a' : z > 15 ? '#d8a088' : z % 9 < 0.8 ? w : '#94452f';
      if (opening(d, z, 5.2, 0, 19.6, 2)) return w;
      if (Math.abs(d) > len / 2 - 1.2) return w;
      return Math.hypot(Math.abs(d) - 5.2, z - 26) < 1.3 ? w : z > h - 5 && Math.abs(bay(u, len, 2.4)) < 0.8 ? w : m(u, z);
    };
    const side: Paint = (u, z, len) => {
      const d = bay(u, len, 7);
      if (z > 28.6) return w;
      const y = z % 14.4;
      if (y < 0.8) return w;
      return opening(d, y, 2, 1.4, 7, 2) ? (Math.abs(d) < 1 && y < 7 ? '#33201a' : '#8a3f2c') : opening(d, y, 2.5, 1, 8.4, 2) ? w : Math.abs(d) > 3 ? shade(r, 1.14) : m(u, z);
    };
    block(s, 40, 14, Z, 40, 40, 30, side, '#d08a6c');
    // marble double dome on a drum, chhatris about it
    for (const [i, j] of [[46, 20], [74, 20]] as XY[]) chhatri(s, i, j, Z + 30, 3.6, '#c8664a', w);
    solid(s, 60, 34, Z + 30, 14, 'round', () => 10.6, (az, z) => {
      const q = Math.abs(((az * 16) % 1) - 0.5);
      return z > 12.4 ? w : q < 0.26 && z < 9.4 - q * 8 && z > 1.4 ? (q < 0.12 ? '#4a2a20' : '#8a3f2c') : q < 0.34 ? w : m(az * 60, z);
    }, { ledge: w });
    cupola(s, 60, 34, Z + 44, 11.4, 34, '#f1eee5', { bulge: 0.16, tip: '#e0b83a', pat: (az, z) => ((az * 28) % 1 < 0.05 || z % 5 < 0.4 ? '#dcd8cc' : null) });
    block(s, 51, 51, Z, 18, 5, 36, iwan(36), '#d08a6c');
    block(s, 77, 25, Z, 5, 18, 36, iwan(36), '#d08a6c');
    for (const [i, j] of [[46, 48], [74, 48]] as XY[]) chhatri(s, i, j, Z + 30, 3.6, '#c8664a', w);
    for (const [i, j] of [[51.6, 54.6], [68.4, 54.6], [81, 26], [81, 42.4]] as XY[]) {
      solid(s, i, j, Z, 42, 'oct', () => 0.7, (_u, z) => (z % 8 < 1 ? w : '#c8664a'));
      cupola(s, i, j, Z + 42, 1, 3, w, { tip: '#e0b83a' });
    }
    for (let k = 0; k < 10; k++) block(s, 55, 62 + k * 0.7, 0, 10, 0.8, 19 - k * 1.8, () => '#a8503a', k % 2 ? '#c98668' : '#d9a084');
  });
  // the charbagh
  for (let k = 0; k < 30; k++) {
    const i = 4 + (h2(k, 231) % 120);
    const j = 4 + (h2(k, 232) % 78);
    if ((i > 22 && i < 98 && j < 72) || rill(i, j) || Math.abs(i - 60) < 6) continue;
    const q = s.q(i, j);
    L.add(i + j, () => (k % 4 === 0 ? palm(ctx, q.x, q.y, 24, 3) : k % 4 === 1 ? pine(ctx, q.x, q.y, 22, '#3a6a48') : tree(ctx, q.x, q.y, 7 + (k % 3), pick(['#4f8a3a', '#5f9a40'], k))));
  }
  for (let k = 0; k < 5; k++) bird(ctx, s.q(90 + k * 6, 40).x, s.q(90 + k * 6, 40).y - 40 - (k % 2) * 9, f + k, '#5fae3a'); // parakeets
  crowd(s, 40, 72, 44, 9, 18, 233, SARI);
}

export function mughal(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'charminar' ? charminar(s) : style === 'mazar' ? mazar(s) : humayun(s)), 2, 1);
}

// ================================================================= Howrah Bridge

export function cantilever(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const wet = (k: number) => k > 17 && k < 111;
    cells(s, 0, 0, SA, SB, (k, l) => (wet(k) ? wat(k < 20 || k > 108 ? '#93977c' : '#7a8a7c', k, l, f) : Math.abs(l - 34) < 8 ? nz('#77736d', k, l) : pave('#a99f8e', k, l, 4, 4)));
    // ghats stepping down on both banks
    for (let k = 0; k < 5; k++) {
      block(s, 13 + k, 44, 0, 1, 40, 5 - k, () => '#a08e74', k % 2 ? '#c8b698' : '#b8a586');
    }
    L.add(4, () => {
      for (let k = 0; k < 4; k++) if (k !== 1) cube(s, 1, 2 + k * 6, 0, 13, 5.4, 22 + (h2(k, 2) % 3) * 6, pick(['#c8a884', '#b87a5a', '#d8c8a4'], k), '#4a4038');
      // Howrah station's towers across the river
      for (let k = 0; k < 3; k++) block(s, 112, 1 + k * 8, 0, 14, 7.6, 20 + (k === 1 ? 14 : 0), facade({ mat: brick('#a8503c', k), h: 20 + (k === 1 ? 14 : 0), step: 3.4, rows: [[4, 8], [11, 16]], w: 0.8, kind: 1, glass: '#3a2f2c', frame: '#e8d8b8', belts: [9.6, 18] }), '#b87a62');
    });
    // the riveted truss: two 82 m towers, anchor arms, cantilever arms and suspended span
    const J0 = 27;
    const J1 = 41;
    const deck = 24;
    const T0 = 36;
    const T1 = 92;
    const top = (i: number) => {
      const d = i < T0 ? (T0 - i) / 36 : i > T1 ? (i - T1) / 36 : Math.min(i - T0, T1 - i) / 28;
      const out = i < T0 || i > T1;
      return out ? deck + 86 * (1 - d) ** 1.15 + 4 : deck + 28 + 62 * (1 - Math.min(1, d)) ** 1.7;
    };
    const steel = '#a4adb2';
    const beam = (i0: number, z0: number, i1: number, z1: number, j: number, w: number, c: string) => {
      const a = s.q(i0, j, z0);
      const b = s.q(i1, j, z1);
      line(ctx, a.x, a.y, b.x, b.y, c, w);
      if (w > 1.2) line(ctx, a.x + 0.4, a.y - 0.4, b.x + 0.4, b.y - 0.4, shade(c, 1.2), w * 0.35);
    };
    const truss = (j: number, k0: number) => {
      const c = shade(steel, k0);
      const n = 32;
      for (let k = 0; k < n; k++) {
        const a = (k * 128) / n;
        const b = ((k + 1) * 128) / n;
        const za = top(a);
        const zb = top(b);
        beam(a, za, b, zb, j, 2.2, c);
        beam(a, deck - 1, b, deck - 1, j, 1.6, shade(c, 0.86));
        beam(a, deck, a, za, j, Math.abs(a - T0) < 0.1 || Math.abs(a - T1) < 0.1 ? 3.4 : 1.1, c);
        // K bracing
        const mid = (deck + za) / 2;
        const mb = (deck + zb) / 2;
        const inward = (a < T0) || (a >= 64 && a < T1);
        if (inward) {
          beam(a, mid, b, zb, j, 0.9, shade(c, 0.92));
          beam(a, mid, b, deck, j, 0.9, shade(c, 0.92));
        } else {
          beam(b, mb, a, za, j, 0.9, shade(c, 0.92));
          beam(b, mb, a, deck, j, 0.9, shade(c, 0.92));
        }
        if (za - deck > 50) beam(a, mid, b, mb, j, 0.7, shade(c, 0.86));
      }
      for (const t of [T0, T1]) solid(s, t, j, top(t), 7, 'sq', (q) => 0.5 * (1 - q) + 0.15, () => c);
    };
    // granite caissons
    L.add(40, () => {
      for (const t of [T0, T1]) {
        block(s, t - 5, J0 - 3, 0, 10, J1 - J0 + 6, 8, (u, z) => ashlar('#a89c88', 3, 2.4)(u, z), '#c4b8a2');
        for (const j of [J0, J1]) block(s, t - 1.4, j - 1.4, 8, 2.8, 2.8, deck - 8, (u, z) => ((Math.floor(z + u) % 4) ? steel : shade(steel, 0.7)), steel);
      }
      truss(J0, 0.8);
      // hangers, then the roadway between the trusses
      block(s, 0, J0, deck - 4, 128, J1 - J0, 4, (u, z) => (z > 3 ? '#c4cacc' : Math.floor(u / 2) % 2 ? shade(steel, 0.74) : shade(steel, 0.6)), (_u, v) => (v < 2 || v > 12 ? '#a8a298' : Math.abs(v - 7) < 0.3 ? '#d8d2c0' : '#5f5d5c'));
      for (let k = 0; k < 13; k++) {
        const lane = k % 2;
        const i = lane ? (k * 10 + f * 2) % 124 : 122 - ((k * 10 + f * 2) % 122);
        const j = lane ? J0 + 4 : J0 + 9;
        const q = s.q(i, j, deck);
        const kind = h2(k, 6) % 4;
        const B: Paint = (u, z) => (z > 2.4 && z < 4.4 && u % 1.8 > 0.4 ? '#3f4a54' : kind === 0 ? '#3a78b0' : kind === 1 ? '#c8453a' : '#e8b42a');
        if (kind < 2) block({ ctx, gx: q.x, gy: q.y }, -4.4, -1.4, 0.8, 8.8, 2.8, 6, B, kind ? '#e8dcc0' : '#d8dcd8');
        else {
          block({ ctx, gx: q.x, gy: q.y }, -2.6, -1.1, 0.6, 5.2, 2.2, 2.2, () => '#e8b42a', '#f4cc4a');
          block({ ctx, gx: q.x, gy: q.y }, -1.4, -1, 2.8, 2.8, 2, 1.8, () => '#3f4a54', '#f4cc4a');
        }
      }
      for (let k = 0; k < 44; k++) {
        const q = s.q(2 + (h2(k, 241) % 124), k % 2 ? J0 + 1.4 : J1 - 1.2, deck);
        person(ctx, q.x, q.y, pick(['#f4efe2', '#d8453a', '#3a5f9a', '#e8a02e', '#7a8a7a'], k), '#8d5a3b');
      }
      // portal and sway bracing overhead
      for (let k = 2; k < 31; k += 2) {
        const i = k * 4;
        const z = top(i);
        const a = s.q(i, J0, z);
        const b = s.q(i, J1, z);
        line(ctx, a.x, a.y, b.x, b.y, shade(steel, 0.9), 1.2);
        const c2 = s.q(i + 4, J1, top(i + 4));
        line(ctx, a.x, a.y, c2.x, c2.y, shade(steel, 0.8), 0.7);
      }
      truss(J1, 1.04);
    });
    // country boats, a ferry, flower market and bathers at the ghat
    for (let k = 0; k < 6; k++) {
      const i = [28, 50, 74, 98, 60, 88][k];
      const j = [54, 64, 56, 70, 78, 10][k];
      const q = s.q(i, j);
      L.add(i + j, () => {
        if (k === 2) {
          skiff(ctx, q.x, q.y, 26, '#e8e4d8', f);
          block({ ctx, gx: q.x, gy: q.y - 4 }, -9, -2.4, 0, 18, 4.8, 7, (u, z) => (z > 2.4 && z < 5.4 && u % 2 > 0.5 ? '#3f5560' : z > 6 ? '#c8453a' : '#f1eee4'), '#3f7f9a');
        } else {
          skiff(ctx, q.x, q.y, 17, '#5a4030', f + k, '#a88a5a');
          person(ctx, q.x + 12, q.y + 3, '#f4efe2', '#7a4a30');
          line(ctx, q.x + 13, q.y - 4, q.x + 18, q.y + 6, '#8a6844', 0.8);
        }
      });
    }
    for (let k = 0; k < 7; k++) {
      const q = s.q(3 + (k % 2) * 5, 50 + k * 4.6);
      L.add(q.y - s.gy, () => {
        for (let m = 0; m < 12; m++) ell(ctx, q.x - 3 + (h2(m, k) % 7), q.y - (h2(m, k, 2) % 4), 1.2, 1, pick(['#f0a02a', '#e8d84a', '#d8453a'], m + k));
        person(ctx, q.x + 5, q.y - 1, pick(SARI, k), '#8d5a3b');
      });
    }
    for (let k = 0; k < 5; k++) bird(ctx, s.q(50 + k * 9, 60).x, s.q(50 + k * 9, 60).y - 18 - (k % 2) * 8, f + k, '#4a4a48');
    crowd(s, 1, 46, 14, 36, 14, 242, SARI);
    crowd(s, 113, 44, 13, 38, 14, 243, SARI);
  }, 2, 1);
}

// ================================================================= Darjeeling toy train

export function toyTrain(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    // Kangchenjunga above the clouds, green ridges below
    const A = skyline(bumps([[-64, 34, 82, 1], [-30, 34, 116, 1], [8, 40, 152, 1], [30, 26, 134, 1], [60, 36, 124, 1], [98, 36, 86, 1]]), 12, 151, 0.3, 1.05);
    const B = skyline(bumps([[-62, 40, 40, 1.4], [-16, 50, 58, 1.4], [40, 50, 52, 1.4], [92, 44, 44, 1.4]]), 22, 152, 0.14, 1.1);
    // hillside rising to the back, cut into tea terraces
    const hill = (i: number, j: number) => 26 * clamp((52 - j) / 40) * clamp((i + 14) / 30) + 1;
    const H = (i: number, j: number) => Math.max(A(i, j), B(i, j), hill(i, j));
    const hi = grid(A);
    const lo = grid(B);
    const rock = rocky({ rock: '#8a96a8', snow: 48 });
    field(s, 'h', { H, g: 0.75, col: (i, j, z, sl, t) => {
      const a = hi(i, j);
      const b = lo(i, j);
      const hl = hill(i, j);
      if (a > b && a > hl) return rock(i, j, z, sl, t);
      if (b > hl) return shade(fbm(i / 6, j / 6, 3) > 0.5 ? '#4f7f48' : '#3f6b42', 0.8 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.42);
      // clipped tea in contour rows with pluckers' paths between
      const r = (j + Math.sin(i / 13) * 3 + i * 0.08) % 3;
      return r < 0.7 ? '#4a6b34' : vn(i * 1.4, j * 1.4, 7) > 0.6 ? '#7ab04a' : r > 2.2 ? '#5a9440' : '#69a344';
    } });
    for (const [i, j, w] of [[4, 30, 60], [24, 6, 90], [70, 6, 90], [108, 8, 60]]) mist(ctx, s.q(i, j).x, s.q(i, j).y - 46, w, f, 0.4);
    // the town on its ridge: tin roofs, tall narrow houses
    for (let k = 0; k < 13; k++) {
      const i = 26 + k * 7.6;
      const j = 13 + (k % 3) * 4;
      const z = H(i + 3, j + 5) - 5;
      still(s, i + j, 'house' + k, [i - 3, j - 3, 14, 14, z + 44], () => {
        const c = pick(['#e8dcc4', '#c87a62', '#8fb0c8', '#e0c070', '#f0ece2', '#9ab88a'], k);
        gableHouse(s, i, j, z, 6.4, 7, 15 + (h2(k, 3) % 3) * 5, c, pick(['#a8483a', '#4f7a5a', '#5f7f9a', '#8f8a84'], k), '#3a3a3a');
      });
    }
    // Batasia loop: two-foot gauge line on its ballast, spiralling round the war memorial garden
    const track = (t: number): [number, number] => {
      if (t < 0.3) return [4 + (t / 0.3) * 62, 72 - Math.sin((t / 0.3) * 1.57) * 4];
      if (t < 0.8) {
        const a = Math.PI / 2 - ((t - 0.3) / 0.5) * Math.PI * 1.72;
        return [66 + Math.cos(a) * 27, 55 + Math.sin(a) * 13];
      }
      const a = Math.PI / 2 - Math.PI * 1.72;
      const [x0, y0] = [66 + Math.cos(a) * 27, 55 + Math.sin(a) * 13];
      const u = (t - 0.8) / 0.2;
      return [x0 + (4 - x0) * u, y0 + (47 - y0) * u - Math.sin(u * 3.14) * 3];
    };
    const zt = (t: number) => 1.5 + H(...track(t));
    patch(s, 'loop', [0, 34, 100, 42, 34], (ctx) => {
    cells(s, 34, 38, 66, 32, (k, l) => {
      const d = Math.hypot((k - 66) / 24.6, (l - 55) / 11);
      return d < 1 ? (d < 0.24 ? pave('#c9c2b2', k, l, 3, 3) : d > 0.62 && d < 0.72 ? pick(['#e07a9a', '#e8c84a', '#d8503f', '#f4f0e4'], h2(k, l)) : turf('#6fae48', k, l)) : null;
    }, 1);
    const N = 900;
    for (const pass of [0, 1, 2]) for (let k = 0; k < N; k++) {
      const t = k / N;
      const [i, j] = track(t);
      const [i2, j2] = track(Math.min(1, t + 0.002));
      const n = Math.hypot(i2 - i, j2 - j) || 1;
      const [nx, ny] = [-(j2 - j) / n, (i2 - i) / n];
      const z = zt(t);
      if (pass === 0) {
        const q = s.q(i, j, z - 0.6);
        ell(ctx, q.x, q.y, 4.2, 2.1, h2(k, 4) % 2 ? '#9a9080' : '#8a8070');
      } else if (pass === 1) {
        if (k % 5) continue;
        const a = s.q(i + nx * 1.5, j + ny * 1.5, z);
        const b = s.q(i - nx * 1.5, j - ny * 1.5, z);
        line(ctx, a.x, a.y, b.x, b.y, '#5a4030', 0.9);
      } else for (const d of [-0.9, 0.9]) {
        const q = s.q(i + nx * d, j + ny * d, z + 0.6);
        px(ctx, q.x, q.y, 0.8, 0.5, '#c4c8cc');
      }
    }
    });
    // Gorkha war memorial
    L.add(121, () => {
      solid(s, 66, 55, 1, 4, 'oct', (t) => 4 - Math.floor(t * 3) * 0.7, () => '#a8a294', { ledge: '#d8d2c4' });
      solid(s, 66, 55, 5, 26, 'sq', (t) => 1.3 - t * 0.6, (u) => (Math.abs(u) < 0.1 ? '#6f7478' : '#8f959a'));
      const q = s.q(70, 57, 1);
      block(s, 69, 56, 1, 2, 2, 4, () => '#a8a294', '#d8d2c4');
      person(ctx, q.x, q.y - 4, '#7a6a44', '#8a6a44');
    });
    // B-class engine and its blue and white coaches
    const t0 = 0.17 + f * 0.045;
    for (let c = 0; c < 5; c++) {
      const len = c === 0 ? 8.4 : 9.4;
      const off = c === 0 ? 0 : 0.045 + (c - 1) * 0.0785 * 0.62;
      const t = t0 - off;
      if (t < 0.01) continue;
      const [i, j] = track(t);
      const q = s.q(i, j, zt(t));
      L.add(i + j + 1, () => {
        const o = { ctx, gx: q.x, gy: q.y };
        const [i2, j2] = track(t + 0.004);
        const up = Math.abs(j2 - j) > Math.abs(i2 - i); // running up the +X side of the loop
        const box = (u: number, v: number, z: number, a: number, b: number, h: number, p: Paint, top: string) => (up ? block(o, v, -u - a, z, b, a, h, (x, y, l, fc) => p(fc ? l - x : x, y, l, fc), top) : block(o, u, v, z, a, b, h, p, top));
        const at = (u: number): [number, number] => (up ? [0, -u] : [u, 0]);
        for (let m = 0; m < 3; m++) ell(ctx, up ? q.x + 6 - m * 5 : q.x - 4 + m * 5, q.y + (up ? 3 - m * 2.5 : m * 2.5) - 1, 1.4, 1.6, '#22252a');
        if (c === 0) {
          box(-4, -1.6, 1.6, len, 3.2, 3, (_u, z) => (z > 2.4 ? '#c8a23a' : '#2f5f9a'), '#24507f');
          // saddle-tank boiler, cab, chimney, dome
          box(-0.6, -1.3, 4.4, 5, 2.6, 4, (u, z) => (Math.abs(u - 1.2) < 0.2 || Math.abs(u - 3.8) < 0.2 ? '#d8b04a' : z > 3 ? '#4f86bc' : '#2f6aa4'), '#5f94c8');
          box(-4, -1.6, 4.4, 3.6, 3.2, 7, (u, z) => (z > 3.2 && z < 5.8 && u > 0.7 && u < 2.8 ? '#26303a' : '#2f6aa4'), '#33383e');
          solid(o, ...at(3.6), 8, 5, 'round', (h) => 0.6 + (h > 0.8 ? 0.35 : 0), () => '#26282c');
          solid(o, ...at(1.4), 8.2, 2.4, 'round', (h) => 0.7 * Math.cos(h * 1.4) + 0.1, () => '#e0b44a');
          const h = s.q(i + at(3.6)[0], j + at(3.6)[1], zt(t) + 14);
          plume(ctx, h.x, h.y, f, 34, 6, '#c8ccd0', '#f0f2f4');
          if (!up) px(ctx, q.x + 8.6, q.y + 1, 1.4, 1.4, '#ffe9a0');
        } else {
          box(-len / 2, -1.7, 1.8, len, 3.4, 8.4, (u, z, l) => {
            if (l < 4) return z > 4 && z < 7 && Math.abs(u - 1.7) < 1 ? '#33424f' : '#3a72ac';
            return z > 7.4 ? '#e8e4d8' : z > 3.6 && z < 6.6 ? (Math.abs(bay(u, l, 1.8)) < 0.6 ? '#33424f' : '#f0ece0') : z > 3 && z < 3.6 ? '#e8e4d8' : '#3a72ac';
          }, '#c8ccca');
          if (c === 2) person(ctx, q.x + 3, q.y - 6, '#c8453a', '#c68e5e');
        }
      });
    }
    // deodars and tea pluckers with head-strap baskets
    for (let k = 0; k < 13; k++) {
      const i = [6, 14, 20, 100, 108, 116, 123, 98, 112, 10, 104, 120, 30][k];
      const j = [30, 36, 28, 40, 48, 36, 50, 62, 66, 60, 30, 72, 38][k];
      const q = s.q(i, j, H(i, j));
      L.add(i + j, () => pine(ctx, q.x, q.y, 28 + (k % 3) * 5, pick(['#2f5a42', '#386a48'], k)));
    }
    for (let k = 0; k < 11; k++) {
      const i = 24 + (h2(k, 331) % 98);
      const j = 74 + (h2(k, 332) % 9);
      const q = s.q(i, j, 1);
      L.add(i + j, () => {
        person(ctx, q.x, q.y, pick(SARI, k), '#a8704a', k % 2 ? '#e8d8a8' : undefined);
        poly(ctx, [[q.x - 5, q.y - 9], [q.x - 1.5, q.y - 9], [q.x - 2, q.y - 3], [q.x - 4, q.y - 3]], '#b08a54');
        ell(ctx, q.x - 3.2, q.y - 9, 1.9, 0.9, '#6fae48');
      });
    }
  }, 8, 2);
}

// ================================================================= Maeklong railway market

export function railMarket(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    patch(s, 'floor', [0, 0, SA, SB, 0], () => {
      cells(s, 0, 0, SA, SB, (k, l) => (l > 38 && l < 52 ? null : l > 63 ? pave('#aaa498', k, l, 4, 4) : nz('#8f887c', k, l)));
      // the single line: ballast, sleepers and two worn rails, produce laid right up to them
      cells(s, 0, 39, SA, 13, (k, l) => (l === 43 || l === 47 ? '#b8b4ae' : l === 44 || l === 48 ? '#5f5a56' : k % 3 === 0 && l > 40 && l < 50 ? nz('#6a4e3a', k, l) : nz(h2(k, l, 2) % 3 ? '#9c9284' : '#857c70', k, l)));
    });
    const train = 128 - ((f + 4) % 8) * 26;
    const near = (i: number) => i > train - 14 && i < train + 76;
    // shophouses at the back, tin roofed
    for (let k = 0; k < 8; k++) still(s, k * 0.5, 'shop' + k, [k * 16 - 16, 1, 34, 20, 48], (ctx) => {
      const i = 0.5 + k * 16;
      const h = 34 + (h2(k, 5) % 3) * 6;
      shadow(s, i, 1, 15.6, 14, h);
      block(s, i, 1, 0, 15.6, 14, h, facade({ mat: ashlar(pick(['#d8ccb0', '#b8c4c0', '#c8a88a', '#d8c088'], k), k, 40, 60), h, step: 4, rows: [[13, 19], [24, 30]], w: 1.3, kind: 0, glass: '#4a5a64', frame: '#efe8d8', belts: [11, 22], eave: 1.4 }), '#a8a298');
      block(s, i, 15, 9.6, 15.6, 5, 0.8, () => '#7f7a74', (u) => (u % 1.2 < 0.4 ? '#8f9a9a' : '#b0baba'));
      const q = s.q(i + 3, 15.2, h - 6);
      px(ctx, q.x, q.y, 5, 5, '#d8d8d2');
      ell(ctx, q.x + 2, q.y + 2.6, 1.6, 1.6, '#8a8a86');
    });
    const goods = [['#e8b42a', '#f0cc4a'], ['#d8453a', '#e87a5a'], ['#6fae3a', '#8fc85a'], ['#e8842a', '#f0a04a'], ['#8a4a8a', '#a86aa8'], ['#e8e0cc', '#f8f4e8'], ['#3f8a3a', '#5fa84a'], ['#d8a08a', '#e8c0b0']];
    for (const side of [0, 1]) for (let k = 0; k < 12; k++) {
      const i = 1 + k * 10.6;
      const j = side ? 53 : 28;
      const back = near(i);
      still(s, side ? i + 62 : i * 0.2 + 30, ['stall', side, k, back].join(), [i - 1, side ? 46 : 26, 13, 19, 24], (ctx) => {
        // sloping trays of fruit, greens and fish
        block(s, i, j, 0, 9.6, 9, 3, planks('#8a6a4a'), '#6a4e36');
        for (let u = 0; u < 4; u++) for (let v = 0; v < 3; v++) {
          const g = goods[h2(u + k * 4, v, side) % 8];
          block(s, i + 0.3 + u * 2.35, j + 0.4 + v * 2.9, 3, 2, 2.5, 1.6 + (side ? 2 - v : v === 0 ? 2 : 2 - v) * 0.7, () => '#b89a6a', (x, y) => (h2(Math.floor(x * 3), Math.floor(y * 3), k) % 3 ? g[0] : h2(Math.floor(x * 3), Math.floor(y * 3), k) % 2 ? g[1] : shade(g[0], 0.76)));
        }
        // baskets on the ballast, a hand's breadth below the coaches
        for (let m = 0; m < 3; m++) {
          const q = s.q(i + 1.6 + m * 3.2, side ? 51.6 : 39.2);
          ell(ctx, q.x, q.y - 0.6, 3, 1.6, '#a8844e');
          ell(ctx, q.x, q.y - 1.4, 2.5, 1.3, goods[h2(k, m, side + 4) % 8][0]);
          ell(ctx, q.x + 0.5, q.y - 1.8, 1.2, 0.6, goods[h2(k, m, side + 4) % 8][1]);
        }
        const p0 = s.q(i + 3 + (k % 3), side ? 63 : 27.4);
        person(ctx, p0.x, p0.y - (side ? 0 : 3), pick(['#3a5a7a', '#c8453a', '#efe8d8', '#3f8a7a', '#d87aa0'], k + side), '#c68e5e', k % 2 ? 'cone' : undefined);
        // awnings on poles: out over the rails, or folded back while the train squeezes through
        const c = pick(['#c8503f', '#3f7ab0', '#4f9a5a', '#e0953a', '#a8aaa4', '#d8b83a'], k * 2 + side);
        const [ja, jb] = side ? (back ? [62, 58.5] : [62, 46.6]) : back ? [27, 31] : [27, 44];
        const [za, zb] = back ? [21, 16] : [21, 17];
        for (const u of [0.4, 9]) {
          const a = s.q(i + u, side ? 62 : 28);
          px(ctx, a.x, a.y - 21, 0.8, 21, '#6f665a');
        }
        for (let u = 0; u < 9.6; u += 0.25) {
          const a = s.q(i + u, ja, za);
          const b = s.q(i + u, jb, zb);
          line(ctx, a.x, a.y, b.x, b.y, shade(c, (Math.floor(u / 1.2) % 2 ? 1.08 : 0.94) * (side ? 0.96 : 1.04)), 0.9);
        }
        const h0 = s.q(i, jb, zb);
        const h1 = s.q(i + 9.6, jb, zb);
        line(ctx, h0.x, h0.y + 0.6, h1.x, h1.y + 0.6, shade(c, 0.66), 1.2);
      });
    }
    // the slow diesel railcar: yellow, red and cream, three coaches, faces at the windows
    L.add(50, () => {
      for (let c = 2; c >= 0; c--) {
        const i = train + c * 25;
        const i0 = Math.max(0, i);
        const a = Math.min(128, i + 24) - i0;
        if (a <= 0.5) continue;
        const sh = i0 - i;
        block(s, i0, 40.6, 2, a, 9.6, 2, () => '#33363a', '#33363a');
        block(s, i0, 40.4, 4, a, 10, 18, (u, z, len, face) => {
          if (face) return Math.abs(u - len / 2) < 1.4 && z < 13 ? '#5f6a74' : z > 8 && z < 13 && Math.abs(u - len / 2) > 2 ? '#3f4f5c' : '#e8b83a';
          const x = u + sh;
          if (z < 1) return '#6a6e72';
          if (z < 5.4) return '#c8402e';
          if (z < 6.4) return '#f4efe0';
          if (Math.abs((x % 11) - 1.6) < 1) return z < 14 ? '#7a828a' : '#e8b83a';
          if (z > 7.4 && z < 12.6 && x % 2.75 > 0.5) return z > 10.8 ? '#c8d8dc' : h2(Math.floor(x / 2.75), c, 3) % 3 && z < 10 && Math.abs((x % 2.75) - 1.6) < 0.6 ? '#c68e5e' : '#33444f';
          return z > 16.6 ? '#f4efe0' : '#e8b83a';
        }, (_u, v) => (v < 1 || v > 9 ? '#c8c4b8' : Math.abs(v - 5) < 1.4 ? '#a8a69e' : '#b8b6ae'));
        if (c === 0 && i >= 0) {
          const q = s.q(i, 48, 8);
          px(ctx, q.x - 0.5, q.y, 1.5, 2, '#fff2b8');
        }
      }
    });
    // shoppers and tourists in front, holding up phones
    for (let k = 0; k < 9; k++) {
      const i = 5 + k * 13.6;
      const q = s.q(i, 73);
      L.add(i + 73, () => {
        if (k % 3 === 0) {
          block(s, i - 3, 71, 0, 7, 4, 4, planks('#9a7a54'), (u, v) => goods[(k + Math.floor(u / 1.8)) % 8][h2(Math.floor(u * 3), Math.floor(v * 3)) % 2]);
          px(ctx, q.x, q.y - 21, 0.8, 18, '#7a6a5a');
          const c = pick(['#d8503f', '#e8b83a', '#3f8ab0'], k / 3);
          for (let x = -11; x <= 11; x += 0.5) {
            const y = 6 * (1 - (x / 11) ** 2);
            px(ctx, q.x + x, q.y - 19 - y, 0.5, y + 1.2, Math.floor((x + 11) / 2.8) % 2 ? c : '#f4efe0');
          }
        } else person(ctx, q.x, q.y, pick(['#d8d0c0', '#5a7a9a', '#d87aa0', '#4f8a6a'], k), pick(['#f0c8a0', '#c68e5e'], k), k % 2 ? '#e8d8a8' : undefined);
      });
    }
    crowd(s, 4, 66, 120, 14, 20, 161, ['#d8d0c0', '#c8453a', '#3a5a7a', '#e0b83a', '#3f8a7a', '#33363c']);
  }, 8, 2);
}
