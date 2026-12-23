/** Part B, geysers, Greece, Cyprus and the Adriatic: temples, Roman sites, harbour towns, the cave. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { SEA, SHOAL, len,
  bands, battlement, block, boat, boulder, bush, bx, cast, clamp, cobble, column, columns, course, crag, crowd, cypress, dome, drum, ell,
  faceI, faceJ, fbm, finial, floor, free, gable, grass, h2, hillside, house, lamp, layer, line, minaret, moor, over, palm, parasol, paving, person, pilasters, pine, poly, portal, px,
  relief, ribbon, rock, roof, row, rubble, sand, scene, sea, shade, smooth, statue, steam, steps, tower, tree, turn, village, vn, wins, type Sc,
} from './b-kit';

// ================================================================ geysers

/** geysersB: Valley of Geysers (Kamchatka: steaming ochre slopes, mineral pools, a river, an orange
 *  helicopter and a bear) and Strokkur (the blue bubble, then a white column over the crowd). */
export function geysers(p: Params): LandmarkSprite {
  return String(p.style ?? 'kamchatka') === 'strokkur' ? strokkur() : kamchatka();
}
/** Boiling water column with falling spray. */
function jet(s: Sc, i: number, j: number, z: number, h: number, w: number, seed: number) {
  const { ctx } = s;
  const q = s.q(i, j, z);
  if (h < 2) return;
  steam(s, i, j, z + h * 0.45, h * 0.75, w * 1.9, 0.3);
  for (let k = 0; k < h; k += 0.5) {
    const t = k / h;
    const half = w * (0.35 + 0.75 * Math.sin(Math.min(1, t * 1.15) * 2.2)) * (0.8 + vn(k / 5, s.f * 3, seed) * 0.5);
    for (let x = -half; x < half; x += 0.5) {
      const n = vn(x * 1.1 + 9, k / 7 - s.f * 2, seed + 2) + (x / half) * 0.16;
      if (n < 0.24 + t * 0.2) continue;
      px(ctx, q.x + x, q.y - k, 0.5, 0.5, n > 0.62 ? '#ffffff' : n > 0.44 ? '#e6f0f5' : n > 0.34 ? '#c3dae5' : '#a4c5d4');
    }
  }
  for (let k = 0; k < h * 1.6; k++) {
    const hv = h2(k, seed, s.f);
    const t = ((hv % 100) / 100) ** 0.6;
    const x = (((hv >>> 7) % 200) / 100 - 1) * w * (1 + t * 1.4);
    px(ctx, q.x + x, q.y - t * h * 1.08 + (Math.abs(x) / w) * h * 0.12, 0.5, 1, hv & 1 ? '#ffffff' : '#d5e7ef');
  }
}

function kamchatka(): LandmarkSprite {
  const river = (i: number) => 60 + Math.sin(i * 0.08) * 6;
  const hz = (i: number, j: number) => {
    const back = 62 * smooth(34, 0, j + fbm(i / 12, 3, 5) * 12 - 3) * (0.7 + crag(i / 16, j / 16, 4) * 0.5);
    const left = 40 * smooth(26, 0, i + fbm(j / 12, 7, 5) * 10 - 3) * smooth(70, 40, j);
    const d = Math.abs(j - river(i));
    const pad = len(i - 104, j - 73) < 9 ? 0 : 1;
    return d < 3.6 ? 0.3 : (2 + Math.max(back, left) + (fbm(i / 9, j / 9, 2) * 6 - 1) * pad) * smooth(3, 9, d) + 0.6;
  };
  const pools: [number, number, number, string][] = [[34, 34, 5, '#3fb0a8'], [72, 38, 5.5, '#4fb8c4'], [94, 44, 4.5, '#3f9fb0'], [56, 46, 3, '#6fb8a0']];
  const warm = (i: number, j: number) => {
    let d = 9;
    for (const [a, b, r] of pools) d = Math.min(d, len(i - a, (j - b) * 1.2) / r);
    return Math.min(d, len(i - 50, j - 36) / 5, len(i - 86, j - 26) / 5) + (vn(i / 2, j / 2, 6) - 0.5) * 0.6;
  };
  return scene('geysersB', (s) => {
    const { f } = s;
    const phase = [0.6, 1, 0.45, 0][f];
    s.still((s, ctx) => {
      const land = hillside({ grass: '#6f9048', rock: '#a08a66', steep: 1.25, seed: 4 });
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.8,
        col: (i, j, z, g) => {
          if (g.slope === 9) return land(i, j, z, { ...g, slope: 3 });
          if (Math.abs(j - river(i)) < 4.4) return Math.abs(j - river(i)) < 3.6 ? '#4f8494' : '#8a8272';
          const w = warm(i, j);
          if (w < 2.4) return ['#efe6d2', '#e0c89a', '#d29a56', '#c07a44', '#b08a58', '#a8965c'][clamp(Math.floor(w * 2.3 + vn(i, j, 3) * 1.4 - 0.7), 0, 5)];
          return land(i, j, z, g);
        },
      });
      for (const [i, j, r, c] of pools) {
        const q = s.q(i, j, hz(i, j) + 0.5);
        ell(ctx, q.x, q.y, r * 2.9, r * 1.35, '#e9dfc6');
        ell(ctx, q.x, q.y, r * 2.5, r * 1.15, shade(c, 1.35));
        ell(ctx, q.x, q.y + 0.3, r * 2, r * 0.9, c);
        ell(ctx, q.x + 1, q.y + 0.6, r * 1.1, r * 0.5, shade(c, 0.76));
        px(ctx, q.x + r, q.y - r * 0.4, r * 0.7, 0.5, '#e6f8f6');
      }
      const L = layer();
      for (let k = 0; k < 90; k++) {
        const h = h2(k, 13);
        const i = h % 126;
        const j = (h >>> 8) % 84;
        if (warm(i, j) < 2.8 || Math.abs(j - river(i)) < 6 || len(i - 104, j - 73) < 13) continue;
        L.add(i + j, () => (k % 3 ? bush(s, i, j, hz(i, j), 2 + (h % 3), k % 2 ? '#5f8a3c' : '#87994a') : tree(s, i, j, hz(i, j), 4 + (h % 2), '#6a9444')));
      }
      L.run();
      // boardwalk to the pools
      for (let i = 58; i < 118; i += 0.5) { const j = 52 - Math.sin((i - 58) * 0.05) * 3; const z = hz(i, j) + 1.5; const q = s.q(i, j, z); px(ctx, q.x - 3, q.y, 6, 1.5, i % 1 ? '#a98a64' : '#8d7050'); if (i % 3 === 0) px(ctx, q.x + 3, q.y - 4, 0.5, 5, '#6d5238'); }
      crowd(s, 74, 48, 34, 1.5, 9, 3, (i, j) => hz(i, j) + 1.5, ['#d9573a', '#3a6ea8', '#e0b03c', '#3f8a6a']);
      // helicopter on its pad
      const Zp = hz(104, 73);
      const hp = s.q(104, 73, Zp);
      ell(ctx, hp.x, hp.y, 18, 8.6, '#a7a295');
      ell(ctx, hp.x, hp.y, 16.6, 7.8, '#bdb8aa');
      const O = '#e2702c';
      ell(ctx, hp.x - 1, hp.y + 1, 16, 4, 'rgba(24,24,34,0.28)');
      poly(ctx, [[hp.x + 5, hp.y - 11], [hp.x + 25, hp.y - 12], [hp.x + 25, hp.y - 10], [hp.x + 5, hp.y - 5]], shade(O, 0.86));
      poly(ctx, [[hp.x + 23, hp.y - 19], [hp.x + 26, hp.y - 19], [hp.x + 26, hp.y - 10], [hp.x + 21, hp.y - 10]], O);
      ell(ctx, hp.x - 2, hp.y - 7, 12, 5.2, shade(O, 0.72));
      ell(ctx, hp.x - 2, hp.y - 8, 11.6, 4.4, O);
      px(ctx, hp.x - 12, hp.y - 6.5, 21, 1.5, '#f3ede0');
      for (const x of [-4, 0, 4]) ell(ctx, hp.x + x, hp.y - 9, 1.2, 1.2, '#2f4152');
      poly(ctx, [[hp.x - 13.5, hp.y - 8], [hp.x - 9, hp.y - 12], [hp.x - 6.5, hp.y - 12], [hp.x - 7, hp.y - 8]], '#8cc0dc');
      ell(ctx, hp.x, hp.y - 13, 5, 1.8, shade(O, 0.9));
      px(ctx, hp.x - 0.5, hp.y - 17, 1.5, 4, '#4a4d50');
      for (const [a, b] of [[-1, -0.32], [1, 0.32], [-1, 0.3], [1, -0.3]]) line(ctx, hp.x, hp.y - 17, hp.x + a * 24, hp.y - 17 + b * 24, '#4a4d50', 0.5);
      line(ctx, hp.x + 25, hp.y - 23, hp.x + 25, hp.y - 14, '#4a4d50', 0.5);
      for (const x of [-8, 3]) ell(ctx, hp.x + x, hp.y - 1.4, 1.3, 1.5, '#26282a');
      crowd(s, 108, 78, 10, 4, 5, 9, Zp, ['#d9573a', '#3a6ea8', '#e0b03c']);
      // a brown bear fishing by the river
      const br = s.q(34, river(34) + 7, hz(34, river(34) + 7));
      const F = '#6f4b2c';
      ell(ctx, br.x, br.y, 9, 2.4, 'rgba(20,24,16,0.28)');
      for (const [x, k] of [[-5, 0.62], [4, 0.62], [-3.5, 0.85], [5.5, 0.85]] as const) px(ctx, br.x + x, br.y - 4, 2.2, 4.5, shade(F, k));
      ell(ctx, br.x, br.y - 6.4, 7.6, 3.9, shade(F, 0.78));
      ell(ctx, br.x + 0.5, br.y - 7.3, 6.8, 3, F);
      ell(ctx, br.x - 3, br.y - 9, 3, 1.8, shade(F, 1.14));
      ell(ctx, br.x + 8.6, br.y - 6.4, 3, 2.6, F);
      px(ctx, br.x + 10.5, br.y - 6, 2.5, 1.8, shade(F, 1.25));
      px(ctx, br.x + 12.5, br.y - 6, 0.5, 1, '#1d140c');
      px(ctx, br.x + 9.5, br.y - 7.2, 0.5, 0.5, '#1d140c');
      px(ctx, br.x + 7, br.y - 9.4, 1.5, 1.5, shade(F, 0.8));
    });
    for (const [i, j, h] of [[72, 38, 22], [22, 20, 34], [104, 20, 30], [56, 46, 16], [40, 14, 26], [94, 44, 18]] as const) steam(s, i, j, hz(i, j), h, 3.6, 0.24);
    jet(s, 86, 26, hz(86, 26), 40 * ((phase + 0.5) % 1.2), 3, 2);
    jet(s, 50, 36, hz(50, 36), 78 * phase, 4.4, 1);
  }, 4, 3);
}

