/** Wall art of Chapter 14, the Unprinted Issue: the rule of letters, the page that is a door, the board of the search and the only copy. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { openDoor } from './chapter011';
import { disc, wall, type Pen } from './kit';

const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const PAPER = '#efe6cc';
const INK = '#2f2a26';
const GREY = '#8a8474';

/** Lines of small print in a box: `gap` px from one to the next, the last word of some lines missing. */
function columns(S: Pen, x: number, y: number, w: number, h: number, n: number, seed: number) {
  const cw = Math.floor((w - (n - 1) * 2) / n);
  for (let c = 0; c < n; c++) for (let q = 0; q < h; q += 2) S(x + c * (cw + 2), y + q, cw - (h2(c, q, seed) % 4 === 0 ? 2 + (h2(q, c, seed) % 3) : 0), 1, GREY);
}

/** The name of the paper, in two lines as wide as the page allows. */
function masthead(S: Pen, x: number, w: number, y: number, c = INK) {
  drawTextCentered(S, x, w, y, tr('GECE', 'THE NIGHT'), c);
  drawTextCentered(S, x, w, y + 6, tr('POSTASI', 'POST'), c);
}

/** A straight pencil or thread line. */
function line(S: Pen, x0: number, y0: number, x1: number, y1: number, c: string) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let k = 0; k <= n; k++) S(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), 1, 1, c);
}

/** Three groups of letters and a bar for each: narrow, middle, wide. */
const widthChart = wall('widthChart', 66, 48, (S) => {
  S(0, 0, 66, 48, OAK_DARK);
  S(1, 1, 64, 46, OAK_LIT);
  S(3, 3, 60, 42, PAPER);
  S(3, 3, 60, 9, INK);
  drawTextCentered(S, 3, 60, 5, tr('HARFLER', 'LETTERS'), '#f3ecd8');
  const rows: [string, number, number, string][] = [['EFLST', 15, 6, '#7a2f35'], ['ABCDH', 25, 10, '#39566b'], ['GMO', 35, 15, '#5b6a35']];
  for (const [t, y, w, c] of rows) {
    drawText(S, 7, y, t, INK);
    S(37, y + 1, w, 3, c);
    S(36, y, 1, 5, INK);
    S(37 + w, y, 1, 5, INK);
    if (y < 35) S(6, y + 7, 54, 1, '#d2c6a4');
  }
});

/** What was to be read the next morning. */
const tomorrowPoster = wall('tomorrowPoster', 46, 46, (S) => {
  S(0, 0, 46, 46, '#2b1c12');
  S(1, 1, 44, 44, '#e9d9ae');
  S(2, 2, 42, 14, '#8c2f2a');
  const big = tr('2', '1') === '2';
  drawTextCentered(S, 2, 42, big ? 4 : 6, tr('YARIN', 'TOMORROW'), '#fff3d2', big ? 2 : 1);
  // a door ajar and the light behind it
  S(13, 19, 20, 24, INK);
  S(15, 21, 16, 22, '#f3c04c');
  S(27, 21, 4, 22, '#ffe9a0');
  for (let k = 0; k < 10; k++) S(15 + k, 21 + Math.floor(k / 3), 1, 22 - Math.floor(k / 3), k === 9 ? '#23160d' : '#5b3a22');
  S(22, 33, 1, 2, BRASS);
  for (const [x, y] of [[4, 22], [4, 30], [4, 38], [36, 22], [36, 30], [36, 38]]) S(x + 1, y, 5, 2, '#b79f68');
  drawText(S, 35, 27, '?', '#8c2f2a');
  drawText(S, 8, 27, '?', '#8c2f2a');
});

