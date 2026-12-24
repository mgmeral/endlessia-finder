/** Wall art of Chapter 22, Half a Carpet: the wool curtain (shut and open), samples, how to read a card, dye recipes, a window with a light on the hill. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const DARK = '#7a2036';
const LIGHT = '#efe0bd';

/** Heavy wool in wide folds with a woven border. */
const wool = (S: Pen, x: number, y: number, w: number, h: number) => {
  for (let k = 0; k < w; k++) S(x + k, y, 1, h, ['#2f4a55', '#3f6472', '#4a7684', '#4a7684', '#3f6472', '#35545f', '#2a424c'][k % 7]);
  for (let k = 0; k < w; k++) {
    S(x + k, y + h - 8, 1, 5, ['#8a2f36', '#b0483f', '#c25a48', '#c25a48', '#b0483f', '#9a3a3a', '#7a2830'][k % 7]);
    if (Math.floor(k / 2) % 3 === 0) S(x + k, y + h - 7, 1, 3, '#e8c676');
  }
};

/** The rod with rings the curtain hangs on, and the cord that goes to the loom. */
const rod = (S: Pen, w: number) => {
  S(0, 2, w, 2, BRASS);
  S(0, 4, w, 1, '#8a6a2a');
  for (const x of [0, w - 3]) S(x, 0, 3, 6, '#e0bd6a');
};

const woolCurtain = wall('woolCurtain', 60, 56, (S) => {
  rod(S, 60);
  wool(S, 5, 6, 50, 47);
  for (let k = 6; k < 54; k += 7) S(k, 4, 2, 3, '#e0bd6a');
  // the light under it
  S(6, 53, 48, 2, '#ffe9a8');
  S(10, 55, 40, 1, '#ffd873');
  // the cord runs along the wall to the loom
  S(0, 8, 5, 1, '#e8c676');
  S(3, 8, 1, 24, '#e8c676');
  S(2, 32, 3, 4, '#c25a48');
});

const pulledCurtain = wall('pulledCurtain', 60, 56, (S) => {
  rod(S, 60);
  wool(S, 0, 6, 9, 49);
  wool(S, 51, 6, 9, 49);
  for (const x of [0, 51]) S(x, 32, 9, 2, '#e8c676');
  for (let k = 0; k < 4; k++) for (const x of [1, 52]) S(x + k * 2, 4, 1, 3, '#e0bd6a');
});

/** Three framed samples; the frame of the flying carpet is empty. */
const sampleBoard = wall('sampleBoard', 46, 40, (S) => {
  const frame = (x: number, y: number, w: number, h: number) => {
    S(x, y, w, h, OAK_DARK);
    S(x + 1, y + 1, w - 2, h - 2, OAK_LIT);
    S(x + 2, y + 2, w - 4, h - 4, PAPER);
  };
  frame(0, 0, 21, 25);
  for (let v = 0; v < 15; v++) for (let u = 0; u < 13; u++) S(4 + u, 4 + v, 1, 1, (Math.abs(u - 6) + Math.abs((v % 8) - 4)) % 4 < 2 ? '#b8322c' : '#efe0bd');
  S(6, 21, 9, 1, '#8d8467');
  frame(25, 2, 21, 25);
  for (let v = 0; v < 15; v++) S(29, 6 + v, 13, 1, ['#2f6f8c', '#2f6f8c', '#e2a92f', '#efe0bd', '#e2a92f'][v % 5]);
  S(31, 23, 9, 1, '#8d8467');
  // the empty one: a nail, a lighter patch, a few threads on the edge
  frame(9, 27, 28, 13);
  S(13, 30, 20, 6, '#e6dcc2');
  S(22, 29, 1, 1, INK);
  S(16, 37, 14, 1, '#8d8467');
  S(34, 34, 5, 1, '#5b3f7a');
  S(38, 35, 1, 3, '#5b3f7a');
});