function strokkur(): LandmarkSprite {
  const CI = 62, CJ = 44;
  const hz = (i: number, j: number) => {
    const back = 34 * smooth(26, 0, j + fbm(i / 14, 3, 5) * 10 - 3) * (0.7 + crag(i / 14, j / 12, 4) * 0.5) * smooth(-10, 20, i);
    const d = len(i - CI, j - CJ);
    return 1 + back + fbm(i / 8, j / 8, 3) * 1.6 * smooth(8, 20, d) + Math.max(0, 2 - Math.abs(d - 6) * 0.7);
  };
  return scene('geysersB', (s) => {
    const { ctx, f } = s;
    s.still((s, ctx) => {
      const land = hillside({ grass: '#8a9a56', rock: '#8a7a68', steep: 0.9, seed: 6 });
      const wet = (i: number, j: number) => len((i - CI) / 19, (j - CJ) / 15) + (fbm(i / 5, j / 5, 8) - 0.5) * 0.7;
      const run = (i: number, j: number) => (i > CI ? Math.abs(j - CJ - (i - CI) * 0.34 - Math.sin(i * 0.2) * 2) - (i - CI) * 0.05 : 9);
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3,
        col: (i, j, z, g) => {
          if (g.slope === 9) return '#7a6a58';
          const w = Math.min(wet(i, j), 0.5 + run(i, j) * 0.13);
          const n = fbm(i / 3, j / 3, 5);
          if (w < 0.42) return n > 0.55 ? '#d3cbbd' : '#b9b0a0';
          if (w < 1.05) return n > 0.62 ? '#c9925c' : n > 0.45 ? '#a89880' : '#93846f';
          return j > 66 && j < 73 ? (vn(i, j, 3) > 0.6 ? '#a39a8c' : '#958c7e') : land(i, j, z, g);
        },
      });
      for (const [i, j, r] of [[34, 26, 4], [98, 32, 3.4], [92, 66, 0]] as const) {
        if (!r) continue;
        const q = s.q(i, j, hz(i, j) + 0.5);
        ell(ctx, q.x, q.y, r * 3, r * 1.4, '#cfc6b4');
        ell(ctx, q.x, q.y + 0.3, r * 2.4, r * 1.1, '#69c0d6');
        ell(ctx, q.x, q.y + 0.6, r * 1.5, r * 0.7, '#2f86a8');
      }
      for (let k = 0; k < 26; k++) { const h = h2(k, 5); const i = h % 126; const j = 14 + ((h >>> 8) % 68); if (len(i - CI, j - CJ) > 26) boulder(s, i, j, hz(i, j) - 0.5, 1.5 + (h % 3) * 0.4, 3, '#7d7064', k); }
      // the pool
      const q = s.q(CI, CJ, 3);
      ell(ctx, q.x, q.y, 15, 7, '#ded6c8');
      ell(ctx, q.x, q.y + 0.4, 12.6, 5.8, '#7cc8de');
      ell(ctx, q.x, q.y + 0.8, 9, 4, '#3f98ba');
      ell(ctx, q.x, q.y + 1, 4.4, 2, '#1f6a90');
      crowd(s, 40, 16, 52, 8, 16, 6, hz, ['#d9473a', '#2f4a68', '#e6b43a', '#2f7aa8', '#3f8a72', '#d9792f']);
    });
    const g = s.q(CI, CJ, 3);
    if (f === 0) {
      // the turquoise bubble just before it bursts
      turn(s, CI, CJ, 3, [[0, 3.6], [3, 3.5], [6, 2.9], [8, 2], [9.4, 0]], '#3fa9d0', { tex: (az, z) => (z > 6.5 ? '#a4e2f4' : Math.sin(az * 40 + z) > 0.6 ? '#6fc8e4' : null) });
      ell(ctx, g.x + 3, g.y - 6.5, 1.8, 1, '#e8fbff');
      for (let k = 0; k < 26; k++) { const h = h2(k, 4); px(ctx, g.x - 10 + (h % 21), g.y - 1 + ((h >>> 6) % 6) - 2, 1, 0.5, '#f2fbfd'); }
      steam(s, CI, CJ, 6, 24, 4, 0.2);
    } else {
      jet(s, CI, CJ, 3, [0, 74, 134, 66][f], 6.4, 3);
      for (let k = 0; k < 30; k++) { const h = h2(k, f, 4); ell(ctx, g.x - 13 + (h % 27), g.y - 1.5 + ((h >>> 6) % 7) - 2, 1.6, 0.8, '#ffffff'); }
      steam(s, CI + 4, CJ - 2, 4, 40, 7, 0.14);
    }
    s.still((s, ctx) => {
      // rope round the pool and the watching crowd in front
      let last: { x: number; y: number } | null = null;
      for (let k = 0; k <= 26; k++) { const a = -0.9 + (k / 26) * 3.6; const i = CI + Math.cos(a) * 20; const j = CJ + Math.sin(a) * 17; const q = s.q(i, j, hz(i, j)); px(ctx, q.x, q.y - 4, 0.5, 4, '#6d5c48'); if (last) line(ctx, last.x, last.y, q.x, q.y - 3.5, '#d9c08a', 0.5); last = { x: q.x, y: q.y - 3.5 }; }
      const C = ['#d9473a', '#2f4a68', '#e6b43a', '#2f7aa8', '#3f8a72', '#d9792f', '#8a4a7a'];
      crowd(s, 86, 26, 9, 34, 18, 7, hz, C);
      crowd(s, 34, 64, 62, 10, 44, 9, hz, C);
    });
  }, 4, 3);
}

// ================================================================ Greece and Cyprus

/** Panathenaic Stadium (Athens): the all-marble horseshoe of tiers round the track, open toward the
 *  viewer, stairways between the wedges, the flame cauldron, runners and the pine hill behind. */
export function panathenaic(): LandmarkSprite {
  const CI = 40, CJ = 42, IN = 17, OUT = 38;
  const dist = (i: number, j: number) => (i >= CI ? Math.abs(j - CJ) : len(i - CI, j - CJ));
  const RH = 2.1, TR = 1.05;
  const wedge = (i: number, j: number) => (i >= CI ? (i - CI) / 10.5 : (Math.atan2(j - CJ, CI - i) / Math.PI) * 6 + 50.5);
  const hz = (i: number, j: number) => {
    const d = dist(i, j);
    if (d < IN) return 0.5;
    if (d < OUT) { const r = Math.floor((d - IN) / TR); return 3 + r * RH + (r > 9 ? 1.5 : 0); }
    if (d < OUT + 1) return 3 + 20 * RH + 5;
    return i < 30 || j < 4 ? 46 * smooth(OUT + 16, OUT + 2, d) + fbm(i / 6, j / 6, 3) * 5 : 1;
  };
  return scene('panathenaicB', (s) => {
    const { ctx, f } = s;
    s.still((s, ctx) => {
      const green = grass('#6d8c46', 4);
      const M = ['#efeae0', '#f6f2ea', '#e8e2d6', '#fbf9f3'];
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.4,
        col: (i, j, z, g) => {
          const d = dist(i, j);
          if (d < IN) {
            const e = IN - d;
            if (e < 1.2) return '#d9d2c4';
            if (e < 9.4) return Math.abs((e - 1.2) % 1.36) < 0.18 ? '#f2ede2' : h2(Math.floor(i * 3), Math.floor(j * 3)) % 7 ? '#c0603c' : '#b85836';
            return Math.floor(i / 6) % 2 ? '#6fa04a' : '#7aac54';
          }
          if (d < OUT + 1) {
            if (g.slope === 9) return z % 4 < 0.5 ? '#c4bba8' : '#ddd5c5';
            const w = wedge(i, j);
            const e = (d - IN) / TR;
            if (d < OUT && Math.abs(w - Math.floor(w)) < 0.09) return (e * 2) % 1 < 0.35 ? '#b0a694' : '#d3cabb';
            const u = e - Math.floor(e);
            if (d < OUT && u > 0.72) return '#b9b0a0';
            if (Math.floor(e) === 10 && d < OUT) return '#d0c8b9';
            return M[h2(Math.floor(w * 7), Math.floor(e), 3) % 4];
          }
          return g.slope === 9 ? '#8a7f68' : i < 30 || j < 4 ? green(i, j)! : '#cfc5b2';
        },
      });
      const L = layer();
      for (let k = 0; k < 260; k++) {
        const h = h2(k, 3);
        const i = h % 40;
        const j = (h >>> 8) % 84;
        if (dist(i, j) < OUT + 2.5 || dist(i, j) > OUT + 6) continue;
        L.add(i + j, () => (k % 4 ? pine(s, i, j, hz(i, j) - 0.5, 15 + (h % 5), '#3f6b38') : cypress(s, i, j, hz(i, j) - 0.5, 18)));
      }
      L.run();
      // spectators on the marble
      for (let k = 0; k < 150; k++) {
        const h = h2(k, 8);
        const w = (h % 1000) / 1000;
        const r = Math.floor(((h >>> 10) % 20));
        const d = IN + (r + 0.35) * TR;
        const a = Math.PI / 2 + w * Math.PI;
        const straight = k % 2;
        const [i, j] = straight ? [CI + w * 84, CJ - d] : [CI + Math.cos(a) * d, CJ + Math.sin(a) * d];
        if (j > CJ + 8) continue;
        const q = s.q(i, j, hz(i, j));
        person(ctx, q.x, q.y, h >>> 3);
      }
    });
    s.still((s) => {
      // the near wall of seats is seen from behind: a plain marble retaining wall
      block(s, CI - 1, CJ + OUT + 0.6, 0, 89, 1.2, 51, { c: '#ddd5c4', tex: 'ashlar', seed: 3, top: '#f8f5ee', o: over(bands([0, 3, '#c9c0ac'], [45, 1.2, '#f8f5ee'], [49, 2, '#f8f5ee']), pilasters(8.9, 0.8, 3, 45, '#ebe4d5', 0), wins({ w: 1.5, z: 9, h: 22, sp: 8.9, at: 4.9, arch: true, glass: '#a99f8a', trim: '#f3eee2' })) });
    });
    for (const j of [CJ - 6, CJ + 6]) { block(s, 119, j - 1, 0.5, 2, 2, 9, { c: '#efe9dd', tex: 'ashlar' }); const q = s.q(120, j, 9.5); ell(ctx, q.x, q.y - 2.4, 1.8, 2.4, '#efe9dd'); ell(ctx, q.x + 0.4, q.y - 2.8, 1.2, 1.6, '#ffffff'); }
    // the cauldron
    const c = s.q(116, 42, 0.5);
    ell(ctx, c.x, c.y, 7, 3, 'rgba(30,24,20,0.3)');
    for (const x of [-4.5, 4.5, 0]) line(ctx, c.x + x, c.y + (x ? 0 : 1.5), c.x + x * 0.2, c.y - 17, x ? '#8a6a34' : '#b08a46', 1);
    turn(s, 116, 42, 16.5, [[0, 0.6], [3, 2.1], [4, 2.3]], '#c49a4e', { top: '#5a3a1c' });
    const fl = [11, 14, 10][f];
    const fy = c.y - 21;
    for (const [w, h, col] of [[5, 1, '#e8742a'], [3.6, 0.78, '#f6a62c'], [2, 0.5, '#fbe07a']] as const) poly(ctx, [[c.x - w, fy], [c.x + w, fy], [c.x + w * 0.5 + (f - 1), fy - fl * h * 0.55], [c.x + (f - 1) * 1.5, fy - fl * h], [c.x - w * 0.6 + (f - 1) * 0.6, fy - fl * h * 0.6]], col);
    for (let k = 0; k < 7; k++) {
      const lane = CJ - IN + 1.9 + k * 1.36;
      const q = s.q(50 + ((k * 13) % 54), lane, 0.5);
      person(ctx, q.x + (f % 2), q.y, k * 7, ['#c0392b', '#2f7ab0', '#efc13a', '#3a9a5a', '#ecf0f1', '#8a5aa0', '#e0823a'][k]);
    }
  }, 3, 5);
}

/** Peripteral temple: stepped base, columns (keep() drops some), architrave where they stand. */
function temple(s: Sc, i0: number, j0: number, z: number, ni: number, nj: number, sp: number, h: number, c: string, keep: (i: number, j: number) => boolean, o: { roof?: string; order?: 'doric' | 'ionic' } = {}) {
  const a = (ni - 1) * sp;
  const b = (nj - 1) * sp;
  for (let k = 0; k < 3; k++) block(s, i0 - 3 + k * 0.7, j0 - 3 + k * 0.7, z + k * 1.5, a + 6 - k * 1.4, b + 6 - k * 1.4, 1.5, { c: shade(c, 0.96), tex: 'ashlar', top: shade(c, 1.02) });
  const Z = z + 4.5;
  floor(s, i0 - 1.6, j0 - 1.6, a + 3.2, b + 3.2, paving(shade(c, 0.94), 2.6, 2.6, 5), Z);
  cast(s, i0, j0, a, b, 5, Z);
  const L = layer();
  const r = sp * 0.23;
  const beam = (i: number, j: number, along: 'i' | 'j') => {
    const len = sp + 0.02;
    const [aa, bb] = along === 'i' ? [len, 1.8] : [1.8, len];
    block(s, along === 'i' ? i : i - 0.9, along === 'i' ? j - 0.9 : j, Z + h, aa, bb, 5.5, { c, tex: 'plain', o: over(bands([2.4, 0.5, shade(c, 0.8)], [4.6, 0.9, shade(c, 1.1)]), free((u, y, l) => (y > 3 && y < 4.6 && u % 1.3 < 0.6 ? shade(c, l * 0.84) : null))) });
  };
  for (let x = 0; x < ni; x++)
    for (let y = 0; y < nj; y++) {
      if (x > 0 && x < ni - 1 && y > 0 && y < nj - 1) continue;
      if (!keep(x, y)) continue;
      const i = i0 + x * sp;
      const j = j0 + y * sp;
      L.add(i + j, () => column(s, i, j, Z, h, c, r, o.order ?? 'doric'));
      if (x < ni - 1 && (y === 0 || y === nj - 1) && keep(x + 1, y)) L.add(i + j + sp + 0.1, () => beam(i, j, 'i'));
      if (y < nj - 1 && (x === 0 || x === ni - 1) && keep(x, y + 1)) L.add(i + j + sp + 0.1, () => beam(i, j, 'j'));
    }
  if (o.roof) L.add(1e5, () => {
    roof(s, i0 - 1, j0 - 1, Z + h + 5.5, a + 2, b + 2, 7, { c: o.roof!, ov: 0.6, ridge: a > b ? 'i' : 'j' });
    if (a > b) gable(s, 'I', i0 + a + 1, j0 - 1, b + 2, Z + h + 5.5, 6.8, { c, tex: 'plain' });
    else gable(s, 'J', j0 + b + 1, i0 - 1, a + 2, Z + h + 5.5, 6.8, { c, tex: 'plain' });
  });
  L.run();
}

