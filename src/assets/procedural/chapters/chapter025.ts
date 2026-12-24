/** Wall art of Chapter 25, The Middle of the Hedges: walls of leaves, a door cut into them (and open), the tools, posters, a plan with a cat, the window and the dark door. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f6eed8';
const INK = '#2f2620';
const OAK = '#8a5a30';
const OAK_DARK = '#5a3a1e';
const LEAF = ['#2f5a34', '#3a6c3c', '#478246', '#5f9e54', '#83bd68'];
const RED = '#c8463c';
const BRASS = '#c9a14a';

/** Leaves over a rectangle; `s` keeps two hedges apart. */
const leaves = (S: Pen, x: number, y: number, w: number, h: number, s = 1, lit = 0) => {
  S(x, y, w, h, LEAF[1 + (lit > 0 ? 1 : 0)]);
  for (let r = 0; r < h; r += 2) for (let c = 0; c < w; c += 3) {
    const n = h2(x + c, y + r, s);
    if (n % 3 === 0) continue;
    const [px, py] = [Math.min(c + ((n >>> 4) % 3), w - 2), Math.min(r + ((n >>> 7) % 2), h - 1)];
    S(x + px, y + py, 2, 1, LEAF[Math.max(0, Math.min(4, ((n >>> 9) % 4) + lit))]);
  }
};

/** A piece of hedge for the wall, 64 by 48, with a wavy top. */
const leafWall = wall('leafWall', 64, 48, (S) => {
  leaves(S, 0, 4, 64, 44, 3);
  for (let c = 0; c < 64; c += 4) S(c, 3 - (h2(c, 1) % 3), 4, 2 + (h2(c, 1) % 3), LEAF[2 + (h2(c, 2) % 2)]);
  for (let c = 0; c < 64; c += 3) S(c, 4, 2, 1, LEAF[4]);
  S(0, 45, 64, 3, LEAF[0]);
  for (const [x, y] of [[9, 14], [31, 25], [52, 11], [44, 36], [15, 33]]) {
    S(x, y, 3, 3, '#f0e0ea');
    S(x + 1, y + 1, 1, 1, '#ffd23c');
  }
});

const hedgeDoor = wall('hedgeDoor', 60, 56, (S) => {
  leaves(S, 0, 0, 60, 56, 5);
  // the door is cut out of the leaves: a groove, two panels, a round top
  S(12, 8, 36, 48, LEAF[0]);
  S(15, 5, 30, 3, LEAF[0]);
  leaves(S, 14, 10, 32, 46, 8, 1);
  leaves(S, 17, 7, 26, 3, 9, 1);
  for (const y of [14, 35]) {
    S(18, y, 24, 17, LEAF[0]);
    leaves(S, 19, y + 1, 22, 15, y, 1);
  }
  // the handle is a small bush too
  disc(S, 41, 33, 2, LEAF[4]);
  S(40, 32, 1, 1, '#d8f0b0');
  // three leaves on the floor below it
  for (const [x, y] of [[37, 54], [41, 55], [45, 53]]) S(x, y, 2, 1, LEAF[4]);
});

const openHedgeDoor = wall('openHedgeDoor', 60, 56, (S) => {
  leaves(S, 0, 0, 60, 56, 5);
  // a straight path to a small house with a light
  S(10, 6, 40, 50, '#24405a');
  S(10, 6, 40, 14, '#1c3148');
  for (const [x, y] of [[15, 10], [27, 8], [38, 12], [45, 9], [21, 14]]) S(x, y, 1, 1, '#fff6da');
  for (let r = 0; r < 26; r++) {
    const w = 6 + Math.floor(r * 1.1);
    S(30 - Math.floor(w / 2), 30 + r, w, 1, r % 5 === 4 ? '#c9b07c' : '#dcc794');
  }
  for (let r = 0; r < 26; r += 2) {
    const w = 6 + Math.floor(r * 1.1);
    leaves(S, 10, 30 + r, 20 - Math.floor(w / 2), 2, r, 0);
    leaves(S, 30 + Math.ceil(w / 2), 30 + r, 20 - Math.ceil(w / 2), 2, r + 1, 0);
  }
  S(24, 21, 12, 10, '#f0e4cc');
  for (let r = 0; r < 6; r++) S(23 + r, 20 - r, 14 - r * 2, 1, RED);
  S(28, 25, 4, 6, '#ffd873');
  S(33, 24, 2, 3, '#ffd873');
  S(32, 13, 2, 4, '#8a5a4a');
  for (const [x, y] of [[33, 10], [35, 7]]) S(x, y, 2, 2, '#c9d4dc');
  // the two halves of the hedge, stepped aside
  leaves(S, 8, 5, 5, 51, 6, 1);
  leaves(S, 47, 5, 5, 51, 7, 1);
});

