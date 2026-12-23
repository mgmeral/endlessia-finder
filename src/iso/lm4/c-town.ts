/**
 * Part C, towns and monuments of Africa and the northern winters: coloured streets, mud-brick
 * quarters, a ghost town in the dunes, ice palaces and snow monkeys.
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, SKIN, area, ashlar, bay, beast, bird, block, boulder, brick, bumps, bush, cells, crowd, cube, cupola, cutTop, drift, dunes, facade, fbm, field,
  finial, flurry, hall, iceMat, lanternString, merlons, mud, nz, opening, palm, pave, person, pick, planks, plaster, ramp, rocky, roof, sandy, scene, shade, sculpt,
  shadow, skiff, skyline, snowPine, solid, st, steam, tree, turf, vn, wat, wheel, type FieldOpts, type Limb, type Paint, type Sc, type XY, still, cloudCap,
} from './c-kit';

type Col = FieldOpts['col'];
type Hgt = (i: number, j: number) => number;

/** Table Mountain along the back: a sheer flat-topped wall, Devil's Peak and Lion's Head beside it, cloud on top. */
function tableMountain(s: Sc, h: number, w = 24): Hgt {
  const prof = (x: number) => {
    // level on screen: the edge falls 1 px per step away from the corner
    const flat = (h * 0.72 + Math.abs(x) * 0.95 + 2 * Math.sin(x / 5)) * ramp(66 - Math.abs(x - 2), 0, 9);
    return Math.max(flat, bumps([[-70, 14, h * 0.6, 1.1], [92, 24, h * 0.55, 1.2], [40, 60, h * 0.4, 1]])(x));
  };
  const H = skyline(prof, w, 7, 0.22, 0.95);
  const rk = rocky({ rock: '#8a8577', strata: 2, green: '#5f7a48', greenTop: h * 0.42 });
  field(s, 'tm', { H, cut: true, con: 0.5, col: (i, j, z, sl, top) => (top - z < 2 && sl < 1 ? '#76855a' : rk(i, j, z, sl, top)) });
  // the 'tablecloth' of cloud pouring over the edge
  s.L.add(4, () => cloudCap(s, 'tm', -54, 58, (x) => prof(x) * 0.95 - Math.abs(x) - 4));
  return H;
}

// ================================================================= colour towns

function goree(s: Sc) {
  const { ctx, f, L } = s;
  const shore = (k: number) => 63 + Math.sin(k / 9) * 2 + vn(k / 3, 1, 4) * 2;
  cells(s, 0, 0, SA, SB, (k, l) => {
    const e = l - shore(k);
    return e > 3 ? wat(e > 10 ? '#2b86ad' : '#4fb0bf', k, l, f) : e > 0 ? ((k + l + f) % 4 < 2 ? '#f4fbfa' : '#a6dbdd') : e > -7 ? nz('#e6d3a6', k, l) : fbm(k / 7, l / 7, 5) > 0.55 ? nz('#c2a374', k, l) : nz('#d1b283', k, l);
  });
  const cols = ['#c9674a', '#dd9f55', '#cf7f6b', '#dcb870', '#b9543f', '#e2caa0'];
  /** Two-storey colonial house: lime plaster, louvred shutters, wooden balcony, clay tiles. */
  const house = (i: number, j: number, a: number, b: number, h: number, c: string, k: number) => {
    shadow(s, i, j, a, b, h);
    block(s, i, j, 0, a, b, h, facade({ mat: plaster(c, k), h, step: 4, rows: [[2, 7], [h - 8.5, h - 3.5]], w: 0.65, kind: 1, glass: '#33302c', shutter: pick(['#3f6a52', '#3a5f80', '#7a4a34'], k), frame: '#eadfc6', base: [1.4, shade(c, 0.7)], belts: [h / 2], eave: 2, door: [0.9, 7, '#4a3526', 1] }));
    roof(s, i - 1, j - 1, h - 1, a + 2, b + 2, 6, '#b4623f', { kind: 'hip' });
    // balcony on brackets
    block(s, i + 1, j + b, h / 2, a - 2, 1.8, 3.4, (u, z) => (z < 0.8 ? '#6d4a30' : z > 2.8 || u % 0.8 < 0.25 ? '#8a6040' : null), (u, v) => (v > 1.5 ? null : '#8d6a4a'));
  };
  for (let k = 0; k < 10; k++) {
    const i = 3 + (k % 5) * 25;
    const j = 4 + Math.floor(k / 5) * 24;
    if (k === 6 || k === 7 || k === 9) continue;
    L.add(i + j + 14, () => {
      house(i, j, 17, 12, 20 + (k % 3) * 3, pick(cols, k), k);
      const q = s.q(i + 3, j + 13);
      for (let m = 0; m < 34; m++) px(ctx, q.x - 5 + (h2(m, k) % 11), q.y - (h2(m, k, 2) % 13), 1.5, 1, m % 3 ? pick(['#d8428a', '#e86aa6'], m) : '#4a8a3c');
    });
  }
  // the House of Slaves: twin curving stairs embracing the dark passage to the Door of No Return
  L.add(92, () => {
    const c = '#cd6f55';
    shadow(s, 32, 28, 32, 14, 26);
    block(s, 32, 28, 0, 32, 14, 26, facade({ mat: plaster(c, 3), h: 26, step: 5, rows: [[15, 20]], w: 0.9, kind: 1, glass: '#3a4a3c', frame: '#f0dfc2', belts: [12.5], eave: 2, door: [1.3, 8, '#17110d', 1] }));
    block(s, 32, 42, 12, 32, 3, 1, () => '#e9d8b8', '#efe2c6');
    block(s, 32, 42, 13, 32, 3, 3, (u, z) => (z > 2.4 || u % 0.9 < 0.3 ? '#e9d8b8' : null));
    for (const u of [33, 38, 57, 62]) solid(s, u, 44.4, 0, 12, 'round', () => 0.5, () => '#e3cfac');
    roof(s, 31, 27, 25, 34, 16, 7, '#b4623f', { kind: 'hip' });
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI * 0.5;
      const h = 12 - k * 0.95;
      for (const d of [-1, 1]) {
        const i = 48 + d * (3 + Math.sin(a) * 9);
        const j = 45 + (1 - Math.cos(a)) * 8;
        block(s, i - 1.4, j, 0, 2.8, 2, h, () => '#d9a284', '#ecd9b8');
      }
    }
  });
  // Fort d'Estrees: a low round fort of dark basalt round an open court
  L.add(128, () => {
    const m = ashlar('#a58f70', 4, 2.4, 0.05);
    shadow(s, 96, 28, 24, 24, 12);
    solid(s, 108, 40, 0, 14, 'round', (t) => 12.5 - t * 0.7, (az, z) => (z > 10 && z < 12.5 && Math.abs(((az * 26) % 1) - 0.5) < 0.16 ? '#2c251d' : m(az, z)), { ledge: '#bda888' });
    solid(s, 108, 40, 14, 0.5, 'round', () => 9, () => '#6d5c46', { ledge: '#7d6b52' });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      if (Math.cos(a) + Math.sin(a) > 0) continue;
      const q = s.q(108 + Math.cos(a) * 9, 40 + Math.sin(a) * 9, 14);
      px(ctx, q.x - 1, q.y - 1, 3, 1.5, '#2f2f32');
    }
  });
  for (let k = 0; k < 5; k++) {
    const q = s.q(14 + k * 25, 72 + (k % 2) * 5);
    L.add(q.y - s.gy, () => skiff(ctx, q.x, q.y, 13, pick(['#2f7fc0', '#3a9a5c', '#e0b53a', '#b8432f'], k), f + k));
  }
  for (let k = 0; k < 8; k++) {
    const i = 6 + k * 16;
    const q = s.q(i, 55 + (k % 3));
    L.add(i + 55, () => (k % 2 ? palm(ctx, q.x, q.y, 20, 3) : tree(ctx, q.x, q.y, 8, '#4a7a34')));
  }
  crowd(s, 6, 50, 116, 12, 16, 51);
}

