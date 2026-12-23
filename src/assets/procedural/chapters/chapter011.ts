/** Wall art of Chapter 11, the Ringing Line: the eleventh booth, the map of the lines, the notice, the headsets and the plan of the rooms. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const PAPER = '#efe6cc';
const INK = '#4a3a28';

/** The architect's mark: a door that stands open. 11 x 13. */
export function openDoor(S: Pen, x: number, y: number, c: string, lit: string) {
  S(x, y, 11, 1, c);
  S(x, y, 1, 13, c);
  S(x + 10, y, 1, 13, c);
  S(x, y + 12, 11, 1, c);
  // the leaf, swung to the left; behind it the light
  S(x + 1, y + 1, 9, 11, lit);
  for (let k = 0; k < 4; k++) S(x + 1 + k, y + 1 + k, 1, 11 - k, c);
}

/** The booth in the wall: no handle, a dark passage behind the glass, its lamp lit. */
const cabinEleven = wall('cabinEleven', 44, 44, (S) => {
  S(0, 0, 44, 44, OAK_DARK);
  S(1, 1, 42, 43, OAK);
  S(0, 0, 44, 2, OAK_LIT);
  // the number, and the lamp that will not go out
  S(12, 2, 20, 9, '#efe2b8');
  S(12, 2, 20, 1, BRASS);
  drawTextCentered(S, 12, 20, 4, '11', '#2b1d10');
  disc(S, 37, 6, 2, '#ffcf4a');
  S(36, 5, 1, 1, '#fff6d2');
  for (const [x, y] of [[33, 2], [41, 2], [33, 10], [41, 10]]) S(x, y, 1, 1, '#ffe9a8');
  // the leaf
  S(5, 12, 34, 32, OAK_DARK);
  S(6, 13, 32, 31, OAK);
  S(6, 13, 32, 1, OAK_LIT);
  S(9, 16, 26, 17, '#141a24');
  // the passage: smaller and smaller frames, a light at the end
  for (let k = 0; k < 4; k++) {
    S(11 + k * 3, 17 + k * 2, 22 - k * 6, 1, '#2f3c52');
    S(11 + k * 3, 17 + k * 2, 1, 16 - k * 2, '#2f3c52');
    S(32 - k * 3, 17 + k * 2, 1, 16 - k * 2, '#2f3c52');
  }
  S(21, 25, 2, 6, '#ffe9a8');
  for (let k = 0; k < 7; k++) S(11 + k, 26 - k, 1, 1, 'rgba(230,242,240,0.45)');
  S(9, 36, 11, 6, OAK_DARK);
  S(24, 36, 11, 6, OAK_DARK);
  S(10, 37, 9, 4, OAK);
  S(25, 37, 9, 4, OAK);
  // where the handle should be: four screw holes
  for (const [x, y] of [[36, 27], [36, 30]]) S(x, y, 1, 1, '#22140a');
});

/** All lines of the city; one of them ends in this building. */
const lineMap = wall('lineMap', 60, 40, (S) => {
  S(0, 0, 60, 40, OAK_DARK);
  S(1, 1, 58, 38, OAK);
  S(3, 3, 54, 34, '#d9d3b4');
  for (let k = 0; k < 40; k++) S(4 + (h2(k, 2) % 51), 4 + (h2(k, 5) % 31), 1 + (h2(k, 7) % 2), 1, '#c6bf9c');
  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let k = 0; k <= n; k++) S(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), 1, 1, c);
  };
  const ends: [number, number][] = [[8, 8], [22, 6], [48, 8], [53, 20], [46, 32], [18, 33], [7, 24]];
  for (const [x, y] of ends) {
    line(29, 20, x, y, '#3a5a78');
    S(x - 1, y - 1, 3, 3, '#a83232');
  }
  // the eleventh: gold, it goes round and comes back
  line(31, 20, 36, 26, BRASS);
  line(36, 26, 31, 28, BRASS);
  line(31, 28, 29, 24, BRASS);
  S(26, 17, 7, 7, '#2b2f3a');
  S(27, 18, 5, 5, '#f0d58c');
});