/** capeTempleB: Sounion (Poseidon's ruined Doric temple on the cape in evening light) and Lindos
 *  (the acropolis rock ringed by Knights' walls, Athena's temple above the white village). */
export function capeTemple(p: Params): LandmarkSprite {
  return String(p.style ?? 'sounion') === 'lindos' ? lindos() : sounion();
}

function sounion(): LandmarkSprite {
  const H = 50;
  const dd = (i: number, j: number) => len((i - 50) / 50, (j - 38) / 37) + (fbm(i / 9, j / 9, 6) - 0.5) * 0.28;
  const hz = (i: number, j: number) => {
    const d = dd(i, j);
    if (d >= 1) return -1;
    const k = clamp((1 - d) / 0.4);
    return 2 + (H - 2) * Math.min(1, k ** 0.62 * (0.82 + crag(i / 6, j / 6, 3) * 0.3));
  };
  return scene('capeTempleB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => (dd(i, j) - 1) * 42, shoal: SHOAL, wide: 4 });
    // the low sun lays a path of light on the water
    for (let k = 0; k < 150; k++) {
      const h = h2(k, 31);
      if ((h >>> 5) % 4 === s.f) continue;
      const i = 96 + ((h % 1000) / 1000) * 30;
      const j = i * 0.55 - 40 + ((h >>> 12) % 13);
      if (j < 0 || j > 83 || dd(i, j) < 1.04) continue;
      const q = s.q(i, j);
      px(s.ctx, q.x, q.y, 2 + (h % 4), 0.5, k % 3 ? '#f7c487' : '#ffe3b4');
    }
    s.still((s, ctx) => {
      const land = hillside({ grass: '#a49a5c', rock: '#b39a74', steep: 0.75, seed: 5, bed: 6 });
      const earth = sand('#cdb588', 6);
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.4, col: (i, j, z, g) => (z < 4 ? '#7c6c56' : g.slope < 0.35 && len((i - 50) / 26, (j - 38) / 18) < 1.05 ? earth(i, j)! : land(i, j, z, g)) });
      for (let k = 0; k < 40; k++) { const h = h2(k, 21); const i = 10 + (h % 82); const j = 8 + ((h >>> 8) % 62); if (dd(i, j) < 0.86 && len((i - 50) / 24, (j - 38) / 15) > 1) bush(s, i, j, hz(i, j) - 0.5, 1.6 + (h % 2), k % 2 ? '#7d8a4a' : '#5f7a42'); }
      crowd(s, 28, 24, 40, 5, 6, 3, H);
      temple(s, 34, 31, H, 9, 5, 4.2, 25, '#f1e6cc', (x, y) => (y === 4 ? x < 7 : y === 0 ? x > 1 && x !== 5 && x !== 6 : x === 0 ? y < 2 : y !== 2));
      rubble(s, [[26, 54, 1.1], [30, 56, 1.2], [58, 57, 1.1], [64, 55, 1.3], [74, 36, 1.1], [76, 44, 1.2], [24, 32, 1]], '#e6d9bc', H);
      crowd(s, 28, 52, 46, 7, 13, 4, H);
      });
    boat(s, 112, 66, 'sail', '#f6f2e6');
    boat(s, 24, 80, 'motor', '#e9ecec');
  }, 4, 3);
}

function lindos(): LandmarkSprite {
  const H = 58;
  const dd = (i: number, j: number) => { const x = Math.abs((i - 44) / 38), y = Math.abs((j - 38) / 35), d = Math.max(x, y) * 0.45 + len(x, y) * 0.6; return d > 1.4 || d < 0.4 ? d : d + (fbm(i / 8, j / 8, 6) - 0.5) * 0.18; };
  const town = (i: number, j: number) => 3 + smooth(100, 84, i) * 5 + fbm(i / 10, j / 10, 3) * 2;
  const bay = (i: number, j: number) => { const d = len((i - 122) / 26, (j - 8) / 27) - 1; return Math.abs(d) > 0.6 ? d : d + (fbm(i / 6, j / 6, 2) - 0.5) * 0.1; };
  const shore = (i: number, j: number) => Math.min(bay(i, j) * 24, j - 1 + (i > 70 ? 9 : 4) - 5);
  const hz = (i: number, j: number) => {
    const d = dd(i, j);
    if (d < 0.49) return H;
    if (d < 1) return Math.min(H, 6 + (H - 6) * Math.min(1, ((1 - d) / 0.3) ** 0.55 * (0.8 + crag(i / 6, j / 6, 4) * 0.34)));
    if (i <= 66 && j <= 66) return -1;
    const e = shore(i, j);
    return e < 0 ? -1 : Math.min(town(i, j), 0.6 + e * 0.8);
  };
  return scene('capeTempleB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => {
      const e = shore(i, j);
      if (e >= 0 && (i > 66 || j > 66)) return e > 2 ? -1 : 0;
      const d = dd(i, j);
      return d < 0.9 ? -1 : d < 1 ? 0 : Math.min(12, Math.min(-e, (d - 1) * 40) + 0.3);
    }, shoal: SHOAL, wide: 6 });
    s.still((s) => {
      const plot = sand('#d3c4a0', 4);
      const land = hillside({ grass: '#8f9a58', rock: '#b8a27c', steep: 0.6, seed: 5, bed: 7 });
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.8, col: (i, j, z, g) => (z < 2.6 ? '#e6d3a4' : g.slope < 0.8 && dd(i, j) > 1 ? plot(i, j)! : land(i, j, z, g)) });
      const W = '#cbb48c';
      const wall = { c: W, tex: 'ashlar' as const, o: wins({ w: 0.3, z: 7, h: 4, sp: 7, trim: null, glass: '#4a3e30' }) };
      floor(s, 20, 15, 48, 47, sand('#d9c69c', 3), H);
      block(s, 18, 13, H - 6, 52, 3, 16, wall);
      battlement(s, 18, 13, H + 10, 52, 3, W);
      block(s, 18, 13, H - 6, 3, 50, 16, wall);
      battlement(s, 18, 13, H + 10, 3, 50, W);
      // Athena's temple at the cliff, the great stoa below its stairway
      temple(s, 27, 21, H + 6, 6, 3, 3.6, 20, '#f0e4c8', () => true, {});
      block(s, 44, 20, H, 5, 38, 6, { c: '#d8c6a0', tex: 'ashlar' });
      steps(s, 49, 34, H, 5, 10, 6, 'i', '#e2d3b0');
      const st: [number, number][] = [];
      for (let j = 20; j < 58; j += 2.9) st.push([58, j]);
      block(s, 56, 18, H, 5, 40, 1.5, { c: '#d8c6a0', tex: 'ashlar' });
      columns(s, st, H + 1.5, 16, '#f0e4c8', 0.7, 'doric');
      block(s, 57, 19, H + 17.5, 2, 38, 3.4, { c: '#eadcbc', tex: 'plain', o: bands([2.4, 1, '#f8efd8']) });
      crowd(s, 24, 34, 18, 22, 9, 4, H);
      block(s, 18, 60, H - 8, 52, 3, 16, wall);
      battlement(s, 18, 60, H + 8, 52, 3, W);
      block(s, 68, 13, H - 8, 3, 50, 16, wall);
      battlement(s, 68, 13, H + 8, 3, 50, W);
      tower(s, 69.5, 61.5, H - 12, 5, 25, W, { slits: [14], batter: 0.8 });
      tower(s, 69.5, 15, H - 10, 4, 22, W, { slits: [12] });
      // the white village
      const L = layer();
      village(L, s, (i, j) => (dd(i, j) < 1.06 || shore(i, j) < 4 ? -1 : hz(i, j)), 4, 20, 126, 82, { pal: ['#f8f5ec', '#f3efe2', '#fbfaf4', '#efe4cc'], roof: null, h: [7, 4], a: [4, 2], step: 6.6, seed: 61, gaps: 3, trim: null });
      for (let k = 0; k < 14; k++) { const h = h2(k, 6); const i = 74 + (h % 50); const j = 26 + ((h >>> 8) % 54); if (shore(i, j) > 3 && dd(i, j) > 1.05) L.add(i + j, () => (k % 3 ? tree(s, i, j, hz(i, j), 4, '#5f8a42') : cypress(s, i, j, hz(i, j), 15))); }
      L.add(112 + 62, () => {
        const z = hz(112, 62);
        house(s, 108, 58, z, 8, 5, 10, 4, { c: '#fbfaf4', tex: 'plain', o: wins({ w: 0.5, z: 4, h: 4, sp: 3, arch: true, trim: null }) }, { c: '#fbfaf4', cover: 'plain' });
        block(s, 112, 63, z, 4, 4, 20, { c: '#fbfaf4', tex: 'plain', o: wins({ w: 0.8, z: 12, h: 5, sp: 4, arch: true, trim: null }) });
        dome(s, 114, 65, z + 20, 1.8, 5, '#a9502f');
      });
      L.run();
      for (const [i, j] of [[88, 66], [92, 70], [96, 74]] as const) { const q = s.q(i, j, hz(i, j)); px(s.ctx, q.x - 3, q.y - 3, 1, 3, '#5a4c40'); px(s.ctx, q.x + 2, q.y - 3, 1, 3, '#6d5c4e'); ell(s.ctx, q.x, q.y - 4.5, 4, 2, '#85766a'); px(s.ctx, q.x + 3, q.y - 8, 2, 4, '#85766a'); px(s.ctx, q.x + 3, q.y - 10, 0.5, 2, '#6d5c4e'); px(s.ctx, q.x - 1.5, q.y - 6.5, 3, 1.5, '#b8433a'); }
      for (let k = 0; k < 7; k++) { const a = 1.7 + k * 0.17; const i = 122 + Math.cos(a) * 29; const j = 8 + Math.sin(a) * 30; if (hz(i, j) > 0) parasol(s, i, j, hz(i, j), k % 2 ? '#f5f1e6' : '#3f8fb8', false); }
    });
    boat(s, 114, 14, 'sail', '#f6f6f2');
    boat(s, 104, 8, 'motor', '#e9ecec');
    boat(s, 122, 24, 'row', '#c2553a');
  }, 4, 3);
}

/** Lala Mustafa Pasha Mosque (Famagusta): the Gothic cathedral of St Nicholas, its twin towers cut
 *  off flat, three deep portals under gables and the great traceried window, a slender minaret on
 *  one tower, the ancient fig tree in front and the Venetian walls behind. */
