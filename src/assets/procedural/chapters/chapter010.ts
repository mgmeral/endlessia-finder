/** Wall art of Chapter 10, Meridian: the arches of the great hall, its two doors, the keepers' frames and clocks. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { paintKeeper, tradeMark } from './keepers';
import { disc, wall, type Pen } from './kit';

const BRASS = '#c9a14a';
const BRASS_LIT = '#f0d58c';
const BRASS_DARK = '#86662a';
const PAPER = '#efe6cc';
const INK = '#4a3a28';

/** The whole wall of the hall: stone columns, and night-blue arches with golden stars. `gap`: the wall has a door. */
const hallArcade = wall('hallArcade', 248, 54, (S, p) => {
  const gap = (x: number, y: number) => !!p.gap && x >= 107 && x < 141 && y >= 14;
  const dot = (x: number, y: number, c: string) => { if (!gap(x, y)) S(x, y, 1, 1, c); };
  const blue = ['#27365c', '#2b3b64', '#243255'];
  for (let y = 0; y < 54; y++)
    for (let x = 0; x < 248; x++) {
      const c = Math.floor((x - 1.5) / 49);
      const dx = Math.abs(x - (26 + Math.max(0, Math.min(4, c)) * 49));
      // an arch 38 wide: round above y = 22
      const edge = y >= 22 ? dx - 19 : Math.hypot(dx, (y - 22) * 1.05) - 19;
      if (edge < -2) dot(x, y, y > 47 ? '#1c2743' : blue[h2(Math.floor(x / 3), Math.floor(y / 3), 7) % 3]);
      else if (edge < -1) dot(x, y, '#1a233d');
      else if (edge < 1) dot(x, y, y < 22 && dx < 2 ? BRASS_LIT : '#cfc8b4');
      else {
        const seam = y % 9 === 8 || (x + Math.floor(y / 9) * 6) % 13 === 0;
        dot(x, y, y > 50 ? '#7d7768' : seam ? '#8d8775' : h2(x, y, 3) % 9 ? '#a9a28d' : '#b8b19c');
      }
    }
  for (let a = 0; a < 5; a++)
    for (let n = 0; n < 7; n++) {
      const x = 12 + a * 49 + (h2(a, n, 5) % 28);
      const y = 9 + (h2(a, n, 9) % 34);
      if (Math.hypot(x - 26 - a * 49, Math.min(0, y - 22)) > 15) continue;
      dot(x, y, BRASS_LIT);
      if (n % 3) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + dx, y + dy, BRASS);
    }
});

/** The frame both doors of the hall share: 60 px wide, the opening is 32. */
function jamb(S: Pen, h: number, c: string, lit: string, dark: string) {
  S(6, 0, 48, 3, c);
  S(6, 0, 48, 1, lit);
  for (const x of [6, 47]) {
    S(x, 3, 7, h - 3, c);
    S(x, 3, 1, h - 3, lit);
    S(x + 6, 3, 1, h - 3, dark);
  }
}

/** The brass door to the centre: a crescent and an eye across both leaves. `lit`: it waits for the code. */
const centerDoor = wall('centerDoor', 60, 43, (S, p) => {
  jamb(S, 43, BRASS_DARK, BRASS, '#4d3a17');
  if (p.open) {
    // the leaves have slid into the frame
    for (const x of [10, 47]) S(x, 3, 3, 40, BRASS);
    return;
  }
  S(13, 3, 34, 40, BRASS);
  for (let y = 3; y < 43; y++) for (let x = 13; x < 47; x++) if (h2(x, y, 4) % 11 === 0) S(x, y, 1, 1, '#d6b15a');
  S(13, 3, 34, 1, BRASS_LIT);
  for (const y of [6, 39]) for (const x of [16, 22, 36, 42]) S(x, y, 2, 2, BRASS_DARK);
  // crescent
  for (let y = -12; y <= 12; y++)
    for (let x = -12; x <= 12; x++) if (Math.hypot(x, y) < 12.4 && Math.hypot(x - 4, y + 3) > 10.4) S(29 + x, 22 + y, 1, 1, '#33405e');
  // eye
  for (let x = -8; x <= 8; x++) {
    const h = Math.round(4.6 * (1 - (x / 8.6) ** 2));
    S(31 + x, 21 - h, 1, 2 * h + 1, '#33405e');
    if (h > 1) S(31 + x, 22 - h, 1, 2 * h - 1, p.lit ? '#fff3c0' : '#e9dcb4');
  }
  disc(S, 31, 21, 2, '#33405e');
  S(29, 3, 2, 40, 'rgba(60,42,14,0.55)');
});

