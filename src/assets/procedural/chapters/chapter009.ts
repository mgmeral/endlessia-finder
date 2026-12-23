/** Wall art of Chapter 9, The Paper World: maps, plates and the windows of the cartographer's house. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, textWidth, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#efe6cc';
const INK = '#4a3a28';
const SEA = '#a9c6c4';
const SHORE = '#6f9a9c';
const OAK = '#5b3d26';
const BRASS = '#c9a14a';

/** Smooth 0..1 noise in whole pixels, for coastlines. */
function hills(x: number, y: number, step: number, seed: number) {
  const [xi, yi] = [Math.floor(x / step), Math.floor(y / step)];
  const e = (t: number) => t * t * (3 - 2 * t);
  const [fx, fy] = [e(x / step - xi), e(y / step - yi)];
  const r = (a: number, b: number) => (h2(xi + a, yi + b, seed) % 1024) / 1023;
  return (r(0, 0) * (1 - fx) + r(1, 0) * fx) * (1 - fy) + (r(0, 1) * (1 - fx) + r(1, 1) * fx) * fy;
}

/** An old map, w x h at (x, y): land and sea with a drawn shore; `grid` px between its lines. */
function chart(S: Pen, x: number, y: number, w: number, h: number, seed: number, grid = 0, land = PAPER, step = 13) {
  const wet = (c: number, r: number) => hills(c, r, step, seed) * 0.7 + hills(c, r, step / 2.4, seed + 1) * 0.3 < 0.46;
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++) {
      const sea = wet(c, r);
      const shore = sea && (!wet(c + 1, r) || !wet(c - 1, r) || !wet(c, r + 1) || !wet(c, r - 1));
      const line = grid && (c % grid === grid - 1 || r % grid === grid - 1);
      S(x + c, y + r, 1, 1, shore ? SHORE : sea ? (line ? '#93b4b4' : SEA) : line ? '#d5c69c' : hills(c, r, 6, seed + 5) > 0.74 ? '#dccd9c' : land);
    }
}

/** A frame of `t` px with a light edge. */
function frame(S: Pen, w: number, h: number, t: number, c = OAK, lit = '#8a6340') {
  S(0, 0, w, h, c);
  S(0, 0, w, 1, lit);
  S(0, 0, 1, h, lit);
  S(t - 1, h - t, w - 2 * t + 2, 1, lit);
}

/** The world map that hides the door of the paper room. `open`: it has rolled up to its rod. */
const paperDoor = wall('paperDoor', 60, 43, (S, p) => {
  if (p.open) {
    S(2, 0, 56, 8, '#d9c69a');
    S(2, 1, 56, 2, '#f7f1df');
    S(2, 6, 56, 2, '#a58d62');
    for (let x = 6; x < 58; x += 9) S(x, 2, 2, 4, SEA);
  } else {
    S(1, 3, 58, 38, '#c9b88a');
    chart(S, 3, 5, 54, 33, 31, 9, PAPER, 15);
    S(3, 5, 54, 1, INK);
    S(3, 37, 54, 1, INK);
    S(3, 5, 1, 33, INK);
    S(56, 5, 1, 33, INK);
    // the line of the door shows through the paper
    S(13, 8, 1, 33, 'rgba(74,58,40,0.28)');
    S(46, 8, 1, 33, 'rgba(74,58,40,0.28)');
    S(13, 8, 34, 1, 'rgba(74,58,40,0.28)');
    S(1, 41, 58, 2, OAK);
  }
  // the rod
  S(0, 0, 60, 3, OAK);
  S(0, 0, 60, 1, '#8a6340');
  S(0, 0, 2, 4, BRASS);
  S(58, 0, 2, 4, BRASS);
});

/** The two initials, 13 x 6, thick enough to read on a slanted wall. */
function initials(S: Pen, x: number, y: number, c: string) {
  S(x, y, 2, 6, c);
  for (const r of [0, 2, 5]) S(x, y + r, 4, 1, c);
  S(x + 5, y + 5, 1, 1, c);
  for (let r = 0; r < 6; r++) {
    S(x + 7 + Math.floor(r / 2), y + r, 2, 1, c);
    S(x + 11 - Math.floor(r / 2), y + r, 2, 1, c);
  }
}

