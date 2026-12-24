/** Wall art of Chapter 18, the Forgetful Duck: the toy shelf, the window with the nose marks, the tools, the song of the duck, heights, boxes. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#efe6cc';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';

/** A small duck from the side, looking left; `hat`: with a hat on. */
function duck(S: Pen, x: number, y: number, c: string, hat = false) {
  S(x + 1, y + 2, 3, 2, c);
  S(x, y + 3, 1, 1, '#e8842f');
  S(x + 3, y + 4, 6, 3, c);
  S(x + 8, y + 3, 1, 1, c);
  S(x + 4, y + 7, 4, 1, '#e8842f');
  S(x + 2, y + 2, 1, 1, INK);
  if (!hat) return;
  S(x, y + 1, 5, 1, '#8e2420');
  S(x + 1, y - 1, 3, 2, '#c0392f');
}

const boards = (S: Pen, w: number, h: number, back: string) => {
  S(0, 0, w, h, OAK_DARK);
  S(2, 2, w - 4, h - 4, back);
  S(0, 0, w, 2, OAK_LIT);
};

/** Two shelves of toys, a name under every one; one place is empty. */
const toyShelf = wall('toyShelf', 96, 48, (S) => {
  boards(S, 96, 48, '#5f3b26');
  for (const y of [21, 43]) {
    S(2, y, 92, 5, OAK);
    S(2, y, 92, 1, '#c08a58');
  }
  const tag = (x: number, y: number, w: number) => {
    S(x, y + 1, w, 3, PAPER);
    S(x + 1, y + 2, w - 2, 1, '#8d8467');
  };
  // above: a train, a clown, two balls
  S(6, 14, 11, 5, '#3f7f86');
  S(17, 9, 7, 10, '#3f7f86');
  S(18, 11, 5, 3, '#ffe39a');
  S(16, 8, 9, 1, INK);
  S(8, 10, 2, 4, INK);
  S(26, 13, 11, 6, '#d9a72e');
  S(28, 14, 2, 2, '#ffe39a');
  S(32, 14, 2, 2, '#ffe39a');
  for (const x of [8, 13, 20, 28, 34]) disc(S, x, 19, 1, INK);
  tag(12, 21, 16);
  S(48, 13, 9, 8, '#c9629a');
  for (const [x, y] of [[50, 15], [54, 17], [51, 19]]) S(x, y, 1, 1, '#fff3cf');
  disc(S, 52, 9, 3, '#f7dcc0');
  S(47, 8, 2, 3, '#dd7d2c');
  S(56, 8, 2, 3, '#dd7d2c');
  S(51, 3, 3, 3, '#4a8fb8');
  S(52, 2, 1, 1, '#ffe08a');
  S(52, 9, 1, 1, '#d8463c');
  S(51, 7, 1, 1, INK);
  S(53, 7, 1, 1, INK);
  S(51, 11, 3, 1, '#b8322c');
  tag(47, 21, 11);
  disc(S, 70, 15, 5, '#c0392f');
  S(65, 14, 11, 3, '#fff3cf');
  disc(S, 83, 16, 4, '#4a8fb8');
  S(82, 12, 3, 9, '#fff3cf');
  tag(71, 21, 12);
  // below: a robot, the empty place, a rabbit, a small ship
  S(8, 32, 10, 9, '#8d989e');
  S(9, 26, 8, 6, '#aeb6bb');
  S(10, 28, 2, 2, '#ffe08a');
  S(14, 28, 2, 2, '#ffe08a');
  S(12, 23, 1, 3, '#8d989e');
  S(12, 22, 1, 1, '#d8463c');
  S(5, 33, 3, 2, '#aeb6bb');
  S(18, 33, 3, 2, '#aeb6bb');
  S(9, 41, 3, 2, '#5d676c');
  S(14, 41, 3, 2, '#5d676c');
  S(11, 35, 4, 2, '#c0392f');
  tag(7, 43, 12);
  // where something stood for years the board is lighter
  S(30, 42, 17, 1, '#e3c08c');
  S(32, 41, 13, 1, '#7d5236');
  S(28, 44, 21, 4, '#fff8e2');
  duck(S, 34, 39 + 1, '#6d4630');
  S(30, 45, 17, 1, INK);
  disc(S, 60, 36, 4, '#d9d0c2');
  S(56, 38, 9, 5, '#d9d0c2');
  S(57, 26, 2, 7, '#d9d0c2');
  S(61, 26, 2, 7, '#d9d0c2');
  S(58, 35, 1, 1, INK);
  S(62, 35, 1, 1, INK);
  S(60, 37, 1, 1, '#c97b72');
  tag(54, 43, 13);
  S(74, 39, 16, 2, '#7a3d30');
  S(76, 41, 12, 2, '#5b2a20');
  S(82, 25, 1, 14, '#c79d69');
  for (let y = 0; y < 11; y++) S(82 - Math.ceil(y * 0.6), 27 + y, Math.ceil(y * 0.6), 1, '#fdf6e4');
  for (let y = 0; y < 9; y++) S(83, 29 + y, Math.ceil(y * 0.6), 1, '#e9dcc0');
  tag(76, 43, 13);
});

