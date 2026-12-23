/** Wall art of Chapter 16, the Broken Window: the round window, its drawing, the plate about left and right, coloured glass. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#efe6cc';
const INK = '#2f2a26';
const LEAD = '#59636a';
const LEAD_LIT = '#8d979d';
const OAK = '#7a4c2c';
const OAK_DARK = '#4a2c18';
const RAINBOW = ['#d8606a', '#e0a93a', '#5a9ad0', '#5fae72', '#a478c8', '#e08a4a', '#4fb3b0', '#d9c24a'];

/** The eight places of the round window (0 = right, clockwise; even = narrow) for the point (x, y) from its middle, and how near its edge is. */
function place(x: number, y: number) {
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  // a narrow place is 32 degrees wide, a wide one 58
  const k = Math.round(deg / 45) % 8;
  const off = Math.abs(((deg - k * 45 + 540) % 360) - 180);
  const half = k % 2 ? 29 : 16;
  return off <= half ? { k, edge: ((half - off) * Math.PI) / 180 } : { k: (k + (((deg - k * 45 + 540) % 360) - 180 > 0 ? 1 : 7)) % 8, edge: ((off - half) * Math.PI) / 180 };
}

/** The round window: a stone ring, a frame of lead, eight dark empty places round the clear middle, and a hinge. */
const roseWindow = wall('roseWindow', 48, 48, (S) => {
  const [cx, cy, R] = [24, 24, 23];
  disc(S, cx, cy, R, '#b5a88f');
  disc(S, cx, cy, R - 1, '#93866f');
  for (let k = 0; k < 24; k++) S(Math.round(cx + Math.cos((k / 12) * Math.PI) * (R - 1)), Math.round(cy + Math.sin((k / 12) * Math.PI) * (R - 1)), 1, 1, '#5e5546');
  disc(S, cx, cy, R - 3, LEAD);
  for (let y = -19; y <= 19; y++)
    for (let x = -19; x <= 19; x++) {
      const d = Math.hypot(x, y);
      if (d > 18.6) continue;
      if (d < 6.4) S(cx + x, cy + y, 1, 1, d > 5.4 ? LEAD_LIT : x + y < -4 ? '#f4fbf8' : (x - y) % 7 === 0 ? '#e2f0ec' : '#c5dcd8');
      else if (d < 7.6 || place(x, y).edge * d < 0.9) S(cx + x, cy + y, 1, 1, x + y < 0 ? LEAD_LIT : LEAD);
      else S(cx + x, cy + y, 1, 1, d > 17.4 ? '#0d1215' : '#171e22');
    }
  // the hinge on the left, the ring to pull at on the right
  for (const y of [17, 28]) {
    S(0, y, 6, 4, '#8a6a2c');
    S(0, y, 6, 1, '#d8b45c');
    S(4, y + 1, 1, 2, '#4a3816');
  }
  disc(S, 44, 24, 2, '#c9a14a');
  S(44, 24, 1, 1, '#4a3816');
});

/** The same window standing open beside its opening: narrow from the side, all its glass in place. */
const roseLeaf = wall('roseLeaf', 26, 46, (S) => {
  for (let y = 0; y < 46; y++)
    for (let x = 0; x < 26; x++) {
      const [u, v] = [((x - 13) / 12.4) * 20, ((y - 23) / 22.4) * 20];
      const d = Math.hypot(u, v);
      if (d > 20) continue;
      const p = place(u, v);
      const lead = d > 18.4 || Math.abs(d - 6.6) < 0.9 || (d > 6 && p.edge * d < 0.8);
      S(x, y, 1, 1, lead ? (d > 19 ? LEAD_LIT : LEAD) : d < 6 ? '#e2f0ec' : (u + v + 45) % 9 < 1.4 ? '#f6e8c0' : RAINBOW[p.k]);
    }
  for (const y of [15, 27]) S(0, y, 4, 3, '#c9a14a');
});

