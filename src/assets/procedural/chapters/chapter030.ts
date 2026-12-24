/** Wall art of Chapter 30, The Moody Lamps: a door that for once is ajar, the order for fifty lamps with two signs under it, a town in crayon with one dot too many, the same town at night, and a street door with a lamp above it. */
import type { AssetDef } from '../../types';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f6eed8';
const PAPER_DARK = '#c9bc98';
const INK = '#2f2620';
const OAK = '#9a6a3c';
const OAK_DARK = '#5a3a1e';
const RED = '#c8463c';
const BRASS = '#d9b04c';
const BRASS_DARK = '#94712c';
const NIGHT = '#1c2848';
const DARKER = '#141d38';
const STAR = '#fff6da';
const LIT = '#ffd873';

/** The light-keeper's sign: a small flame, `s` its height. */
function flame(S: Pen, cx: number, y: number, s: number) {
  for (let k = 0; k < s; k++) {
    const w = Math.round(Math.sin(((k + 0.6) / s) ** 1.6 * 2.6) * s * 0.32);
    S(cx - w, y + k, w * 2 + 1, 1, k > s * 0.55 ? '#ffc23c' : '#f0843a');
  }
  S(cx, y + s - Math.ceil(s * 0.4), 1, Math.ceil(s * 0.3), '#fff6c8');
}

/** The architect's sign: a small open door. */
function openDoor(S: Pen, x: number, y: number, w: number, h: number) {
  S(x, y, w, h, INK);
  S(x + 1, y + 1, w - 2, h - 1, PAPER);
  for (let k = 0; k < Math.floor(w * 0.55); k++) S(x + 1 + k, y + 1 + Math.floor(k / 2), 1, h - 1 - Math.floor(k / 3), k === Math.floor(w * 0.55) - 1 ? INK : '#c88a4c');
}

/** The frame of the shop's door and the lamp on its sign. */
function shopFrame(S: Pen) {
  S(0, 0, 60, 56, OAK_DARK);
  S(2, 2, 56, 54, '#7a5230');
  S(8, 3, 44, 9, PAPER);
  S(8, 3, 44, 1, BRASS);
  S(8, 11, 44, 1, BRASS);
  // on the sign: a lamp between two flames
  S(28, 9, 5, 2, BRASS_DARK);
  S(29, 5, 3, 4, LIT);
  S(28, 4, 5, 1, BRASS_DARK);
  flame(S, 18, 5, 5);
  flame(S, 42, 5, 5);
}

/** The door a hand wide open: dark inside, but a cup steams. */
const shopDoorAjar = wall('shopDoorAjar', 60, 56, (S) => {
  shopFrame(S);
  S(14, 14, 32, 42, DARKER);
  // the leaf, shown a little from the side
  for (let x = 0; x < 23; x++) S(14 + x, 14 + Math.floor(x / 9), 1, 42 - Math.floor(x / 7), x % 6 === 5 ? '#6f4824' : OAK);
  S(17, 20, 16, 12, '#6f4824');
  S(18, 21, 14, 10, '#26303f');
  S(24, 21, 1, 10, '#6f4824');
  S(36, 16, 1, 39, OAK_DARK);
  S(33, 38, 2, 4, BRASS);
  // two cups in the gap, and what rises from them
  S(39, 47, 6, 1, '#3f4a68');
  for (const [x, y] of [[41, 44], [42, 42], [41, 40], [42, 37]]) S(x, y, 1, 2, '#6f7ca4');
  S(40, 46, 3, 1, '#8f9cc4');
});

/** The same door, wide open. */
const shopDoorOpen = wall('shopDoorOpen', 60, 56, (S) => {
  shopFrame(S);
  S(14, 14, 32, 42, '#c88a54');
  S(14, 14, 32, 2, '#8a5a34');
  // the warm room behind it: lamps in rows, the corner of an armchair
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { S(18 + c * 5, 20 + r * 6, 3, 3, r * 6 + c < 14 ? LIT : '#8a6a48'); S(19 + c * 5, 19 + r * 6, 1, 1, BRASS_DARK); }
  S(30, 42, 12, 14, '#4a6a5a');
  S(28, 48, 16, 8, '#5a7e6c');
  for (let x = 0; x < 6; x++) S(8 + x, 14 + x, 1, 42 - x, x % 3 ? OAK : '#6f4824');
});

