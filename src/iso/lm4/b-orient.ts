/** Part B, Egypt, Arabia and Iran: Djoser, Philae, the White Desert, Alexandria, Sinai, the Gulf
 *  cities, Hegra, Nizwa, Sanaa, Hormuz and Kandovan. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { strata, RIVER, SEA, len,
  along, asphalt, bands, battlement, block, boat, bush, bx, camel, car, cast, clamp, cobble, columns, course, cypress, crag, crowd, cross, dome, drum, ell, faceI, faceJ, fbm, finial, flag, floor, free,
  grass, h2, hillside, house, lamp, layer, line, minaret, over, palm, parasol, paving, person, pilasters, poly, px, relief, ribbon, rock, sand, scene, sea, shade, smooth, tree, turn, vn, wins, type Sc, type Wall,
} from './b-kit';

/** Weathered block courses for a relief face. */
const courses = (c: string, ch: number, bl: number, seed: number) => {
  const t = [0.8, 0.88, 0.94, 1, 1.04, 1.1].map((k) => shade(c, k));
  const joint = shade(c, 0.66);
  return (u: number, z: number) => {
    const r = Math.floor(z / ch);
    const x = u / bl + (r & 1) * 0.5;
    if (z - r * ch < 0.5) return joint;
    if (x - Math.floor(x) < 0.12) return shade(c, 0.78);
    return t[clamp(Math.floor(fbm(u / 5, z / 9, seed) * 4.4 + (h2(Math.floor(x), r, seed) % 3) * 0.7 - 0.2), 0, 5)];
  };
};

// ================================================================ Egypt

/** Pyramid of Djoser (Saqqara): six stepped mastaba tiers of weathered limestone inside the
 *  panelled enclosure wall, the Heb-Sed court chapels and the colonnaded entrance, open desert. */
export function djoser(): LandmarkSprite {
  const CI = 66, CJ = 38;
  const T = 16.5;
  const box = (i: number, j: number) => Math.max(Math.abs(i - CI) * 0.84, Math.abs(j - CJ)) + (fbm(i / 4, j / 4, 7) - 0.5) * 1.1;
  const pyr = (i: number, j: number) => {
    const d = box(i, j);
    let z = -1;
    for (let k = 0; k < 6; k++) { const e = 30 - k * 4.4 - d; if (e > 0) z = Math.max(z, k * T + T * clamp(e / 1.5 + 0.12) - (fbm(i / 3, j / 3, k + 2) > 0.68 ? 2.4 : 0)); }
    return z;
  };
  const hz = (i: number, j: number) => {
    const p = pyr(i, j);
    const rubbleH = 5 * smooth(35, 29, box(i, j)) * fbm(i / 3, j / 3, 9);
    return Math.max(p, 1.5 + fbm(i / 15, j / 12, 5) * 4 + rubbleH + 7 * smooth(6, 0, j) * fbm(i / 9, 2, 5));
  };
  return scene('djoserB', (s) => {
    const { ctx } = s;
    const LS = '#d2b684';
    const dune = sand('#dfc590', 4, 1);
    const st = courses(LS, 2.2, 1.5, 6);
    const flat = sand('#d9c294', 8);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.4, col: (i, j, z, g) => (g.slope === 9 ? (z % 5 < 0.5 ? '#b3925c' : '#c7a56c') : box(i, j) < 30.5 ? (g.slope > 0.9 ? st(along(i, j, g), z) : flat(i, j)!) : dune(i, j)!) });
    // fallen blocks on the ledges and round the foot
    for (let k = 0; k < 90; k++) { const h = h2(k, 6); const i = 30 + (h % 74); const j = 8 + ((h >>> 8) % 64); const d = box(i, j); if (d > 34 || (d < 29 && (30 - d) % 4.4 > 3.4)) continue; const q = s.q(i, j, hz(i, j)); px(ctx, q.x - 1, q.y - 1.5, 2.5, 1.5, shade(LS, 0.82 + (h % 4) * 0.09)); px(ctx, q.x - 1, q.y, 2.5, 0.5, '#8f7446'); }
    const W = '#e0ca9c';
    const panel = free((u, z, l) => { const m = u % 3.4; return z > 16.4 ? shade('#efdcb2', l) : z < 1.4 ? shade('#c9b080', l) : m < 1.1 && z < 15 ? shade(W, l * (m < 0.3 ? 0.62 : 0.76)) : null; });
    // Heb-Sed chapels with their curved cornices
    const L = layer();
    for (let k = 0; k < 5; k++) L.add(104 + 14 + k * 9, () => { const j = 10 + k * 9.4; block(s, 106, j, 2, 11, 7.6, 12, { c: '#dcc596', tex: 'ashlar', I: over(wins({ w: 0.8, z: 0, h: 7, sp: 7.6, trim: null, glass: '#5a4528' }), pilasters(7.6, 0.6, 0, 12, '#ecd9ae', 0)) }); faceI(s, 117, j, j + 7.6, 14, 19, (u, z) => (z - 14 < 4.4 * Math.sqrt(Math.max(0, 1 - ((u - j - 3.8) / 3.8) ** 2)) ? (z - 14 < 1 ? '#f0ddb4' : '#d3bb8a') : null)); });
    L.run();
    // enclosure: the restored corner, elsewhere low ruined courses
    block(s, 122, 4, 1, 4, 54, 5, { c: '#cbb17e', tex: 'rubble' });
    block(s, 122, 58, 1, 4, 22, 18, { c: W, tex: 'ashlar', o: panel });
    // entrance colonnade, roofless
    block(s, 84, 66, 2, 38, 1.5, 11, { c: W, tex: 'ashlar' });
    const pts: [number, number, number?][] = [];
    for (let k = 0; k < 10; k++) pts.push([87 + k * 3.5, 69.6, 13], [87 + k * 3.5, 74, 13]);
    columns(s, pts, 2, 13, '#e6d2a6', 0.9, 'doric');
    block(s, 60, 76, 1, 66, 4, 18, { c: W, tex: 'ashlar', o: over(wins({ w: 1.6, z: 0, h: 12, sp: 200, at: 53, trim: null, glass: '#4a3822' }), panel) });
    block(s, 6, 77, 1, 54, 3, 6, { c: '#cbb17e', tex: 'rubble', o: free((u, z) => (z > 2.5 + fbm(u / 4, 2, 6) * 5 ? '#dfc590' : null)), top: null });
    crowd(s, 20, 70, 54, 6, 10, 4, 3);
    crowd(s, 98, 10, 6, 44, 7, 6, 3);
    camel(s, 18, 62, 4); camel(s, 24, 66, 4);
  });
}

/** Egyptian figure in sunk relief, 0..1 across and up; true where the body is. */
const pharaoh = (x: number, y: number) => {
  if (y < 0 || y > 1 || Math.abs(x) > 0.5) return false;
  if (y < 0.32) return Math.abs(x - 0.16 * (0.4 - y) * 2.2 - 0.06) < 0.055 || Math.abs(x + 0.2 * (0.4 - y) * 2 + 0.02) < 0.055;
  if (y < 0.5) return Math.abs(x) < 0.17 - (y - 0.32) * 0.25;
  if (y < 0.76) return Math.abs(x) < 0.09 + (y - 0.5) * 0.42 || (Math.abs(y - 0.68 - x * 0.35) < 0.035 && x > 0 && x < 0.46);
  if (y < 0.86) return Math.abs(x - 0.02) < 0.075;
  return Math.abs(x) < 0.09 - (y - 0.86) * 0.3;
};
/** A battered temple pylon block with a cavetto cornice and carved kings. */
function pylon(s: Sc, i: number, j: number, z: number, a: number, b: number, h: number, c: string, seed: number) {
  const t = courses(c, 3, 2.4, seed);
  const k = 2.4;
  relief({ ...s, gy: s.gy - z }, {
    i0: i, j0: j, a, b, sun: 9,
    hz: (u, v) => Math.min(h, Math.max(0.5, (Math.min(u - i, i + a - u, v - j, j + b - v) / k) * h)),
    col: (u, v, y, g) => {
      if (y >= h - 0.4 && g.slope < 2) return shade(c, 1.12);
      const onI = g.ni > g.nj;
      const w = onI ? (v - j) / b : (u - i) / a;
      const n = onI ? Math.max(1, Math.round(b / 11)) : 1;
      const m = w * n - Math.floor(w * n) - 0.5;
      if (y > 5 && y < h * 0.56 && pharaoh(Math.floor(w * n) % 2 ? -m : m, (y - 5) / (h * 0.5))) return shade(c, 0.74);
      if (y > h * 0.62 && y < h * 0.88 && pharaoh(((w * n * 2) % 1) - 0.5, (y - h * 0.62) / (h * 0.24))) return shade(c, 0.78);
      if (Math.abs(y - h * 0.59) < 0.5) return shade(c, 0.8);
      return t(onI ? v : u, y);
    },
  });
  block(s, i + 1.7, j + 1.7, z + h, a - 3.4, b - 3.4, 2, { c, tex: 'plain', o: free((u, _, l) => (u % 0.9 < 0.35 ? shade(c, l * 0.8) : null)) });
  block(s, i + 1, j + 1, z + h + 2, a - 2, b - 2, 1.4, { c: shade(c, 1.1), tex: 'plain', top: shade(c, 1.04) });
}

/** Philae: the island temple of Isis on the Nile: the pylon with its reliefs, the colonnaded
 *  forecourt, Trajan's Kiosk on the water's edge, palms and white-sailed feluccas. */
export function philae(): LandmarkSprite {
  const dd = (i: number, j: number) => { const d = len((i - 62) / 56, (j - 41) / 36); return d > 1.3 ? d : d + (fbm(i / 8, j / 8, 5) - 0.5) * 0.2; };
  const Z = 8;
  const hz = (i: number, j: number) => { const d = dd(i, j); return d < 1 ? Math.min(Z, 1 + (1 - d) * 46 * (0.6 + crag(i / 5, j / 5, 4))) : -1; };
  return scene('philaeB', (s) => {
    sea(s, 0, 0, 128, 84, RIVER, { edge: (i, j) => (dd(i, j) - 1) * 44 + 0.2, shoal: '#5fa3a4', wide: 4, foam: false });
    boat(s, 14, 14, 'felucca', '#8a5a34');
    s.still((s, ctx) => {
      const C = '#dcc08c';
      const bank = hillside({ grass: '#7f9a4a', rock: '#8a7560', steep: 0.7, seed: 4, bed: 4 });
      const gr = sand('#d8c090', 5);
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 4, col: (i, j, z, g) => (z > Z - 1.4 && dd(i, j) < 0.86 ? gr(i, j)! : bank(i, j, z, g)) });
      for (const [i, j] of [[16, 34], [20, 50], [28, 60], [44, 14], [60, 11], [14, 42]] as const) palm(s, i, j, Z - 1, 24 + (i % 5));
      cast(s, 22, 24, 60, 32, 8, Z);
      // temple proper: hall and sanctuary behind the second pylon
      const carved: Wall = { c: C, tex: 'ashlar', o: over(bands([25, 1.4, '#eedcb4'], [1, 0.8, '#eedcb4']), free((u, z, l) => { const m = u % 8; return z > 5 && z < 22 && pharaoh(m / 8 - 0.5, (z - 5) / 16) ? shade(C, l * 0.76) : null; })) };
      block(s, 20, 28, Z, 24, 24, 26, carved);
      block(s, 42, 26, Z, 6, 28, 30, carved);
      pylon(s, 47, 23, Z, 8, 14, 42, C, 4);
      pylon(s, 47, 43, Z, 8, 14, 42, C, 5);
      block(s, 48.5, 36.5, Z, 5, 7, 28, { c: C, tex: 'ashlar', I: wins({ w: 1.7, z: 0, h: 20, sp: 7, trim: '#eedcb4', glass: '#4a3822' }) });
      // inner court with its birth house
      block(s, 56, 49, Z, 20, 8, 17, { ...carved, o: over(free((u, z, l) => { const m = u % 3.4; return z > 1.5 && z < 14 ? (m > 2.1 ? shade('#5a4630', l) : m < 0.5 ? shade(C, l * 0.84) : null) : null; }), bands([14.4, 1, '#eedcb4'])) });
      crowd(s, 57, 32, 18, 14, 8, 3, Z);
      pylon(s, 77, 14, Z, 9, 22, 58, C, 6);
      pylon(s, 77, 44, Z, 9, 22, 58, C, 7);
      block(s, 79, 35.4, Z, 5, 9.4, 36, { c: C, tex: 'ashlar', I: over(wins({ w: 2.2, z: 0, h: 27, sp: 9.4, trim: '#eedcb4', glass: '#4a3822' }), bands([32, 1, '#eedcb4'])) });
      for (const j of [34, 46.4]) { const q = s.q(87.4, j, Z); px(ctx, q.x - 1.5, q.y - 34, 3, 34, shade(C, 0.92)); px(ctx, q.x + 0.5, q.y - 34, 1, 34, shade(C, 1.14)); poly(ctx, [[q.x - 1.5, q.y - 34], [q.x + 1.5, q.y - 34], [q.x, q.y - 38]], '#e8d2a0'); }
      // forecourt colonnades towards the landing
      const colon = (j: number, wall: number) => {
        block(s, 88, wall, Z, 21, 1.2, 16, { c: C, tex: 'ashlar' });
        const p: [number, number, number?][] = [];
        for (let k = 0; k < 7; k++) p.push([89 + k * 3.2, j]);
        columns(s, p, Z, 14, '#e8d2a0', 0.85, 'corinthian');
        block(s, 88, Math.min(j, wall) - 0.8, Z + 14, 21, 4.8, 3.4, { c: C, tex: 'plain', o: bands([2.2, 1.2, '#eedcb4']) });
      };
      colon(27, 23.4);
      crowd(s, 89, 32, 18, 16, 12, 5, Z);
      colon(54, 57);
      // Trajan's Kiosk on the near shore
      const K = { i: 48, j: 61, a: 20, b: 11 };
      floor(s, K.i - 1, K.j - 1, K.a + 2, K.b + 2, paving('#cdb687', 2, 2, 4), Z);
      const pt: [number, number, number?][] = [];
      for (let k = 0; k <= 4; k++) pt.push([K.i + k * 5, K.j], [K.i + k * 5, K.j + K.b]);
      for (let k = 1; k <= 2; k++) pt.push([K.i, K.j + (k * K.b) / 3], [K.i + K.a, K.j + (k * K.b) / 3]);
      const back = pt.filter(([i, j]) => j === K.j || i === K.i);
      columns(s, back, Z, 26, '#e8d2a0', 1, 'corinthian');
      block(s, K.i - 1, K.j - 1, Z + 26, K.a + 2, 2, 5, { c: C, tex: 'ashlar' });
      block(s, K.i - 1, K.j - 1, Z + 26, 2, K.b + 2, 5, { c: C, tex: 'ashlar' });
      block(s, K.i, K.j + K.b - 0.4, Z, K.a, 0.8, 10, { c: C, tex: 'ashlar', o: bands([8.6, 1.4, '#eedcb4']) });
      block(s, K.i + K.a - 0.4, K.j, Z, 0.8, K.b, 10, { c: C, tex: 'ashlar', o: bands([8.6, 1.4, '#eedcb4']) });
      columns(s, pt.filter(([i, j]) => j === K.j + K.b || i === K.i + K.a), Z, 26, '#e8d2a0', 1, 'corinthian');
      block(s, K.i - 1, K.j + K.b - 1, Z + 26, K.a + 2, 2, 5, { c: C, tex: 'ashlar', o: bands([3.4, 1.6, '#f0dfb8']) });
      block(s, K.i + K.a - 1, K.j - 1, Z + 26, 2, K.b + 2, 5, { c: C, tex: 'ashlar', o: bands([3.4, 1.6, '#f0dfb8']) });
      for (const [i, j] of [[74, 72], [40, 72], [84, 70], [108, 34], [34, 66]] as const) palm(s, i, j, hz(i, j), 24 + (i % 4));
      for (let k = 0; k < 14; k++) { const h = h2(k, 5); const a = (h % 628) / 100; const i = 62 + Math.cos(a) * 50; const j = 41 + Math.sin(a) * 32; if (hz(i, j) > 1) bush(s, i, j, hz(i, j) - 0.5, 2.4, '#6f9444'); }
    });
    boat(s, 118, 58, 'felucca', '#8a5a34');
    boat(s, 92 + s.sway * 0.3, 79, 'felucca', '#a4713f');
    boat(s, 14, 72, 'row', '#3f78b0');
    boat(s, 114, 40, 'motor', '#f0ede2', 'j');
  }, 4, 3);
}

