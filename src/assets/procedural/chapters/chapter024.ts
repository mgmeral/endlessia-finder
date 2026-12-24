/** Wall art of Chapter 24, What Did the Bee Say?: the wax door (and what the bees left of it), the lesson on the blackboard, the class photo, the weather for bees. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f6eed8';
const INK = '#2f2620';
const OAK = '#8a5a30';
const OAK_DARK = '#5a3a1e';
const HONEY = '#e8a02e';
const WAX = '#f0c85a';
const WAX_LIT = '#fbe39a';
const WAX_DARK = '#c9922c';
const CHALK = '#eef2e6';

/** The outline of a cell of a comb, 6 wide and 6 high. */
const cellAt = (S: Pen, x: number, y: number, c: string) => {
  S(x + 1, y, 3, 1, c);
  S(x, y + 1, 1, 3, c);
  S(x + 4, y + 1, 1, 3, c);
  S(x + 1, y + 4, 3, 1, c);
};
/** A small bee, 9 by 7, that looks to the right. */
const smallBee = (S: Pen, x: number, y: number, c = '#f2b533') => {
  S(x + 1, y + 3, 6, 3, c);
  S(x + 2, y + 3, 1, 3, INK);
  S(x + 4, y + 3, 1, 3, INK);
  S(x + 6, y + 3, 2, 3, INK);
  S(x, y + 4, 1, 1, INK);
  S(x + 2, y + 1, 2, 2, '#ffffff');
  S(x + 4, y, 2, 3, '#e6f0f2');
};

/** The frame both doors share: wood, 60 by 56. */
const frame = (S: Pen) => {
  S(0, 0, 60, 56, OAK_DARK);
  S(1, 1, 58, 55, OAK);
  S(1, 1, 58, 1, '#a8743f');
  S(6, 6, 48, 50, OAK_DARK);
};

const waxDoor = wall('waxDoor', 60, 56, (S) => {
  frame(S);
  S(7, 7, 46, 49, WAX);
  S(7, 7, 46, 1, WAX_LIT);
  S(7, 7, 1, 49, WAX_LIT);
  S(52, 7, 1, 49, WAX_DARK);
  // two panels of comb
  for (const [y, rows] of [[11, 3], [34, 3]]) {
    S(11, y, 38, rows * 5 + 3, WAX_DARK);
    S(12, y + 1, 36, rows * 5 + 1, '#e2ab3c');
    for (let r = 0; r < rows; r++) for (let k = 0; k < 7; k++) {
      const x = 13 + k * 5 + (r % 2) * 2;
      if (x > 42) continue;
      S(x + 1, y + 2 + r * 5, 3, 3, h2(k, r + y) % 3 ? '#d0902a' : '#a86a18');
      cellAt(S, x, y + 1 + r * 5, WAX_LIT);
    }
  }
  // it ran a little, a long time ago
  for (const [x, h] of [[15, 5], [24, 3], [38, 6], [46, 4]]) {
    S(x, 52 - h, 2, h + 4, WAX_LIT);
    S(x, 55, 3, 1, WAX_LIT);
  }
  // the handle, a little crooked since somebody took it off
  S(44, 30, 5, 2, WAX_DARK);
  S(45, 29, 5, 2, WAX_LIT);
  S(43, 31, 2, 2, WAX_LIT);
  smallBee(S, 27, 27);
});

const openWaxDoor = wall('openWaxDoor', 60, 56, (S) => {
  frame(S);
  // warm light and hanging candles
  S(7, 7, 46, 49, '#6a4426');
  S(7, 40, 46, 16, '#8a5a30');
  for (let r = 3; r > 0; r--) disc(S, 30, 26, r * 6, ['#c98a3a', '#a86e32', '#855530'][r - 1]);
  for (let k = 0; k < 8; k++) {
    const x = 11 + k * 5;
    S(x, 7, 1, 4, '#fff6da');
    S(x - 1, 11, 3, 12 + (k % 3), k % 2 ? '#f3d06a' : '#fbe39a');
  }
  // what is left of the door
  const bits = [[7, 7, 7, 4], [7, 11, 4, 4], [46, 7, 7, 3], [49, 10, 4, 5], [7, 50, 5, 6], [47, 51, 6, 5]];
  for (const [x, y, w, h] of bits) {
    S(x, y, w, h, WAX);
    S(x, y + h - 1, w, 1, WAX_DARK);
  }
  // the handle on the floor, two bees with a last piece
  S(37, 53, 6, 2, WAX_LIT);
  S(36, 54, 2, 2, WAX_DARK);
  smallBee(S, 17, 31);
  smallBee(S, 30, 30);
  S(20, 38, 17, 4, WAX);
  S(20, 41, 17, 1, WAX_DARK);
});