/** The last front page, as tall as a door and pasted over one: the end of its headline is empty. */
const frontPage = wall('frontPage', 44, 44, (S) => {
  S(0, 0, 44, 44, '#5a5a50');
  S(1, 0, 42, 44, PAPER);
  S(1, 0, 42, 1, '#fffaf0');
  masthead(S, 1, 42, 2);
  S(3, 14, 38, 1, INK);
  drawText(S, 3, 16, tr('KURAN:', 'BUILDER:'), INK);
  // the place of the name: nothing in it but its edge
  S(3, 22, 38, 6, '#fffdf4');
  for (let x = 3; x < 41; x += 3) {
    S(x, 22, 2, 1, '#8c2f2a');
    S(x, 27, 2, 1, '#8c2f2a');
  }
  S(3, 22, 1, 6, '#8c2f2a');
  S(40, 22, 1, 6, '#8c2f2a');
  columns(S, 3, 30, 38, 14, 3, 2);
  S(16, 30, 12, 14, PAPER);
  openDoor(S, 17, 30, INK, '#d9c892');
  // the edge has come loose, and it is dark behind
  S(42, 6, 1, 38, '#b3a988');
  S(43, 8, 1, 36, '#14130f');
  S(41, 40, 2, 4, '#14130f');
  S(40, 42, 1, 2, '#14130f');
});

/** Proofs on a wire, held with pegs; `v` moves them. */
const sheetLine = wall('sheetLine', 72, 34, (S, p) => {
  const v = Number(p.v ?? 0);
  for (let x = 0; x < 72; x++) S(x, 1 + Math.round(Math.sin((x / 71) * Math.PI) * 2), 1, 1, '#2c302c');
  for (let k = 0; k < 4; k++) {
    const x = 2 + k * 18;
    const y = 3 + (h2(k, v) % 2);
    const h = 27 + (h2(k, v, 3) % 3);
    S(x + 1, y + 1, 14, h, '#6c7068');
    S(x, y, 14, h, k % 2 ? '#f2ead3' : PAPER);
    S(x + 2, y + 3, 10, 2, INK);
    S(x + 2, y + 7, 6, 2, INK);
    S(x + 9, y + 7, 3, 2, '#fffdf4');
    columns(S, x + 2, y + 11, 10, h - 13, 2, k + v * 7);
    for (const q of [2, 11]) S(x + q, y - 3, 1, 5, '#b98a4e');
  }
});

/** The board of the search: sketches, receipts, a map, and every thread runs to a question mark. */
const caseBoard = wall('caseBoard', 78, 46, (S) => {
  S(0, 0, 78, 46, OAK_DARK);
  S(1, 1, 76, 44, OAK);
  S(3, 3, 72, 40, '#b88a58');
  for (let k = 0; k < 90; k++) S(3 + (h2(k, 1) % 72), 3 + (h2(k, 2) % 40), 1, 1, k % 2 ? '#a57847' : '#c99b68');
  const card = (x: number, y: number, w: number, h: number, c: string) => {
    S(x + 1, y + 1, w, h, '#8a6238');
    S(x, y, w, h, c);
  };
  // a lamp, a stair, pencils, a map, a moon, a tower
  card(6, 6, 14, 12, PAPER);
  S(12, 8, 2, 3, '#e0922e');
  S(10, 11, 6, 4, '#5b6570');
  card(7, 27, 15, 12, '#dfe6e8');
  for (let k = 0; k < 5; k++) S(9 + k * 2, 36 - k * 2, 3, 1, '#39566b');
  card(27, 30, 12, 10, PAPER);
  for (let k = 0; k < 3; k++) S(29, 32 + k * 2, 8, 1, ['#c0392b', '#d9a733', '#39566b'][k]);
  card(56, 5, 16, 13, '#dfe9d8');
  line(S, 58, 15, 64, 9, '#5b6a35');
  line(S, 64, 9, 70, 13, '#5b6a35');
  S(66, 8, 2, 2, '#8c2f2a');
  card(58, 27, 14, 13, '#2c3550');
  disc(S, 65, 33, 3, '#efe6cc');
  disc(S, 67, 32, 2, '#2c3550');
  card(27, 5, 11, 12, PAPER);
  S(31, 7, 3, 8, '#5b6570');
  S(30, 6, 5, 1, '#5b6570');
  for (const [x, y] of [[13, 7], [14, 28], [33, 31], [64, 6], [65, 28], [32, 6]]) {
    line(S, x, y, 47, 22, '#b3261e');
    S(x, y, 2, 2, '#e85a4a');
  }
  card(41, 15, 13, 14, '#fffdf4');
  for (const [x, y, w, h] of [[45, 18, 5, 1], [50, 19, 1, 3], [47, 22, 3, 1], [47, 23, 1, 2], [47, 26, 1, 1]]) S(x, y, w, h, '#8c2f2a');
  S(47, 15, 2, 2, '#e85a4a');
});

