/** Part B, Germany, Switzerland and Austria, and the three waterfalls. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { RIVER, len,
  asphalt, bands, block, board, boat, boulder, bush, bx, car, cascade, cast, clamp, cobble, column, columns, crag, cross, crowd, dome, drum, ell,
  faceJ, fbm, finial, flag, floor, free, gable, grass, h2, hillside, horse, house, lamp, layer, line, masonry, over, paving, person, pilasters, pine, poly, px,
  relief, ribbon, rock, roof, sand, steam, scene, sea, shade, smooth, snowfield, spray, statue, swiss, tower, tree, turn, vault, vn, wins, words, type Lay,
} from './b-kit';

/** Miniatur Wunderland (Hamburg): an old brick warehouse hall around a big model layout: a snowy
 *  massif with a tunnel, a little town and lake, three red trains on the loop, visitors at the rail. */
export function miniWorld(): LandmarkSprite {
  const Z = 14;
  const ci = 66, cj = 42, ri = 40, rj = 21;
  const ringD = (i: number, j: number) => (len((i - ci) / ri, (j - cj) / rj) - 1) * 24;
  const hz = (i: number, j: number) => {
    const m = 46 * Math.max(0, 1 - len((i - 25) / 21, (j - 27) / 19)) + 34 * Math.max(0, 1 - len((i - 22) / 15, (j - 52) / 14));
    const h = m > 0 ? m * (0.6 + crag(i / 7, j / 7, 4) * 0.75) : 0;
    const lake = len((i - 97) / 11, (j - 60) / 7) < 1;
    return Z + (lake ? 0 : i > 40 && Math.abs(ringD(i, j)) < 2 ? 0.6 : Math.max(0.6, h) + vn(i / 6, j / 6, 3) * 1.5);
  };
  return scene('miniWorldB', (s) => {
    const { ctx, f } = s;
    s.still((s, ctx) => {
      floor(s, 0, 0, 128, 84, paving('#4a3f38', 7, 1.4, 3));
      const wall = { c: '#6d4238', tex: 'brick' as const, top: '#4a3a34', o: over(bands([0, 5, '#4a3a36'], [54, 1.5, '#8a5a4a']), wins({ w: 2.4, z: 16, h: 30, sp: 16, arch: true, glass: '#e8c27a', trim: '#7d5044', bars: true })) };
      block(s, 0, 0, 0, 128, 3, 62, wall);
      block(s, 0, 3, 0, 3, 81, 62, wall);
      const hill = hillside({ grass: '#6fa24c', rock: '#8a8780', snow: Z + 24, seed: 3, bed: 4 });
      relief(s, {
        i0: 12, j0: 12, a: 100, b: 60, hz, sun: 2.4,
        col: (i, j, z, g) => {
          if (g.slope === 9 && z < Z) return z > Z - 1.5 ? '#a37a4c' : z % 5 < 0.6 ? '#5d3f2a' : '#7c5638';
          if (len((i - 97) / 11, (j - 60) / 7) < 1) return vn(i, j * 2, 8) > 0.62 ? '#7fc0e4' : '#3f8cc2';
          const d = Math.abs(ringD(i, j));
          if (i > 40 && d < 1.8) return d < 0.9 && d > 0.55 ? '#5b5a5c' : '#a39684';
          if (i > 108 || j > 69) return '#8a6240';
          return hill(i, j, z, g);
        },
      });
      // the two tunnel mouths
      for (const j of [28, 56]) {
        const i = ci - ri * Math.sqrt(1 - ((j - cj) / rj) ** 2);
        const q = s.q(i + 2, j, Z);
        ell(ctx, q.x, q.y - 3, 4, 4.4, '#8d8577');
        ell(ctx, q.x + 0.5, q.y - 2.6, 3, 3.4, '#1d1a1a');
        ell(ctx, q.x, q.y - 3, 3, 3.4, '#1d1a1a');
      }
    });
    const L = layer();
    let n = 0;
    for (let i = 48; i < 84; i += 7)
      for (let j = 32; j < 52; j += 7) {
        if (h2(i, j, 4) % 5 === 0) continue;
        const wall = ['#f5e6c8', '#e8d0b0', '#f2f2ee', '#d9c2a0', '#c9d6e3'][n++ % 5];
        L.add(i + j + 4, () => house(s, i, j, Z, 4.4, 4, 5, 4, { c: wall, o: wins({ w: 0.4, z: 1.6, h: 2, sp: 1.5, trim: null }) }, { c: h2(i, j) % 2 ? '#b5432f' : '#8a3a2a' }));
      }
    L.add(80 + 52, () => {
      house(s, 82, 48, Z, 4, 9, 6, 5, { c: '#efe6d6', o: wins({ w: 0.4, z: 2, h: 3, sp: 2, arch: true }) }, { c: '#7a3d2d', ridge: 'j' });
      block(s, 82.5, 45, Z, 3, 3, 13, { c: '#efe6d6', o: wins({ w: 0.5, z: 9, h: 3, sp: 3, arch: true }) });
      roof(s, 82.5, 45, Z + 13, 3, 3, 8, { c: '#3d6b5a', hip: true, cover: 'slate' });
    });
    // three trains, evenly spaced; those inside the mountain stay out of sight
    for (let tr = 0; tr < 6; tr++)
      for (let c = 0; c < 4; c++) {
        const t = (tr * 2 * Math.PI) / 6 + (f / 4) * ((2 * Math.PI) / 6) - c * 0.075;
        const i = ci + ri * Math.cos(t);
        const j = cj + rj * Math.sin(t);
        if (i < 41) continue;
        L.add(i + j, () => {
          bx(s, i - 1.2, j - 1.1, Z + 1, 2.4, 2.2, 3, c === 0 ? '#2c3e50' : c % 2 ? '#c0392b' : '#eef0f2', '#8d9296');
          const p = s.q(i - 1.2, j + 1.1, Z + 2.6);
          px(ctx, p.x + 1, p.y - 0.4, 3, 1, '#f6e58d');
        });
      }
    for (let k = 0; k < 46; k++) {
      const hv = h2(k, 9, 1);
      const i = 16 + (hv % 92);
      const j = 15 + ((hv >>> 8) % 53);
      if (Math.abs(ringD(i, j)) < 3.4 || (i > 45 && i < 90 && j > 29 && j < 58) || len((i - 97) / 13, (j - 60) / 9) < 1 || hz(i, j) > Z + 24) continue;
      L.add(i + j, () => (k % 4 ? pine(s, i, j, hz(i, j), 8, '#2f6b3a') : tree(s, i, j, hz(i, j), 3, '#5a9a3c')));
    }
    L.run();
    crowd(s, 12, 75, 100, 6, 30, 7);
    crowd(s, 115, 14, 6, 58, 16, 8);
  }, 4, 4);
}

/** Museum Island (Berlin): the green-domed cathedral by the Lustgarten, the Altes Museum's long
 *  Ionic front and the domed Bode Museum at the tip, on a stone quay in the Spree. */
