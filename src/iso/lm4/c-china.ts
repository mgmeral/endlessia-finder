/**
 * Part C, walled cities, water towns, cave temples and clan houses: Hue, Intramuros, Galle, Xi'an,
 * the canals and lakes of China and Taiwan, Hongyadong, Longmen, Mogao, Ajanta, Shaolin, tulou.
 */
import { h2, px } from '../raster';
import { ell, line, poly, type LandmarkSprite, type Params } from '../landmarkProps';
import {
  SA, SB, SKIN, area, ashlar, backRange, bay, beast, bike, block, brick, bumps, bush, cells, cliff, crowd, cupola, cutTop, facade, fbm, field, finial,
  gableHouse, hall, highrise, humpBridge, lantern, lanternString, lotus, merlons, mud, nz, opening, pagoda, palm, pave, person, pick, pine, planks, plaster,
  poplar, ramp, rocky, roof, sandy, scene, shade, sculpt, shadow, shoreD, skiff, skyline, solid, st, tree, tuktuk, turf, vn, wat, wheel, willow, type Limb, type Mat, type Paint, type Sc, type XY, still, crags, teeth,
} from './c-kit';


// ================================================================= city walls and forts

function hue(s: Sc) {
  const { ctx, f, L } = s;
  const moat = (k: number, l: number) => l > 58 && l < 70 && Math.abs(k - 50) > 4;
  cells(s, 0, 0, SA, SB, (k, l) => (moat(k, l) ? (l < 59.5 || l > 68.5 ? nz('#a59b86', k, l) : wat('#4f7f70', k, l, f)) : Math.abs(k - 50) < 5 || (l > 34 && l < 57 && k > 4 && k < 100) ? pave('#b7a68c', k, l, 4, 4) : turf('#79a350', k, l)));
  lotus(s, 0, 60, 128, 8, 420, (i, j) => moat(i, j) && moat(i + 2, j));
  const gold = '#e2ae3a';
  const green = '#5a8f62';
  // Ngo Mon, the Meridian Gate: a U of brick and stone, five gateways, the Belvedere of the Five Phoenixes on top
  const m = brick('#96755c', 3);
  const base: Paint = (u, z, len, face) => {
    if (z > 26.5) return z > 28 ? '#cdbfa2' : '#a08d72';
    if (z < 4) return ashlar('#a99c86', 2)(u, z);
    if (!face && len > 60) for (const [c, w, h] of [[len / 2, 3, 13], [len / 2 - 11, 2.4, 11], [len / 2 + 11, 2.4, 11]] as [number, number, number][]) {
      if (opening(u - c, z, w, 0, h, 1)) return '#2a1d15';
      if (opening(u - c, z, w + 0.7, 0, h + 0.6, 1)) return '#d6c8aa';
    }
    return m(u, z);
  };
  L.add(66, () => {
    shadow(s, 6, 14, 90, 26, 30);
    block(s, 6, 14, 0, 90, 22, 30, base, '#b8a888');
    block(s, 6, 14, 30, 90, 22, 3, (u, z) => (z > 2 || u % 1.6 < 1 ? '#d2c19c' : null));
    hall(s, 28, 17, 30, 46, 15, 13, '#c9a45a', gold, 9, 3, '#6f2a1c', '#a23122', { hem: '#d28f2a' });
    hall(s, 36, 20, 50, 30, 10, 9, '#c9a45a', gold, 8, 3, '#6f2a1c', '#a23122', { hem: '#d28f2a' });
  });
  L.add(80, () => {
    for (const i of [6, 78]) {
      block(s, i, 36, 0, 18, 14, 30, base, '#b8a888');
      block(s, i, 36, 30, 18, 14, 3, (u, z) => (z > 2 || u % 1.6 < 1 ? '#d2c19c' : null));
      hall(s, i + 2.5, 18, 30, 13, 14, 10, '#c9a45a', green, 7, 2, '#6f2a1c', '#a23122');
      hall(s, i + 2.5, 35, 30, 13, 12, 11, '#c9a45a', green, 8, 2.5, '#6f2a1c', '#a23122');
    }
  });
  // the flag tower: three brick terraces and a very tall mast
  L.add(36, () => {
    for (let k = 0; k < 3; k++) {
      block(s, 104 + k * 3, 4 + k * 3, k * 8, 22 - k * 6, 22 - k * 6, 8, (u, z) => (z > 7 ? '#cdbfa2' : m(u, z)), '#b8a888');
      block(s, 104 + k * 3, 4 + k * 3, k * 8 + 8, 22 - k * 6, 22 - k * 6, 2, (u, z) => (z > 1.4 || u % 1.2 < 0.6 ? '#cdbfa2' : null));
    }
    const q = s.q(115, 15, 24);
    px(ctx, q.x - 0.5, q.y - 74, 1.5, 74, '#d8d5cc');
    for (let x = 0; x < 20; x++) {
      const w = Math.sin(x / 3 + f * 2) * 0.8;
      px(ctx, q.x + 1 + x, q.y - 73 + w, 1, 13, Math.sin(x / 3 + f * 2) > 0 ? '#d5291f' : '#bd231b');
    }
    poly(ctx, [[q.x + 7, q.y - 66], [q.x + 14, q.y - 66], [q.x + 8.4, q.y - 62.4]], '#ffdc2e');
    poly(ctx, [[q.x + 10.5, q.y - 70.4], [q.x + 12.7, q.y - 62.4], [q.x + 8.8, q.y - 64.6]], '#ffdc2e');
  });
  for (let k = 0; k < 7; k++) {
    const i = [2, 118, 124, 108, 14, 86, 120][k];
    const j = [6, 40, 52, 50, 76, 76, 76][k];
    const q = s.q(i, j);
    L.add(i + j, () => tree(ctx, q.x, q.y, 8 + (k % 3), '#4f8a3a'));
  }
  crowd(s, 26, 42, 50, 14, 9, 80, ['#f1f0ea', '#b8432f', '#2f4a68', '#e0b83a'], 'cone');
  crowd(s, 8, 72, 112, 10, 16, 81, ['#f1f0ea', '#b8432f', '#2f4a68', '#e0b83a'], 'cone');
}

function intramuros(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (l > 58 && l < 72 ? pave('#8b8378', k, l, 2, 2) : pave('#a89e8e', k, l, 4, 4)));
  const tuff = ashlar('#8d8168', 5, 3, 3.4);
  const mossy: Mat = (u, z) => (vn(u / 3, z / 6, 4) > 0.72 ? '#6f7a4c' : tuff(u, z));
  // the walls of volcanic tuff, grassed on top, with a bastion and the carved gate of Fort Santiago
  L.add(14, () => {
    block(s, 0, 2, 0, 128, 9, 22, (u, z) => mossy(u, z), (u, v) => turf('#7d9a4c', u, v));
    merlons(s, 0, 2, 22, 128, 9, '#8d8168', 4, 5, 0.4);
  });
  L.add(26, () => {
    shadow(s, 88, 4, 34, 18, 26);
    block(s, 88, 4, 0, 34, 18, 26, (u, z, len, face) => {
      const d = u - len / 2;
      if (face) return z > 24 ? '#a89a7c' : mossy(u, z);
      if (opening(d, z, 2.4, 0, 9, 1)) return '#231a14';
      if (opening(d, z, 3.2, 0, 9.6, 1)) return '#c6b999';
      if (Math.abs(d) < 7 && z < 25) {
        if (Math.abs(Math.abs(d) - 5.8) < 0.7 || Math.abs(Math.abs(d) - 4.2) < 0.4) return u % 0.5 < 0.25 ? '#d2c5a6' : '#bfb190';
        if (z > 13.4 && z < 15) return '#d8ccae';
        // carved panel of Saint James on his horse
        if (Math.abs(d) < 2.8 && z > 16) return (d * 0.7) ** 2 + ((z - 20) / 3) ** 2 < 1 ? '#8f8064' : '#cabd9c';
        return '#b8ab8b';
      }
      return z > 24 ? '#a89a7c' : mossy(u, z);
    }, (u, v) => turf('#7d9a4c', u, v));
    block(s, 98, 21.4, 26, 14, 1, 9, cutTop((u, z, len) => (opening(u - len / 2, z, 1, 1, 4, 1) ? '#5a4c38' : '#c6b999'), (u, len) => 8 - Math.abs(u - len / 2) * 0.9, '#ddd2b6'), null);
    merlons(s, 88, 4, 26, 34, 18, '#8d8168', 4, 5, 0.4);
  });
  // San Agustin: twin-storeyed Renaissance front with paired columns, one bell tower left standing
  L.add(62, () => {
    const c = '#cdbc98';
    const m = plaster(c, 4);
    shadow(s, 18, 16, 24, 28, 34);
    block(s, 18, 16, 0, 22, 26, 26, facade({ mat: m, h: 26, step: 6, rows: [[15, 20]], w: 1, kind: 1, glass: '#4a4238', frame: '#e6dac0', eave: 2, pil: '#dccba8' }));
    roof(s, 17, 15, 25, 24, 27, 10, '#9a5a40', { kind: 'gable', along: 'j', gable: c });
    const front: Paint = (u, z, len) => {
      const d = u - len / 2;
      const a = Math.abs(d);
      if (opening(d, z, 1.9, 0, 8, 1)) return a < 0.2 ? '#2a1a12' : '#5f3a24';
      if (opening(d, z, 2.7, 0, 9, 1)) return '#e8dcc0';
      if (z > 34 && Math.hypot(d * 2, z - 38) < 2.4) return '#4a4238';
      for (const y of [14, 28]) if (z > y && z < y + 1.6) return z > y + 0.8 ? '#efe4ca' : '#a8966f';
      if (z < 28) for (const x of [3.6, 5, 9, 10.4]) if (Math.abs(a - x) < 0.5) return a > x ? '#efe3c6' : '#c8b68f';
      if (a > 6 && a < 8 && ((z > 3.5 && z < 9) || (z > 18 && z < 23.5))) return '#4a4238';
      if (a < 1.5 && z > 18 && z < 24) return '#4a4238';
      return m(u, z);
    };
    block(s, 17, 42, 0, 24, 1.8, 48, cutTop(front, (u, len) => {
      const a = Math.abs(u - len / 2);
      return a < 7 ? 46 - a * 1.5 : 30;
    }, '#efe4ca'), null);
    finial(s, 29, 43, 45, 6, '#5a4a38');
    block(s, 9, 36, 0, 8, 8, 58, facade({ mat: m, h: 58, step: 8, rows: [[18, 23], [32, 38], [46, 52]], w: 1.2, kind: 1, glass: '#2f261e', frame: '#e8dcc0', belts: [14.5, 28.5, 42], cornice: [1.6, '#e8dcc0'], base: [3, '#a8966f'] }));
    solid(s, 13, 40, 58, 4, 'oct', () => 3.2, (u) => (Math.abs(u) < 0.45 ? '#2f261e' : c));
    cupola(s, 13, 40, 62, 3.4, 8, '#a8715a', { ribs: 8, tip: '#5a4a38' });
  });
  // bahay na bato: stone below, sliding capiz-shell windows above
  for (let k = 0; k < 3; k++) {
    const i = 50 + k * 25;
    L.add(i + 46, () => {
      const wood = pick(['#8a5a3a', '#5f7f6f', '#7a4a36'], k);
      shadow(s, i, 34, 21, 14, 22);
      block(s, i, 34, 0, 21, 14, 11, facade({ mat: ashlar('#b5a688', k, 2.6), h: 11, step: 5, rows: [[4, 7.5]], w: 0.8, glass: '#2f2a24', frame: '#d6c9aa', door: [1.4, 8, '#4a2f1e', 1] }));
      block(s, i - 1, 33, 11, 23, 16, 11, (u, z, len) => {
        if (z < 1.2 || z > 9.6) return shade(wood, 1.15);
        const d = bay(u, len, 3.8);
        if (Math.abs(d) > 1.6) return wood;
        if (z < 3.6) return u % 0.6 < 0.3 ? '#d9c9a6' : shade(wood, 0.6);
        return Math.floor(u * 2) % 2 === 0 || Math.floor(z) % 2 === 0 ? '#efe9d8' : '#cfc6b0';
      });
      roof(s, i - 2.4, 31.6, 21.4, 25.8, 18.8, 8, '#a05a42', { kind: 'hip' });
    });
  }
  // kalesas and gas lamps along the cobbles
  for (let k = 0; k < 2; k++) {
    const q = s.q(34 + k * 50 + (f % 2) * 2, 65);
    L.add(q.y - s.gy, () => {
      beast(ctx, q.x + 7, q.y + 3, 'horse', 1);
      wheel(ctx, q.x - 6, q.y - 5, 3.2);
      block({ ctx, gx: q.x - 3, gy: q.y }, -2.6, -3, 3, 5, 3.4, 4, () => pick(['#a8322a', '#2f5a48'], k), '#4a2a20');
      block({ ctx, gx: q.x - 3, gy: q.y }, -2.6, -3, 11, 4.4, 3.4, 1.4, () => '#26262a', '#3a3a40');
      wheel(ctx, q.x - 4, q.y - 0.5, 3.4);
      person(ctx, q.x - 1, q.y - 6, '#f1efe6', '#a8704a', '#d8c27a');
    });
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(8 + k * 23, 57);
    L.add(q.y - s.gy, () => {
      px(ctx, q.x, q.y - 17, 1, 17, '#2d3034');
      px(ctx, q.x - 1, q.y - 20.5, 3, 3.5, f % 2 ? '#ffe39a' : '#f6d27a');
      px(ctx, q.x - 1.5, q.y - 21.5, 4, 1, '#2d3034');
    });
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(4 + k * 24, 78);
    L.add(q.y - s.gy, () => (k % 2 ? palm(ctx, q.x, q.y, 20, 3) : tree(ctx, q.x, q.y, 8, '#4f8a3a')));
  }
  crowd(s, 6, 50, 114, 30, 22, 82);
}

