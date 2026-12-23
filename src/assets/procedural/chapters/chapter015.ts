/** Wall art of Chapter 15, the Erased Stop: the track beside the platform, the two line plans, and the walls of the carriage. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { openDoor } from './chapter011';
import { disc, wall, type Pen } from './kit';

const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const PAPER = '#efe6cc';
const INK = '#2f2a26';
const DARK = '#14181b';
/** The colours of the four lines on the plans. */
const LINES = ['#2f6fa8', '#c0392b', '#3f8a55', '#b9812a'];

/** The far wall of the tunnel and the rails in front of it, `w` px of it. */
function tunnelSide(S: Pen, w: number, seed: number) {
  S(0, 0, w, 46, '#dfe5df');
  S(0, 3, w, 1, '#7f8c87');
  S(0, 4, w, 42, '#22292d');
  for (let y = 5; y < 34; y++) S(0, y, w, 1, y < 12 ? '#1b2125' : y < 24 ? '#232b30' : '#1d2428');
  for (let x = (seed * 7) % 13; x < w; x += 13) {
    S(x, 5, 1, 29, '#2f3a40');
    S(x + 1, 5, 1, 29, '#171c1f');
  }
  // cables on their hooks
  for (const [y, c] of [[13, '#0d1012'], [15, '#465158'], [18, '#0d1012']] as const) for (let x = 0; x < w; x++) S(x, y + Math.round(Math.sin(((x + seed * 9) / 26) * Math.PI * 2) * 0.8), 1, 1, c);
  // the bed: sleepers, stones, two rails
  S(0, 34, w, 12, '#2b2927');
  for (let x = 2; x < w; x += 9) S(x, 36, 5, 8, '#3d3026');
  for (let k = 0; k < w; k++) S(h2(k, seed, 1) % w, 35 + (h2(k, seed, 2) % 10), 1, 1, k % 2 ? '#55524e' : '#403d3a');
  for (const y of [37, 42]) {
    S(0, y, w, 1, '#b9c2c7');
    S(0, y + 1, w, 1, '#5b4a3e');
  }
}

/** Track beside the platform; `train`: the side of the lit carriage stands there. */
const trackBay = wall('trackBay', 104, 46, (S, p) => {
  const v = Number(p.v ?? 0);
  tunnelSide(S, 104, v);
  if (!p.train) return;
  S(0, 5, 104, 39, '#e9dfc3');
  S(0, 5, 104, 2, '#b7ab8c');
  S(0, 26, 104, 18, '#2f5d4f');
  S(0, 26, 104, 1, BRASS);
  S(0, 41, 104, 3, '#1d3a31');
  S(0, 44, 104, 2, DARK);
  for (let k = 0; k < 5; k++) {
    const x = 4 + k * 20;
    S(x, 9, 16, 14, '#8a6a3c');
    S(x + 1, 10, 14, 12, '#ffd98a');
    S(x + 1, 10, 14, 3, '#fff0bf');
    // the backs of the seats, a strap
    S(x + 1, 18, 14, 4, '#5e8a70');
    S(x + 4 + (k % 3) * 3, 10, 1, 4, OAK);
    S(x + 3 + (k % 3) * 3, 14, 3, 1, OAK);
    S(x + 8, 9, 1, 14, '#8a6a3c');
  }
  // a small door ajar instead of a number
  openDoor(S, v ? 46 : 47, 28, '#e9dfc3', '#ffd98a');
});

/** The place where the door of the train will be: nothing but the empty track, two white marks on the edge. */
const trackGap = wall('trackGap', 40, 46, (S) => {
  tunnelSide(S, 40, 3);
  for (const x of [3, 33]) {
    S(x, 0, 4, 3, '#f1c40f');
    S(x + 1, 0, 2, 3, INK);
  }
  // a niche in the far wall, deeper than the rest
  for (let y = 0; y < 26; y++) {
    const w = y < 6 ? 6 + y : 12;
    S(20 - w, 8 + y, w * 2, 1, '#0b0d0f');
  }
  S(19, 12, 2, 3, '#e0922e');
  S(18, 15, 4, 1, '#7a4a18');
});