export function gothicMosque(): LandmarkSprite {
  return scene('gothicMosqueB', (s) => {
    const { ctx } = s;
    const C = '#dcc598';
    const HI = '#eddcb6';
    block(s, 0, 0, 0, 112, 5, 18, { c: '#c4ab80', tex: 'ashlar', o: wins({ w: 0.35, z: 8, h: 4, sp: 9, trim: null }) });
    battlement(s, 0, 0, 18, 112, 5, '#c4ab80');
    floor(s, 0, 5, 112, 73, paving('#cfbf9e', 3, 3, 6));
    cast(s, 8, 16, 84, 44, 13);
    // aisles, clerestory and buttresses
    block(s, 10, 16, 0, 70, 44, 28, { c: C, tex: 'ashlar', o: wins({ w: 1.5, z: 8, h: 14, sp: 9, at: 4.5, arch: 'point', glass: '#5a6a70', trim: HI }), foot: [3, '#b89f74'] });
    block(s, 10, 25, 28, 70, 26, 22, { c: C, tex: 'ashlar', J: over(wins({ w: 1.7, z: 3, h: 15, sp: 9, at: 4.5, arch: 'point', glass: '#5a6a70', trim: HI, bars: true }), bands([19, 2.6, HI])), top: '#d8c6a0' });
    for (let k = 0; k <= 8; k++) {
      const i = 10 + k * 8.7;
      if (i > 78) continue;
      block(s, i - 0.8, 60, 0, 2, 3.4, 30, { c: C, tex: 'ashlar', o: bands([12, 0.8, HI], [22, 0.8, HI]) });
      turn(s, i + 0.2, 61.6, 30, [[0, 1.2], [3, 1.2], [9, 0]], HI, { sides: 4 });
      const a = s.q(i, 60.5, 28);
      const b = s.q(i, 51.5, 43);
      for (let t = 0; t <= 1; t += 0.03) px(ctx, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 2.5, 1.5, 2.5, shade(C, 0.84));
    }
    // west front
    const T = 66;
    const twr = over(
      wins({ w: 2.3, z: 34, h: 26, sp: 16, at: 8, arch: 'point', glass: '#51483c', trim: HI, bars: true }),
      bands([31, 1.2, HI], [T - 2.5, 2.5, HI]), pilasters(16, 1.3, 0, T - 3, HI, 0),
    );
    const mid = free((u, z, l) => {
      // the rose window over six lancets
      const x = u - 6;
      const d = len(x, (z - 47) / 2.45);
      if (d < 3.6) { const a = Math.atan2(z - 47, x); return d > 3.2 || d < 0.5 || Math.abs(Math.sin(a * 4)) < 0.24 || Math.abs(d - 2) < 0.22 ? shade(HI, l) : shade('#4f6272', l); }
      if (Math.abs(x) < 3.9 && z > 28 && z < 40 + (1 - Math.abs((x % 1.3) - 0.65)) * 2) return Math.abs(((x + 13) % 1.3) - 0.65) > 0.5 ? shade(HI, l) : shade('#4f6272', l);
      return null;
    });
    block(s, 80, 32, 0, 11, 12, 58, { c: C, tex: 'ashlar', I: over(mid, bands([26.5, 1, HI])) });
    gable(s, 'I', 91, 32, 12, 58, 12, { c: C, tex: 'ashlar' });
    for (const j of [16, 44]) {
      block(s, 78, j, 0, 16, 16, T, { c: C, tex: 'ashlar', o: twr, foot: [3, '#b89f74'] });
      battlement(s, 78, j, T, 16, 16, HI, { h: 3, step: 1.6 });
    }
    // the three portals, stepped inward under crocketed gables
    for (const [j, w, h, ip] of [[17, 14, 27, 94], [32, 12, 32, 91], [45, 14, 27, 94]] as const) {
      const c = j + w / 2;
      faceI(s, ip + 0.1, j, j + w, 0, h + 13, (u, z) => {
        const d = Math.abs(u - c) / (w / 2 - 1.4);
        const top = (k: number) => (h - 6) * k + 9 * k * (1 - Math.min(1, d / k) ** 1.6);
        for (const [k, col] of [[0.52, '#4a3524'], [0.64, shade(C, 0.62)], [0.76, shade(HI, 0.86)], [0.88, shade(C, 0.7)], [1, shade(HI, 0.98)]] as const) if (d < k && z < top(k)) return k === 0.52 ? (Math.abs(u - c) < 0.15 ? shade(HI, 0.9) : (u * 2) % 1 < 0.2 ? '#38271a' : col) : col;
        const g = h + 12 - d * 17;
        return z < g && z > g - 1.6 && z > 12 ? shade(HI, 1.04) : z < g && z > 14 ? shade(C, 0.9) : null;
      });
    }
    minaret(s, 85, 53, T, 48, '#efe4cc', { r: 1.7, foot: 6, gal: [0.66], cap: '#8c98a0', capH: 15 });
    // the great fig tree, 700 years old, on its own bench ring
    turn(s, 102, 64, 0, [[0, 6], [2.5, 6]], '#c4ab80', { top: '#a08a64' });
    tree(s, 102, 64, 2, 17, '#5d8a3c');
    // ablution fountain: an octagon of arched niches under a lead cap
    turn(s, 104, 26, 0, [[0, 4.6], [1.6, 4.6], [1.7, 3.6], [15, 3.6]], HI, { sides: 8, tex: (az, z) => { const u = Math.abs(((az * 8) % 1) - 0.5) / 0.36; return z > 3 && u < 1 && z < 8 + 4 * Math.sqrt(1 - u * u) ? (z < 5 ? '#6f9aa8' : '#8a7650') : null; } });
    turn(s, 104, 26, 15, [[0, 4.4], [1, 4.4], [3, 3.6], [7, 2.2], [9, 0.3], [13, 0.2]], '#8c98a0', { sides: 8 });
    for (const [i, j] of [[8, 70], [30, 72], [52, 71]] as const) palm(s, i, j, 0, 24);
    crowd(s, 96, 34, 14, 22, 12, 8);
    crowd(s, 10, 65, 80, 11, 14, 9);
  });
}

// ================================================================ Balkans

/** Sebilj (Sarajevo): the wooden Ottoman fountain kiosk with its copper dome in Baščaršija, flocks
 *  of pigeons, coppersmiths' shops with wide eaves and the Baščaršija Mosque with its minaret. */
export function sebilj(): LandmarkSprite {
  return scene('sebiljB', (s) => {
    const { ctx } = s;
    floor(s, 0, 0, 108, 78, cobble('#bdb29f', 6));
    const RF = '#a5533a';
    // the mosque first (it stands behind the shops)
    const M = '#ece3d0';
    block(s, 70, 3, 0, 24, 24, 26, { c: M, tex: 'ashlar', o: over(wins({ w: 0.9, z: 5, h: 8, sp: 6, arch: 'point' }, { w: 0.8, z: 17, h: 5, sp: 6, arch: true }), bands([24.4, 1.6, '#fbf5e6'])) });
    drum(s, 82, 15, 26, 10, 6, M, 16);
    dome(s, 82, 15, 32, 10.4, 17, '#7a8c8a', { ribs: 20 });
    finial(s, 82, 15, 48, 7);
    minaret(s, 97, 24, 0, 78, M, { r: 1.7, gal: [0.72], cap: '#6d7f80', capH: 18 });
    // shops: whitewashed upper floor, wooden shutters, broad tiled eaves
    const shop = (i: number, j: number, a: number, dir: 'i' | 'j', k: number) => {
      const fr = over(
        free((u, z, l) => {
          if (z < 12) {
            const v = u % 6;
            if (v < 0.5) return shade('#5d4030', l);
            if (z > 9.6) return shade(u % 0.8 < 0.2 ? '#4a3224' : '#7a5538', l);
            if (z < 3) return shade(u % 0.8 < 0.2 ? '#5d4030' : '#8a623f', l);
            const g = h2(Math.floor(u * 1.4), Math.floor(z / 2.4), k) % 6;
            return shade(g < 2 ? ['#c98442', '#e2ab62'][g] : '#2f241c', g < 2 ? l * 1.05 : 1);
          }
          return null;
        }),
        wins({ w: 0.8, z: 15, h: 4.6, sp: 4, trim: '#6d4c33', bars: true }),
      );
      const [A, B0] = dir === 'i' ? [a, 13] : [13, a];
      house(s, i, j, 0, A, B0, 22, 7, { c: k % 2 ? '#efe7d4' : '#e3d3b4', [dir === 'i' ? 'J' : 'I']: fr }, { c: RF, hip: true, ov: 1.4 });
    };
    for (let k = 0; k < 4; k++) shop(3 + k * 16.4, 2, 15.6, 'i', k);
    for (let k = 0; k < 3; k++) shop(2, 19 + k * 19, 18, 'j', k + 1);
    // copper pots hung out in front
    for (let k = 0; k < 22; k++) { const q = k < 14 ? s.q(5 + k * 4.4, 16.4, 4) : s.q(16.6, 22 + (k - 14) * 6, 4); ell(ctx, q.x, q.y, 1.5, 1.6, ['#b86a34', '#d08a4a', '#c9a24a'][k % 3]); px(ctx, q.x + 0.5, q.y - 1, 0.5, 1, '#f6d8a0'); }
    // the Sebilj
    const I = 54, J = 46;
    const WD = '#7a5236';
    { const q = s.q(I - 5, J + 2); ell(ctx, q.x, q.y, 30, 13, 'rgba(26,22,30,0.22)'); }
    for (let k = 0; k < 3; k++) turn(s, I, J, k * 2, [[0, 12.4 - k * 1.3], [2, 12.4 - k * 1.3]], '#c2b8a4', { sides: 8, top: '#d3cab8', tex: course('#c2b8a4', 12, 2, 2, 3) });
    turn(s, I, J, 6, [[0, 8], [13, 8]], '#d9cdb4', { sides: 8, tex: (az, z) => {
      const u = Math.abs(((az * 8) % 1) - 0.5);
      if (u > 0.44) return '#b7a98c';
      if (z > 11.6 || z < 1.2) return '#b7a98c';
      if (u < 0.07 && z > 6 && z < 8) return '#c9a03a';
      return u < 0.3 && z > 2.4 && z < 9.6 ? '#c4b799' : null;
    } });
    // lattice windows under pointed arches
    turn(s, I, J, 19, [[0, 8.4], [1.5, 8.6], [1.6, 7.8], [22, 7.8]], WD, { sides: 8, tex: (az, z) => {
      const u = Math.abs(((az * 8) % 1) - 0.5);
      const v = ((az * 8) % 1) * 9;
      if (u > 0.43 || z < 2 || z > 20) return '#5d3d28';
      const top = 17 - (u / 0.4) ** 1.7 * 5;
      if (z < top && u < 0.4) return z < 7 ? (v % 0.9 < 0.3 || z % 2 < 0.5 ? '#a37a50' : '#4a3020') : (Math.floor(v * 1.6 + z * 0.8) % 2 && Math.floor(v * 1.6 - z * 0.8 + 90) % 2 ? '#2b1d14' : '#94683f');
      return z < top + 1.4 ? '#b88a5a' : null;
    } });
    turn(s, I, J, 40, [[0, 8], [2.4, 13], [3.6, 13.4]], '#54382a', { sides: 8, tex: (az) => (Math.floor(az * 64) % 2 ? '#6d4a34' : null) });
    turn(s, I, J, 43.4, [[0, 13.6], [4, 9.4], [6, 7.6]], '#6f9a86', { sides: 8, tex: (az) => ((az * 40) % 1 < 0.2 ? '#5d8674' : null) });
    dome(s, I, J, 49.4, 7.8, 17, '#78a48f', { ribs: 16, bulb: 0.12 });
    turn(s, I, J, 65, [[0, 1.2], [2, 0.6], [3, 1.1], [5, 0.3], [11, 0.1]], '#d9b13c');
    // pigeons on the ground and a few in the air
    for (let k = 0; k < 130; k++) {
      const hv = h2(k, 88);
      const i = 20 + (hv % 82);
      const j = 22 + ((hv >>> 8) % 54);
      if (len(i - I, j - J) < 13) continue;
      const q = s.q(i, j);
      const c = ['#7d8894', '#97a2ad', '#66727e', '#b9b3aa'][k % 4];
      px(ctx, q.x - 1, q.y, 2.5, 0.5, 'rgba(24,24,34,0.25)');
      px(ctx, q.x - 1, q.y - 1.5, 2.5, 1.5, c);
      px(ctx, q.x - 1.5, q.y - 1, 0.5, 0.5, shade(c, 0.7));
      px(ctx, q.x + 1, q.y - 2.5, 1, 1.5, '#4f6a68');
      px(ctx, q.x, q.y - 1.5, 1, 0.5, shade(c, 1.25));
    }
    for (let k = 0; k < 12; k++) { const hv = h2(k, 44); const q = s.q(66 + (hv % 26), 40 + ((hv >>> 7) % 20), 18 + ((hv >>> 12) % 26)); px(ctx, q.x, q.y, 1.5, 1, '#8d98a4'); line(ctx, q.x, q.y, q.x - 2.5, q.y - (k % 2 ? 2 : -1), '#a9b3bd', 0.5); line(ctx, q.x + 1, q.y, q.x + 3.5, q.y - (k % 2 ? 2 : -1), '#c3cbd3', 0.5); }
    tree(s, 92, 38, 0, 9, '#5f8f42');
    tree(s, 24, 66, 0, 9, '#5f8f42');
    crowd(s, 18, 22, 86, 54, 30, 12);
    parasol(s, 84, 62, 0, '#a8433a');
    parasol(s, 92, 58, 0, '#efe7d4');
    parasol(s, 92, 68, 0, '#a8433a');
  });
}

// ================================================================ Roman and Greek sites

/** romanSiteB: Diocletian's Palace (Split: the arcaded Peristyle, Protyron, campanile, the Riva
 *  with palms), Jerash (oval forum and colonnaded cardo, Hadrian's Arch), Leptis Magna (theatre,
 *  Arch of Septimius Severus, the sea) and Olympia (the fallen temple of Zeus, the stadium tunnel). */
export function romanSite(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'split');
  return style === 'jerash' ? jerash() : style === 'leptis' ? leptis() : style === 'olympia' ? olympia() : split();
}

