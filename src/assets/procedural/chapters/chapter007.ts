/** Wall art of Chapter 7, the Glass Garden: panes with winter behind them, ivy, plans and pressed flowers. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const WHITE_IRON = '#dfe6e0';

/** A tall bay of the glasshouse. `v` 0: snow and firs outside; 1: the same misted over, a crescent drawn on it; 2, 3: painted as a night sky. */
const glassPanes = wall('glassPanes', 60, 50, (S, p) => {
  const v = Number(p.v ?? 0);
  const night = v > 1;
  S(0, 0, 60, 50, night ? '#5d6684' : WHITE_IRON);
  S(0, 49, 60, 1, night ? '#3c4461' : '#a9b3ab');
  if (night) {
    S(2, 2, 56, 46, '#1f2a55');
    for (let n = 0; n < 40; n++) S(2 + (h2(n, v, 1) % 54), 2 + (h2(n, v, 2) % 44), 3 + (n % 4), 2, n % 2 ? '#24305f' : '#1b254c');
    for (let n = 0; n < 16; n++) {
      const x = 4 + (h2(n, v, 3) % 50);
      const y = 4 + (h2(n, v, 4) % 40);
      S(x, y, 2, 2, '#f4eecb');
      if (n % 4 === 0) { S(x - 2, y, 6, 1, '#f4eecb'); S(x, y - 2, 1, 6, '#f4eecb'); }
    }
    if (v === 3) { disc(S, 41, 14, 7, '#f0e6b8'); disc(S, 44, 12, 6, '#1f2a55'); }
  } else {
    for (let y = 0; y < 46; y++) S(2, 2 + y, 56, 1, ['#a9bccd', '#b7c7d4', '#c6d2da', '#d3dce0', '#dde3e4'][Math.min(4, Math.floor(y / 7))]);
    // a far hill, firs heavy with snow, a drift against the glass
    for (let x = 0; x < 56; x++) { const t = 27 + Math.round(Math.sin(x * 0.09 + 1) * 3); S(2 + x, t, 1, 48 - t, '#e9eef0'); }
    for (const [x, y, h] of [[10, 14, 22], [23, 20, 15], [47, 12, 25]])
      for (let r = 0; r < h; r++) {
        const w = 1 + Math.floor((r % 7) * 0.8 + r * 0.32);
        S(x - Math.floor(w / 2), y + r, w, 1, r % 7 < 2 ? '#f6f9fa' : '#56766d');
      }
    for (let x = 0; x < 56; x++) { const t = 40 - Math.round(Math.sin(x * 0.13) * 2 + Math.sin(x * 0.31)); S(2 + x, t, 1, 48 - t, '#f7fafb'); }
    for (let n = 0; n < 26; n++) S(3 + (h2(n, 1) % 53), 3 + (h2(n, 2) % 40), 1 + (n % 3 ? 0 : 1), 1 + (n % 3 ? 0 : 1), '#ffffff');
    if (v === 1) {
      S(2, 2, 56, 46, 'rgba(226,234,232,0.8)');
      // the crescent somebody drew with a finger
      for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (Math.hypot(x, y) < 11 && Math.hypot(x - 5, y) > 9) S(30 + x, 24 + y, 1, 1, '#64828f');
      for (const [x, y, h] of [[24, 35, 7], [31, 36, 5], [12, 6, 12], [51, 9, 16]]) S(x, y, 1, h, '#a9bcc4');
    }
  }
  const bar = night ? '#5d6684' : WHITE_IRON;
  for (const x of [20, 39]) S(x, 2, 2, 46, bar);
  for (const y of [15, 32]) S(2, y, 56, 1, bar);
  if (!night && v !== 1) for (const [x, y] of [[4, 10], [23, 27], [42, 43]]) for (let k = 0; k < 6; k++) S(x + k, y - k, 2, 1, 'rgba(255,255,255,0.55)');
});

/** Leaves of ivy strewn over an area by a rule: where(x, y) says how thick it grows (0..1). */
function ivy(S: Pen, w: number, h: number, seed: number, where: (x: number, y: number) => number, skip?: (x: number, y: number) => boolean) {
  const C = ['#2f5a34', '#3d6e3c', '#4d8045', '#26492c', '#5f9150'];
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2) {
      if ((h2(x, y, seed) % 100) / 100 > where(x, y) || skip?.(x, y)) continue;
      const c = C[h2(x, y, seed + 1) % 5];
      S(x, y, 2, 2, c);
      if (h2(x, y, seed + 2) % 3 === 0 && !skip?.(x + 2, y)) S(x + 1, y + 1, 2, 1, C[(h2(x, y, seed + 3) % 2) + 2]);
    }
}