/** Two names that nobody may call at night: two dark windows and a moon. */
const nightNotice = wall('nightNotice', 32, 26, (S) => {
  S(0, 0, 32, 26, BRASS);
  S(0, 0, 32, 1, '#f0d58c');
  S(2, 2, 28, 22, PAPER);
  drawTextCentered(S, 2, 28, 4, tr('SUS', 'HUSH'), '#a83232');
  disc(S, 9, 15, 4, '#33405e');
  disc(S, 11, 14, 3, PAPER);
  for (const y of [12, 17]) {
    S(16, y, 11, 1, INK);
    S(16, y + 2, 8, 1, INK);
  }
  S(16, 21, 12, 1, '#a83232');
});

/** Headsets on a rail with a name under each; under one there is a small door. */
const headsetRail = wall('headsetRail', 74, 24, (S) => {
  S(0, 2, 74, 5, OAK);
  S(0, 2, 74, 1, OAK_LIT);
  S(0, 6, 74, 1, OAK_DARK);
  for (let k = 0; k < 5; k++) {
    const x = 3 + k * 14;
    S(x + 5, 3, 2, 3, BRASS);
    // the band and the two ear pieces
    S(x + 2, 5, 8, 1, '#aeb6bc');
    S(x + 1, 6, 1, 5, '#8b949a');
    S(x + 10, 6, 1, 5, '#8b949a');
    S(x, 10, 3, 5, '#1f242b');
    S(x + 9, 10, 3, 5, '#1f242b');
    S(x + 1, 11, 1, 2, '#59636c');
    if (k !== 3) {
      S(x, 18, 12, 5, PAPER);
      S(x + 2, 20, 6 + (h2(k, 4) % 3), 1, INK);
    } else {
      S(x + 2, 17, 8, 7, PAPER);
      S(x + 4, 18, 4, 5, INK);
      S(x + 5, 19, 2, 4, '#ffe08a');
    }
  }
});

/** Fifty small rooms on one sheet, all in one ink; an open door instead of a signature. */
const roomsPlan = wall('roomsPlan', 104, 46, (S) => {
  S(0, 0, 104, 46, '#8f7434');
  S(0, 0, 104, 1, '#f0d58c');
  S(2, 2, 100, 42, '#e9dfc0');
  for (let k = 0; k < 60; k++) S(3 + (h2(k, 1) % 97), 3 + (h2(k, 6) % 39), 2, 1, '#ddd1ac');
  for (let n = 0; n < 50; n++) {
    const [x, y] = [6 + (n % 10) * 8, 5 + Math.floor(n / 10) * 8];
    // a small room each, no two alike; the lines run on from one to the next
    S(x, y, 6, 6, '#33405e');
    S(x + 1, y + 1, 4, 4, n < 11 ? '#f0d58c' : '#e9dfc0');
    const d = h2(n, 3) % 4;
    if (d === 0) S(x + 3, y + 1, 1, 3, '#33405e');
    if (d === 1) S(x + 1, y + 3, 3, 1, '#33405e');
    if (d === 2) S(x + 2, y + 2, 2, 2, '#33405e');
    if (n % 10 < 9) S(x + 6, y + 2 + (h2(n, 8) % 2), 2, 1, '#33405e');
    if (n < 40 && h2(n, 9) % 3 === 0) S(x + 2, y + 6, 1, 2, '#33405e');
  }
  openDoor(S, 88, 28, '#33405e', '#ffe08a');
  S(87, 8, 12, 1, '#33405e');
  S(87, 11, 9, 1, '#33405e');
  S(87, 14, 11, 1, '#33405e');
});

export const chapter011Assets: AssetDef[] = [cabinEleven, lineMap, nightNotice, headsetRail, roomsPlan];