/** Snowy roofs at dusk, w x h at (x, y). */
function roofs(S: Pen, x: number, y: number, w: number, h: number, seed: number) {
  const SKY = ['#2b3658', '#3b4870', '#565f88', '#7d7898', '#b0909a'];
  for (let r = 0; r < h; r++) S(x, y + r, w, 1, SKY[Math.min(4, Math.floor((r / h) * 7))]);
  for (let n = 0; n < w / 4; n++) S(x + (h2(n, seed) % w), y + (h2(n, seed, 1) % Math.round(h * 0.4)), 1, 1, '#e9e6d6');
  for (const [row, c, snow] of [[0, '#4a4f6c', '#a9b2c9'], [1, '#33384f', '#dfe6ee']] as const)
    for (let c0 = -4; c0 < w; c0 += 11 - row) {
      const s = h2(c0 + 9, row, seed);
      const ww = 10 - row;
      const top = Math.round(h * (0.42 + row * 0.2) + (s % 5));
      for (let c1 = 0; c1 < ww; c1++) {
        const px = c0 + c1;
        if (px < 0 || px >= w) continue;
        const up = Math.round(4 - Math.abs(c1 - ww / 2 + 0.5) * 0.9);
        S(x + px, y + top - up, 1, h - top + up, c);
        S(x + px, y + top - up, 1, 2, snow);
        if (row && (c1 === 3 || c1 === 6) && s % 3) S(x + px, y + top + 4, 1, 2, '#ffd772');
      }
      if (s % 2 && c0 + 7 < w && c0 + 7 >= 0) S(x + c0 + 7, y + top - 6, 2, 5, c);
    }
}

/** A window over the roofs of the old town. */
const atticWindow = wall('atticWindow', 40, 38, (S, p) => {
  frame(S, 40, 34, 3);
  roofs(S, 3, 3, 34, 28, 3 + Number(p.v ?? 0) * 5);
  S(19, 3, 2, 28, OAK);
  S(3, 16, 34, 2, OAK);
  S(0, 33, 40, 5, '#8a6340');
  S(0, 33, 40, 1, '#b08555');
  S(4, 31, 12, 2, '#f4f8fa');
  S(23, 32, 10, 1, '#f4f8fa');
});

/** The tall window of the globe hall: mountains, and one light on the highest peak. */
const hallWindow = wall('hallWindow', 84, 46, (S) => {
  frame(S, 84, 42, 3);
  const SKY = ['#1d2748', '#2a3760', '#3f4c78', '#5d6690', '#8d88a8', '#bfa0a2'];
  for (let r = 0; r < 36; r++) S(3, 3 + r, 78, 1, SKY[Math.min(5, Math.floor(r / 5))]);
  for (let n = 0; n < 24; n++) S(3 + (h2(n, 3) % 78), 3 + (h2(n, 5) % 14), 1, 1, n % 3 ? '#a9b0cc' : '#f4f1dc');
  for (let c = 0; c < 78; c++) {
    const far = Math.round(24 - Math.max(0, 9 - Math.abs(((c + 7) % 26) - 13) * 0.8));
    S(3 + c, 3 + far, 1, 36 - far, '#5f6a90');
    S(3 + c, 3 + far, 1, 3, '#a9b2cc');
    // the highest peak stands a little right of the middle
    const top = Math.round(8 + Math.abs(c - 50) * 0.72 + (h2(c, 7) % 2));
    if (top < 34) {
      S(3 + c, 3 + top, 1, 36 - top, '#39466a');
      S(3 + c, 3 + top, 1, Math.max(1, Math.round((c < 50 ? 7 : 13) - Math.abs(c - 50) * 0.22)), c < 50 ? '#c9d3e4' : '#f0f4f8');
    }
    const near = 31 + (h2(Math.floor(c / 5), 9) % 3);
    S(3 + c, 3 + near, 1, 36 - near, '#262f4a');
  }
  S(51, 7, 4, 4, 'rgba(255,215,114,0.35)');
  S(52, 8, 2, 2, '#ffe08a');
  for (const x of [28, 54]) S(x, 3, 2, 36, OAK);
  S(3, 13, 78, 1, OAK);
  S(0, 41, 84, 5, '#8a6340');
  S(0, 41, 84, 1, '#b08555');
});