function galle(s: Sc) {
  const { ctx, f, L } = s;
  const shore = (k: number, l: number) => Math.min(l - 5, 116 - k) + (vn(k / 3, l / 3, 3) - 0.5) * 3;
  cells(s, 0, 0, SA, SB, (k, l) => {
    const e = shore(k, l);
    return e < -3 ? wat('#2b86b0', k, l, f) : e < -0.5 ? wat('#5fb8c0', k, l, f) : e < 0.8 ? ((k + l + f) % 4 < 2 ? '#f4fbfb' : '#b8e0e0') : l > 60 && l < 68 && k < 104 ? pave('#b3a690', k, l, 4, 4) : turf(l > 18 && l < 58 && k < 100 ? '#7bb04c' : '#6f9f48', k, l);
  });
  const coral = ashlar('#a89c84', 4, 2.4, 2.8);
  const rampart = (i: number, j: number, a: number, b: number, h: number) =>
    block(s, i, j, 0, a, b, h, (u, z) => (z > h - 1.6 ? '#c8bca2' : vn(u / 2.4, z / 5, 7) > 0.74 ? '#75704f' : coral(u, z)), (u, v) => (Math.abs(v - b / 2) < 0.8 && a > b ? '#c2b28c' : Math.abs(u - a / 2) < 0.8 && b > a ? '#c2b28c' : turf('#7fae4c', u, v)));
  L.add(12, () => rampart(0, 6, 104, 9, 13));
  L.add(100, () => rampart(100, 14, 11, 62, 13));
  L.add(28, () => rampart(96, 4, 19, 19, 15));
  L.add(168, () => rampart(97, 68, 17, 14, 15));
  // the lighthouse at Point Utrecht among its palms
  L.add(34, () => {
    solid(s, 106, 13, 15, 52, 'round', (t) => 3 - t * 0.9 + (t > 0.93 ? 0.9 : 0), (az, z) => (Math.abs(az - 0.12) < 0.03 && z % 15 > 9 && z % 15 < 12 ? '#4a555e' : z > 48 ? '#dcdad2' : '#f5f4ee'));
    solid(s, 106, 13, 67, 6, 'oct', () => 1.6, (u) => (Math.abs(u) > 0.8 ? '#3a3f46' : f % 2 ? '#fff2a8' : '#cfe0e6'));
    cupola(s, 106, 13, 73, 2, 4, '#3a3f46', { tip: '#3a3f46' });
  });
  for (let k = 0; k < 4; k++) {
    const q = s.q(98 + k * 5, 9 + (k % 2) * 11, 15);
    L.add(30 + k, () => palm(ctx, q.x, q.y, 18, k % 2 ? 3 : -3));
  }
  // the Dutch Reformed church with its scrolled gable, and the white Meeran mosque
  L.add(56, () => {
    const w = '#efebdf';
    shadow(s, 14, 18, 18, 22, 22);
    block(s, 14, 18, 0, 17, 22, 18, facade({ mat: plaster(w, 2), h: 18, step: 5.5, rows: [[5, 12]], w: 1.1, kind: 1, glass: '#55626c', frame: '#ffffff', base: [1.5, '#c6bda8'], eave: 2 }));
    roof(s, 13, 17, 17, 19, 23, 10, '#a86a50', { kind: 'gable', along: 'j', gable: w });
    block(s, 13.6, 40, 0, 17.8, 1.4, 36, cutTop((u, z, len) => {
      const d = u - len / 2;
      return opening(d, z, 1.6, 0, 7, 1) ? '#6a4630' : opening(d, z, 1.3, 13, 19, 1) || opening(Math.abs(d) - 5.4, z, 1, 6, 12, 1) ? '#55626c' : Math.abs(z - 11) < 0.5 || Math.abs(z - 23) < 0.5 ? '#cfc8b4' : plaster(w, 2)(u, z);
    }, (u, len) => {
      const a = Math.abs(u - len / 2);
      return a < 3 ? 34 - a * a * 0.3 : a < 5 ? 29 - (a - 3) * 2 : 22 + Math.sin(a * 1.6) * 1.4;
    }, '#ffffff'), null);
  });
  L.add(84, () => {
    const w = '#f6f4ec';
    shadow(s, 44, 22, 22, 18, 22);
    block(s, 44, 22, 0, 22, 18, 18, facade({ mat: plaster(w, 6), h: 18, step: 4, rows: [[3, 8], [12, 15]], w: 0.9, kind: 1, glass: '#6f8490', frame: '#ffffff', belts: [10], cornice: [1.6, '#ffffff'], door: [1.3, 8, '#5a3a28', 1] }), '#dedbd0');
    for (const i of [46, 64]) {
      block(s, i - 2.4, 37.6, 18, 4.8, 3, 13, facade({ mat: plaster(w, 7), h: 13, step: 5, rows: [[4, 8]], w: 0.9, kind: 1, glass: '#6f8490', cornice: [1, '#ffffff'] }), w);
      cupola(s, i, 39, 31, 1.9, 5, w, { bulge: 0.2, tip: '#c8a83a' });
    }
    cupola(s, 55, 30, 18, 4.4, 9, w, { ribs: 12, bulge: 0.12, tip: '#c8a83a' });
  });
  for (let k = 0; k < 3; k++) L.add(76 + k * 4 + 36, () => {
    const i = 72 + k * 9;
    gableHouse(s, i, 20 + k * 2, 0, 8, 12, 11, pick(['#e2c58a', '#d99f86', '#cfd8c8'], k), '#a5664a', '#4a5a5a');
  });
  // cricket on the green
  cells(s, 34, 50, 26, 3, (k, l) => nz('#d6c48e', k, l));
  for (const i of [36, 57]) for (let m = 0; m < 3; m++) {
    const q = s.q(i, 51 + m * 0.5);
    px(ctx, q.x, q.y - 4, 0.5, 4, '#e6d2a0');
  }
  for (let k = 0; k < 11; k++) {
    const i = [37, 56, 46, 28, 70, 60, 34, 44, 74, 22, 52][k];
    const j = [52, 51, 46, 48, 52, 44, 57, 57, 46, 54, 56][k];
    const q = s.q(i, j);
    L.add(i + j, () => {
      person(ctx, q.x, q.y, '#f7f6f0', pick(SKIN, k), k < 2 ? '#2f4a7a' : '#f7f6f0');
      if (k === 0) line(ctx, q.x + 2, q.y - 4, q.x + 4, q.y - 0.5, '#d8b070', 1);
    });
  }
  for (let k = 0; k < 4; k++) {
    const q = s.q(14 + k * 24 + (f % 2), 64);
    L.add(q.y - s.gy, () => tuktuk(ctx, q.x, q.y, pick(['#2f9a5a', '#b8322a', '#e0b32e', '#2f76b8'], k)));
  }
  for (let k = 0; k < 6; k++) {
    const q = s.q(6 + k * 17, 76);
    L.add(q.y - s.gy, () => (k % 2 ? palm(ctx, q.x, q.y, 20, 3) : tree(ctx, q.x, q.y, 9, '#4a8a3c')));
  }
  crowd(s, 6, 68, 88, 12, 12, 83);
}

