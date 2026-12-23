/** Wall art of Chapter 17, the Still Stone: the gear wall, its plan, the boards of the mill, the flood marks, a duck and its empty place. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#efe6cc';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';

/** A gear from the front: teeth, rim, a cross of spokes, the hole of the shaft. */
function cog(S: Pen, cx: number, cy: number, r: number, c: string, dark: string, teeth = 8) {
  for (let n = 0; n < teeth; n++) {
    const t = ((n + 0.5) / teeth) * Math.PI * 2;
    S(Math.round(cx + Math.cos(t) * (r + 0.7)), Math.round(cy + Math.sin(t) * (r + 0.7)), r > 4 ? 2 : 1, r > 4 ? 2 : 1, c);
  }
  disc(S, cx, cy, r, c);
  if (r > 4) {
    disc(S, cx, cy, r - 2, dark);
    S(cx - r + 1, cy, 2 * r - 1, 1, c);
    S(cx, cy - r + 1, 1, 2 * r - 1, c);
    disc(S, cx, cy, 2, c);
  }
  S(cx, cy, 1, 1, '#1d1712');
}

/** A bent arrow over (cx, cy); `way` 1 = clockwise. */
function bentArrow(S: Pen, cx: number, cy: number, r: number, way: number, c: string) {
  for (let d = -52; d <= 52; d += 6) S(Math.round(cx + Math.sin((d * Math.PI) / 180) * r), Math.round(cy - Math.cos((d * Math.PI) / 180) * r), 1, 1, c);
  const x = Math.round(cx + way * r * 0.8);
  const y = Math.round(cy - r * 0.6);
  S(x - (way > 0 ? 2 : 0), y, 3, 1, c);
  S(x, y - 2, 1, 3, c);
}

const planks = (S: Pen, w: number, h: number) => {
  S(0, 0, w, h, OAK_DARK);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) S(x, y, 1, 1, y % 8 === 0 ? '#5d3a21' : h2(Math.floor(x / 4), y, 3) % 6 === 0 ? '#74482a' : OAK);
  S(1, 1, w - 2, 1, OAK_LIT);
};

/** Where the shafts stand on the wall; the ways change places with `flip`. */
const ON_WALL: Readonly<Record<string, readonly [number, number]>> = { A: [29, 9], B: [50, 9], C: [24, 32], D: [40, 32], E: [56, 32] };

/** The gear wall. `state` 0: a gear is missing on the shelf, 1: all six wait there, 2: the gears of the way `on` turn. */
const gearWall = wall('gearWall', 80, 50, (S, p) => {
  const state = Number(p.state ?? 0);
  const on = String(p.on ?? '');
  planks(S, 80, 41);
  cog(S, 10, 20, 8, '#c9a14a', '#6d5320', 12);
  cog(S, 69, 20, 8, '#a9a69c', '#5a5850', 12);
  for (const [id, [x, y0]] of Object.entries(ON_WALL)) {
    const y = p.flip ? 41 - y0 : y0;
    if (state > 1 && on.includes(id)) cog(S, x, y, 7, ['#c8553d', '#3f8f8a', '#d98a3a', '#6f9a4a', '#4a78ad']['ABCDE'.indexOf(id)], '#3a2717', 10);
    else {
      disc(S, x, y, 2, '#2b1c10');
      disc(S, x, y, 1, '#aeb6ba');
      S(x, y, 1, 1, '#eef3f5');
    }
    drawText(S, x + 4, y - (p.flip ? 7 : -3), id, state > 1 ? '#c9a878' : PAPER);
  }
  // the shelf
  S(4, 48, 72, 2, OAK_LIT);
  S(4, 49, 72, 1, OAK_DARK);
  if (state > 1) return;
  ['#c8553d', '#d98a3a', '#6f9a4a', '#3f8f8a', '#4a78ad', '#7d62a8'].forEach((c, k) => {
    if (k === 3 && !state) return S(9 + k * 12, 47, 5, 1, '#d9cfb4');
    cog(S, 11 + k * 12, 45 - (k % 2), 2 + (k % 2), c, INK, 8);
  });
});