function gamcheon(s: Sc) {
  const { ctx, L } = s;
  const lift = (r: number) => (6 - r) * 11;
  const Z = field(s, 'g', {
    H: (i, j) => {
      const r = Math.min(6, Math.floor((j + 1) / 11.5));
      return Math.max(0, lift(r) + 10 * Math.sin(i / 34 + 0.4) * (r / 9) - 3) * ramp(80 - j, 0, 2);
    },
    col: (i, j, z, sl, top) => (top - z > 1.5 ? ashlar('#a39a8c', 2, 2.5, 2.4)(i + j, z) : top < 2 ? pave('#a9a398', i | 0, j | 0, 5, 5) : nz('#b3aa9c', i | 0, j | 0)),
  });
  // pastel cube houses stacked up the hillside, blue water tanks on the roofs
  const cols = ['#efb4b6', '#a9cfe8', '#f2e39a', '#b7dfb2', '#cfb3e2', '#f3c795', '#97d3cf', '#f2a19c', '#f1ede2', '#7fb3d8'];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 9; c++) {
      const v = h2(r, c, 7);
      const i = 1 + c * 14.2 + (r % 2) * 4;
      const j = 1.5 + r * 11.5;
      const a = 9 + (v % 4);
      if (i + a > 127 || j > 70) continue;
      const z = Math.max(0, Z(i + 5, j + 5));
      const h = 8 + (v % 3) * 4;
      const wall = pick(cols, r * 3 + c * 7 + (v % 2));
      L.add(i + j + 8, () => {
        cube(s, i, j, z - 3, a, 8, h + 3, wall, '#4b6478', true, { frame: '#f4f2ec', step: 3.4 });
        if (v % 4 === 0) roof(s, i - 0.4, j - 0.4, z + h, a + 0.8, 8.8, 3, pick(['#4f86ad', '#b5674a', '#5a9a8a'], v >> 3), { kind: 'gable' });
        else {
          const q = s.q(i + 2.5 + (v % 4), j + 3, z + h);
          if (v % 3) solid(s, i + 3, j + 3, z + h, 3.4, 'round', (t) => 1.1 - t * 0.15, () => pick(['#3a7fc4', '#e2b93c'], v >> 4));
          else {
            line(ctx, q.x - 5, q.y - 4, q.x + 5, q.y - 1, '#d8d8d4', 0.5);
            for (let m = 0; m < 4; m++) px(ctx, q.x - 4 + m * 2, q.y - 3.4 + m * 0.6, 1.5, 2, pick(['#e8e4da', '#c8503f', '#6a9ac0'], m + v));
          }
        }
      });
      if ((c + r) % 4 === 1) L.add(i + j + 9, () => {
        for (let k = 0; k < 7; k++) block(s, i + a + 0.5, j + 6 + k * 0.9, z - 11, 2.2, 1, 11 - k * 1.5, () => '#b5ada0', pick(['#e9e3d8', '#dcd5c8'], k));
      });
    }
  // the Little Prince and the Fox sitting on the wall above the harbour
  L.add(196, () => {
    block(s, 88, 77, 0, 22, 3, 6, (u, z) => ashlar('#b9b1a4', 2)(u, z), '#d3ccc0');
    const q = s.q(98, 80, 6);
    sculpt(ctx, q.x, q.y, [[-1, 1, 1, -4, 1.1, 0.9, 1, '#5fa08a'], [1, 1, 3, -4, 1.1, 0.9, 1, '#5fa08a'], [0, 1, 0, 6, 2, 1.6, 0, '#5fa08a'], [-1.6, 6, 1.6, 6, 0.8, 0.8, 1, '#e8c23a'], [0, 9, 0, 9.4, 2, 2, 0, '#e9c39a'], [-1, 11, 1.4, 11.4, 1.3, 1, 0.8, '#e6bf3a'], [-1.6, 6, -3.4, 1, 1, 0.5, -1, '#e8c23a']], '#5fa08a');
    const p = s.q(103, 80, 6);
    sculpt(ctx, p.x, p.y, [[0, 1.6, 0.6, 4, 1.8, 1.2, 0], [1, 6, 1.4, 6, 1.4, 1.2, 1], [2.2, 5.6, 3, 5.4, 0.7, 0.4, 1.4, '#f3e6d4'], [0, 7.4, 0, 8.6, 0.6, 0.2, 0], [1.8, 7.4, 2, 8.6, 0.6, 0.2, 0], [-1.6, 1, -4, 2.4, 1, 0.8, 0]], '#d8762e');
  });
  crowd(s, 4, 80, 112, 4, 12, 52);
}

function malacca(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (k > 116 ? wat('#6b7f68', k, l, f) : k > 113 ? nz('#b3a794', k, l) : l > 26 && l < 50 ? pave('#a8806c', k, l, 3, 2) : pave((k + l) % 9 ? '#bd8a72' : '#a87460', k, l, 2, 2)));
  const red = '#a8392e';
  const white = '#efe8da';
  // the Stadthuys: the long Dutch town hall of 1650
  L.add(36, () => {
    shadow(s, 3, 6, 54, 15, 26);
    block(s, 3, 6, 0, 54, 15, 25, facade({ mat: plaster(red, 1), h: 25, step: 4.5, rows: [[3, 9], [15, 21]], w: 0.85, glass: '#4a3a34', frame: white, shutter: '#7f2a22', base: [1.5, '#7a2a22'], belts: [12.5], eave: 2, door: [1.3, 9, '#5a3322', 1], doorFace: 2 }));
    roof(s, 2, 5, 24, 56, 17, 10, '#8a4a38', { kind: 'gable', gable: red });
    for (let k = 0; k < 6; k++) block(s, 32 + k * 0.9 - 5, 21 + k * 0.7, 0, 8, 0.8, 4 - k * 0.7, () => '#b9a48e', '#d6c6b0');
  });
  // Christ Church: a shaped gable front with a porch, white cross and open belfry
  L.add(74, () => {
    shadow(s, 68, 4, 20, 20, 26);
    block(s, 68, 4, 0, 18, 20, 22, facade({ mat: brick(red, 2), h: 22, step: 6, rows: [[6, 14]], w: 1, kind: 1, glass: '#4a3a34', frame: white, eave: 2 }));
    roof(s, 67, 3, 21, 20, 21, 12, '#8a4a38', { kind: 'gable', along: 'j', gable: red });
    const front: Paint = (u, z, len) => {
      const d = u - len / 2;
      if (Math.abs(d) < 0.35 && z > 19 && z < 27) return white;
      if (Math.abs(z - 24.5) < 0.6 && Math.abs(d) < 1.6) return white;
      if (opening(d, z, 1.6, 0, 9, 1)) return '#4a2f22';
      if (opening(d, z, 2.1, 0, 9.5, 1)) return white;
      if (Math.abs(z - 16) < 0.5 || Math.abs(z - 28.5) < 0.4) return shade(red, 1.25);
      if (opening(Math.abs(d) - 6, z, 0.9, 5, 11, 1)) return '#4a3a34';
      return brick(red, 2)(u, z);
    };
    block(s, 67.4, 24, 0, 19.2, 1.4, 42, cutTop(front, (u, len) => {
      const d = Math.abs(u - len / 2) / (len / 2);
      return d < 0.3 ? 33 : d < 0.62 ? 29 - (d - 0.3) * 10 : 20 - (d - 0.62) * 4;
    }, shade(red, 1.3)), null);
    block(s, 74.5, 24, 33, 5, 1.6, 9, cutTop((u, z, len) => (opening(u - len / 2, z, 1, 1, 4, 1) ? '#e9d9a8' : red), (u, len) => 9 - Math.abs(u - len / 2) * 1.2, white), null);
    finial(s, 77, 25, 42, 6, white);
  });
  // clock tower with a tiled pyramid roof
  L.add(98, () => {
    shadow(s, 48, 38, 7, 7, 36);
    block(s, 48, 38, 0, 7, 7, 38, facade({ mat: brick(red, 5), h: 38, step: 7, rows: [[14, 20]], w: 0.9, kind: 1, glass: '#3a2a26', frame: white, belts: [11, 23], base: [2, '#7a2a22'], door: [1, 7, '#4a2f22', 1], cornice: [1.4, shade(red, 1.2)] }));
    for (const [i, j] of [[51.5, 45], [55, 41.5]] as XY[]) {
      const q = s.q(i, j, 30);
      ell(ctx, q.x, q.y, 2.6, 3, white);
      px(ctx, q.x, q.y - 2, 0.5, 2.2, '#26262a');
      px(ctx, q.x, q.y, 1.5, 0.5, '#26262a');
    }
    roof(s, 47, 37, 37, 9, 9, 9, '#8a4a38', { kind: 'hip' });
    finial(s, 51.5, 41.5, 47, 4, white);
  });
  // Queen Victoria's fountain
  L.add(124, () => {
    solid(s, 72, 52, 0, 3, 'oct', () => 5, () => '#d9d2c2', { ledge: '#e8e2d4' });
    solid(s, 72, 52, 3, 0.5, 'round', () => 4.2, () => '#7fb0bc', { ledge: '#8cc0ca' });
    solid(s, 72, 52, 3, 20, 'round', (t) => (t < 0.16 ? 1.6 : t < 0.5 ? 0.8 : t < 0.58 ? 2.4 : t < 0.86 ? 0.6 : 1.1 * (1 - (t - 0.86) * 6)), (az) => ((az * 16) % 1 < 0.3 ? '#cfc7b6' : '#e6e0d2'));
    const q = s.q(72, 52, 14);
    for (let k = 0; k < 16; k++) px(ctx, q.x - 6 + (k % 8) * 1.7, q.y + ((k * 3 + f * 2) % 10), 0.5, 1.5, '#d6eef4');
  });
  // trishaws smothered in flowers
  for (let k = 0; k < 6; k++) {
    const i = 14 + k * 17;
    const j = 62 + (k % 2) * 9;
    const q = s.q(i, j);
    L.add(i + j, () => {
      const c = pick(['#e85a9c', '#8e5ab8', '#e8b93a', '#3fae6a', '#d8483a', '#4a8ad0'], k);
      ell(ctx, q.x, q.y + 1, 9, 3, 'rgba(20,22,30,0.25)');
      wheel(ctx, q.x - 7, q.y - 1, 2.6);
      block({ ctx, gx: q.x - 2, gy: q.y }, -2.2, -3, 2, 4.4, 3, 4, (u, z) => (z > 3 ? shade(c, 1.2) : c), shade(c, 0.7));
      wheel(ctx, q.x + 1, q.y + 2, 2.6);
      for (let m = 0; m < 26; m++) px(ctx, q.x - 7 + (h2(m, k) % 12), q.y - 8 - (h2(m, k, 1) % 7) + (h2(m, k) % 12) * 0.3, 1.5, 1.5, pick([c, '#f4d65a', '#ffffff', '#f08ab8', '#5fae5a'], m));
      wheel(ctx, q.x + 9, q.y + 5, 2.4);
      person(ctx, q.x + 6, q.y + 1, '#f1efe8', '#a8704a', '#d8c27a');
    });
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(8 + k * 20, 80);
    L.add(q.y - s.gy, () => tree(ctx, q.x, q.y, 7, '#3f7f3a'));
  }
  crowd(s, 12, 48, 96, 30, 20, 53);
}