/** Courses of old stone with ivy on them. `v` 0: grown from above, 1: from below, 2: hardly any. */
const ivyWall = wall('ivyWall', 48, 54, (S, p) => {
  const v = Number(p.v ?? 0);
  const TONES = ['#8c9086', '#969a8f', '#82867c', '#9ea196'];
  for (let r = 0; r < 6; r++)
    for (let c = -1; c < 4; c++) {
      const x = c * 14 + (r % 2) * 7;
      S(Math.max(0, x), r * 9, Math.min(13, x + 13, 48 - x), 8, TONES[h2(r, c, v) % 4]);
      S(Math.max(0, x), r * 9 + 8, Math.min(13, x + 13, 48 - x), 1, '#6a6e64');
    }
  if (v === 0) ivy(S, 48, 54, 3, (x, y) => 1.1 - y / 34 + Math.sin(x * 0.4) * 0.3);
  if (v === 1) ivy(S, 48, 54, 9, (x, y) => (y - 20) / 34 + Math.sin(x * 0.3 + 1) * 0.3);
  if (v === 2) ivy(S, 48, 54, 7, (x, y) => (x < 12 ? 0.5 - y / 90 : 0.04));
});

/** The gate to the night garden: iron bars under ivy, or a frame of ivy with the doorway free (px 12-43). */
const ironGate = wall('ironGate', 56, 43, (S, p) => {
  const open = !!p.open;
  const gap = (x: number, y: number) => x >= 11 && x < 44 && y >= 3;
  S(9, 0, 38, 3, '#3a4242');
  S(9, 0, 38, 1, '#5d6866');
  for (const x of [9, 44]) { S(x, 3, 3, 40, '#3a4242'); S(x, 3, 1, 40, '#5d6866'); }
  if (open) {
    ivy(S, 56, 43, 5, (x, y) => (y < 3 ? 0.7 : 0.8 - Math.abs(x < 28 ? x - 5 : x - 50) / 12), gap);
    return;
  }
  S(12, 3, 32, 40, '#1f2a26');
  for (let x = 14; x < 43; x += 4) { S(x, 4, 2, 39, '#4b5654'); S(x, 4, 1, 39, '#6d7977'); }
  for (const y of [9, 24, 38]) S(12, y, 32, 2, '#4b5654');
  S(27, 3, 2, 40, '#2e3634');
  // brass rods that run down into the floor
  for (const x of [23, 31]) { S(x, 12, 2, 31, '#c9a14a'); S(x, 12, 1, 31, '#e8cf86'); }
  S(21, 25, 14, 3, '#c9a14a');
  S(21, 25, 14, 1, '#e8cf86');
  ivy(S, 56, 43, 5, (x, y) => 0.62 - Math.min(0.5, Math.hypot(x - 28, y - 24) < 10 ? 0.5 : 0) + (y < 8 ? 0.2 : 0));
});

/** Sun signs of the plan: a full sun, half a sun, a dark disc. */
function sun(S: Pen, x: number, y: number, how: 0 | 1 | 2) {
  if (how === 0) { disc(S, x + 3, y + 3, 2, '#d9962a'); for (const [a, b] of [[3, 0], [3, 6], [0, 3], [6, 3]]) S(x + a, y + b, 1, 1, '#d9962a'); }
  else { disc(S, x + 3, y + 3, 2, '#5d6470'); if (how === 1) S(x + 1, y + 1, 2, 5, '#d9962a'); }
}

/** The plan of the glasshouse: five numbered stands, each with its light and a drop where the soil is wet. */
const gardenPlan = wall('gardenPlan', 44, 36, (S) => {
  S(0, 0, 44, 36, '#5b4028');
  S(0, 0, 44, 1, '#7d5a3a');
  S(2, 2, 40, 32, '#efe6cf');
  S(2, 2, 40, 7, '#3f5f48');
  drawTextCentered(S, 2, 40, 3, tr('PLAN', 'PLAN'), '#f3ecd8');
  S(4, 11, 36, 21, '#d9ceb0');
  S(5, 12, 34, 19, '#f6efdc');
  const AT: readonly (readonly [number, number, 0 | 1 | 2, boolean])[] = [[30, 12, 0, false], [22, 17, 0, true], [15, 23, 1, true], [8, 12, 1, false], [29, 24, 2, true]];
  for (const [x, y, how, wet] of AT) {
    sun(S, x, y, how);
    if (wet) { S(x + 7, y + 2, 1, 1, '#3a7fa8'); S(x + 7, y + 3, 2, 2, '#3a7fa8'); }
  }
});