/** Every tool has its shape behind it. The shape of the shears is alone. */
const gardenTools = wall('gardenTools', 112, 46, (S) => {
  S(0, 0, 112, 46, OAK_DARK);
  S(1, 1, 110, 44, '#c99a62');
  for (let y = 8; y < 45; y += 9) S(1, y, 110, 1, '#b3854f');
  const handle = (x: number, y: number, h: number) => {
    S(x, y, 3, h, '#e0b878');
    S(x + 2, y, 1, h, '#b98650');
  };
  // the spade, the rake, the hoe
  S(9, 30, 9, 12, '#6a4a2a');
  handle(12, 5, 24);
  S(9, 27, 9, 9, '#a8b2b8');
  S(10, 36, 7, 3, '#a8b2b8');
  S(12, 39, 3, 2, '#a8b2b8');
  S(10, 5, 7, 2, RED);
  handle(29, 4, 28);
  S(23, 31, 15, 2, '#7f8a92');
  for (let k = 0; k < 6; k++) S(23 + k * 3 - (k > 4 ? 1 : 0), 33, 1, 5, '#7f8a92');
  // big shears: only the shape, in white paint
  const W = '#fbf4e2';
  for (let k = 0; k < 15; k++) {
    S(50 + Math.floor(k * 0.55), 38 - k, 2, 1, W);
    S(66 - Math.floor(k * 0.55), 38 - k, 2, 1, W);
  }
  for (let k = 0; k < 16; k++) {
    S(57 + Math.floor(k * 0.3), 23 - k, 2, 1, W);
    S(59 - Math.floor(k * 0.3), 23 - k, 2, 1, W);
  }
  S(58, 23, 2, 2, W);
  drawTextCentered(S, 44, 30, 39, tr('YİNE Mİ?', 'AGAIN?'), RED);
  // a hose, a small fork, gloves on a string
  for (const [r, c] of [[9, '#3f7a4e'], [7, '#c99a62'], [6, '#4f9a5e'], [4, '#c99a62']] as const) disc(S, 87, 17, r, c);
  S(95, 18, 3, 11, '#3f7a4e');
  S(94, 28, 5, 4, BRASS);
  handle(103, 5, 11);
  S(101, 16, 7, 2, '#7f8a92');
  for (const x of [101, 104, 107]) S(x, 18, 1, 6, '#7f8a92');
  for (const x of [80, 101]) {
    S(x, 33, 6, 7, '#e2a92f');
    for (let k = 0; k < 3; k++) S(x + k * 2, 40, 1, 3, '#e2a92f');
    S(x, 32, 6, 1, INK);
  }
});

/** Two posters: the way out, and the one who was looking for it. */
const missingPosters = wall('missingPosters', 92, 46, (S) => {
  const sheet = (x: number, y: number, w: number, h: number) => {
    S(x + 1, y + 1, w, h, '#00000033');
    S(x, y, w, h, PAPER);
    S(x, y + h - 1, w, 1, '#d8cba6');
    S(x + Math.floor(w / 2), y + 1, 2, 2, RED);
    drawTextCentered(S, x, w, y + 5, tr('ARANIYOR', 'MISSING'), RED);
  };
  sheet(0, 0, 44, 44);
  // the way out: a door that is not there
  S(15, 14, 14, 19, '#d8cba6');
  S(16, 15, 12, 18, PAPER);
  for (let k = 0; k < 5; k++) { S(16 + k * 2 + (k % 2), 15, 1, 1, '#d8cba6'); }
  S(25, 24, 1, 2, INK);
  S(20, 19, 4, 1, INK);
  S(23, 20, 1, 3, INK);
  S(21, 23, 2, 1, INK);
  S(21, 24, 1, 2, INK);
  S(21, 28, 1, 1, INK);
  for (const [y, w] of [[36, 30], [39, 22]]) S(7, y, w, 1, '#8a7a5e');
  sheet(49, 3, 43, 41);
  // somebody with a question mark for a face
  disc(S, 70, 24, 5, '#e8c0a0');
  S(65, 17, 11, 3, '#5a4632');
  S(64, 30, 13, 5, '#5f86a0');
  S(69, 22, 3, 1, INK);
  S(71, 23, 1, 2, INK);
  S(70, 25, 1, 1, INK);
  S(70, 27, 1, 1, INK);
  for (const [y, w] of [[37, 28], [40, 18]]) S(56, y, w, 1, '#8a7a5e');
});