function xian(s: Sc) {
  const { ctx, f, L } = s;
  cells(s, 0, 0, SA, SB, (k, l) => (l > 53 && l < 63 ? wat('#5a8582', k, l, f) : l > 51 && l < 65 ? nz('#b3a894', k, l) : l < 14 ? pave('#a99f8d', k, l, 4, 4) : l > 72 ? pave('#b8ac98', k, l, 4, 4) : turf('#7f9a55', k, l)));
  const m = brick('#7f7a72', 4);
  const wall: Paint = (u, z) => (z < 2 ? '#8f887c' : vn(u * 1.2, 2, 5) > 0.8 && z < 26 ? shade(m(u, z), 0.88) : m(u, z));
  // old houses inside the walls
  for (let k = 0; k < 7; k++) L.add(k * 18 + 6, () => gableHouse(s, 2 + k * 18, 2, 0, 15, 9, 24 + (k % 3) * 4, '#a89a88', '#5a5f62', '#3f352c'));
  L.add(60, () => {
    shadow(s, 0, 22, 128, 20, 30);
    block(s, 0, 20, 0, 128, 20, 30, wall, (u, v) => pave('#a59e92', u * 2, v * 2, 3, 3));
    merlons(s, 0, 20, 30, 128, 0.8, '#8a847a', 3, 3, 0.3);
    // bicycles and strollers on the broad wall walk
    for (let k = 0; k < 8; k++) {
      const i = (6 + k * 17 + f * 3) % 126;
      if (i > 42 && i < 88) continue;
      const q = s.q(i, 27 + (k % 3) * 3, 30);
      if (k % 3) bike(ctx, q.x, q.y, pick(['#c8453a', '#3a78ae', '#e0b83a'], k), '#f0eee6');
      else person(ctx, q.x, q.y, pick(['#c8453a', '#3a78ae', '#e0b83a'], k), '#f0c8a0');
    }
    for (let k = 0; k < 6; k++) block(s, 4 + k * 22.4, 40, 0, 7, 5, 30, wall, '#a59e92');
    // outer parapet, stepping out round the ramparts
    block(s, 0, 39.4, 30, 128, 0.8, 5, (u, z) => (z < 3 || u % 2.4 < 1.6 ? (z > 4.4 ? '#a8a194' : m(u, z)) : null));
    for (let k = 0; k < 6; k++) merlons(s, 4 + k * 22.4, 40, 30, 7, 5, '#8a847a', 5, 2.4, 0.33);
  });
  // Yongning Gate: arch, and the three-eaved gate tower
  L.add(86, () => {
    block(s, 52, 38, 0, 26, 7.4, 31, (u, z, len, face) => {
      const d = u - len / 2;
      if (!face && opening(d, z, 3, 0, 11, 1)) return Math.abs(d) < 0.2 ? '#1c120c' : '#4a2a1c';
      if (!face && opening(d, z, 3.9, 0, 11.4, 1)) return '#a8a194';
      if (!face && z > 23 && z < 27 && Math.abs(d) < 4) return '#2a3a5a';
      return wall(u, z, len, face);
    }, '#a59e92');
    merlons(s, 52, 38, 31, 26, 7.4, '#8a847a', 4, 2.4, 0.33);
    const red = '#9a3a28';
    hall(s, 46, 22, 30, 38, 15, 13, '#b8543a', '#59635f', 7, 3, '#4a2a18', red, { kind: 'hip' });
    hall(s, 49, 24, 47, 32, 11, 9, '#b8543a', '#59635f', 6, 3, '#4a2a18', red, { kind: 'hip' });
    hall(s, 51, 25, 60, 28, 9, 9, '#b8543a', '#59635f', 9, 3, '#4a2a18', red);
  });
  for (let k = 1; k < 16; k++) {
    const i = 3 + k * 8;
    const q = s.q(i, 45.4, 28);
    L.add(92, () => (i > 48 && i < 82 ? null : lantern(ctx, q.x, q.y, '#d8402f', (k + f) % 5 !== 0)));
  }
  block(s, 60, 47, 0, 10, 18, 3, (u, z) => ashlar('#b8ae9a', 2)(u, z), (u, v) => (u < 0.8 || u > 9.2 ? '#d8d0be' : pave('#b3a894', u * 2, v * 2, 3, 3)));
  for (let k = 0; k < 9; k++) {
    if (k === 4) continue;
    const q = s.q(3 + k * 15, 67);
    L.add(q.y - s.gy, () => willow(ctx, q.x, q.y, 15));
  }
  crowd(s, 6, 70, 114, 13, 20, 84);
}

export function fortWall(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    switch (style) {
      case 'hue': return hue(s);
      case 'intramuros': return intramuros(s);
      case 'galle': return galle(s);
      default: return xian(s);
    }
  }, 2, 1);
}

// ================================================================= Chinese water towns and lakes

/** Jiangnan house: white limewash between stepped 'horse-head' gables, dark timber shopfront, black tiles. */
function whiteHouse(s: Sc, i: number, j: number, a: number, b: number, h: number, k: number) {
  const w = '#e9e6dc';
  const m = plaster(w, k);
  const wood = '#6a4a34';
  shadow(s, i, j, a, b, h);
  block(s, i, j, 0, a, b, h, (u, z, len, face) => {
    if (face) return m(u, z);
    if (z < h * 0.48 || k % 3 === 0) {
      const d = bay(u, len, 2.8);
      if (Math.abs(d) > 1.15 || z % (h * 0.48) < 0.8) return shade(wood, 0.8);
      if (z % (h * 0.48) < 3) return Math.floor(u * 3) % 2 ? wood : shade(wood, 0.88);
      return Math.floor(u * 4) % 2 === 0 || Math.floor(z * 2) % 3 === 0 ? shade(wood, 1.1) : k % 2 ? '#d8b878' : '#3a2e26';
    }
    const d = bay(u, len, 4.4);
    return Math.abs(d) < 1 && z > h * 0.6 && z < h - 3 ? (Math.floor(u * 4) % 2 ? wood : '#2f2822') : m(u, z);
  });
  roof(s, i - 0.3, j - 1.2, h - 1, a + 0.6, b + 2.4, b * 0.42 + 2, '#4b5054', { kind: 'gable', along: 'i', gable: w });
  // the fire gable rising over the roof in steps
  if (k % 2 === 0) block(s, i + a, j - 0.6, 0, 0.9, b + 1.2, h + b * 0.5 + 4, cutTop((u, z) => m(u, z), (u, len) => h + 1 + Math.floor((1 - Math.abs(u - len / 2) / (len / 2)) * 2.99) * (b * 0.22), '#3f4448'), null);
}

function wuzhen(s: Sc) {
  const { ctx, f, L } = s;
  const canal = (l: number) => l > 40 && l < 58;
  cells(s, 0, 0, SA, SB, (k, l) => (canal(l) ? wat('#55756c', k, l, f) : l > 38 && l < 60 ? nz('#a39c8c', k, l) : pave('#9b958a', k, l, 5, 2)));
  for (let k = 0; k < 7; k++) {
    L.add(2 + k * 18 + 10, () => whiteHouse(s, 1 + k * 18.2, 3, 16, 14, 26 + (k % 3) * 4, k + 1));
    L.add(2 + k * 18 + 36, () => {
      const i = 1 + k * 18.2;
      if (k === 3) return;
      whiteHouse(s, i, 22, 16.6, 16, 17 + (k % 2) * 5, k);
      // timber water-galleries on stone posts over the canal
      for (let m = 0; m < 5; m++) px(ctx, s.q(i + 1 + m * 3.6, 42).x, s.q(i + 1 + m * 3.6, 42).y - 5, 1, 7, '#8f897c');
      block(s, i, 38, 5, 16, 4, 9, (u, z, len) => (z < 1 || z > 8 ? '#4f3828' : z < 3.6 ? (u % 0.8 < 0.4 ? '#7a5840' : '#5a4030') : Math.abs(bay(u, len, 3.2)) > 1.3 ? '#5a4030' : (k + Math.floor(u / 3.2) + f) % 3 ? '#3a2e26' : '#d9b36a'));
      roof(s, i - 0.4, 37, 13.4, 16.8, 5.8, 3.4, '#4b5054', { kind: 'gable', along: 'i' });
    });
  }
  L.add(108, () => humpBridge(s, 57, 38, 60, 8, 13, '#b9b3a4'));
  for (let k = 0; k < 4; k++) {
    const i = [14, 38, 84, 108][k];
    const j = 49 + (k % 2) * 3;
    const q = s.q(i, j);
    L.add(i + j, () => {
      skiff(ctx, q.x, q.y, 12, '#4a382a', f + k);
      // black-felt barrel canopy
      for (let u = -5; u <= 5; u += 0.5) for (let a = 0; a <= 12; a++) {
        const t = (a / 12) * Math.PI;
        px(ctx, q.x + u * 0.94 - Math.cos(t) * -3, q.y + u * 0.47 + Math.cos(t) * -1.4 - 2 - Math.sin(t) * 4.6, 0.5, 1, Math.floor(u) % 3 === 0 ? '#3a3a3c' : a > 7 ? '#2c2c2e' : '#1f1f22');
      }
      person(ctx, q.x + 9, q.y + 3, '#3f5a78', '#e0b48a', 'cone');
      line(ctx, q.x + 11, q.y - 1, q.x + 16, q.y + 9, '#8a6a44', 0.5);
    });
  }
  const a = s.q(2, 38.6, 13);
  const b = s.q(54, 38.6, 13);
  L.add(100, () => lanternString(ctx, a.x, a.y, b.x, b.y, 9, '#d8402f', f));
  const a2 = s.q(74, 42, 13);
  const b2 = s.q(126, 42, 13);
  L.add(170, () => lanternString(ctx, a2.x, a2.y, b2.x, b2.y, 9, '#d8402f', f));
  // near quay: willows, moored boats, two low teahouses
  L.add(82, () => whiteHouse(s, 3, 66, 18, 12, 12, 3));
  L.add(182, () => whiteHouse(s, 100, 66, 20, 12, 12, 6));
  for (let k = 0; k < 5; k++) {
    const q = s.q(28 + k * 16, 62);
    L.add(q.y - s.gy, () => willow(ctx, q.x, q.y, 15));
  }
  crowd(s, 24, 62, 74, 18, 18, 91);
}

