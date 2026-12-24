/** Wall art of Chapter 20, the Open Door: the door of the house, the mirror, the drawn door, fifty plans, the rules of the model, the picture of the long table. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { openDoor } from './chapter011';
import { disc, wall } from './kit';

const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';

/** The front door from inside: it stands open to a street in the evening; over it the small sign. */
const houseDoor = wall('houseDoor', 64, 54, (S) => {
  S(4, 0, 40, 54, OAK_DARK);
  S(5, 0, 38, 53, OAK);
  S(4, 0, 40, 1, OAK_LIT);
  // the sign over the door
  S(16, 1, 16, 15, PAPER);
  openDoor(S, 18, 2, '#33405e', '#ffe08a');
  // outside: evening, two houses, a street lamp, the path
  S(8, 17, 32, 36, '#3f5a86');
  S(8, 17, 32, 9, '#2f4470');
  S(8, 34, 32, 6, '#8a7a9a');
  for (const [x, y] of [[12, 20], [21, 23], [30, 19], [36, 24]]) S(x, y, 1, 1, '#ffffff');
  S(9, 28, 10, 14, '#4a3f52');
  for (let k = 0; k < 6; k++) S(9 + k, 27 - k, 10 - 2 * k, 1, '#6a3f3a');
  S(12, 32, 3, 4, '#ffd873');
  S(27, 26, 1, 17, '#22262e');
  disc(S, 27, 25, 2, '#ffe9a8');
  S(8, 42, 32, 11, '#5f7a4a');
  for (let k = 0; k < 11; k++) S(20 - Math.floor(k * 0.7), 42 + k, 7 + Math.floor(k * 1.4), 1, k % 4 === 3 ? '#a89878' : '#c4b494');
  // the leaf, swung in; it has a handle and no keyhole
  for (let k = 0; k < 19; k++) {
    const y = 17 - Math.floor(k * 0.24);
    S(40 + k, y, 1, 54 - y, k > 16 || !k ? OAK_DARK : '#3f7a6a');
    if (k > 2 && k < 15) {
      S(40 + k, y + 4, 1, 11, '#569583');
      S(40 + k, y + 20, 1, 13, '#569583');
    }
  }
  S(54, 32, 3, 3, BRASS);
  S(54, 32, 1, 1, '#fff3cf');
});

/** An oval mirror in a gold frame, a note in its corner. */
const hallMirror = wall('hallMirror', 42, 50, (S) => {
  const oval = (r: number, c: string) => {
    for (let y = -24 + r; y <= 24 - r; y++) {
      const w = Math.floor((20 - r) * Math.sqrt(1 - (y / (25 - r)) ** 2));
      S(20 - w, 24 + y, 2 * w + 1, 1, c);
    }
  };
  oval(0, '#7a5a1e');
  oval(1, BRASS);
  oval(4, '#6f8fa0');
  oval(5, '#a9c6d0');
  for (let k = 0; k < 14; k++) S(11 + k, 26 - k, 3, 1, '#d6e8ec');
  for (let k = 0; k < 9; k++) S(20 + k, 33 - k, 2, 1, '#d6e8ec');
  S(18, 0, 5, 2, '#f0d890');
  // the note
  S(27, 34, 13, 12, '#8d7d5c');
  S(26, 33, 13, 12, '#fbf6e6');
  for (const [k, w] of [9, 7, 9, 4].entries()) S(28, 35 + k * 2, w, 1, '#8d8467');
});