/** The drawing of the window in its real size, seen from outside: the ring, a name in every wide place, a question mark in the middle. */
const windowCartoon = wall('windowCartoon', 84, 52, (S) => {
  S(0, 1, 84, 50, '#8f7a55');
  S(1, 1, 82, 49, PAPER);
  for (const x of [2, 80]) for (const y of [2, 47]) S(x, y, 2, 2, '#b03a30');
  drawTextCentered(S, 0, 84, 4, tr('DIŞARIDAN GÖRÜNÜŞ', 'SEEN FROM OUTSIDE'), INK);
  const [cx, cy] = [30, 31];
  for (let y = -18; y <= 18; y++)
    for (let x = -18; x <= 18; x++) {
      const d = Math.hypot(x, y);
      if (d > 18.4) continue;
      const p = place(x, y);
      if (d > 17.4 || Math.abs(d - 6) < 0.55 || (d > 6 && p.edge * d < 0.5)) S(cx + x, cy + y, 1, 1, '#4b5a78');
      else if (d > 6 && p.k % 2 === 1) S(cx + x, cy + y, 1, 1, '#e4d8b4');
    }
  // a few strokes for each picture, the question mark
  for (const [x, y] of [[-10, -10], [10, -10], [10, 10], [-10, 10]]) {
    S(cx + x - 2, cy + y - 1, 5, 1, '#7a6a50');
    S(cx + x - 2, cy + y + 1, 4, 1, '#7a6a50');
  }
  drawText(S, cx - 1, cy - 2, '?', '#a8322a');
  // the list beside it
  for (let k = 0; k < 4; k++) {
    S(54, 17 + k * 7, 3, 3, '#4b5a78');
    S(59, 17 + k * 7, 14 + (h2(k, 3) % 6), 1, '#6a5f50');
    S(59, 19 + k * 7, 10 + (h2(k, 5) % 6), 1, '#9a8c74');
  }
  drawText(S, 60, 44, '1913', '#7a6a50');
});

/** A plate with a window, the sun of the street on one side and the lamp of the room on the other, and two arrows that cross. */
const mirrorRule = wall('mirrorRule', 56, 40, (S) => {
  S(0, 0, 56, 40, '#3b4a52');
  S(1, 1, 54, 38, '#e9e6da');
  // the window from the side, in the middle
  S(26, 5, 4, 20, LEAD);
  S(27, 6, 2, 18, '#a9d4dc');
  // outside: the sun; inside: a lamp
  S(2, 5, 24, 20, '#cfe3ee');
  S(30, 5, 24, 20, '#f2ddb4');
  disc(S, 12, 13, 4, '#e8a92e');
  for (const [x, y] of [[12, 6], [12, 20], [5, 13], [19, 13], [7, 8], [17, 8], [7, 18], [17, 18]]) S(x, y, 1, 1, '#e8a92e');
  S(42, 5, 1, 5, INK);
  for (let k = 0; k < 5; k++) S(42 - k, 10 + k, 1 + k * 2, 1, '#b5532f');
  disc(S, 42, 17, 2, '#ffd86a');
  // left and right, crossing
  drawText(S, 4, 28, tr('SOL', 'LEFT'), INK);
  const right = tr('SAĞ', 'RIGHT');
  drawText(S, 53 - right.length * 4, 28, right, INK);
  for (let k = 0; k <= 14; k++) {
    S(21 + k, 28 + Math.round(k * 0.36), 1, 1, '#a8322a');
    S(35 - k, 28 + Math.round(k * 0.36), 1, 1, '#a8322a');
  }
  for (const x of [20, 35]) S(x, 32, 2, 2, '#a8322a');
  drawTextCentered(S, 0, 56, 34, tr('YER DEĞİŞİR', 'CHANGE PLACES'), '#a8322a');
});

/** A window of small square panes, each another colour, a lamp behind it. */
const sampleWindow = wall('sampleWindow', 56, 42, (S, p) => {
  S(0, 0, 56, 42, OAK_DARK);
  S(1, 1, 54, 40, OAK);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      const [x, y] = [3 + c * 8.6, 3 + r * 9.4].map(Math.round);
      const colour = RAINBOW[h2(r, c, Number(p.v ?? 0) + 4) % 8];
      S(x, y, 7, 8, colour);
      S(x + 1, y + 1, 3, 1, '#fff6dc');
      S(x + 4, y + 6, 2, 1, INK);
    }
});