/** How two cards weave a row: a dark knot only where both have a hole. */
const cardChart = wall('cardChart', 92, 50, (S) => {
  S(1, 1, 91, 49, '#26403d');
  S(0, 0, 90, 48, PAPER);
  for (const x of [0, 87]) S(x, 0, 3, 2, '#c0392f');
  drawTextCentered(S, 0, 90, 4, tr('İKİ KART, BİR SIRA', 'TWO CARDS, ONE ROW'), '#b8322c');
  S(6, 11, 78, 1, INK);
  const [a, b] = [0b01101101, 0b11001110];
  const X = 17;
  const card = (y: number, row: number) => {
    S(X - 3, y, 62, 9, '#c9b78c');
    S(X - 2, y + 1, 60, 7, '#e6d6a6');
    for (let k = 0; k < 8; k++) if (row & (1 << k)) {
      S(X + 1 + k * 7, y + 2, 4, 5, INK);
      S(X + k * 7, y + 3, 6, 3, INK);
    }
  };
  card(14, a);
  card(25, b);
  for (let k = 0; k < 8; k++) {
    const both = a & b & (1 << k);
    // the needle goes through both, or stops
    if (both) S(X + 2 + k * 7, 34, 2, 5, '#3c7a4a');
    S(X + k * 7, 39, 6, 6, both ? DARK : LIGHT);
    S(X + k * 7, 45, 6, 1, '#8d8467');
  }
  S(7, 18, 4, 1, INK);
  S(7, 29, 4, 1, INK);
  S(7, 18, 1, 12, INK);
  S(5, 41, 5, 1, '#3c7a4a');
  S(8, 39, 1, 5, '#3c7a4a');
});

/** Dye recipes with stains; the last one is black. */
const dyeRecipes = wall('dyeRecipes', 52, 44, (S) => {
  S(0, 0, 52, 44, OAK_DARK);
  S(1, 1, 50, 42, OAK);
  const note = (x: number, y: number, w: number, c: string) => {
    S(x + 1, y + 1, w, 17, '#3a2214');
    S(x, y, w, 17, PAPER);
    S(x + w / 2 - 1, y - 1, 2, 2, '#c0392f');
    disc(S, x + 6, y + 8, 4, c);
    S(x + 9, y + 11, 2, 1, c);
    for (let k = 0; k < 3; k++) S(x + 13, y + 4 + k * 4, w - 16 - (k % 2) * 2, 1, '#6d6354');
  };
  note(3, 4, 22, '#e2a92f');
  note(27, 5, 22, '#8a4a2a');
  note(12, 24, 28, '#1f1a1c');
  for (const [x, y] of [[9, 26], [43, 28], [6, 36], [45, 37]]) disc(S, x, y, 1, '#2f6f8c');
});

/** Night outside; a hill with steps of water, and a small light on its way up. */
const hillWindow = wall('hillWindow', 56, 50, (S) => {
  S(0, 0, 56, 47, OAK_DARK);
  S(1, 1, 54, 45, OAK_LIT);
  S(4, 4, 48, 38, '#1c2746');
  S(4, 4, 48, 12, '#141d38');
  for (const [x, y] of [[9, 8], [17, 13], [26, 7], [12, 20], [45, 6]]) S(x, y, 1, 1, '#d9e2ee');
  // the hill climbs to the right; the water goes up it in steps
  for (let x = 0; x < 48; x++) S(4 + x, 40 - Math.floor(x * 0.52), 1, 2 + Math.floor(x * 0.52), '#0f2a2c');
  for (let n = 0; n < 5; n++) {
    const [x, y] = [6 + n * 9, 38 - n * 5];
    S(x, y, 9, 2, '#4f7f9a');
    S(x + 1, y, 6, 1, '#7fb0c4');
    S(x + 8, y - 4, 1, 6, '#c9b78c');
  }
  // the boat with its lamp on the third step
  for (let r = 5; r > 1; r -= 2) disc(S, 28, 22, r, r > 3 ? '#3a3a4c' : '#a8803f');
  S(27, 21, 3, 3, '#ffe9a8');
  S(24, 26, 8, 2, '#8a3f2a');
  S(25, 28, 6, 1, '#5f2a1c');
  S(29, 28, 3, 1, '#ffd873');
  // the bars and the sill
  S(35, 4, 1, 38, OAK_LIT);
  S(4, 32, 48, 1, OAK_LIT);
  S(0, 44, 56, 4, OAK_LIT);
  S(0, 48, 56, 2, OAK_DARK);
});

export const chapter022Assets: AssetDef[] = [woolCurtain, pulledCurtain, sampleBoard, cardChart, dyeRecipes, hillWindow];