/** The door of the clock room: dark steel with four small frames on it. */
const clockDoor = wall('clockDoor', 60, 43, (S, p) => {
  jamb(S, 43, '#4a545e', '#7b8791', '#2b3239');
  if (p.open) {
    for (const x of [10, 47]) S(x, 3, 3, 40, '#66727c');
    return;
  }
  S(13, 3, 34, 40, '#66727c');
  S(13, 3, 34, 1, '#93a0aa');
  for (const y of [9, 36]) S(13, y, 34, 1, '#4a545e');
  for (let k = 0; k < 4; k++) {
    const x = 15 + k * 8;
    S(x, 16, 6, 10, BRASS);
    S(x + 1, 17, 4, 8, '#2b3239');
    disc(S, x + 3, 20, 1, '#e9dcb4');
    S(x + 1, 23, 4, 2, '#e9dcb4');
  }
  S(29, 3, 2, 40, '#3a434c');
});

/** A keeper's frame: gilded, with the year on a plate below. `who` is the portrait in it, `year` '' for the fifth. */
const yearFrame = wall('yearFrame', 42, 52, (S, p) => {
  const who = String(p.who ?? '');
  S(4, 0, 34, 40, BRASS_DARK);
  S(4, 0, 34, 1, BRASS_LIT);
  S(4, 0, 1, 40, BRASS_LIT);
  S(6, 2, 30, 36, BRASS);
  for (const [x, y] of [[4, 0], [35, 0], [4, 37], [35, 37]]) S(x, y, 3, 3, BRASS_LIT);
  S(7, 3, 28, 34, '#2a1d14');
  if (who) paintKeeper((x, y, w, h, c) => S(8 + x, 4 + y, Math.min(w, 26 - x), Math.min(h, 32 - y), c), who);
  else {
    S(8, 4, 26, 32, '#6f6455');
    for (let n = 0; n < 60; n++) S(8 + (h2(n, 1) % 26), 4 + (h2(n, 2) % 32), 1, 1, '#7c7161');
    // a faint shine on the glass
    for (let k = 0; k < 14; k++) S(12 + k, 20 - k, 2, 1, 'rgba(255,255,255,0.22)');
    for (let k = 0; k < 18; k++) S(14 + k, 32 - k, 1, 1, 'rgba(255,255,255,0.16)');
  }
  S(2, 41, 38, 11, BRASS_DARK);
  S(3, 42, 36, 9, '#f1e3b4');
  if (p.year) drawTextCentered(S, 3, 37, 42, String(p.year), '#2b1d10', 2);
});

/** The page with the four words: four hands in four inks, a mark in front of each. */
const fourSayings = wall('fourSayings', 68, 44, (S, p) => {
  S(0, 0, 68, 44, '#5b3d26');
  S(0, 0, 68, 1, '#8a6340');
  S(2, 2, 64, 40, PAPER);
  const inks = ['#33405e', '#7a2f3a', '#3c5c30', '#4a3a28'];
  String(p.order ?? '').split(',').forEach((who, k) => {
    const [x, y] = [5 + (k % 2) * 31, 5 + Math.floor(k / 2) * 18];
    tradeMark(S, who, x, y + 2, inks[k]);
    for (let r = 0; r < 4; r++) {
      const long = r === 3 ? 7 : 14;
      for (let c = 0; c < long; c++) if (h2(c, r + k * 9, 6) % 5) S(x + 13 + c, y + 1 + r * 4 + (h2(c, r, k) % 2), 1, 1, inks[k]);
    }
  });
  S(33, 5, 1, 34, '#cbbd96');
  S(5, 21, 58, 1, '#cbbd96');
});