function penang(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (l > 42 && l < 58 ? (l === 50 && k % 8 < 4 ? '#c9c4b4' : nz('#77746e', k, l)) : pave(l === 42 || l === 58 ? '#a9a294' : '#c4b8a2', k, l, 3, 3)));
  const cols = ['#ecd890', '#93c4b0', '#e6a28c', '#9dbedb', '#ebe7d6', '#d9a9bf', '#b8cc8e', '#dcb06a'];
  /** Straits shophouse: arcaded five-foot way, three louvred windows with fanlights, plaster swags, clay tiles. */
  const shop = (i: number, j: number, k: number) => {
    const c = pick(cols, k);
    const m = plaster(c, k);
    const lou = pick(['#3f6a52', '#46617e', '#7a4632', '#4f7f7a'], k);
    const paint: Paint = (u, z, len, face) => {
      if (face) return z > 26 ? null : m(u, z);
      const d = u - len / 2;
      if (z < 11) {
        if (u < 0.9 || u > len - 0.9) return shade(c, 1.1);
        if (z > 9.4) return z > 10 ? shade(c, 1.2) : shade(c, 0.7);
        return Math.abs(d) < 1.6 ? (Math.abs(d) < 0.2 ? '#2d1c14' : Math.floor(u * 4) % 2 ? '#6d3a26' : '#59301f') : z > 3 && z < 8 && Math.abs(Math.abs(d) - 4.2) < 1.4 ? '#5a5148' : shade(c, 0.6);
      }
      const b = bay(u - 1, len - 2, (len - 2) / 3);
      if (z > 13 && z < 20 && Math.abs(b) < 1.25) return Math.abs(b) < 0.2 ? shade(lou, 0.6) : Math.floor(z * 2) % 2 ? lou : shade(lou, 0.8);
      if (opening(b, z, 1.25, 20, 20.4, 1)) return '#c7a34c';
      if (opening(b, z, 1.6, 12.4, 20.4, 1)) return '#f5f0e2';
      if (z > 24.4) return z > 25.4 ? '#f5f0e2' : shade(c, 0.76);
      return u < 0.7 || u > len - 0.7 ? '#f5f0e2' : m(u, z);
    };
    block(s, i, j + 6, 0, 14, 14, 26, paint);
    roof(s, i - 0.2, j + 5.4, 25, 14.6, 15.4, 6, '#b26a48', { kind: 'gable', along: 'i', gable: c });
    // fire wall between two houses and the lean-to over the walkway
    block(s, i + 13.6, j + 5.4, 25, 0.8, 15, 9, cutTop(() => shade(c, 1.06), (u) => 8.5 - Math.abs(u - 7.5) * 0.8), null);
    roof(s, i, j + 19.4, 9.5, 14, 4, 2.4, '#b26a48', { kind: 'gable', along: 'i' });
    const q = s.q(i + 11.5, j + 23, 8);
    px(ctx, q.x, q.y, 1.5, 7, pick(['#b8322a', '#2f5f3f', '#26262a'], k));
    px(ctx, q.x + 0.5, q.y + 1, 0.5, 5, '#e8c85a');
  };
  shadow(s, 2, 14, 124, 24, 20);
  for (let k = 0; k < 8; k++) L.add(18 + k * 15.2 + 20, () => shop(2 + k * 15.4, 14, k));
  // the 'Kids on a Bicycle' mural on an end wall, with the real bicycle in front
  L.add(170, () => {
    const q = s.q(125, 27);
    sculpt(ctx, q.x - 1, q.y - 6, [[-3, 0, -2, 4, 1.4, 1.4, 0, '#3f86c0'], [-2, 7, -2, 7.2, 1.3, 1.3, 1, '#8d5a3b'], [2, 1, 2, 5, 1.4, 1.2, 0, '#d8523f'], [2, 8, 2, 8.2, 1.2, 1.2, 1, '#8d5a3b']], '#d8523f');
    wheel(ctx, q.x - 5, q.y + 2, 2.4);
    wheel(ctx, q.x + 4, q.y - 2, 2.4);
    line(ctx, q.x - 5, q.y - 1, q.x + 4, q.y - 5, '#26262a', 0.5);
  });
  const a = s.q(2, 44, 17);
  const b = s.q(126, 44, 17);
  L.add(166, () => lanternString(ctx, a.x, a.y, b.x, b.y, 20, '#d8402f', f));
  const t = s.q(66 + (f % 2) * 2, 50);
  L.add(116, () => {
    wheel(ctx, t.x - 8, t.y - 2, 2.6);
    block({ ctx, gx: t.x - 2, gy: t.y }, -2.4, -3, 2, 4.8, 3, 4, () => '#b03a2c', '#5a2018');
    poly(ctx, [[t.x - 11, t.y - 10], [t.x - 3, t.y - 6], [t.x + 3, t.y - 9], [t.x - 5, t.y - 13]], '#2f4a3f');
    wheel(ctx, t.x + 1, t.y + 2, 2.6);
    wheel(ctx, t.x + 9, t.y + 5, 2.4);
    person(ctx, t.x + 6, t.y + 1, '#f0eee6', '#a8704a', '#d8c27a');
  });
  // hawker stalls under umbrellas along the near kerb
  for (let k = 0; k < 6; k++) {
    const i = 8 + k * 20;
    L.add(i + 72, () => {
      block(s, i, 64, 0, 7, 4, 5, (u, z) => (z > 4 ? '#d9d4c8' : z < 1 ? '#4a4a4c' : pick(['#b8483a', '#3f7f9a', '#d9a63a'], k)), '#c9c6bd');
      const q = s.q(i + 3.5, 66);
      steam(ctx, q.x, q.y - 6, f + k, 1, 4);
      px(ctx, q.x, q.y - 17, 0.5, 12, '#6a6a6a');
      const c = pick(['#c8423a', '#3f86b8', '#e0b13c'], k);
      for (let m = -10; m < 10; m += 0.5) {
        const w = Math.sqrt(1 - (m / 10) ** 2);
        px(ctx, q.x + m, q.y - 16 - 4 * w, 0.5, 4 * w + 1.5 * w, Math.floor((m + 10) / 2.5) % 2 ? '#f1ece0' : m > 0 ? shade(c, 1.12) : c);
      }
      for (let m = 0; m < 3; m++) {
        const e = s.q(i + m * 3, 71);
        px(ctx, e.x - 1, e.y - 2.5, 2, 2.5, '#c8503f');
      }
    });
  }
  for (let k = 0; k < 5; k++) {
    const i = 18 + k * 24;
    const q = s.q(i, 79);
    L.add(i + 79, () => tree(ctx, q.x, q.y, 8, '#3f8040'));
  }
  crowd(s, 4, 40, 118, 38, 24, 54);
}

function boKaap(s: Sc) {
  const { ctx, L } = s;
  tableMountain(s, 158, 24);
  const Z = (j: number) => Math.max(0, (80 - j) * 0.36);
  const Zg = field(s, 'st', { i0: 15, j0: 15, a: SA - 15, b: SB - 15, H: (_i, j) => Z(j), cut: true, col: (i, j, z, sl, top) => (top - z > 1 ? '#8a8274' : pave('#8f897e', i * 2 | 0, j * 2 | 0, 3, 3)) });
  void Zg;
  // flat-roofed Cape houses in candy colours: moulded parapets, stoeps, sash windows
  const cols = ['#e2588a', '#6fb858', '#3aa6d0', '#ecc044', '#8f68c8', '#e88a48', '#3cc0a4', '#d8455a', '#f0ece0', '#5f86d0'];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 8; c++) {
      const i = 17 + c * 13.6;
      const j = 20 + r * 21;
      const v = h2(r, c, 4);
      const z = Z(j + 12);
      const h = v % 3 === 0 ? 21 : 13;
      const wall = pick(cols, r * 5 + c * 3);
      still(s, i + j + 11, 'cape' + r + c, [i - 1, j - 1, 16, 15, z + h + 6], () => {
        const m = plaster(wall, v % 9);
        const rows: [number, number][] = h > 15 ? [[3.5, 8.5], [12, 16.5]] : [[3.5, 8.5]];
        block(s, i, j, z - 4, 13.4, 11, h + 4 + 3, cutTop((u, zz, len, face) => facade({ mat: m, h: h + 3, step: 4.4, rows, w: 0.85, glass: '#39434e', frame: '#f6f3ea', door: [0.9, 7.5, pick(['#5a3524', '#2f4a3f', '#f1ede2'], v)], base: [1, shade(wall, 0.66)], belts: [h - 0.5] })(u, Math.max(0.1, zz - 4), len, face),
          (u, len) => h + 4 + (v % 2 ? (Math.abs(u - len / 2) < len * 0.18 ? 3 : 1.6) : 2), '#f3efe4'), null);
        block(s, i + 0.4, j + 0.4, z, 12.6, 10.2, h, () => null, shade(wall, 0.72));
        block(s, i, j + 11, z - 3, 13.4, 2, 4, (u, zz) => ashlar('#b3a998', 2)(u, zz), '#cfc6b6');
      });
    }
  // the Auwal mosque with its slim white minaret
  L.add(72, () => {
    const z = Z(32);
    solid(s, 45, 33.5, z, 44, 'oct', (t) => (t < 0.7 ? 1.7 : t < 0.74 ? 2.4 : 1.4), (u, _z, t) => (t > 0.76 && t < 0.92 && Math.abs(u) < 0.4 ? '#4a5560' : '#f1eee4'));
    cupola(s, 45, 33.5, z + 44, 1.8, 6, '#3f8a62', { bulge: 0.2, tip: '#d4af37' });
  });
  for (let k = 0; k < 5; k++) {
    const i = 24 + k * 22;
    const q = s.q(i, 36 + (k % 2) * 21, Z(36 + (k % 2) * 21));
    L.add(q.y - s.gy + 10, () => {
      const c = pick(['#e8e4da', '#b8483a', '#3f6a94', '#e0b83a'], k);
      block({ ctx, gx: q.x, gy: q.y + 5 }, 0, 0, 1, 7, 3.4, 2.4, (u, z, l) => (l > 5 && z > 2 ? shade(c, 1.1) : c), c);
      block({ ctx, gx: q.x, gy: q.y + 5 }, 1.6, 0.3, 3.4, 3.8, 2.8, 2.2, (u, z) => (z > 1.8 ? c : '#54626e'), shade(c, 1.05));
      wheel(ctx, q.x - 3.5, q.y + 10.5, 1.4);
      wheel(ctx, q.x + 3.5, q.y + 14, 1.4);
    });
  }
  crowd(s, 20, 74, 104, 8, 12, 55, undefined, undefined, (_i, j) => Z(j));
}

export function colorTown(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    switch (style) {
      case 'goree': return goree(s);
      case 'gamcheon': return gamcheon(s);
      case 'malacca': return malacca(s);
      case 'penang': return penang(s);
      default: return boKaap(s);
    }
  }, 2, 1);
}

// ================================================================= Robben Island