/** Three gears side by side, the arrows one way and then the other. */
const ruleBoard = wall('ruleBoard', 44, 34, (S) => {
  S(0, 0, 44, 34, '#2f4a3c');
  S(1, 1, 42, 32, '#3d6350');
  S(1, 1, 42, 1, '#5a8a70');
  [9, 22, 35].forEach((x, k) => {
    cog(S, x, 17, 5, ['#e8c65a', '#e6e2d2', '#e8c65a'][k], '#2c4a3b', 10);
    bentArrow(S, x, 17, 10, k % 2 ? -1 : 1, '#ffffff');
  });
  drawTextCentered(S, 0, 44, 26, tr('HEP TERS', 'ALWAYS'), PAPER);
});

/** The window beside the door: a stream, its path, trees. */
const streamWindow = wall('streamWindow', 34, 36, (S) => {
  S(0, 0, 34, 36, '#e9e3d2');
  S(2, 2, 30, 30, '#b8dce6');
  for (let y = 0; y < 14; y++) for (let x = 0; x < 30; x++) if (y + 5 > 10 + Math.sin(x * 0.5) * 3 - (h2(x >> 2, 3) % 5)) S(2 + x, 2 + y, 1, 1, h2(x, y, 2) % 4 ? '#5f8a4c' : '#4a7340');
  S(2, 16, 30, 16, '#86ab5c');
  for (let y = 0; y < 16; y++) {
    const x = Math.round(16 + Math.sin(y * 0.42) * 5 - y * 0.3);
    S(x, 16 + y, 5 + (y >> 2), 1, y % 3 ? '#5fa3ad' : '#a6d6d8');
    S(x + 8 + (y >> 2), 16 + y, 2, 1, '#d8c08c');
  }
  S(16, 2, 2, 30, '#e9e3d2');
  S(2, 14, 30, 2, '#e9e3d2');
  S(0, 32, 34, 4, '#c9bfa6');
  S(0, 35, 34, 1, '#8d8168');
});

/** The plan of the gear wall: circles that touch, letters in them, numbers between. */
const gearPlan = wall('gearPlan', 40, 36, (S) => {
  S(0, 0, 40, 36, '#8d8467');
  S(1, 1, 38, 34, '#d9e4e6');
  S(1, 27, 38, 8, '#c2d2d6');
  for (let x = 1; x < 39; x++) S(x, 26 + (h2(x, 1) % 3), 1, 2, '#c2d2d6');
  const ring = (cx: number, cy: number, r: number, c: string) => {
    disc(S, cx, cy, r, c);
    disc(S, cx, cy, r - 1, '#eef4f4');
    S(cx, cy, 1, 1, c);
  };
  ring(6, 17, 4, '#a5682c');
  ring(33, 17, 4, '#5d6468');
  ring(14, 9, 5, '#2f5f8a');
  ring(25, 9, 5, '#2f5f8a');
  ring(13, 25, 4, '#a83f36');
  ring(20, 27, 3, '#a83f36');
  ring(27, 25, 4, '#a83f36');
  drawText(S, 3, 3, '+', INK);
  for (const [x, y] of [[8, 13], [19, 9], [30, 13], [9, 21], [17, 26], [23, 26], [31, 21]]) S(x, y, 2, 2, INK);
  for (const [x, y] of [[1, 1], [38, 1], [1, 34], [38, 34]]) S(x, y, 1, 1, '#4a4e52');
});

/** The lines of the high water on the wall, with their years; beside one of them somebody drew a duck. */
const floodMarks = wall('floodMarks', 34, 44, (S) => {
  S(4, 0, 3, 44, '#e6e0cc');
  for (let y = 0; y < 44; y += 4) S(4, y, y % 8 ? 2 : 3, 1, '#4a4e52');
  for (const [y, year, c] of [[6, '1910', '#2f6f9a'], [19, '1896', '#3f86ad'], [30, '1903', '#3f86ad']] as const) {
    for (let x = 0; x < 34; x++) S(x, y + (x % 6 < 3 ? 0 : 1), 1, 1, c);
    drawText(S, 12, y + 4, year, '#e9e3d2');
  }
  // the duck that swam too
  S(26, 2, 5, 3, '#e8c04a');
  S(24, 1, 3, 1, '#e8c04a');
  S(29, 0, 3, 3, '#e8c04a');
  S(32, 1, 2, 1, '#d9762c');
  S(30, 1, 1, 1, INK);
});