/** White Desert (Farafra): wind-carved chalk inselbergs, the famous "mushroom" and "chicken" on a
 *  white floor sprinkled with black pebbles, a camp fire by a tent and a white 4x4. */
export function whiteDesert(): LandmarkSprite {
  const crags: [number, number, number, number][] = [[14, 12, 13, 74], [40, 9, 10, 52], [8, 40, 9, 46], [104, 10, 12, 62], [78, 7, 7, 30], [120, 30, 6, 34], [10, 70, 8, 26]];
  const hz = (i: number, j: number) => {
    let z = 1 + fbm(i / 13, j / 9, 3) * 4;
    for (const [a, b, r, h] of crags) { const d = len(i - a, (j - b) * 1.15) / r + (fbm(i / 3.2, j / 3.2, a) - 0.5) * 0.7; if (d < 1.25) z = Math.max(z, h * smooth(1.05, 0.55, d) * (0.62 + crag(i / 6, j / 6, b + 3) * 0.55)); }
    return z;
  };
  return scene('whiteDesertB', (s) => {
    s.still((s, ctx) => {
      const chalk = rock('#ece4d4', 8, 5);
      const snd = sand('#e9ddc2', 6, 1.2);
      const crust = sand('#f4efe4', 3);
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.4, col: (i, j, z, g) => (g.slope > 0.6 ? chalk(i, j, z) : fbm(i / 8, j / 5, 12) > 0.5 ? crust(i, j)! : snd(i, j)!) });
      for (let k = 0; k < 420; k++) { const h = h2(k, 9); const i = (h % 1280) / 10; const j = ((h >>> 11) % 840) / 10; if (fbm(i / 7, j / 7, 21) < 0.46) continue; const q = s.q(i, j, hz(i, j)); px(ctx, q.x, q.y - 0.5, 0.5 + (k % 3) * 0.5, 0.5 + (k % 2) * 0.5, k % 4 ? '#3f3a36' : '#6d655c'); }
      const L = layer();
      // soft chalk: smooth mottling, a few wavering beds and small pits
      const er = (seed: number) => {
        const t = ['#d9d0bf', '#e6dece', '#efe8da', '#f7f2e8'];
        return (az: number, z: number) => {
          const w = z + fbm(az * 7, 2, seed) * 5;
          if (w % 6.5 < 0.5 && vn(az * 26, z, seed) > 0.34) return '#c4b9a5';
          if (vn(az * 60, z * 0.9, seed + 3) > 0.9) return '#cbc1ae';
          return t[clamp(Math.floor(fbm(az * 14, z / 5, seed + 1) * 5.4 - 0.7), 0, 3)];
        };
      };
      const mush = (i: number, j: number, k: number, seed: number) => L.add(i + j, () => {
        const z = hz(i, j) - 1;
        const q = s.q(i, j, z); ell(ctx, q.x - 8 * k, q.y + 2 * k, 15 * k, 5 * k, 'rgba(70,62,84,0.24)');
        const a = er(seed);
        turn(s, i, j, z, [[0, 5.4 * k], [3 * k, 3.6 * k], [9 * k, 2.4 * k], [17 * k, 1.9 * k], [22 * k, 2.6 * k], [25 * k, 5.4 * k], [29 * k, 6.6 * k], [35 * k, 6.2 * k], [40 * k, 4.2 * k], [43 * k, 1.8 * k], [44 * k, 0]], '#efe8da', { tex: (az, y) => (y > 21 * k && y < 25.6 * k ? '#b9ae9c' : a(az, y)) });
        turn(s, i + 3 * k, j - 2.4 * k, z + 27 * k, [[0, 3 * k], [5 * k, 3.6 * k], [9 * k, 2.4 * k], [11 * k, 0]], '#efe8da', { tex: a });
      });
      mush(62, 40, 1.35, 3);
      mush(96, 46, 0.62, 5);
      mush(34, 58, 0.55, 7);
      mush(112, 60, 0.45, 9);
      mush(48, 26, 0.5, 11);
      // the "chicken" beside the great mushroom
      L.add(76 + 46, () => {
        const i = 78, j = 44, z = hz(i, j) - 1;
        const q = s.q(i, j, z); ell(ctx, q.x - 8, q.y + 1, 15, 4.6, 'rgba(70,62,84,0.24)');
        const a = er(13);
        turn(s, i, j, z, [[0, 3.8], [4, 2.4], [8, 3], [11, 5], [16, 5.8], [21, 4.6], [24, 2.6], [25, 0]], '#efe8da', { tex: a });
        turn(s, i + 2.6, j - 2.6, z + 19, [[0, 2.4], [6, 1.6], [10, 1.6], [13, 2.2], [16, 1.7], [18, 0]], '#f2ecdf', { tex: a });
        const h = s.q(i + 2.6, j - 2.6, z + 32); poly(ctx, [[h.x + 3, h.y - 1.5], [h.x + 8.5, h.y + 1], [h.x + 3, h.y + 2]], '#ded4c2'); px(ctx, h.x + 2, h.y - 1.5, 1, 1, '#6d655c');
        turn(s, i - 3.4, j + 3.4, z + 17, [[0, 2.4], [5, 2], [10, 1], [12, 0]], '#e6decf', { tex: a });
      });
      for (let k = 0; k < 16; k++) { const h = h2(k, 27); const i = 24 + (h % 98); const j = 20 + ((h >>> 8) % 60); L.add(i + j, () => turn(s, i, j, hz(i, j) - 1, [[0, 1.8], [2, 1.4], [4 + (h % 4), 1.7], [6 + (h % 4), 1], [7 + (h % 4), 0]], '#efe8da', { tex: er(k) })); }
      L.run();
      // camp: a striped tent, rugs, a jeep
      const z = hz(76, 70);
      const t = s.q(70, 70, z);
      ell(ctx, t.x - 2, t.y + 1, 19, 6, 'rgba(70,62,84,0.24)');
      for (let k = 0; k < 9; k++) { const x = t.x - 16 + k * 3.6; poly(ctx, [[x, t.y - 1 + k * 0.5], [x + 3.6, t.y - 0.5 + k * 0.5], [t.x + 1 + (k - 4) * 0.7, t.y - 13], [t.x + (k - 4) * 0.7, t.y - 13]], k % 2 ? '#a8432f' : '#e6d6b4'); }
      poly(ctx, [[t.x - 2, t.y + 0.5], [t.x + 4, t.y + 1.5], [t.x + 1, t.y - 8]], '#3a2a20');
      floor(s, 80, 72, 7, 5, (i, j) => ((i * 2) % 2 < 0.5 || Math.floor(j * 2) % 3 === 0 ? '#c9a24a' : '#9a3226'), z + 0.3);
      car(s, 98, 68, hz(99, 69), '#f3f3ef', 'i', true);
      for (const [i, j, k] of [[82, 78, 2], [90, 73, 5], [87, 79, 9], [79, 72, 12]] as const) { const q = s.q(i, j, z); person(ctx, q.x, q.y, k, ['#e6d6b4', '#3f6a8a', '#8a4a34', '#f0ece0'][k % 4], k % 2 === 0); }
      camel(s, 104, 77, hz(104, 77));
    });
    // the camp fire
    const q = s.q(88, 76, hz(88, 76));
    const { f } = s;
    ell(s.ctx, q.x, q.y, 12, 5, 'rgba(255,180,80,0.16)');
    for (const x of [-2.5, 0, 2.5]) px(s.ctx, q.x + x - 1, q.y - 1, 2.5, 1, '#5a3a24');
    const h = [7, 9, 6, 8][f];
    poly(s.ctx, [[q.x - 2.6, q.y - 1], [q.x + 2.6, q.y - 1], [q.x + (f - 1.5) * 0.7, q.y - h]], '#e8742a');
    poly(s.ctx, [[q.x - 1.5, q.y - 1], [q.x + 1.5, q.y - 1], [q.x + (f - 1.5) * 0.4, q.y - h * 0.66]], '#fbd25a');
    px(s.ctx, q.x + 2 - f, q.y - h - 3 - f, 0.5, 0.5, '#f6a24a');
  }, 4, 4);
}

/** Bibliotheca Alexandrina: the vast tilted disc roof of glass panels sloping to the sea, the granite
 *  drum wall carved with letters of every alphabet, the planetarium sphere and pool, students, the
 *  Corniche and the Qaitbay citadel on the harbour. */