/** A sheet of paper as big as a door, with a door drawn on it in pencil. */
const drawnDoor = wall('drawnDoor', 52, 53, (S) => {
  S(1, 1, 51, 52, '#4a6460');
  S(0, 0, 50, 52, PAPER);
  S(0, 51, 50, 1, '#cfc6ac');
  for (const x of [1, 46]) S(x, 0, 3, 2, '#d9a72e');
  // a pencil line is not quite even
  const line = (x: number, y: number, w: number, h: number) => {
    for (let k = 0; k < Math.max(w, h); k++) S(w > h ? x + k : x, w > h ? y : y + k, 1, 1, h2(x + k, y, 5) % 5 ? '#4f4a48' : '#8a837a');
  };
  line(8, 4, 35, 1);
  line(8, 5, 1, 45);
  line(42, 5, 1, 45);
  line(11, 7, 29, 1);
  line(11, 7, 1, 43);
  line(39, 7, 1, 43);
  line(5, 50, 41, 1);
  for (const [y, h] of [[11, 14], [30, 16]]) {
    line(15, y, 21, 1);
    line(15, y + h, 21, 1);
    line(15, y, 1, h);
    line(35, y, 1, h);
    // a little shade in the corner of the panels
    for (let k = 0; k < 6; k++) S(16 + k * 2, y + h - 2 - k, 2, 1, '#c5bca6');
  }
  // the handle, drawn with more care than the rest
  S(35, 26, 4, 3, '#4f4a48');
  S(36, 27, 2, 1, '#c5bca6');
  S(31, 27, 5, 1, '#4f4a48');
  // the measures at the side
  line(3, 5, 1, 45);
  S(2, 5, 3, 1, '#b8322c');
  S(2, 49, 3, 1, '#b8322c');
});

/** Ten by five small plans, each another room; under each a line that stayed empty. */
const fiftyPlans = wall('fiftyPlans', 92, 48, (S) => {
  S(0, 0, 92, 48, OAK_DARK);
  S(1, 1, 90, 46, '#8a6a48');
  for (let n = 0; n < 50; n++) {
    const [x, y] = [2 + (n % 10) * 9, 2 + Math.floor(n / 10) * 9];
    S(x, y, 7, 8, n % 7 === 3 ? '#dfe8ee' : PAPER);
    const c = n < 20 ? '#33405e' : '#8d97ad';
    // walls with a gap for the door
    S(x + 1, y + 1, 5, 1, c);
    S(x + 1, y + 1, 1, 4, c);
    S(x + 5, y + 1, 1, 4, c);
    S(x + 1, y + 5, 5, 1, c);
    const [u, v] = [[3, 1], [5, 3], [3, 5], [1, 3]][h2(n, 3) % 4];
    S(x + u, y + v, 1, 1, n < 20 ? '#e8a02e' : PAPER);
    S(x + 1, y + 6, 3, 1, '#b8a988');
  }
});

/** How the model works: two rooms whose doors look at each other, and a door that looks at a wall, crossed out. */
const modelRules = wall('modelRules', 92, 48, (S) => {
  S(1, 1, 91, 47, '#6f5a24');
  S(0, 0, 90, 46, PAPER);
  S(43, 0, 3, 2, '#c0392f');
  drawTextCentered(S, 0, 90, 4, tr('MAKET KURALLARI', 'RULES OF THE MODEL'), '#b8322c');
  S(6, 11, 78, 1, INK);
  const roomAt = (x: number, c: string, right: boolean, left: boolean) => {
    S(x, 15, 17, 17, INK);
    S(x + 2, 17, 13, 13, c);
    if (right) S(x + 15, 21, 2, 5, c);
    if (left) S(x, 21, 2, 5, c);
  };
  // right: light goes from room to room
  S(0, 21, 5, 5, '#ffe9a8');
  roomAt(5, '#ffd873', true, true);
  roomAt(23, '#ffd873', false, true);
  S(22, 21, 1, 5, '#ffd873');
  for (let k = 0; k < 8; k++) S(18 + k, k < 3 ? 37 + k : 41 - k, 2, 2, '#3c7a4a');
  // wrong: a door looks at a wall
  roomAt(50, '#ffd873', true, false);
  roomAt(68, '#8d97ad', false, false);
  for (let k = 0; k < 8; k++) {
    S(63 + k, 35 + k, 2, 1, '#b8322c');
    S(63 + k, 42 - k, 2, 1, '#b8322c');
  }
});