/** Tall window of a workshop at night, two panes lit by the street. */
const hallWindow = wall('hallWindow', 40, 38, (S) => {
  S(0, 0, 40, 38, '#23282b');
  for (let y = 2; y < 36; y++) S(2, y, 36, 1, y < 14 ? '#1b2542' : y < 26 ? '#25335a' : '#33466f');
  for (let k = 0; k < 14; k++) S(3 + (h2(k, 7) % 34), 3 + (h2(k, 8) % 18), 1, 1, k % 3 ? '#8fa3cf' : '#f4f1d8');
  // roofs over the way
  for (const [x, w, h] of [[2, 9, 9], [11, 6, 13], [17, 11, 7], [28, 10, 11]]) S(x, 36 - h, w, h, '#151b2b');
  for (const [x, y] of [[13, 26], [14, 30], [31, 28], [5, 30]]) S(x, y, 2, 2, '#f3c04c');
  for (const x of [10, 19, 28]) S(x, 2, 1, 34, '#23282b');
  for (const y of [12, 24]) S(2, y, 36, 1, '#23282b');
  S(0, 0, 40, 1, '#59636a');
  S(0, 36, 40, 2, '#59636a');
});

/** Pigeonholes for the newspaper boys; two rolled papers were never fetched. */
const deliveryRack = wall('deliveryRack', 60, 42, (S) => {
  S(0, 0, 60, 42, OAK_DARK);
  S(1, 1, 58, 40, OAK);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 5; c++) {
      const x = 3 + c * 11;
      const y = 3 + r * 13;
      S(x, y, 10, 10, '#24160c');
      S(x, y, 10, 1, '#160d06');
      S(x + 2, y + 10, 6, 2, BRASS);
      if (h2(r, c, 5) % 3 === 0) {
        disc(S, x + 4, y + 6, 3, PAPER);
        disc(S, x + 4, y + 6, 1, GREY);
      }
    }
});

/** The proof of that night, framed: the headline with the name of a star. */
const lastCopy = wall('lastCopy', 48, 52, (S, p) => {
  S(0, 0, 48, 52, '#17181c');
  S(1, 1, 46, 50, '#b8903f');
  S(2, 2, 44, 48, '#17181c');
  S(3, 3, 42, 46, '#f6efda');
  masthead(S, 3, 42, 5);
  S(5, 17, 38, 1, INK);
  drawTextCentered(S, 3, 42, 19, tr('KURAN:', 'BUILDER:'), '#6b6557');
  S(5, 26, 38, 9, '#8c2f2a');
  drawTextCentered(S, 3, 42, 28, String(p.word ?? ''), '#fff3d2');
  columns(S, 5, 37, 12, 11, 1, 1);
  columns(S, 32, 37, 11, 11, 1, 4);
  openDoor(S, 19, 36, INK, '#f3c04c');
});

/** Three pages with a date and nothing else. */
const blankPages = wall('blankPages', 66, 40, (S) => {
  for (let k = 0; k < 3; k++) {
    const x = k * 23;
    S(x, 0, 20, 40, '#17181c');
    S(x + 1, 1, 18, 38, '#fffdf4');
    drawText(S, x + 9, 4, String(k + 1), INK);
    S(x + 4, 11, 12, 1, INK);
    S(x + 4, 13, 12, 1, '#cfc8b4');
  }
});

export const chapter014Assets: AssetDef[] = [widthChart, tomorrowPoster, frontPage, sheetLine, caseBoard, hallWindow, deliveryRack, lastCopy, blankPages];