/** The blackboard: a comb with an arrow to 12, a sun with three steps, rings. */
const danceBoard = wall('danceBoard', 120, 54, (S) => {
  S(0, 0, 120, 52, OAK_DARK);
  S(1, 1, 118, 50, '#a8743f');
  S(3, 3, 114, 46, '#2f4a40');
  for (let k = 0; k < 40; k++) S(4 + (h2(k, 3) % 110), 4 + (h2(k, 9) % 42), 3, 1, '#38554a');
  drawTextCentered(S, 3, 114, 5, tr('1. DERS: DANS', 'LESSON 1: DANCING'), '#ffe08a');
  // the comb with its hours, a run upwards
  const ring = (cx: number, cy: number, r: number, c: string, n = 48) => {
    for (let k = 0; k < n; k++) S(Math.round(cx + Math.cos((k / n) * Math.PI * 2) * r), Math.round(cy + Math.sin((k / n) * Math.PI * 2) * r), 1, 1, c);
  };
  ring(23, 30, 15, CHALK, 72);
  for (let k = 0; k < 12; k++) S(Math.round(23 + Math.sin((k / 12) * Math.PI * 2) * 12), Math.round(30 - Math.cos((k / 12) * Math.PI * 2) * 12), 1, 1, '#ffe08a');
  for (let k = 0; k < 8; k++) S(22 + (k % 2) * 2, 37 - k * 2, 1, 2, '#ffd873');
  S(23, 19, 1, 3, CHALK);
  S(22, 20, 3, 1, CHALK);
  // equals, a sun
  S(43, 28, 6, 1, CHALK);
  S(43, 31, 6, 1, CHALK);
  disc(S, 61, 24, 4, '#ffd873');
  for (let k = 0; k < 8; k++) S(Math.round(61 + Math.cos((k / 8) * Math.PI * 2) * 7), Math.round(24 + Math.sin((k / 8) * Math.PI * 2) * 7), 1, 1, '#ffd873');
  smallBee(S, 57, 37);
  // the hive with its rings, a flower on the second
  for (const r of [5, 10, 15]) ring(95, 31, r, r === 10 ? CHALK : '#7f9a8a', r * 5);
  S(94, 30, 3, 3, HONEY);
  S(103, 23, 3, 3, '#e88aa8');
  S(104, 24, 1, 1, '#ffd873');
  for (let k = 0; k < 4; k++) S(97 + k * 2, 29 - k * 2 + (k % 2), 1, 1, '#ffd873');
  // the shelf with chalk as small as a crumb
  S(0, 51, 120, 3, '#7a4f28');
  for (const x of [30, 34, 80]) S(x, 50, 2, 1, '#ffffff');
});

/** Forty thousand bees, and one with its eyes closed. */
const beeClass = wall('beeClass', 58, 42, (S) => {
  S(0, 0, 58, 42, '#6a4a2c');
  S(1, 1, 56, 40, '#c9a14a');
  S(3, 3, 52, 36, '#e8d9b0');
  S(5, 5, 48, 26, '#8fa39a');
  // rows and rows of them, smaller towards the back
  for (let r = 0; r < 7; r++) for (let k = 0; k < 24; k++) {
    const x = 5 + k * 2 + (r % 2);
    if (x > 51) continue;
    S(x, 8 + r * 2, 2, 2, h2(k, r) % 2 ? '#c8892a' : '#5a3d1c');
  }
  for (let k = 0; k < 7; k++) {
    const x = 7 + k * 6.4;
    S(x, 23, 5, 7, '#f2b533');
    S(x, 26, 5, 1, INK);
    S(x, 28, 5, 1, INK);
    S(x + 1, 21, 3, 3, '#4a3a28');
    if (k === 4) S(x + 1, 22, 3, 1, '#8a7a5a');
    else {
      S(x + 1, 22, 1, 1, '#ffffff');
      S(x + 3, 22, 1, 1, '#ffffff');
    }
  }
  S(10, 34, 38, 1, '#8a7650');
  S(16, 36, 26, 1, '#8a7650');
});

/** The weather for bees: a flower today, honey tomorrow, no umbrella. */
const beeWeather = wall('beeWeather', 64, 40, (S) => {
  S(8, 36, 3, 4, OAK_DARK);
  S(53, 36, 3, 4, OAK_DARK);
  S(0, 0, 64, 37, OAK_DARK);
  S(1, 1, 62, 35, '#b98650');
  S(3, 3, 58, 31, PAPER);
  drawTextCentered(S, 3, 58, 5, tr('YARIN', 'TOMORROW'), INK);
  for (const x of [5, 24, 43]) S(x, 14, 16, 17, '#a8d0e0');
  // a flower
  for (const [x, y] of [[11, 17], [15, 20], [11, 23], [8, 20]]) S(x, y, 4, 4, '#e88aa8');
  S(12, 21, 3, 3, '#ffd23c');
  S(13, 26, 1, 5, '#4f8a42');
  // a cloud that rains honey
  S(27, 18, 10, 4, '#ffffff');
  S(29, 16, 6, 2, '#ffffff');
  for (const [x, y] of [[28, 24], [32, 25], [35, 23], [30, 28]]) S(x, y, 1, 2, HONEY);
  // an umbrella, crossed out
  S(46, 18, 10, 3, '#5f7fa8');
  S(48, 16, 6, 2, '#5f7fa8');
  S(51, 21, 1, 7, INK);
  S(49, 27, 2, 1, INK);
  for (let k = 0; k < 15; k++) S(44 + k, 15 + k, 2, 1, '#c8463c');
});

export const chapter024Assets: AssetDef[] = [waxDoor, openWaxDoor, danceBoard, beeClass, beeWeather];