/** A framed map. `v` 0: an island, 1: a mountain, 2: the old town. */
const coastPrint = wall('coastPrint', 40, 30, (S, p) => {
  const v = Number(p.v ?? 0);
  frame(S, 40, 30, 2);
  S(2, 2, 36, 26, '#f7f1df');
  if (v === 0) {
    S(4, 4, 32, 20, SEA);
    for (let r = 0; r < 20; r++)
      for (let c = 0; c < 32; c++) {
        const d = Math.hypot((c - 15) / 11, (r - 9.5) / 7) + (hills(c, r, 5, 4) - 0.5) * 0.7;
        if (d < 1) S(4 + c, 4 + r, 1, 1, d > 0.86 ? SHORE : d < 0.4 ? '#c9b878' : PAPER);
        else if (r % 4 === 0 && (c + r) % 7 < 3) S(4 + c, 4 + r, 1, 1, '#93b4b4');
      }
    S(26, 6, 1, 5, INK);
    S(24, 8, 5, 1, INK);
  } else if (v === 1) {
    // rings of height round a summit
    S(4, 4, 32, 20, PAPER);
    for (let r = 0; r < 20; r++)
      for (let c = 0; c < 32; c++) {
        const d = Math.hypot((c - 17) / 13, (r - 9) / 9) + (hills(c, r, 7, 8) - 0.5) * 0.5;
        if ((d * 6) % 1 < 0.3 && d < 1.3) S(4 + c, 4 + r, 1, 1, '#a5743f');
      }
    S(20, 11, 3, 3, '#b5352c');
  } else {
    S(4, 4, 32, 20, '#dccfa4');
    for (let n = 0; n < 5; n++) {
      S(4 + n * 7, 4, 1, 20, PAPER);
      S(4, 6 + n * 4, 32, 1, PAPER);
    }
    for (let r = 0; r < 20; r++) S(4 + Math.round(14 + Math.sin(r * 0.4) * 3), 4 + r, 3, 1, SHORE);
    disc(S, 27, 13, 3, PAPER);
    disc(S, 27, 13, 1, '#b5352c');
  }
  if (v < 2) S(3, 19, 15, 8, '#f7f1df');
  if (v < 2) initials(S, 4, 20, INK);
  S(v === 2 ? 6 : 22, 25, 12, 1, INK);
});

/** The travel note: two lines, two arrows, a pin. */
const routeNote = wall('routeNote', 26, 32, (S) => {
  S(1, 2, 25, 30, 'rgba(60,45,25,0.25)');
  S(0, 1, 25, 30, '#d9cfae');
  S(1, 2, 23, 28, '#f7f1df');
  drawTextCentered(S, 0, 25, 5, tr('YOL', 'WAY'), INK);
  S(4, 12, 17, 1, '#c9b88a');
  // the two legs, not in any real direction: one arrow each
  for (const y of [15, 23]) {
    S(3, y + 2, 8, 2, '#b5352c');
    S(9, y, 2, 6, '#b5352c');
    S(11, y + 1, 1, 4, '#b5352c');
    S(12, y + 2, 1, 2, '#b5352c');
    S(15, y, 7, 1, INK);
    S(15, y + 3, 5, 1, INK);
  }
  disc(S, 12, 2, 1, '#2e4a7d');
});

/** The brass scale plate with the length of one square. */
const scalePlate = wall('scalePlate', 44, 30, (S, p) => {
  S(0, 0, 44, 30, '#7a5c22');
  S(1, 1, 42, 28, BRASS);
  S(1, 1, 42, 1, '#f0dc9a');
  for (const [x, y] of [[2, 2], [40, 2], [2, 26], [40, 26]]) S(x, y, 2, 2, '#7a5c22');
  drawTextCentered(S, 0, 44, 4, tr('ÖLÇEK', 'SCALE'), '#3a2a10');
  // the bar: light and dark squares, the first one bracketed
  for (let n = 0; n < 5; n++) S(7 + n * 6, 19, 6, 5, n % 2 ? '#f7f1df' : '#3a2a10');
  S(7, 18, 30, 1, '#3a2a10');
  S(7, 24, 30, 1, '#3a2a10');
  const t = `1 = ${p.n ?? 100}`;
  drawText(S, Math.round((44 - textWidth(t)) / 2), 11, t, '#3a2a10');
});