export function museumIsland(): LandmarkSprite {
  return scene('museumIslandB', (s) => {
    const { ctx } = s;
    const Z = 5;
    sea(s, 0, 0, 128, 84, RIVER, { edge: (i, j) => Math.max(i - 112, j - 64), foam: false, shoal: '#2f6681' });
    s.still((s, ctx) => {
      block(s, 0, 0, 0, 112, 64, Z, { c: '#a8a092', tex: 'ashlar', top: null });
      floor(s, 0, 0, 112, 64, paving('#cbc3b4', 3, 3, 4), Z);
      floor(s, 46, 45, 34, 17, grass('#6f9f50'), Z);
      floor(s, 61, 45, 4, 17, sand('#d2c6ae'), Z);
      floor(s, 46, 52, 34, 3.4, sand('#d2c6ae'), Z);
      const SB = '#d0c5b0';
      const GR = '#6aa38c';
      // Bode Museum: wings meeting in a round, domed corner
      cast(s, 84, 6, 24, 24, 9, Z);
      const bode = over(wins({ w: 0.75, z: 5, h: 7, sp: 3.2, arch: true }, { w: 0.65, z: 16, h: 6, sp: 3.2, hood: true }), pilasters(3.2, 0.3, 3, 24, SB), bands([13, 1, SB], [23.5, 1.5, SB]));
      block(s, 86, 6, Z, 20, 22, 26, { c: SB, tex: 'ashlar', o: bode, foot: [3, '#b3a994'] });
      roof(s, 86, 6, Z + 26, 20, 22, 7, { c: '#7f8c88', cover: 'metal', hip: true });
      drum(s, 103, 25, Z, 6, 30, SB, 16);
      dome(s, 103, 25, Z + 30, 6.2, 15, GR, { ribs: 14 });
      turn(s, 103, 25, Z + 44, [[0, 1.2], [4, 1.2], [6, 0]], GR);
      // Berlin Cathedral
      const C = '#b3aa98';
      cast(s, 42, 10, 38, 32, 14, Z);
      const tw = (i: number, j: number) => {
        block(s, i, j, Z, 7, 7, 50, { c: C, tex: 'ashlar', o: over(wins({ w: 1.2, z: 34, h: 11, sp: 7, arch: true }, { w: 0.7, z: 14, h: 9, sp: 7, arch: true }), bands([27, 1.5, C], [47, 2, C]), pilasters(7, 0.6, 28, 47, C, 0)) });
        drum(s, i + 3.5, j + 3.5, Z + 50, 2.9, 6, C, 10);
        dome(s, i + 3.5, j + 3.5, Z + 56, 3.2, 10, GR, { ribs: 10 });
        finial(s, i + 3.5, j + 3.5, Z + 65, 5);
      };
      tw(42, 8);
      tw(75, 8);
      const front = over(
        wins({ w: 1.4, z: 9, h: 20, sp: 7, arch: true, from: 6, bars: true }, { w: 0.8, z: 32, h: 5, sp: 3.5 }),
        pilasters(7, 0.55, 5, 38, C, 0), bands([4, 1.5, C], [29, 1.5, C], [38, 2, C]),
      );
      block(s, 44, 10, Z, 36, 30, 42, { c: C, tex: 'ashlar', J: front, I: front, top: '#8d9488', foot: [4, '#90887a'] });
      drum(s, 62, 25, Z + 42, 11.4, 17, C, 26);
      dome(s, 62, 25, Z + 59, 11.6, 27, GR, { ribs: 32 });
      drum(s, 62, 25, Z + 85, 2.4, 8, C, 9);
      dome(s, 62, 25, Z + 93, 2.6, 6, '#d5ab3c', {});
      { const q = s.q(62, 25, Z + 98); cross(ctx, q.x, q.y, 8); }
      tw(42, 37);
      tw(75, 37);
      // the portal: a deep triumphal arch between columns
      block(s, 54, 40, Z, 16, 4, 36, { c: C, tex: 'ashlar', J: over(wins({ w: 4, z: 0, h: 27, sp: 16, arch: true, glass: '#4a4038' }), bands([30, 1.5, C], [34, 2, C])) });
      gable(s, 'J', 44, 54, 16, Z + 36, 8, { c: C, tex: 'ashlar' });
      columns(s, [[55, 44.6], [57, 44.6], [67, 44.6], [69, 44.6]], Z, 29, '#c6bdab', 0.7, 'corinthian');
      // Altes Museum: eighteen Ionic columns, the painted hall behind them
      const A = '#e3d9c4';
      cast(s, 8, 34, 34, 26, 8, Z);
      block(s, 8, 34, Z, 34, 20, 26, { c: A, tex: 'ashlar', J: free((u, z, l) => (z < 3 ? null : shade(z > 14 && u % 6 > 0.8 ? '#a4584a' : '#7c6f60', l * (0.75 + z / 90)))), I: over(wins({ w: 0.8, z: 5, h: 7, sp: 3.6 }, { w: 0.8, z: 16, h: 5, sp: 3.6 }), bands([13, 1, A])) });
      for (let k = 0; k < 4; k++) bx(s, 8, 54, Z, 34, 8 - k * 1.2, k + 1, shade(A, 0.96));
      for (let k = 0; k < 18; k++) column(s, 9.4 + k * 1.86, 57.6, Z + 4, 17, '#efe7d6', 0.52);
      block(s, 8, 53, Z + 21, 34, 6, 5, { c: A, tex: 'plain', o: bands([0, 0.6, '#b9ad96'], [3.8, 1.2, '#f3ecdc']) });
      block(s, 18, 40, Z + 26, 14, 10, 6, { c: A, tex: 'ashlar' });
      for (let k = 0; k < 18; k += 1) { const q = s.q(9.4 + k * 1.86, 58.6, Z + 26); px(ctx, q.x - 0.5, q.y - 3, 1, 3, '#8c8573'); }
      for (const i of [3, 12, 21, 30, 39, 84, 93, 102]) tree(s, i, 62, Z, 5, '#5d8f42');
      for (const [i, j] of [[48, 47], [78, 47], [48, 60], [78, 60]] as const) tree(s, i, j, Z, 4, '#6a9a48');
      const fp = s.q(63, 53.6, Z);
      ell(ctx, fp.x, fp.y, 9, 4.5, '#b9b0a0');
      ell(ctx, fp.x, fp.y - 0.5, 7.6, 3.7, '#6ba3bd');
      crowd(s, 46, 44, 34, 17, 20, 3, Z);
    });
    const fp = s.q(63, 53.6, Z);
    for (let k = -2; k <= 2; k++) line(ctx, fp.x + k * 1.6, fp.y - 1, fp.x + k * 0.6, fp.y - 8 - ((s.f + k + 4) % 2) * 1.5 + Math.abs(k) * 2, '#e8f5fb', 0.5);
    boat(s, 78, 74, 'cruise', '#e9ecee');
  }, 4, 3);
}

/** Checkpoint Charlie (Berlin): the white US Army guardhouse behind its sandbags in the middle of
 *  Friedrichstrasse, the "you are leaving" sign, the soldier light box and tourists. */
export function checkpoint(): LandmarkSprite {
  return scene('checkpointB', (s) => {
    const { ctx } = s;
    floor(s, 0, 0, 104, 76, paving('#b3ada2', 2, 2, 4));
    floor(s, 0, 23, 104, 30, asphalt('#565a60', 28));
    for (const j of [22.4, 53]) floor(s, 0, j, 104, 0.7, () => '#d5d1c8', 0.5);
    for (let k = 0; k < 6; k++) floor(s, 90, 25 + k * 4.6, 7, 2.4, () => '#d9dad6');
    const fac = ['#d9c39a', '#a9b9bf', '#e4d6c2', '#bf8f70', '#d8dde0', '#c9ae8c'];
    for (let k = 0; k < 6; k++) {
      const i = 1 + k * 17;
      const h = 46 + (h2(k, 3) % 4) * 6;
      const c = fac[k];
      const old = k % 3 !== 1;
      block(s, i, 0, 0, 17, 18, h, {
        c, tex: k === 3 ? 'brick' : 'plaster', seed: k + 2, top: '#8b857c',
        J: over(
          wins({ w: 1.5, z: 1, h: 9, sp: 5.6, trim: shade(c, 0.7), glass: '#31414e', arch: k === 2 }),
          old ? wins({ w: 0.75, z: [15, 25, 35, 45].filter((z) => z < h - 8), h: 6, sp: 3.4, hood: true, bars: true }) : wins({ w: 1.5, z: [15, 24, 33, 42].filter((z) => z < h - 8), h: 5, sp: 3.4, trim: shade(c, 0.85), glass: '#45647a' }),
          bands([12, 1, shade(c, 1.1)], [h - 3, 3, shade(c, 1.08)]),
        ),
        I: wins({ w: 0.7, z: [15, 25, 35].filter((z) => z < h - 8), h: 5, sp: 4.5 }),
      });
      if (old) roof(s, i, 1, h, 17, 16, 9, { c: k % 2 ? '#8e4a38' : '#6d6f74', cover: k % 2 ? 'tile' : 'slate', hip: true });
      else for (let m = 0; m < 2; m++) bx(s, i + 4 + m * 6, 6, h, 4, 5, 5, '#a9a49a');
    }
    { const q = s.q(20, 18, 13); board(ctx, q.x, q.y + 1, 30, 9, '#a8322a', 'MUSEUM', '#ffffff'); }
    for (let k = 0; k < 6; k++) { // shop awnings
      const i = 3 + k * 17;
      for (let u = 0; u < 13; u += 0.5) { const q = s.q(i + u, 18, 11.5); px(ctx, q.x - 2, q.y, 3, 2.5, Math.floor(u) % 2 ? '#e8e2d4' : ['#8c3a34', '#3a6a54', '#3b5578'][k % 3]); }
    }
    for (const i of [8, 34, 76, 98]) tree(s, i, 21, 0, 5, '#6b9a45');
    // guardhouse on its island: boarded walls, sliding windows, flat roof with the sign
    block(s, 41, 31, 0, 19, 12, 1.5, { c: '#cbc6bb', tex: 'ashlar' });
    cast(s, 47, 34, 8, 6, 6, 1.5);
    const hut = over(wins({ w: 1.15, z: 6, h: 5, sp: 2.7, trim: '#dfe2e2', glass: '#51708a' }), free((u, z, l) => (z % 2 < 0.5 ? shade('#d3d5d3', l) : null)));
    block(s, 47, 34, 1.5, 8, 6, 14, { c: '#f4f4f0', tex: 'plain', o: hut, top: null });
    bx(s, 46, 33, 15.5, 10, 8, 1.5, '#e4e5e1', '#cfd2d0');
    { const q = s.q(46.5, 41, 17); board(ctx, q.x + 1, q.y - 1, 18, 7, '#f4f4f0', 'US ARMY', '#1f2a44', 0.5); words(ctx, q.x + 3, q.y - 0.5 + 4, 'CHECKPOINT', '#1f2a44', 0.25); }
    flag(s, 54.5, 34, 17, 19, Array.from({ length: 13 }, (_, k) => (k % 2 ? '#f5f6fa' : '#b22234')), false, 12, 7);
    { const q = s.q(54.5, 34, 17); px(ctx, q.x, q.y - 19, 5, 4, '#3c3b6e'); for (let k = 0; k < 6; k++) px(ctx, q.x + 0.5 + (k % 3) * 1.5, q.y - 18.5 + (k >> 1) * 1.2, 0.5, 0.5, '#ffffff'); }
    const L = layer();
    const bags = (i: number, j: number, n: number) => {
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < n; k++) {
          const p = s.q(i + k * 1.5 + (r % 2) * 0.75, j, 1.5 + r * 1.7);
          ell(ctx, p.x, p.y - 1, 1.9, 1.2, shade('#8d8060', 1));
          ell(ctx, p.x + 0.3, p.y - 1.2, 1.5, 0.8, h2(k, r, i) % 3 ? '#c9b78f' : '#b8a67c');
        }
    };
    L.add(94, () => bags(42.5, 42.4, 6));
    L.add(101, () => bags(55, 42.4, 3));
    for (const [i, j, c] of [[49, 45, '#56633f'], [58, 45, '#56633f']] as const) L.add(i + j, () => { const q = s.q(i, j, 0); person(ctx, q.x, q.y, 1, c); });
    L.run();
    // soldier light box on its tall pole
    const lb = s.q(66, 30);
    px(ctx, lb.x - 0.5, lb.y - 42, 1.5, 42, '#878d92');
    px(ctx, lb.x - 7, lb.y - 60, 15, 20, '#5e666c');
    px(ctx, lb.x - 6, lb.y - 59, 13, 18, '#b9cbd8');
    px(ctx, lb.x - 4, lb.y - 47, 9, 6, '#59653f');
    px(ctx, lb.x - 4, lb.y - 47, 3, 6, '#465033');
    px(ctx, lb.x - 0.5, lb.y - 47, 2, 4, '#d9cfae');
    ell(ctx, lb.x + 0.5, lb.y - 50, 2.8, 3.4, '#dcae86');
    px(ctx, lb.x - 2.5, lb.y - 52, 1.5, 4, '#b98a66');
    px(ctx, lb.x - 3, lb.y - 55, 7.5, 2.5, '#59653f');
    px(ctx, lb.x - 3.5, lb.y - 52.8, 8.5, 0.8, '#39422a');
    // the sign in four languages
    const sg = s.q(82, 57);
    for (const x of [-16, 16]) px(ctx, sg.x + x, sg.y - 20 + x / 4, 1.5, 20, '#6a6d70');
    px(ctx, sg.x - 22, sg.y - 47, 45, 29, '#b9bcba');
    px(ctx, sg.x - 21, sg.y - 46, 43, 27, '#f6f6f2');
    words(ctx, sg.x - 19, sg.y - 44, 'YOU ARE LEAVING', '#1c1c1c', 0.5);
    words(ctx, sg.x - 19, sg.y - 39, 'THE AMERICAN SECTOR', '#1c1c1c', 0.5);
    words(ctx, sg.x - 19, sg.y - 34, 'VOUS SORTEZ DU', '#1c1c1c', 0.5);
    words(ctx, sg.x - 19, sg.y - 30, 'SECTEUR AMERICAIN', '#1c1c1c', 0.5);
    words(ctx, sg.x - 19, sg.y - 25, 'SIE VERLASSEN DEN SEKTOR', '#1c1c1c', 0.4);
    car(s, 14, 26, 0, '#d0a83c');
    car(s, 38, 45, 0, '#8fa6b4', 'i', true);
    crowd(s, 6, 55, 62, 18, 24, 5);
    crowd(s, 4, 19, 96, 3, 14, 6);
    lamp(s, 30, 55, 0, 22);
    lamp(s, 98, 55, 0, 22);
  });
}