/** Ten people at a long table. The one in the middle has grey hair, round glasses and a pencil behind the ear. */
const longTablePhoto = wall('longTablePhoto', 104, 53, (S) => {
  S(0, 0, 104, 46, '#7a5a1e');
  S(1, 1, 102, 44, BRASS);
  S(1, 1, 102, 1, '#f0d890');
  S(4, 4, 96, 38, '#6b4a3a');
  for (let x = 4; x < 100; x += 6) S(x, 4, 1, 24, '#5f4032');
  const guest = (x: number, y: number, skin: string, hair: string, coat: string) => {
    S(x - 4, y + 8, 9, 14, coat);
    S(x - 3, y + 7, 7, 1, coat);
    S(x - 2, y, 5, 7, skin);
    S(x - 3, y - 1, 7, 2, hair);
    S(x - 3, y + 1, 1, 3, hair);
    S(x + 3, y + 1, 1, 3, hair);
    S(x - 1, y + 3, 1, 1, INK);
    S(x + 1, y + 3, 1, 1, INK);
    S(x - 1, y + 5, 3, 1, '#a8503c');
  };
  // behind: the driver, the journalist, the photographer, the postmaster, the grandchild of the miller
  guest(26, 9, '#c98f66', '#22304a', '#2b3f66');
  guest(43, 9, '#f0c9a0', '#8a4a2a', '#5a6a4a');
  guest(65, 8, '#eec7a0', '#d8d2c4', '#3a3a40');
  guest(81, 9, '#b07a54', '#3c5a44', '#3c5a44');
  guest(95, 11, '#f0c9a0', '#c98a3a', '#a85a7a');
  // in front: the miller, the bell founder, the glassmaker, the toymaker
  guest(17, 14, '#eec7a0', '#ffffff', '#e8e2d2');
  guest(35, 14, '#d9a77c', '#6b4630', '#8a5a34');
  guest(73, 14, '#d9a77c', '#4a3020', '#3f7a86');
  guest(88, 14, '#f0c9a0', '#a83a30', '#d9a72e');
  // the one in the middle
  S(47, 21, 13, 12, '#33405e');
  S(51, 20, 5, 4, PAPER);
  S(49, 9, 9, 11, '#f0cfa8');
  S(48, 7, 11, 4, '#c5c9cc');
  S(47, 9, 2, 6, '#c5c9cc');
  S(58, 9, 2, 6, '#c5c9cc');
  for (const x of [49, 54]) {
    S(x, 12, 4, 4, '#4a3a2a');
    S(x + 1, 13, 2, 2, '#e6f0f2');
    S(x + 1, 13, 1, 2, INK);
  }
  S(53, 13, 1, 1, '#4a3a2a');
  S(51, 18, 5, 1, '#a8503c');
  S(57, 8, 5, 1, '#f0b52e');
  S(62, 8, 1, 1, INK);
  // the table; the headset lies where nobody sits
  S(4, 31, 96, 11, '#f2ebdb');
  S(4, 31, 96, 1, '#ffffff');
  S(4, 37, 96, 1, '#dcd3bf');
  S(6, 27, 6, 1, INK);
  S(5, 28, 2, 4, INK);
  S(11, 28, 2, 4, INK);
  for (const x of [20, 34, 66, 78]) S(x, 33, 7, 2, '#b9c9d0');
  S(47, 32, 4, 3, '#8a5a34');
  S(92, 28, 6, 4, '#e2ad3a');
  S(90, 26, 3, 3, '#3f7a56');
  S(89, 27, 1, 1, '#e8842f');
  // the plate under the frame
  S(25, 45, 54, 8, '#7a5a1e');
  S(26, 45, 52, 7, '#e8cc80');
  drawTextCentered(S, 26, 52, 46, tr('GELDİ', 'HERE AT LAST'), '#3a2a10');
});

export const chapter020Assets: AssetDef[] = [houseDoor, hallMirror, drawnDoor, fiftyPlans, modelRules, longTablePhoto];