export function bibliotheca(): LandmarkSprite {
  const CI = 46, CJ = 40, R = 37;
  const top = (i: number) => 66 - (i - CI + R) * 0.76;
  return scene('bibliothecaB', (s) => {
    sea(s, 112, 0, 16, 84, SEA, { foam: false });
    s.still((s, ctx) => {
      const pv = paving('#cfc6b4', 3, 3, 6);
      const road = asphalt('#5b5f64', 104.5);
      floor(s, 0, 0, 112, 84, (i, j) => {
        const d = len(i - CI, j - CJ);
        if (i > 99 && i < 110) return Math.abs(i - 104.5) < 0.3 && j % 5 < 2.8 ? '#ebe8dc' : i < 99.6 || i > 109.4 ? '#a59d8c' : road(j, i);
        if (i >= 110) return '#dcd3c0';
        if (d < R + 6 && d > R && i > CI - 6) return vn((i - j) / 5, (i + j) * 0.8, 4) > 0.66 ? '#7db4c8' : '#4f8ea8';
        if (d < R + 7) return '#a59d8c';
        return pv(i, j);
      });
      faceI(s, 112, 0, 84, -5, 0, (u, z) => (u % 4 < 0.3 ? '#9a917e' : '#bdb39e'));
      { const q = s.q(CI - 12, CJ + 14); ell(ctx, q.x - 4, q.y, R * 2, R, 'rgba(26,28,44,0.2)'); }
      // the tilted glass disc
      relief(s, {
        i0: CI - R - 1, j0: CJ - R - 1, a: 2 * R + 2, b: 2 * R + 2, sun: 60,
        hz: (i, j) => (len(i - CI, j - CJ) < R ? top(i) : -1),
        col: (i, j, z, g) => {
          const d = len(i - CI, j - CJ);
          if (z < g.top - 1) return '#7d776c';
          if (d > R - 1.6) return '#e9edf0';
          const u = (i - CI) / 4.2 + 40, v = (j - CJ) / 4.2 + 40;
          const x = u - Math.floor(u), y = v - Math.floor(v);
          if (x < 0.07 || y < 0.07) return '#eef2f4';
          const hv = h2(Math.floor(u), Math.floor(v), 3) % 4;
          // each bay: an eyelid skylight set in brushed aluminium
          if (x > 0.24 && x < 0.86 && y > 0.2 && y < 0.84) return x + y < 0.98 ? ['#9fc6d8', '#8fbbd0', '#abd0df', '#86b2c8'][hv] : x + y < 1.05 ? '#e3eaee' : ['#4f7f98', '#5a8aa2', '#467690', '#5a8aa2'][hv];
          return ['#b9c4cb', '#c3cdd3', '#b0bcc4', '#c3cdd3'][hv];
        },
      });
      // the granite wall with its letters
      const G = '#a89f92';
      const glyph = (u: number, z: number) => {
        const c = Math.floor(u / 2.1), r = Math.floor(z / 5.4);
        const x = Math.floor(((u / 2.1) % 1) * 5), y = Math.floor(((z / 5.4) % 1) * 6);
        const h = h2(c, r, 9);
        return x < 4 && y > 0 && y < 5 && h % 5 !== 0 && ((h >>> (((x + y * 4) * 3) % 23)) & 3) === 0;
      };
      ribbon(s, (t) => { const a = -0.785 + t * Math.PI; return [CI + Math.cos(a) * R, CJ + Math.sin(a) * R]; }, () => 0, (t) => top(CI + Math.cos(-0.785 + t * Math.PI) * R), (u, z, t) => {
        const a = -0.785 + t * Math.PI;
        const l = 0.72 + 0.26 * Math.max(0, Math.cos(a + 0.35));
        const tp = top(CI + Math.cos(a) * R);
        if (z > tp - 1.4) return shade('#e4e0d6', l);
        const j = z % 5.4 < 0.5 || (u + Math.floor(z / 5.4) * 2.1) % 4.2 < 0.25;
        return shade(G, l * (j ? 0.8 : glyph(u, z) ? 0.66 : [0.95, 1, 1.05, 1][h2(Math.floor((u + Math.floor(z / 5.4) * 2.1) / 4.2), Math.floor(z / 5.4)) % 4]));
      });
      // entrance bridge and the conference hall beside it
      block(s, 60, 74, 0, 30, 8, 12, { c: '#cfd4d6', tex: 'plain', o: free((u, z, l) => (z > 2 && z < 10 ? shade(u % 2.4 < 0.3 ? '#eef0f0' : '#6f98ac', l) : null)), top: '#b9c0c4' });
      // planetarium: a dark sphere ringed with light bands over a sunken court
      const P = s.q(90, 62);
      ell(ctx, P.x, P.y + 1, 25, 12, '#5f594f'); ell(ctx, P.x, P.y + 1.4, 23, 10.6, '#8d8577');
      const r0 = 15;
      for (let y = -r0; y <= r0; y += 0.5) {
        const w = Math.sqrt(r0 * r0 - y * y);
        for (let x = -w; x < w; x += 0.5) {
          const n = Math.sqrt(Math.max(0, r0 * r0 - x * x - y * y)) / r0;
          const lat = (y * 0.86 - n * r0 * 0.5) / r0;
          const band = ((lat + 2) * 7.5) % 1 < 0.14;
          const l = 0.62 + 0.34 * n + (x / r0) * 0.24 - (y / r0) * 0.22;
          px(ctx, P.x + x, P.y - 12 + y, 0.5, 0.5, shade(band ? '#b9d3de' : '#4a5660', Math.round(l * 14) / 14));
        }
      }
      ell(ctx, P.x + 6, P.y - 20, 2, 1.2, '#dfe9ee');
      for (let j = 3; j < 84; j += 9) palm(s, 97, j, 0, 23);
      for (let k = 0; k < 7; k++) car(s, k % 2 ? 106 : 100.6, 4 + k * 12, 0, ['#c23a2e', '#f0f0ec', '#e0b03c', '#3f78b0', '#33383c', '#f0f0ec', '#e0b03c'][k], 'j');
      for (let j = 6; j < 84; j += 13) lamp(s, 111, j, 0, 14);
      crowd(s, 78, 2, 18, 13, 12, 4);
      crowd(s, 6, 74, 52, 9, 14, 7);
      crowd(s, 92, 74, 6, 9, 5, 9);
      crowd(s, 110.6, 2, 0.8, 80, 9, 3);
      // Qaitbay's fort out on its mole
      const Q = '#e4d3ac';
      block(s, 114, 2, -1, 14, 18, 3, { c: '#a89a80', tex: 'rubble' });
      block(s, 116, 5, 2, 10, 12, 15, { c: Q, tex: 'ashlar', o: wins({ w: 0.4, z: [4, 10], h: 3, sp: 3 }) });
      battlement(s, 116, 5, 17, 10, 12, Q, { h: 2 });
      block(s, 118, 8, 17, 6, 6, 7, { c: Q, tex: 'ashlar' }); battlement(s, 118, 8, 24, 6, 6, Q, { h: 2 });
      for (const [i, j] of [[116.4, 16.6], [125.6, 16.6], [125.6, 5.4]] as const) { turn(s, i, j, 2, [[0, 1.7], [18, 1.7]], Q, { tex: course(Q, 1.7, 3), top: Q }); }
      flag(s, 121, 11, 24, 9, ['#c23a2e', '#f4f4f0', '#23262a'], false, 7, 4.5);
    });
    boat(s, 121, 34, 'sail', '#f5f6f2', 'j');
    boat(s, 122, 54 + s.sway * 0.3, 'fishing', '#3f78b0', 'j');
    boat(s, 119, 74, 'fishing', '#c23a2e', 'j');
  }, 4, 3);
}

/** Saint Catherine's Monastery (Sinai): the granite fortress walls at the foot of the red mountains,
 *  the basilica with its bell tower and the little white minaret, the garden, monks and camels, the
 *  zigzag path up Mount Sinai. */
export function sinai(): LandmarkSprite {
  const hz = (i: number, j: number) => {
    const a = 142 * smooth(32, 2, j + fbm(i / 10, j / 14, 5) * 15 - 6 + (i > 60 ? (i - 60) * 0.06 : 0)) * (0.42 + crag(i / 21, j / 18, 6) * 0.72) * (0.72 + 0.3 * Math.cos((i - 26) / 24));
    const b = 104 * smooth(28, 2, i + fbm(j / 10, i / 14, 9) * 14 - 6) * (0.42 + crag(j / 17, i / 15, 8) * 0.72) * smooth(92, 58, j);
    return 2 + Math.max(a, b) + fbm(i / 9, j / 9, 3) * 4;
  };
  return scene('sinaiB', (s) => {
    const { ctx } = s;
    const gran = rock('#b06a4a', 9, 13);
    const dry = sand('#cf9f76', 5);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.4, col: (i, j, z, g) => (g.slope > 0.62 + fbm(i / 4, j / 4, 4) * 0.3 || g.slope === 9 ? gran(i, j, z) : (j > 68 && j < 74 + Math.sin(i * 0.1) * 2 ? '#dcb48a' : dry(i, j)!)) });
    // the steps of repentance zigzagging up the flank
    { let pr: { x: number; y: number } | null = null; for (let t = 0; t <= 1; t += 0.004) { const j = 30 - t * 24; const i = 33 + Math.asin(Math.sin(t * 34)) * (5.5 - t * 3); const q = s.q(i, j, hz(i, j) + 1); if (pr && Math.abs(q.y - pr.y) < 7) line(ctx, pr.x, pr.y, q.x, q.y, '#ecc9a0', 0.5); pr = q; } }
    const W = '#b98d6c';
    const Z = 5;
    const i0 = 42, j0 = 36, A = 50, B = 27;
    const wall: Wall = { c: W, tex: 'ashlar', o: over(wins({ w: 0.35, z: 15, h: 4, sp: 6, trim: null, glass: '#4a3426' }), free((u, z, l) => (Math.abs(u % 16 - 8) < 0.9 && z < 21 ? shade('#c79c7a', l) : null))) };
    cast(s, i0, j0, A, B, 8, Z);
    block(s, i0, j0, Z, A, 2.6, 26, wall); battlement(s, i0, j0, Z + 26, A, 2.6, W, { h: 2.4 });
    block(s, i0, j0, Z, 2.6, B, 26, wall); battlement(s, i0, j0, Z + 26, 2.6, B, W, { h: 2.4 });
    floor(s, i0 + 2.6, j0 + 2.6, A - 5, B - 5, paving('#c9a582', 2, 2, 5), Z + 9);
    const G = Z + 9;
    const L = layer();
    const cell = (i: number, j: number, a: number, b: number, h: number, c: string) => L.add(i + j + (a + b) / 2, () => { block(s, i, j, G, a, b, h, { c, tex: 'plaster', o: wins({ w: 0.55, z: h > 14 ? [4, 12] : 5, h: 4, sp: 3, arch: true, trim: null }) }); battlement(s, i, j, G + h, a, b, c, { h: 1.4, solid: 1.4 }); });
    cell(46, 39.5, 30, 6, 19, '#e3cdaa');
    cell(77, 39.5, 12, 7, 14, '#d6b48e');
    cell(45.5, 46, 6, 13, 16, '#e9d8b8');
    L.add(56 + 53, () => {
      block(s, 54, 48.5, G, 26, 9.5, 11, { c: '#c79c7a', tex: 'ashlar', o: wins({ w: 0.5, z: 4, h: 4, sp: 3.6, arch: true, trim: null }), top: '#a59a90' });
      house(s, 54, 50.5, G + 11, 26, 5.5, 4, 5, { c: '#c79c7a', tex: 'ashlar', o: wins({ w: 0.4, z: 1, h: 2, sp: 2.6, trim: null }) }, { c: '#8f969a', cover: 'metal' });
      block(s, 79, 50, G, 5.4, 5.4, 25, { c: '#ead9ba', tex: 'ashlar', o: over(wins({ w: 0.6, z: 17, h: 5, sp: 2.7, at: 1.35, arch: true, glass: '#4a3a2c' }), bands([15, 0.8, '#fbf0d8'], [23.6, 1.4, '#fbf0d8'])) });
      drum(s, 81.7, 52.7, G + 25, 1.7, 4, '#ead9ba', 6); dome(s, 81.7, 52.7, G + 29, 1.8, 4, '#8f969a'); const q = s.q(81.7, 52.7, G + 33); cross(ctx, q.x, q.y, 6);
    });
    L.add(72 + 60, () => minaret(s, 69, 60, G, 32, '#f2ebdc', { r: 1.1, gal: [0.66], cap: '#e6dcc6', capH: 6, foot: 6 }));
    L.run();
    crowd(s, 54, 58.6, 30, 1.4, 5, 4, G, ['#23232a', '#2b2b32'], true);
    block(s, i0, j0 + B - 2.6, Z, A, 2.6, 26, wall); battlement(s, i0, j0 + B - 2.6, Z + 26, A, 2.6, W, { h: 2.4 });
    block(s, i0 + A - 2.6, j0, Z, 2.6, B, 26, { ...wall, I: over(wins({ w: 1.5, z: 0, h: 11, sp: 100, at: 14, arch: true, glass: '#3f2c20', trim: '#dcb893' }), wall.o!) }); battlement(s, i0 + A - 2.6, j0, Z + 26, 2.6, B, W, { h: 2.4 });
    // walled garden
    for (let k = 0; k < 34; k++) { const h = h2(k, 12); const i = 97 + (h % 28); const j = 30 + ((h >>> 8) % 30); if (k % 3) tree(s, i, j, hz(i, j), 4 + (h % 2), '#8a9a5a'); else cypress(s, i, j, hz(i, j), 18 + (h % 6)); }
    crowd(s, 94, 62, 30, 6, 7, 5, (i, j) => hz(i, j), ['#23232a', '#2b2b32', '#3a3030'], true);
    crowd(s, 40, 67, 60, 6, 9, 8, (i, j) => hz(i, j));
    for (const [i, j] of [[60, 74], [68, 76], [104, 72], [112, 75]] as const) camel(s, i, j, hz(i, j));
  });
}

// ================================================================ the Gulf

/** A modern tower: glazed bays, floor plates, balconies, a stepped crown. */
function sky(s: Sc, i: number, j: number, a: number, b: number, h: number, c: string, glass: string, kind: number) {
  const f = free((u, z, l) => {
    const fl = z % 3;
    if (z < 5) return shade(u % 2.2 < 0.3 ? c : '#33424e', l);
    if (kind === 0) return fl < 0.6 ? shade(c, l) : u % 1.6 < 0.25 ? shade(c, l * 0.92) : shade(glass, l * (0.92 + (h2(Math.floor(u / 1.6), Math.floor(z / 3), 3) % 5) * 0.05));
    if (kind === 1) { const m = u % 5; return m < 1.7 ? (fl < 1 ? shade(c, l * 1.06) : shade(glass, l * 0.72)) : fl < 1 || m > 4.6 ? shade(c, l) : shade(glass, l * (0.95 + (h2(Math.floor(u / 5), Math.floor(z / 3), 4) % 3) * 0.08)); }
    return u % 2.4 < 0.7 ? shade(c, l * 1.02) : fl < 0.5 ? shade(glass, l * 0.72) : shade(glass, l * (0.96 + (h2(Math.floor(u / 2.4), Math.floor(z / 3), 5) % 4) * 0.06));
  });
  cast(s, i, j, a, b, 9);
  block(s, i, j, 0, a, b, h, { c, tex: 'plain', o: f, top: shade(c, 0.86) });
  block(s, i + 1.4, j + 1.4, h, a - 2.8, b - 2.8, 7, { c, tex: 'plain', o: f, top: shade(c, 0.9) });
  bx(s, i + a * 0.35, j + b * 0.35, h + 7, a * 0.3, b * 0.3, 4, shade(c, 0.92));
}

/** Dubai Marina: towers crowding both banks of the winding marina canal (the twisting Cayan among
 *  them), white yachts, and the giant Ain Dubai wheel behind. */