/** Plan of the lines in a frame. `old`: four of them from one ring; else three, and an arrow that points at nothing. */
const lineMap = wall('lineMap', 64, 44, (S, p) => {
  const old = !!p.old;
  S(0, 0, 64, 44, old ? OAK_DARK : '#2c3438');
  S(1, 1, 62, 42, old ? OAK_LIT : '#8b979c');
  S(3, 3, 58, 38, old ? '#dcc99c' : '#f4f3ea');
  if (old) for (let k = 0; k < 60; k++) S(3 + (h2(k, 3) % 58), 3 + (h2(k, 4) % 38), 1 + (k % 2), 1, k % 3 ? '#d2bd8c' : '#c7b07c');
  S(3, 3, 58, 8, old ? '#5b3a22' : '#2f6fa8');
  drawTextCentered(S, 3, 58, 5, old ? '1932' : '1938', '#fff6dc');
  const at = (k: number): [number, number] => [[10, 16], [54, 16], [10, 36], [54, 36]][k] as [number, number];
  LINES.forEach((c, k) => {
    if (!old && k === 1) return;
    const [x, y] = at(k);
    const n = 22;
    for (let q = 0; q <= n; q++) {
      const t = q / n;
      // away from the ring level first, then slanting to the terminus
      const px = 32 + (x - 32) * t;
      const py = 26 + (y - 26) * Math.max(0, Math.min(1, (t - 0.25) * 2));
      if (!old && t < 0.2) continue;
      S(Math.round(px) - 1, Math.round(py), 2, 2, c);
    }
    for (const t of [0.55, 0.8]) S(Math.round(32 + (x - 32) * t), Math.round(26 + (y - 26) * Math.max(0, Math.min(1, (t - 0.25) * 2))), 1, 1, '#ffffff');
    S(x - 2, y - 1, 5, 5, INK);
    S(x - 1, y, 3, 3, '#ffffff');
  });
  if (old) {
    disc(S, 32, 27, 4, INK);
    disc(S, 32, 27, 2, '#fffdf4');
  } else {
    // "you are here": the arrow, and the clean spot under it
    disc(S, 32, 27, 4, '#ffffff');
    S(31, 14, 3, 6, '#c0392b');
    S(29, 19, 7, 1, '#c0392b');
    S(30, 20, 5, 1, '#c0392b');
    S(31, 21, 3, 1, '#c0392b');
    S(32, 22, 1, 1, '#c0392b');
  }
});

/** The way up to the street, walled up with bricks of another colour. */
const brickedExit = wall('brickedExit', 52, 50, (S) => {
  S(0, 0, 52, 50, '#e6e2d2');
  S(1, 1, 50, 49, '#9aa39a');
  S(4, 1, 44, 9, '#1f4e79');
  S(4, 1, 44, 1, '#dfe6e8');
  S(4, 9, 44, 1, '#dfe6e8');
  drawTextCentered(S, 4, 44, 3, tr('ÇIKIŞ', 'WAY OUT'), '#ffffff');
  S(4, 12, 44, 38, '#59463a');
  for (let r = 0; r < 10; r++)
    for (let x = r % 2 ? -4 : 0; x < 44; x += 8) {
      const a = Math.max(0, x);
      const e = Math.min(44, x + 7);
      if (e > a) S(4 + a, 12 + r * 4, e - a, 3, ['#9c5542', '#8a4a3a', '#a9604a', '#94503f'][h2(r, x, 3) % 4]);
    }
  // the last brick was pushed in crooked, somebody drew a stair in chalk
  S(29, 28, 7, 3, '#6e3a2d');
  for (let k = 0; k < 5; k++) {
    S(11 + k * 3, 42 - k * 3, 4, 1, '#efe6dc');
    S(14 + k * 3, 39 - k * 3, 1, 3, '#efe6dc');
  }
});

