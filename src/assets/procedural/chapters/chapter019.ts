/** Wall art of Chapter 19, the Waiting Letter: the uniform, the poster, giant stamps, how to read a postmark, the circular, maps, odd addresses. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { openDoor } from './chapter011';
import { disc, wall, type Pen } from './kit';

const PAPER = '#efe6cc';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';

/** A ring one dot wide. */
const ring = (S: Pen, cx: number, cy: number, r: number, c: string) => {
  for (let k = 0; k < r * 8; k++) S(Math.round(cx + Math.cos((k / (r * 8)) * Math.PI * 2) * r), Math.round(cy + Math.sin((k / (r * 8)) * Math.PI * 2) * r), 1, 1, c);
};

const frame = (S: Pen, w: number, h: number, back: string) => {
  S(0, 0, w, h, OAK_DARK);
  S(1, 1, w - 2, h - 2, OAK);
  S(0, 0, w, 1, OAK_LIT);
  S(3, 3, w - 6, h - 6, back);
};

/** A paper postage stamp with teeth round it. */
const stamp = (S: Pen, x: number, y: number, w: number, h: number, c: string) => {
  S(x, y, w, h, '#fbf6e6');
  for (let k = 1; k < w; k += 3) for (const v of [y, y + h - 1]) S(x + k, v, 1, 1, '#6b4038');
  for (let k = 1; k < h; k += 3) for (const u of [x, x + w - 1]) S(u, y + k, 1, 1, '#6b4038');
  S(x + 3, y + 3, w - 6, h - 6, c);
};

/** A dark blue jacket and a cap on a rail, and the wide bag beside them. */
const uniformHook = wall('uniformHook', 56, 50, (S) => {
  S(0, 1, 56, 4, OAK);
  S(0, 1, 56, 1, OAK_LIT);
  for (const x of [15, 43]) S(x, 4, 2, 4, BRASS);
  // the cap
  S(8, 5, 16, 5, '#2b3f66');
  S(7, 9, 18, 2, '#1d2c4a');
  S(6, 11, 13, 2, '#14181f');
  S(15, 6, 3, 3, BRASS);
  // the jacket: worn pale at one shoulder
  S(8, 15, 16, 30, '#2b3f66');
  S(4, 17, 5, 24, '#26385b');
  S(23, 17, 5, 24, '#26385b');
  S(22, 15, 4, 3, '#6d7f9f');
  S(13, 15, 6, 6, '#e8e2d2');
  S(15, 16, 2, 6, '#b8322c');
  S(15, 22, 1, 23, '#1d2c4a');
  for (const y of [24, 29, 34, 39]) S(17, y, 2, 2, '#e8c65a');
  S(9, 34, 5, 1, '#1d2c4a');
  S(10, 32, 3, 2, '#d9b98a');
  S(4, 39, 5, 1, '#c0392f');
  S(23, 39, 5, 1, '#c0392f');
  // the bag on its strap
  for (let k = 0; k < 17; k++) {
    S(43 - Math.floor(k * 0.5), 7 + k, 2, 1, '#5b3a22');
    S(44 + Math.floor(k * 0.5), 7 + k, 2, 1, '#7a5030');
  }
  S(34, 24, 20, 19, '#8a5a34');
  S(34, 24, 20, 9, '#a06a40');
  S(34, 33, 20, 1, '#5b3a22');
  S(42, 31, 4, 5, BRASS);
  S(37, 21, 7, 3, PAPER);
  S(45, 22, 6, 2, '#cfe0e4');
});