/** Taihu scholar's rock: a tall eroded limestone full of holes. */
function taihu(s: Sc, i: number, j: number, h: number, seed: number, c = '#a9a89f') {
  shadow(s, i - 1.5, j - 1.5, 3, 3, h * 0.5);
  solid(s, i, j, 0, h, 'round', (t) => (h / 9) * (0.75 + 0.7 * vn(t * 5, seed, seed) - 0.35 * t), (az, z) => {
    const n = vn(az * 14 + seed, z / 3.4, seed);
    return n > 0.74 ? '#4c4c48' : shade(c, 0.76 + n * 0.5);
  }, { ledge: shade(c, 1.1) });
}
/** Open garden pavilion with a high curling roof. */
function kiosk(s: Sc, i: number, j: number, z: number, r: number, roofC: string, red = '#7a3427') {
  solid(s, i, j, z, 2.4, 'oct', () => r + 0.8, (u, zz) => ashlar('#bdb7a8', 2, 1.6)(u * r, zz), { ledge: '#cfc9bb' });
  solid(s, i, j, z + 2.4, 11, 'oct', () => r * 0.86, (u, zz) => (Math.abs(u) > 0.84 ? red : zz < 3 ? (Math.floor(u * 9 + 20) % 2 ? red : '#4a3a30') : zz > 9 ? shade(red, 1.2) : '#3f4a42'));
  solid(s, i, j, z + 13, 10, 'oct', (t) => (r + 1.8) * (1 - t) ** 1.7 + 0.12, (u, zz) => (Math.abs(u) > 0.9 ? shade(roofC, 0.7) : Math.floor((u + 1) * r * 1.4) % 2 ? shade(roofC, 1.12) : shade(roofC, 0.86)));
  finial(s, i, j, z + 23, 4, '#8a8f92');
}
function suzhou(s: Sc) {
  const { ctx, f, L } = s;
  const inPond = (i: number, j: number) => shoreD(i, j, 66, 48, 41, 18, 3) < 0.94;
  cells(s, 0, 0, SA, SB, (k, l) => {
    const v = (k * 3 + l) % 7;
    return vn(k / 9, l / 9, 4) > 0.6 ? turf('#6f9248', k, l) : nz(v === 0 ? '#b8b2a2' : v < 3 ? '#9a9588' : '#a8a294', k, l);
  });
  area(s, 66, 48, 41, 18, (k, l, d) => (d > 0.94 ? nz(h2(k, l) % 3 ? '#a9a394' : '#8d887b', k, l) : wat('#4f7d6a', k, l, f)), 3);
  lotus(s, 24, 30, 84, 38, 330, inPond);
  const dark = '#454a4e';
  const wall: Paint = (u, z, len) => {
    if (len > 100) {
      if (Math.hypot((u - 34) * 2.1, z - 9.5) < 7.6) return Math.hypot((u - 34) * 2.1, z - 9.5) > 6.6 ? '#7f7d74' : vn(u, z / 2, 3) > 0.5 ? '#6f9a50' : '#4a7a40';
      const d = bay(u, len, 11);
      if (u > 48 && Math.abs(d) < 1.8 && z > 8 && z < 15.5) return Math.abs(d) > 1.5 || z < 8.7 || z > 14.8 ? '#77756c' : (Math.floor(u * 2 + z / 2) + Math.floor(u * 2 - z / 2 + 40)) % 3 === 0 ? '#8d8b80' : '#4f6a48';
    }
    return plaster('#efece2', 3)(u, z);
  };
  L.add(4, () => {
    block(s, 0, 3, 0, 128, 1.6, 22, wall);
    roof(s, -0.4, 1.8, 21, 128.8, 4, 3, dark, { kind: 'gable', along: 'i' });
    block(s, 0, 3, 0, 1.6, 80, 22, wall);
    roof(s, -1.2, 3, 21, 4, 81, 3, dark, { kind: 'gable', along: 'j' });
  });
  // covered corridor along the wall
  L.add(60, () => {
    block(s, 76, 7, 0, 48, 6, 1.6, () => '#a8a294', '#c2bcae');
    for (let k = 0; k <= 12; k++) for (const j of [8, 12.4]) px(ctx, s.q(77 + k * 3.8, j).x, s.q(77 + k * 3.8, j).y - 12, 1, 11, '#7a3427');
    block(s, 76.6, 12.2, 1.6, 47, 0.4, 3, (u, z) => (z > 2.4 || u % 0.8 < 0.3 ? '#8a4432' : null));
    block(s, 76.6, 12.2, 10, 47, 0.4, 1.6, (u) => (Math.floor(u * 2) % 2 ? '#8a4432' : '#5a2a1e'));
    roof(s, 75.4, 6, 11, 49.4, 8, 4, dark, { kind: 'gable', along: 'i' });
  });
  // the Hall of Distant Fragrance and garden kiosks
  L.add(54, () => {
    block(s, 14, 16, 0, 34, 18, 2.4, (u, z) => ashlar('#bdb7a8', 2, 1.6)(u, z), '#cfc9bb');
    hall(s, 18, 18, 2.4, 25, 12, 12, '#d9c9a8', dark, 9, 3, '#3f3a30', '#6f2f22');
  });
  L.add(128, () => kiosk(s, 108, 24, 0, 5, dark));
  L.add(116, () => kiosk(s, 76, 44, 0.5, 4, dark));
  // zig-zag bridge of stone slabs
  const pts: XY[] = [[28, 52], [38, 46], [46, 54], [56, 47], [64, 55], [74, 50]];
  for (let k = 0; k < pts.length - 1; k++) L.add(pts[k][0] + pts[k][1] + 3, () => {
    const [i0, j0] = pts[k];
    const [i1, j1] = pts[k + 1];
    const n = 40;
    for (let t = 0; t <= n; t++) {
      const q = s.q(i0 + ((i1 - i0) * t) / n, j0 + ((j1 - j0) * t) / n, 2.5);
      px(ctx, q.x - 3, q.y, 6, 1, t % 6 === 0 ? '#b3ad9e' : '#d6d1c4');
      px(ctx, q.x - 3, q.y + 1, 6, 1, '#8d887b');
      if (t % 5 === 0) px(ctx, q.x + 2.5, q.y - 2.5, 0.5, 3, '#c4beb0');
      px(ctx, q.x + 2.5, q.y - 2.5, 0.5, 0.5, '#e6e2d6');
    }
  });
  const rocks: [number, number, number][] = [[24, 40, 20], [27, 43, 14], [21, 43, 12], [104, 38, 24], [108, 41, 15], [101, 42, 12], [50, 69, 18], [54, 71, 12], [92, 68, 14], [12, 60, 22], [15, 63, 13]];
  rocks.forEach(([i, j, h], k) => L.add(i + j, () => taihu(s, i, j, h, k + 2)));
  for (let k = 0; k < 9; k++) {
    const i = [6, 54, 64, 118, 6, 34, 72, 116, 98][k];
    const j = [26, 14, 24, 52, 48, 74, 74, 66, 76][k];
    const q = s.q(i, j);
    L.add(i + j, () => {
      if (k % 3 === 0) willow(ctx, q.x, q.y, 19);
      else if (k % 3 === 1) tree(ctx, q.x, q.y, 8, k === 7 ? '#b8542e' : '#4f8a3c');
      else for (let m = 0; m < 9; m++) {
        // bamboo
        const x = q.x - 5 + m * 1.3;
        const h = 16 + ((m * 7) % 9);
        line(ctx, x, q.y, x + (m % 3) - 1, q.y - h, m % 2 ? '#6f9a48' : '#8ab05a', 0.5);
        for (let n = 0; n < 7; n++) px(ctx, x + ((m * n) % 5) - 2.5, q.y - h * 0.4 - n * h * 0.1, 2, 0.5, n % 2 ? '#5f8f3e' : '#86b358');
      }
    });
  }
  crowd(s, 18, 72, 96, 10, 10, 92);
}

function westLake(s: Sc) {
  const { ctx, f, L } = s;
  const dyke = (l: number) => 30 + (l - 16) * 0.12;
  const hill = skyline(bumps([[-2, 30, 42, 1.4], [-44, 34, 38, 1.3], [42, 36, 44, 1.3], [88, 40, 34, 1.3], [16, 30, 34, 1.3]]), 15, 5, 0.18, 1.1);
  const lh = (i: number, j: number) => 26 * ramp(1 - Math.hypot((i - 22) / 17, (j - 17) / 13), 0, 0.7);
  const H = (i: number, j: number) => Math.max(hill(i, j), lh(i, j));
  field(s, 'h', { H, cut: true, col: (i, j, z) => shade(lh(i, j) > 1 ? '#5f8a46' : fbm(i / 8, j / 8, 3) > 0.5 ? '#6a8f5c' : '#56805a', 0.82 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.36) });
  const lake = (k: number, l: number) => shoreD(k, l, 66, 45, 63, 28, 3) < 0.97;
  cells(s, 0, 0, SA, SB, (k, l) => {
    if (H(k, l) > 0.4) return null;
    if (lake(k, l) && !(Math.abs(k - dyke(l)) < 2.2 && l < 74)) return wat(shoreD(k, l, 66, 45, 63, 28, 3) > 0.85 ? '#93b8b0' : '#7aa6ac', k, l, f);
    return Math.abs(k - dyke(l)) < 1 || Math.abs(l - 78) < 1.4 ? nz('#c6bb9e', k, l) : turf('#7dab56', k, l);
  });
  lotus(s, 36, 60, 40, 12, 120, (i, j) => lake(i, j));
  // Leifeng Pagoda on Sunset Hill
  L.add(46, () => {
    solid(s, 22, 17, 24, 5, 'oct', () => 8.6, (u, z) => ashlar('#c6bfae', 2, 2)(u * 7, z), { ledge: '#dcd6c8' });
    pagoda(s, 22, 17, 29, 5, 6.2, '#b4633a', '#5d5247', { h: 13, rh: 5, taper: 0.93, over: 2.4, win: '#3a261a', trim: '#7a3a22' });
  });
  // the Broken Bridge on the willow causeway
  L.add(74, () => humpBridge(s, dyke(38) - 3.4, 32, 48, 7, 11, '#c4beb0'));
  for (let k = 0; k < 9; k++) {
    const j = 20 + k * 6.6;
    if (j > 30 && j < 50) continue;
    for (const d of [-2, 2]) {
      const q = s.q(dyke(j) + d, j);
      L.add(dyke(j) + d + j, () => (d > 0 ? willow(ctx, q.x, q.y, 14) : bush(ctx, q.x, q.y, 3, '#e892ac')));
    }
  }
  // Three Pools Mirroring the Moon
  for (const [i, j] of [[82, 38], [92, 46], [78, 50]] as XY[]) L.add(i + j, () => {
    solid(s, i, j, 0, 11, 'round', (t) => (t < 0.3 ? 1 - t : t < 0.62 ? 1.7 * Math.sin(((t - 0.28) / 0.36) * Math.PI) + 0.5 : t < 0.75 ? 1.5 - (t - 0.62) * 8 : 0.4), (_a, z) => (z > 4.6 && z < 6 ? '#e8c878' : '#a9a498'));
  });
  for (let k = 0; k < 5; k++) {
    const i = 52 + k * 13;
    const j = 34 + ((k * 7) % 22);
    const q = s.q(i, j);
    L.add(i + j, () => {
      skiff(ctx, q.x, q.y, 11, '#6a4630', f + k, k % 2 ? '#3f6a8a' : '#b88a3a');
      person(ctx, q.x + 8, q.y + 2, '#3a4a5a', '#e0b48a');
    });
  }
  for (let k = 0; k < 13; k++) {
    const q = s.q(3 + k * 10, 74.5 + (k % 2));
    L.add(q.y - s.gy, () => (k % 3 === 1 ? bush(ctx, q.x, q.y, 4, '#ea9ab2') : willow(ctx, q.x, q.y, 14)));
  }
  crowd(s, 4, 76, 118, 6, 14, 93);
}