/** The watering list on a clip: two groups of numbers, full drops above, a single one below. */
const waterList = wall('waterList', 28, 36, (S) => {
  S(0, 1, 28, 35, '#7d5a3a');
  S(2, 4, 24, 30, '#f6efdc');
  S(8, 0, 12, 5, '#9aa5a8');
  S(8, 0, 12, 1, '#cfd8da');
  for (let g = 0; g < 2; g++) {
    const y = 8 + g * 16;
    for (let n = 0; n < (g ? 1 : 3); n++) { S(5 + n * 5, y, 1, 1, '#3a7fa8'); S(4 + n * 5, y + 1, 3, 3, '#3a7fa8'); }
    for (let n = 0; n < (g ? 2 : 3); n++) { S(5, y + 6 + n * 3, 5, 1, '#a83a2e'); S(12, y + 6 + n * 3, 8 + (n % 2) * 3, 1, '#8a7f68'); }
  }
  S(4, 22, 20, 1, '#cdbf9c');
});

/** A botanical chart on a roller. `v` 0: root to seed, 1: leaves, 2: a fern. */
const seedChart = wall('seedChart', 26, 38, (S, p) => {
  const v = Number(p.v ?? 0);
  S(0, 0, 26, 2, '#4a3725');
  S(0, 36, 26, 2, '#4a3725');
  S(1, 2, 24, 34, '#efe6cf');
  S(1, 2, 24, 1, '#cdbf9c');
  if (v === 0) {
    S(12, 12, 2, 14, '#4f7f45');
    for (const [x, y, w] of [[7, 18, 5], [14, 15, 5], [6, 17, 3], [17, 14, 3]]) S(x, y, w, 2, '#5f9150');
    disc(S, 13, 9, 4, '#c8554a');
    disc(S, 13, 9, 1, '#f0c04a');
    S(3, 26, 20, 1, '#8a6a4a');
    for (const [x, y, w, h] of [[12, 27, 2, 6], [9, 28, 3, 1], [8, 29, 1, 3], [14, 29, 3, 1], [17, 30, 1, 3]]) S(x, y, w, h, '#8a6a4a');
    S(20, 30, 3, 2, '#5a3a28');
  } else if (v === 1) {
    for (const [x, y, c] of [[7, 9, '#4f7f45'], [18, 12, '#5f9150'], [8, 21, '#3d6e3c'], [18, 26, '#7a9a4a']] as const) {
      for (let r = -4; r <= 4; r++) S(x - Math.round((4 - Math.abs(r)) * 0.8), y + r, Math.round((4 - Math.abs(r)) * 1.6) + 1, 1, c);
      S(x, y - 4, 1, 10, '#e0d8b4');
    }
  } else {
    for (let y = 0; y < 26; y++) S(12 + Math.round(Math.sin(y * 0.12) * 2), 6 + y, 2, 1, '#24552f');
    for (let n = 0; n < 8; n++) { const w = 9 - Math.abs(n - 5); S(12 - w, 8 + n * 3, w, 1, '#2f6b3c'); S(14, 9 + n * 3, w, 1, '#3a7d48'); }
  }
  if (v === 0) drawText(S, 3, 4, 'I', '#8a7f68');
});

/** Pressed flowers in a row of frames, each with a written label. */
const pressedFrames = wall('pressedFrames', 64, 32, (S, p) => {
  const v = Number(p.v ?? 0);
  const LOOK = [['#7a5fa8', '#d9a83a', '#c8554a'], ['#5c8fe0', '#e0a0a4', '#8a9a4a']][v % 2];
  LOOK.forEach((c, n) => {
    const x = n * 22;
    const y = n === 1 ? 2 : 0;
    S(x, y, 20, 30, n === 1 ? '#6b4a2f' : '#3f2f22');
    S(x, y, 20, 1, '#8a6a4a');
    S(x + 2, y + 2, 16, 26, '#f3ecd8');
    S(x + 9, y + 10, 2, 12, '#6f7a4a');
    S(x + 5, y + 14 + n, 4, 2, '#7f8a52');
    S(x + 11, y + 12 + n, 4, 2, '#7f8a52');
    if (n === 0) for (const [a, b] of [[9, 4], [6, 6], [12, 6], [7, 9], [11, 9]]) S(x + a, y + b, 3, 3, c);
    else if (n === 1) disc(S, x + 10, y + 8, 4, c);
    else for (let r = 0; r < 4; r++) S(x + 7 + (r % 2) * 2, y + 4 + r * 2, 4, 2, c);
    S(x + 9, y + 7, 2, 2, '#5a3a28');
    S(x + 4, y + 24, 12, 2, '#a39878');
  });
});

export const chapter007Assets: AssetDef[] = [glassPanes, ivyWall, ironGate, gardenPlan, waterList, seedChart, pressedFrames];