export function robben(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const land = (k: number, l: number) => Math.hypot((k - 74) / 50, (l - 54) / 27) + (fbm(k / 9, l / 9, 3) - 0.5) * 0.2;
    cells(s, 0, 0, SA, SB, (k, l) => {
      const d = land(k, l);
      return d < 0.9 ? (fbm(k / 6, l / 6, 8) > 0.55 ? nz('#c0ae80', k, l) : turf('#8d9a58', k, l)) : d < 0.97 ? nz('#d9ccab', k, l) : d < 1.02 ? ((k + l + f) % 4 < 2 ? '#f3f9fa' : '#9cc9d2') : wat(d < 1.2 ? '#3f87a6' : '#2a6890', k, l, f);
    });
    tableMountain(s, 104, 17);
    const m = ashlar('#8f8c84', 3, 2, 2.2);
    // the maximum-security prison: long single-storey blocks of island slate round their yards
    L.add(108, () => {
      const wall = (i: number, j: number, a: number, b: number) => {
        shadow(s, i, j, a, b, 9);
        block(s, i, j, 0, a, b, 9, facade({ mat: m, h: 9, step: 2.6, rows: [[4, 7]], w: 0.55, glass: '#24262a', frame: '#d9d6cc', eave: 1.4 }));
        roof(s, i - 0.6, j - 0.6, 8, a + 1.2, b + 1.2, 3.4, '#8b9296', { kind: 'gable', gable: '#8f8c84', rib: 0.6 });
      };
      wall(38, 32, 50, 8);
      wall(38, 40, 8, 26);
      wall(54, 42, 7, 24);
      wall(69, 42, 7, 24);
      wall(82, 40, 8, 26);
    });
    const post = (i: number, j: number) => {
      block(s, i - 2, j - 2, 0, 4, 4, 22, (u, z) => (z > 20 ? '#c9c4b8' : m(u, z)));
      block(s, i - 2.8, j - 2.8, 22, 5.6, 5.6, 5, (u, z, len) => (z > 1.6 && z < 4 && u > 0.4 && u < len - 0.4 ? '#3f4c56' : '#cfcabd'));
      roof(s, i - 3.4, j - 3.4, 26, 6.8, 6.8, 3, '#7c8488', { kind: 'hip', rib: 0.6 });
    };
    const fence = (i0: number, j0: number, i1: number, j1: number) => {
      const n = Math.round(Math.hypot(i1 - i0, j1 - j0));
      for (let k = 0; k <= n; k++) {
        const q = s.q(i0 + ((i1 - i0) * k) / n, j0 + ((j1 - j0) * k) / n);
        if (k % 4 === 0) px(ctx, q.x, q.y - 9, 0.5, 9, '#77797a');
        for (const z of [2.5, 5, 7.5, 9]) px(ctx, q.x - 1, q.y - z, 2, 0.5, z === 9 ? '#c3c6c8' : 'rgba(170,175,178,0.75)');
      }
    };
    L.add(60, () => { fence(32, 28, 96, 28); fence(32, 28, 32, 70); post(32, 28); });
    L.add(150, () => { fence(96, 28, 96, 70); post(96, 28); });
    L.add(170, () => { fence(32, 70, 96, 70); post(96, 70); });
    // the white lighthouse on Minto Hill
    L.add(146, () => {
      block(s, 101, 40, 0, 10, 7, 7, facade({ mat: plaster('#eeeae0', 2), h: 7, step: 3, rows: [[3, 5.4]], glass: '#3c4650', eave: 1 }));
      roof(s, 100.4, 39.4, 6, 11.2, 8.2, 3.4, '#a8483a', { kind: 'gable', gable: '#eeeae0' });
      solid(s, 109, 50, 0, 46, 'round', (t) => 2.7 - t * 0.9 + (t > 0.95 ? 0.8 : 0), (az, z) => (z > 14 && z < 17 && Math.abs(az - 0.12) < 0.03 ? '#39424a' : (az * 14) % 1 < 0.08 ? '#dcd9d0' : '#f3f1ea'));
      solid(s, 109, 50, 46, 6, 'oct', () => 1.5, (u) => (Math.abs(u) > 0.8 ? '#3a3a3c' : f % 2 ? '#fff0a8' : '#e9cf6a'));
      cupola(s, 109, 50, 52, 2, 4, '#b03a2c', { tip: '#3a3a3c' });
      const q = s.q(109, 50, 49);
      if (f % 2) poly(ctx, [[q.x + 3, q.y - 1], [q.x + 54, q.y - 9], [q.x + 54, q.y + 7]], 'rgba(255,245,180,0.28)');
    });
    // the ferry from Cape Town at the stone jetty
    L.add(176, () => {
      block(s, 48, 74, 0, 4, 10, 2.5, (u, z) => m(u, z), '#b9b3a4');
      const q = s.q(32, 80);
      skiff(ctx, q.x, q.y, 24, '#f1f0ea', f);
      block({ ctx, gx: q.x, gy: q.y - 5 }, -6, -2.6, 0, 13, 4, 5, (u, z) => (z > 1.6 && z < 3.8 && u % 1.6 > 0.4 ? '#3a4d5c' : z < 0.8 ? '#2f6ea0' : '#f4f3ee'), '#e6e4dc');
    });
    for (let k = 0; k < 14; k++) {
      const i = 30 + (h2(k, 5) % 88);
      const j = 68 + (h2(k, 6) % 11);
      if (land(i, j) > 0.86) continue;
      const q = s.q(i, j);
      L.add(i + j, () => bush(ctx, q.x, q.y, 3, '#6f8248'));
    }
    crowd(s, 46, 71, 44, 7, 10, 61);
    for (let k = 0; k < 4; k++) bird(ctx, s.q(110, 70 + k * 3).x, s.q(110, 70 + k * 3).y - 24 - k * 5, f + k, '#f2f2ee');
  }, 2, 1);
}

// ================================================================= Kolmanskop ghost town

export function ghostTown(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const c = '#e0a765';
    const Z = field(s, 'g', {
      H: dunes([{ i: 0, j: -4, r: 40, h: 58 }, { i: 44, j: -10, r: 36, h: 50 }, { i: 88, j: -10, r: 38, h: 54 }, { i: 126, j: -4, r: 28, h: 32 }, { i: -8, j: 40, r: 28, h: 36 }, { i: 62, j: 78, r: 24, h: 6 }], 9),
      col: sandy(c),
    });
    /** Faded Wilhelmine house: plaster with corner stones, tall empty windows, a storm porch. */
    const house = (i: number, j: number, wall: string, k: number, open: boolean) => {
      const a = 19;
      const b = 14;
      const h = 19;
      const z = Z(i + a / 2, j + b) - 2;
      const m = plaster(wall, k);
      const face: Paint = (u, zz, len, fc) => {
        const v = facade({ mat: m, h, step: 4.7, rows: [[6, 13]], w: 1, kind: 1, glass: '#33271d', frame: '#efe6d2', door: [1.2, 10, '#2b2018'], belts: [16], cornice: [1, shade(wall, 1.2)] })(u, zz, len, fc);
        if (u < 1 || u > len - 1) return Math.floor(zz / 2) % 2 ? shade(wall, 1.14) : shade(wall, 1.04);
        // plaster fallen from the brick
        return vn(u / 2.2, zz / 5, k + 20) > 0.76 && v === m(u, zz) ? brick('#b0806a', k)(u, zz) : v;
      };
      shadow(s, i, j, a, b, h, 0.24, z);
      if (open) {
        // roof gone: papered rooms open to the sky, filled with a sloping dune
        const inner: Paint = (u, zz) => (zz > 13 ? shade(wall, 1.05) : Math.floor(u * 2) % 3 === 0 ? pick(['#86a59a', '#b98f86', '#a7a27a'], k) : shade(pick(['#86a59a', '#b98f86', '#a7a27a'], k), 1.14));
        block(s, i, j, z, a, 0.8, h, inner, shade(wall, 1.1));
        block(s, i, j, z, 0.8, b, h, inner, shade(wall, 1.1));
        block(s, i + a * 0.5, j, z, 0.7, b, h - 2, inner, shade(wall, 1.1));
        drift(s, i + 6, j + 5, 8, 6.5, 14, c, z + 1);
        drift(s, i + 14, j + 7, 6, 6, 9, c, z + 1);
        const jag = (u: number) => h - 2 - vn(u / 2.4, k, 5) * 7;
        block(s, i, j + b - 0.8, z, a, 0.8, h, cutTop(face, jag), null);
        block(s, i + a - 0.8, j, z, 0.8, b, h, cutTop(face, jag), null);
      } else {
        block(s, i, j, z, a, b, h, face);
        roof(s, i - 1, j - 1, z + h - 1, a + 2, b + 2, 9, pick(['#8f7f74', '#a56a50', '#7f8486'], k), { kind: k % 2 ? 'hip' : 'gable', gable: wall });
        block(s, i + 3, j + 3, z + h + 2, 2, 2, 9, (u, zz) => brick('#a8705a', 2)(u, zz), '#4a3a30');
      }
      drift(s, i + a / 2, j + b + 1, 8, 5, 6, c, z);
      drift(s, i + a + 1, j + b / 2, 6, 8, 11, c, z);
    };
    const hs: [number, number, string, boolean][] = [[14, 18, '#d6c7a6', false], [44, 14, '#b9c6b8', true], [74, 16, '#dcbfa6', false], [102, 18, '#c4bcae', true], [22, 48, '#cdbba6', true], [56, 46, '#b0c0c6', false], [90, 46, '#ddd0b0', true]];
    hs.forEach(([i, j, w, open], k) => L.add(i + j + 14, () => house(i, j, w, k, open)));
    // leaning telegraph poles and half-buried rails
    for (let k = 0; k < 5; k++) {
      const i = 8 + k * 28;
      const q = s.q(i, 72, Z(i, 72));
      L.add(i + 72, () => {
        line(ctx, q.x, q.y, q.x + 1.5 - (k % 3), q.y - 24, '#6d5642', 1);
        line(ctx, q.x - 3, q.y - 21, q.x + 5, q.y - 21 + (k % 2), '#6d5642', 0.5);
      });
    }
    for (let k = 0; k < 40; k++) {
      const i = h2(k, 8) % 124;
      const j = 6 + (h2(k, 9) % 74);
      const q = s.q(i, j, Z(i, j));
      px(ctx, q.x + ((f * 6 + k * 5) % 14), q.y - 1 - (k % 3), 4, 0.5, 'rgba(250,220,170,0.6)');
    }
    crowd(s, 16, 68, 100, 14, 9, 62, undefined, '#e8dcc0', Z);
  }, 2, 1);
}