function sunMoon(s: Sc) {
  const { ctx, f, L } = s;
  const H = skyline(bumps([[-8, 46, 104, 1.1], [-56, 34, 62, 1.1], [34, 40, 88, 1.1], [82, 44, 74, 1.1]]), 26, 8, 0.24, 1.3);
  const Z = field(s, 'h', { H, cut: true, col: (i, j, z) => shade(z > 60 ? '#5b8378' : fbm(i / 7, j / 7, 3) > 0.5 ? '#4c7d4c' : '#3f6f48', 0.78 + vn(i * 1.2, j * 1.2 - z / 5, 4) * 0.42) });
  const D = (k: number, l: number) => shoreD(k, l, 68, 46, 58, 25, 4);
  cells(s, 0, 0, SA, SB, (k, l) => {
    if (H(k, l) > 0.4) return null;
    const d = D(k, l);
    if (Math.hypot((k - 74) / 6, (l - 46) / 4) < 1) return turf('#5f9040', k, l);
    if (d < 0.95) return wat(d > 0.84 ? '#5fb0a4' : '#2f8a96', k, l, f);
    return Math.abs(l - 76) < 1.6 ? nz('#cfa877', k, l) : d < 1 ? nz('#a8a07c', k, l) : turf('#639a46', k, l);
  });
  // Lalu island and its floating walk
  L.add(121, () => {
    for (let k = 0; k < 9; k++) {
      const q = s.q(70 + (h2(k, 3) % 8), 43 + (h2(k, 4) % 6));
      tree(ctx, q.x, q.y, 5 + (k % 3), '#3f7f3a');
    }
  });
  // Ci'en Pagoda on its ridge
  L.add(40, () => {
    const i = 92;
    const j = 11;
    const z = Z(i, j);
    solid(s, i, j, z - 10, 14, 'oct', () => 6.4, (u, zz) => ashlar('#c9c0ac', 2)(u * 6, zz), { ledge: '#ddd5c2' });
    pagoda(s, i, j, z + 4, 9, 4.2, '#efe6d2', '#b8442f', { h: 8, rh: 2.8, taper: 0.95, over: 1.7, win: '#6a3426', trim: '#b8442f' });
  });
  // Wenwu Temple: a palace of orange tiles stepping up the shore
  L.add(66, () => {
    shadow(s, 4, 36, 24, 26, 14);
    block(s, 3, 33, 0, 26, 28, 8, (u, z) => ashlar('#c6b89c', 3)(u, z), '#d8ccb2');
    block(s, 3, 33, 8, 26, 28, 2, (u, z) => (z > 1.4 || u % 1 < 0.4 ? '#efe9da' : null));
    hall(s, 6, 35, 8, 18, 10, 13, '#e2c27a', '#d98a2e', 9, 3, '#8a2a1c', '#b8392a', { hem: '#e8b04a' });
    hall(s, 8, 50, 8, 14, 7, 9, '#e2c27a', '#d98a2e', 7, 2.5, '#8a2a1c', '#b8392a', { hem: '#e8b04a' });
  });
  for (let k = 0; k < 6; k++) {
    const q = s.q((k * 22 + f * 3) % 126, 76.6);
    L.add(q.y - s.gy, () => bike(ctx, q.x, q.y, pick(['#c8453a', '#e0b83a', '#3a78ae', '#3f9a5c'], k), '#f0eee6'));
  }
  // jetty with launches
  L.add(150, () => {
    block(s, 88, 58, 1.5, 4, 16, 1.4, (u, z) => planks('#8a6a4a')(u, z), (_u, v) => (v % 1 < 0.25 ? '#8a6a4a' : '#b8946a'));
  });
  for (let k = 0; k < 4; k++) {
    const i = [46, 62, 98, 96][k];
    const j = [38, 56, 40, 60][k];
    const q = s.q(i, j);
    L.add(i + j, () => {
      skiff(ctx, q.x, q.y, 13, '#f1f0ea', f + k);
      block({ ctx, gx: q.x, gy: q.y - 3 }, -4, -1.6, 0, 8, 2.8, 4, (u, z) => (z > 1.4 && z < 3 && u % 1.4 > 0.35 ? '#48606e' : '#f4f3ee'), '#3f86b8');
    });
  }
  for (let k = 0; k < 12; k++) {
    const q = s.q(4 + k * 11, 80 + (k % 2) * 2);
    L.add(q.y - s.gy, () => (k % 3 ? bush(ctx, q.x, q.y, 3.5, '#4f8a3a') : tree(ctx, q.x, q.y, 7, '#e79ab4')));
  }
  crowd(s, 34, 74, 86, 8, 10, 94);
}

function lijiang(s: Sc) {
  const { ctx, f, L } = s;
  // Jade Dragon Snow Mountain: a saw of grey limestone and glaciers
  const peaks = bumps([[4, 46, 164, 1.05], [-28, 38, 128, 1], [38, 40, 140, 1], [66, 36, 108, 1], [-58, 32, 84, 1], [96, 36, 66, 1]]);
  const H = crags((x) => peaks(x) * (0.88 + 0.18 * teeth(x, 2)), 25, 4, 0.46, 1.1);
  field(s, 'jd', { H, cut: true, con: 0.52, col: rocky({ rock: '#8a919c', green: '#5f7a58', greenTop: 34, snow: 76, shed: 4 }) });
  const stream = (k: number, l: number) => Math.abs(l - 51 - Math.sin(k / 9) * 2) < 3;
  cells(s, 0, 0, SA, SB, (k, l) => (H(k, l) > 0.4 ? null : stream(k, l) ? wat('#4f9fae', k, l, f) : stream(k, l - 1) || stream(k, l + 1) ? nz('#b3a893', k, l) : pave(h2(k >> 1, l >> 1) % 4 ? '#a39684' : '#8f8474', k, l, 2, 2)));
  /** Naxi house: whitewash and mud-brick below, timber gallery above, swept tiled gable with a hanging fish. */
  const house = (i: number, j: number, a: number, b: number, h: number, k: number) => {
    const wood = pick(['#8a5a38', '#7a4a30', '#9a6a42'], k);
    const low = pick(['#e2dac6', '#b98f66', '#d6ccb6'], k);
    shadow(s, i, j, a, b, h);
    block(s, i, j, 0, a, b, h, (u, z, len, face) => {
      if (face && z < h - 4) return z < h * 0.5 ? ashlar('#a39b8a', k, 2.4)(u, z) : z > h * 0.5 + 1 ? plaster(low, k)(u, z) : shade(wood, 0.8);
      const y = z % (h / 2);
      const d = bay(u, len, 3.4);
      if (y < 0.8 || Math.abs(d) > 1.4) return shade(wood, 0.8);
      if (y < 3) return planks(wood, 0.8)(u, z);
      if (y > h / 2 - 1.4) return shade(wood, 0.62);
      return (Math.floor(u * 4) + Math.floor(z * 1.5)) % 2 ? shade(wood, 1.16) : (k + Math.floor(u / 3.4)) % 3 ? '#4a3626' : '#e8c27a';
    });
    roof(s, i - 1.6, j - 1.8, h - 1, a + 3.2, b + 3.6, b * 0.44 + 2, pick(['#5a5f63', '#666260', '#53595e'], k), { kind: 'gable', along: 'i', gable: wood, sag: 0.5, curl: 1.5 });
    const q = s.q(i + a + 1.6, j + b / 2, h + b * 0.3);
    px(ctx, q.x - 0.5, q.y, 1, 4, '#c9b894');
    for (const u of [0.25, 0.75]) {
      const e = s.q(i + a * u, j + b + 1.4, h - 3);
      lantern(ctx, e.x, e.y, '#d8402f', (k + f + (u > 0.5 ? 1 : 0)) % 4 !== 0);
    }
  };
  for (let c = 0; c < 6; c++) {
    const i = 21 + c * 17.6;
    L.add(i + 40, () => house(i, 27 + (c % 2) * 2, 14.6, 14, 20 + (c % 3) * 4, c));
  }
  L.add(34, () => house(2, 30, 14, 15, 18, 2));
  for (let c = 0; c < 5; c++) {
    const i = 2 + c * 26;
    L.add(i + 78, () => house(i, 65, 17, 12, 13 + (c % 2) * 2, c + 1));
  }
  for (let k = 0; k < 3; k++) L.add(24 + k * 38 + 56, () => humpBridge(s, 21 + k * 38, 45 + Math.sin((21 + k * 38) / 9) * 2, 57 + Math.sin((21 + k * 38) / 9) * 2, 5, 5, '#aea591'));
  for (let k = 0; k < 6; k++) {
    const q = s.q(12 + k * 22, 57.5);
    L.add(q.y - s.gy, () => willow(ctx, q.x, q.y, 14));
  }
  crowd(s, 4, 44, 118, 4, 12, 95, ['#2f6fa8', '#b8392a', '#f1f0ea', '#26262a', '#2f8a7a']);
  crowd(s, 4, 57, 118, 6, 14, 96, ['#2f6fa8', '#b8392a', '#f1f0ea', '#26262a', '#2f8a7a']);
}

export function chinaWater(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => {
    switch (style) {
      case 'wuzhen': return wuzhen(s);
      case 'suzhou': return suzhou(s);
      case 'westLake': return westLake(s);
      case 'sunMoon': return sunMoon(s);
      default: return lijiang(s);
    }
  }, 2, 1);
}

// ================================================================= Hongyadong

export function hongyadong(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    cells(s, 0, 0, SA, SB, (k, l) => (l > 52 ? wat(l < 60 && vn(k / 3, l, 4) > 0.5 ? '#a98a52' : '#4d6266', k, l, f) : pave('#77706a', k, l, 4, 4)));
    // the towers of Yuzhong on the cliff behind
    for (let k = 0; k < 8; k++) still(s, k * 0.1, 'tower' + k, [k * 16, 0, 18, 11, 215], () => highrise(s, 2 + k * 16, 1, 9 + (k % 2) * 2, 8, 128 + (h2(k, 5) % 60), pick(['#59667a', '#6a6f7c', '#4c5a6c'], k), '#33414f', k, '#ffe2a0'));
    still(s, 16, 'cliff', [0, 10, 128, 10, 46], () => block(s, 0, 10, 0, 128, 10, 46, (u, z) => ashlar('#6d655a', 3, 4, 5)(u, z), '#7d8a5a'));
    // eleven storeys of stilt houses stacked up the cliff, every eave outlined in gold light
    const glow = '#ffd57e';
    const wall = '#8a4a26';
    const eave = (i: number, j: number, z: number, a: number, b: number) => {
      const p0 = s.q(i, j + b, z);
      const p1 = s.q(i + a, j + b, z);
      const p2 = s.q(i + a, j, z);
      line(ctx, p0.x, p0.y, p1.x, p1.y, '#ffe49c', 0.5);
      line(ctx, p1.x, p1.y, p2.x, p2.y, '#ffe49c', 0.5);
    };
    const wing = (i: number, j: number, z: number, a: number, b: number, n: number, k: number) => {
      for (let m = 0; m < n; m++) {
        const y = z + m * 13;
        block(s, i, j, y, a, b, 11, (u, zz, len) => {
          const d = bay(u, len, 2.8);
          if (zz < 1 || Math.abs(d) > 1.15) return shade(wall, 0.72);
          if (zz < 3.4) return u % 0.7 < 0.35 ? '#c98a42' : shade(wall, 0.7);
          if (zz > 9.6) return shade(wall, 0.6);
          const on = h2(Math.floor(u / 2.8) + k * 7, m, 3) % 6;
          return on === 0 ? '#6a4426' : Math.floor(u * 4) % 3 === 0 || Math.floor(zz * 2) % 5 === 0 ? '#c07a34' : (on + f) % 5 ? glow : '#ffe9b4';
        });
        const last = m === n - 1;
        roof(s, i - 2, j - 2, y + 10, a + 4, b + 4, last ? 9 : 3.4, '#4a4c50', { kind: last ? 'xie' : 'hip', curl: 3 });
        eave(i - 2, j - 2, y + 10.6, a + 4, b + 4);
      }
    };
    const stilts = (i: number, j: number, a: number, h: number) => {
      block(s, i, j - 8, 0, a, 8, h, (u, z) => (z < 3 ? '#6d655a' : u % 3 < 0.5 ? '#a86a34' : Math.abs(z % 9 - 6) < 0.6 ? '#8a5228' : '#2f241c'));
    };
    L.add(40, () => {
      wing(6, 16, 46, 26, 10, 4, 1);
      wing(36, 14, 46, 30, 11, 6, 2);
      wing(70, 16, 46, 24, 10, 5, 3);
      wing(98, 16, 46, 24, 10, 3, 4);
    });
    L.add(62, () => {
      block(s, 2, 26, 0, 122, 6, 30, (u, z) => ashlar('#6d655a', 3, 4, 5)(u, z), '#8d8676');
      wing(4, 26, 20, 22, 9, 3, 5);
      wing(28, 27, 20, 26, 9, 4, 6);
      wing(57, 26, 20, 22, 9, 3, 7);
      wing(82, 27, 20, 26, 9, 4, 8);
    });
    L.add(88, () => {
      stilts(6, 43, 104, 9);
      wing(6, 35, 7, 30, 8, 2, 9);
      wing(39, 36, 7, 34, 8, 2, 10);
      wing(76, 35, 7, 34, 8, 2, 11);
    });
    // Qiansimen bridge: spindle pylon, white stays, orange trusses
    L.add(168, () => {
      const z = 30;
      for (let v = 36; v < 84; v += 0.5) {
        const q = s.q(118, v, z);
        px(ctx, q.x - 5, q.y, 10, 1, '#8f9398');
        px(ctx, q.x - 5, q.y + 1, 1, 6, '#b8602c');
      }
      block(s, 115.6, 36, z - 8, 5, 48, 8, (u, zz, l) => (l < 6 ? null : zz > 7 || zz < 1 || Math.abs(((u % 4) / 4) * 8 - zz) < 0.8 || u % 4 < 0.4 ? '#d9793a' : null));
      solid(s, 118, 66, 0, 118, 'sq', (t) => 1 + 2 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)), (u, zz) => (Math.abs(u) < 0.42 && zz > z + 4 && zz < 100 && Math.abs(u) < 0.42 - Math.abs(zz - 62) / 110 ? '#4a5560' : '#e2dfd6'), { sq: 0.6 });
      const top = s.q(118, 66, 104);
      for (let k = 1; k < 9; k++) for (const d of [-1, 1]) {
        const v = 66 + d * k * 3.5;
        if (v > 84) continue;
        const e = s.q(119, v, z);
        line(ctx, top.x, top.y + k * 3, e.x, e.y, 'rgba(240,238,230,0.85)', 0.5);
      }
    });
    for (let k = 0; k < 3; k++) {
      const i = 16 + k * 32;
      const q = s.q(i, 68 + (k % 2) * 5);
      L.add(i + 68, () => {
        skiff(ctx, q.x, q.y, 18, '#e9e4d8', f + k);
        block({ ctx, gx: q.x, gy: q.y - 4 }, -6, -2, 0, 12, 3.6, 5, (u, z) => (z > 1.4 && z < 3.8 && u % 1.4 > 0.4 ? '#ffdf94' : '#a8392c'), '#5a2a22');
        roof({ ...s, gx: q.x, gy: q.y - 4 }, -6.6, -2.6, 5, 13.2, 4.8, 3, '#b8452f', { kind: 'hip', curl: 2 });
      });
    }
    for (let k = 0; k < 60; k++) {
      const q = s.q(h2(k, 7) % 108, 53 + (h2(k, 8) % 20));
      px(ctx, q.x, q.y, 3, 0.5, (k + f) % 3 ? 'rgba(255,210,122,0.75)' : 'rgba(220,150,70,0.6)');
    }
    crowd(s, 4, 46, 108, 5, 16, 97);
  }, 2, 1);
}