/** The shop window from inside: a street in the evening; round marks at the height of small noses. */
const shopWindow = wall('shopWindow', 84, 44, (S) => {
  S(0, 0, 84, 44, '#3f6f68');
  S(2, 2, 80, 37, '#6fa59c');
  S(3, 3, 78, 35, '#33425f');
  for (let y = 0; y < 14; y++) S(3, 3 + y, 78, 1, ['#2b3654', '#2f3c5b', '#374663', '#43516b'][y >> 2]);
  // the houses of the other side, all their windows dark
  for (const [x, w, y, c] of [[3, 17, 12, '#232b40'], [20, 15, 8, '#28324a'], [35, 19, 14, '#212a3e'], [54, 12, 9, '#2a344d'], [66, 15, 13, '#232c42']] as const) {
    S(x, y, w, 31 - y, c);
    for (let j = y + 3; j < 28; j += 6) for (let i = x + 2; i < x + w - 2; i += 5) S(i, j, 2, 3, '#1a2133');
  }
  S(3, 31, 78, 7, '#4b4f5c');
  S(3, 31, 78, 1, '#6d7280');
  // a street lamp, its light on the ground
  S(48, 14, 1, 18, '#141a28');
  disc(S, 48, 13, 2, '#ffe39a');
  for (let r = 0; r < 14; r++) S(41 + (h2(r, 3) % 14), 33 + (h2(r, 5) % 4), 2, 1, '#8a8570');
  for (let k = 0; k < 26; k++) S(4 + (h2(k, 1) % 76), 4 + (h2(k, 2) % 30), 1, 1, '#dfe6ee');
  // the marks: two hands and a nose, low on the glass
  for (const [x, y] of [[16, 30], [33, 32], [62, 29], [72, 33]]) {
    disc(S, x, y, 3, '#7f8ba3');
    disc(S, x, y, 1, '#c9d3e0');
    for (const d of [-6, 6]) {
      S(x + d - 1, y - 1, 3, 3, '#6c7891');
      S(x + d - 1, y - 3, 1, 2, '#6c7891');
      S(x + d + 1, y - 3, 1, 2, '#6c7891');
    }
  }
  S(27, 3, 2, 35, '#6fa59c');
  S(55, 3, 2, 35, '#6fa59c');
  S(0, 39, 84, 5, '#8a5a34');
  S(0, 39, 84, 1, '#c08a58');
  // the name on the glass, seen from behind
  for (let k = 0; k < 7; k++) S(30 + k * 3, 5 + (k % 2), 2, 2, '#e8c65a');
});

/** A board with the outline of every tool; under the smallest hammer hangs a note. */
const toolWall = wall('toolWall', 88, 44, (S) => {
  S(0, 0, 88, 44, '#5b4630');
  S(1, 1, 86, 42, '#c9b48a');
  for (let y = 4; y < 42; y += 5) for (let x = 4; x < 86; x += 5) S(x, y, 1, 1, '#a08b62');
  const hammer = (x: number, y: number, s: number, c: string, head: string) => {
    S(x, y, s * 3, Math.max(2, s), head);
    S(x + s, y + Math.max(2, s), Math.max(1, s - 1), s * 5, c);
  };
  // the line round a tool is painted a little bigger than the tool
  S(5, 5, 14, 6, '#fff3cf');
  S(9, 5, 5, 27, '#fff3cf');
  hammer(6, 6, 4, OAK, '#6d767b');
  S(22, 5, 11, 5, '#fff3cf');
  S(25, 5, 4, 20, '#fff3cf');
  hammer(23, 6, 3, OAK, '#6d767b');
  S(36, 5, 8, 4, '#fff3cf');
  S(38, 5, 3, 14, '#fff3cf');
  hammer(37, 6, 2, OAK, '#8d989e');
  S(33, 21, 19, 13, '#fff8e2');
  S(33, 21, 19, 1, '#d9cfb4');
  S(42, 20, 1, 2, '#c0392f');
  for (const [y, w] of [[24, 14], [27, 11], [30, 13]]) S(35, y, w, 1, '#6d6455');
  // a saw, pliers, a screwdriver whose hook is bare
  S(54, 5, 29, 9, '#fff3cf');
  for (let x = 0; x < 20; x++) S(55 + x, 6, 1, 4 + Math.floor(x / 7), '#aeb6bb');
  for (let x = 0; x < 20; x += 2) S(55 + x, 10 + Math.floor(x / 7), 1, 1, '#7c868b');
  S(75, 6, 7, 7, OAK);
  S(77, 8, 3, 3, '#fff3cf');
  S(57, 18, 9, 22, '#fff3cf');
  S(58, 19, 2, 8, '#8d989e');
  S(63, 19, 2, 8, '#8d989e');
  S(60, 25, 3, 3, '#5d676c');
  S(58, 28, 2, 11, '#c0392f');
  S(63, 28, 2, 11, '#c0392f');
  for (let y = 18; y < 40; y++) for (const x of [71, 77]) if (y < 27 || x) S(x + (y < 28 ? (x < 74 ? 2 : -2) : 0), y, 1, 1, '#fff3cf');
  S(71, 28, 3, 1, '#fff3cf');
  S(75, 28, 3, 1, '#fff3cf');
  S(73, 18, 3, 1, '#fff3cf');
  S(71, 39, 7, 1, '#fff3cf');
  S(74, 17, 1, 2, INK);
  S(6, 36, 24, 4, '#8a5a34');
  for (let k = 0; k < 6; k++) S(8 + k * 4, 32, 2, 5, ['#c0392f', '#4a8fb8', '#d9a72e'][k % 3]);
});