/** Rulers, set square, protractor and compasses on hooks; the hook of the knife is empty. */
const instrumentWall = wall('instrumentWall', 60, 36, (S) => {
  S(0, 0, 60, 36, OAK);
  S(1, 1, 58, 34, '#a57c50');
  for (let y = 9; y < 35; y += 9) S(1, y, 58, 1, '#94704a');
  // two rulers
  for (const [x, c] of [[4, '#e2c67c'], [9, '#d9c69a']] as const) {
    S(x, 4, 3, 28, c);
    for (let y = 6; y < 31; y += 3) S(x, y, y % 2 ? 2 : 1, 1, INK);
  }
  // the set square
  for (let r = 0; r < 15; r++) S(16, 5 + r, r + 1, 1, r > 9 || r < 3 ? '#8fb3b8' : '#8fb3b8');
  for (let r = 0; r < 5; r++) S(19, 12 + r, r + 1, 1, '#a57c50');
  // the protractor
  for (let r = 0; r < 9; r++) {
    const w = Math.floor(Math.sqrt(81 - (8 - r) ** 2));
    S(25 - w, 23 + r, 2 * w, 1, '#e2c67c');
    const q = Math.floor(Math.sqrt(Math.max(0, 25 - (8 - r) ** 2)));
    if (q) S(25 - q, 23 + r, 2 * q, 1, '#a57c50');
  }
  // four pairs of compasses
  for (let n = 0; n < 4; n++) {
    const x = 37 + n * 5 - (n > 1 ? 10 : 0);
    const y = n > 1 ? 19 : 4;
    S(x, y, 2, 3, BRASS);
    for (let r = 0; r < 10; r++) {
      S(x - Math.round(r * 0.14), y + 3 + r, 1, 1, '#3f484d');
      S(x + 1 + Math.round(r * 0.14), y + 3 + r, 1, 1, '#6b777e');
    }
  }
  // the outline of the knife
  S(51, 3, 2, 2, BRASS);
  for (const [x, y, w, h] of [[50, 6, 4, 1], [50, 7, 1, 11], [53, 7, 1, 11], [51, 18, 1, 9], [52, 27, 1, 3], [53, 18, 1, 10]]) S(x, y, w, h, '#f7f1df');
});

/** A wall covered with old maps, edge over edge; one spot is marked in red on every one. `v`: which part. */
const mapSheets = wall('mapSheets', 124, 54, (S, p) => {
  const v = Number(p.v ?? 0);
  S(0, 0, 124, 54, '#cbb98a');
  const cols = v % 2 ? [0, 34, 74, 124] : [0, 44, 86, 124];
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++) {
      const x = cols[c] + (r ? 3 - c * 2 : 0);
      const w = Math.min(124 - x, cols[c + 1] - cols[c] - 1 + (h2(c, r, v) % 3));
      const y = r * 27 + (h2(c, r, v + 4) % 2);
      const h = 26;
      const s = h2(c, r, v + 9);
      const x0 = Math.max(0, x);
      chart(S, x0, y, w - 1, h, s % 97, s % 2 ? 8 : 0, ['#efe6cc', '#e6d9b2', '#f3ecd8', '#dfd0a4'][s % 4], 11 + (s % 4));
      S(x0, y, w - 1, 1, 'rgba(90,70,40,0.35)');
      S(x0, y + h - 1, w - 1, 1, 'rgba(90,70,40,0.35)');
      S(x0, y, 1, h, 'rgba(90,70,40,0.35)');
      S(x0 + w - 2, y, 1, h, 'rgba(90,70,40,0.35)');
      const [mx, my] = [x0 + 9 + (s % Math.max(1, w - 20)), y + 8 + ((s >> 5) % 10)];
      disc(S, mx, my, 2, '#b5352c');
      disc(S, mx, my, 1, '#f3ecd8');
      S(mx, my, 1, 1, '#b5352c');
    }
});

/** Five frames in a row: four letters in four hands with the same two initials, and an empty one. */
const letterFrames = wall('letterFrames', 100, 28, (S) => {
  for (let n = 0; n < 5; n++) {
    const x = n * 20;
    S(x + 1, 1, 19, 27, 'rgba(50,36,20,0.35)');
    S(x, 0, 19, 27, n < 4 ? OAK : BRASS);
    S(x, 0, 19, 1, n < 4 ? '#8a6340' : '#f0dc9a');
    S(x + 2, 2, 15, 23, n < 4 ? ['#dfd0a4', '#e6d9b2', '#efe6cc', '#f7f1df'][n] : '#2b2118');
    if (n === 4) {
      S(x + 2, 2, 15, 1, '#16100a');
      continue;
    }
    // four hands: straight, slanted, wide, small
    const c = ['#3a2a18', '#2e3a5a', '#4a2a2a', '#22282b'][n];
    for (let r = 0; r < 4; r++) {
      const y = 5 + r * 3;
      if (n === 0) S(x + 4, y, 11 - (r % 2) * 3, 1, c);
      else if (n === 1) for (let q = 0; q < 5; q++) S(x + 4 + q * 2 + (r % 2), y + (q % 2), 1, 1, c);
      else if (n === 2) for (let q = 0; q < 3; q++) S(x + 4 + q * 4, y, 3, 1, c);
      else for (let q = 0; q < 6; q++) S(x + 4 + q * 2, y, 1, 1, c);
    }
    initials(S, x + 3, 17, c);
  }
});

export const chapter009Assets: AssetDef[] = [paperDoor, atticWindow, hallWindow, coastPrint, routeNote, scalePlate, instrumentWall, mapSheets, letterFrames];