/** Long blowing pipes and tongs on two iron rails. */
const pipeWall = wall('pipeWall', 48, 42, (S) => {
  S(0, 5, 48, 3, '#3a3f43');
  S(0, 5, 48, 1, '#6a7278');
  S(0, 30, 48, 2, '#3a3f43');
  [3, 9, 15, 21].forEach((x, k) => {
    S(x, 1 + (k % 2), 2, 38 - (k % 3) * 3, '#8d959a');
    S(x, 1 + (k % 2), 1, 38 - (k % 3) * 3, '#c1c9cd');
    S(x - 1, 34 - (k % 3) * 3, 4, 5, k === 2 ? '#e8963a' : '#5b6469');
  });
  // tongs, a pair of shears, a wooden paddle
  for (let y = 0; y < 24; y++) {
    S(28 + (y > 8 ? Math.round((y - 8) * 0.18) : 0), 8 + y, 1, 1, '#aab3b8');
    S(32 - (y > 8 ? Math.round((y - 8) * 0.18) : 0), 8 + y, 1, 1, '#7d868b');
  }
  disc(S, 30, 8, 2, '#5b6469');
  S(39, 7, 2, 14, '#8a5f3a');
  S(37, 20, 6, 14, '#a4744a');
  S(37, 20, 6, 1, '#c99a6a');
});

/** The recipe on a slate: three parts of sand, one of ash, a handful of broken glass. */
const recipeBoard = wall('recipeBoard', 58, 38, (S) => {
  S(0, 0, 58, 38, OAK);
  S(2, 2, 54, 34, '#26332f');
  const chalk = '#dfe6dc';
  const mark = (x: number, y: number, c: string) => {
    S(x, y + 1, 4, 4, c);
    S(x + 1, y, 2, 1, c);
  };
  [tr('KUM', 'SAND'), tr('KÜL', 'ASH'), tr('KIRIK', 'BROKEN')].forEach((t, r) => {
    drawText(S, 5, 6 + r * 11, t, chalk);
    for (let n = 0; n < [3, 1, 1][r]; n++) mark(34 + n * 7, 6 + r * 11, ['#ece2c8', '#9aa09c', '#7fc4b4'][r]);
  });
  S(5, 13, 48, 1, '#4a5a54');
  S(5, 24, 48, 1, '#4a5a54');
});

/** A small hammer on a nail, a paper tied to its handle. */
const hammerBoard = wall('hammerBoard', 34, 40, (S) => {
  S(0, 0, 34, 40, '#5a4a38');
  S(1, 1, 32, 38, '#75624a');
  for (const y of [13, 26]) S(1, y, 32, 1, '#5f4f3a');
  S(16, 3, 2, 3, '#c1c9cd');
  // the head, the handle
  S(9, 6, 16, 6, '#4a5358');
  S(9, 6, 16, 1, '#8d979d');
  S(25, 7, 3, 4, '#5b656b');
  S(15, 12, 4, 23, '#a4744a');
  S(15, 12, 1, 23, '#c99a6a');
  S(14, 25, 6, 1, '#b03a30');
  S(20, 24, 11, 10, PAPER);
  for (let k = 0; k < 3; k++) S(22, 26 + k * 3, 7 - k, 1, '#6a5f50');
});

/** A tall window of coloured glass without a picture. `v`: which colours. */
const tallWindow = wall('tallWindow', 40, 54, (S: Pen, p) => {
  const v = Number(p.v ?? 0);
  for (let y = 0; y < 54; y++)
    for (let x = 0; x < 40; x++) {
      const arch = y < 20 ? Math.hypot(x - 19.5, y - 20) : Math.abs(x - 19.5);
      if (arch > 19.8) continue;
      if (arch > 17.4 || y > 51) {
        S(x, y, 1, 1, arch > 19 ? '#8f8676' : '#b5ab98');
        continue;
      }
      // leaning bands, cut by lead
      const band = Math.floor((y + x * (v % 2 ? 0.5 : -0.5) + 30) / 9);
      const col = Math.floor((x + (band % 2) * 6) / 12);
      const lead = (y + x * (v % 2 ? 0.5 : -0.5) + 30) % 9 < 1 || (x + (band % 2) * 6) % 12 === 0 || arch > 16.4;
      S(x, y, 1, 1, lead ? LEAD : (x + y) % 13 < 2 ? '#fff3cf' : RAINBOW[h2(band, col, v + 2) % 8]);
    }
});

export const chapter016Assets: AssetDef[] = [roseWindow, roseLeaf, windowCartoon, mirrorRule, sampleWindow, pipeWall, recipeBoard, hammerBoard, tallWindow];