// ================================================================ waterfalls

const RAIN = ['#e8c23a', '#c9473a', '#d9823a', '#3f7fb5', '#4a9a6a'];
const white = ['#8fbccc', '#b9d8e2', '#dcecf2', '#f2f8fb', '#ffffff'];

/** fallsB: Rhine Falls (wide and low, the flag rock in midstream, Schloss Laufen), Seljalandsfoss
 *  (a thin plunge with a path behind it) and Ouzoud (red cliffs with tiered cascades). */
export function falls(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'rhine');
  if (style === 'walk') return seljalandsfoss();
  if (style === 'ouzoud') return ouzoud();
  return rhine();
}

function rhine(): LandmarkSprite {
  const lip = (j: number) => 42 + Math.sin(j * 0.17) * 4 + fbm(j / 5, 2, 5) * 6;
  const crags: [number, number, number, number][] = [[52, 37, 5.4, 46], [51, 19, 4, 36], [50, 8, 3, 26]];
  const bank = (i: number) => 63 + Math.sin(i * 0.11) * 2;
  const hz = (i: number, j: number) => {
    if (j > 60 && j > bank(i)) {
      const t = smooth(0, 7, j - bank(i)) * smooth(74, 50, i);
      return 1.5 + 38 * t * (0.85 + fbm(i / 7, j / 7, 8) * 0.3) + vn(i / 4, j / 4, 2);
    }
    const l = i < 37 || i > 66 ? 45 : lip(j);
    let h = i < l ? 22 : 0;
    if (h === 0) {
      const t = (i - l) / 13;
      h = t < 1 ? 22 * (1 - t) ** 1.25 * (0.72 + 0.55 * crag(i / 5, j / 4, 6)) : 0.3;
    }
    for (const [a, b, r, H] of crags) {
      const near = len(i - a, j - b) / r;
      if (near > 1.33) continue;
      const d = near + (vn(i / 2, j / 2, 7) - 0.5) * 0.35;
      if (d < 1.15) h = Math.max(h, H * Math.max(0, 1 - d ** 3) + 2);
    }
    return h;
  };
  const stone = rock('#7d766a', 4, 4);
  const wet: [number, number, number, number] = [0, 0, 0, 0];
  const put = (k: number, a: number, b: number, c: number) => { wet[0] = k; wet[1] = a; wet[2] = b; wet[3] = c; return wet; }; // one array for all pixels
  const land = hillside({ grass: '#5f8f42', rock: '#857d6c', steep: 1, seed: 6 });
  return scene('fallsB', (s) => {
    const { f } = s;
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz,
      col: (i, j, z, g) => {
        if (j > 60 && j > bank(i)) return land(i, j, z, g);
        return g.slope < 0.7 && z > 24 ? '#5f8a3c' : stone(i, j, z);
      },
      live: (i, j, z, g) => {
        if (j > 60 && j > bank(i)) return null;
        const l = lip(j);
        const top = z > 21 && i < l + 0.5;
        if (i > 45 && i < 60 && g.top > 14 - (i - 50) * 0.8 && crags.some(([a, b, r]) => len(i - a, j - b) < r * 1.1)) return null;
        const v = top ? i / 5 : z / 6 + i / 3;
        if (top) return put(0, j * 1.3, v, 0);
        const d = i - l - 13;
        if (d > 0) return put(1, j * 1.3, v, 0.5 + smooth(0, 45, d) * 0.4);
        return put(fbm(j / 2.4, z / 5, 3, 2) > 0.66 ? 2 : 3, j * 1.3, v, 0);
      },
      run: (kind, a, b, calm) => {
        const run = vn(a, b - f * 0.9, 9);
        if (kind === 0) return run > 0.72 ? '#9cc9cf' : run > 0.4 ? '#468598' : '#3b7a90';
        if (kind === 1) return run > calm + 0.1 ? '#f4fafc' : run > calm ? '#c4dfe6' : run > calm - 0.12 ? '#6baab6' : '#5296a5';
        return kind === 2 && run < 0.5 ? '#6b6a62' : white[clamp(Math.floor(run * 4 + 1.1), 0, 4)];
      },
    });
    spray(s, 58, 2, 60, 0, 3.4);
    s.still((s, ctx) => {
      const Zc = 38;
      // Schloss Laufen on its cliff
      const wall = { c: '#ece2ce', o: wins({ w: 0.6, z: [5, 13], h: 5, sp: 3.4, shut: '#a8432f' }), foot: [2, '#a89c86'] as [number, string] };
      house(s, 8, 68, Zc, 24, 10, 20, 13, wall, { c: '#9a4a32', hip: true });
      tower(s, 34, 75, Zc - 2, 3, 26, '#e6dac2', { roof: ['#8d4330', 17], slits: [8, 17] });
      house(s, 38, 70, Zc - 3, 8, 7, 11, 7, wall, { c: '#a14e34' });
      for (let k = 0; k < 34; k++) {
        const h = h2(k, 5);
        const i = h % 124;
        const j = 66 + ((h >>> 8) % 17);
        if (i > 5 && i < 50 && j < 82) continue;
        (k % 3 ? tree : pine)(s, i, j, hz(i, j), k % 3 ? 5 + (h % 3) : 15, k % 3 ? '#4f8038' : '#2f5f3a');
      }
      for (const [i, j, r] of [[2, 80, 6], [16, 82, 5], [48, 82, 6]] as const) tree(s, i, j, hz(i, j), r, '#4f8038');
      // stairs and flag on the middle rock
      const z = hz(52, 37);
      for (let k = 0; k < 9; k++) { const q = s.q(56 - k * 0.4, 39.5 - k * 0.25, 8 + k * 3.6); px(ctx, q.x - 1.5, q.y, 3, 0.6, '#d6cdb8'); }
      bush(s, 50.5, 36, z - 1, 4, '#4f7f38');
      bush(s, 51, 19, hz(51, 19) - 1, 4, '#4f7f38');
      swiss(s, 52, 38, z, 17, 8);
      crowd(s, 51, 36.5, 2, 2, 4, 4, z);
      // Schlössli Wörth on the near shore
      block(s, 105, 5, 0, 15, 13, 3, { c: '#8f887a', tex: 'rubble' });
      house(s, 107, 7, 3, 10, 8, 13, 9, wall, { c: '#9a4a32', hip: true });
      tree(s, 118, 16, 3, 5);
    });
    boat(s, 80, 32, 'motor', '#e8ecee');
    boat(s, 98, 46, 'motor', '#c84a3a');
  }, 4, 6);
}