/** A letter carrier who runs, and a big line of words. */
const postPoster = wall('postPoster', 58, 52, (S) => {
  frame(S, 58, 52, '#e8c65a');
  for (let k = 0; k < 5; k++) S(5, 11 + k * 4, 8 - (k % 3) * 2, 1, '#fff3cf');
  // cap, head, coat, bag, legs, a letter held high
  S(27, 6, 8, 3, '#2b3f66');
  S(33, 8, 4, 1, '#14181f');
  S(28, 9, 6, 5, '#f0c9a0');
  S(24, 14, 10, 10, '#2f5f8a');
  S(34, 13, 5, 3, '#2f5f8a');
  S(38, 11, 3, 3, '#f0c9a0');
  S(39, 6, 9, 6, '#ffffff');
  S(45, 7, 2, 2, '#c0392f');
  S(19, 16, 7, 7, '#8a5a34');
  S(19, 16, 7, 2, '#a06a40');
  S(30, 24, 5, 3, '#22304a');
  S(34, 26, 3, 4, '#22304a');
  S(36, 29, 4, 2, INK);
  S(22, 24, 5, 3, '#22304a');
  S(18, 26, 5, 2, '#22304a');
  S(17, 25, 2, 4, INK);
  S(3, 33, 52, 16, '#c0392f');
  drawTextCentered(S, 3, 52, 35, tr('ADRESİ', 'THE FULL'), '#fff3cf');
  drawTextCentered(S, 3, 52, 42, tr('TAM YAZIN', 'ADDRESS'), '#fff3cf');
});

/** Three stamps as big as doors: a ship, a star, a duck. */
const bigStamps = wall('bigStamps', 104, 46, (S) => {
  stamp(S, 0, 0, 32, 40, '#7fb4cf');
  S(3, 27, 26, 10, '#2f6f97');
  S(8, 25, 17, 4, '#8a3f2c');
  S(10, 29, 13, 2, '#6b2f22');
  S(16, 8, 1, 17, INK);
  for (let k = 0; k < 13; k++) S(17, 10 + k, 1 + Math.floor(k * 0.6), 1, '#fff8e2');
  for (let k = 0; k < 11; k++) S(15 - Math.floor(k * 0.5), 13 + k, 1 + Math.floor(k * 0.5), 1, '#f0dcb4');
  for (const [x, y] of [[5, 32], [13, 34], [22, 32]]) S(x, y, 5, 1, '#8fc0d8');
  stamp(S, 36, 0, 32, 40, '#33406e');
  for (const [x, y] of [[41, 7], [61, 10], [43, 31], [60, 30], [57, 5]]) S(x, y, 1, 1, '#ffffff');
  for (let k = 0; k < 9; k++) S(52 - Math.floor(k / 2.4), 9 + k, 1 + 2 * Math.floor(k / 2.4), 1, '#ffd873');
  S(43, 17, 19, 3, '#ffd873');
  S(45, 20, 15, 2, '#ffd873');
  S(47, 22, 11, 3, '#ffd873');
  for (let k = 0; k < 6; k++) {
    S(46 - Math.floor(k / 3), 25 + k, 6 - k, 1, '#ffd873');
    S(53 + k + Math.floor(k / 3), 25 + k, 6 - k, 1, '#ffd873');
  }
  stamp(S, 72, 0, 32, 40, '#9fc48a');
  S(75, 30, 26, 7, '#5f97b8');
  S(82, 14, 8, 7, '#e2ad3a');
  S(78, 17, 4, 2, '#e8842f');
  S(84, 16, 1, 2, INK);
  S(83, 21, 15, 8, '#e2ad3a');
  S(96, 18, 3, 4, '#e2ad3a');
  S(88, 23, 7, 3, '#c08a26');
  S(83, 29, 13, 1, '#a8741c');
  S(76, 41, 24, 5, PAPER);
  S(78, 43, 20, 1, '#8d8467');
});