/** Drawings of lamps that became none: a pot, a boot, a lamp with legs, and one that was good. */
const lampPlans = wall('lampPlans', 72, 30, (S) => {
  S(0, 0, 72, 30, '#2f4a6a');
  S(1, 1, 70, 28, '#3a5a80');
  for (let x = 6; x < 70; x += 8) S(x, 1, 1, 28, '#446690');
  for (let y = 6; y < 28; y += 7) S(1, y, 70, 1, '#446690');
  const W = '#dfeaf6';
  const sketch = (x: number, rows: readonly string[]) => rows.forEach((r, y) => [...r].forEach((c, k) => c === '#' && S(x + k, 5 + y, 1, 1, W)));
  sketch(6, ['...###...', '..#...#..', '.#######.', '.#..#..#.', '.#..#..#.', '.#..#..#.', '..#...#..', '...###...', '...#.#...', '..#####..']);
  sketch(22, ['####.....', '#..#.....', '#..#.....', '#..#.....', '#..#.....', '#...###..', '#......#.', '#......#.', '########.', '##....##.']);
  sketch(38, ['...###...', '..#...#..', '..#.#.#..', '..#...#..', '..#####..', '...#.#...', '..#...#..', '..#...#..', '.##...##.']);
  sketch(55, ['....#....', '...###...', '..#...#..', '.#.....#.', '.#..#..#.', '.#..#..#.', '..#...#..', '...###...', '..#####..']);
  // three crossed out, the last with a tick
  for (const x of [6, 22, 38]) for (let k = 0; k < 11; k++) { S(x + k - 1, 5 + k, 1, 1, '#ff8a7a'); S(x + 9 - k, 5 + k, 1, 1, '#ff8a7a'); }
  for (let k = 0; k < 3; k++) S(56 + k, 21 + k, 1, 2, '#8ae08a');
  for (let k = 0; k < 6; k++) S(59 + k, 22 - k, 1, 2, '#8ae08a');
});

/** The order of summer 1953: fifty small lamps, and under them two signs side by side. */
const lampOrder = wall('lampOrder', 52, 42, (S) => {
  S(0, 0, 52, 42, OAK_DARK);
  S(1, 1, 50, 40, OAK);
  S(3, 3, 46, 36, PAPER);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
    const [x, y] = [6 + c * 4, 6 + r * 3];
    S(x, y, 2, 1, ['#c8843c', '#4a7a9a', '#8a5a9a', '#5a8a4a'][h2(c, r) % 4]);
    S(x + (h2(c, r + 9) % 2), y - 1, 1, 1, INK);
  }
  S(6, 22, 40, 1, PAPER_DARK);
  openDoor(S, 14, 25, 9, 12);
  flame(S, 32, 25, 11);
  S(13, 37, 12, 1, INK);
  S(27, 37, 11, 1, INK);
  S(25, 2, 2, 2, RED);
});

/** The town in crayon: fifty houses with a yellow window each, and at the rim, where no house is, a yellow dot and a big question mark. */
const crayonTown = wall('crayonTown', 100, 46, (S) => {
  S(0, 0, 100, 46, '#fffaf0');
  S(0, 0, 100, 1, PAPER_DARK);
  S(0, 45, 100, 1, PAPER_DARK);
  // green for the ground, with the white of the paper between the strokes; a blue river
  for (let y = 5; y < 44; y++) for (let x = 2; x < 98; x++) if ((x + y * 2 + (h2(y, 3) % 3)) % 4 < 2) S(x, y, 1, 1, '#a8d08c');
  for (let x = 2; x < 98; x++) S(x, 41 - Math.round(Math.sin(x * 0.09) * 1.6), 1, 2, '#6fb4e0');
  // a sun with a smile
  disc(S, 8, 7, 4, '#ffd23c');
  S(6, 6, 1, 1, INK);
  S(10, 6, 1, 1, INK);
  S(7, 9, 3, 1, INK);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
    const s = h2(c + 3, r + 7);
    const [x, y] = [4 + c * 7 + (r % 2) * 2, 13 + r * 5 + (s % 2)];
    S(x, y, 4, 3, ['#e8806a', '#6a9ad0', '#c88ac8', '#e8a84c', '#8ab0a0'][(s >>> 3) % 5]);
    S(x, y - 1, 4, 1, '#8a4a34');
    S(x + 1, y - 2, 2, 1, '#8a4a34');
    S(x + 1, y, 2, 2, '#ffe23c');
  }
  // the one too many
  disc(S, 84, 32, 2, '#ffe23c');
  S(83, 28, 3, 1, '#ffb03c');
  for (const [x, y, w, h] of [[82, 10, 8, 2], [80, 12, 3, 3], [89, 12, 3, 5], [86, 17, 4, 2], [85, 19, 2, 3], [85, 24, 2, 2]]) S(x, y, w, h, RED);
  for (const [x, y] of [[1, 1], [97, 1], [1, 43], [97, 43]]) S(x, y, 2, 2, BRASS);
});

/** A duck in crayon, with a crown. Its painter had a model with much patience. */
const crayonDuck = wall('crayonDuck', 28, 26, (S) => {
  S(0, 0, 28, 26, '#fffaf0');
  S(0, 25, 28, 1, PAPER_DARK);
  disc(S, 17, 9, 4, '#ffd23c');
  for (let y = 0; y < 8; y++) S(5 + Math.floor(y * 0.8), 13 + y, 17 - Math.floor(y * 1.2), 1, y % 3 === 2 ? '#f0b82c' : '#ffd23c');
  S(4, 12, 3, 2, '#ffd23c');
  S(21, 9, 4, 2, '#f0843a');
  S(18, 7, 1, 2, INK);
  for (const x of [14, 17, 20]) S(x, 2, 1, 2, '#e8a02c');
  S(14, 4, 7, 1, '#e8a02c');
  for (let x = 2; x < 26; x += 3) S(x, 22 + (x % 2), 2, 1, '#6fb4e0');
  S(13, 0, 2, 2, RED);
});