/** Arcade along i: round arches springing straight from the columns. */
function arcade(s: Sc, i0: number, j: number, z: number, n: number, sp: number, h: number, c: string) {
  for (let k = 0; k <= n; k++) column(s, i0 + k * sp, j, z, h, c, 0.75, 'corinthian');
  const rise = (sp / 2 - 1.2) * 2.3;
  const wall = (u: number, y: number) => {
    const d = Math.abs(((u - i0) % sp) - sp / 2) / (sp / 2 - 1.2);
    const top = z + h + (d < 1 ? rise * Math.sqrt(1 - d * d) : 0);
    if (y < top) return null;
    return shade(y < top + 1.4 && d < 1.25 ? shade(c, 1.2) : y > z + h + rise + 3.4 ? shade(c, 1.14) : y > z + h + rise + 2.6 ? shade(c, 0.72) : c, h2(Math.floor(u / 1.6), Math.floor(y / 3)) % 3 ? 0.76 : 0.72);
  };
  floor(s, i0, j - 0.8, n * sp, 1.6, () => shade(c, 1.04), z + h + rise + 5);
  faceJ(s, j + 0.8, i0, i0 + n * sp, z + h, z + h + rise + 5, wall);
}
/** Triumphal arch with the passage along i; `four` opens the sides as well. */
function triumph(s: Sc, i: number, j: number, a: number, b: number, h: number, c: string, o: { four?: boolean; three?: boolean; z?: number } = {}) {
  const z = o.z ?? 0;
  const hw = b * (o.three ? 0.15 : 0.24);
  const top = h * 0.66;
  const deco = over(
    bands([0, 2, shade(c, 1.06)], [h * 0.76, 1, shade(c, 1.12)], [h - 2, 2, shade(c, 1.14)]),
    o.three ? wins({ w: b * 0.075, z: 0, h: h * 0.42, sp: b * 0.62, at: b * 0.19, arch: true, glass: '#54452f', trim: shade(c, 1.12) }) : pilasters(b / 2, 0.01, 0, 1, c),
  );
  block(s, i - a / 2, j - b / 2, z, a, b, h, { c, tex: 'ashlar', o: deco, top: shade(c, 1.04) });
  const t = (x: number, w: number) => (Math.abs(x) < w ? top - w * 2.4 + w * 2.4 * Math.sqrt(1 - (x / w) ** 2) : 0);
  faceI(s, i + a / 2, j - hw - 0.5, j + hw + 0.5, z, z + top + 2, (u, y) => (y - z < t(u - j, hw + 0.5) + 1.4 ? shade(c, 1.12) : null));
  portal(s, i + a / 2, j - hw, j + hw, z, top, (u) => t(u - j, hw), () => '#b7a27a', c);
  if (o.four) {
    const w = a * 0.24;
    faceJ(s, j + b / 2, i - w - 0.5, i + w + 0.5, z, z + top + 2, (u, y) => { const x = Math.abs(u - i); return x < w && y - z < t(x, w) ? shade('#54452f', 0.8 + (y - z) / top * 0.2) : y - z < t(x, w + 0.5) + 1.4 ? shade(c, 0.86) : null; });
    for (const u of [i - a * 0.38, i + a * 0.38]) column(s, u, j + b / 2 + 0.8, z + 2, h * 0.72, shade(c, 1.05), 0.6, 'corinthian');
  }
  for (const u of [-b * 0.4, b * 0.4]) column(s, i + a / 2 + 0.8, j + u, z + 2, h * 0.72, shade(c, 1.05), 0.65, 'corinthian');
}

function split(): LandmarkSprite {
  return scene('romanSiteB', (s) => {
    const C = '#e4d8bd';
    sea(s, 114, 0, 14, 84, SEA, { foam: false });
    s.still((s) => {
      floor(s, 0, 0, 99, 84, paving('#d6cbb4', 3.4, 2.6, 5));
      floor(s, 99, 0, 15, 84, paving('#ebe5d9', 3, 3, 8, 0));
      faceI(s, 114, 0, 84, -4, 0.4, (u, z) => (u % 3 < 0.3 || z > -0.3 ? '#b3a890' : '#cfc4ab'));
      const shut = { pal: ['#dfd0b0', '#e9dcc2', '#d4c19c', '#e6cfa8'], roof: '#b5603f', tex: 'ashlar' as const, floors: 8 };
      row(s, 'i', 2, 96, 1, 15, { ...shut, h: [28, 8], seed: 14, w: 11 });
      // the cathedral: Diocletian's octagon with its campanile
      turn(s, 20, 32, 0, [[0, 12.5], [24, 12.5], [24.1, 9], [36, 9]], '#d8c8a6', { sides: 8, tex: course('#d8c8a6', 12, 3), top: '#c4b48e' });
      turn(s, 20, 32, 36, [[0, 9.8], [16, 0]], '#b5603f', { sides: 8, tex: (az, z) => { const u = (az * 8) % 1; return u < 0.05 || u > 0.95 ? '#cf8462' : z % 2 < 0.5 ? '#94482e' : (az * 90) % 1 < 0.25 ? '#a25236' : null; } });
      const camp = (z0: number, w: number, hh: number, n: number) => {
        block(s, 10 - w / 2, 50 - w / 2, z0, w, w, hh, { c: C, tex: 'ashlar', o: over(wins({ w: 0.85, z: 4, h: hh - 9, sp: w / n, arch: true, glass: '#5d5444', trim: '#f6eeda' }), bands([0.6, 1.2, '#f6eeda'], [hh - 2, 2, '#f6eeda'])) });
        bx(s, 10 - w / 2 - 0.5, 50 - w / 2 - 0.5, z0 + hh, w + 1, w + 1, 1.2, '#f0e6d0');
      };
      block(s, 2, 42, 0, 16, 16, 14, { c: C, tex: 'ashlar', o: wins({ w: 2.4, z: 0, h: 10, sp: 16, arch: true, glass: '#4a4032', trim: '#f6eeda' }) });
      camp(14, 14, 22, 2);
      camp(37.2, 12.6, 21, 2);
      camp(59.4, 11.4, 20, 2);
      camp(80.6, 10, 18, 2);
      turn(s, 10, 50, 99.8, [[0, 5], [9, 5]], C, { sides: 8, tex: (az, z) => (Math.abs(((az * 8) % 1) - 0.5) < 0.24 && z > 1.5 && z < 7 ? '#5d5444' : null), top: C });
      turn(s, 10, 50, 108.8, [[0, 5.6], [19, 0]], '#c9b48c', { sides: 8 });
      finial(s, 10, 50, 127, 7);
      // the Peristyle, sunk three steps below, with the Protyron at its far end
      floor(s, 38, 28, 54, 26, paving('#e2d8c2', 4, 3, 9), 0);
      for (let k = 0; k < 3; k++) { floor(s, 38 + k, 27 + k, 54 - 2 * k, 0.6, () => '#b3a68a'); floor(s, 38 + k, 27 + k, 0.6, 27 - 2 * k, () => '#c4b799'); }
      arcade(s, 40, 25, 0, 6, 8, 22, '#ece0c6');
      block(s, 32, 27, 0, 6, 28, 3, { c: '#d3c5a4', tex: 'ashlar' });
      block(s, 32, 28, 3, 3, 26, 26, { c: C, tex: 'ashlar', I: wins({ w: 1.7, z: 0, h: 18, sp: 8.6, arch: true, glass: '#4a4032', trim: '#f6eeda' }) });
      for (const j of [30, 36.5, 45.5, 52]) column(s, 37, j, 3, 26, '#c98f7c', 0.95, 'corinthian');
      faceI(s, 38, 28.5, 53.5, 29, 45, (u, z) => {
        const d = Math.abs(u - 41) / 4;
        const e = 44 - Math.abs(u - 41) * 1.15;
        const a = 29 + (d < 1 ? 7 * Math.sqrt(1 - d * d) : 0);
        if (z < a || z > e) return null;
        return z > e - 1.4 || z < a + 1.6 ? '#f8f0dc' : z < 34 && z > 33 ? shade(C, 0.8) : shade(C, 0.95);
      });
      crowd(s, 42, 29, 46, 22, 22, 5);
      for (let k = 0; k < 4; k++) { const q = s.q(44 + k * 10, 31); ell(s.ctx, q.x, q.y - 0.5, 2, 1, '#a8433a'); }
      arcade(s, 40, 57, 0, 6, 8, 22, '#ece0c6');
      row(s, 'i', 22, 96, 64, 14, { ...shut, h: [15, 5], seed: 19, w: 12 });
      // the Riva
      for (let j = 5; j < 84; j += 10) palm(s, 103, j, 0, 26);
      for (let j = 10; j < 80; j += 10) parasol(s, 100.5, j, 0, '#f7f3e8');
      crowd(s, 105, 4, 8, 76, 22, 6);
      for (let j = 8; j < 84; j += 16) lamp(s, 113, j, 0, 14);
    });
    moor(s, 120, 12, 4, 17, 'j', 'i', ['sail', 'motor', 'sail', 'fishing'], ['#f5f6f2', '#e9ecec', '#f0ede2', '#3f7aa8']);
  }, 4, 3);
}

function jerash(): LandmarkSprite {
  return scene('romanSiteB', (s) => {
    const C = '#dcc292';
    const hz = (i: number, j: number) => 1 + 13 * smooth(28, 14, j) * smooth(44, 58, i) + fbm(i / 9, j / 9, 3) * 1.4;
    const CI = 32, CJ = 44, A = 27, B = 24;
    const oval = (i: number, j: number) => len((i - CI) / A, (j - CJ) / B);
    const pave = paving('#cdb384', 2.6, 2.2, 6);
    const road = paving('#c4a87a', 2.2, 1.6, 9);
    const dry = sand('#d2ba86', 4);
    const g = grass('#a3a05c', 7);
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz: (i, j) => (oval(i, j) < 1.06 ? 1 : hz(i, j)), sun: 5,
      col: (i, j, z, l) => {
        if (l.slope === 9) return '#b39a6c';
        const o = oval(i, j);
        if (o < 1.06) { const r = o * 13; return r % 1 < 0.12 ? '#a88f62' : pave(i, j)!; }
        if (i > 54 && Math.abs(j - 50) < 6) return Math.abs(Math.abs(j - 50) - 1.4) < 0.2 ? '#a08657' : road(i, j)!;
        return fbm(i / 8, j / 8, 12) > 0.56 ? g(i, j)! : dry(i, j)!;
      },
    });
    const L = layer();
    // the oval plaza: Ionic columns under a continuous architrave
    const n = 44;
    const at = (k: number) => { const a = (k / n) * Math.PI * 2; return [CI + Math.cos(a) * A * 0.97, CJ + Math.sin(a) * B * 0.97] as const; };
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      if (Math.cos(a - 0.22) > 0.955 || k === 25 || k === 26) continue;
      const [i, j] = at(k);
      L.add(i + j, () => column(s, i, j, 1, 19, C, 0.8, 'ionic'));
      const nx = at(k + 1);
      const b = ((k + 1) / n) * Math.PI * 2;
      if (Math.cos(b - 0.22) > 0.955 || k === 24) continue;
      L.add((i + j + nx[0] + nx[1]) / 2 + 1, () => {
        const f = 0.7 + 0.24 * clamp((Math.cos(a) - Math.sin(a) + 1) / 2);
        ribbon(s, (t) => [i + (nx[0] - i) * t, j + (nx[1] - j) * t], () => 20, () => 24, (_, z) => shade(C, z > 23 ? f * 1.2 : z < 20.6 ? f * 0.8 : f));
      });
    }
    // the cardo, two long colonnades with gaps
    for (let k = 0; k < 13; k++)
      for (const j of [43, 57]) {
        const i = 58 + k * 4.7;
        if (h2(k, j) % 5 === 0) { L.add(i + j, () => rubble(s, [[i, j + 2, 1]], C, 1)); continue; }
        const h = 17 + (h2(k, j, 4) % 4) * 1.8;
        L.add(i + j, () => column(s, i, j, 1, h, C, 0.75, 'corinthian'));
        if (h2(k, j) % 5 > 2 && h2(k + 1, j) % 5 && h2(k + 1, j, 4) % 4 === h2(k, j, 4) % 4) L.add(i + j + 5, () => block(s, i, j - 0.9, 1 + h, 4.7, 1.8, 3, { c: C, tex: 'plain', o: bands([2, 1, shade(C, 1.12)]) }));
      }
    // the temple of Artemis on its terrace
    L.add(60, () => {
      block(s, 66, 6, 10, 42, 19, 8, { c: '#cdb384', tex: 'ashlar' });
      block(s, 72, 9, 18, 20, 11, 15, { c: '#d2b988', tex: 'ashlar', J: wins({ w: 1.2, z: 0, h: 9, sp: 20 }) });
      const pts: [number, number, number?][] = [];
      for (let k = 0; k < 6; k++) { pts.push([99, 8 + k * 2.9, 30]); if (k !== 2) pts.push([104, 8 + k * 2.9, 30]); }
      columns(s, pts, 18, 30, '#e2c898', 1, 'corinthian');
      steps(s, 108, 9, 10, 8, 13, 8, 'i', '#d2b988');
    });
    L.add(118 + 50, () => triumph(s, 119, 50, 7, 26, 30, '#d9ba84', { three: true, z: 1 }));
    for (let k = 0; k < 16; k++) { const h = h2(k, 15); const i = h % 126; const j = (h >>> 8) % 82; if (oval(i, j) > 1.15 && Math.abs(j - 50) > 9 && j > 27) L.add(i + j, () => (k % 3 ? bush(s, i, j, hz(i, j), 2.4, '#7d8a48') : tree(s, i, j, hz(i, j), 5, '#6f8a44'))); }
    for (let k = 0; k < 14; k++) { const h = h2(k, 33); const i = 60 + (h % 60); const j = 62 + ((h >>> 8) % 18); L.add(i + j, () => rubble(s, [[i, j, 0.8 + (h % 3) * 0.2]], C, hz(i, j))); }
    L.run();
    crowd(s, 14, 34, 34, 20, 14, 7, 1);
    crowd(s, 60, 46, 50, 8, 11, 8, 1);
  });
}