/** How to read a postmark: one on a stamp with an arrow, and two that lie one on the other, 1 below and 2 above. */
const markChart = wall('markChart', 80, 48, (S) => {
  frame(S, 80, 48, '#f5edd6');
  S(3, 3, 74, 9, '#2f5f8a');
  drawTextCentered(S, 3, 74, 5, tr('DAMGA NASIL OKUNUR', 'READ A POSTMARK'), '#ffffff');
  stamp(S, 12, 15, 20, 25, '#d9794a');
  disc(S, 15, 32, 7, '#f5edd6');
  ring(S, 15, 32, 7, INK);
  ring(S, 15, 32, 4, INK);
  S(11, 31, 9, 3, '#f5edd6');
  S(12, 32, 7, 1, INK);
  S(35, 26, 5, 1, '#b8322c');
  S(38, 24, 1, 5, '#b8322c');
  S(39, 25, 1, 3, '#b8322c');
  // the pair: the paper of the upper one hides a part of the lower one
  for (const [x, y, c, n] of [[51, 24, '#3c6b3f', '1'], [62, 31, '#a83a5e', '2']] as const) {
    disc(S, x, y, 10, '#f5edd6');
    ring(S, x, y, 10, c);
    ring(S, x, y, 9, c);
    drawText(S, x - (n === '1' ? 5 : 1), y - (n === '1' ? 4 : 2), n, c);
  }
  for (let k = 0; k < 2; k++) S(8, 42 + k, 26 - k * 9, 1, k ? '#f5edd6' : '#a89878');
});

/** A map with a post office and a mill wheel for every city. */
const routeMap = wall('routeMap', 92, 48, (S) => {
  frame(S, 92, 48, '#dfe6c8');
  // a sea in the corner, a river, hills
  for (let y = 0; y < 14; y++) S(3, 31 + y, 24 - Math.floor(Math.abs(y - 9) * 0.7), 1, '#9cc3d3');
  for (let k = 0; k < 62; k++) S(25 + k, 34 + Math.round(Math.sin(k / 7) * 3) - Math.floor(k * 0.36), 1, 2, '#9cc3d3');
  for (const [x, y] of [[62, 38], [70, 40], [38, 9]]) for (let k = 0; k < 5; k++) S(x - k, y + k, 1 + 2 * k, 1, k < 2 ? '#ffffff' : '#a9b58c');
  for (const [x, y] of [[12, 10], [27, 21], [46, 12], [57, 26], [74, 9], [80, 31], [43, 37], [14, 26]]) {
    S(x, y, 4, 3, '#b8322c');
    S(x + 1, y - 1, 2, 1, '#8e2420');
    // the wheel: a small ring with four spokes
    S(x + 7, y - 2, 3, 1, OAK);
    S(x + 7, y + 4, 3, 1, OAK);
    S(x + 5, y, 1, 3, OAK);
    S(x + 11, y, 1, 3, OAK);
    S(x + 6, y - 1, 1, 1, OAK);
    S(x + 10, y - 1, 1, 1, OAK);
    S(x + 6, y + 3, 1, 1, OAK);
    S(x + 10, y + 3, 1, 1, OAK);
    S(x + 8, y - 1, 1, 5, '#a88055');
    S(x + 6, y + 1, 5, 1, '#a88055');
    // the words beside it: not our mill
    S(x, y + 6, 6 + (h2(x, y) % 4), 1, '#8d8467');
  }
});

/** A paper of the office: a red seal, and the wheels of a date stamp that say what month is meant. */
const postNotice = wall('postNotice', 40, 50, (S) => {
  S(1, 1, 39, 49, '#4a5c44');
  S(0, 0, 38, 48, '#fbf6e6');
  S(0, 47, 38, 1, '#cfc6ac');
  S(18, 0, 2, 2, '#c0392f');
  drawTextCentered(S, 0, 38, 4, tr('GENELGE', 'CIRCULAR'), '#b8322c');
  S(4, 10, 30, 1, INK);
  for (const [k, w] of [28, 24, 27].entries()) S(5, 13 + k * 3, w, 1, '#8d8467');
  // the wheel stuck at one month, and the month to read
  S(3, 23, 14, 9, '#5f6b70');
  S(4, 24, 12, 7, '#e8e2d2');
  drawText(S, 5, 25, 'MAR', INK);
  S(18, 27, 3, 1, '#b8322c');
  S(20, 26, 1, 3, '#b8322c');
  drawText(S, 23, 25, tr('NİS', 'APR'), '#b8322c');
  for (const [k, w] of [16, 12].entries()) S(5, 36 + k * 3, w, 1, '#8d8467');
  disc(S, 29, 39, 5, '#b8322c');
  ring(S, 29, 39, 3, '#e07a6a');
});