export function marina(): LandmarkSprite {
  const mid = (i: number) => 41 + Math.sin(i * 0.045 + 0.6) * 6;
  return scene('marinaB', (s) => {
    const { ctx, f } = s;
    // the wheel, out beyond the towers
    const w = s.q(4, 60, 74);
    const R = 60;
    for (const x of [-22, 22]) for (const k of [0, 1, 2]) line(ctx, w.x + k, w.y, w.x + x + k, w.y + 74, k ? '#c3ced6' : '#8d9aa4', 1);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832 + f * 0.065; line(ctx, w.x, w.y, w.x + Math.cos(a) * R * 0.86, w.y + Math.sin(a) * R, '#aebac3', 0.5); }
    for (let a = 0; a < 6.2832; a += 0.006) { px(ctx, w.x + Math.cos(a) * R * 0.86, w.y + Math.sin(a) * R, 1.5, 1.5, Math.cos(a) > 0 ? '#eef3f6' : '#c9d4db'); px(ctx, w.x + Math.cos(a) * (R - 4) * 0.86, w.y + Math.sin(a) * (R - 4), 0.5, 0.5, '#97a5af'); }
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832 + f * 0.065; const x = w.x + Math.cos(a) * (R + 4) * 0.86, y = w.y + Math.sin(a) * (R + 4); ell(ctx, x, y, 2.4, 1.8, '#e6edf1'); px(ctx, x - 1.5, y - 0.5, 3.5, 1, '#5f8ba6'); }
    ell(ctx, w.x, w.y, 4, 4, '#dfe7ec'); ell(ctx, w.x, w.y, 2, 2, '#8d9aa4');
    sea(s, 0, 24, 128, 36, SEA, { foam: false });
    s.still((s, ctx) => {
      const pv = paving('#d3cbbb', 2.6, 2.6, 5);
      const road = asphalt('#5d6166');
      const verge = grass('#6f9c4a');
      const bank = (i: number, j: number) => Math.abs(j - mid(i)) - 10.5;
      floor(s, 0, 0, 128, 84, (i, j) => { const e = bank(i, j); return e < 0 ? null : e < 0.8 ? '#f0ebe0' : e < 5 ? pv(i, j) : j > 71 && j < 80 ? (Math.abs(j - 75.5) < 0.25 && i % 5 < 2.8 ? '#ebe8dc' : road(i, j)) : e < 7 ? verge(i, j) : pv(i, j); });
      const T: [number, number, number, number, number, string, string, number][] = [
        [6, 5, 13, 13, 118, '#cfc6b4', '#6f9ab4', 1], [24, 2, 13, 13, 172, '#b9c4cc', '#5588a8', 0], [42, 6, 12, 12, 132, '#ded6c6', '#7ba3b8', 2], [58, 1, 13, 14, 186, '#a4b6c2', '#4a7c9e', 2],
        [76, 5, 12, 12, 146, '#d6cebf', '#7299ae', 1], [92, 2, 13, 13, 164, '#c3cdd4', '#5b91b0', 0], [110, 6, 13, 12, 112, '#d9cdb8', '#6d99b2', 1],
      ];
      for (const t of T) sky(s, ...t);
      { const q = s.q(64.5, 8, 197); px(ctx, q.x, q.y - 14, 1, 14, '#dfe7ec'); }
      for (let i = 3; i < 128; i += 7) palm(s, i, mid(i) - 13.4, 0, 18);
      crowd(s, 0, 25, 126, 2, 14, 4, 0);
      // near bank: the promenade, low podiums and a few towers leaving the water in view
      for (let i = 5; i < 128; i += 7) palm(s, i, mid(i) + 13, 0, 18);
      for (let i = 10; i < 126; i += 9) parasol(s, i, mid(i) + 12, 0, i % 2 ? '#f3efe4' : '#3f8fb0');
      crowd(s, 4, 55, 120, 6, 26, 9);
      // Cayan Tower: every storey turned a little further
      const CI = 42, CJ = 64, N = 46;
      { const q = s.q(CI - 5, CJ + 3); ell(ctx, q.x, q.y, 20, 8, 'rgba(26,28,44,0.24)'); }
      for (let k = 0; k < N; k++) {
        const a = 0.5 + (k / N) * 1.5708;
        const r = 9.4;
        const P = [0, 1, 2, 3].map((n) => { const t = a + n * 1.5708; return [CI + Math.cos(t) * r, CJ + Math.sin(t) * r] as const; });
        for (let n = 0; n < 4; n++) {
          const p = P[n], q = P[(n + 1) % 4];
          const mi = (p[0] + q[0]) / 2 - CI, mj = (p[1] + q[1]) / 2 - CJ;
          if (mi + mj <= 0.2) continue;
          const l = 0.7 + 0.28 * clamp((mi - mj * 0.4) / 7 + 0.3);
          const A = s.q(p[0], p[1], k * 3.3), B = s.q(q[0], q[1], k * 3.3);
          poly(ctx, [[A.x, A.y], [B.x, B.y], [B.x, B.y - 3.5], [A.x, A.y - 3.5]], shade('#5f8ea8', l));
          for (let t = 0.06; t < 1; t += 0.13) px(ctx, A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t - 3, 0.5, 2.5, shade('#d9e2e7', l));
          line(ctx, A.x, A.y - 3, B.x, B.y - 3, shade('#e6ecef', l), 0.5);
        }
        if (k === N - 1) poly(ctx, P.map(([i, j]) => { const q = s.q(i, j, N * 3.3); return [q.x, q.y] as [number, number]; }), '#c3ced6');
      }
      sky(s, 2, 61, 11, 9, 30, '#d9cdb8', '#6d99b2', 1);
      sky(s, 104, 61, 11, 9, 54, '#cfd6da', '#5b91b0', 0);
      for (let k = 0; k < 9; k++) car(s, 6 + k * 13.5, k % 2 ? 72 : 76.4, 0, ['#f0f0ec', '#c23a2e', '#33383c', '#e0b03c', '#f0f0ec', '#3f78b0', '#f0f0ec', '#6d7276', '#c23a2e'][k], 'i', k === 4);
      for (let i = 2; i < 128; i += 9) palm(s, i, 82, 0, 16);
    });
    boat(s, 78 + s.sway * 0.5, mid(78) - 2, 'yacht', '#f7f7f4');
    boat(s, 98, mid(98) - 4, 'yacht', '#f3f3ef');
    boat(s, 110, mid(110) + 5, 'motor', '#f0f0ec');
    boat(s, 68, mid(68) + 5, 'dhow', '#8a5a34');
    boat(s, 36, mid(36) - 5, 'motor', '#f3f3ef');
  }, 4, 3);
}

/** Wind tower with arched openings and the pole ends that brace it. */
function barjeel(s: Sc, i: number, j: number, z: number, h: number, c: string, w = 4.4) {
  const o = over(
    free((u, y, l) => {
      if (y < h * 0.42) return null;
      const m = Math.abs(((u / w) * 2) % 1 - 0.5);
      const t = h * 0.88 - (m / 0.34) ** 2 * h * 0.12;
      if (m < 0.34 && y < t) return m < 0.06 ? shade(c, l) : shade('#5a4632', 0.7 + l * 0.3);
      return null;
    }), bands([h * 0.38, 0.8, shade(c, 1.12)], [h - 1.4, 1.4, shade(c, 1.12)]),
  );
  block(s, i, j, z, w, w, h, { c, tex: 'plaster', o });
  for (const y of [0.34, 0.66]) for (let k = 0.8; k < w; k += 1.3) { const a = s.q(i + k, j + w, z + h * y + (y > 0.5 ? h * 0.26 : 0)); px(s.ctx, a.x - 2, a.y, 2, 0.5, '#6d4c30'); const b = s.q(i + w, j + k, z + h * y + (y > 0.5 ? h * 0.26 : 0)); px(s.ctx, b.x, b.y, 2, 0.5, '#8a623e'); }
}

/** gulfOldTownB: Al Fahidi (coral-stone houses with barjeels by the Creek, abras and dhows),
 *  Souq Waqif (mud-plastered souk with timber beams, falcons on perches, spice sacks) and Yazd
 *  (adobe roofs, domes, tall ribbed badgirs, the cistern with four towers, the fire temple). */
export function gulfOldTown(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'fahidi');
  return style === 'waqif' ? souqWaqif() : style === 'yazd' ? yazd() : alFahidi();
}

function alFahidi(): LandmarkSprite {
  return scene('gulfOldTownB', (s) => {
    sea(s, 0, 66, 128, 18, SEA, { foam: false });
    s.still((s) => {
      const dirt = sand('#d9c5a0', 5);
      floor(s, 0, 0, 128, 66, (i, j) => (j > 57 ? paving('#d6c8ae', 2.4, 2.4, 5)(i, j) : dirt(i, j)));
      faceJ(s, 66, 0, 128, -4, 0, (u) => (u % 5 < 0.4 ? '#7a6a52' : '#a08e70'));
      const L = layer();
      const pal = ['#e6d3ac', '#dcc598', '#efe0c0', '#d6bd90'];
      const ho = (i: number, j: number, a: number, b: number, h: number, k: number) => L.add(i + j + (a + b) / 2, () => {
        const c = pal[k % 4];
        const o = over(
          wins({ w: 0.95, z: 0, h: 8.5, sp: 9, at: 3, trim: '#f2e6cc', glass: '#6a4426' }, { w: 0.55, z: 4, h: 4, sp: 9, at: 7, trim: '#f2e6cc', glass: '#6a4426', bars: true }, { w: 0.4, z: h - 5, h: 2.6, sp: 3, arch: 'point', trim: null, glass: '#7a5f40' }),
          bands([h - 1, 1, shade(c, 1.12)]),
        );
        block(s, i, j, 0, a, b, h, { c, tex: 'plaster', seed: k, o });
        // open courtyard in the roof, crenellated parapet
        if (a > 12) { floor(s, i + 4, j + 3.4, a - 8, b - 6.8, () => '#8d7550', h); faceJ(s, j + 3.5, i + 4, i + a - 4, h - 6, h, (u) => (u % 2.4 < 0.7 ? '#7a6242' : '#a68c62')); faceI(s, i + 4.1, j + 3.4, j + b - 3.4, h - 6, h, (u) => (u % 2.4 < 0.7 ? '#96794f' : '#c9ac7c')); floor(s, i + 6, j + 5, a - 10, b - 8.4, () => '#c0a678', h - 5); }
        battlement(s, i, j, h, a, b, c, { h: 2.6, step: 1.6, solid: 1 });
        if (k % 2 === 0) barjeel(s, i + a - 6.2, j + 1.6, h, 20 + (k % 3) * 2, c);
      });
      let k = 0;
      for (const [j, b] of [[2, 13], [19, 13], [37, 13]] as const) for (let i = 2 + (j % 5); i < 116; i += 19) ho(i, j, 15 + (k % 2), b, 13 + ((k * 5) % 4) * 2, k++);
      for (const [i, j] of [[18, 34], [57, 17], [95, 35], [121, 20], [38, 52], [76, 52]] as const) L.add(i + j, () => palm(s, i, j, 0, 24));
      L.add(122 + 48, () => minaret(s, 121, 46, 0, 44, '#efe0c0', { r: 1.5, gal: [0.68], cap: '#dcc598', capH: 8 }));
      L.run();
      crowd(s, 2, 51, 124, 13, 34, 5, 0, ['#f4f1e8', '#f4f1e8', '#23232a', '#c23a2e', '#3f78b0', '#e0b03c'], true);
      for (let i = 6; i < 128; i += 22) lamp(s, i, 64, 0, 13);
      for (let i = 14; i < 120; i += 26) { block(s, i, 66, -3, 5, 4, 2.4, { c: '#8a623e', tex: 'planks' }); }
    });
    const { ctx } = s;
    // abras: open ferries with a canopy
    const abra = (i: number, j: number) => { boat(s, i, j, 'row', '#8a5a34'); const q = s.q(i, j); for (const x of [-6, 5]) px(ctx, q.x + x, q.y - 8 + x * 0.5, 0.5, 7, '#5a3a24'); poly(ctx, [[q.x - 9, q.y - 11.5], [q.x - 4, q.y - 13], [q.x + 9, q.y - 6.5], [q.x + 4, q.y - 5]], '#ded2b8'); for (const x of [-4, -1, 2]) person(ctx, q.x + x, q.y - 1 + x * 0.5, Math.round(x + i), undefined); };
    abra(26 + s.sway * 0.5, 75);
    abra(72 - s.sway * 0.4, 73);
    boat(s, 50, 79, 'dhow', '#7a4f2e');
    boat(s, 104, 76, 'dhow', '#8a5a34');
  }, 4, 3);
}