// ================================================================= cave temples

/** Standing robed figure in relief, h px tall. */
const robed = (x: number, h: number, dep = 0): Limb[] => [
  [x - h * 0.07, 0, x - h * 0.05, h * 0.5, h * 0.1, h * 0.1, dep], [x + h * 0.07, 0, x + h * 0.05, h * 0.5, h * 0.1, h * 0.1, dep], [x, h * 0.5, x, h * 0.72, h * 0.12, h * 0.13, dep + 1],
  [x - h * 0.13, h * 0.74, x - h * 0.06, h * 0.5, h * 0.05, h * 0.04, dep + 5], [x + h * 0.13, h * 0.74, x + h * 0.06, h * 0.55, h * 0.05, h * 0.04, dep + 5],
  [x, h * 0.9, x, h * 0.93, h * 0.075, h * 0.075, dep + 2], [x, h * 1.0, x, h * 1.02, h * 0.05, h * 0.04, dep + 1],
];
/** Seated Buddha, legs crossed, h px tall. */
const seated = (x: number, y: number, h: number, dep = 0, c?: string): Limb[] => ([
  [x - h * 0.3, y + h * 0.1, x + h * 0.14, y + h * 0.08, h * 0.1, h * 0.09, dep + 5], [x + h * 0.3, y + h * 0.1, x - h * 0.14, y + h * 0.08, h * 0.1, h * 0.09, dep + 5],
  [x, y + h * 0.14, x, y + h * 0.5, h * 0.2, h * 0.19, dep], [x - h * 0.2, y + h * 0.52, x + h * 0.2, y + h * 0.52, h * 0.09, h * 0.09, dep],
  [x - h * 0.25, y + h * 0.5, x - h * 0.24, y + h * 0.26, h * 0.07, h * 0.06, dep + 3], [x + h * 0.25, y + h * 0.5, x + h * 0.24, y + h * 0.26, h * 0.07, h * 0.06, dep + 3],
  [x - h * 0.22, y + h * 0.24, x, y + h * 0.2, h * 0.05, h * 0.05, dep + 9], [x + h * 0.22, y + h * 0.24, x, y + h * 0.2, h * 0.05, h * 0.05, dep + 9],
  [x, y + h * 0.58, x, y + h * 0.62, h * 0.07, h * 0.07, dep], [x, y + h * 0.74, x, y + h * 0.8, h * 0.115, h * 0.115, dep + 2], [x, y + h * 0.92, x, y + h * 0.95, h * 0.06, h * 0.05, dep + 1],
] as Limb[]).map((l) => (c ? ([...l.slice(0, 7), c] as unknown as Limb) : l));

function longmen(s: Sc) {
  const { ctx, f, L } = s;
  const foot = (i: number) => 22 + Math.sin(i / 13) * 2;
  const wall = cliff((i) => 104 + 12 * Math.sin(i / 15 + 1) + 5 * Math.sin(i / 5), foot, 5, 6, 0.7);
  const rec = (i: number) => Math.abs(i - 60) < 25;
  // the open terrace of Fengxian Temple is cut deep into the cliff at half height
  const H = (i: number, j: number) => (rec(i) && j > 5 ? Math.min(wall(i, j), 26) : wall(i, j));
  const rk = rocky({ rock: '#b3a995', strata: 1 });
  field(s, 'c', {
    H, con: 0.5, g: 0.5,
    col: (i, j, z, sl, top) => {
      if (top < 1) return i > -1 && j > 56 ? '#7f9ea2' : pave('#b0a693', i | 0, j | 0, 4, 4);
      if (rec(i) && Math.abs(top - 26) < 1.5 && top - z < 1) return nz('#c4baa5', i | 0, j | 0);
      if (top - z < 2.2 && sl < 2.4 && !rec(i)) return shade('#6b8a48', 0.8 + vn(i, j, 4) * 0.4);
      if (j < 5 && z > 96) return shade('#6b8a48', 0.8 + vn(i, j + z / 3, 4) * 0.4);
      // thousands of niches, each with a small carved figure
      if (i < 127.4 && (!rec(i) || z < 24)) {
        for (const [sz, sd] of [[5.4, 3], [2.4, 8]] as XY[]) {
          const zz = z / (sz * 2.1);
          const r = Math.floor(zz);
          const u = i / sz + (r % 2) * 0.5;
          const k = Math.floor(u);
          const v = h2(k, r, sd);
          if (v % 5 > (sz > 4 ? 1 : 2) || z < 6 || z > 92) continue;
          const du = (u - k - 0.5) * sz;
          const w = sz * (0.2 + (v % 7) * 0.025);
          const y = (zz - r) * sz * 2.1;
          if (opening(du, y, w, sz * 0.4, sz * 1.1, 1)) return Math.hypot(du / (w * 0.42), (y - sz * 0.85) / (sz * 0.5)) < 1 ? '#a59a84' : '#4a4236';
          if (opening(du, y, w + 0.3, sz * 0.3, sz * 1.15, 1)) return '#d2c8b2';
        }
      }
      return rk(i, j, z, sl, top) ?? '#b3a995';
    },
  });
  cells(s, 0, 52, SA, 32, (k, l) => (l < 54 ? nz('#c6bca8', k, l) : wat(l < 60 ? '#86a99c' : '#6a98a0', k, l, f)));
  // the Vairocana Buddha, 17 m high, with disciples, bodhisattvas and guardians
  L.add(30, () => {
    const q = s.q(60, 6, 25);
    const c = '#cdc2ab';
    // flaming halo on the back wall
    ell(ctx, q.x, q.y - 48, 24, 34, '#8f8571');
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      px(ctx, q.x + Math.cos(a) * 21, q.y - 48 + Math.sin(a) * 30, 1.5, 2, '#b8ad97');
    }
    ell(ctx, q.x, q.y - 56, 14, 14, '#a59a84');
    ell(ctx, q.x, q.y - 56, 12, 12, '#8f8571');
    sculpt(ctx, q.x - 46, q.y - 6, robed(0, 42), shade(c, 0.94));
    sculpt(ctx, q.x + 46, q.y + 16, robed(0, 42), shade(c, 0.94));
    sculpt(ctx, q.x - 31, q.y - 2, robed(0, 44), c);
    sculpt(ctx, q.x + 31, q.y + 12, robed(0, 44), c);
    for (let k = 0; k < 3; k++) ell(ctx, q.x, q.y + 6 - k * 2, 22 - k * 2, 7 - k, shade(c, 0.76 + k * 0.1));
    sculpt(ctx, q.x, q.y, seated(0, 0, 70), c);
  });
  // stairs from the quay up to the terrace
  L.add(56, () => {
    for (let k = 0; k < 18; k++) block(s, 54, 24 + k * 1.1, 0, 12, 1.2, 25 - k * 1.42, (u, z) => ashlar('#b8ae9a', 2, 2)(u, z), k % 2 ? '#d6cdb9' : '#c9c0ac');
    for (let k = 0; k < 7; k++) {
      const m = (k * 5) % 17;
      const q = s.q(56 + (k % 4) * 2.4, 25 + m * 1.1, 25 - m * 1.42);
      person(ctx, q.x, q.y, pick(['#c8453a', '#3a78ae', '#e0b83a', '#f1f0ea'], k), pick(SKIN, k));
    }
  });
  for (let k = 0; k < 9; k++) {
    const i = 4 + k * 15;
    if (Math.abs(i - 60) < 9) continue;
    const q = s.q(i, 49);
    L.add(i + 49, () => willow(ctx, q.x, q.y, 13));
  }
  crowd(s, 6, 30, 116, 17, 22, 103);
  for (let k = 0; k < 3; k++) {
    const q = s.q(26 + k * 36, 68);
    L.add(q.y - s.gy, () => skiff(ctx, q.x, q.y, 14, '#a8392c', f + k, '#e0ae3a'));
  }
}