function seljalandsfoss(): LandmarkSprite {
  const edge = (j: number) => 31 - 13 * Math.exp(-(((j - 41) / 13) ** 2)) + fbm(j / 6, 3, 4) * 6 + Math.sin(j * 0.5) * 0.8;
  const H = 104;
  const hz = (i: number, j: number) => {
    const e = edge(j);
    if (i < e) return H - Math.max(0, i - e + 9) * 0.5 + fbm(i / 8, j / 8, 3) * 7 - 3;
    const d = i - e;
    const ledge = d < 2.6 ? 48 + fbm(j / 4, 1, 8) * 26 : 0;
    const scree = Math.max(0, 15 - d * 1.5) * (0.6 + fbm(i / 4, j / 4, 6) * 0.8);
    return Math.max(ledge * (1 - smooth(1.2, 2.6, d)), scree) + 1 + vn(i / 5, j / 5, 2) * 2;
  };
  const cliff = rock('#6d6658', 5, 9);
  const turf = grass('#6c9c46', 6);
  const path = (i: number, j: number) => Math.min(Math.abs(j - 12 - Math.sin(i * 0.08) * 3), Math.abs(j - 70 + Math.sin(i * 0.07) * 4));
  const pool = (i: number, j: number) => len((i - 41) / 11, (j - 41) / 10) + vn(i / 4, j / 4, 5) * 0.2 - 1.1;
  const brook = (i: number, j: number) => (i > 46 ? Math.abs(j - 41 - Math.sin((i - 46) * 0.09) * 8) - 2.4 : 9);
  return scene('fallsB', (s) => {
    const { ctx } = s;
    s.still((s, ctx) => {
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, sun: 3.6,
        hz: (i, j) => (pool(i, j) < 0 || brook(i, j) < 0 ? 0.2 : i > 46 && path(i, j) < 2.2 ? 1.2 : hz(i, j)),
        col: (i, j, z, g) => {
          if (pool(i, j) < 0.06 || brook(i, j) < 0.3) return '#4c879d';
          if (i > 34 && path(i, j) < 2.2 && g.slope < 0.7) return vn(i, j, 3) > 0.7 ? '#b09c7a' : '#a08c6c';
          if (g.slope > 1 || z < g.top - 2) {
            const m = fbm(i / 3 + j / 3, z / 9, 21, 2);
            return m > 0.6 ? (m > 0.68 ? '#7da24c' : '#5f863e') : cliff(i, j, z);
          }
          return turf(i, j)!;
        },
      });
      // the wet hollow behind the curtain, with the trail through it
      for (let j = 30; j < 54; j += 0.5) { const q = s.q(edge(j) + 3.4, j, 9 + Math.sin(j * 0.4)); px(ctx, q.x - 1, q.y - 0.5, 1.5, 1, '#b7a27e'); }
      crowd(s, 21, 30, 2, 22, 7, 11, 10, RAIN);
      for (let k = 0; k < 40; k++) { const h = h2(k, 9); const i = 48 + (h % 78); const j = 2 + ((h >>> 8) % 80); if (path(i, j) > 3 && brook(i, j) > 2) bush(s, i, j, 1.5, 1.5 + (h % 2), k % 3 ? '#7fa24a' : '#8b8a52'); }
      crowd(s, 50, 10, 74, 5, 13, 12, 1, RAIN);
      crowd(s, 50, 67, 74, 5, 13, 13, 1, RAIN);
    });
    sea(s, 28, 28, 100, 36, '#4c879d', { edge: (i, j) => Math.max(pool(i, j) < 0 ? -pool(i, j) * 9 : -1, brook(i, j) < 0 ? -brook(i, j) : -1), shoal: '#7fb3c4', foam: false });
    // the river above the lip, then the long plunge
    cascade(s, (d) => edge(41) + 1 + 9 * d * d, 38, 45, 1, H - 3, 1.35, 3);
    cascade(s, (d) => edge(41) + 0.6 + 8 * d * d, 35.5, 47.5, 1, H - 6, 0.42, 5);
    spray(s, 34, 36, 48, 1, 5);
    steam(s, 37, 41, 4, 26, 9, 0.16);
    const rb = s.q(58, 41, 4);
    ['224,92,80', '236,196,84', '104,190,120', '96,150,214'].forEach((c, k) => {
      for (let a = 0.35; a < Math.PI - 0.5; a += 0.018) px(ctx, rb.x + Math.cos(a) * (30 - k * 1.3), rb.y - Math.sin(a) * (24 - k * 1.3), 1.5, 1, `rgba(${c},0.32)`);
    });
  }, 4, 6);
}

function ouzoud(): LandmarkSprite {
  const e1 = (j: number) => 26 + fbm(j / 7, 1, 3) * 8 + Math.sin(j * 0.33) * 1.2;
  const e2 = (j: number) => 47 + fbm(j / 6, 5, 7) * 7 + Math.cos(j * 0.27) * 1.6;
  const pool = (i: number, j: number) => len((i - 82) / 32, (j - 42) / 29) + fbm(i / 7, j / 7, 4) * 0.2 - 1.08;
  const hz = (i: number, j: number) => {
    if (i > 46 && pool(i, j) < 0 && i > e2(j) + 1) return 0.2;
    const side = smooth(16, 0, Math.min(j, 84 - j)) * 0.35;
    const u = i > 36 && i > e2(j) ? 99 : i - e1(j);
    if (u < 0) return 98 + fbm(i / 8, j / 8, 2) * 9 - Math.max(0, u + 6);
    const d = i - e2(j);
    if (d < 0) return 56 + fbm(i / 5, j / 5, 6) * 10 - u * 0.55 + Math.max(0, 5 - u) * 3;
    return Math.max(0, 14 - d * (1.7 - side)) * (0.6 + fbm(i / 3, j / 3, 8) * 0.8) + 1.5;
  };
  const red = rock('#b0623f', 6, 8);
  const turf = hillside({ grass: '#7d9a48', rock: '#b0623f', steep: 1, seed: 8 });
  const earth = sand('#c07f52', 5);
  return scene('fallsB', (s) => {
    s.still((s, ctx) => {
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.4,
        col: (i, j, z, g) => {
          if (z < g.top - 1.5 || g.slope > 1) {
            const m = fbm((i + j) / 3, z / 11, 17, 2);
            return m > 0.63 ? (m > 0.72 ? '#8aa850' : '#5f8038') : red(i, j, z);
          }
          return i < 45 || i < e2(j) ? turf(i, j, z, g) : fbm(i / 6, j / 6, 9) > 0.55 ? '#93a052' : earth(i, j)!;
        },
      });
      for (let k = 0; k < 30; k++) {
        const h = h2(k, 21);
        const hi = k % 5 !== 0;
        const j = 2 + ((h >>> 8) % 80);
        const i = hi ? h % 24 : 34 + (h % 8);
        if (j > 24 && j < 62 && !hi) continue;
        tree(s, i, j, hz(i, j), 4 + (h % 3), k % 2 ? '#6d8c3e' : '#86985a');
      }
    });
    sea(s, 46, 8, 82, 70, '#3f8f86', { edge: (i, j) => (i < 57 && i < e2(j) + 1 ? -1 : -pool(i, j) * 26), shoal: '#7fb8a0', wide: 7 });
    cascade(s, (d) => e1(38) + 0.6 + 3 * d, 30, 47, 58, 98, 1.05, 2);
    cascade(s, (d) => e1(60) + 0.4 + 2 * d, 56, 62, 57, 98, 0.95, 4);
    cascade(s, (d) => e1(20) + 0.4 + 2 * d, 16, 20, 57, 98, 0.7, 6);
    spray(s, 34, 30, 48, 57, 2.6);
    for (const [a, b, dens, k] of [[14, 24, 0.75, 1], [26, 50, 1.1, 2], [52, 60, 0.95, 3], [62, 70, 0.6, 4]] as const)
      cascade(s, (d) => e2((a + b) / 2) + 1 + 6 * d * d, a, b, 0, 55, dens, 10 + k);
    spray(s, 57, 14, 70, 0, 4.2);
    steam(s, 62, 40, 3, 30, 12, 0.12);
    s.still((s, ctx) => {
      // flower-decked rafts for the visitors
      for (const [i, j, c] of [[76, 34, '#d95a8a'], [92, 54, '#e2b04a'], [72, 60, '#4a9a7a']] as const) {
        bx(s, i - 3.5, j - 2, 0, 7, 4, 1.5, '#8d6a44');
        for (const [u, v] of [[-3, -1.6], [3, -1.6], [-3, 1.6], [3, 1.6]]) { const q = s.q(i + u, j + v, 1.5); px(ctx, q.x - 0.5, q.y - 9, 0.5, 9, '#6d4c33'); }
        crowd(s, i - 2, j - 1, 4, 2, 3, i, 1.5);
        for (let u = -3.4; u < 3.4; u += 0.5) for (let v = -2; v < 2; v += 0.5) { const q = s.q(i + u, j + v, 11); px(ctx, q.x - 1, q.y - (h2(R2(u), R2(v), 3) % 3) * 0.5, 1.5, 1, h2(R2(u), R2(v)) % 3 ? c : '#6f9a4a'); }
      }
      // macaques on the boulders
      for (const [i, j] of [[110, 30], [113, 60], [62, 78], [100, 74]] as const) {
        boulder(s, i, j, 0, 2.6, 6, '#a86a48');
        const q = s.q(i, j, 6);
        ell(ctx, q.x, q.y - 1.8, 2, 2, '#a88a64');
        ell(ctx, q.x + 0.4, q.y - 2.2, 1.4, 1.5, '#c2a47c');
        ell(ctx, q.x + 0.8, q.y - 4.6, 1.3, 1.2, '#b4966e');
        px(ctx, q.x + 1.2, q.y - 5, 1, 1, '#e6bfa0');
      }
      for (const [i, j, r] of [[118, 8, 8], [122, 76, 8], [56, 80, 6], [112, 2, 6]] as const) tree(s, i, j, 1, r, '#74883f');
      crowd(s, 112, 20, 10, 46, 12, 4, 1);
    });
  }, 4, 6);
}
const R2 = (v: number) => Math.round(v * 2);