function souqWaqif(): LandmarkSprite {
  return scene('gulfOldTownB', (s) => {
    const { ctx } = s;
    const M = ['#d2ac7c', '#c9a270', '#dab88a', '#c49a68'];
    floor(s, 0, 0, 128, 84, cobble('#cdb896', 6));
    const L = layer();
    const shop = (i: number, j: number, a: number, b: number, h: number, k: number, up = 0) => L.add(i + j + (a + b) / 2, () => {
      const c = M[k % 4];
      const o = (hh: number) => over(
        wins({ w: 1.5, z: 0, h: 9, sp: 5, trim: null, glass: '#4a3424' }, { w: 0.55, z: 14.5, h: 4, sp: 5, trim: '#7a5434', glass: '#54402c', bars: true }),
        free((u, z, l) => { const m = (u - 2.5 + 50) % 5; const x = Math.min(m, 5 - m); return z < 9 && x < 1.5 ? (z < 3.6 ? shade(['#c23a2e', '#d9a02e', '#7a8a3a', '#a8602e', '#8a4a6a'][h2(Math.floor(u * 1.6), k) % 5], l) : z > 7.6 ? shade('#8a5f3a', l) : null) : Math.abs(z - hh + 3.4) < 0.6 && u % 1.7 < 0.6 ? shade('#5f4028', l) : null; }),
        bands([hh - 1.2, 1.2, shade(c, 1.1)]),
      );
      block(s, i, j, 0, a, b, h, { c, tex: 'adobe', seed: k, o: o(h) });
      battlement(s, i, j, h, a, b, c, { h: 2.4, step: 2.6 });
      if (up) { block(s, i + 2, j + 2, h, a * 0.5, b - 4, up, { c: M[(k + 1) % 4], tex: 'adobe', seed: k + 2, o: over(wins({ w: 0.5, z: up - 7, h: 3.6, sp: 2.6, arch: true, trim: null, glass: '#54402c' }), free((u, z, l) => (Math.abs(z - up + 2) < 0.5 && u % 1.7 < 0.6 ? shade('#5f4028', l) : null))) }); battlement(s, i + 2, j + 2, h + up, a * 0.5, b - 4, M[(k + 1) % 4], { h: 2.2, step: 2.2 }); }
      // the pole ends stick out of the wall
      for (let u = 1; u < a; u += 1.7) { const q = s.q(i + u, j + b, h - 3.4); px(ctx, q.x - 2.5, q.y + 0.5, 2.5, 1, '#6d4a2e'); }
      for (let u = 1; u < b; u += 1.7) { const q = s.q(i + a, j + u, h - 3.4); px(ctx, q.x, q.y + 0.5, 2.5, 1, '#8a623e'); }
    });
    [[2, 2, 22, 14, 22, 12], [25, 1, 18, 14, 19, 0], [44, 2, 24, 13, 23, 14], [69, 1, 20, 14, 20, 0], [90, 2, 18, 13, 22, 11], [109, 1, 17, 14, 18, 0]].forEach(([i, j, a, b, h, u], k) => shop(i, j, a, b, h, k, u));
    [[1, 18, 14, 18, 20, 0], [2, 37, 13, 20, 22, 10], [1, 58, 14, 20, 18, 0]].forEach(([i, j, a, b, h, u], k) => shop(i, j, a, b, h, k + 6, u));
    shop(46, 34, 32, 13, 19, 9, 11);
    // the spiral mosque rising behind the lanes
    L.add(24, () => {
      const c = '#e6d4ae';
      for (let k = 0; k < 6; k++) { block(s, 12.5 + k * 1.05, 6.5 + k * 1.05, 22 + k * 11, 13 - k * 2.1, 13 - k * 2.1, 11, { c, tex: 'plaster', o: over(wins({ w: 0.7, z: 3, h: 4.4, sp: 3, arch: 'point', trim: null, glass: '#8a7048' }), bands([9.6, 1.4, '#f4e6c6'])) }); }
      const q = s.q(19, 13, 88); ell(ctx, q.x, q.y - 3, 2, 2, '#c9a24a'); px(ctx, q.x - 0.5, q.y - 9, 0.5, 5, '#c9a24a');
    });
    // awnings, lanterns, sacks of spice
    for (let k = 0; k < 9; k++) { const i = 20 + k * 11.5; L.add(i + 20, () => { const h = 11; for (let u = 0; u < 8; u += 0.25) { const a = s.q(i + u, 15.5, h); const b = s.q(i + u, 20, h - 3.4); line(ctx, a.x, a.y, b.x, b.y, Math.floor(u / 1) % 2 ? '#efe4ca' : ['#a8432f', '#3f6a7a', '#c9922e'][k % 3], 0.5); } for (const u of [0, 8]) { const b = s.q(i + u, 20, 0); px(ctx, b.x, b.y - h + 3.4, 0.5, h - 3.4, '#5f4028'); } }); }
    for (let k = 0; k < 26; k++) { const i = 20 + (k % 13) * 8; const j = k < 13 ? 22 : 50.5; L.add(i + j, () => { const q = s.q(i, j); const c = ['#c9922e', '#a8432f', '#7a6a2e', '#e0b84a', '#8a4a2e'][k % 5]; for (const x of [-3.5, 0, 3.5]) { ell(ctx, q.x + x, q.y - 1.6 + x * 0.5, 1.9, 2, '#cbb68c'); ell(ctx, q.x + x, q.y - 3 + x * 0.5, 1.6, 0.9, c); px(ctx, q.x + x, q.y - 3.5 + x * 0.5, 0.5, 0.5, shade(c, 1.4)); } }); }
    // falcons on their perches
    for (let k = 0; k < 7; k++) { const i = 84 + (k % 4) * 6; const j = 58 + Math.floor(k / 4) * 7; L.add(i + j, () => { const q = s.q(i, j); px(ctx, q.x - 0.5, q.y - 5, 1, 5, '#7a5434'); px(ctx, q.x - 2, q.y - 0.5, 4, 0.5, '#5f4028'); ell(ctx, q.x, q.y - 5.4, 2, 0.9, '#3f7a4a'); ell(ctx, q.x, q.y - 8, 1.4, 2.4, '#8a7358'); px(ctx, q.x + 0.5, q.y - 8.5, 0.5, 3, '#efe6d2'); ell(ctx, q.x + 0.4, q.y - 10.6, 1, 1, '#a8432f'); px(ctx, q.x + 1.5, q.y - 10.5, 0.5, 0.5, '#e0b84a'); px(ctx, q.x - 1.5, q.y - 6, 1, 2.5, '#5f4c38'); }); }
    for (const [i, j] of [[36, 60], [58, 66], [110, 44]] as const) L.add(i + j, () => tree(s, i, j, 0, 7, '#6f8f42'));
    for (const [i, j] of [[24, 72], [30, 76]] as const) L.add(i + j, () => camel(s, i, j));
    for (let k = 0; k < 6; k++) L.add(60 + k * 9 + 76, () => parasol(s, 60 + k * 9, 76, 0, k % 2 ? '#efe4ca' : '#a8432f'));
    L.run();
    crowd(s, 18, 22, 106, 10, 26, 3, 0, ['#f6f4ec', '#f6f4ec', '#23232a', '#f6f4ec', '#c23a2e', '#3f78b0'], true);
    crowd(s, 18, 50, 106, 30, 40, 7, 0, ['#f6f4ec', '#f6f4ec', '#23232a', '#f6f4ec', '#c9922e', '#3f78b0'], true);
    for (let i = 26; i < 126; i += 24) lamp(s, i, 56, 0, 14, '#5f4028');
  });
}

function yazd(): LandmarkSprite {
  return scene('gulfOldTownB', (s) => {
    const { ctx } = s;
    const A = ['#d2ab7c', '#c99f6e', '#dab78a', '#c4986a'];
    floor(s, 0, 0, 128, 84, sand('#cfae80', 5));
    const L = layer();
    // tall ribbed badgir: solid shaft, slotted head, sticks
    const badgir = (i: number, j: number, z: number, h: number, w: number, k: number) => {
      const c = shade(A[k % 4], 1.03);
      block(s, i, j, z, w, w, h, { c, tex: 'adobe', seed: k, o: over(free((u, y, l) => { if (y < h * 0.5 || y > h - 2.4) return null; const m = ((u / w) * 5) % 1; return m > 0.28 ? shade('#5f452c', 0.62 + l * 0.35 + (y > h * 0.82 ? 0 : 0.06)) : shade(c, l * 1.08); }), bands([h * 0.46, 1, shade(c, 1.14)], [h - 2.2, 2.2, shade(c, 1.14)])) });
      for (const y of [0.42, 0.76]) for (let u = 0.8; u < w; u += 1.4) { const a = s.q(i + u, j + w, z + h * y); px(ctx, a.x - 2, a.y, 2, 0.5, '#5f4028'); const b = s.q(i + w, j + u, z + h * y); px(ctx, b.x, b.y, 2, 0.5, '#7a5434'); }
    };
    const ho = (i: number, j: number, a: number, b: number, h: number, k: number, kind: number) => L.add(i + j + (a + b) / 2, () => {
      const c = A[k % 4];
      block(s, i, j, 0, a, b, h, { c, tex: 'adobe', seed: k, o: over(wins({ w: 0.8, z: 0, h: 7, sp: 8, at: 4, arch: 'point', trim: shade(c, 1.1), glass: '#6a4426' }, { w: 0.4, z: h - 6, h: 3, sp: 4, trim: null, glass: '#6a5034' }), bands([h - 1, 1, shade(c, 1.1)])) });
      if (kind === 0) { dome(s, i + a * 0.32, j + b * 0.5, h, Math.min(a, b) * 0.3, 7, shade(c, 1.04), { tex: (az, z) => (z % 1.4 < 0.5 ? shade(c, 0.9) : null) }); dome(s, i + a * 0.72, j + b * 0.5, h, Math.min(a, b) * 0.26, 6, shade(c, 1.04)); }
      if (kind === 1) { floor(s, i + 3, j + 3, a - 6, b - 6, () => '#8a6a44', h); faceJ(s, j + 3.1, i + 3, i + a - 3, h - 7, h, (u, z) => (Math.abs((u % 3) - 1.5) < 0.9 && z < h - 2 ? '#5f452c' : '#a6835a')); faceI(s, i + 3.1, j + 3, j + b - 3, h - 7, h, (u, z) => (Math.abs((u % 3) - 1.5) < 0.9 && z < h - 2 ? '#6d5034' : '#cba676')); floor(s, i + 5, j + 5, a - 9, b - 9, (u, v) => (len(u - i - a / 2, v - j - b / 2) < 1.6 ? '#3f8a9a' : '#c0986a'), h - 6); }
      if (kind === 2) { badgir(i + a - 6, j + 2, h, 27 + (k % 3) * 5, 4.4, k); dome(s, i + a * 0.32, j + b * 0.55, h, Math.min(a, b) * 0.28, 6, shade(c, 1.04)); }
      battlement(s, i, j, h, a, b, c, { h: 1.2, solid: 1.4 });
    });
    let k = 0;
    for (const j of [22, 38] as const) for (let i = 1; i < 116; i += 16) { if (j === 38 && i > 78) continue; ho(i + (k % 3), j + (k % 2), 13 + (k % 3), 12 + (k % 2), 11 + (k % 4) * 2, k, [2, 0, 1, 2, 0][k % 5]); k++; }
    for (let i = 1; i < 44; i += 15) { ho(i, 4, 13, 13, 12 + (k % 3) * 2, k, k % 3); k++; }
    // Jameh Mosque: towering tiled portal and twin minarets
    L.add(66 + 22, () => {
      block(s, 48, 3, 0, 36, 13, 22, { c: A[2], tex: 'brick', o: over(wins({ w: 1.5, z: 2, h: 14, sp: 5, arch: 'point', trim: '#e6c894', glass: '#7a5c3c' }), bands([20, 2, '#3f9aa8'])) });
      dome(s, 56, 9.5, 22, 5.4, 13, '#3fa0ae', { tex: (az, z) => ((az * 16 + z * 0.12) % 1 < 0.4 ? '#e6d2a4' : (az * 32 - z * 0.2 + 9) % 1 < 0.25 ? '#2f6f9a' : null), point: 0.3 });
      const tile = '#3f8fa8';
      block(s, 68, 8, 0, 13, 9, 56, { c: '#d9bd8c', tex: 'brick', J: over(free((u, z, l) => {
        const x = Math.abs(u - 6.5) / 4.6;
        const t = 46 - x ** 1.7 * 13;
        if (x < 1 && z < t) { const d = t - z; return z < 11 && x < 0.32 ? shade('#5f4028', l) : d < 16 && ((Math.floor(u * 1.4) + Math.floor(z / 2.6)) % 2 ? true : false) ? shade('#dfe9e4', l * 0.86) : shade(d < 16 ? '#5fb0bc' : tile, l * 0.8); }
        if (x < 1.16 && z < t + 2) return shade('#e6d2a4', l);
        const g = (Math.floor(u * 2) + Math.floor(z / 1.4)) % 4;
        return shade(z > 52 || z < 2 ? '#2f6f9a' : g === 0 ? '#e9e2c8' : g === 2 ? '#2f7f9a' : tile, l);
      })) });
      for (const i of [70.2, 78.8]) { turn(s, i, 13, 56, [[0, 1.5], [34, 1.1], [34.1, 2], [37, 2], [37.1, 1], [43, 0.9], [46, 0]], '#d9bd8c', { tex: (az, z) => (z > 33 ? '#3f8fa8' : (az * 8 + z * 0.13) % 1 < 0.3 ? '#3f8fa8' : (az * 8 - z * 0.13 + 9) % 1 < 0.24 ? '#e9e2c8' : null) }); }
    });
    // the cistern: a dome ringed by wind towers
    L.add(94 + 50, () => {
      block(s, 82, 40, 0, 22, 20, 7, { c: A[1], tex: 'adobe' });
      badgir(83, 41, 7, 32, 4.2, 4);
      badgir(98, 41, 7, 32, 4.2, 5);
      dome(s, 93, 50, 7, 8.4, 19, '#d6b184', { tex: (az, z) => (z % 2.2 < 0.5 ? '#c09a6c' : null) });
      const q = s.q(93, 50, 26); ell(ctx, q.x, q.y - 1, 2, 1.4, '#c09a6c');
      badgir(83, 55, 7, 32, 4.2, 6);
      badgir(98, 55, 7, 32, 4.2, 7);
    });
    // the Zoroastrian fire temple and its round pool
    L.add(112 + 72, () => {
      const W = '#efe9da';
      block(s, 104, 62, 0, 18, 14, 3, { c: '#d9d0bc', tex: 'ashlar' });
      block(s, 105, 63, 3, 15, 11, 15, { c: W, tex: 'plaster', o: over(wins({ w: 0.7, z: 2, h: 8, sp: 3.7, trim: '#d9cfb8', glass: '#7a5434' }), bands([13, 2, '#fffaf0'])) });
      columns(s, [0, 1, 2, 3].map((n) => [121, 64.4 + n * 2.9] as [number, number]), 3, 12, '#fbf6ea', 0.55, 'ionic');
      block(s, 118, 63, 15, 4, 11, 3, { c: W, tex: 'plain' });
      const q = s.q(122, 68.5, 20);
      poly(ctx, [[q.x - 9, q.y + 3], [q.x - 1, q.y - 2.5], [q.x + 9, q.y - 6.5], [q.x + 1, q.y + 1]], '#3f8fa8'); px(ctx, q.x - 1, q.y - 6, 2, 5, '#c9a24a'); ell(ctx, q.x, q.y - 7, 1, 1, '#e6c894');
    });
    for (const [i, j] of [[86, 74], [96, 70], [98, 80], [124, 58]] as const) L.add(i + j, () => cypress(s, i, j, 0, 20));
    for (const [i, j] of [[20, 78], [48, 80]] as const) L.add(i + j, () => tree(s, i, j, 0, 6, '#8a9a4a'));
    L.run();
    crowd(s, 2, 56, 78, 24, 30, 5, 0, ['#23232a', '#3f5a7a', '#f0ece0', '#8a4a34', '#23232a', '#6d7a4a'], true);
    for (let n = 0; n < 5; n++) { const c = ['#a8432f', '#3f6a8a', '#c9922e'][n % 3]; for (let u = 0; u < 7; u += 0.5) for (let v = 0; v < 4; v += 0.5) { const t = s.q(20 + n * 11 + u, 64 + v); px(ctx, t.x, t.y, 1, 0.5, u < 0.5 || v < 0.5 || u > 6 || v > 3 ? '#e6d2a4' : (Math.floor(u * 2) + Math.floor(v * 2)) % 3 ? c : '#23232a'); } }
  });
}

/** Kingdom Centre (Riyadh): the silver tower whose crown opens in a great parabolic arch, the
 *  sky bridge across the top, the mall podium at its feet and the busy King Fahd Road. */