function mogao(s: Sc) {
  const { ctx, L } = s;
  const c = '#d2a873';
  const wall = cliff((i) => 66 + 6 * Math.sin(i / 19), () => 17, 5, 3, 0.25);
  const sand = sandy('#dcb27a');
  field(s, 'g', {
    H: (i, j) => wall(i, j) + (j < 12 ? 16 * ramp(12 - j, 0, 12) * (0.8 + 0.4 * Math.sin(i / 17)) : 0),
    con: 0.5,
    col: (i, j, z, sl, top) => {
      if (top < 1) return Math.abs(j - 30) < 4 ? pave('#cbb088', i | 0, j | 0, 4, 4) : sand(i, j, z, sl, top);
      if (top - z < 2) return sand(i, j, z, sl, top);
      // four rows of caves behind plastered fronts and railed walkways
      const r = Math.floor((z - 4) / 14.5);
      const y = z - 4 - r * 14.5;
      if (r < 0 || r > 3 || i > 127.4) return shade(c, 0.86 + vn(i / 3, z / 5, 4) * 0.24);
      if (y < 1.2) return '#efdcb4';
      if (y < 3.6) return i % 0.9 < 0.3 || y > 3 ? '#c49a66' : '#a07a4c';
      const u = (i + r * 2.4) / 5.2;
      const k = Math.floor(u);
      const du = (u - k - 0.5) * 5.2;
      const w = 0.9 + (h2(k, r) % 3) * 0.25;
      if (opening(du, y, w, 1.2, 8 + (h2(k, r, 2) % 2), h2(k, r, 5) % 2)) return h2(k, r, 7) % 4 === 0 ? '#8a4a30' : '#3a281a';
      if (opening(du, y, w + 0.4, 1.2, 9.4, 0)) return '#e6cc9c';
      if (Math.abs(du) > 2.35) return shade(c, 0.82);
      return y > 12 ? shade(c, 0.78) : shade(c, 0.96 + vn(i / 2, z / 4, 4) * 0.12);
    },
  });
  // the Nine-Storey Temple sheltering the great Buddha of Cave 96
  L.add(46, () => {
    const red = '#a8402c';
    shadow(s, 50, 18, 28, 8, 30);
    block(s, 49, 15, 0, 28, 13, 3, (u, z) => ashlar('#c9b592', 2, 1.6)(u, z), '#dcc9a6');
    for (let k = 0; k < 9; k++) {
      const a = k < 6 ? 25 - k * 1.7 : 13.4 - (k - 6) * 3;
      const z = 3 + k * 11.6;
      const b = k < 7 ? 10 - k * 0.7 : 5;
      block(s, 63 - a / 2, 25 - b, z, a, b, 9.6, (u, zz, len) => {
        const d = bay(u, len, 3);
        if (Math.abs(d) > 1.25) return red;
        if (zz > 8) return Math.floor(u * 2) % 2 ? '#3f7f70' : '#d6b45c';
        if (zz < 2) return u % 0.7 < 0.35 ? '#c8603f' : '#6a2a1e';
        return k === 0 && Math.abs(u - len / 2) < 2 ? '#4a1e14' : Math.floor(u * 4) % 2 || Math.floor(zz * 2) % 3 === 0 ? '#e2c88e' : '#7a3a26';
      });
      roof(s, 63 - a / 2 - 2.2, 25 - b - 1, z + 8.8, a + 4.4, b + 3.4, k === 8 ? 9 : 3.6, '#66756a', { kind: 'hip', curl: 4 });
    }
    finial(s, 63, 22, 114, 7, '#8a8f88');
  });
  // the wooden memorial arch
  L.add(120, () => {
    for (const i of [52, 59, 67, 74]) block(s, i, 50, 0, 1.2, 1.2, i > 55 && i < 70 ? 20 : 15, () => '#8a3a28');
    block(s, 58, 50, 16, 11, 1, 3, (u) => (Math.floor(u * 2) % 2 ? '#2f6a5f' : '#d6b45c'));
    roof(s, 56, 48, 19, 15, 5, 4, '#66756a', { kind: 'hip', curl: 3 });
    for (const i of [50.5, 66.5]) roof(s, i, 48.6, 14, 10, 4, 3, '#66756a', { kind: 'hip', curl: 2 });
  });
  for (let k = 0; k < 18; k++) {
    const i = 3 + (k % 9) * 14.6;
    const j = k < 9 ? 38 + (k % 2) * 3 : 70 + (k % 3) * 4;
    if (Math.abs(i - 63) < 9) continue;
    const q = s.q(i, j);
    L.add(i + j, () => poplar(ctx, q.x, q.y, 25 + (k % 3) * 4, pick(['#8aa34a', '#a8ac4c', '#7a9644'], k)));
  }
  crowd(s, 8, 27, 112, 8, 12, 100);
  crowd(s, 36, 52, 54, 22, 14, 101);
}

function ajanta(s: Sc) {
  const { ctx, f, L } = s;
  // the horseshoe bend of the Waghur: basalt cliff with the caves on a ledge half-way up
  const foot = (i: number) => 24 + 34 * (Math.abs(i - 66) / 66) ** 2.4;
  const ledge = 30;
  const wall = cliff((i) => 92 + 8 * Math.sin(i / 14) + 5 * Math.sin(i / 5), foot, 4, 4, 0.35);
  const apron = (i: number, j: number) => ledge * ramp(foot(i) + 15 - j, 0, 11) * (0.94 + 0.12 * vn(i / 4, j / 4, 3));
  const rk = rocky({ rock: '#8d7d6a', strata: 1 });
  const cw = 8.6;
  const Z = field(s, 'g', {
    con: 0.5,
    H: (i, j) => Math.max(wall(i, j), j > foot(i) + 3.5 ? apron(i, j) : j > foot(i) - 1 ? ledge : 0),
    col: (i, j, z, sl, top) => {
      const river = Math.abs(j - foot(i) - 24) < 5;
      if (top < 1.2) return river ? '#6f9490' : turf(vn(i / 6, j / 6, 5) > 0.6 ? '#a59a5c' : '#7f9a4c', i | 0, j | 0);
      if (top <= ledge + 1) return top > ledge - 1.5 ? (z > top - 1 ? pave('#cdbd9c', i | 0, j | 0, 3, 3) : '#a59273') : vn(i / 2, j / 2 + z / 8, 6) > 0.5 ? shade('#6f8a44', 0.8 + vn(i, j, 3) * 0.4) : rk(i, j, z, sl, top);
      if (top - z < 2.4 && sl < 3) return shade('#6f8a44', 0.8 + vn(i, j, 3) * 0.4);
      const y = z - ledge;
      const k = Math.floor(i / cw);
      const du = i - (k + 0.5) * cw;
      const cc = '#b3a184';
      if (y > 0 && y < 34 && k > 0 && k < 14 && i < 127) {
        const hall0 = k === 4 || k === 9;
        if (hall0) {
          // chaitya hall: pillared porch below, the great horseshoe window above
          const e = Math.hypot(du / 2.6, (y - 21) / 7);
          if (y > 14 && e < 1) return e > 0.62 && y > 18 ? '#5a4a38' : '#1f1610';
          if (y > 13 && e < 1.3) return '#d2c2a2';
          if (y > 11.4 && y < 13) return '#d2c2a2';
          if (y < 11.4) return Math.abs(du) < 0.9 && y < 8 ? '#1a120d' : Math.abs(du) > 1.6 && Math.abs(du) < 2.4 ? '#cbbb9a' : Math.abs(du) < 3.6 ? '#4a3c2e' : cc;
          return Math.abs(du) < 3.8 ? ((Math.floor(y / 2) + Math.floor(du * 1.4 + 9)) % 2 ? cc : shade(cc, 0.84)) : rk(i, j, z, sl, top);
        }
        // vihara: a verandah of carved columns under an overhang
        if (Math.abs(du) < 3.7 && y < 13) {
          if (y > 11) return Math.floor(du * 2 + 20) % 2 ? '#c9b896' : '#a8977a';
          const p = Math.abs(((du + 3.7) / 1.85) % 1 - 0.5) * 1.85;
          if (p > 0.6) return y > 8.6 || y < 1.4 ? '#d6c6a4' : p > 0.76 ? '#c9b896' : '#a8977a';
          return Math.abs(du) < 0.5 && y < 7 ? '#120c08' : y > 7 ? '#2a1f16' : '#3f3022';
        }
        if (y > 13 && y < 14.6 && Math.abs(du) < 4) return '#5a4c3c';
      }
      return rk(i, j, z, sl, top);
    },
  });
  const river = (k: number, l: number) => Math.abs(l - foot(k) - 24) < 4.4 + vn(k / 3, l / 3, 6);
  cells(s, 0, 0, SA, SB, (k, l) => (river(k, l) && l > foot(k) + 16 ? wat('#5f918e', k, l, f) : null));
  // steps down to the river, visitors on the ledge
  L.add(108, () => {
    for (let k = 0; k < 14; k++) {
      const j = foot(66) + 4 + k;
      block(s, 63, j, 0, 6, 1.1, Math.max(1, ledge - 1 - k * 2.2), () => '#a59273', k % 2 ? '#d6c6a4' : '#c4b492');
    }
  });
  for (let k = 0; k < 16; k++) {
    const i = 8 + k * 7.4;
    const j = foot(i) + 1.6;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => person(ctx, q.x, q.y, pick(['#d8703a', '#3a78ae', '#b8397a', '#e0b83a', '#f1f0ea'], k), pick(['#a8704a', '#8d5a3b'], k)));
  }
  for (let k = 0; k < 44; k++) {
    const i = 2 + (h2(k, 221) % 124);
    const j = foot(i) + 12 + (h2(k, 222) % 44);
    if (j > 82 || river(i, j) || Math.abs(i - 66) < 6) continue;
    const q = s.q(i, j, Z(i, j));
    L.add(i + j, () => (k % 3 ? tree(ctx, q.x, q.y, 5 + (k % 4), pick(['#5f8a3c', '#7a963f', '#4c7a38'], k)) : bush(ctx, q.x, q.y, 3.5, '#8a9a4c')));
  }
  for (let k = 0; k < 9; k++) {
    const i = 4 + k * 15;
    const q = s.q(i, 6, Z(i, 6));
    L.add(i + 6, () => tree(ctx, q.x, q.y, 6, '#6a8a40'));
  }
}

export function caveTemple(p: Params): LandmarkSprite {
  const style = st(p);
  return scene((s) => (style === 'mogao' ? mogao(s) : style === 'ajanta' ? ajanta(s) : longmen(s)), 2, 1);
}

// ================================================================= Shaolin