function leptis(): LandmarkSprite {
  const CI = 50, CJ = 42;
  const hz = (i: number, j: number) => {
    const d = len(i - CI, j - CJ);
    if (i < CI && d < 34) { if (d < 9) return 2; if (d < 32) { const r = Math.floor((d - 9) / 1.15); return 3 + r * 1.75 + (r > 9 ? 2 : 0); } return 44; }
    if (i < CI && d < 40) return 1.5 + 34 * smooth(40, 34, d);
    return i < 11 + Math.sin(j * 0.2) * 1.5 ? -1 : Math.min(1.5, (i - 10) * 0.4) + fbm(i / 8, j / 8, 4);
  };
  return scene('romanSiteB', (s) => {
    sea(s, 0, 0, 16, 84, SEA, { edge: (i, j) => 11 + Math.sin(j * 0.2) * 1.5 - i, shoal: SHOAL });
    boat(s, 4, 66, 'sail', '#f5f3ea', 'j');
    s.still((s) => {
      const C = '#d9bd90';
      const dune = sand('#dfc28c', 6, 1);
      const g = grass('#8f9a58', 3);
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.6,
        col: (i, j, z, l) => {
          const d = len(i - CI, j - CJ);
          if (i < CI + 0.3 && d < 34) {
            if (l.slope === 9 || d > 32) return z % 3 < 0.5 ? '#a88c60' : '#c9ab7a';
            if (d < 9) return h2(Math.floor(i), Math.floor(j)) % 3 ? '#e6d2ac' : '#dcc69c';
            const e = (d - 9) / 1.15;
            const a = (Math.atan2(j - CJ, CI - i) / Math.PI + 0.5) * 6;
            if (Math.abs(a - Math.round(a)) < 0.045) return '#a98d62';
            return e % 1 > 0.7 ? '#ab8f64' : h2(Math.floor(e), Math.floor(a * 8)) % 4 ? '#dcc196' : '#cfb286';
          }
          return l.slope === 9 ? '#b8986a' : fbm(i / 9, j / 9, 14) > 0.6 ? g(i, j)! : dune(i, j)!;
        },
      });
      // the stage front, two storeys of columns
      block(s, CI + 1, 13, 1, 7, 58, 5, { c: C, tex: 'ashlar', I: wins({ w: 1, z: 0, h: 4, sp: 6, arch: true, glass: '#6d5638' }) });
      block(s, CI + 1, 13, 6, 2, 58, 22, { c: '#cfae7e', tex: 'ashlar', I: wins({ w: 1.6, z: 0, h: 12, sp: 14.5, arch: true, glass: '#5d4a32', trim: '#ead6ae' }) });
      const pts: [number, number, number?][] = [];
      for (let k = 0; k < 20; k++) pts.push([CI + 5.4, 14.5 + k * 2.9, h2(k, 2) % 5 === 0 ? 9 : 17]);
      columns(s, pts, 6, 17, '#ead6b0', 0.65, 'corinthian');
      for (let k = 0; k < 19; k++) if (h2(k, 2) % 5 && h2(k + 1, 2) % 5) {
        block(s, CI + 4.6, 14.5 + k * 2.9, 23, 1.6, 2.9, 2.4, { c: '#e2cba0', tex: 'plain', o: bands([1.4, 1, '#f3e4c2']) });
        if (h2(k, 6) % 3) column(s, CI + 5.4, 14.5 + k * 2.9, 25.4, 13, '#ead6b0', 0.5, 'corinthian');
      }
      // the market and the colonnaded street up to the four-way arch
      for (let k = 0; k < 3; k++) turn(s, 78, 20, 1 + k, [[0, 9.5 - k], [1, 9.5 - k]], C, { sides: 8, top: '#e2cba0' });
      for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * 6.283; column(s, 78 + Math.cos(a) * 6.6, 20 + Math.sin(a) * 6.6, 4, 13, '#ead6b0', 0.6, 'ionic'); }
      turn(s, 78, 20, 17, [[0, 7.4], [2, 7.4]], '#e2cba0', { sides: 8, top: '#e6d2ac' });
      floor(s, 64, 52, 64, 9, paving('#d3b98c', 2.4, 1.8, 3), 2);
      const L = layer();
      for (let k = 0; k < 11; k++) for (const j of [50, 63]) { const i = 66 + k * 5.6; if (Math.abs(i - 96) < 11 || h2(k, j) % 4 === 0) continue; const h = h2(k, j, 3) % 3 ? 19 : 9; L.add(i + j, () => column(s, i, j, 1.5, h, '#e6d0a6', 0.75, 'corinthian')); }
      L.add(96 + 56.5, () => { triumph(s, 96, 56.5, 16, 16, 34, '#e0c494', { four: true, z: 1.5 }); block(s, 90, 50.5, 35.5, 12, 12, 7, { c: '#e0c494', tex: 'ashlar', o: bands([5.6, 1.4, '#f3e4c2']) }); });
      const D: [number, number, number?][] = [];
      for (let k = 0; k < 34; k++) { const h = h2(k, 17); D.push([62 + (h % 64), k % 2 ? 4 + ((h >>> 8) % 40) : 68 + ((h >>> 8) % 14), 0.8 + (h % 3) * 0.2]); }
      for (const d of D) if (len(d[0] - 78, d[1] - 20) > 12) L.add(d[0] + d[1], () => rubble(s, [d], '#dcc398', hz(d[0], d[1])));
      for (const [i, j, h] of [[96, 14, 26], [102, 14, 26], [108, 14, 14], [114, 14, 26], [96, 30, 26], [108, 30, 26], [114, 30, 10], [120, 22, 26]] as const) L.add(i + j, () => column(s, i, j, 1.5, h, '#e6d0a6', 1, 'corinthian'));
      for (const [i, j] of [[62, 6], [122, 40], [60, 78], [124, 76], [88, 40]] as const) L.add(i + j, () => palm(s, i, j, 1.5, 23));
      L.run();
      crowd(s, 66, 52, 58, 8, 14, 4, 2);
      crowd(s, 36, 34, 12, 14, 5, 6, 2);
      });
  }, 4, 3);
}

function olympia(): LandmarkSprite {
  const hz = (i: number, j: number) => {
    const hill = 40 * smooth(20, 2, j + fbm(i / 10, 2, 3) * 8 - 2);
    const stad = i > 88 ? 13 * Math.max(0, smooth(10, 4, j - 22)) * smooth(88, 96, i) + 15 * smooth(63, 72, j) * smooth(80, 73.5, j) * smooth(94, 102, i) : 0;
    return 1 + Math.max(hill, stad) + fbm(i / 9, j / 9, 5) * 1.6 * (i > 98 && j > 32 && j < 64 ? 0 : 1);
  };
  return scene('romanSiteB', (s) => {
    const C = '#cbbd9c';
    const g = grass('#7f9f50', 3);
    const dirt = sand('#cdb48a', 5);
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.4,
      col: (i, j, z, l) => {
        if (l.slope === 9) return '#9a8764';
        if (i > 98 && j > 32 && j < 64) return Math.abs(i - 104) < 0.4 || Math.abs(j - 32.8) < 0.4 || Math.abs(j - 63.2) < 0.4 ? '#efe6d0' : dirt(i, j)!;
        return (j > 62 && j < 67 && i < 90) || (i > 74 && i < 79 && j > 22) ? dirt(i, j)! : g(i, j)!;
      },
    });
    const L = layer();
    for (let k = 0; k < 70; k++) { const h = h2(k, 9); const i = h % 128; const j = (h >>> 8) % 20; L.add(i + j, () => (k % 4 ? pine(s, i, j, hz(i, j) - 0.5, 16 + (h % 7), '#41693a') : tree(s, i, j, hz(i, j) - 0.5, 6, '#7d9148'))); }
    // temple of Zeus: the great stepped platform, stumps, rows of drums fallen like sliced columns
    L.add(56, () => {
      for (let k = 0; k < 3; k++) block(s, 8 + k, 24 + k, 1 + k * 2.6, 60 - 2 * k, 32 - 2 * k, 2.6, { c: '#bfb08c', tex: 'ashlar', top: '#cdbf9d' });
      floor(s, 11, 27, 54, 26, paving('#c6b896', 3.2, 2.8, 5), 8.8);
      block(s, 22, 33, 8.8, 34, 14, 3, { c: '#bfb08c', tex: 'ashlar' });
      floor(s, 24.5, 35.5, 29, 9, paving('#b6a67f', 3, 3, 6), 11.8);
      for (let k = 0; k < 11; k++) for (const j of [29, 51.4]) { if (k === 1 && j > 50) continue; const i = 14 + k * 4.8; const h = [3, 6, 3, 9, 4][h2(k, j) % 5]; turn(s, i, j, 8.8, [[0, 1.7], [h, 1.65]], C, { top: shade(C, 1.05), tex: (az, z) => (Math.floor(az * 18) % 2 ? shade(C, 0.82) : z % 5 < 0.5 ? shade(C, 0.78) : null) }); }
      turn(s, 18.8, 51.4, 8.8, [[0, 1.8], [20, 1.72], [44, 1.4], [44.1, 1.5], [46.5, 2.3]], '#dbcfb0', { tex: (az, z) => (z < 44 && (az * 20) % 1 < 0.4 ? '#bcae8c' : z % 6 < 0.5 ? '#c4b694' : null) });
      block(s, 16.5, 49.1, 55.3, 4.6, 4.6, 2.6, { c: '#dbcfb0', tex: 'plain' });
      const fall: [number, number, number][] = [];
      for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) fall.push([26 + r * 9 + k * 0.5, 58.5 + k * 1.9, 1.75 - k * 0.07]);
      rubble(s, fall, C, 1.5);
    });
    // the palaestra colonnade
    for (let k = 0; k < 9; k++) for (const j of [70, 80]) L.add(8 + k * 5 + j, () => column(s, 8 + k * 5, j, 1.5, h2(k, j) % 4 ? 15 : 8, '#d6cbad', 0.6, 'doric'));
    // the vaulted tunnel to the stadium
    L.add(86 + 46, () => {
      block(s, 80, 41, 1, 16, 12, 17, { c: '#b3a47f', tex: 'ashlar', I: free((u, z, l) => { const d = Math.abs(u - 6) / 3.6; const t = 9 + (d < 1 ? 5 * Math.sqrt(1 - d * d) : 0); return d < 1.3 && z < t + 2 && z > 6 ? shade('#d3c6a3', l) : null; }), top: '#8da05a' });
      portal(s, 96, 43.4, 50.6, 1, 15, (j) => 9 + 5 * Math.sqrt(Math.max(0, 1 - ((j - 47) / 3.6) ** 2)), () => '#cdb48a', '#b3a47f');
    });
    for (let k = 0; k < 9; k++) { const j = 35 + k * 3.2; L.add(110 + (k * 7) % 14 + j, () => { const q = s.q(110 + ((k * 7) % 14), j, 1); person(s.ctx, q.x, q.y, k * 5, ['#c0392b', '#2f7ab0', '#e0b03c', '#ecf0f1'][k % 4]); }); }
    for (const [i, j, r] of [[72, 30, 6], [82, 62, 7], [94, 78, 7], [62, 76, 6], [116, 78, 7], [84, 30, 6], [4, 62, 6]] as const) L.add(i + j, () => tree(s, i, j, hz(i, j), r, '#77934a'));
    L.run();
    crowd(s, 6, 62, 66, 5, 14, 6, 1.5);
    crowd(s, 74, 30, 5, 30, 6, 7, 1.5);
  });
}

// ================================================================ coastal towns

/** peninsulaTownB: Rovinj (houses climbing the peninsula to St Euphemia's campanile), Sveti Stefan
 *  (the walled islet village on its sandy isthmus) and Kyrenia (the castle at the mouth of the
 *  horseshoe harbour, quayside restaurants, the Five Finger Mountains behind). */
export function peninsulaTown(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'rovinj');
  return style === 'stefan' ? svetiStefan() : style === 'kyrenia' ? kyrenia() : rovinj();
}

