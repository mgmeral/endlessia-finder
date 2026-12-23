/** Wall art of Chapter 12, the Silent Bells: the board of the calls, the oak door, the ringers, the louvres and the two sides of a drawing. */
import type { AssetDef } from '../../types';
import { drawTextCentered } from '../font';
import { h2 } from '../pixel';
import { openDoor } from './chapter011';
import { disc, wall, type Pen } from './kit';

const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const PAPER = '#efe6cc';
const INK = '#4a3a28';
const NIGHT = '#26303c';

/** The picture of each bell, 9 x 9: a cloud with lightning, two rings, a flame, a loaf. */
export const BELL_MARKS: Record<string, readonly string[]> = {
  storm: ['..###....', '.#####.#.', '#########', '#########', '....##...', '...##....', '..####...', '...##....', '...#.....'],
  wedding: ['.####....', '#....#...', '#....#...', '#...####.', '#..#.#..#', '.####...#', '...#....#', '...#....#', '....####.'],
  fire: ['....#....', '....##...', '..#.###..', '.##.####.', '.########', '####.####', '###...###', '.##...##.', '..#####..'],
  bread: ['.........', '..#####..', '.#.##.##.', '##.#.##.#', '#########', '#########', '.#######.', '.........', '.........'],
};
export const BELL_COLOURS: Record<string, string> = { storm: '#a9c0d8', wedding: '#f0d58c', fire: '#ff9455', bread: '#dba66a' };

const mark = (S: Pen, id: string, x: number, y: number, c = BELL_COLOURS[id]) =>
  BELL_MARKS[id].forEach((row, dy) => [...row].forEach((ch, dx) => ch === '#' && S(x + dx, y + dy, 1, 1, c)));

/** A small bell seen from the front, 11 x 11. */
function smallBell(S: Pen, x: number, y: number, c: string, dark: string) {
  S(x + 4, y, 3, 1, c);
  S(x + 3, y + 1, 5, 2, c);
  S(x + 2, y + 3, 7, 4, c);
  S(x + 1, y + 7, 9, 1, c);
  S(x, y + 8, 11, 1, c);
  S(x + 4, y + 9, 3, 2, dark);
  S(x + 7, y + 2, 1, 5, dark);
}

/** The painted iron board: the picture of each bell and a dot per stroke; `n`: four numbers, 0 where the rust is. */
const callBoard = wall('callBoard', 60, 42, (S, p) => {
  const n = String(p.n ?? '0000');
  S(0, 0, 60, 42, '#1b2229');
  S(1, 1, 58, 40, '#7d8a92');
  S(2, 2, 56, 38, NIGHT);
  for (const [x, y] of [[3, 3], [56, 3], [3, 38], [56, 38]]) S(x, y, 1, 1, BRASS);
  S(29, 4, 1, 34, '#4a5862');
  S(4, 20, 52, 1, '#4a5862');
  Object.keys(BELL_MARKS).forEach((id, k) => {
    const [x, y] = [4 + (k % 2) * 27, 6 + Math.floor(k / 2) * 17];
    mark(S, id, x, y);
    const c = Number(n[k]);
    for (let d = 0; d < c; d++) S(x + 12 + (d % 2) * 5, y + 1 + Math.floor(d / 2) * 4, 3, 3, '#f4eeda');
    if (c) return;
    // the rust has eaten the dots
    for (let r = 0; r < 58; r++) {
      const [dx, dy] = [h2(r, 3) % 13, h2(r, 9) % 13];
      if (Math.hypot(dx - 6, dy - 6) < 6.5) S(x + 10 + dx, y - 2 + dy, 2, 2, ['#8a4a26', '#a85f30', '#6d3a1f'][h2(r, 5) % 3]);
    }
    S(x + 14, y + 11, 1, 4, '#8a4a26');
    S(x + 18, y + 10, 1, 3, '#6d3a1f');
  });
});

/** An oak door without handle or keyhole; four bells are carved into it. */
const bellDoor = wall('bellDoor', 44, 44, (S) => {
  S(0, 0, 44, 44, '#3a3730');
  S(2, 2, 40, 42, OAK_DARK);
  for (let k = 0; k < 5; k++) {
    S(3 + k * 8, 3, 7, 41, k % 2 ? OAK : '#74482a');
    S(3 + k * 8, 3, 1, 41, OAK_LIT);
  }
  for (const y of [6, 38]) {
    S(2, y, 40, 3, '#2b2f33');
    S(2, y, 40, 1, '#59636c');
    for (let k = 0; k < 5; k++) S(6 + k * 8, y + 1, 1, 1, '#aeb6bc');
  }
  for (const [x, y] of [[8, 11], [25, 11], [8, 24], [25, 24]]) {
    S(x - 1, y - 1, 13, 13, OAK_DARK);
    smallBell(S, x, y, '#c08a55', '#8a5a35');
  }
  // the door trembles: thin arcs round the bells
  S(21, 14, 1, 6, '#c08a55');
  S(23, 14, 1, 6, '#c08a55');
  S(21, 27, 1, 6, '#c08a55');
  S(23, 27, 1, 6, '#c08a55');
});