export function kingdom(): LandmarkSprite {
  return scene('kingdomB', (s) => {
    const { ctx } = s;
    const pv = paving('#d3c9b4', 3, 3, 5);
    floor(s, 0, 0, 128, 84, (i, j) => (j > 66 && j < 82 ? (Math.abs(j - 74) < 0.9 ? '#6f9a4a' : (Math.abs(j - 70) < 0.2 || Math.abs(j - 78) < 0.2) && i % 5 < 2.8 ? '#ebe8dc' : asphalt('#5b5f64')(i, j)) : pv(i, j)));
    // neighbours along Olaya Street
    const L = layer();
    for (const [i, j, a, b, h, k] of [[1, 2, 14, 12, 42, 1], [17, 1, 12, 11, 60, 0], [31, 3, 15, 10, 34, 2], [94, 1, 13, 11, 54, 1], [110, 3, 15, 12, 40, 0], [1, 18, 12, 14, 30, 2]] as const) L.add(i + j, () => sky(s, i, j, a, b, h, ['#d6c8ac', '#c6cdd1', '#dfd3ba'][k], ['#6d8fa4', '#5f8ba6', '#7a98a8'][k], k));
    L.run();
    // the mall podium: two long curved wings
    const wing: Wall = { c: '#c9cfd3', tex: 'plain', o: free((u, z, l) => (z > 17.6 ? shade('#e6eaec', l) : z < 1 ? shade('#8d969c', l) : u % 6 < 0.6 ? shade('#dfe4e7', l) : z % 6 < 0.7 ? shade('#b3bcc2', l) : shade('#5f8aa4', l * (0.94 + (h2(Math.floor(u), Math.floor(z / 6)) % 4) * 0.05)))), top: '#b4bcc1' };
    cast(s, 20, 24, 90, 32, 10);
    block(s, 16, 24, 0, 96, 32, 19, wing);
    for (const [i, a] of [[22, 22], [84, 22]] as const) { block(s, i, 29, 19, a, 20, 7, { ...wing, top: '#c6cdd1' }); for (let u = 3; u < a - 2; u += 4) for (const v of [4, 10]) bx(s, i + u, 29 + v, 26, 2.4, 3, 2, '#aab3b9'); }
    // the tower: an elliptical shaft split by a parabola at the top
    const T0 = s.q(64, 40, 19);
    const H = 192;
    { const q = s.q(56, 45, 19); ell(ctx, q.x - 4, q.y, 40, 12, 'rgba(26,28,44,0.24)'); }
    const half = (z: number) => 30 - 8 * (z / H) ** 1.7;
    const gap = (z: number) => { const t = (z - 122) / (H - 122); return t < 0 ? 0 : 19.4 * Math.sqrt(t); };
    for (let z = 0; z < H; z += 0.5) {
      const A = half(z);
      const o = gap(z);
      let x0 = -A;
      let last = '';
      const flush = (x: number, c: string) => { if (last && x > x0) px(ctx, T0.x + x0, T0.y - z + bow(x0), x - x0, 0.5, last); x0 = x; last = c; };
      const bow = (_x: number) => 0;
      for (let x = -A; x <= A; x += 0.5) {
        const n = x / A;
        const y = Math.sqrt(Math.max(0, 1 - n * n)) * 8;
        const zz = z + y - 0.0;
        // rows sit on the curved floor line, so floors bow like the real plates
        const fl = zz % 4;
        let c = '';
        if (Math.abs(x) >= o) {
          const l = 0.7 + 0.32 * clamp(0.55 + n * 0.75 - Math.max(0, n - 0.72) * 1.1);
          const rim = o > 0 && Math.abs(x) < o + 1.6;
          const mull = Math.abs(((Math.asin(n) * 14 + 40) % 1)) < 0.1;
          c = rim ? '#f3f6f8' : shade(fl < 0.7 ? '#dbe2e6' : mull ? '#c9d2d8' : h2(Math.floor(Math.asin(n) * 14), Math.floor(zz / 4), 3) % 6 ? '#86a5b8' : '#9dbccc', Math.round(l * 16) / 16);
        }
        if (c !== last) flush(x, c);
      }
      flush(A + 0.5, '');
    }
    // rounded foot, dark reveal of the opening, the sky bridge
    for (let x = -30; x <= 30; x += 0.5) { const y = Math.sqrt(1 - (x / 30.01) ** 2) * 8; px(ctx, T0.x + x, T0.y, 0.5, y, shade('#7f9cae', 0.72 + 0.26 * clamp(0.55 + (x / 30) * 0.7))); if (Math.round(x * 2) % 7 === 0) px(ctx, T0.x + x, T0.y, 0.5, y, '#c9d2d8'); }
    const top = T0.y - H;
    for (const d of [-1, 1]) for (let z = 124; z < H; z += 0.5) px(ctx, T0.x + d * (gap(z) + (d < 0 ? 0.5 : 0)) - (d > 0 ? 1.5 : 0), T0.y - z, 1.5, 0.5, d < 0 ? '#6d8796' : '#a9bdc9');
    px(ctx, T0.x - 22, top - 3, 44, 5, '#dfe6ea'); px(ctx, T0.x - 22, top - 2, 44, 1.5, '#4f7a94'); px(ctx, T0.x - 22, top - 3.5, 44, 0.5, '#f6f9fa'); px(ctx, T0.x - 22, top + 1.5, 44, 0.5, '#93a4ae');
    for (let x = -21; x < 22; x += 3) px(ctx, T0.x + x, top - 2, 0.5, 1.5, '#dfe6ea');
    // forecourt, palms and traffic
    block(s, 54, 56, 0, 20, 4, 11, { c: '#dfe4e7', tex: 'plain', o: free((u, z, l) => (z < 9 ? shade(u % 2.4 < 0.3 ? '#eef1f3' : '#456a80', l) : null)), top: '#eef1f3' });
    for (let i = 4; i < 128; i += 8) if (i < 50 || i > 78) palm(s, i, 61, 0, 21);
    crowd(s, 6, 58, 116, 7, 26, 5, 0, ['#f6f4ec', '#f6f4ec', '#23232a', '#c23a2e', '#3f78b0'], true);
    for (let k = 0; k < 14; k++) car(s, 2 + k * 9 + (h2(k, 4) % 4), [67, 71, 75.4, 79][k % 4], 0, ['#f0f0ec', '#33383c', '#c23a2e', '#c9ced2', '#3f78b0', '#e0b03c'][h2(k, 7) % 6], 'i', k % 5 === 0);
    for (let i = 10; i < 128; i += 16) palm(s, i, 74, 0, 15);
    for (let i = 4; i < 128; i += 20) lamp(s, i, 83, 0, 17);
  });
}

/** Hegra (AlUla): Qasr al-Farid, the lone sandstone boulder carved with a Nabataean tomb facade
 *  (crow-step crown, pilasters, the doorway pediment), more tomb rocks, sand and camels. */
export function hegra(): LandmarkSprite {
  // centre, half sizes, height, facade?
  const R: [number, number, number, number, number, number][] = [[24, 14, 20, 11, 78, 3], [74, 10, 17, 8, 54, 5], [112, 12, 12, 10, 66, 7], [54, 46, 17, 18, 104, 9], [12, 52, 9, 10, 44, 11], [106, 46, 9, 9, 40, 13]];
  const lump = (i: number, j: number) => {
    let z = -1;
    for (const [a, b, ra, rb, h, k] of R) {
      if (i > a + ra * 0.72) continue;
      const u = Math.abs((i - a) / ra), v = Math.abs((j - b) / rb);
      const d = (u ** 3 + v ** 3) ** (1 / 3) + (fbm(i / 5, j / 5, k) - 0.5) * 0.3;
      if (d < 1) z = Math.max(z, h * (1 - d ** 5) ** 0.7 * (0.86 + crag(i / 11, j / 11, k) * 0.26));
    }
    return z;
  };
  const hz = (i: number, j: number) => Math.max(lump(i, j), 1.5 + fbm(i / 13, j / 10, 4) * 6);
  return scene('hegraB', (s) => {
    const { ctx } = s;
    const st = rock('#d59a66', 12, 9);
    const dune = sand('#e3b981', 5, 1.4);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.8, col: (i, j, z, g) => (g.slope === 9 ? '#c08a58' : g.top > 9 ? (fbm((i - j) / 2.4, z / 5, 8) > 0.72 && z < g.top - 6 ? '#a87048' : st(i, j, z)) : dune(i, j)!) });
    const facade = (n: number, w: number, h: number, rough: number) => {
      const [a, b, ra] = R[n];
      const ip = a + ra * 0.72 + 0.15;
      const C = '#e0a874';
      const lo = '#a8744a', md = '#c48d5c', hi = '#f0c492';
      const z0 = 3;
      const j0 = b - w / 2;
      const tex = rock(C, n + 20, 7);
      faceI(s, ip, j0 - 1.6, j0 + w + 1.6, z0, z0 + h + 2, (u, zz) => {
        if (zz > lump(ip - 0.6, u) - 1) return null;
        const z = zz - z0;
        const x = u - b;
        const ax = Math.abs(x);
        const H = h;
        // recess cut round the facade
        if (ax > w / 2) return z < H + 1 && z > rough * 0.8 ? (x < 0 ? '#8a5c3a' : hi) : null;
        // two great half crow-steps
        if (z > H * 0.8) { const k = Math.floor((w / 2 - ax) / (w / 10)); const top = H * 0.8 + (5 - k) * (H * 0.036); return ax < 0.25 || z > top ? '#96663f' : z > top - 1 ? hi : shade(tex(4, u, z), 1.02); }
        for (const [q, t, c] of [[0.79, 0.022, hi], [0.765, 0.02, md], [0.745, 0.02, hi], [0.72, 0.014, lo], [0.6, 0.02, hi], [0.585, 0.014, lo]] as const) if (z > H * q && z < H * (q + t) + 0.5) return c;
        const wob = rough * (0.7 + fbm(u / 3, 2, n) * 0.7);
        if (z < wob) return shade(st(6, u * 1.2, z), 0.98);
        // pilasters with horned capitals
        for (const p of w > 18 ? [-0.44, -0.16, 0.16, 0.44] : [-0.43, 0.43]) {
          const d = u - b - p * w;
          const pw = w * 0.045;
          if (z > H * 0.54 && z < H * 0.585 && Math.abs(d) < pw * (1.5 + (z / H - 0.54) * 16)) return z > H * 0.572 ? hi : md;
          if (z < H * 0.54 && Math.abs(d) < pw) return d < -pw * 0.45 ? md : d > pw * 0.4 ? hi : shade(tex(4, u, z), 1.06);
          if (z < H * 0.54 && d > -pw - 0.5 && d < -pw) return lo;
        }
        // doorway under its own entablature and pediment
        const dw = w * 0.085;
        const dh = Math.max(rough + 11, H * 0.32);
        if (ax < dw && z < dh) return z > dh - 1 ? '#54361f' : '#3a2416';
        if (ax < dw * 1.6 && z < dh + 1.5) return ax > dw * 1.25 ? hi : md;
        if (ax < dw * 2 && z < dh + 3.4) return z > dh + 2.4 ? hi : md;
        const pe = dh + 3.4 + (dw * 2 - ax) * 1.6;
        if (ax < dw * 2 && z < pe) return z > pe - 1.2 ? hi : '#b98052';
        return tex(4, u, z);
      });
    };
    facade(1, 9, 33, 3);
    facade(2, 11, 39, 4);
    facade(3, 23, 72, 11);
    facade(5, 8, 22, 2);
    for (let k = 0; k < 26; k++) { const h = h2(k, 14); const i = 20 + (h % 106); const j = 24 + ((h >>> 8) % 58); if (lump(i, j) > 0 || lump(i - 4, j) > 0) continue; if (k % 2) bush(s, i, j, hz(i, j) - 0.5, 2, '#8f9a5c'); else { const q = s.q(i, j, hz(i, j)); ell(ctx, q.x, q.y - 1, 2.4, 1.4, '#b87c50'); ell(ctx, q.x + 0.6, q.y - 1.6, 1.6, 0.9, '#dba272'); } }
    const g = (i: number, j: number) => hz(i, j);
    crowd(s, 74, 40, 14, 24, 13, 5, g);
    for (const [i, j] of [[84, 68], [92, 71], [100, 74], [32, 74], [118, 64]] as const) camel(s, i, j, g(i, j));
    for (const [i, j] of [[88, 66], [96, 69]] as const) { const q = s.q(i, j, g(i, j)); person(ctx, q.x, q.y, 4, '#f3efe4', true); }
    car(s, 60, 76, g(62, 77), '#f0f0ec', 'i', true);
  });
}

/** Nizwa Fort (Oman): the huge round gun tower with its scalloped parapet beside the fort, the blue
 *  dome of the mosque, date palm gardens and the Friday goat market. */