// ================================================================= African Renaissance Monument

export function renaissance(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    const hill = (i: number, j: number) => 56 * ramp(1.05 - Math.hypot((i - 36) / 38, (j - 34) / 32) + (fbm(i / 9, j / 9, 4) - 0.5) * 0.1, 0, 0.85);
    const stair = (i: number, j: number) => Math.abs(j - 34 - (i - 36) * 0.34) < 4.4 && i > 44;
    const sea = (i: number, j: number) => i + j < 24 + Math.sin(i / 5) * 3 || i < 5 + vn(j / 6, 2, 3) * 5;
    const Z = field(s, 'g', {
      H: (i, j) => {
        const h = hill(i, j);
        return stair(i, j) && h > 1.5 ? Math.ceil(h / 1.4) * 1.4 : h > 54 ? 54 : h;
      },
      col: (i, j, z, sl, top) => {
        if (top < 0.5 && sea(i, j)) return wat('#2f7fae', i | 0, j | 0, 0).slice(0, 7);
        if (stair(i, j) && top > 1.5) return top - z > 0.5 ? '#a89f8e' : '#ddd5c4';
        if (stair(i, j) || (i > 78 && j > 44 && j < 66)) return pave('#cfc6b4', i | 0, j | 0, 4, 4);
        const n = fbm(i / 6, j / 6, 9);
        return n > 0.6 ? nz('#a98f68', i | 0, j | 0) : turf(top > 6 ? '#8f8f52' : '#9aa060', i | 0, j | 0);
      },
    });
    // the bronze family stepping out of the volcano, 49 m high
    L.add(74, () => {
      const m = ashlar('#8d7f70', 3, 3, 3);
      solid(s, 36, 34, 52, 16, 'oct', (t) => 11 - t * 3.6, (u, z) => m(u * 5 + 9, z), { ledge: '#a39584' });
      const q = s.q(36, 34, 66);
      const fam: Limb[] = [
        // woman, swept back behind him, her arm trailing in the wind
        [-14, -2, -17, 42, 7, 8, -6], [-8, -2, -15, 42, 6, 8, -4], [-17, 38, -36, 12, 9, 3, -9], [-16, 42, -23, 68, 8, 7.5, -5], [-24, 66, -20, 64, 4.4, 4.4, 1],
        [-30, 72, -16, 74, 4, 4, -5], [-25, 76, -26, 82, 3, 3, -5], [-27, 88, -28, 90, 6, 6, -4], [-31, 92, -38, 90, 5, 3, -6],
        [-30, 72, -45, 62, 3.8, 3, -6], [-45, 62, -59, 68, 3, 2, -6], [-17, 73, -6, 66, 3.6, 3, 4],
        // man: bare chest, arm raised with the child on it
        [8, -2, 9, 26, 8, 7, 2], [9, 26, 4, 52, 8, 10, 2], [-4, -2, -5, 26, 7, 6.5, 0], [-5, 26, -1, 52, 7.5, 9, 0], [-4, 46, 8, 46, 9, 9, 3], [2, 54, 1, 66, 10, 10, 2], [1, 68, 0, 82, 11, 11, 2],
        [-5, 80, 5, 80, 6.6, 6.6, 5.4], [-13, 88, 13, 88, 5.6, 5.6, 1], [0, 92, 1, 99, 4.4, 4.2, 1], [2, 105, 2.5, 108, 6, 6, 2], [-13, 87, -22, 70, 5, 4, 2], [-22, 70, -12, 60, 4, 3.4, 5],
        [14, 88, 25, 96, 5.4, 4.6, 2], [25, 96, 22, 114, 4.4, 3.4, 3],
        // child pointing out to the Atlantic
        [24, 112, 35, 108, 3.2, 2.6, 5], [35, 108, 36, 98, 2.4, 1.8, 5], [24, 113, 25, 126, 4.4, 4, 3], [25, 131, 25, 134, 4, 4, 4], [23, 125, 10, 133, 1.8, 1.2, 4], [28, 125, 31, 115, 1.8, 1.4, 6],
      ];
      sculpt(ctx, q.x, q.y, fam, '#8a5e3a', 1.04);
    });
    for (let k = 0; k < 9; k++) {
      const i = 50 + k * 4.2;
      const j = 34 + (i - 36) * 0.34 + ((k * 3) % 6) - 3;
      const q = s.q(i, j, Z(i, j));
      L.add(i + j, () => person(ctx, q.x, q.y, pick(['#c8503f', '#e8c23a', '#3f9a5c', '#f0efe8', '#3f7fb0'], k), pick(['#6a3a20', '#8d5a3b'], k)));
    }
    for (let k = 0; k < 16; k++) {
      const i = 60 + (h2(k, 5) % 66);
      const j = k % 2 ? 4 + (h2(k, 6) % 26) : 68 + (h2(k, 6) % 14);
      const q = s.q(i, j, Z(i, j));
      L.add(i + j, () => (k % 3 ? palm(ctx, q.x, q.y, 17, k % 2 ? 3 : -3) : bush(ctx, q.x, q.y, 4, '#6f8a44')));
    }
    for (let k = 0; k < 6; k++) for (const j of [44, 66]) {
      const i = 82 + k * 8;
      L.add(i + j, () => {
        const q = s.q(i, j);
        px(ctx, q.x, q.y - 14, 0.5, 14, '#c9c9c4');
        px(ctx, q.x + 0.5, q.y - 14 + ((f + k) % 2) * 0.5, 1.5, 3, '#2f8a4c');
        px(ctx, q.x + 2, q.y - 14, 1.5, 3, '#e8c83a');
        px(ctx, q.x + 3.5, q.y - 14 - ((f + k) % 2) * 0.5, 1.5, 3, '#c8382f');
      });
    }
    crowd(s, 78, 47, 44, 18, 18, 63);
    for (let k = 0; k < 10; k++) {
      const q = s.q((k * 5) % 20, (k * 7) % 14);
      if (sea((k * 5) % 20, (k * 7) % 14)) px(ctx, q.x - 4, q.y + ((k + f) % 2), 7, 0.5, '#e4f3f6');
    }
  }, 2, 1);
}

// ================================================================= mud-brick towns

/** Kassena wall painting: bands of triangles, chevrons and lozenges in black, white and red. */
const kassena = (seed: number, h: number) => {
  const m = mud('#9a5234', seed);
  return (u: number, z: number): string => {
    if (z < 2 || z > h - 1.4) return m(u, z);
    const k = Math.floor((z - 2) / 5);
    const y = (z - 2 - k * 5) / 5;
    const x = (u / 2.2 + seed * 0.37) % 1;
    const tri = Math.abs(2 * x - 1);
    if (y < 0.1) return '#2a1c16';
    switch ((k + seed) % 3) {
      case 0: return y - 0.1 < tri * 0.9 ? '#231a16' : '#ece2d0';
      case 1: return Math.abs(tri - y) < 0.2 ? '#ece2d0' : Math.abs(tri - y) < 0.34 ? '#231a16' : m(u, z);
      default: return Math.abs(2 * y - 1) + tri < 0.62 ? '#ece2d0' : Math.abs(2 * y - 1) + tri < 0.95 ? '#231a16' : '#a85a36';
    }
  };
};
function tiebele(s: Sc) {
  const { ctx, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (fbm(k / 8, l / 8, 4) > 0.58 ? nz('#a8633c', k, l) : nz('#b97449', k, l)));
  const huts: [number, number, boolean][] = [[20, 18, true], [44, 8, false], [76, 16, true], [98, 8, false], [16, 42, false], [56, 40, true], [84, 38, false], [112, 44, true]];
  huts.forEach(([i, j, round], n) => {
    const h = 15 + (n % 3) * 2;
    const paint = kassena(n, h);
    L.add(i + j + 10, () => {
      if (round) {
        shadow(s, i - 7, j - 7, 14, 14, h);
        // round hut of an unmarried man under a thatched cone, or flat-topped with a parapet
        solid(s, i, j, 0, h, 'round', (t) => 7.6 - t * 0.6, (az, z) => (Math.abs(az - 0.125) < 0.035 && z < 6 ? (z > 5 ? '#6a3620' : '#1d130e') : paint(az * 44, z)), { ledge: '#8a4f34' });
        if (n % 2 === 0) solid(s, i, j, h - 1, 14, 'round', (t) => 9.6 * (1 - t) ** 0.95 + 0.2, (az, z) => shade('#b89a5c', 0.78 + vn(az * 90, z / 3, n) * 0.36 - (z % 3 < 0.5 ? 0.12 : 0)));
        else solid(s, i, j, h, 0.5, 'round', () => 6, () => '#74412b', { ledge: '#7d4830' });
      } else {
        const a = 18;
        const b = 13;
        shadow(s, i, j, a, b, h);
        block(s, i, j, 0, a, b, h, (u, z, len, face) => {
          const d = u - len / 2;
          if (!face && opening(d, z, 1.3, 0, 4.4, 1)) return '#1d130e';
          if (!face && opening(d, z, 2, 0, 5, 1)) return '#7a4028';
          return paint(u, z);
        }, (u, v) => (u < 0.9 || v < 0.9 || u > a - 0.9 || v > b - 0.9 ? '#a86644' : shade('#8d5638', 0.92 + vn(u, v, 3) * 0.14)));
        // notched-log ladder up to the drying terrace, with gourds on the roof
        const q = s.q(i + 3, j + b);
        line(ctx, q.x - 1, q.y + 2, q.x + 2, q.y - h - 2, '#6d4a30', 1);
        for (let m = 0; m < 6; m++) px(ctx, q.x - 2 + m * 0.5, q.y - m * 3, 2.5, 0.5, '#8a6440');
        for (let m = 0; m < 5; m++) solid(s, i + 6 + m * 2.2, j + 4 + (m % 2) * 3, h, 2.6, 'round', (t) => 0.9 * Math.sin(Math.PI * (0.25 + t * 0.7)), () => pick(['#d0a35c', '#c4773a', '#8a4a2a'], m));
      }
    });
  });
  // low mud walls linking the houses
  const low = (i: number, j: number, a: number, b: number) => L.add(i + j + Math.max(a, b) / 2, () => block(s, i, j, 0, a, b, 6, cutTop((u, z) => (z > 3 && z < 4.6 ? ((u * 1.2) % 1 < 0.5 ? '#231a16' : '#ece2d0') : mud('#9a5234', 2)(u, z)), (u) => 5.4 + Math.sin(u) * 0.5, '#b87450'), null));
  low(28, 20, 16, 1.6);
  low(84, 18, 14, 1.6);
  low(34, 46, 15, 1.6);
  low(64, 44, 20, 1.6);
  low(102, 46, 5, 1.6);
  // granaries on stones, clay pots, women grinding millet
  for (const [i, j] of [[36, 30], [70, 30], [104, 32], [40, 62], [74, 62]] as XY[]) L.add(i + j, () => {
    shadow(s, i - 3, j - 3, 6, 6, 9);
    solid(s, i, j, 1.5, 9, 'round', (t) => 2.6 + Math.sin(t * Math.PI) * 0.9, (az, z) => mud('#a2633f', 3)(az * 20, z));
    solid(s, i, j, 9.5, 8, 'round', (t) => 4.2 * (1 - t) + 0.2, (az, z) => shade('#b89a5c', 0.8 + vn(az * 60, z / 2, 5) * 0.36));
  });
  for (let k = 0; k < 14; k++) {
    const i = 22 + (h2(k, 191) % 90);
    const j = 58 + (h2(k, 192) % 22);
    L.add(i + j, () => solid(s, i, j, 0, 5, 'round', (t) => (t < 0.75 ? 1.6 * Math.sin(Math.PI * (0.16 + t * 1.02)) : 0.7 + (t - 0.75) * 1.4), () => pick(['#8a4a2a', '#6a3a24', '#a8623a'], k)));
  }
  for (let k = 0; k < 6; k++) {
    const i = [6, 122, 8, 60, 120, 96][k];
    const j = [6, 10, 72, 4, 76, 74][k];
    const q = s.q(i, j);
    L.add(i + j, () => tree(ctx, q.x, q.y, 10 + (k % 3) * 2, pick(['#6a8a3c', '#5a7f38'], k)));
  }
  crowd(s, 24, 56, 86, 24, 14, 65, ['#e8b93a', '#dc7a2e', '#3f9a5c', '#3f7fb0', '#b8432f']);
}