// ================================================================ Switzerland and Austria

/** Jungfraujoch: Jungfrau and Mönch over the saddle, the Sphinx Observatory on its rock spur, the
 *  Aletsch glacier with its dark moraines and crevasses, and the red cog train at its tunnel. */
export function jungfrau(): LandmarkSprite {
  const peak = (i: number, j: number, a: number, b: number, H: number, r: number, seed: number) => {
    const d = len(i - a, (j - b) * 0.95) / r;
    if (d > 1.25) return 0;
    return H * Math.max(0, 1 - d) ** 1.12 * (0.7 + crag(i / 15, j / 15, seed) * 0.42) + (d < 1 ? (crag(i / 6, j / 6, seed + 9) - 0.5) * 16 * (1 - d) : 0);
  };
  const hz = (i: number, j: number) => {
    const m = Math.max(peak(i, j, 6, 50, 176, 46, 3), peak(i, j, 62, 3, 158, 46, 7), peak(i, j, 100, 0, 88, 30, 5));
    const spur = 92 * Math.max(0, 1 - len((i - 40) / 15, (j - 31) / 14)) ** 0.62 * (0.82 + crag(i / 5, j / 5, 2) * 0.24);
    const ice = 4 + Math.max(0, 40 - i) * 0.5 + Math.max(0, 26 - j) * 0.3 + fbm(i / 9, j / 9, 4) * 4;
    const cut = smooth(4, 14, Math.abs(j - 74.5)) + smooth(28, 14, i);
    const h = Math.max(m, Math.min(86, spur), ice, 0);
    return cut < 1 ? 3 + (h - 3) * cut : h;
  };
  const stone = (i: number, j: number, z: number, g: Lay) => {
    const n = fbm(i / 7, j / 7, 31, 2);
    if (g.slope < 1.05 + n * 1.5 + z / 500) return vn(i / 2, z / 9, 4) > 0.45 ? '#fbfdfe' : '#e9f0f6';
    return bare(i, j, z);
  };
  const snow = snowfield(4);
  return scene('jungfrauB', (s) => {
    const { ctx } = s;
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.3,
      col: (i, j, z, g) => {
        const spur = len((i - 40) / 15, (j - 31) / 14) < 1;
        if (g.slope === 9) return z > g.top - 3 ? '#e9f0f6' : bare(i, j, z);
        if (spur) return g.slope < 0.9 && vn(i / 2, j / 2, 3) > 0.4 ? '#eef3f8' : rockA(i, j, z);
        if (z > 24 || g.slope > 0.7) return stone(i, j, z, g);
        // flow bands, crevasses and the two medial moraines
        const w = j - 50 + (i - 60) * 0.16 + fbm(i / 14, j / 14, 6) * 6;
        if (i > 34 && (Math.abs(w) < 0.9 || Math.abs(w + 17) < 0.7)) return vn(i, j, 2) > 0.45 ? '#77726c' : '#9c9894';
        const c = Math.sin(i * 0.75 + w * w * 0.006 + fbm(i / 6, j / 6, 9) * 4);
        if (c > 0.9 && vn(i / 5, j / 3, 12) > 0.5) return '#a9cde4';
        if (c > 0.8) return '#cfe0ee';
        return snow(i, j)!;
      },
    });
    // Sphinx: stone base in the rock, glazed hall, terrace, dome
    const Z = 82;
    block(s, 34, 26, Z, 13, 11, 12, { c: '#b7b4ab', tex: 'ashlar', o: wins({ w: 0.9, z: 4, h: 5, sp: 2.6, glass: '#4a6a84' }) });
    bx(s, 32.5, 24.5, Z + 12, 16.5, 14.5, 1.5, '#8f999f', '#aab2b6');
    crowd(s, 33, 25, 15, 13, 9, 4, Z + 13.5, ['#c9473a', '#3a6ea8', '#e0b03c']);
    block(s, 36.5, 27, Z + 13.5, 8, 7.5, 12, { c: '#c3cacf', tex: 'plain', o: over(wins({ w: 1, z: 3, h: 6, sp: 2.6, glass: '#4a7090', trim: '#dfe6ea' }), bands([10.5, 1.5, '#e3e8ea'])) });
    turn(s, 40.5, 30.5, Z + 25.5, [[0, 2.9], [3, 2.9]], '#cfd6da');
    dome(s, 40.5, 30.5, Z + 28.5, 3, 7.5, '#dfe5e8', { ribs: 12 });
    { const q = s.q(41.6, 31.4, Z + 35); px(ctx, q.x, q.y - 1, 1.5, 6, '#39424a'); }
    const rail = (at: (k: number) => { x: number; y: number }, n: number) => { for (let k = 0; k <= n; k += 0.5) { const q = at(k); px(ctx, q.x, q.y - 4, 0.5, k % 2 ? 1 : 4, '#5b666d'); px(ctx, q.x, q.y - 4, 1, 0.5, '#e6ebee'); } };
    rail((k) => s.q(32.5 + k, 39, Z + 13.5), 16.5);
    rail((k) => s.q(49, 24.5 + k, Z + 13.5), 14.5);
    swiss(s, 48.5, 25, Z + 13.5, 17, 8);
    // the portal and the cog train
    block(s, 14, 69, 0, 9, 11, 19, { c: '#8f8b84', tex: 'rubble', top: '#eef3f8', I: over(wins({ w: 3, z: 0, h: 13, sp: 11, arch: true, glass: '#1d1c1e', trim: '#a8a399' })) });
    const sleepers = (i: number, j: number) => (Math.abs(j - 74.6) < 1.8 ? (Math.abs(Math.abs(j - 74.6) - 1.1) < 0.2 ? '#5b5552' : Math.abs(j - 74.6) < 0.2 ? '#6e655e' : i % 1.4 < 0.6 ? '#6b5444' : '#b3aca4') : null);
    floor(s, 23, 72, 105, 5, sleepers, 3);
    for (let c = 0; c < 3; c++) {
      const i = 25 + c * 13;
      block(s, i, 72.6, 4, 12, 4, 10, { c: '#c23a2e', tex: 'plain', top: '#8d9296', o: over(wins({ w: 0.8, z: 4.4, h: 3.6, sp: 2, glass: '#31475a', trim: null }), bands([2.2, 0.8, '#f0d060'], [8.6, 1.4, '#e8e4dc'])) });
      for (const k of [2, 9]) { const q = s.q(i + k, 76.6, 4); px(ctx, q.x, q.y - 0.5, 4, 1.5, '#2b2b2e'); }
    }
    crowd(s, 72, 60, 40, 10, 12, 9, 4, ['#c9473a', '#3a6ea8', '#37424c', '#e0953c']);
    crowd(s, 70, 79, 40, 4, 7, 10, 4, ['#c9473a', '#3a6ea8', '#e0953c']);
  });
}
const rockA = rock('#6f6b68', 8, 6);
const bare = rock('#6b6a6c', 5, 9);

/** Landwasser Viaduct: limestone arches on tall tapering piers curving across the gorge straight
 *  into a tunnel in the cliff, a red Rhaetian train on top, pine woods and the stream below. */