/** The board of the store: a sack under a snowflake, a heap of sand under the sun. */
const seasonsBoard = wall('seasonsBoard', 48, 36, (S) => {
  planks(S, 48, 36);
  S(3, 3, 20, 21, '#dbe6ea');
  S(25, 3, 20, 21, '#f2dfae');
  // winter
  for (let d = -3; d <= 3; d++) {
    S(9 + d, 9, 1, 1, '#4a78ad');
    S(9, 9 + d, 1, 1, '#4a78ad');
    if (d % 2 === 0) for (const s of [1, -1]) S(9 + d, 9 + s * d, 1, 1, '#4a78ad');
  }
  S(13, 13, 8, 9, '#f6f0e0');
  S(14, 11, 6, 1, '#f6f0e0');
  S(14, 12, 6, 1, '#8a4a34');
  S(13, 21, 8, 1, '#c9bc9c');
  // summer
  disc(S, 32, 9, 3, '#e8963a');
  for (const [x, y] of [[32, 4], [32, 14], [27, 9], [37, 9]]) S(x, y, 1, 1, '#e8963a');
  for (let y = 0; y < 7; y++) S(39 - y, 15 + y, 2 * y + 1 > 11 ? 11 : 2 * y + 1, 1, y % 2 ? '#d3b06a' : '#e0c07c');
  drawTextCentered(S, 3, 20, 27, tr('UN', 'FLOUR'), PAPER);
  drawTextCentered(S, 25, 20, 27, tr('KUM', 'SAND'), PAPER);
});

/** The inside of a wooden duck: two gears, a spring, two feet. */
const duckSketch = wall('duckSketch', 40, 34, (S) => {
  S(0, 0, 40, 34, '#b8ab8a');
  S(1, 1, 38, 32, '#f6efdc');
  const line = '#3f5f86';
  for (let y = 0; y < 34; y++)
    for (let x = 0; x < 40; x++) {
      const body = Math.hypot((x - 17) / 12, (y - 18) / 7);
      const head = Math.hypot(x - 28, y - 9) / 5;
      if (Math.abs(body - 1) < 0.075 || (Math.abs(head - 1) < 0.12 && !(y > 12 && x < 28))) S(x, y, 1, 1, line);
    }
  S(33, 9, 4, 1, '#d9762c');
  S(33, 10, 3, 1, '#d9762c');
  S(29, 8, 1, 1, line);
  S(3, 12, 4, 1, line);
  S(3, 13, 2, 3, line);
  cog(S, 13, 18, 3, '#c8553d', '#7a2f20', 8);
  cog(S, 20, 19, 2, '#d98a3a', '#7a4a20', 8);
  for (let n = 0; n < 5; n++) S(23 + n, n % 2 ? 17 : 20, 1, 3, '#5d6468');
  for (const x of [13, 20]) {
    S(x, 25, 1, 4, line);
    S(x, 28, 4, 1, '#d9762c');
  }
  S(26, 27, 10, 1, '#b8ab8a');
  S(26, 30, 7, 1, '#b8ab8a');
});

/** A dusty shelf: the clean place in the shape of a duck, a card beside it. */
const duckShelf = wall('duckShelf', 44, 30, (S) => {
  S(0, 0, 44, 2, '#5f4a34');
  S(0, 2, 2, 24, '#6d5640');
  S(42, 2, 2, 24, '#5f4a34');
  S(2, 2, 40, 21, '#3c3a36');
  for (let y = 2; y < 23; y++) for (let x = 2; x < 42; x++) if (h2(x, y, 5) % 4 === 0) S(x, y, 1, 1, '#454239');
  // the clean place: what stood there for years kept the dust off the boards
  const clean = '#94714b';
  disc(S, 15, 15, 5, clean);
  S(8, 13, 14, 6, clean);
  S(6, 11, 4, 3, clean);
  disc(S, 22, 9, 3, clean);
  S(25, 9, 3, 2, clean);
  S(13, 20, 2, 3, clean);
  S(18, 20, 2, 3, clean);
  S(29, 12, 12, 10, PAPER);
  S(29, 21, 12, 1, '#b9ad8c');
  S(31, 14, 8, 1, INK);
  S(31, 16, 6, 1, INK);
  S(31, 19, 4, 1, '#a83f36');
  S(0, 23, 44, 3, '#8a6a48');
  S(0, 23, 44, 1, '#c8bfa8');
  S(4, 26, 3, 4, '#5f4a34');
  S(37, 26, 3, 4, '#5f4a34');
});

export const chapter017Assets: AssetDef[] = [gearWall, ruleBoard, streamWindow, gearPlan, floodMarks, seasonsBoard, duckSketch, duckShelf];
