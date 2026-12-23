/** Wall art of Chapter 6, the Language of Light: the windows, charts and rocks of the lighthouse. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

/** Evening sea and sky through a window of w x h at (x, y); the beam of no lighthouse. */
function sea(S: Pen, x: number, y: number, w: number, h: number, seed: number) {
  const SKY = ['#3d4f73', '#566a8a', '#7d8ba0', '#b39c98', '#d9b28e'];
  const line = Math.round(h * 0.52);
  for (let r = 0; r < h; r++) S(x, y + r, w, 1, r < line ? SKY[Math.min(4, Math.floor((r / line) * 5))] : r % 3 === 0 ? '#3c6480' : '#2f5571');
  for (let n = 0; n < w / 7; n++) S(x + (h2(n, seed, 1) % (w - 6)), y + 2 + (h2(n, seed, 2) % (line - 4)), 5 + (h2(n, seed, 3) % 3), 1, 'rgba(255,240,225,0.3)');
  for (let n = 0; n < w / 4; n++) S(x + (h2(n, seed, 4) % (w - 4)), y + line + 1 + (h2(n, seed, 5) % (h - line - 2)), 3, 1, n % 3 ? '#4f7f9a' : '#a9c3cc');
}

/** A tall pane of the lamp room in its red iron frame: nothing but sea. */
const galleryGlass = wall('galleryGlass', 56, 44, (S) => {
  S(0, 0, 56, 44, '#8c2f2a');
  S(0, 0, 56, 1, '#b8534a');
  sea(S, 2, 2, 52, 40, 3);
  S(27, 2, 2, 40, '#8c2f2a');
  S(2, 21, 52, 1, '#8c2f2a');
  for (let k = 0; k < 9; k++) { S(7 + k, 16 - k, 2, 1, 'rgba(255,255,255,0.35)'); S(36 + k, 36 - k, 2, 1, 'rgba(255,255,255,0.28)'); }
});

/** The window of the keeper's house: small panes, a grey sea, a sill with a shell on it. */
const stormWindow = wall('stormWindow', 48, 34, (S) => {
  S(0, 0, 48, 34, '#4b4236');
  S(1, 1, 46, 1, '#75684f');
  sea(S, 3, 3, 42, 25, 9);
  // the steep rock on the shore
  for (let y = 0; y < 14; y++) S(32 - Math.floor(y * 0.5), 14 + y, 7 + y, 1, y % 4 === 1 ? '#5b6266' : '#474d52');
  for (const x of [16, 30]) S(x, 3, 2, 25, '#4b4236');
  S(3, 14, 42, 2, '#4b4236');
  for (const [x, y] of [[4, 24], [19, 25], [33, 23], [40, 9]]) S(x, y, 5, 3, 'rgba(235,240,240,0.45)');
  S(0, 28, 48, 6, '#75684f');
  S(0, 28, 48, 1, '#94866a');
  disc(S, 8, 27, 2, '#e8d8c4');
  S(7, 26, 1, 3, '#b98f7a');
});

/** The chart of call letters: a letter and its flashes, dots short and bars long. */
const callChart = wall('callChart', 52, 40, (S) => {
  S(0, 0, 52, 40, '#5b3d28');
  S(1, 1, 50, 38, '#efe6cf');
  S(1, 1, 50, 7, '#2e4a5c');
  drawTextCentered(S, 1, 50, 2, tr('HARFLER', 'LETTERS'), '#f3ecd8');
  const ROWS: readonly (readonly [string, string])[] = [['A', '.-'], ['D', '-..'], ['K', '-.-'], ['N', '-.'], ['R', '.-.'], ['S', '...'], ['T', '-'], ['U', '..-']];
  ROWS.forEach(([letter, code], n) => {
    const x = n < 4 ? 4 : 29;
    const y = 10 + (n % 4) * 7;
    drawText(S, x, y, letter, '#7a2f35');
    let c = x + 6;
    for (const s of code) {
      S(c, y + 1, s === '.' ? 2 : 5, 2, '#22282b');
      c += s === '.' ? 4 : 7;
    }
  });
  S(26, 10, 1, 27, '#cdbf9c');
});

/** The brass rule plate: three letters, then one long flash. */
const callRule = wall('callRule', 24, 30, (S) => {
  S(0, 0, 24, 30, '#7a5c24');
  S(1, 1, 22, 28, '#c9a14a');
  S(1, 1, 22, 1, '#e8cf86');
  for (const [x, y] of [[2, 2], [21, 2], [2, 27], [21, 27]]) S(x, y, 1, 1, '#5a4720');
  drawTextCentered(S, 1, 22, 4, tr('KURAL', 'RULE'), '#4a3714');
  S(4, 11, 16, 1, '#8f6c2a');
  for (const x of [4, 10, 16]) { S(x, 14, 4, 4, '#8f6c2a'); S(x + 1, 15, 2, 2, '#4a3714'); }
  S(11, 20, 2, 2, '#4a3714');
  S(4, 24, 16, 2, '#fff2c0');
  S(4, 26, 16, 1, '#8f6c2a');
});