export function landwasser(): LandmarkSprite {
  const DZ = 78;
  const cj = (i: number) => 32 + ((i - 14) / 112) ** 2 * 26;
  const stream = (j: number) => 64 + Math.sin(j * 0.1) * 6;
  const hz = (i: number, j: number) => {
    const wall = 112 * smooth(21, 13, i + fbm(j / 7, 2, 4) * 6 - 3) * smooth(82, 62, j) + 8 * fbm(i / 6, j / 6, 5);
    const back = 46 * smooth(24, 0, j + fbm(i / 11, 3, 7) * 8) + 10 * smooth(40, 0, j);
    const d = Math.abs(i - stream(j));
    const hill = 5 + fbm(i / 12, j / 12, 3) * 9 + back;
    return Math.max(wall, d < 4.4 ? 0.5 : hill * smooth(4, 13, d) + 0.8);
  };
  const land = hillside({ grass: '#5d8f40', rock: '#a39882', steep: 1.3, seed: 4, bed: 8 });
  const C = '#cdc2aa';
  return scene('landwasserB', (s) => {
    s.still((s, ctx) => {
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3, col: (i, j, z, g) => (Math.abs(i - stream(j)) < 4.8 && z < 2 ? '#8f9a8c' : land(i, j, z, g)) });
      const L = layer();
      for (let k = 0; k < 190; k++) {
        const h = h2(k, 7);
        const i = h % 128;
        const j = (h >>> 8) % 84;
        const z = hz(i, j);
        if (Math.abs(i - stream(j)) < 6 || (j > 26 && j < cj(i) + 9) || (z > 14 && i < 24 && z < 96)) continue;
        L.add(i + j, () => pine(s, i, j, z, 13 + (h % 8), k % 3 ? '#2c5a38' : '#3d6f3f'));
      }
      const pier = (i: number) => {
        const j = cj(i);
        const zb = Math.max(0, hz(i, j + 4) - 2);
        const m = masonry(C, 0, 1);
        const m2 = masonry(C, 1, 0);
        ribbon(s, (t) => [i - 2.4 + t * 4.8, j + 7], () => zb, () => DZ - 8, (u, z) => (Math.abs(u - 2.4) < 2 + (DZ - z) * 0.012 ? m(u, z) : null));
        ribbon(s, (t) => [i + 2.4, j + 7 - t * 7], () => zb, () => DZ - 8, (u, z) => m2(u, z));
      };
      for (const i of [31, 49, 67, 85, 103, 121]) L.add(i + cj(i) + 6, () => pier(i));
      // spandrels: solid between deck and arches
      L.add(1e4, () => {
        const m = masonry(C, 0, 1, 'ashlar', 6);
        const ring = shade(C, 0.86);
        const arch = (i: number) => {
          const c = 40 + Math.round((i - 40) / 18) * 18;
          const t = (i - c) / 6.6;
          return Math.abs(t) < 1 ? DZ - 25 + 17 * Math.sqrt(1 - t * t) : DZ - 26;
        };
        ribbon(s, (t) => [14 + t * 114, cj(14 + t * 114) + 7], () => DZ - 26, () => DZ, (u, z, t) => {
          const i = 14 + t * 114;
          const a = arch(i);
          if (z < a) return null;
          return z < a + 1.6 ? ring : z > DZ - 2 ? shade(C, 0.92) : m(u, z);
        });
        for (let i = 14; i < 128; i += 0.5) bx(s, i, cj(i), DZ - 0.5, 0.5, 7, 0.5, '#9d9486', Math.abs((i % 1) - 0.5) < 0.1 ? '#6f6558' : '#a79d8d');
        for (let i = 14; i < 128; i += 0.25) { const q = s.q(i, cj(i) + 0.2, DZ); px(ctx, q.x, q.y - 1.5, 0.5, 1.5, shade(C, 0.94)); }
      });
      L.run();
      // tunnel mouth in the cliff
      const q = s.q(17, cj(17) + 3.4, DZ);
      ell(ctx, q.x, q.y - 6, 8.4, 11, shade(C, 0.95));
      ell(ctx, q.x + 0.6, q.y - 5.2, 6.4, 9, '#1c1a1b');
      for (let c = 4; c >= 0; c--) {
        const i = 18 + c * 12;
        const j = cj(i + 6) + 1.4;
        block(s, i, j, DZ, 11.4, 4, 9, { c: c === 0 ? '#a92c24' : '#c5352b', tex: 'plain', top: '#8b9094', o: over(wins({ w: 0.75, z: 4, h: 3, sp: 1.9, glass: '#2f4252', trim: null }), bands([2.6, 0.5, '#e8e2d6'], [8, 1, '#a9adb0'])) });
      }
      for (let i = 14; i < 128; i += 0.25) { const e = s.q(i, cj(i) + 7, DZ); px(ctx, e.x, e.y - 2, 0.5, 2, i % 2 < 0.5 ? shade(C, 0.8) : shade(C, 0.95)); px(ctx, e.x, e.y - 2, 0.5, 0.5, shade(C, 1.15)); }
    });
    sea(s, 50, 34, 30, 50, '#4f8f92', { edge: (i, j) => 4.2 - Math.abs(i - stream(j)), shoal: '#86b5ae', wide: 2, foam: false });
    s.still((s) => { for (const [i, j] of [[58, 70], [80, 78], [48, 80], [90, 72], [54, 58], [76, 66]] as const) pine(s, i, j, hz(i, j), 18, '#2c5a38'); });
  }, 4, 4);
}

/** Goldenes Dachl (Innsbruck): the late-Gothic oriel with 2,657 gilded shingles, painted burgher
 *  houses with arcades and bays on both sides, and the snowy Nordkette right behind the roofs. */
export function goldenRoof(): LandmarkSprite {
  const hz = (i: number, j: number) => {
    const r = 84 + 42 * Math.sin(i * 0.055 + 0.7) + 12 * Math.sin(i * 0.17);
    const ends = smooth(112, 92, i) * smooth(-6, 12, i);
    return Math.max(0, r * ends * (1 - Math.abs(j - 5) / 26) * (0.7 + crag(i / 17, j / 12, 5) * 0.42) + (crag(i / 6, j / 5, 8) - 0.5) * 12 * ends);
  };
  return scene('goldenRoofB', (s) => {
    const { ctx } = s;
    const stone = rock('#8b8b8d', 3, 8);
    const wood = grass('#4d7442', 5);
    relief(s, { i0: 0, j0: 0, a: 112, b: 24, hz, sun: 2.4, col: (i, j, z, g) => {
      const n = fbm(i / 4, j / 3, 6, 2) * 40;
      if (z > 78 + n * 0.5 && g.slope < 1.4 + n / 40) return n > 20 ? '#ffffff' : '#e6eef5';
      return z < 40 + n && g.slope < 9 ? wood(i, j)! : stone(i, j, z);
    } });
    floor(s, 0, 13, 112, 65, cobble('#bdb2a0', 4));
    floor(s, 0, 54, 112, 5, paving('#cfc5b2', 2.4, 2.5, 4));
    const list: [number, number, number, string, string][] = [
      [0, 18, 46, '#e2b98a', '#f3e6cc'], [18, 18, 52, '#c98f86', '#f0dcd2'], [36, 34, 50, '#efe8d8', '#b9b2a4'], [70, 20, 48, '#9fbccb', '#eef2f2'], [90, 22, 54, '#e8cf82', '#f8efd6'],
    ];
    for (const [i, w, h, c, trim] of list) {
      const rows = [18, 28, 38, 47].filter((z) => z < h - 7);
      house(s, i, 13, 0, w, 22, h, 15, {
        c, seed: i + 2,
        J: over(wins({ w: 1.75, z: 0, h: 12, sp: 4.6, arch: true, glass: '#4a3d33', trim: shade(trim, 0.9) }, { w: 0.7, z: rows, h: 6, sp: 3.4, trim, shut: i === 0 ? '#4a7a5a' : i === 90 ? '#8a4a36' : undefined, bars: true }), bands([14.5, 1, trim], [h - 2.5, 2.5, trim])),
        I: wins({ w: 0.7, z: rows, h: 6, sp: 4.4, trim }),
      }, { c: i === 36 ? '#7d4636' : '#8d4a38' });
      for (let k = 0; k < Math.floor(w / 8); k++) { // dormers
        const u = i + 3.5 + k * 7;
        house(s, u, 28, h + 3, 2.6, 5, 4, 3, { c: trim, J: wins({ w: 0.6, z: 1, h: 2.6, sp: 2.6 }) }, { c: '#8d4a38', ridge: 'j', ov: 0.3 });
      }
      bx(s, i + w - 5, 21, h + 8, 2, 2, 11, '#b9a890');
    }
    // corner bays on the neighbours
    for (const [i, c] of [[24.5, '#d8a89e'], [77.5, '#b5ccd8']] as const) {
      block(s, i, 35, 17, 6, 2.6, 28, { c, o: over(wins({ w: 1, z: [3, 13, 22], h: 6, sp: 3, bars: true }), bands([0, 1.4, '#f0e8d8'], [11, 1, '#f0e8d8'], [26.5, 1.5, '#f0e8d8'])) });
      roof(s, i, 35, 45, 6, 2.6, 5, { c: '#5f8f7c', cover: 'metal', hip: true });
    }
    // the oriel: arcade, carved balustrade, open loggia, gilded roof
    const I = 44, W = 18, J = 35, D = 8;
    const ST = '#e9dfca';
    cast(s, I, J, W, D, 8);
    block(s, I, J, 0, W, D, 15, { c: ST, tex: 'ashlar', o: wins({ w: 1.8, z: 0, h: 12, sp: 4.5, arch: true, glass: '#54463a', trim: shade(ST, 0.86) }) });
    block(s, I - 0.6, J, 15, W + 1.2, D + 0.6, 3, { c: shade(ST, 1.03), tex: 'plain' });
    const shields = ['#a8322a', '#2f5a86', '#e6b83a', '#3f7a4a', '#d8d2c2', '#6a3a6a'];
    block(s, I, J, 18, W, D, 9, { c: ST, tex: 'plain', o: free((u, z, l) => {
      const k = Math.floor(u / 2.25);
      const x = u - k * 2.25 - 1.12;
      if (Math.abs(x) > 0.85 || z < 1.5 || z > 7.6) return null;
      return shade(Math.abs(x) < 0.5 && z > 3 && z < 6.4 ? (z > 4.6 ? '#e6b83a' : '#f2ead6') : shields[k % 6], l);
    }) });
    block(s, I, J, 27, W, D, 14, { c: ST, tex: 'plain', o: over(wins({ w: 1.7, z: 0, h: 11, sp: 4.5, trim: '#d8ccb4', glass: '#4b3a34' }), free((u, z, l) => (z < 5 && z > 1 && u % 1.1 < 0.6 ? shade('#cdbd9f', l) : null))) });
    for (const u of [2.2, 6.8, 11.4, 15.6]) { const q = s.q(I + u, J + D, 28); person(ctx, q.x, q.y, Math.round(u * 7), ['#7a2f3a', '#2f4f7a', '#c9a03a', '#3f6a4a'][Math.round(u) % 4]); }
    roof(s, I, J, 41, W, D, 19, { c: '#e2ad25', hip: true, ov: 1, tex: (u, v) => {
      const r = Math.floor(v / 0.62);
      const k = Math.floor(u / 0.55 + (r & 1) * 0.5);
      if (v / 0.62 - r < 0.28) return '#a87414';
      return ['#e2ad25', '#f0c23c', '#d79c1b', '#f8d868', '#e8b52c', '#fff0a8'][h2(k, r, 3) % 6];
    } });
    bush(s, 8, 40, 0, 3);
    for (const [i, c] of [[9, '#c9473a'], [16, '#eee8dc'], [92, '#3f7a5a'], [99, '#eee8dc']] as const) { const q = s.q(i, 43); px(ctx, q.x - 0.5, q.y - 10, 0.5, 10, '#6a5a48'); ell(ctx, q.x, q.y - 10, 6, 2.4, shade(c, 0.86)); ell(ctx, q.x + 1, q.y - 11, 4.6, 1.5, c); px(ctx, q.x - 3, q.y - 3, 6, 1, '#7d5f42'); }
    lamp(s, 38, 50, 0, 18);
    lamp(s, 72, 50, 0, 18);
    crowd(s, 4, 46, 104, 30, 34, 14);
  });
}