/** Four people and four ropes; they all look up. */
const ringersPhoto = wall('ringersPhoto', 44, 32, (S) => {
  S(0, 0, 44, 32, OAK_DARK);
  S(1, 1, 42, 30, OAK_LIT);
  S(3, 3, 38, 26, PAPER);
  S(4, 4, 36, 20, '#8f7c5c');
  S(4, 4, 36, 6, '#a8946f');
  for (let k = 0; k < 4; k++) {
    const x = 7 + k * 8;
    S(x + 5, 4, 1, 14, '#e6d9b8');
    const y = 10 + (h2(k, 2) % 2);
    S(x + 1, y, 3, 3, '#e0cba0');
    S(x + 1, y, 3, 1, '#4a3a28');
    S(x, y + 3, 5, 7, k % 2 ? '#5b4a35' : '#3f3324');
    S(x + 4, y + 1, 1, 3, '#5b4a35');
    S(x, y + 10, 2, 4, '#33291d');
    S(x + 3, y + 10, 2, 4, '#33291d');
  }
  drawTextCentered(S, 3, 38, 24, '1909', INK);
});

/** The great peals in gilt letters; the last line was left empty. */
const pealBoard = wall('pealBoard', 50, 36, (S) => {
  S(0, 0, 50, 36, OAK_DARK);
  S(1, 1, 48, 34, '#2c2118');
  S(1, 1, 48, 1, OAK_LIT);
  smallBell(S, 19, 3, BRASS, '#8a6a2c');
  for (let k = 0; k < 4; k++) {
    const y = 17 + k * 4;
    S(5, y, 8, 1, BRASS);
    S(16, y, 14 + (h2(k, 6) % 12), 1, '#a88a45');
  }
  S(5, 33, 40, 1, '#4a3a28');
});

/** Sloping stone louvres, the city and the evening sky between them. */
const louvres = wall('louvres', 44, 44, (S) => {
  S(0, 0, 44, 44, '#5d584c');
  S(2, 2, 40, 42, '#b9b29f');
  S(4, 5, 36, 37, '#7fa3bd');
  S(4, 22, 36, 8, '#d8b88f');
  S(4, 30, 36, 12, '#8a7f86');
  for (let k = 0; k < 12; k++) S(4 + k * 3, 27 + (h2(k, 4) % 4), 3, 15, '#5c6374');
  for (let k = 0; k < 9; k++) S(5 + (h2(k, 7) % 34), 33 + (h2(k, 8) % 8), 1, 1, '#ffe08a');
  // the pointed top
  for (let k = 0; k < 9; k++) {
    S(4, 5 + k, 9 - k, 1, '#b9b29f');
    S(31 + k, 5 + k, 9 - k, 1, '#b9b29f');
  }
  for (let y = 12; y < 42; y += 6) {
    S(4, y, 36, 2, '#a59e8b');
    S(4, y, 36, 1, '#d6d0be');
    S(4, y + 2, 36, 1, '#4f4a40');
  }
  S(21, 5, 2, 37, '#a59e8b');
});

/** A bell cut in half, with its measures. */
const profileBoard = wall('profileBoard', 50, 40, (S) => {
  S(0, 0, 50, 40, OAK_DARK);
  S(1, 1, 48, 38, '#e2d7b6');
  const half = [4, 6, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 17, 18];
  half.forEach((r, k) => {
    S(24 - r, 9 + k, 3, 1, '#8a5a35');
    S(23 + r, 9 + k, 3, 1, '#8a5a35');
  });
  S(20, 7, 10, 2, '#8a5a35');
  S(23, 4, 4, 3, '#8a5a35');
  // the clapper hangs in the middle
  S(24, 9, 1, 16, '#33405e');
  disc(S, 24, 27, 2, '#33405e');
  for (let x = 6; x < 44; x += 3) S(x, 33, 2, 1, '#a83232');
  S(6, 31, 1, 5, '#a83232');
  S(43, 31, 1, 5, '#a83232');
  S(3, 5, 9, 1, INK);
  S(3, 8, 7, 1, INK);
  S(38, 5, 9, 1, INK);
  S(40, 8, 7, 1, INK);
});

/** Both sides of one sheet: the stair with the grand signature of a master, and a small open door. */
const stairSheet = wall('stairSheet', 78, 46, (S) => {
  S(0, 0, 46, 46, '#8f7434');
  S(0, 0, 46, 1, '#f0d58c');
  S(2, 2, 42, 42, '#e9dfc0');
  // the winding stair in fine lines
  for (let n = 0; n < 15; n++) {
    const a = n * 0.62;
    const [x, y] = [Math.round(23 + Math.cos(a) * 9), 33 - n * 2];
    const [x0, x1] = [Math.min(23, x), Math.max(23, x)];
    S(x0, y, x1 - x0 + 1, 1, '#33405e');
    S(x, y - 5, 1, 5, '#7f8aa0');
  }
  S(23, 4, 1, 31, '#33405e');
  // the signature: loops, bigger than the drawing deserves
  for (let k = 0; k < 24; k++) S(10 + k, 40 + Math.round(Math.sin(k * 0.9) * 2), 1, 2, '#7a2430');
  S(8, 43, 30, 1, '#7a2430');
  // the back of it
  S(50, 6, 28, 34, OAK_DARK);
  S(50, 6, 28, 1, OAK_LIT);
  S(52, 8, 24, 30, '#ddd1ac');
  for (let k = 0; k < 16; k++) S(53 + (h2(k, 2) % 21), 9 + (h2(k, 5) % 27), 2, 1, '#d0c49d');
  openDoor(S, 58, 16, '#33405e', '#ffe08a');
});

export const chapter012Assets: AssetDef[] = [callBoard, bellDoor, ringersPhoto, pealBoard, louvres, profileBoard, stairSheet];