/** The shop window at night: the town, `n` of its fifty windows lit, sums in the mist on the glass, and far away, where no house is, one light more. */
const countedTown = wall('countedTown', 98, 50, (S, p) => {
  const n = Number(p.n ?? 29);
  S(0, 0, 98, 50, OAK_DARK);
  S(2, 2, 94, 44, NIGHT);
  S(2, 2, 94, 13, DARKER);
  for (let k = 0; k < 26; k++) S(3 + (h2(k, 21) % 92), 3 + (h2(k, 22) % 14), 1, 1, k % 4 ? '#8f9cc4' : STAR);
  // a hill with nothing on it, but for a light
  for (let x = 2; x < 96; x++) { const h = Math.round(20 + Math.sin(x * 0.05 + 1.4) * 5); S(x, 46 - h, 1, h, '#22345a'); }
  S(85, 19, 3, 3, 'rgba(255,190,90,0.35)');
  S(86, 20, 1, 1, '#ffb04a');
  // five rows of ten windows in crooked houses
  for (let c = 0; c < 10; c++) {
    const s = h2(c, 31);
    const top = 23 + (s % 3);
    S(4 + c * 9, top, 8, 46 - top, ['#33406a', '#3f3a5c', '#2f4a66', '#443f58'][(s >>> 4) % 4]);
    for (let k = 0; k < 4; k++) S(4 + c * 9 + k, top - 1 - k, 8 - k * 2, 1, (s >>> 6) % 2 ? '#5a3a48' : '#2c3654');
    for (let r = 0; r < 5; r++) {
      const on = ((r * 10 + c) * 23) % 50 < n;
      const [x, y] = [6 + c * 9 + ((r + c) % 2) * 2, top + 2 + r * 4];
      S(x, y, 2, 3, on ? LIT : '#1a2340');
    }
  }
  // the sums: strokes in fives, wiped out and written again
  S(8, 5, 40, 9, 'rgba(200,214,240,0.16)');
  for (let k = 0; k < 6; k++) { for (let e = 0; e < 4; e++) S(10 + k * 6 + e, 7, 1, 5, e % 2 ? 'rgba(232,240,255,0.35)' : '#c4d2ee'); S(9 + k * 6, 9, 6, 1, '#c4d2ee'); }
  S(48, 2, 2, 44, OAK_DARK);
  S(0, 46, 98, 4, OAK);
  S(0, 46, 98, 1, '#b8854c');
});

/** The door to the street, and above it the lamp for two. */
const streetDoor = wall('streetDoor', 60, 56, (S, p) => {
  const lit = !!p.lit;
  if (lit) { disc(S, 30, 9, 9, 'rgba(255,216,115,0.28)'); disc(S, 30, 9, 6, 'rgba(255,230,150,0.4)'); }
  // the lamp on its hook
  S(28, 0, 5, 1, '#3f4448');
  S(30, 1, 1, 2, '#3f4448');
  S(27, 3, 7, 2, BRASS);
  S(28, 5, 5, 6, lit ? '#ffe9a0' : '#8fa4b0');
  S(30, 6, 1, 5, lit ? '#ffffff' : '#e8e0cc');
  if (lit) S(29, 6, 3, 4, '#ffc23c');
  S(27, 11, 7, 2, BRASS_DARK);
  // the note under it: two hands and a flame
  S(24, 15, 13, 5, PAPER);
  S(26, 17, 3, 1, '#c88a6a');
  S(32, 17, 3, 1, '#c88a6a');
  S(30, 16, 1, 3, '#f0843a');
  // the door with a pane that looks into the night, and a letter slot
  S(12, 21, 36, 35, OAK_DARK);
  S(14, 23, 32, 33, '#3f6a5a');
  S(17, 25, 26, 14, BRASS_DARK);
  S(18, 26, 24, 12, NIGHT);
  for (const [x, y] of [[21, 28], [27, 31], [34, 28], [39, 33], [24, 35]]) S(x, y, 1, 1, STAR);
  S(30, 26, 1, 12, BRASS_DARK);
  S(23, 44, 14, 2, BRASS);
  S(40, 42, 2, 4, BRASS);
  S(17, 49, 26, 1, '#2f5244');
  // the bell that never rings: nobody has come in by this door for years
  S(45, 20, 1, 3, INK);
  S(44, 23, 3, 2, BRASS);
});

export const chapter030Assets: AssetDef[] = [shopDoorAjar, shopDoorOpen, lampPlans, lampOrder, crayonTown, crayonDuck, countedTown, streetDoor];