/** The board of keepers: four years, the same two letters in four different hands. */
const keeperBoard = wall('keeperBoard', 50, 38, (S) => {
  S(0, 0, 50, 38, '#3b2a1c');
  S(1, 1, 48, 36, '#6b4a2f');
  S(2, 2, 46, 7, '#c9a14a');
  drawTextCentered(S, 2, 46, 3, tr('BEKÇİLER', 'KEEPERS'), '#3b2a1c');
  ['1911', '1934', '1958', '1987'].forEach((year, n) => {
    const y = 11 + n * 6.5;
    drawText(S, 5, Math.floor(y), year, '#e8dcc0');
    S(23, Math.floor(y) + 5, 22, 1, '#4f3521');
  });
  const ink = '#f4ead0';
  // upright and square
  drawText(S, 28, 11, 'E.V.', ink);
  // leaning
  for (const [x, y, w] of [[31, 17, 4], [30, 19, 3], [29, 21, 4], [31, 18, 1], [30, 20, 1]]) S(x, y, w, 1, ink);
  for (let k = 0; k < 4; k++) { S(37 + Math.floor(k / 2), 17 + k, 1, 1, ink); S(42 - Math.floor(k / 1.4), 17 + k, 1, 1, ink); }
  S(39, 21, 1, 1, ink);
  // round and small
  for (const [x, y, w] of [[31, 24, 3], [30, 25, 1], [31, 26, 2], [30, 27, 1], [31, 28, 3], [37, 25, 1], [37, 26, 1], [38, 27, 1], [39, 26, 1], [39, 25, 1]]) S(x, y, w, 1, ink);
  // large and sharp
  for (const [x, y, w] of [[28, 30, 6], [28, 31, 1], [28, 32, 5], [28, 33, 1], [28, 34, 6], [37, 30, 1], [38, 31, 1], [39, 32, 1], [40, 33, 1], [41, 32, 1], [42, 31, 1], [43, 30, 1]]) S(x, y, w, 1, ink);
});

/** A brass barometer, its needle stuck at the far left: storm. */
const barometer = wall('barometer', 17, 26, (S) => {
  disc(S, 8, 8, 8, '#7a5c24');
  disc(S, 8, 8, 7, '#c9a14a');
  disc(S, 8, 8, 5, '#f3ecd8');
  for (const [x, y] of [[8, 4], [4, 8], [12, 8], [5, 5], [11, 5]]) S(x, y, 1, 1, '#5d6470');
  S(5, 10, 2, 1, '#22282b');
  S(6, 9, 2, 1, '#22282b');
  disc(S, 8, 8, 1, '#a83232');
  S(6, 16, 5, 10, '#5b3d28');
  S(8, 17, 1, 8, '#e3574a');
});

/** Yellow oilskins and a sou'wester on their pegs. */
const oilskins = wall('oilskins', 30, 42, (S) => {
  S(0, 3, 30, 3, '#5b4531');
  S(0, 3, 30, 1, '#7d6248');
  const C = '#d9a92f';
  for (let y = 0; y < 30; y++) {
    const w = y < 5 ? 6 + y * 1.6 : 14 + y * 0.12;
    const x = Math.round(11 - w / 2);
    S(x, 8 + y, Math.round(w), 1, y > 27 ? '#b0861f' : C);
    S(x, 8 + y, 1, 1, '#b0861f');
  }
  for (let y = 0; y < 17; y++) { S(3 - Math.floor(y / 8), 13 + y, 3, 1, '#c7982a'); S(16 + Math.floor(y / 8), 13 + y, 3, 1, '#c7982a'); }
  S(11, 12, 1, 25, '#8a6817');
  for (let k = 0; k < 4; k++) S(12, 15 + k * 5, 2, 1, '#5a4720');
  S(9, 5, 4, 4, '#3a3f3c');
  S(8, 10, 6, 5, '#f3ecd8');
  S(9, 11, 4, 1, '#7d8590');
  S(9, 13, 3, 1, '#7d8590');
  // the hat
  S(22, 5, 2, 4, '#3a3f3c');
  for (let y = 0; y < 5; y++) S(22 - y, 8 + y, 3 + y * 2, 1, C);
  S(17, 13, 13, 2, '#b0861f');
  S(19, 15, 10, 1, '#8a6817');
});

/** The slate switchboard: two dials, a row of knife switches; the one named LAMP is on. */
const switchBoard = wall('switchBoard', 58, 38, (S) => {
  S(0, 0, 58, 38, '#2b2f31');
  S(1, 1, 56, 36, '#4a5054');
  S(1, 1, 56, 1, '#6c757a');
  for (const cx of [10, 47]) {
    disc(S, cx, 10, 7, '#c9a14a');
    disc(S, cx, 10, 6, '#f3ecd8');
    S(cx - 4, 7, 1, 1, '#22282b'); S(cx + 4, 7, 1, 1, '#22282b'); S(cx, 5, 1, 1, '#22282b');
    for (let k = 0; k < 4; k++) S(cx - (cx < 20 ? k : -k), 11 - k, 1, 1, '#a83232');
  }
  drawTextCentered(S, 19, 20, 7, tr('FENER', 'LAMP'), '#f3ecd8');
  S(28, 13, 1, 4, '#f3ecd8');
  S(26, 15, 5, 1, '#f3ecd8');
  for (let n = 0; n < 5; n++) {
    const x = 5 + n * 11;
    const on = n === 2;
    S(x, 20, 5, 14, '#22282b');
    S(x, 20, 5, 1, '#6c757a');
    S(x + 1, on ? 21 : 27, 3, 6, '#c9713f');
    S(x + 1, on ? 21 : 32, 3, 2, on ? '#f3ecd8' : '#8a4a28');
    if (on) S(x + 6, 21, 2, 2, '#8fe08a');
  }
});