/** The big sheet with the song: ducks round the edge, one of them with a hat. */
const duckSong = wall('duckSong', 60, 46, (S) => {
  S(1, 2, 59, 44, '#8b9c7c');
  S(0, 0, 58, 44, '#fff8e2');
  S(0, 43, 58, 1, '#d9cfb4');
  for (const [x, y] of [[0, 0], [55, 0], [0, 41], [55, 41]]) S(x, y, 3, 3, '#e8c65a');
  drawTextCentered(S, 0, 58, 13, tr('ÖRDEK', 'DUCK'), '#b8322c');
  // the verses: a question in blue, an answer in red
  for (let k = 0; k < 3; k++) {
    S(14, 20 + k * 5, 20 + ((k * 7) % 9), 1, '#4a78ad');
    S(17, 22 + k * 5, 24 - ((k * 5) % 8), 1, '#c0564a');
  }
  const c = ['#e2ad3a', '#d98a3a', '#5d9a4b', '#c9629a', '#4a8fb8'];
  [5, 17, 29, 41].forEach((x, k) => duck(S, x, 2, c[k], k === 2));
  [5, 17, 29, 41].forEach((x, k) => duck(S, x, 34, c[(k + 2) % 5]));
  [13, 23].forEach((y, k) => {
    duck(S, 2, y, c[(k + 4) % 5]);
    duck(S, 46, y, c[(k + 1) % 5]);
  });
});

/** The heights of the children, a name beside each; at the top one line more, without a name. */
const heightMarks = wall('heightMarks', 30, 50, (S) => {
  S(2, 0, 4, 50, '#e8d9b4');
  S(2, 0, 1, 50, '#fff3d6');
  for (let y = 2; y < 50; y += 3) S(2, y, y % 2 ? 3 : 2, 1, '#7a6a4a');
  for (const [y, c, w] of [[22, '#b8322c', 11], [26, '#3f6f9a', 14], [31, '#4f7f3f', 9], [35, '#a8562a', 13], [41, '#7a4f8a', 8]] as const) {
    S(6, y, 8, 1, c);
    for (let x = 0; x < w; x++) if (h2(x, y) % 4) S(16 + x, y - 1 + (h2(x, y, 2) % 3), 1, 1, c);
  }
  S(6, 4, 20, 1, INK);
  S(24, 3, 1, 3, INK);
  // where the name would be: a dotted line
  for (let x = 12; x < 28; x += 2) S(x, 9, 1, 1, '#6d7f64');
});

/** Shoeboxes with numbers, 2, 3, 4 … and 50 at the end. */
const boxShelf = wall('boxShelf', 112, 48, (S) => {
  boards(S, 112, 48, '#3d2a1f');
  const row = (y: number, list: (string | null)[]) => {
    S(2, y + 13, 108, 2, OAK_LIT);
    list.forEach((n, k) => {
      const x = 4 + k * 15;
      const c = ['#b98a5e', '#8f9aa8', '#a8707a', '#97a27a'][h2(k, y) % 4];
      S(x, y + 3, 13, 10, c);
      S(x - 1, y + 2, 15, 3, h2(k, y, 4) % 2 ? '#d9c4a0' : '#c9ab84');
      S(x - 1, y + 5, 15, 1, '#2a1c14');
      if (!n) return;
      S(x + 2, y + 6, 9, 7, '#fff8e2');
      drawText(S, x + (n.length > 1 ? 3 : 5), y + 7, n, INK);
    });
  };
  row(2, ['2', '3', '4', '5', '6', '7', '8']);
  row(17, ['9', '10', '11', '12', '13', '14', '15']);
  row(32, ['16', '17', '18', null, null, '49', '50']);
  // between them the row goes on
  for (const x of [55, 60, 65, 70, 75]) S(x, 41, 2, 2, '#fff8e2');
});

export const chapter018Assets: AssetDef[] = [toyShelf, shopWindow, toolWall, duckSong, heightMarks, boxShelf];