function rovinj(): LandmarkSprite {
  const dd = (i: number, j: number) => { const d = len((i - 50) / 52, (j - 40) / 36); return d > 1.3 ? d : d + (fbm(i / 9, j / 9, 4) - 0.5) * 0.14; };
  const hz = (i: number, j: number) => { const d = dd(i, j); return d >= 1 ? -1 : 4 + 34 * smooth(0.94, 0.12, d) + (d > 0.94 ? -2 : 0); };
  return scene('peninsulaTownB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => (dd(i, j) - 1) * 44 + 0.3, shoal: SHOAL, wide: 5 });
    s.still((s) => {
      const st = rock('#cdbd9a', 4, 4);
      const pave = cobble('#c6b89a');
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 6, col: (i, j, z, g) => (g.slope > 1.2 || dd(i, j) > 0.93 ? st(i, j, z) : pave(i, j)!) });
      const L = layer();
      village(L, s, hz, 0, 4, 102, 80, {
        pal: ['#ecc07c', '#dd9a86', '#a9c4cc', '#f1e2c2', '#d18e62', '#bccaa0', '#ebcaa6', '#e2b25e', '#c98274'], roof: '#b5603f', h: [13, 9], a: [5, 2], step: 6.4, seed: 3, gaps: 1,
        skip: (i, j) => dd(i, j) > 0.87 || len((i - 46) / 19, (j - 38) / 13) < 1, shut: ['#4a6a54', '#6d4c33', '#3f6a86', '#7a8a7a'], trim: '#f3ead6',
      });
      const Z = 37;
      L.add(46 + 38, () => {
        for (let k = 0; k < 9; k++) if (k !== 4) tree(s, 30 + k * 3.8, 30 - Math.abs(k - 4) * 0.4, Z - 2, 5, '#55833a');
        house(s, 34, 31, Z - 3, 26, 14, 26, 10, { c: '#efe3cb', o: over(wins({ w: 0.9, z: 13, h: 8, sp: 5, arch: true, trim: '#fbf4e2' }), pilasters(5, 0.35, 3, 23, '#fbf4e2', 0), bands([24, 2, '#fbf4e2'])), foot: [4, '#cdbd9a'] }, { c: '#b5603f' });
        // the campanile, a cousin of San Marco's
        const cp = over(wins({ w: 0.45, z: [12, 28], h: 6, sp: 8, trim: null }, { w: 0.85, z: 50, h: 10, sp: 2.6, at: 1.4, arch: true, glass: '#4a4236', trim: '#fbf4e2' }), bands([46, 1.4, '#fbf4e2'], [63, 2, '#fbf4e2']), pilasters(8, 0.8, 0, 46, '#f6ecd6', 0));
        block(s, 58, 39, Z - 4, 8, 8, 65, { c: '#e9dcc0', tex: 'ashlar', o: cp });
        turn(s, 62, 43, Z + 61, [[0, 3.6], [6, 3.6]], '#e9dcc0', { sides: 8, tex: (az, z) => (z > 1 && z < 5 && Math.abs(((az * 8) % 1) - 0.5) < 0.25 ? '#4a4236' : null) });
        turn(s, 62, 43, Z + 67, [[0, 4.2], [24, 0]], '#7d9486', { sides: 4 });
        const q = s.q(62, 43, Z + 90);
        statue(s.ctx, q.x, q.y, 8, '#8c7a52');
        for (const [i, j] of [[36, 47], [44, 48], [52, 48], [68, 40], [30, 42]] as const) tree(s, i, j, Z - 3, 5, '#5f8f42');
      });
      L.run();
      crowd(s, 90, 40, 8, 26, 5, 3, (i, j) => Math.max(3, hz(i, j)));
    });
    for (const [i, j, k, c] of [[112, 14, 'sail', '#f5f6f2'], [120, 34, 'fishing', '#b8433a'], [108, 58, 'motor', '#e9ecec'], [116, 74, 'fishing', '#3f7aa8'], [96, 78, 'sail', '#f0ede2'], [14, 78, 'row', '#8a5a34']] as const) boat(s, i, j, k, c);
  }, 4, 3);
}

function svetiStefan(): LandmarkSprite {
  const dd = (i: number, j: number) => { const d = len((i - 40) / 35, (j - 40) / 31); return d > 1.3 ? d : d + (fbm(i / 7, j / 7, 4) - 0.5) * 0.12; };
  const coast = (i: number, j: number) => i - 100 + Math.sin(j * 0.09) * 5;
  const neck = (i: number, j: number) => 5.4 + (Math.abs(i - 86) / 9) ** 2 - Math.abs(j - 40);
  const land = (i: number, j: number) => Math.max((1 - dd(i, j)) * 34, coast(i, j), i > 66 && i < 104 ? neck(i, j) : -99);
  const hz = (i: number, j: number) => {
    const e = land(i, j);
    if (e < 0) return -1;
    const d = dd(i, j);
    const isl = d < 1 ? 7 + 28 * smooth(0.94, 0.1, d) : 0;
    const c = coast(i, j);
    const hill = c < 7 ? 0 : 32 * smooth(12, 26, c + fbm(i / 5, j / 5, 3) * 5);
    return Math.max(isl, hill, 0.5 + Math.min(1.4, e * 0.2));
  };
  return scene('peninsulaTownB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => -land(i, j) + 0.3, shoal: SHOAL, wide: 6 });
    s.still((s) => {
      const rk = rock('#c4ad84', 3, 5);
      const pave = cobble('#c4b490');
      const beach = sand('#e6b99a', 3);
      const ld = hillside({ grass: '#7d9548', rock: '#c0a67c', steep: 0.9, seed: 4 });
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 4, col: (i, j, z, g) => (dd(i, j) < 1 ? (g.slope > 0.9 ? rk(i, j, z) : pave(i, j)!) : hz(i, j) < 2.6 ? beach(i, j)! : ld(i, j, z, g)) });
      // the girdle wall standing on the rocks
      const wl = (front: boolean) => ribbon(s, (t) => { const a = (front ? -0.75 : 2.4) + t * 3.14; const c = Math.cos(a), d = Math.sin(a); const r = 0.975 - (fbm((40 + c * 34) / 7, (40 + d * 30) / 7, 4) - 0.5) * 0.12; return [40 + c * 35 * r, 40 + d * 31 * r]; }, () => 0.5, () => 16, (u, z, t) => {
        const a = (front ? -0.75 : 2.4) + t * 3.14;
        const l = 0.78 + 0.18 * Math.cos(a + 0.6);
        const r = Math.floor(z / 2);
        return shade(z % 2 < 0.5 ? '#a48f68' : h2(Math.floor(u / 1.3 + (r & 1) * 0.5), r) % 4 ? '#c9b48c' : '#bda67c', l);
      });
      wl(false);
      const L = layer();
      village(L, s, hz, 6, 8, 74, 72, { pal: ['#d9c49c', '#cfb88e', '#e2d0ac', '#c6ae84', '#dcc8a6'], roof: '#c0663f', h: [9, 6], a: [4.6, 2], step: 6, seed: 7, gaps: 1, skip: (i, j) => dd(i, j) > 0.84 || len(i - 42, j - 38) < 8, tex: 'rubble', trim: null });
      for (let k = 0; k < 18; k++) { const h = h2(k, 9); const i = 14 + (h % 52); const j = 16 + ((h >>> 8) % 48); if (dd(i, j) < 0.86) L.add(i + j + 1, () => (k % 2 ? cypress(s, i, j, hz(i, j), 17 + (h % 5)) : tree(s, i, j, hz(i, j), 4.5, '#55833a'))); }
      L.add(41 + 37, () => { const z = hz(41, 37) - 2; house(s, 38, 34, z, 7, 5, 11, 4, { c: '#eadbb9', tex: 'ashlar' }, { c: '#b5603f' }); block(s, 45, 35, z, 3, 3, 19, { c: '#eadbb9', tex: 'ashlar', o: wins({ w: 0.7, z: 12, h: 4.6, sp: 3, arch: true, trim: null }) }); roof(s, 45, 35, z + 19, 3, 3, 5, { c: '#b5603f', hip: true }); });
      L.run();
      wl(true);
      for (let i = 72; i < 104; i += 0.5) { const q = s.q(i, 40, hz(i, 40) + 0.5); px(s.ctx, q.x - 3, q.y - 0.5, 6, 1.5, i % 2 ? '#d9cbb0' : '#cbbc9e'); }
      // beach life on both sides of the neck
      for (let k = 0; k < 14; k++) { const j = 3 + k * 6; if (Math.abs(j - 40) < 8) continue; const i = 104.5 - Math.sin(j * 0.09) * 5; const z = hz(i, j); parasol(s, i, j, z, k % 2 ? '#d9693a' : '#f5efe0', false); const q = s.q(i + 1.6, j + 1.6, z); px(s.ctx, q.x - 3, q.y - 2, 5, 1, '#f7f3ea'); px(s.ctx, q.x - 3, q.y - 1, 0.5, 1, '#a89a84'); }
      crowd(s, 101, 6, 6, 72, 18, 5, (i, j) => Math.max(1, hz(i, j)));
      crowd(s, 78, 38.6, 24, 2.6, 7, 6, 2);
      for (let k = 0; k < 34; k++) { const h = h2(k, 29); const i = 117 + (h % 10); const j = (h >>> 8) % 84; (k % 3 ? tree : cypress)(s, i, j, hz(i, j), k % 3 ? 5 + (h % 3) : 18, k % 3 ? '#5f8a3e' : undefined); }
    });
    boat(s, 82, 72, 'sail', '#f5f6f2');
    boat(s, 88, 14, 'motor', '#e9ecec');
    boat(s, 92, 58, 'row', '#c2553a');
  }, 4, 3);
}

function kyrenia(): LandmarkSprite {
  const quay = (i: number, j: number) => { // positive on land
    const basin = len((i - 62) / 38, (j - 43) / 24);
    return Math.max(28 - i, j - 66, (basin - 1) * 22 * (i < 62 ? 1 : 0), i < 90 && j < 13 ? 13 - j : -99);
  };
  const hz = (i: number, j: number) => {
    if (quay(i, j) < 0) return -1;
    if (i >= 20) return 4;
    const m = (58 + 18 * Math.sin(j * 0.075 + 0.6)) * smooth(88, 64, j) * smooth(21, 4, i + fbm(j / 9, i / 9, 4) * 5 - 2) * (0.72 + crag(j / 11, i / 11, 8) * 0.5);
    return 4 + m;
  };
  return scene('peninsulaTownB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => -quay(i, j) + 0.2, foam: false, shoal: SHOAL, wide: 5 });
    s.still((s) => {
      const mt = hillside({ grass: '#6d8450', rock: '#a39c8c', steep: 1.5, seed: 8, bed: 7 });
      const pv = paving('#d6c7a4', 3, 2.6, 4);
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.6, col: (i, j, z, g) => (g.slope === 9 ? (z % 3 < 0.5 ? '#9a8a68' : '#bfae88') : i < 20 ? mt(i, j, z, g) : pv(i, j)!) });
      const pal = ['#efe2c4', '#e2c698', '#f2ece0', '#d9b48a', '#cfd6d2', '#e6d3ae'];
      const lift: Sc = { ...s, gy: s.gy - 4, q: (i, j, z = 0) => s.q(i, j, z + 4) };
      row(lift, 'i', 26, 84, 1, 9, { pal, h: [15, 7], roof: '#b5603f', seed: 42, floors: 7 });
      row(lift, 'j', 10, 82, 12, 12, { pal, h: [15, 8], roof: '#b5603f', seed: 41, floors: 7 });
      for (let k = 0; k < 10; k++) parasol(s, 26, 12 + k * 6.8, 4, k % 2 ? '#f5efe0' : '#b8433a');
      crowd(s, 24.5, 10, 4, 70, 22, 3, 4);
      for (let k = 0; k < 6; k++) palm(s, 30 + k * 11, 72, 4, 22);
      for (let k = 0; k < 6; k++) lamp(s, 35 + k * 11, 68, 4, 14);
      crowd(s, 30, 68, 88, 13, 26, 8, 4);
      // the castle
      const W = '#d0b88a';
      const slit = { c: W, tex: 'ashlar' as const, o: wins({ w: 0.35, z: [10, 20], h: 4, sp: 7, trim: null, glass: '#4a3e2c' }) };
      { const q = s.q(104, 46); ell(s.ctx, q.x, q.y, 50, 12, 'rgba(10,30,50,0.2)'); }
      block(s, 86, 4, 0, 36, 5, 33, slit);
      battlement(s, 86, 4, 33, 36, 5, W);
      block(s, 86, 4, 0, 5, 46, 33, slit);
      battlement(s, 86, 4, 33, 5, 46, W);
      floor(s, 91, 9, 26, 36, sand('#d9c698', 3), 14);
      faceJ(s, 9.1, 91, 117, 14, 33, (u, z) => (z % 3 < 0.5 ? '#8a754c' : Math.abs((u % 6) - 3) < 1.6 && z < 24 ? '#54452e' : '#a48c5e'));
      faceI(s, 91.1, 9, 45, 14, 33, (u, z) => (z % 3 < 0.5 ? '#a48c5e' : Math.abs((u % 6) - 3) < 1.6 && z < 24 ? '#5d4c32' : '#c2a876'));
      house(s, 97, 14, 14, 13, 9, 12, 5, { c: '#d9c496', tex: 'ashlar', o: wins({ w: 0.7, z: 3, h: 5, sp: 3.2, arch: true }) }, { c: '#b5603f' });
      dome(s, 102, 33, 14, 3.4, 8, '#d9c496');
      palm(s, 111, 34, 14, 20);
      tower(s, 88, 6, 0, 7, 38, W, { slits: [16, 26], batter: 0.8 });
      tower(s, 120, 6, 0, 7, 38, W, { slits: [16, 26], batter: 0.8 });
      block(s, 86, 45, 0, 36, 5, 31, slit);
      battlement(s, 86, 45, 31, 36, 5, W);
      block(s, 117, 4, 0, 5, 46, 31, slit);
      battlement(s, 117, 4, 31, 5, 46, W);
      tower(s, 88, 48, 0, 7.4, 36, W, { slits: [16, 26], batter: 0.8 });
      tower(s, 120, 48, 0, 8, 38, W, { slits: [16, 26], batter: 1 });
      flag(s, 120, 48, 38);
    });
    moor(s, 36, 30, 4, 7, 'j', 'i', ['sail', 'fishing', 'sail', 'motor'], ['#f5f6f2', '#3f7aa8', '#efe6d2', '#e9ecec']);
    moor(s, 46, 61, 5, 8, 'i', 'j', ['fishing', 'sail', 'motor', 'sail', 'fishing'], ['#b8433a', '#f5f6f2', '#e9ecec', '#f0ede2', '#4a8a6a']);
    boat(s, 57, 41, 'dhow', '#8a5a34');
  }, 4, 3);
  function flag(s: Sc, i: number, j: number, z: number) { const q = s.q(i, j, z); px(s.ctx, q.x, q.y - 14, 0.5, 14, '#d5dbe0'); px(s.ctx, q.x + 0.5, q.y - 14, 8, 5, '#c8362c'); px(s.ctx, q.x + 3, q.y - 12.5, 1.5, 2, '#f6f3ea'); }
}