/** operaB: Vienna State Opera (arcaded loggia, barrel roof, a tram on the Ring, a fiaker), the
 *  Bolshoi Theatre (eight-column portico with Apollo's quadriga, fountain) and the Hofburg (Neue Burg
 *  wings and colonnade, green dome, the archduke's statue, Lipizzaner horses). */
export function opera(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'vienna');
  return style === 'hofburg' ? hofburg() : style === 'bolshoi' ? bolshoi() : viennaOpera();
}

function hofburg(): LandmarkSprite {
  return scene('operaB', (s) => {
    const { ctx } = s;
    const C = '#e6dcc6';
    const G = '#6aa48f';
    floor(s, 0, 0, 112, 78, paving('#cdc3b0', 3, 3, 4));
    floor(s, 4, 40, 104, 36, sand('#d8cdb6'));
    floor(s, 8, 46, 32, 28, grass('#6d9c4e'));
    floor(s, 72, 46, 34, 28, grass('#6d9c4e'));
    cast(s, 4, 6, 104, 26, 9);
    const fr = (h: number) => over(
      wins({ w: 0.85, z: 3, h: 7, sp: 3.4, arch: true, trim: '#f3ecdc' }, { w: 0.7, z: 15, h: 9, sp: 3.4, hood: true, bars: true }, { w: 0.6, z: 28, h: 4, sp: 3.4 }),
      pilasters(3.4, 0.35, 13, h - 4, '#f3ecdc'), bands([12, 1.2, '#f3ecdc'], [h - 4, 1, '#f3ecdc'], [h - 1.6, 1.6, '#f3ecdc']),
    );
    house(s, 6, 6, 0, 100, 22, 36, 10, { c: C, tex: 'ashlar', o: fr(36), foot: [2, '#b8ad96'] }, { c: G, cover: 'metal', hip: true });
    // dome of the central tract, seen over the roofs
    drum(s, 55, 13, 40, 7.6, 14, C, 18);
    dome(s, 55, 13, 54, 7.8, 21, G, { ribs: 20 });
    turn(s, 55, 13, 74, [[0, 1.6], [6, 1.6], [6.1, 2], [11, 0]], C);
    finial(s, 55, 13, 84, 9);
    for (const i of [3, 91]) {
      block(s, i, 5, 0, 18, 26, 43, { c: C, tex: 'ashlar', o: over(fr(43), wins({ w: 0.7, z: 36, h: 3, sp: 3.4 })), foot: [2, '#b8ad96'] });
      roof(s, i, 5, 43, 18, 26, 13, { c: G, cover: 'metal', hip: true });
      for (const [a, b] of [[1, 25], [17, 25], [17, 1]]) { const q = s.q(i + a, 5 + b, 43); statue(ctx, q.x, q.y, 8, '#cfc5b0'); }
    }
    // the concave colonnade of the Neue Burg
    block(s, 34, 26, 0, 42, 7, 14, { c: C, tex: 'ashlar', o: wins({ w: 1.6, z: 0, h: 10, sp: 4.2, arch: true, glass: '#4e4338', trim: '#f3ecdc' }) });
    faceJ(s, 27, 34, 76, 14, 35, (u, z) => ((u - 34) % 4.2 > 1.3 && (u - 34) % 4.2 < 2.9 && z > 17 && z < 29 ? '#4a4038' : shade('#c4b89e', 0.78)));
    for (let k = 0; k < 11; k++) for (const e of [-0.7, 0.7]) if (k * 4.2 + e >= 0 && k * 4.2 + e < 42) column(s, 34.4 + k * 4.12 + e, 31.8, 14, 20, '#f1e9d8', 0.55, 'corinthian');
    block(s, 33.6, 26, 34, 42.8, 7.4, 5, { c: '#efe6d4', tex: 'plain', o: bands([0, 0.7, '#c9bda4'], [3.6, 1.4, '#faf4e6']) });
    for (let k = 0; k < 9; k++) { const q = s.q(36 + k * 4.8, 32.6, 39); statue(ctx, q.x, q.y, 8, '#cfc5b0', k % 2 === 0); }
    // Archduke Charles, balanced on the hind legs
    block(s, 19, 55, 0, 12, 9, 3, { c: '#c9c1b2', tex: 'ashlar' });
    block(s, 21, 56.5, 3, 8, 6, 11, { c: '#c2b9a8', tex: 'ashlar', o: bands([0, 1.4, '#ded6c6'], [9.4, 1.6, '#ded6c6']) });
    const m = s.q(25, 59.5, 14);
    const BZ = '#5d7a68';
    horse(ctx, m.x, m.y, 13, BZ, true);
    statue(ctx, m.x - 1, m.y - 9, 14, '#4c6656', true);
    { const q = { x: m.x + 5, y: m.y - 25 }; line(ctx, q.x, q.y + 4, q.x + 2, q.y - 6, '#4c6656', 0.5); px(ctx, q.x + 1, q.y - 8, 6, 5, '#54705f'); px(ctx, q.x + 2, q.y - 6, 5, 2.5, '#6d8a77'); }
    for (const [i, j] of [[10, 48], [38, 48], [10, 72], [38, 72], [74, 48], [104, 48], [74, 72], [104, 72]] as const) bush(s, i, j, 0, 4, '#4f8040');
    for (let k = 0; k < 3; k++) {
      const q = s.q(80 + k * 9, 60 + k * 3);
      ell(ctx, q.x, q.y, 8, 2.4, 'rgba(24,30,36,0.24)');
      horse(ctx, q.x, q.y, 9, '#eceae2');
      px(ctx, q.x - 2, q.y - 8.5, 3.5, 2, '#8c2f34');
      person(ctx, q.x + 12, q.y + 1, k * 7, '#6a4632');
    }
    crowd(s, 42, 38, 28, 36, 22, 4);
    lamp(s, 42, 44, 0, 16);
    lamp(s, 69, 44, 0, 16);
  });
}