/** Name board of the stop, its letters scraped off; a small open door in pencil. */
const nameSign = wall('nameSign', 70, 24, (S) => {
  S(0, 0, 70, 24, '#dfe6e8');
  S(1, 1, 68, 22, '#1f4e79');
  S(3, 3, 64, 1, '#dfe6e8');
  S(3, 20, 64, 1, '#dfe6e8');
  // what the scraper left
  S(6, 7, 42, 10, '#8c9aa3');
  for (let k = 0; k < 90; k++) {
    const x = 6 + (h2(k, 5) % 38);
    const y = 6 + (h2(k, 6) % 11);
    S(x, y, 2 + (h2(k, 7) % 5), 1, ['#b9c3c8', '#6d7d88', '#a34f2e', '#d8dfe2'][h2(k, 8) % 4]);
  }
  S(52, 5, 14, 15, PAPER);
  openDoor(S, 54, 6, INK, '#d9c892');
});

/** Enamel board: a switch set straight, a switch set crossed, and the way the train runs. */
const leverRule = wall('leverRule', 76, 44, (S) => {
  S(0, 0, 76, 44, '#1f3f38');
  S(1, 1, 74, 42, '#f3f1e2');
  S(2, 2, 72, 40, '#2f5d4f');
  S(37, 4, 1, 26, '#9fb8ad');
  drawTextCentered(S, 3, 34, 5, tr('DÜZ', 'STRAIGHT'), '#fff6dc');
  drawTextCentered(S, 39, 34, 5, tr('ÇAPRAZ', 'CROSSED'), '#fff6dc');
  for (const y of [15, 25]) {
    S(6, y, 28, 2, '#f0d68a');
    S(42, y, 8, 2, '#f0d68a');
    S(62, y, 8, 2, '#f0d68a');
  }
  for (let q = 0; q <= 12; q++) {
    S(50 + q, 15 + Math.round((q * 10) / 12), 2, 2, '#f0d68a');
    S(50 + q, 25 - Math.round((q * 10) / 12), 2, 2, '#f0d68a');
  }
  for (const [x, y] of [[18, 19], [55, 19]]) {
    disc(S, x + 1, y + 1, 3, BRASS);
    disc(S, x + 1, y + 1, 1, '#fff3c8');
  }
  // from left to right
  S(14, 35, 44, 2, '#ffffff');
  for (let q = 0; q < 4; q++) S(58 + q, 33 + q, 1, 6 - q * 2, '#ffffff');
});

/** Mouth of the tunnel over the rails; far inside two red lamps, unless the train is `gone`. */
const tunnelMouth = wall('tunnelMouth', 64, 50, (S, p) => {
  for (let y = 0; y < 50; y++) {
    const w = y < 26 ? Math.round(Math.sqrt(26 * 26 - (26 - y) * (26 - y))) + 6 : 32;
    S(32 - w, y, w * 2, 1, '#8d8578');
    for (let k = 0; k < 2; k++) if ((y + k * 3) % 6 < 1) S(k ? 32 + w - 6 : 32 - w, y, 6, 1, '#5e574c');
    const q = y < 28 ? (y < 5 ? 0 : Math.round(Math.sqrt(23 * 23 - (28 - y) * (28 - y)))) + 3 : 26;
    if (y > 4) S(32 - q, y, q * 2, 1, y < 20 ? '#0f1316' : '#0b0e10');
  }
  // rings that get smaller, rails that run together
  for (const [r, c] of [[19, '#1c2226'], [13, '#161b1e'], [8, '#12171a']] as const)
    for (let a = 0; a <= 40; a++) {
      const t = Math.PI * (a / 40);
      S(Math.round(32 - Math.cos(t) * r), Math.round(30 - Math.sin(t) * r), 1, 1, c);
    }
  for (let y = 30; y < 50; y++) {
    const w = 2 + (y - 30) * 0.95;
    S(Math.round(32 - w), y, 1, 1, '#9aa4a9');
    S(Math.round(32 + w), y, 1, 1, '#9aa4a9');
    if (y % 3 === 0) S(Math.round(32 - w), y, Math.round(w * 2), 1, '#2f2822');
  }
  if (p.gone) return;
  for (const x of [28, 35]) {
    S(x - 1, 26, 4, 4, '#5a1712');
    S(x, 27, 2, 2, '#ff5a45');
  }
});