export function nizwa(): LandmarkSprite {
  const hz = (i: number, j: number) => 1 + 66 * smooth(16, 1, j + fbm(i / 9, j / 12, 5) * 11 - 4) * (0.4 + crag(i / 13, j / 11, 6) * 0.8) + 40 * smooth(12, 0, i + fbm(j / 9, i / 9, 7) * 8 - 3) * (0.4 + crag(j / 12, i / 9, 9) * 0.8) * smooth(80, 40, j);
  return scene('nizwaB', (s) => {
    const { ctx } = s;
    const mt = rock('#9a8068', 7, 8);
    const gr = sand('#dcc69c', 5);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.8, col: (i, j, z, g) => (g.slope > 0.45 && z > 3 ? mt(i, j, z) : gr(i, j)!) });
    const L = layer();
    for (let k = 0; k < 46; k++) { const h = h2(k, 8); const i = 8 + (h % 116); const j = 12 + ((h >>> 8) % 20); if (i > 44 && j > 18) continue; L.add(i + j, () => palm(s, i, j, hz(i, j), 20 + (h % 8))); }
    for (let k = 0; k < 16; k++) { const h = h2(k, 18); const i = 6 + (h % 22); const j = 34 + ((h >>> 8) % 34); L.add(i + j, () => palm(s, i, j, hz(i, j), 20 + (h % 8))); }
    const C = '#dbbd8a';
    const fw: Wall = { c: C, tex: 'adobe', o: over(wins({ w: 0.6, z: [7, 19], h: 5, sp: 6, arch: true, trim: '#ecd4a6', glass: '#5f4428' }), bands([28.6, 1.4, '#ecd4a6'])) };
    // the castle beside the tower
    L.add(84 + 32, () => {
      cast(s, 60, 20, 44, 26, 9, 1);
      block(s, 62, 20, 1, 42, 26, 30, fw);
      battlement(s, 62, 20, 31, 42, 26, C, { h: 3.4, step: 2.4 });
      floor(s, 72, 27, 16, 10, () => '#8d7048', 31);
      faceJ(s, 27.1, 72, 88, 23, 31, (u, z) => (Math.abs((u % 4) - 2) < 1.2 && z < 28 ? '#5a4128' : '#a98a5c')); faceI(s, 72.1, 27, 37, 23, 31, (u, z) => (Math.abs((u % 4) - 2) < 1.2 && z < 28 ? '#6d5032' : '#cba874'));
      floor(s, 74, 29, 14, 8, () => '#c9a876', 24);
      block(s, 92, 23, 31, 10, 10, 17, { c: '#e2c694', tex: 'adobe', o: wins({ w: 0.6, z: 6, h: 6, sp: 5, arch: true, trim: '#f0dcb2', glass: '#5f4428' }) }); battlement(s, 92, 23, 48, 10, 10, C, { h: 3 });
      flag(s, 97, 28, 48, 16, ['#f4f4f0', '#c23a2e', '#3f8a4a'], false, 9, 6);
    });
    // the drum: 45 m across, blank but for gun ports, scalloped merlons
    L.add(50 + 46, () => {
      const TI = 47, TJ = 46, TR = 17.5, TH = 58;
      const q = s.q(TI - 5, TJ + 5, 1); ell(ctx, q.x - 5, q.y, TR * 2.1, TR, 'rgba(40,28,20,0.24)');
      const mud = (az: number, z: number) => {
        const u = az * 110;
        if (z > TH - 13 && z < TH - 8 && (az * 24) % 1 > 0.36 && (az * 24) % 1 < 0.56) return '#5a4128';
        if (Math.abs(z - TH + 5) < 0.7 || Math.abs(z - TH + 16) < 0.5) return '#ecd4a6';
        const n = fbm(u / 5, z / 12, 5);
        return n > 0.62 ? '#e2c694' : n < 0.36 ? '#cba972' : h2(Math.floor(u), Math.floor(z), 4) % 29 === 0 ? '#bf9c66' : null;
      };
      turn(s, TI, TJ, 1, [[0, TR + 1.6], [TH * 0.4, TR + 0.4], [TH, TR]], C, { tex: mud, top: '#c9a876' });
      const tooth = (a: number) => { const i = TI + Math.cos(a) * (TR - 0.7), j = TJ + Math.sin(a) * (TR - 0.7); const t = s.q(i, j, TH + 1); const l = 0.8 + 0.2 * Math.cos(a + 0.6); for (let y = 0; y < 7; y += 0.5) { const w = 2.6 * Math.sqrt(Math.max(0, 1 - (y / 7) ** 2)) + 0.3; px(ctx, t.x - w, t.y - y, 2 * w, 0.5, shade(C, y > 6 ? l * 1.14 : l)); } px(ctx, t.x - 0.5, t.y - 3.5, 1, 1.5, '#8a6c44'); };
      const N = 26;
      const as = Array.from({ length: N }, (_, k) => (k / N) * 6.2832).sort((a, b) => Math.cos(a) + Math.sin(a) - Math.cos(b) - Math.sin(b));
      as.filter((a) => Math.cos(a) + Math.sin(a) < 0).forEach(tooth);
      crowd(s, TI - 9, TJ - 8, 18, 16, 8, 4, TH + 1);
      const f = s.q(TI, TJ, TH + 1); px(ctx, f.x, f.y - 24, 0.5, 24, '#d5dbe0'); px(ctx, f.x + 0.5, f.y - 24, 11, 2.5, '#f4f4f0'); px(ctx, f.x + 0.5, f.y - 21.5, 11, 2.5, '#c23a2e'); px(ctx, f.x + 0.5, f.y - 19, 11, 2.5, '#3f8a4a'); px(ctx, f.x + 0.5, f.y - 24, 3, 7.5, '#c23a2e');
      as.filter((a) => Math.cos(a) + Math.sin(a) >= 0).forEach(tooth);
    });
    // the Sultan Qaboos mosque in front
    L.add(110 + 58, () => {
      const W = '#f0e8d8';
      block(s, 98, 50, 1, 24, 16, 14, { c: W, tex: 'plaster', o: over(wins({ w: 0.8, z: 2, h: 8, sp: 4, arch: 'point', trim: '#fffaf0', glass: '#6a8a9a' }), bands([12.6, 1.4, '#fffaf0'])) });
      battlement(s, 98, 50, 15, 24, 16, W, { h: 2, step: 1.6 });
      drum(s, 110, 58, 15, 5.6, 5, W, 12);
      dome(s, 110, 58, 20, 6, 15, '#2f6fa6', { bulb: 0.1, tex: (az, z) => ((az * 14 + z * 0.16) % 1 < 0.14 || (az * 14 - z * 0.16 + 9) % 1 < 0.14 ? '#e6d2a0' : z < 1.4 ? '#e6d2a0' : null) });
      finial(s, 110, 58, 35, 7);
      minaret(s, 122, 68, 1, 60, W, { r: 1.5, gal: [0.5, 0.74], cap: '#2f6fa6', capH: 11 });
    });
    L.run();
    // Friday goat market under the trees: buyers in a ring, the goats led round
    tree(s, 64, 66, 1, 8, '#6f8f42');
    tree(s, 90, 74, 1, 7, '#6f8f42');
    for (let k = 0; k < 28; k++) { const a = (k / 28) * 6.2832; const i = 74 + Math.cos(a) * 13; const j = 70 + Math.sin(a) * 9; const q = s.q(i, j, 1); person(ctx, q.x, q.y, k, k % 4 ? '#f6f4ec' : '#c9b58a', true); px(ctx, q.x - 0.5, q.y - 8, 1.5, 0.5, ['#a8432f', '#3f6a8a', '#6d4a8a'][k % 3]); }
    for (let k = 0; k < 18; k++) { const h = h2(k, 5); const a = (k / 18) * 6.2832; const i = 74 + Math.cos(a) * (6 + (h % 3)); const j = 70 + Math.sin(a) * (4 + (h % 2)); const q = s.q(i, j, 1); const c = ['#6d4a30', '#efe9dc', '#33302c', '#a8794a'][h % 4]; for (const x of [-1.5, 1]) px(ctx, q.x + x, q.y - 1.5, 0.5, 1.5, shade(c, 0.6)); px(ctx, q.x - 2, q.y - 3.5, 4, 2, c); px(ctx, q.x + 1.5, q.y - 5, 1.5, 1.5, c); px(ctx, q.x + 2, q.y - 6, 0.5, 1, '#8a7a64'); }
    crowd(s, 28, 70, 28, 12, 10, 8, 1, ['#f6f4ec', '#23232a', '#c9b58a'], true);
  });
}

// ================================================================ Yemen and Iran

/** Old City of Sanaa: rammed-earth and basalt tower houses banded with white gypsum friezes and
 *  qamariya fanlights, slender white-patterned minarets, Bab al-Yemen and the busy market. */
export function sanaa(): LandmarkSprite {
  return scene('sanaaB', (s) => {
    const { ctx } = s;
    floor(s, 0, 0, 128, 84, cobble('#c4a47c', 6));
    const GY = '#f6f0e2';
    const L = layer();
    const ho = (i: number, j: number, a: number, b: number, fl: number, k: number) => L.add(i + j + (a + b) / 2, () => {
      const c = ['#b07a50', '#a66e46', '#bb875c', '#9d6844'][k % 4];
      const F = 10;
      const h = fl * F + 12;
      const o = free((u0, z, l) => {
        if (z < 12) return null;
        const y = (z - 12) % F;
        const n = Math.floor((z - 12) / F);
        const u = u0;
        // gypsum friezes between the storeys: a band, then zigzags or diamonds
        if (y < 0.6) return shade(GY, l * 1.02);
        if (y < 2.4) { const t = (u * 1.5) % 2; const zz = Math.abs(t - 1) * 1.8; return (n + k) % 3 === 0 ? (Math.abs(y - 0.6 - zz) < 0.55 ? shade(GY, l) : null) : (n + k) % 3 === 1 ? ((Math.floor(u * 2) + Math.floor(y * 1.4)) % 2 ? shade(GY, l) : null) : u % 0.9 < 0.45 ? shade(GY, l) : null; }
        const w = 3.2;
        const m = Math.abs(((u + 0.2) % w) - w / 2);
        if (n === fl - 1 && m < 1.15 && y > 3 && y < 9.4) { // the mafraj: large windows, coloured fanlights
          return m > 0.9 ? shade(GY, l) : y > 7 ? shade(['#d9a02e', '#3f8a9a', '#c23a2e', '#6f9a4a'][Math.floor(u * 3) % 4], l) : shade('#33424e', l);
        }
        if (m < 0.95) {
          const t = 7.2 + 1.9 * Math.sqrt(Math.max(0, 1 - (m / 0.95) ** 2));
          if (y > 3 && y < 5.9 && m < 0.6) return shade(y > 5.5 ? '#6d4a30' : '#3a3028', l);
          if (y > 2.6 && y < 6.3) return shade(GY, l * 0.98);
          if (y >= 6.3 && y < t) return m < 0.65 && y < t - 0.6 ? shade(['#e6b84a', '#4f9aa8', '#d0603a'][h2(Math.floor(u / w), n, k) % 3], l) : shade(GY, l);
        }
        return null;
      });
      block(s, i, j, 0, a, b, 12, { c: '#7a6656', tex: 'rubble', seed: k, top: null, o: wins({ w: 0.8, z: 0, h: 7, sp: Math.max(5, a - 2), trim: GY, glass: '#5a3a24', arch: true }) });
      block(s, i, j, 12, a, b, h - 12, { c, tex: 'brick', seed: k, o: free((u, z, l) => o(l)(u, z + 12)), top: '#c49a70' });
      // whitewashed parapet
      for (let u = 0; u < a; u += 1.5) { bx(s, i + u, j + b - 0.6, h, 0.9, 0.6, 2.4, GY); bx(s, i + u, j, h, 0.9, 0.6, 2, GY); }
      for (let v = 0; v < b; v += 1.5) bx(s, i + a - 0.6, j + v, h, 0.6, 0.9, 2.4, GY);
      if (k % 3 === 0) { block(s, i + 1.4, j + 1.4, h, a * 0.5, b * 0.5, 8, { c, tex: 'brick', o: wins({ w: 0.7, z: 2, h: 4, sp: 2.2, arch: true, trim: GY }) }); }
    });
    const min = (i: number, j: number, h: number) => L.add(i + j, () => {
      block(s, i - 2.4, j - 2.4, 0, 4.8, 4.8, 14, { c: '#a66e46', tex: 'brick', o: bands([12.6, 1.4, GY]) });
      turn(s, i, j, 14, [[0, 1.9], [h * 0.68, 1.6], [h * 0.69, 2.6], [h * 0.74, 2.6], [h * 0.75, 1.3], [h * 0.93, 1.2]], '#b07a50', { tex: (az, z) => { const u = az * 8; const zz = Math.abs(((u + 9) % 2) - 1) * 3; return z % 9 < 0.8 || Math.abs((z % 9) - 3 - zz) < 0.6 || (z > h * 0.69 && z < h * 0.74) ? GY : null; } });
      dome(s, i, j, 14 + h * 0.93, 1.4, 5, GY); finial(s, i, j, 14 + h * 0.93 + 5, 4);
    });
    let k = 0;
    for (const [j, off] of [[2, 1], [17, 6], [32, 0], [47, 9]] as const) for (let i = 2 + off; i < 118; i += 14.5) { if ((j === 47 && (i < 26 || i > 92)) || (j === 17 && k % 7 === 3)) { k++; continue; } ho(i, j + (k % 3), 9.5 + (k % 2), 9 + (k % 3) * 0.6, [6, 5, 7, 4, 6, 5][k % 6] - (j > 40 ? 2 : j > 25 ? 1 : 0), k); k++; }
    min(53, 24, 66);
    min(114, 54, 74);
    // Bab al-Yemen
    L.add(12 + 62, () => {
      const C = '#b98d64';
      block(s, 2, 50, 0, 24, 7, 24, { c: C, tex: 'brick', J: over(free((u, z, l) => { const x = Math.abs(u - 12) / 4.2; const t = 15 * Math.sqrt(Math.max(0, 1 - x ** 2.2)) + 1; return x < 1 && z < t ? shade(z < 9 && x < 0.7 ? '#4a3020' : '#5f4028', l) : x < 1.2 && z < t + 3 ? shade(GY, l) : null; }), bands([20, 1, GY], [22.8, 1.2, GY])) });
      battlement(s, 2, 50, 24, 24, 7, C, { h: 3 });
      for (const i of [3.4, 24.6]) { turn(s, i, 56, 0, [[0, 3.4], [30, 3]], C, { tex: course(C, 3.4, 4, 1.5, 0.9), top: C }); turn(s, i, 56, 30, [[0, 3.3], [1.6, 3.3]], GY); }
    });
    for (const [i, j] of [[38, 62], [88, 66]] as const) L.add(i + j, () => tree(s, i, j, 0, 7, '#6f8f42'));
    L.run();
    // market
    for (let n = 0; n < 11; n++) { const i = 30 + n * 8.4; const j = 68 + (n % 2) * 6; const c = ['#c9922e', '#a8432f', '#6f8f42', '#e0b84a', '#8a4a6a'][n % 5]; block(s, i, j, 0, 5, 3, 3, { c: '#8a623e', tex: 'planks', top: null }); floor(s, i, j, 5, 3, (u, v) => ((Math.floor(u * 1.2) + Math.floor(v)) % 2 ? c : shade(c, 1.2)), 3); if (n % 2) { const q = s.q(i, j + 3); const r = s.q(i + 5, j); px(ctx, q.x + 1, q.y - 13, 0.5, 13, '#5f4028'); px(ctx, r.x - 1, r.y - 13, 0.5, 13, '#5f4028'); poly(ctx, [[q.x - 3, q.y - 12], [q.x + 8, q.y - 18.5], [r.x + 3, r.y - 14], [r.x - 8, r.y - 7]], ['#e6d6b4', '#b8553a', '#3f6a7a'][n % 3]); } }
    crowd(s, 4, 62, 120, 20, 48, 5, 0, ['#f4f0e4', '#23232a', '#a8432f', '#3f5a7a', '#c9a24a', '#23232a', '#6d4a30'], true);
  });
}