function kashgar(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (l > 30 && l < 46 && k < 78 ? pave('#cdb794', k, l, 4, 4) : nz('#c4a678', k, l)));
  // Id Kah Mosque: yellow glazed-brick gate, unequal minarets, a leafy court behind
  L.add(20, () => {
    block(s, 4, 4, 0, 66, 20, 8, (u, z) => brick('#dcb35c', 2)(u, z), '#c9a86a');
    for (let k = 0; k < 9; k++) {
      const q = s.q(9 + k * 7, 10 + (k % 2) * 6, 6);
      tree(ctx, q.x, q.y, 8, '#4f8a3c');
    }
  });
  L.add(52, () => {
    const y = '#e2b95c';
    const m = brick(y, 4);
    const wing: Paint = (u, z, len) => {
      const d = bay(u, len, 5);
      if (z > 13) return z > 14.4 ? '#f3ecd8' : shade(y, 0.8);
      if (opening(d, z, 1.5, 2, 7, 2)) return opening(d, z, 1.1, 2.6, 6.6, 2) ? '#c89a48' : '#f3ecd8';
      return m(u, z);
    };
    block(s, 6, 22, 0, 21, 3, 16, wing, '#f0e6cc');
    block(s, 49, 22, 0, 23, 3, 16, wing, '#f0e6cc');
    block(s, 27, 19, 0, 22, 7, 34, (u, z, len, face) => {
      if (face) return z > 32 ? '#f3ecd8' : m(u, z);
      const d = u - len / 2;
      if (z > 31.6) return '#f3ecd8';
      if (opening(d, z, 4.4, 0, 12, 2)) {
        if (opening(d, z, 2.4, 0, 8, 2)) return Math.abs(d) < 0.2 ? '#1f3d38' : '#2f6f5f';
        return (Math.floor(u * 1.5) + Math.floor(z / 2)) % 2 ? '#4f8f94' : '#dfe8dc';
      }
      if (opening(d, z, 5.2, 0, 12.4, 2)) return '#f3ecd8';
      if (Math.abs(Math.abs(d) - 7.6) < 1.5 && opening(Math.abs((z + 1) % 8 - 4) / 3, 1, 1, 0, 2)) return opening(Math.abs(d) - 7.6, z % 8, 1, 1, 4, 2) ? '#c99a48' : '#f3ecd8';
      return m(u, z);
    }, '#f0e6cc');
    for (const [i, h, r] of [[24.5, 50, 2.4], [51.5, 44, 2.6]] as [number, number, number][]) {
      solid(s, i, 25, 0, h, 'round', (t) => r - t * 0.5 + (Math.abs(t - 0.84) < 0.02 ? 0.7 : 0), (az, z, t) => (t > 0.87 && t < 0.97 && (az * 8) % 1 < 0.5 ? '#4a3a28' : Math.floor(z / 3 + az * 12) % 4 === 0 ? '#f3ecd8' : m(az * 14, z)));
      cupola(s, i, 25, h, r * 0.95, 6, '#d9ad52', { ribs: 10, tip: '#cfd3d6' });
    }
  });
  // old town: storeys of mud brick stepping over each other, lattice windows and poplar balconies
  const houses: [number, number, number, number, number][] = [[80, 4, 16, 13, 26], [98, 6, 14, 12, 18], [113, 4, 14, 14, 30], [82, 22, 13, 11, 16], [97, 22, 14, 13, 28], [113, 22, 13, 12, 20], [84, 42, 15, 12, 24], [101, 42, 12, 12, 15], [114, 42, 12, 13, 26], [6, 50, 15, 12, 20], [23, 51, 13, 11, 30], [38, 50, 15, 13, 17], [55, 51, 12, 11, 25], [70, 58, 13, 10, 16], [96, 60, 14, 11, 22], [112, 61, 13, 10, 14]];
  houses.forEach(([i, j, a, b, h], k) => L.add(i + j + b, () => {
    const c = pick(['#c49a68', '#b58a5a', '#d0ab78', '#bd9262'], k);
    const m = k % 2 ? brick(c, k) : mud(c, k);
    const wood = pick(['#5a7f8a', '#7a4e30', '#4f7a5c'], k);
    shadow(s, i, j, a, b, h);
    const rows: [number, number][] = [];
    for (let z = 3; z + 5 < h; z += 8) rows.push([z, z + 4]);
    block(s, i, j, 0, a, b, h, facade({ mat: m, h, step: 4, rows, w: 0.7, kind: 2, glass: '#3f3024', frame: wood, door: [1, 6.4, shade(wood, 0.8), 1], belts: h > 18 ? [9] : [], cornice: [1.2, shade(c, 1.12)] }), (u, v) => (u < 0.8 || v < 0.8 || u > a - 0.8 || v > b - 0.8 ? shade(c, 1.1) : shade(c, 0.84 + vn(u, v, k) * 0.12)));
    if (h > 18) {
      block(s, i + 1, j + b, 9, a - 3, 2, 1, () => '#6a4a30', '#8a6440');
      block(s, i + 1, j + b, 10, a - 3, 2, 6, (u, z) => (z < 2.4 ? (u % 0.7 < 0.3 ? shade(wood, 1.15) : z > 2 ? wood : null) : u % 3 < 0.35 || z > 5.4 ? wood : null));
    }
    if (k % 3 === 0) block(s, i + 2, j + 2, h, a * 0.45, b * 0.5, 7, facade({ mat: m, h: 7, step: 3, rows: [[2, 4.4]], glass: '#3f3024', frame: wood }), shade(c, 0.95));
  }));
  // bazaar: awnings over carpets, melons and copper
  for (let k = 0; k < 6; k++) {
    const i = 8 + k * 11;
    L.add(i + 42, () => {
      block(s, i, 38, 0, 7, 4, 3.5, (u, z) => planks('#8a6442')(u, z), (u, v) => pick(['#d8862e', '#c8452f', '#5a9a44', '#e6c44a', '#8a4a7a'], Math.floor(u * 1.4) + Math.floor(v * 1.2) * 3 + k));
      const c = pick(['#b8432f', '#3f7fae', '#3f8f5a'], k);
      for (const [u, v] of [[0, 0], [7, 0], [0, 4.6], [7, 4.6]] as XY[]) px(ctx, s.q(i + u, 38 + v).x, s.q(i + u, 38 + v).y - 11, 0.5, 11, '#5a4030');
      block(s, i - 0.6, 37.4, 10.5, 8.2, 6, 1, (u) => (Math.floor(u * 1.2) % 2 ? c : '#efe6d0'), (u) => (Math.floor(u * 1.2) % 2 ? c : '#efe6d0'));
    });
  }
  const dc = s.q(40 + (f % 2) * 2, 76);
  L.add(118, () => {
    beast(ctx, dc.x + 4, dc.y + 2, 'horse', 1);
    block({ ctx, gx: dc.x - 8, gy: dc.y - 2 }, -3, -2.4, 3, 6, 3, 1.6, (u, z) => planks('#8a6442')(u, z), '#a57c52');
    wheel(ctx, dc.x - 8, dc.y - 1, 3);
    person(ctx, dc.x - 9, dc.y - 6, '#2f3a48', '#c68e5e', '#f0eee6');
  });
  crowd(s, 8, 44, 66, 5, 10, 64, ['#2f3a48', '#7a4a8a', '#b8432f', '#f0eee6', '#2f8a7a'], '#3a3a3c');
  crowd(s, 10, 72, 110, 10, 16, 66, ['#2f3a48', '#7a4a8a', '#b8432f', '#f0eee6', '#2f8a7a']);
}