/** Pins on a map and red threads between them; most of them end at one place. */
const threadMap = wall('threadMap', 92, 48, (S) => {
  frame(S, 92, 48, '#d8cda8');
  for (let y = 3; y < 45; y++) for (let x = 3; x < 89; x++) if (h2(x, y, 4) % 23 === 0) S(x, y, 1, 1, '#c5b88e');
  for (let k = 0; k < 11; k++) S(3, 4 + k, 20 - k, 1, '#a9c4c8');
  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) S(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), 1, 1, c);
  };
  const pins = [[12, 32], [22, 20], [33, 38], [38, 11], [50, 25], [58, 8], [66, 38], [74, 18], [82, 30], [80, 9]];
  for (const [a, b] of [[0, 1], [1, 3], [3, 4], [2, 4], [0, 2], [5, 4], [7, 4], [6, 4], [8, 6], [9, 7], [5, 9], [8, 7]]) line(pins[a][0], pins[a][1], pins[b][0], pins[b][1], a % 3 ? '#b8322c' : '#d0574c');
  for (const [k, [x, y]] of pins.entries()) {
    S(x - 1, y - 1, 3, 3, k === 4 ? '#ffffff' : ['#2f5f8a', '#d9a72e', '#3c6b3f'][k % 3]);
    if (k === 4) for (const [u, v] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) S(x + u, y + v, 1, 1, '#b8322c');
  }
});

/** A shelf of letters with odd addresses: a cloud, a moon, a snowman that has melted a little. The last one has the small open door. */
const letterShelf = wall('letterShelf', 100, 46, (S) => {
  S(0, 0, 100, 46, OAK_DARK);
  S(2, 2, 96, 42, '#33271f');
  S(0, 0, 100, 2, OAK_LIT);
  for (const y of [21, 42]) {
    S(2, y, 96, 3, OAK);
    S(2, y, 96, 1, '#b8845a');
  }
  const mail = (x: number, y: number, w: number, c: string, s: string) => {
    S(x, y, w, 15, c);
    S(x, y + 14, w, 1, '#a89878');
    S(x + w - 5, y + 2, 3, 4, s);
  };
  // the rain of yesterday
  mail(6, 6, 26, PAPER, '#2f5f8a');
  S(11, 9, 8, 3, '#8fa7b8');
  S(13, 8, 4, 1, '#8fa7b8');
  for (const x of [11, 14, 17]) S(x, 13, 1, 3, '#4a78ad');
  // the far side of the moon
  mail(38, 6, 25, '#d3d8e6', '#6a4a86');
  disc(S, 48, 13, 4, '#6a6f86');
  disc(S, 50, 12, 3, '#d3d8e6');
  // the snowman: a hat, a carrot, a puddle
  mail(69, 6, 26, '#e6eef0', '#b8322c');
  S(77, 8, 4, 2, INK);
  S(76, 10, 6, 1, INK);
  S(77, 11, 4, 3, '#ffffff');
  S(81, 12, 2, 1, '#e8842f');
  S(75, 14, 8, 4, '#ffffff');
  S(72, 18, 15, 2, '#a9cbd8');
  for (let n = 0; n < 9; n++) {
    const h = 9 + (h2(n, 7) % 6);
    S(6 + n * 7, 42 - h, 5, h, [PAPER, '#e6d6b2', '#d3e2e6', '#efd6c8'][n % 4]);
    S(8 + n * 7, 44 - h, 2, 2, ['#b8322c', '#3c6b3f', '#2f5f8a'][n % 3]);
  }
  openDoor(S, 80, 27, '#5b6b9a', '#ffe08a');
});

export const chapter019Assets: AssetDef[] = [uniformHook, postPoster, bigStamps, markChart, routeMap, postNotice, threadMap, letterShelf];