/** Weathered stone: broken faces with a lit edge and a dark one. `skip` leaves pixels open. */
function stone(S: Pen, w: number, h: number, seed: number, tones: readonly string[], skip?: (x: number, y: number) => boolean) {
  const G = 13;
  const cell = (cx: number, cy: number) => ({ x: cx * G + (h2(cx, cy, seed) % G), y: cy * G + (h2(cx, cy, seed + 1) % G), t: h2(cx, cy, seed + 2) % 4 });
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (skip?.(x, y)) continue;
      let best = 1e9;
      let second = 1e9;
      let at = cell(0, 0);
      const cx = Math.floor(x / G);
      const cy = Math.floor(y / G);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const c = cell(cx + a, cy + b);
        const d = Math.abs(c.x - x) * 0.8 + Math.abs(c.y - y);
        if (d < best) { second = best; best = d; at = c; } else if (d < second) second = d;
      }
      const edge = second - best < 1.6;
      S(x, y, 1, 1, edge ? (y < at.y ? tones[4] : tones[5]) : h2(x, y, seed) % 13 === 0 ? tones[5] : tones[at.t]);
    }
}

/** The rock on the shore: a straight door line in it; `open`: the slab has slid aside from the gap. */
const rockFace = wall('rockFace', 248, 55, (S, p) => {
  const TONES = ['#7b8184', '#73797c', '#6a7073', '#82878a', '#969b9c', '#565c60'];
  // the gap: 32 px wide from the 54th step of this art, 40 px high
  const gap = (x: number, y: number) => !!p.open && x >= 108 && x < 140 && y >= 15;
  stone(S, 248, 55, 5, TONES, gap);
  // grass and weed on the crest, salt line at the foot
  for (let x = 0; x < 248; x++) {
    const g = 1 + (h2(x >> 1, 3) % 4);
    S(x, 0, 1, g, x % 3 ? '#5f7a3c' : '#769248');
    if (!gap(x, 50) && h2(x >> 2, 8) % 3) S(x, 52 + (h2(x >> 2, 9) % 2), 1, 2, '#8f9a7a');
  }
  if (p.open) {
    // the slab stands beside the gap, its edge lit
    S(140, 14, 3, 41, '#a4a9aa');
    S(143, 14, 28, 1, '#a4a9aa');
    S(171, 14, 1, 41, '#4a5054');
    S(105, 13, 38, 2, '#4a5054');
    S(106, 15, 2, 40, '#4a5054');
    return;
  }
  for (const [x, w] of [[107, 1], [140, 1]]) S(x, 14, w, 41, '#3f4549');
  S(107, 14, 34, 1, '#3f4549');
  S(108, 15, 1, 40, '#989d9e');
  S(108, 15, 32, 1, '#989d9e');
});

/** Cave wall with old ships scratched into it. `v`: which ones, the older the fainter. */
const caveWall = wall('caveWall', 124, 52, (S, p) => {
  const v = Number(p.v ?? 0);
  stone(S, 124, 52, 21 + v, ['#5f666b', '#575e63', '#50565b', '#666d71', '#7a8185', '#3f4549']);
  const ship = (x: number, y: number, sails: number, c: string) => {
    for (let k = 0; k < 4; k++) S(x + k, y + k, 26 - k * 2, 1, c);
    for (let s = 0; s < sails; s++) {
      const m = x + 7 + s * (sails > 1 ? 11 : 6);
      S(m, y - 16, 1, 16, c);
      for (let k = 0; k < 11; k++) S(m + 2, y - 14 + k, 1 + Math.floor(k * 0.6), 1, c);
    }
    S(x - 4, y + 6, 9, 1, c);
    S(x + 9, y + 7, 9, 1, c);
    S(x + 21, y + 6, 9, 1, c);
  };
  const ink = ['#c9cfd0', '#a4abad', '#868d90'];
  ship(16, 28, 2, ink[v]);
  if (v !== 2) ship(70, 32, 1, ink[Math.min(2, v + 1)]);
  // a small lighthouse with its rays
  if (v === 0) {
    S(102, 16, 3, 20, ink[0]);
    S(101, 14, 5, 2, ink[0]);
    for (let k = 0; k < 4; k++) { S(96 - k * 2, 14 - k, 2, 1, ink[0]); S(109 + k * 2, 14 - k, 2, 1, ink[0]); }
  }
});

export const chapter006Assets: AssetDef[] = [galleryGlass, stormWindow, callChart, callRule, keeperBoard, barometer, oilskins, switchBoard, rockFace, caveWall];