/** Hormuz Island: hills streaked red, ochre, yellow, purple and salt-white, the red-soil beach
 *  where the waves run red, the salt cave mouth and wooden boats. */
export function hormuz(): LandmarkSprite {
  const shore = (i: number, j: number, f = 0) => 92 - i + Math.sin(j * 0.12) * 5 + Math.sin(j * 0.31) * 1.5 + [0, 1, 1.6, 0.8][f];
  const hz = (i: number, j: number) => {
    const e = shore(i, j);
    if (e < -1) return -1;
    const m = (118 * smooth(56, 4, j + i * 0.34 + fbm(i / 15, j / 15, 4) * 20 - 8) + 46 * smooth(30, 4, len(i - 16, j - 66) + fbm(i / 8, j / 8, 2) * 10 - 4) + 40 * smooth(24, 3, len(i - 62, j - 34) + fbm(i / 7, j / 7, 8) * 9 - 3)) * (0.42 + crag(i / 15, j / 15, 6) * 0.74);
    return 1 + Math.min(m, 128) * smooth(4, 26, e) + smooth(0, 9, e) * 1.6 + fbm(i / 7, j / 7, 9) * 1.4 * smooth(2, 9, e);
  };
  const STR = ['#9c3d2c', '#b35236', '#c4754a', '#d29c58', '#dcbc78', '#eadfc8', '#ddcfb8', '#a9694f', '#7d4c56', '#8f5c66', '#b04a34', '#86382a'];
  return scene('hormuzB', (s) => {
    const { f } = s;
    sea(s, 80, 0, 48, 84, SEA, { flow: true, edge: (i, j) => -shore(i, j, f), shoal: '#c0563a', wide: 9 });
    s.still((s, ctx) => {
      relief(s, {
        i0: 0, j0: 0, a: 104, b: 84, hz: (i, j) => (shore(i, j) < 0 ? -1 : hz(i, j)), sun: 3,
        col: (i, j, z, g) => {
          const e = shore(i, j);
          if (z < 5 && g.slope < 0.8 && e < 22) { const n = fbm(i / 6, j / 6, 5); return e < 3 ? '#8f2f20' : n > 0.56 ? '#c8553a' : n > 0.44 ? '#b84530' : '#a83a28'; }
          // folded strata: warped height decides the pigment
          const w = z / 4.6 + fbm(i / 17, j / 17, 11) * 10 + fbm(i / 5, j / 5, 7) * 3 + (i - j) * 0.035;
          const k = STR[((Math.floor(w) % 12) + 12) % 12];
          const y = w - Math.floor(w);
          return y < 0.12 ? shade(k, 0.84) : vn(i * 1.6, j * 1.6 + z * 0.4, 3) > 0.74 ? shade(k, 1.12) : vn(i * 1.2, z * 0.8 + j, 5) < 0.2 ? shade(k, 0.88) : k;
        },
      });
      // the salt cave
      { const i = 41, j = 73; const q = s.q(i, j, hz(i, j) + 1); ell(ctx, q.x, q.y - 4, 10, 8.4, '#f3ece0'); ell(ctx, q.x + 0.5, q.y - 3, 8, 6.8, '#cbb9ac'); ell(ctx, q.x + 1, q.y - 2.4, 6.6, 5.6, '#2f1f1e'); for (let k = -6; k < 7; k += 1.5) px(ctx, q.x + k, q.y - 7.5 + Math.abs(k) * 0.5, 0.5, 2 + (h2(k + 20, 3) % 3), '#fffaf0'); }
      // coloured-sand carpet laid out by the artists
      floor(s, 70, 54, 12, 7, (i, j) => { const u = i - 76, v = j - 57.5; const d = len(u, v * 1.6); return Math.abs(u) > 5.5 || Math.abs(v) > 3 ? '#efc75a' : d < 1.6 ? '#f1e6cc' : d < 2.6 ? '#7e4258' : (Math.floor(Math.atan2(v, u) * 3 + 20) + Math.floor(d)) % 2 ? '#d9772f' : '#3f7a8a'; }, 2.6);
      crowd(s, 66, 46, 20, 24, 14, 5, (i, j) => Math.max(1.5, hz(i, j)), ['#f0ece0', '#d9a02e', '#3f8a9a', '#23232a', '#c23a2e', '#8a4a8a'], true);
      for (let k = 0; k < 12; k++) { const h = h2(k, 22); const i = 50 + (h % 36); const j = (h >>> 8) % 80; if (shore(i, j) > 6 && hz(i, j) < 8) bush(s, i, j, hz(i, j) - 0.5, 2, '#7a8a4a'); }
      for (const [i, j] of [[82, 76], [70, 78], [84, 20]] as const) palm(s, i, j, hz(i, j), 22);
    });
    boat(s, 110, 18, 'dhow', '#8a5a34');
    boat(s, 116, 50, 'fishing', '#3f8a9a', 'j');
    boat(s, 104, 70, 'row', '#c9922e');
  }, 4, 3);
}

/** Kandovan (East Azerbaijan): homes carved into the grey-brown volcanic cones (karan) on the
 *  slope, doors and windows with wooden frames, stepped paths between them, a stream and sheep. */
export function kandovan(): LandmarkSprite {
  const cones: [number, number, number, number, number][] = [];
  for (let r = 0; r < 4; r++) for (let n = 0; n < 9; n++) { const h = h2(n, r, 6); if (6 + n * 14 + (r % 2) * 7 < 119) cones.push([6 + n * 14 + (r % 2) * 7 + (h % 5) - 2, 13 + r * 12.5 + ((h >>> 5) % 5) - 2, 6 + ((h >>> 8) % 4) * 0.8, 40 + ((h >>> 11) % 5) * 7 - r * 4, h]); }
  const base = (i: number, j: number) => 5 + 30 * smooth(64, 14, j + (fbm(i / 11, j / 11, 3) - 0.5) * 12) + fbm(i / 6, j / 6, 4) * 3;
  const stream = (i: number) => 71 + Math.sin(i * 0.07) * 4;
  const tops = cones.map(([a, c, r, h]) => [a, c, r, h, base(a, c)] as const);
  // cones that reach into each 8 x 8 cell
  const around = Array.from({ length: 17 * 11 }, (_, n) => { const x = (n % 17) * 8, y = Math.floor(n / 17) * 8; return tops.filter(([a, c, r]) => a > x - r * 1.7 && a < x + 8 + r * 1.7 && c > y - r * 1.7 && c < y + 8 + r * 1.7); });
  const hz = (i: number, j: number) => {
    const w = j < 58 ? 9 : Math.abs(j - stream(i));
    if (w < 2.6) return 1;
    const m = j > 16 ? 0 : 118 * smooth(13, 0, j + fbm(i / 11, j / 12, 6) * 9 - 3) * (0.5 + crag(i / 17, j / 14, 4) * 0.72) * (i < 100 ? 1 : 0.14 + 0.86 * smooth(130, 106, i + (fbm(j / 5, i / 9, 8) - 0.5) * 10)); // the range runs out at the edge
    const b = base(i, j);
    let z = b + m;
    for (const [a, c, r, h, b0] of around[(j >> 3) * 17 + (i >> 3)]) {
      if (Math.abs(j - c) > r * 1.68) continue;
      const near = len(i - a, j - c) / r;
      if (near > 1.68) continue; // the wobble below is at most 0.17
      const d = near + (fbm(i / 3, j / 3, Math.round(a)) - 0.5) * 0.34;
      if (d < 1.5) z = Math.max(z, b0 + h * (d < 0.12 ? 1 - d * d * 2 : Math.max(0, 1.04 - Math.max(0, d) ** 0.92 * 0.82)));
    }
    return 1 + (z - 1) * smooth(2.4, 8, w);
  };
  return scene('kandovanB', (s) => {
    const { f } = s;
    s.still((s, ctx) => {
      const tuff = rock('#b39a7c', 5, 9);
      const mt = hillside({ rock: '#8d7f70', grass: '#8a8f5a', steep: 0.9, snow: 104, seed: 8 });
      const cut = strata('#a58d70', 4, '#7f8a4c');
      const gr = grass('#8f9a58', 5);
      const dirt = sand('#b9a07c', 3);
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3,
        col: (i, j, z, g) => {
          if (j > 63 && Math.abs(j - stream(i)) < 2.6) return vn((i - j) / 4, i + j, 3) > 0.62 ? '#7fb3c4' : '#45849a';
          if (g.slope === 9) return cut(i, j, z, g);
          if (j < 10 && z > 46) return mt(i, j, z, g);
          if (g.slope > 0.75) return fbm((i - j) / 2, z / 24, 9) > 0.66 ? '#9a8064' : tuff(i, j, z);
          return j > 58 && fbm(i / 7, j / 7, 8) > 0.42 ? gr(i, j)! : dirt(i, j)!;
        },
      });
      // doors, windows and balconies cut in the cones; walled yards at the foot
      const open = (i: number, j: number, z: number, w: number, h: number, c: string, door: boolean) => {
        const q = s.q(i, j, z);
        px(ctx, q.x - w - 0.5, q.y - h - 0.5, 2 * w + 1, h + 1, '#6d4c30');
        px(ctx, q.x - w, q.y - h, 2 * w, h, door ? c : '#33404a');
        if (door) { px(ctx, q.x, q.y - h, 0.5, h, shade(c, 0.7)); px(ctx, q.x + w - 1, q.y - h * 0.5, 0.5, 0.5, '#e6c878'); }
        else { px(ctx, q.x - 0.25, q.y - h, 0.5, h, '#e9dcc0'); px(ctx, q.x - w, q.y - h * 0.5, 2 * w, 0.5, '#e9dcc0'); px(ctx, q.x - w + 0.5, q.y - h + 0.5, 1, 0.5, '#8fb0c0'); }
        px(ctx, q.x - w - 1, q.y, 2 * w + 2, 0.5, '#e0cba4');
      };
      const L = layer();
      for (const [a, c, r, h, v] of cones) L.add(a + c, () => {
        const at = (ang: number, frac: number) => { // the point of the surface that shows at this height
          const zt = base(a, c) + h * frac;
          for (let d = r * 1.4; d > 0; d -= 0.25) { const i = a + Math.cos(ang) * d, j = c + Math.sin(ang) * d; if (hz(i, j) >= zt) return [i, j, hz(i, j)] as const; }
          return null;
        };
        const put = (ang: number, frac: number, w: number, hh: number, col: string, door: boolean) => { const p = at(ang, frac); if (!p) return; const n = hz(p[0] + 1.6, p[1] + 1.6); if (n > p[2] + 1 || p[0] > 126) return; open(p[0], p[1], p[2], w, hh, col, door); };
        put(0.25, 0.1, 1.5, 6, ['#3f7a8a', '#8a4a2e', '#6d5a34', '#3f6a4a'][v % 4], true);
        if (v % 5) put(1.25, 0.18, 1.6, 4, '', false);
        put(0.55, 0.32, 1.8, 4.2, '', false);
        if (v % 2 && h > 45) put(0.8, 0.52, 1.3, 3.2, '', false);
        if (v % 3 === 0) { const p = at(0.7, 0.31); if (p) { const q = s.q(p[0], p[1], p[2]); poly(ctx, [[q.x - 6, q.y + 1], [q.x + 1, q.y + 4], [q.x + 7, q.y + 0.5], [q.x, q.y - 2]], '#8a623e'); for (const x of [-5.5, -2.5, 1, 4, 6.5]) px(ctx, q.x + x, q.y - 1 + (x < 1 ? (x + 6) * 0.45 : 3 - (x - 1) * 0.55), 0.5, 3, '#5f4028'); } }
        if (v % 4 === 1) { const i = a + r * 0.9, j = c + r * 0.9; const z = hz(i, j); if (Math.abs(j - stream(i)) > 5) block(s, i - 2, j - 2, z - 2, 5, 4, 7, { c: '#a08a6e', tex: 'rubble', o: wins({ w: 0.7, z: 1, h: 4, sp: 5, trim: '#6d4c30', glass: '#5a3a24' }), top: '#b9a07c' }); }
      });
      L.run();
      for (let k = 0; k < 20; k++) { const h = h2(k, 31); const i = 2 + (h % 124); const j = 62 + ((h >>> 8) % 21); if (Math.abs(j - stream(i)) > 4) (k % 3 ? bush(s, i, j, hz(i, j) - 0.5, 2.4, '#7a9048') : tree(s, i, j, hz(i, j) - 0.5, 6, '#7a9a4a')); }
      for (let k = 0; k < 14; k++) { const h = h2(k, 9); const i = 60 + (h % 40); const j = 77 + ((h >>> 8) % 6); const q = s.q(i, j, hz(i, j)); ell(ctx, q.x, q.y - 2, 2.2, 1.6, '#f0ebe0'); ell(ctx, q.x - 0.4, q.y - 2.6, 1.4, 0.9, '#ffffff'); px(ctx, q.x + 1.5, q.y - 3.5, 1.5, 1.5, '#4a4038'); px(ctx, q.x - 1, q.y - 0.5, 0.5, 1, '#4a4038'); px(ctx, q.x + 1, q.y - 0.5, 0.5, 1, '#4a4038'); }
      crowd(s, 6, 60, 116, 7, 14, 4, (i, j) => hz(i, j), ['#a8432f', '#3f6a8a', '#23232a', '#c9922e', '#6d4a8a']);
      const dk = s.q(38, 63, hz(38, 63)); px(ctx, dk.x - 3, dk.y - 5, 6, 3, '#8d857a'); px(ctx, dk.x + 3, dk.y - 8, 2, 4, '#8d857a'); px(ctx, dk.x - 2, dk.y - 7, 4, 2, '#a8432f'); for (const x of [-3, -1.5, 1, 2.5]) px(ctx, dk.x + x, dk.y - 2, 0.5, 2, '#5f584f');
    });
    // the stream glints
    for (let k = 0; k < 30; k++) { const h = h2(k, f, 7); const i = (h % 1280) / 10; const q = s.q(i, stream(i) + ((h >>> 11) % 40) / 10 - 2, 1); px(s.ctx, q.x, q.y, 2, 0.5, '#d6ecee'); }
  }, 4, 3);
}