function viennaOpera(): LandmarkSprite {
  return scene('operaB', (s) => {
    const { ctx } = s;
    const C = '#dccfb2';
    const HI = '#efe5cd';
    const RF = '#6d8d84';
    floor(s, 0, 0, 112, 58, paving('#bdb5a6', 3, 3, 4));
    floor(s, 0, 58, 112, 20, asphalt('#63666a', 75));
    for (const j of [63, 64.6, 67, 68.6]) floor(s, 0, j, 112, 0.35, () => '#a9adb0');
    floor(s, 0, 57.4, 112, 0.8, () => '#d2ccbe', 0.5);
    cast(s, 6, 8, 100, 38, 9);
    const fr = over(
      wins({ w: 1.15, z: 2, h: 10, sp: 5, arch: true, trim: HI }, { w: 0.95, z: 17, h: 10, sp: 5, arch: true, trim: HI, bars: true }),
      pilasters(5, 0.5, 15, 29, HI), bands([13.4, 1.4, HI], [29, 1, HI], [32, 2, HI]),
    );
    // low side wings, then the tall house with its barrel roof
    for (const i of [4, 80]) house(s, i, 14, 0, 26, 30, 34, 9, { c: C, tex: 'ashlar', o: fr, foot: [2, '#a99d86'] }, { c: RF, cover: 'metal', hip: true });
    block(s, 28, 6, 0, 54, 40, 46, { c: C, tex: 'ashlar', o: over(fr, wins({ w: 0.9, z: 37, h: 5, sp: 5 }), bands([43.5, 2.5, HI])) });
    vault(s, 28, 6, 46, 54, 40, 18, RF, 'j', 1.8);
    // the arched gable that closes the barrel, with its lunettes
    gable(s, 'J', 46, 28, 54, 46, 18, { c: C, tex: 'ashlar', J: free((u, z, l) => {
      const d = len((u - 27) / 27, z / 18);
      if (d > 0.9) return shade(HI, l);
      return Math.abs(((u + 3) % 6) - 3) < 1.4 && z > 3 && z < 9 && d < 0.8 ? shade('#46525c', l) : null;
    }) }, (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)));
    // the loggia: five arches above five arches
    block(s, 33, 46, 0, 44, 8, 33, { c: HI, tex: 'ashlar', J: over(
      wins({ w: 2.5, z: 0, h: 12, sp: 8, at: 6, arch: true, trim: C, glass: '#4a4037' }, { w: 2.5, z: 16, h: 12.5, sp: 8, at: 6, arch: true, trim: C, glass: '#7a5a46' }),
      pilasters(8, 0.8, 15, 30, HI, 2), bands([13.6, 1.4, '#faf2de'], [30, 1, C], [31.5, 1.5, '#faf2de']),
    ), I: wins({ w: 1.6, z: [0, 16], h: 11, sp: 8, arch: true, glass: '#4a4037' }) });
    faceJ(s, 54, 34, 76, 16, 18.5, (u) => (u % 1 < 0.55 ? shade(HI, 0.86) : null));
    for (let k = 0; k < 5; k++) { const q = s.q(39 + k * 8, 52, 17); statue(ctx, q.x, q.y, 8, '#56665a'); }
    for (const i of [36, 74]) { const q = s.q(i, 50, 33); horse(ctx, q.x, q.y, 9, '#5f7f70'); statue(ctx, q.x - 1, q.y - 6, 9, '#4f6d60'); }
    for (const i of [14, 96]) tree(s, i, 53, 0, 6, '#6b9445');
    for (const i of [6, 24, 86, 104]) lamp(s, i, 56, 0, 18);
    crowd(s, 28, 55, 54, 2, 12, 2);
    // the Ring tram and a fiaker
    for (let k = 0; k < 2; k++) {
      const i = 58 + k * 17.5;
      block(s, i, 62.4, 1, 17, 4.4, 12, { c: '#c53a31', tex: 'plain', top: '#d9d6cc', o: over(wins({ w: 1.15, z: 5, h: 4.4, sp: 2.8, glass: '#2f4150', trim: '#f0ede4' }), bands([4, 5.8, '#f0ede4'], [10.5, 1.5, '#e2ded2'])) });
      for (const u of [3, 11]) { const q = s.q(i + u, 66.8, 1); px(ctx, q.x, q.y - 0.5, 5, 1.5, '#26282b'); }
    }
    { const q = s.q(76, 64.6, 13); line(ctx, q.x, q.y, q.x + 6, q.y - 7, '#3a3f44'); }
    const fk = s.q(17, 71);
    ell(ctx, fk.x, fk.y, 16, 3, 'rgba(20,22,34,0.26)');
    horse(ctx, fk.x + 9, fk.y - 0.5, 9, '#6d4a34');
    horse(ctx, fk.x + 11, fk.y + 1.5, 9, '#86603f');
    px(ctx, fk.x - 12, fk.y - 8, 11, 4.5, '#23262a');
    px(ctx, fk.x - 13, fk.y - 13, 5, 6, '#33373c');
    px(ctx, fk.x - 12, fk.y - 8, 11, 0.5, '#8d2f34');
    for (const x of [-10, -3]) { ell(ctx, fk.x + x, fk.y - 2.4, 2.8, 2.8, '#3a2a1c'); ell(ctx, fk.x + x, fk.y - 2.4, 1.8, 1.8, '#74695e'); px(ctx, fk.x + x - 0.25, fk.y - 5, 0.5, 5, '#3a2a1c'); }
    person(ctx, fk.x - 2, fk.y - 6.5, 6, '#2d3436');
    person(ctx, fk.x - 7, fk.y - 6.5, 9, '#a8586a');
    car(s, 90, 72, 0, '#a9b2b8');
  });
}

function bolshoi(): LandmarkSprite {
  return scene('operaB', (s) => {
    const { ctx } = s;
    const C = '#ecdcb8';
    const HI = '#faf2dc';
    s.still((s, ctx) => {
      floor(s, 0, 0, 112, 78, paving('#bdb3a2', 3, 3, 4));
      floor(s, 6, 60, 32, 16, grass('#6d9c4e'));
      floor(s, 74, 60, 32, 16, grass('#6d9c4e'));
      cast(s, 12, 6, 76, 40, 10);
      const fr = over(
        wins({ w: 1, z: 3, h: 8, sp: 4.6, arch: true, trim: HI }, { w: 0.95, z: 15, h: 9, sp: 4.6, trim: HI, hood: true, bars: true }, { w: 0.8, z: 28, h: 4, sp: 4.6, trim: HI }),
        pilasters(4.6, 0.45, 13, 34, HI), bands([12, 1.2, HI], [34, 1, HI], [36.5, 1.5, HI]),
      );
      house(s, 12, 6, 0, 76, 38, 38, 9, { c: C, tex: 'plaster', o: fr, foot: [3, '#b7ab94'] }, { c: '#7f9088', cover: 'metal', hip: true });
      // the raised hall with its own pediment
      block(s, 28, 8, 38, 44, 36, 16, { c: C, o: over(wins({ w: 1.6, z: 3, h: 7, sp: 6, arch: true, trim: HI }), bands([13.5, 2.5, HI])) });
      roof(s, 28, 8, 54, 44, 36, 11, { c: '#7f9088', cover: 'metal', ridge: 'j' });
      gable(s, 'J', 44, 28, 44, 54, 10.6, { c: C, J: free((u, z, l) => (Math.abs(u - 22) < 5 && z > 1.5 && z < 7 ? shade('#8f8468', l) : null)) });
      // the portico
      for (let k = 0; k < 4; k++) bx(s, 29 - k * 0.5, 44, 0, 42 + k, 14 + (3 - k) * 0.9, k + 1, '#d3c6ac');
      faceJ(s, 46, 30, 70, 4, 34, (u, z) => {
        const x = (u - 30) % 5.7;
        return x > 1.6 && x < 4.1 && ((z < 18 && z > 4) || (z > 22 && z < 30)) ? shade(z < 18 ? '#6d4a34' : '#4a4f55', 0.85) : shade('#e2ae92', 0.78);
      });
      for (let k = 0; k < 8; k++) column(s, 31.2 + k * 5.35, 55.5, 4, 30, HI, 0.95, 'ionic');
      block(s, 29.5, 45, 34, 41, 12, 5.5, { c: HI, tex: 'plain', o: bands([0, 0.8, '#d3c6ac'], [2, 0.5, '#d3c6ac'], [4.3, 1.2, '#fffaf0']) });
      roof(s, 29.5, 45, 39.5, 41, 12, 10, { c: '#8f9a94', cover: 'metal', ridge: 'j', ov: 0.2 });
      gable(s, 'J', 57, 29.5, 41, 39.5, 10, { c: HI, tex: 'plain', J: free((u, z, l) => {
        const e = (1 - Math.abs(2 * u / 41 - 1)) * 10;
        if (z > e - 1.6 || z < 1.2) return shade('#fff8e8', l);
        return Math.abs(u - 20.5) < 11 && vn(u * 1.5, z / 1.2, 4) > 0.5 ? shade('#e8d9b8', l) : shade('#c98a72', l);
      }) });
      // Apollo's quadriga
      const q = s.q(50, 55, 49);
      px(ctx, q.x - 15, q.y - 1, 28, 2.5, '#e6d8b8');
      for (let k = 0; k < 4; k++) horse(ctx, q.x - 9 + k * 4, q.y - 1 + k * 0.7, 9.5, k % 2 ? '#5f7a66' : '#4f6a58', k === 1 || k === 2);
      poly(ctx, [[q.x - 17, q.y - 8], [q.x - 11, q.y - 7], [q.x - 12, q.y - 1], [q.x - 16, q.y - 1]], '#4a6353');
      statue(ctx, q.x - 14, q.y - 4, 15, '#5a7562', true);
      ell(ctx, q.x - 14, q.y - 1.5, 2.2, 2.2, '#3c5145');
      const fn = s.q(56, 68);
      ell(ctx, fn.x, fn.y + 1, 18, 9, '#8f877a');
      ell(ctx, fn.x, fn.y, 18, 9, '#c2b9a8');
      ell(ctx, fn.x, fn.y, 15.6, 7.6, '#5f9db8');
      ell(ctx, fn.x + 2, fn.y + 1, 11, 5, '#77b2ca');
      turn(s, 56, 68, 0, [[0, 1.6], [5, 1], [6, 2.8], [7, 3], [7.1, 0.6], [12, 0.6]], '#a79d8c');
      for (const [i, j] of [[8, 62], [36, 62], [8, 74], [36, 74], [76, 62], [104, 62], [76, 74], [104, 74]] as const) tree(s, i, j, 0, 4.5, '#79a24e');
      for (const i of [26, 74]) lamp(s, i, 60, 0, 17);
      crowd(s, 24, 59, 62, 16, 22, 3);
    });
    const fn = s.q(56, 68);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const h = 5 + ((k + s.f) % 3) * 1.5;
      line(ctx, fn.x + Math.cos(a) * 12, fn.y + Math.sin(a) * 6, fn.x + Math.cos(a) * 8, fn.y + Math.sin(a) * 4 - h, '#e6f4fb', 0.5);
    }
    for (let k = -2; k <= 2; k++) line(ctx, fn.x, fn.y - 12, fn.x + k * 3, fn.y - 14 + Math.abs(k) * 3 + (s.f % 2), '#f4fbff', 0.5);
  }, 3, 4);
}