/** The last leaf of the wall calendar: 31 December. */
const lastLeaf = wall('lastLeaf', 30, 38, (S) => {
  S(0, 1, 30, 36, '#8a6340');
  S(2, 3, 26, 33, '#f7f2e2');
  S(2, 3, 26, 8, '#a83232');
  drawTextCentered(S, 2, 27, 5, tr('ARALIK', 'DEC'), '#ffffff');
  drawTextCentered(S, 2, 27, 14, '31', '#2b2119', 3);
  for (let x = 6; x < 24; x++) if (h2(x, 4) % 4) S(x, 32 + (h2(x, 7) % 2), 1, 1, '#7d7a72');
  S(13, 0, 4, 3, BRASS);
});

/** One of the small stopped clocks, with the mark of a trade below. `at`: minutes of the half day. */
const tradeClock = wall('tradeClock', 34, 48, (S, p) => {
  const at = Number(p.at ?? 0);
  disc(S, 17, 16, 16, '#3b2618');
  disc(S, 17, 16, 15, BRASS);
  disc(S, 17, 16, 13, '#f3ead2');
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const big = k % 3 === 0;
    S(Math.round(17 + Math.sin(a) * 11) - (big ? 1 : 0), Math.round(16 - Math.cos(a) * 11) - (big ? 1 : 0), big ? 2 : 1, big ? 2 : 1, '#2b2119');
  }
  const hand = (turn: number, len: number, w: number, c: string) => {
    const a = turn * Math.PI * 2;
    for (let t = -2; t <= len; t += 0.5) S(Math.round(17 + Math.sin(a) * t), Math.round(16 - Math.cos(a) * t), w, w, c);
  };
  hand((at % 720) / 720, 6, 2, '#1f1a16');
  hand((at % 60) / 60, 10, 1, '#1f1a16');
  disc(S, 17, 16, 1, '#a83232');
  S(8, 34, 18, 14, '#5b3d26');
  S(9, 35, 16, 12, PAPER);
  tradeMark(S, String(p.who), 12, 35, INK);
});

/** The long brass plate below the small clocks. */
const clockPlate = wall('clockPlate', 176, 6, (S) => {
  S(0, 0, 176, 6, BRASS_DARK);
  S(1, 1, 174, 4, '#e2c67c');
  for (let x = 8; x < 168; x++) if (h2(x, 2) % 4) S(x, 2 + (h2(x, 5) % 2), 1, 1, '#5a4218');
});

/** The fifth portrait: the same frame, larger, with a mirror in it. */
const mirrorFrame = wall('mirrorFrame', 48, 54, (S) => {
  S(0, 0, 48, 54, BRASS_DARK);
  S(0, 0, 48, 1, BRASS_LIT);
  S(0, 0, 1, 54, BRASS_LIT);
  S(2, 2, 44, 50, BRASS);
  for (const [x, y] of [[0, 0], [44, 0], [0, 50], [44, 50]]) S(x, y, 4, 4, BRASS_LIT);
  for (let y = 0; y < 44; y++) S(5, 5 + y, 38, 1, y < 16 ? '#b9cbd6' : y < 30 ? '#a7bcc9' : '#94aab8');
  // someone stands in front of it, the light behind them
  disc(S, 24, 24, 12, 'rgba(255,236,178,0.5)');
  disc(S, 24, 22, 6, '#4d5b69');
  for (let y = 0; y < 20; y++) {
    const half = Math.min(13, 6 + Math.round(Math.sqrt(y) * 2.3));
    S(24 - half, 29 + y, half * 2, 1, '#4d5b69');
  }
  for (let k = 0; k < 20; k++) S(8 + k, 28 - k, 3, 1, 'rgba(255,255,255,0.4)');
  for (let k = 0; k < 14; k++) S(27 + k, 45 - k, 2, 1, 'rgba(255,255,255,0.28)');
});

export const chapter010Assets: AssetDef[] = [hallArcade, centerDoor, clockDoor, yearFrame, fourSayings, lastLeaf, tradeClock, clockPlate, mirrorFrame];