// ================================================================ the cave

/** Postojna Cave: a cut-away chamber hung with stalactites and curtains, forests of stalagmites and
 *  columns under warm lamps, the white "Brilliant", the little tourist train and the olm pool. */
export function cave(): LandmarkSprite {
  const track = (i: number) => 46 + Math.sin(i * 0.055) * 9;
  const H = 118;
  const lit = (x: number, z: number) => 0.62 + 0.5 * fbm(x / 22, z / 40, 9, 2);
  const hz = (i: number, j: number) => {
    const wall = Math.max(smooth(15, 3, j + fbm(i / 7, 2, 4) * 7 - 2), smooth(15, 3, i + fbm(j / 7, 6, 4) * 7 - 2));
    const d = Math.abs(j - track(i));
    return 1 + (d < 3.4 ? 0 : (fbm(i / 6, j / 6, 3) * 7) * smooth(3, 9, d)) + 14 * wall;
  };
  return scene('caveB', (s) => {
    const { ctx } = s;
    const flow = rock('#b08c62', 7, 5);
    // the back walls: flowstone ribs, dark hollows, warm pools of lamplight
    // the light changes slowly, so it is worked out on a coarse grid; the rock itself per pixel
    const wallLit = (k: number) => {
      const seen = new Map<number, number>();
      return (u: number, z: number) => {
        const a = Math.round(u * 2);
        const b = Math.round(z / 1.5);
        const id = a * 512 + b;
        let v = seen.get(id);
        if (v === undefined) {
          const x = a / 2;
          const y = b * 1.5;
          const rib = Math.abs(Math.sin(x * 0.55 + vn(x / 9, y / 30, k) * 4));
          const hollow = 1 - 0.34 * smooth(0.44, 0.24, fbm(x / 10, y / 18, k + 5, 2));
          v = lit(x + k * 40, y) * hollow * (0.84 + rib * 0.2);
          seen.set(id, v);
        }
        return v;
      };
    };
    const lights = [wallLit(2), wallLit(4)];
    const wallCol = (u: number, z: number, l: number, k: number) => shade(flow(u, 0, z), Math.round(clamp(l * lights[k / 2 - 1](u, z), 0.2, 1.3) * 30) / 30);
    const edge = (u: number, k: number) => H - 6 + fbm(u / 9, 3, k) * 10;
    faceJ(s, 0.3, 0, 128, 0, H, (u, z) => (z < edge(u, 2) ? wallCol(u, z, 0.8, 2) : null));
    faceI(s, 0.3, 0, 84, 0, H, (u, z) => (z < edge(u, 4) ? wallCol(u, z, 0.98, 4) : null));
    // dark passage where the railway comes from
    { const c = track(0); faceI(s, 0.5, c - 8, c + 8, 0, 34, (u, z) => { const d = Math.abs(u - c) / 8; return z < 30 * Math.sqrt(Math.max(0, 1 - d ** 2.6)) + vn(u * 2, 1, 3) * 3 ? (d > 0.8 ? '#4a3827' : z < 8 ? '#2f241b' : '#1c1612') : null; }); }
    // stalactites: spikes hung from the broken ceiling, some joined into curtains
    const hang = (x: number, y: number, h: number, w: number, c: string) => {
      for (let k = 0; k < h; k += 0.5) {
        const t = k / h;
        const r = w * (1 - t) ** 0.75 * (0.88 + 0.12 * Math.sin(k * 0.9)) + 0.25;
        const cc = shade(c, 0.86 + t * 0.24);
        px(ctx, x - r, y + k, 2 * r, 0.5, cc);
        px(ctx, x - r, y + k, r * 0.8, 0.5, shade(cc, 0.7));
        px(ctx, x + r * 0.35, y + k, r * 0.4, 0.5, shade(cc, 1.18));
      }
    };
    const cs = ['#d9bd8c', '#c9a674', '#e9d6ac', '#b88f5e', '#f0e4c6'];
    for (let pass = 0; pass < 2; pass++) {
      for (let k = 0; k < 92; k++) { const u = 1 + k * 1.38; const v = h2(k, 3, pass); const q = s.q(u, 0.3 + pass * 5, edge(u, 2) - pass * 2); if (pass && v % 3 === 0) continue; hang(q.x, q.y - 1, 7 + (v % 9) * (v % 5 === 0 ? 4.6 : 2), 1 + ((v >>> 5) % 4) * 0.5, cs[(v >>> 8) % 5]); }
      for (let k = 0; k < 60; k++) { const u = 1 + k * 1.38; const v = h2(k, 5, pass); const q = s.q(0.3 + pass * 5, u, edge(u, 4) - pass * 2); if (pass && v % 3 === 0) continue; hang(q.x, q.y - 1, 7 + (v % 9) * (v % 5 === 0 ? 4.6 : 2), 1 + ((v >>> 5) % 4) * 0.5, cs[(v >>> 8) % 5]); }
    }
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 5,
      col: (i, j, z, g) => {
        const d = Math.abs(j - track(i));
        const l = Math.round(lit(i * 0.7 + 30, j * 1.4) * 24) / 24;
        if (d < 2.6) return shade(Math.abs(d - 0.95) < 0.16 ? '#b9b2a6' : i % 1.6 < 0.6 ? '#4a3a2c' : '#8d7c66', l);
        if (Math.abs(j - track(i) - 5.6) < 1.6) return shade('#b3a792', l * (vn(i, j) > 0.7 ? 1.08 : 1));
        const n = flow(i, j, z + (i + j) * 0.8);
        return shade(n, g.slope === 9 ? 0.6 : l);
      },
    });
    const L = layer();
    const mite = (i: number, j: number, h: number, r: number, c: string) => {
      const z = hz(i, j) - 1;
      const l = Math.round(clamp(lit(i * 0.7 + 30, j * 1.4), 0.7, 1.12) * 20) / 20;
      const col = shade(c, l);
      const prof: [number, number][] = [[0, r * 1.5], [h * 0.08, r]];
      for (let k = 1; k <= 7; k++) prof.push([h * (0.08 + 0.86 * (k / 7)), r * (1 - (k / 7) ** 1.6 * 0.72) * (k % 2 ? 1.08 : 0.92)]);
      prof.push([h, 0]);
      const q = s.q(i, j, z);
      ell(ctx, q.x - r * 1.6, q.y + 0.6, r * 4, r * 1.6, 'rgba(18,12,8,0.32)');
      turn(s, i, j, z, prof, col, { tex: (az, y) => (vn(az * 14, y / 7, 5) > 0.66 ? shade(col, 0.82) : y % 6 < 0.6 ? shade(col, 1.12) : null) });
    };
    for (let k = 0; k < 96; k++) {
      const h = h2(k, 23);
      const i = 4 + (h % 120);
      const j = 4 + ((h >>> 8) % 77);
      const d = j - track(i);
      if (Math.abs(d) < 5 || (d > 0 && d < 9) || len(i - 104, j - 75) < 11 || len(i - 34, j - 70) < 7) continue;
      const tall = j < 26 ? 1.6 : 1;
      L.add(i + j, () => mite(i, j, (7 + ((h >>> 14) % 24)) * tall, 0.8 + ((h >>> 18) % 10) / 9, cs[(h >>> 21) % 5]));
    }
    // three full columns, floor to ceiling
    for (const [i, j] of [[12, 6], [58, 5], [98, 5]] as const) L.add(i + j, () => { const z = hz(i, j) - 1; const h = H + 3 - z; turn(s, i, j, z, [[0, 3.6], [8, 2.4], [30, 1.9], [h * 0.55, 1.6], [h * 0.8, 2.3], [h - 4, 3.4], [h, 3.8]], '#d9bd8c', { tex: (az, y) => (vn(az * 18, y / 14, 6) > 0.6 ? '#b8956a' : vn(az * 18, y / 14, 8) > 0.7 ? '#f0e0ba' : null) }); });
    // the little train
    for (let c = 0; c < 5; c++) {
      const i = 54 + c * 7.4;
      const j = track(i);
      L.add(i + j + 1, () => {
        bx(s, i - 3.3, j - 1.7, 2, 6.6, 3.4, 2.4, c === 4 ? '#e0a92f' : '#c23a2e');
        if (c === 4) { bx(s, i - 1, j - 1.4, 4.4, 3, 2.8, 4, '#e0a92f'); const q = s.q(i + 3.3, j, 3.6); ell(ctx, q.x, q.y, 1, 1, '#fff6c4'); return; }
        for (const u of [-2, 0.2, 2.4]) { const q = s.q(i + u, j, 2.4); person(ctx, q.x, q.y, c * 5 + Math.round(u * 3) + 20); }
        bx(s, i - 3.3, j + 1.3, 3, 6.6, 0.4, 2.2, '#d6493a');
      });
    }
    L.add(34 + 70, () => {
      const z = hz(34, 70);
      turn(s, 34, 70, z, [[0, 3.4], [4, 2.5], [12, 2.2], [14, 2.5], [22, 1.9], [24, 2.1], [34, 1], [40, 0]], '#fbf8f0', { tex: (az, y) => (vn(az * 16, y / 5, 6) > 0.62 ? '#ddd8ce' : null) });
    });
    L.run();
    // lamps along the path
    for (let i = 10; i < 126; i += 14) { const q = s.q(i, track(i) + 7.6, 2); ell(ctx, q.x, q.y, 9, 4, 'rgba(255,216,140,0.16)'); ell(ctx, q.x, q.y, 5, 2.2, 'rgba(255,226,160,0.26)'); px(ctx, q.x - 0.5, q.y - 5, 1, 5, '#3a332c'); px(ctx, q.x - 1, q.y - 7, 2, 2, '#ffe9a8'); }
    for (let k = 0; k < 14; k++) { const i = 14 + k * 8; const q = s.q(i, track(i) + 5 + (k % 2), 1.4); person(ctx, q.x, q.y, h2(k, 7)); }
    // the olm pool
    const z = hz(104, 75);
    const op = s.q(104, 75, z);
    ell(ctx, op.x, op.y + 1, 19, 8.6, '#8d7450');
    ell(ctx, op.x, op.y, 19, 8.6, '#c9ab7c');
    ell(ctx, op.x, op.y + 0.4, 16.4, 7.2, '#2f6f78');
    ell(ctx, op.x + 2, op.y + 1.2, 11, 4.6, '#4f9aa0');
    for (const [x, y] of [[-7, 0], [4, 2.4]] as const) {
      for (let k = 0; k < 11; k += 0.5) px(ctx, op.x + x + k, op.y + y + Math.sin(k * 0.8) * 0.9, 0.5, 1.5, k > 8.5 ? '#f7dcd4' : '#eec4ba');
      for (const k of [2.5, 7.5]) { px(ctx, op.x + x + k, op.y + y + 1.5, 0.5, 1.5, '#e2b0a6'); px(ctx, op.x + x + k, op.y + y - 1.5, 0.5, 1.5, '#e2b0a6'); }
      px(ctx, op.x + x + 8.5, op.y + y - 0.5, 1, 0.5, '#d4625a');
    }
  });
}