/** Window of the carriage: the black tunnel, in it the reflection of a lamp. */
const carWindow = wall('carWindow', 50, 22, (S) => {
  S(0, 0, 50, 22, OAK_DARK);
  S(1, 1, 48, 20, OAK_LIT);
  S(3, 3, 44, 16, DARK);
  S(3, 3, 44, 5, '#1d2428');
  for (let x = 5; x < 46; x += 8) S(x, 3, 1, 16, '#22292d');
  S(3, 11, 44, 1, '#2e373c');
  disc(S, 13, 9, 3, '#6b5426');
  disc(S, 13, 9, 1, '#ffd98a');
  S(24, 1, 2, 20, OAK_LIT);
  for (let q = 0; q < 9; q++) S(37 + q, 17 - q, 1, 2, '#3b474d');
  S(1, 20, 48, 1, BRASS);
});

/** All stops of the line in a row; between two of them one was drawn back in by hand. */
const stripMap = wall('stripMap', 176, 16, (S) => {
  S(0, 0, 176, 16, OAK_DARK);
  S(1, 1, 174, 14, PAPER);
  S(6, 9, 164, 2, '#2f6fa8');
  for (let k = 0; k < 10; k++) {
    const x = 8 + k * 17.6;
    S(Math.round(x) - 1, 7, 5, 5, INK);
    S(Math.round(x), 8, 3, 3, '#ffffff');
    S(Math.round(x) - 3, 3, 9 - (h2(k, 2) % 4), 1, '#8a8474');
    S(Math.round(x) - 3, 5, 6 - (h2(k, 3) % 3), 1, '#b3ab97');
  }
  S(82, 1, 13, 14, '#fff3c8');
  openDoor(S, 83, 2, INK, '#f3c04c');
});

/** The end of the carriage: its last door with a window, behind it the rails and, far away, a small light. */
const rearWindow = wall('rearWindow', 60, 52, (S) => {
  S(0, 0, 60, 52, OAK_DARK);
  S(1, 1, 58, 51, OAK);
  S(6, 3, 48, 49, OAK_LIT);
  S(7, 4, 46, 48, OAK);
  S(10, 7, 40, 28, BRASS);
  S(11, 8, 38, 26, '#0b0e10');
  for (const [r, c] of [[15, '#1c2226'], [10, '#1a2024'], [6, '#22292d']] as const)
    for (let a = 0; a <= 44; a++) {
      const t = Math.PI * (a / 44);
      const [x, y] = [Math.round(30 - Math.cos(t) * r * 1.15), Math.round(23 - Math.sin(t) * r)];
      if (y > 8) S(x, y, 1, 1, c);
    }
  for (let y = 23; y < 34; y++) {
    const w = 1 + (y - 23) * 1.3;
    S(Math.round(30 - w), y, 1, 1, '#aeb8bd');
    S(Math.round(30 + w), y, 1, 1, '#aeb8bd');
    if (y % 3 === 0) S(Math.round(30 - w), y, Math.round(w * 2), 1, '#3a3029');
  }
  // the light at the end
  disc(S, 30, 20, 3, '#4c4222');
  disc(S, 30, 20, 2, '#b8953f');
  S(29, 19, 3, 3, '#fff3c0');
  S(12, 38, 36, 12, OAK_DARK);
  S(13, 39, 34, 10, '#8a5a36');
  S(46, 36, 4, 2, BRASS);
});

export const chapter015Assets: AssetDef[] = [trackBay, trackGap, lineMap, brickedExit, nameSign, leverRule, tunnelMouth, carWindow, stripMap, rearWindow];