export function mudTown(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'kashgar' ? kashgar(s) : tiebele(s)), 2, 1);
}

// ================================================================= ice and snow

const snowCol = (k: number, l: number) => shade('#eaf0f6', 0.95 + vn(k / 5, l / 5, 4) * 0.08 + ((h2(k, l) % 5) - 2) * 0.004);

function jigokudani(s: Sc) {
  const { ctx, f, L } = s;
  const g0 = skyline(bumps([[-6, 52, 120, 0.9], [-52, 40, 78, 0.9], [50, 48, 100, 0.9], [100, 40, 66, 1]]), 30, 3, 0.4, 1.1);
  const rk: Col = (i, j, z, sl, top) => (sl > 2.6 && vn(i / 2, z / 4, 3) > 0.35 ? shade('#6a6a68', 0.85 + vn(i, z / 2, 6) * 0.35) : top < 1.5 ? snowCol(i | 0, j | 0) : shade('#e9eff5', 0.96 + vn(i, j, 2) * 0.06));
  const river = (i: number, j: number) => Math.abs(j - 24 - i * 0.12 - Math.sin(i / 11) * 4);
  const Z = field(s, 'g', { H: (i, j) => g0(i, j) * ramp(river(i, j), 5, 12) + 3 * vn(i / 7, j / 7, 5) * ramp(river(i, j), 3, 8) * ramp(Math.hypot((i - 66) / 24, (j - 52) / 15), 0.9, 1.3), col: (i, j, z, sl, top) => (river(i, j) < 3 && top < 4 && i > 26 ? shade('#5a8a96', 0.9 + vn(i / 3, j, 4) * 0.4) : rk(i, j, z, sl, top)) });
  for (let k = 0; k < 90; k++) {
    const i = 1 + (h2(k, 201) % 126);
    const j = 1 + (h2(k, 202) % 82);
    if (river(i, j) < 5 || Math.hypot((i - 66) / 30, (j - 52) / 19) < 1 || j > 66 || (i > 98 && j > 30)) continue;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => snowPine(ctx, q.x, q.y, 20 + (k % 4) * 5));
  }
  // the hot spring walled with boulders
  area(s, 66, 52, 21, 12, (k, l, d) => (d > 0.9 ? nz('#7a756c', k, l) : wat(d > 0.6 ? '#86b4b2' : '#6aa2a6', k, l, f)), 1);
  for (let k = 0; k < 30; k++) {
    const a = (k / 30) * Math.PI * 2;
    const i = 66 + Math.cos(a) * 21;
    const j = 52 + Math.sin(a) * 12;
    const q = s.q(i, j);
    L.add(i + j, () => {
      boulder(ctx, q.x, q.y, 4 + (h2(k, 3) % 3), '#7d7a74');
      if (k % 3) ell(ctx, q.x, q.y - 4, 3, 1.2, '#f4f8fb');
    });
  }
  L.add(128, () => steam(ctx, s.q(66, 52).x, s.q(66, 52).y, f, 7, 90));
  for (let k = 0; k < 13; k++) {
    const a = (k / 13) * Math.PI * 2;
    const out = k % 4 === 0;
    const r = out ? 1.04 : 0.45 + (k % 3) * 0.2;
    const i = 66 + Math.cos(a) * 20 * r;
    const j = 52 + Math.sin(a) * 11 * r;
    const q = s.q(i, j, out ? 4 : 0);
    L.add(i + j + (out ? 3 : 0), () => {
      beast(ctx, q.x, q.y + (out ? 0 : 3), 'macaque', Math.cos(a) > 0 ? -1 : 1);
      if (!out) {
        px(ctx, q.x - 4, q.y + 0.5, 8, 6, '#74a8aa');
        px(ctx, q.x - 5, q.y + 0.5, 10, 0.5, '#d6eaea');
      }
      px(ctx, q.x - 1, q.y - 8 + (out ? 0 : 3), 2.5, 0.5, '#ffffff');
    });
  }
  // Korakukan inn: dark timber under deep snow
  L.add(150, () => {
    shadow(s, 102, 34, 20, 18, 20);
    hall(s, 102, 36, 0, 20, 14, 12, '#c9b594', '#eef3f8', 8, 2, '#f2c97a', '#4a3526', { kind: 'gable', ridge: '#dfe8f0', gable: '#6a4c34', rib: 0 });
    hall(s, 106, 38, 15, 12, 9, 9, '#c9b594', '#eef3f8', 7, 2, '#f2c97a', '#4a3526', { kind: 'gable', ridge: '#dfe8f0', gable: '#6a4c34', rib: 0 });
  });
  // wooden walkway with photographers
  L.add(172, () => {
    block(s, 6, 74, 0, 116, 5, 2.5, (u, z) => planks('#8a6442', 1.2)(u, z), (u, v) => (u % 1.2 < 0.25 ? '#7a5a3c' : vn(u, v, 4) > 0.6 ? '#e9eef3' : '#a88258'));
    for (let k = 0; k < 9; k++) {
      const q = s.q(14 + k * 12, 75.5, 2.5);
      person(ctx, q.x, q.y, pick(['#c8453a', '#2f3f55', '#d9902e', '#2f8a7a'], k), pick(SKIN, k), pick(['#2f3442', '#e8e4da', '#b8432f'], k));
      if (k % 2) {
        line(ctx, q.x + 5, q.y, q.x + 4, q.y - 6, '#3a3a3c', 0.5);
        line(ctx, q.x + 3, q.y, q.x + 4, q.y - 6, '#3a3a3c', 0.5);
        px(ctx, q.x + 2.5, q.y - 8, 3, 2, '#26262a');
      }
    }
    block(s, 6, 79, 2.5, 116, 0.5, 4, (u, z) => (z > 3.2 || u % 4 < 0.4 ? '#7a5a3c' : null));
  });
  flurry(ctx, f, 50);
}

function sapporo(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (l > 60 && l < 70 ? shade(snowCol(k, l), 0.93) : snowCol(k, l)));
  // the TV Tower: a tapering lattice of red steel with its digital clock
  L.add(12, () => {
    const o = '#c9502c';
    const lat = (u: number, z: number, t: number) => {
      const w = 7 + t * 9;
      const p = (z / w) % 1;
      if (Math.abs(u) > 0.84) return o;
      return p < 0.1 || Math.abs(Math.abs(u) - Math.abs(2 * p - 1)) < 0.1 ? shade(o, 1.08) : null;
    };
    solid(s, 14, 12, 0, 18, 'sq', () => 7, (u, z) => (z > 14 ? '#d9d4ca' : Math.abs(((u * 4 + 9) % 1) - 0.5) < 0.36 && z > 2 ? '#5a6a78' : '#e6e2d8'));
    solid(s, 14, 12, 18, 74, 'sq', (t) => 5.4 * (1 - t) ** 1.25 + 1.5, (u, z, t) => (lat(u, z, t) ?? (at2(u, z) ? '#6d2f20' : null)));
    solid(s, 14, 12, 90, 10, 'sq', () => 3, (u, z) => (z < 1 || z > 9 ? '#d9d4ca' : '#4d5d6c'));
    solid(s, 14, 12, 100, 40, 'sq', (t) => 1.2 - t * 0.9, (u, z, t) => lat(u, z, t * 0.2) ?? '#7a3322');
    for (const [i, j] of [[14, 16.6], [18.6, 12]] as XY[]) {
      const q = s.q(i, j, 76);
      px(ctx, q.x - 5, q.y - 3, 10, 6, '#1f2a24');
      for (let m = 0; m < 4; m++) px(ctx, q.x - 4 + m * 2.2, q.y - 1.5, 1.5, 3.5, f % 2 ? '#8dff8a' : '#63e060');
    }
  });
  const w = '#e8eef5';
  const sn = ashlar('#e6edf4', 3, 3, 3);
  // a feudal castle carved from packed snow
  L.add(66, () => {
    shadow(s, 36, 12, 34, 26, 40, 0.16);
    solid(s, 53, 25, 0, 14, 'sq', (t) => 17 - t * 3, (u, z) => sn(u * 15 + 20, z), { sq: 0.76, ledge: '#f4f8fb' });
    const tier = (i: number, j: number, z: number, a: number, b: number, h: number, rh: number) => {
      block(s, i, j, z, a, b, h, facade({ mat: plaster(w, 2), h, step: 3.4, rows: [[2.5, h - 3]], w: 0.8, glass: '#b4c6d6', eave: 2 }));
      roof(s, i - 2, j - 2, z + h - 1, a + 4, b + 4, rh, '#eaf1f7', { kind: 'xie', curl: 3, ridge: '#d3deea', gable: '#cfdbe7' });
    };
    tier(41, 16, 14, 24, 18, 11, 9);
    tier(44, 18.5, 30, 18, 13, 9, 8);
    tier(47, 20.5, 44, 12, 9, 8, 9);
  });
  // a sitting bear and an owl shaped by the volunteers
  L.add(112, () => {
    solid(s, 84, 24, 0, 6, 'sq', () => 9, (u, z) => sn(u * 8 + 9, z), { ledge: '#f6fafd' });
    const q = s.q(84, 25, 6);
    sculpt(ctx, q.x, q.y, [[0, 12, 0, 22, 13, 10, 0], [-8, 4, -13, 2, 6, 5, 6], [8, 4, 13, 2, 6, 5, 6], [-9, 24, -12, 12, 4, 3.5, 7], [9, 24, 12, 12, 4, 3.5, 7], [0, 36, 0, 38, 9, 9, 3], [0, 34, 0, 34, 4.4, 4.4, 9], [-7, 45, -7, 46, 3, 3, 2], [7, 45, 7, 46, 3, 3, 2], [0, 36, 0, 36.4, 1.4, 1.4, 14, '#5f7488'], [-3.4, 39.6, -3.4, 39.8, 1, 1, 12, '#5f7488'], [3.4, 39.6, 3.4, 39.8, 1, 1, 12, '#5f7488']], w);
  });
  // the ice palace glowing blue
  L.add(146, () => {
    const c = f % 2 ? '#7cb8e6' : '#8fc6ee';
    const m = iceMat(c, 2);
    shadow(s, 92, 38, 28, 16, 20, 0.14);
    block(s, 92, 38, 0, 28, 16, 3, m, '#e6f6ff');
    block(s, 94, 40, 3, 24, 12, 17, (u, z, len) => {
      const d = bay(u, len, 4);
      return Math.abs(d) > 1.4 ? '#e2f4ff' : opening(d, z, 0.9, 2, 10, 1) ? '#4f8cc4' : m(u, z);
    }, '#d9f0ff');
    block(s, 93, 39, 20, 26, 14, 2.4, () => '#eaf8ff', '#f2fbff');
    solid(s, 106, 46, 22, 6, 'oct', () => 5.6, (u) => (Math.abs(u) > 0.7 ? '#e2f4ff' : c));
    cupola(s, 106, 46, 28, 5.8, 13, '#bfe2f8', { ribs: 14, tip: '#f2fbff' });
    for (const i of [94, 118]) solid(s, i, 52, 3, 30, 'oct', (t) => (t < 0.7 ? 1.8 : 2.1 * (1 - (t - 0.7) * 3.2)), (_u, z) => (Math.floor(z / 3) % 2 ? c : '#dff2ff'));
  });
  for (let k = 0; k < 12; k++) {
    const i = 26 + k * 9;
    const q = s.q(i, 5);
    L.add(i, () => snowPine(ctx, q.x, q.y, 24));
  }
  for (let k = 0; k < 7; k++) {
    const i = 8 + k * 18;
    const q = s.q(i, 58);
    L.add(i + 58, () => {
      px(ctx, q.x, q.y - 14, 1, 14, '#5a6068');
      ell(ctx, q.x + 0.5, q.y - 15, 4, 4, 'rgba(255,225,150,0.2)');
      ell(ctx, q.x + 0.5, q.y - 15, 1.6, 1.6, '#ffe9b0');
    });
  }
  crowd(s, 6, 58, 116, 24, 40, 71, ['#c8453a', '#2f3f55', '#3a78ae', '#d9902e', '#7a4f94', '#2f8a7a'], '#e4dfd4');
  flurry(ctx, f, 60);
}
/** Dark far bars seen through the lattice. */
const at2 = (u: number, z: number) => Math.abs(((z * 0.16 + u * 1.1 + 9) % 1) - 0.5) < 0.07;