/** How to cut a bush: look at it, see the cat, cut away what is not a cat. */
const bushPlan = wall('bushPlan', 96, 40, (S) => {
  S(0, 0, 96, 40, OAK_DARK);
  S(1, 1, 94, 38, '#e8dcc0');
  const ball = (cx: number) => {
    disc(S, cx, 17, 10, LEAF[2]);
    for (let k = 0; k < 26; k++) S(cx - 9 + (h2(k, cx) % 18), 9 + (h2(k, cx + 5) % 16), 2, 1, LEAF[1 + (k % 3)]);
    S(cx - 1, 27, 3, 5, OAK);
  };
  const cat = (cx: number, c: string, eyes: string) => {
    disc(S, cx, 22, 6, c);
    disc(S, cx, 12, 5, c);
    for (const e of [-1, 1]) for (let r = 0; r < 4; r++) S(cx + e * (5 - r), 3 + r, 1, 9 - r, c);
    S(cx + 6, 24, 4, 2, c);
    S(cx + 9, 16, 2, 9, c);
    S(cx - 3, 11, 2, 2, eyes);
    S(cx + 2, 11, 2, 2, eyes);
    S(cx, 14, 1, 1, eyes);
  };
  ball(17);
  ball(48);
  cat(48, LEAF[4], INK);
  cat(79, LEAF[2], '#ffffff');
  S(78, 28, 3, 4, OAK);
  [17, 48, 79].forEach((x, k) => drawText(S, x - 1, 33, `${k + 1}`, RED));
  for (const x of [31, 62]) {
    S(x, 17, 4, 1, INK);
    S(x + 2, 15, 1, 5, INK);
    S(x + 3, 16, 1, 3, INK);
  }
});

/** The window of the little house: all of the maze, and eight small lines on the misty glass. */
const hedgeView = wall('hedgeView', 76, 44, (S) => {
  S(0, 0, 76, 44, '#f0e4cc');
  S(2, 2, 72, 38, '#20344e');
  S(2, 2, 72, 12, '#1a2a42');
  for (const [x, y] of [[9, 5], [20, 8], [33, 4], [47, 7], [60, 5], [68, 9]]) S(x, y, 1, 1, '#fff6da');
  disc(S, 63, 9, 3, '#f6ecc8');
  // hedges behind hedges, smaller and smaller
  for (let r = 0; r < 5; r++) {
    const y = 14 + r * 5 + Math.floor(r / 2);
    leaves(S, 2, y, 72, 4, r + 11, r > 2 ? 1 : 0);
    S(2, y + 4, 72, 2, '#cbb684');
    for (let k = 0; k < 4; k++) S(8 + ((k * 19 + r * 11) % 62), y, 5, 4, '#cbb684');
  }
  // breath on the glass, and eight lines
  for (let k = 0; k < 90; k++) S(18 + (h2(k, 1) % 40), 11 + (h2(k, 2) % 24), 3, 1, '#ffffff22');
  for (let k = 0; k < 8; k++) {
    const [x, y] = [23 + (k % 4) * 8 + (k > 3 ? 4 : 0), k > 3 ? 27 : 16];
    if ([1, 3, 4, 6].includes(k)) S(x - 2, y + 2, 6, 1, '#ffffff');
    else S(x, y, 1, 6, '#ffffff');
  }
  // the bars, the sill with a print of a small hand
  S(37, 2, 2, 38, '#f0e4cc');
  S(2, 40, 72, 1, '#c9b894');
  S(0, 41, 76, 3, '#dccdae');
});

/** Door twenty-six. No light comes from under it. */
const darkDoor = wall('darkDoor', 52, 56, (S) => {
  S(0, 0, 52, 56, OAK_DARK);
  S(1, 1, 50, 55, '#7a5230');
  S(4, 4, 44, 52, '#2a1d14');
  S(6, 6, 40, 48, '#46586a');
  S(6, 6, 40, 1, '#5f7388');
  for (const [x, y, h] of [[10, 22, 28], [28, 22, 28]]) {
    S(x, y, 14, h, '#34434f');
    S(x + 1, y + 1, 12, h - 2, '#405160');
  }
  S(17, 9, 18, 10, '#8f7434');
  S(18, 10, 16, 8, '#e2c67c');
  drawTextCentered(S, 18, 16, 11, '26', INK);
  disc(S, 41, 33, 2, BRASS);
  S(40, 32, 1, 1, '#fff2cc');
  // darkness
  S(6, 54, 40, 2, '#050608');
});

export const chapter025Assets: AssetDef[] = [leafWall, hedgeDoor, openHedgeDoor, gardenTools, missingPosters, bushPlan, hedgeView, darkDoor];