export function shaolin(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    cells(s, 0, 0, SA, SB, (k, l) => (k > 42 && k < 112 && l > 42 && l < 72 ? pave('#c2b69e', k, l, 5, 5) : turf('#7d9a50', k, l)));
    backRange(s, '#8d8c82', 104, 0, 1.1, 16, 9, { green: '#56784a', greenTop: 62, strata: 1 });
    // red walls, the Shanmen gate and the great hall behind it
    const redWall: Paint = (u, z) => (z > 10 ? '#8a3a2a' : z < 2 ? '#a8a08e' : plaster('#b1503a', 3)(u, z));
    L.add(60, () => {
      block(s, 42, 20, 0, 80, 1.6, 12, redWall);
      roof(s, 41.4, 19, 11, 81.4, 3.8, 2.6, '#5a6a5c', { kind: 'gable', along: 'i' });
    });
    L.add(74, () => {
      shadow(s, 58, 24, 42, 16, 20);
      block(s, 56, 22, 0, 46, 20, 4, (u, z) => ashlar('#c2baa8', 2, 2)(u, z), '#d6cfbf');
      hall(s, 60, 24, 4, 38, 14, 15, '#c9a45a', '#4f6e58', 11, 3.5, '#6a2a1c', '#a03224', { hem: '#c99a3a' });
      for (let k = 0; k < 6; k++) block(s, 74, 42 + k * 0.8, 0, 10, 0.9, 4 - k * 0.6, () => '#b8b09e', '#d6cfbf');
      const q = s.q(79, 40.6, 15.6);
      poly(ctx, [[q.x - 7, q.y - 6], [q.x + 5, q.y], [q.x + 5, q.y + 4.4], [q.x - 7, q.y - 1.6]], '#1f2a3a');
      poly(ctx, [[q.x - 5, q.y - 3.6], [q.x + 3.4, q.y + 0.6], [q.x + 3.4, q.y + 2], [q.x - 5, q.y - 2.2]], '#e0b83a');
    });
    // the Pagoda Forest: brick tombs of the abbots, square and stepped, no two alike
    for (let k = 0; k < 26; k++) {
      const i = 4 + (k % 5) * 7.6 + (h2(k, 3) % 3);
      const j = 16 + Math.floor(k / 5) * 11 + (h2(k, 4) % 4);
      if (i > 38 && j > 40) continue;
      L.add(i + j, () => {
        const h = 22 + (h2(k, 5) % 26);
        const c = pick(['#a8866a', '#96785f', '#b5987a'], k);
        const m = brick(c, k);
        const n = 3 + (h2(k, 6) % 5);
        const r = 1.8 + h / 34;
        shadow(s, i - r, j - r, r * 2, r * 2, h * 0.7);
        const round = k % 6 === 4;
        solid(s, i, j, 0, 3, round ? 'oct' : 'sq', () => r + 0.5, (u, z) => ashlar('#b3a994', k, 1.6)(u * 3 + 5, z));
        const hb = h * 0.34;
        solid(s, i, j, 3, hb, round ? 'round' : 'sq', () => r, (u, z) => (!round && Math.abs(u) < 0.34 && z > 2 && z < hb * 0.66 ? (z > hb * 0.56 ? shade(c, 0.6) : '#5a4436') : m(u * r + 9, z)));
        solid(s, i, j, 3 + hb, h * 0.52, round ? 'oct' : 'sq', (t) => {
          const y = (t * n) % 1;
          return r * (1 - Math.floor(t * n) / (n + 1.6)) * (y < 0.4 ? 1.24 - Math.abs(y - 0.2) * 0.6 : 0.9);
        }, (u, z) => shade(m(u * r + 9, z), 0.96));
        solid(s, i, j, 3 + hb + h * 0.52, h * 0.16, 'round', (t) => r * 0.36 * Math.sin(Math.PI * (0.25 + t * 0.75)) + 0.1, () => '#b8ae9a');
      });
    }
    // rows of monks drilling in the courtyard
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 8; c++) {
        const i = 48 + c * 7.4;
        const j = 50 + r * 6;
        const q = s.q(i, j);
        L.add(i + j, () => {
          const kick = (f + r) % 2;
          const o = '#dd7a2c';
          const d = shade(o, 0.76);
          px(ctx, q.x - 3, q.y - 0.5, 6, 1, 'rgba(20,22,34,0.22)');
          line(ctx, q.x - 0.5, q.y - 4, q.x - 2, q.y - 0.5, d, 1);
          if (kick) line(ctx, q.x + 0.5, q.y - 4, q.x + 4, q.y - 5.5, o, 1);
          else line(ctx, q.x + 0.5, q.y - 4, q.x + 2.5, q.y - 0.5, o, 1);
          px(ctx, q.x - 1, q.y - 7, 2.5, 3.5, o);
          px(ctx, q.x - 1, q.y - 7, 1, 3.5, d);
          px(ctx, q.x - 1, q.y - 4.5, 2.5, 0.5, '#4a3020');
          line(ctx, q.x + 1, q.y - 6.5, q.x + (kick ? 2 : 4), q.y - (kick ? 9 : 6.5), o, 0.5);
          line(ctx, q.x - 1, q.y - 6.5, q.x - 3, q.y - (kick ? 6 : 8.5), d, 0.5);
          px(ctx, q.x - 0.5, q.y - 9, 1.5, 2, '#dcae84');
        });
      }
    for (let k = 0; k < 16; k++) {
      const i = k < 7 ? 116 + (h2(k, 9) % 10) : 44 + (k - 7) * 9;
      const j = k < 7 ? 28 + k * 7 : 77 + (k % 2) * 3;
      const q = s.q(i, j);
      L.add(i + j, () => pine(ctx, q.x, q.y, k < 7 ? 25 : 15, '#3a6348'));
    }
    crowd(s, 34, 74, 80, 6, 9, 104);
  }, 2, 2);
}

// ================================================================= Fujian tulou

export function tulou(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f, L } = s;
    // 'four dishes and a soup': a square earth house ringed by round and oval ones, on a terraced spur
    interface T { i: number; j: number; r: number; h: number; k: number; e?: number }
    const ts: T[] = [{ i: 28, j: 25, r: 17, h: 30, k: 0 }, { i: 70, j: 21, r: 17, h: 32, k: 0 }, { i: 110, j: 27, r: 16, h: 30, k: 0 }, { i: 48, j: 58, r: 15.5, h: 28, k: 1 }, { i: 91, j: 61, r: 16, h: 26, k: 0, e: 0.72 }];
    const W = 5.4;
    const D = (t: T, i: number, j: number) => {
      const x = i - t.i;
      const y = (j - t.j) / (t.e ?? 1);
      return t.k ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y);
    };
    const near = (i: number, j: number): [T, number] => {
      let b = ts[0];
      let d = 1e9;
      for (const t of ts) {
        const v = D(t, i, j) - t.r;
        if (v < d) { d = v; b = t; }
      }
      return [b, d + b.r];
    };
    const terr = skyline(bumps([[-6, 60, 58, 1], [60, 60, 46, 1], [-60, 30, 30, 1], [104, 30, 28, 1]]), 17, 3, 0.05, 1);
    const roofTone = ['#5f5c5a', '#74706c', '#4e4b4a'];
    const Z = field(s, 'g', {
      con: 0.5, g: 0.5,
      H: (i, j) => {
        const [t, d] = near(i, j);
        if (d < t.r) {
          const e = t.r - d;
          // ring house: outer eave, ridge, long inner slope, then the court with its ancestral hall
          if (e < W) return t.h + (e < W * 0.5 ? e * 2.1 : (W - e) * 2.1);
          if (d < 4.4) return 8 + (4.4 - d) * 1.3;
          if (d < 7 && d > 6) return 0;
          return 0.6;
        }
        const h = terr(i, j);
        return h > 1.5 ? Math.ceil(h / 5) * 5 : h > 0 ? 0 : 0;
      },
      col: (i, j, z, sl, top) => {
        const [t, d] = near(i, j);
        if (d < t.r + 0.3) {
          const e = t.r - d;
          const an = t.k ? (Math.abs(i - t.i) > Math.abs(j - t.j) ? j - t.j : i - t.i) : Math.atan2(j - t.j, i - t.i) * t.r;
          if (top > t.h - 1 && top - z < 1.4) {
            // black tiles laid in radial rows
            const q = Math.floor(an * 1.2 + 200) % 2;
            return Math.abs(e - W * 0.5) < 0.35 ? '#8a8580' : roofTone[q + (h2(Math.floor(e * 2), Math.floor(an)) % 9 === 0 ? 1 : 0)];
          }
          if (d < 5) return top - z < 1.4 ? (Math.floor(an * 2 + 90) % 2 ? '#5a5755' : '#6d6966') : '#a8653c';
          if (e > W - 0.8 && e < W + 1) {
            // inner face: four timber galleries
            const y = z % 7;
            return y < 1 ? '#5a3c26' : y < 3 ? (Math.floor(an * 3 + 300) % 2 ? '#a8744a' : '#7a5232') : y > 6 ? '#6a4830' : Math.floor(an / 1.8 + 60) % 2 ? '#3a281c' : '#8a5c3a';
          }
          if (e < 1.6) {
            if (z > t.h - 3) return '#4a3a2c';
            if (z < 5) return ashlar('#a39c8c', 3, 1.8, 2)(an + 200, z);
            const w = Math.abs(((an + 200) / 3.6) % 1 - 0.5) * 3.6;
            if (z > t.h - 10 && z < t.h - 5.4 && w < 0.55) return '#3a2a1e';
            if (z > t.h - 17 && z < t.h - 14 && w < 0.35) return '#4a3626';
            if (Math.abs(j - t.j) < 40 && i - t.i > -2 && Math.abs(an - (t.k ? 0 : t.r * Math.PI * 0.25)) < 1.8 && z < 11) return Math.abs(an - (t.k ? 0 : t.r * Math.PI * 0.25)) < 1.2 && z < 9.6 ? '#2a1c14' : '#b8b0a0';
            return mud('#cfa36c', 4)(an + 200, z);
          }
          return pave('#b3a894', i | 0, j | 0, 3, 3);
        }
        if (top > 1) return top - z > 0.8 ? '#8f7f58' : (Math.floor((i + j) * 1.4) % 2 ? '#4f8a3c' : '#6ba048'); // tea terraces
        const path = Math.abs(j - 43 - Math.sin(i / 9) * 3) < 1.6 || Math.abs(i - 69 - Math.sin(j / 8) * 2) < 1.4;
        return path ? nz('#c2b08c', i | 0, j | 0) : fbm(i / 9, j / 9, 5) > 0.56 ? (j % 2 < 1 ? '#6f9f46' : '#8ab552') : turf('#7aa24e', i | 0, j | 0);
      },
    });
    for (const t of ts) {
      const q = s.q(t.i + t.r * (t.k ? 1 : 0.7) + 0.5, t.j + (t.k ? 0 : t.r * 0.7) + 0.5, 12);
      L.add(t.i + t.j + t.r * 1.4, () => {
        lantern(ctx, q.x - 5, q.y, '#d8402f', f === 0);
        lantern(ctx, q.x + 3, q.y, '#d8402f', true);
      });
    }
    for (let k = 0; k < 34; k++) {
      const i = 2 + (h2(k, 5) % 124);
      const j = 2 + (h2(k, 6) % 80);
      const [t, d] = near(i, j);
      if (d < t.r + 4 || (k > 20 && j < 30)) continue;
      const q = s.q(i, j, Z(i, j));
      L.add(i + j, () => (k % 4 === 0 ? palm(ctx, q.x, q.y, 13, 2) : tree(ctx, q.x, q.y, 5 + (k % 3), pick(['#4a823a', '#5f9444'], k))));
    }
    crowd(s, 4, 40, 118, 5, 10, 105, undefined, 'cone');
    crowd(s, 6, 76, 110, 6, 8, 106);
  }, 2, 1);
}