function harbin(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => {
    // coloured light spilling over the snow
    const n = vn(k / 13, l / 13, 6);
    return j2(snowCol(k, l), n > 0.66 ? '#f0c8ea' : n < 0.32 ? '#bfe0f8' : null);
  });
  const glow = ['#5cbcf0', '#e874c4', '#74d88a', '#f0be5c', '#9a84ea'];
  const C = (k: number) => glow[(k + f) % 5];
  const ice = (i: number, j: number, z: number, a: number, b: number, h: number, k: number, step = 4, win = 1) =>
    block(s, i, j, z, a, b, h, (u, zz, len) => {
      const d = bay(u, len, step);
      const y = zz % 12;
      if (win && h > 8 && opening(d, y, step * 0.24, 3, 7.4, 2)) return shade(C(k + 1), 1.05);
      if (win && h > 8 && opening(d, y, step * 0.33, 2.4, 7.8, 2)) return '#f6fdff';
      if (y < 0.8 || zz > h - 1.2) return '#f6fdff';
      return iceMat(C(k), k)(u, zz);
    }, '#e9f7ff');
  const spire = (i: number, j: number, z: number, r: number, h: number, k: number) => {
    solid(s, i, j, z, h, 'oct', (t) => r * (1 - t) ** 1.1 + 0.15, (u, zz) => (Math.abs(u) > 0.84 || Math.floor(zz / 3) % 3 === 0 ? '#f4fcff' : shade(C(k), 1.1)));
    finial(s, i, j, z + h, 5, '#ffffff');
  };
  const turret = (i: number, j: number, h: number, r: number, k: number) => {
    solid(s, i, j, 0, h, 'oct', (t) => (t > 0.93 ? r * 1.22 : r), (u, z) => (Math.abs(u) < 0.34 && z % 11 > 4 && z % 11 < 8 ? '#f6fdff' : iceMat(C(k), k)(u * r + 9, z)));
    spire(i, j, h, r * 1.15, r * 5.4, k + 1);
  };
  // the great ice castle: gatehouse, curtain walls, a soaring stepped keep
  L.add(64, () => {
    shadow(s, 22, 8, 66, 28, 40, 0.12);
    turret(24, 11, 46, 4, 2);
    turret(88, 11, 46, 4, 3);
    ice(26, 10, 0, 60, 16, 26, 0, 5);
    ice(42, 9, 26, 28, 15, 24, 1, 4.6);
    ice(47, 11, 50, 18, 11, 22, 4, 4.4);
    for (const [i, j] of [[43, 23], [69, 23], [69, 10]] as XY[]) spire(i, j, 50, 2, 13, 2);
    solid(s, 56, 16.5, 72, 18, 'oct', () => 5, (u, z) => (Math.abs(u) < 0.36 && z > 4 && z < 13 ? '#f6fdff' : iceMat(C(3), 3)(u * 5 + 9, z)));
    spire(56, 16.5, 90, 5.8, 34, 0);
    turret(27, 28, 38, 4, 1);
    turret(85, 28, 38, 4, 0);
    // the gate arch
    block(s, 47, 26, 0, 18, 5, 24, (u, z, len) => {
      const d = u - len / 2;
      if (opening(d, z, 4, 0, 10, 2)) return shade(C(2), opening(d, z, 2.8, 0, 8, 2) ? 0.55 : 0.8);
      if (opening(d, z, 5, 0, 10.6, 2)) return '#f8feff';
      return iceMat(C(1), 5)(u, z);
    }, '#e9f7ff');
    merlons(s, 47, 26, 24, 18, 5, '#eefaff', 3, 2);
  });
  // a pagoda and an onion-domed church, both of ice
  L.add(150, () => {
    for (let t = 0; t < 4; t++) {
      const r = 6.4 - t * 1.1;
      solid(s, 110, 34, t * 12, 9, 'oct', () => r, (u, z) => (Math.abs(u) < 0.4 && z > 2 && z < 7 ? '#f6fdff' : iceMat(C(t), t)(u * 4 + 9, z)));
      solid(s, 110, 34, t * 12 + 9, 4, 'oct', (k) => (r + 2) * (1 - k * 0.36), (u, z) => (z < 1 ? shade(C(t + 1), 0.9) : Math.floor((u + 1) * 5) % 2 ? shade(C(t + 1), 1.15) : '#eefaff'));
    }
    spire(110, 34, 48, 3, 12, 1);
  });
  L.add(80, () => {
    ice(8, 42, 0, 15, 13, 20, 3, 4.6);
    cupola(s, 15.5, 48.5, 20, 5, 0.6, '#eefaff');
    solid(s, 15.5, 48.5, 20, 7, 'oct', () => 4.4, (u) => (Math.abs(u) < 0.5 ? '#f6fdff' : C(0)));
    cupola(s, 15.5, 48.5, 27, 4.6, 14, shade(C(2), 1.05), { bulge: 0.24, ribs: 12, tip: '#ffffff' });
    for (const [i, j] of [[9.5, 53.5], [21.5, 53.5], [21.5, 43.5]] as XY[]) cupola(s, i, j, 20, 1.6, 6, shade(C(4), 1.05), { bulge: 0.24, tip: '#ffffff' });
  });
  // the long ice slide
  L.add(116, () => {
    const Hs = (u: number) => 28 * (1 - u / 62) ** 1.3 + 1.5;
    block(s, 44, 50, 0, 62, 6, 32, (u, z, len) => (z > Hs(len === 62 ? u : 62) + 2 ? null : iceMat('#9fd4ee', 6)(u, z)), null);
    for (let u = 0; u < 62; u += 0.5) {
      const a = s.q(44 + u, 51, Hs(u));
      const b = s.q(44 + u, 55, Hs(u));
      line(ctx, a.x, a.y, b.x, b.y, Math.floor(u * 2) % 7 === 0 ? '#c4e6f6' : '#e6f6fd', 1);
    }
    for (let k = 0; k < 4; k++) {
      const u = (k * 15 + f * 6) % 58;
      const q = s.q(44 + u, 53, Hs(u) + 1);
      ell(ctx, q.x, q.y, 3.5, 1.4, pick(['#c8453a', '#e0b03a', '#3f9a5c', '#3f78ae'], k));
      person(ctx, q.x - 0.5, q.y + 1, pick(['#c8453a', '#e0b03a', '#3f9a5c', '#3f78ae'], k + 1), '#f0c8a0', '#2f3442');
    }
  });
  // ice lanterns
  for (let k = 0; k < 9; k++) {
    const i = 6 + k * 14;
    L.add(i + 66, () => {
      solid(s, i, 66, 0, 6, 'oct', () => 1.3, (u, z) => (z > 1 && z < 5 && Math.abs(u) < 0.6 ? C(k) : '#eefaff'));
      const q = s.q(i, 66, 4);
      ell(ctx, q.x, q.y, 6, 5, 'rgba(255,255,255,0.12)');
    });
  }
  crowd(s, 6, 62, 116, 20, 30, 72, ['#c8453a', '#2f3f55', '#3a78ae', '#d9902e', '#dfe6ec'], '#6a4a3a');
  flurry(ctx, f, 40);
}
/** Mix two colours evenly. */
const j2 = (a: string, b: string | null) => {
  if (!b) return a;
  const n = (c: string, k: number) => parseInt(c.slice(k, k + 2), 16);
  return '#' + [1, 3, 5].map((k) => Math.round((n(a, k) + n(b, k)) / 2).toString(16).padStart(2, '0')).join('');
};

export function ice(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    switch (style) {
      case 'jigokudani': return jigokudani(s);
      case 'sapporo': return sapporo(s);
      default: return harbin(s);
    }
  }, 2, 1);
}
