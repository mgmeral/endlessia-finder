/** Wall art of Chapter 21, the Cut Film: the screen (down and rolled up), the next films, the poster with the flame, how to join a film, the quiet sign, the cardboard moon, the back door. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const VELVET = '#a8303c';

/** The sign of the one who lights the lamps: a small flame, 7 by 10. */
export function flame(S: Pen, x: number, y: number, out = '#e8842f', core = '#ffe08a') {
  const rows = ['...#...', '...##..', '..###..', '..####.', '.##o##.', '.##oo#.', '##ooo##', '##ooo##', '.##o##.', '..###..'];
  rows.forEach((row, v) => [...row].forEach((c, u) => c !== '.' && S(x + u, y + v, 1, 1, c === 'o' ? core : out)));
}

/** Velvet folds. */
const velvet = (S: Pen, x: number, y: number, w: number, h: number) => {
  for (let k = 0; k < w; k++) S(x + k, y, 1, h, ['#7a1f2a', '#94283a', VELVET, '#c0404c', VELVET, '#8a2432'][k % 6]);
};

/** The screen between its curtains; light comes out under the lower edge. */
const filmScreen = wall('filmScreen', 104, 53, (S) => {
  S(11, 5, 82, 43, '#0d0f14');
  S(13, 7, 78, 39, '#ddd8ca');
  S(14, 8, 76, 37, '#efebdf');
  // where it was sewn
  for (let k = 0; k < 9; k++) {
    S(66 + k, 30 - k, 1, 1, '#a89f8c');
    if (k % 2) S(65 + k, 29 - k, 3, 1, '#a89f8c');
  }
  S(13, 46, 78, 2, '#ffe9a8');
  S(20, 48, 64, 1, '#ffd873');
  velvet(S, 0, 0, 12, 52);
  velvet(S, 92, 0, 12, 52);
  for (let k = 0; k < 104; k++) {
    const d = 5 + Math.round(Math.abs(Math.sin((k / 104) * Math.PI * 6)) * 4);
    S(k, 0, 1, d, ['#8a2432', VELVET, '#c0404c', VELVET][k % 4]);
    S(k, d, 1, 1, '#d9ae52');
  }
  for (const x of [0, 92]) S(x, 26, 12, 2, '#d9ae52');
  S(0, 52, 104, 1, '#3a1219');
});

/** The screen rolled up over the door it hid. */
const rolledScreen = wall('rolledScreen', 104, 58, (S) => {
  S(8, 1, 88, 7, '#8a857a');
  S(8, 1, 88, 5, '#efebdf');
  S(8, 2, 88, 1, '#ffffff');
  S(8, 5, 88, 1, '#c9c3b2');
  for (const x of [5, 95]) S(x, 0, 4, 9, BRASS);
  // the cord with its ring
  S(90, 8, 1, 22, '#efe6cc');
  S(89, 30, 3, 3, BRASS);
  velvet(S, 0, 6, 12, 52);
  velvet(S, 94, 6, 10, 52);
  for (const x of [0, 94]) S(x, 34, x ? 10 : 12, 2, '#d9ae52');
});

/** Four small posters behind glass: a carpet, a boat on a hill, a bee, a hedge. */
const comingSoon = wall('comingSoon', 88, 46, (S) => {
  S(0, 0, 88, 46, OAK_DARK);
  S(1, 1, 86, 44, OAK);
  S(3, 3, 82, 40, '#22262e');
  drawTextCentered(S, 3, 82, 5, tr('YAKINDA', 'COMING SOON'), '#ffd873');
  const card = (x: number, c: string) => {
    S(x, 13, 18, 27, PAPER);
    S(x + 1, 14, 16, 21, c);
    S(x + 3, 37, 12, 1, '#8d8467');
  };
  // half a carpet: its lower half is bare threads
  card(5, '#33405e');
  S(8, 17, 12, 8, VELVET);
  S(9, 18, 10, 6, '#e0a82e');
  S(11, 20, 6, 2, VELVET);
  for (let x = 8; x < 20; x += 2) S(x, 25, 1, 8, PAPER);
  // a boat on its way up a hill
  card(25, '#8fc0d0');
  for (let k = 0; k < 16; k++) S(26 + k, 33 - Math.floor(k * 0.7), 1, 2 + Math.floor(k * 0.7), k % 5 ? '#5f8a4a' : '#4f7a3c');
  S(31, 25, 8, 3, '#8a3f2a');
  S(34, 19, 1, 6, INK);
  S(35, 20, 4, 4, '#ffffff');
  // a bee
  card(45, '#f2d489');
  S(50, 22, 9, 7, '#e8a02e');
  for (const x of [52, 55]) S(x, 22, 1, 7, INK);
  S(59, 24, 2, 3, INK);
  S(51, 18, 4, 4, '#ffffff');
  S(55, 17, 4, 5, '#e6f0f2');
  S(49, 25, 1, 1, INK);
  // a hedge with a small house in its middle
  card(65, '#6f9a56');
  for (let r = 0; r < 4; r++) {
    const c = r % 2 ? '#a8c47a' : '#3f6b34';
    S(66 + r * 2, 14 + r * 2.5, 16 - r * 4, 21 - r * 5, c);
  }
  S(72, 23, 4, 4, '#ffd873');
  for (const [x, y] of [[73, 31], [68, 20], [77, 26]]) S(x, y, 2, 3, '#a8c47a');
  // light on the glass
  for (let k = 0; k < 14; k++) S(30 + k, 41 - k * 2, 1, 2, '#ffffff33');
});

/** The poster: a dark room, one burning lamp, a flame for the names. */
const flamePoster = wall('flamePoster', 46, 54, (S) => {
  S(1, 1, 45, 53, '#1c2230');
  S(0, 0, 44, 52, PAPER);
  S(2, 2, 40, 48, '#22283c');
  // the light of the lamp
  for (let r = 15; r > 3; r -= 3) disc(S, 22, 22, r, ['#ffe9a8', '#e8c46a', '#a8803f', '#6a5440', '#3c3a4a'][Math.min(4, Math.floor((r - 3) / 3))]);
  disc(S, 22, 22, 3, '#ffffff');
  S(20, 26, 5, 2, BRASS);
  S(22, 28, 1, 10, BRASS);
  S(18, 38, 9, 1, BRASS);
  // someone at the edge of the light, from behind
  S(31, 27, 6, 11, '#12151f');
  S(32, 23, 4, 4, '#12151f');
  S(30, 24, 8, 1, '#12151f');
  S(28, 29, 4, 1, '#12151f');
  drawTextCentered(S, 2, 40, 4, tr('IŞIĞI KİM', 'WHO LIGHTS'), '#ffd873');
  drawTextCentered(S, 2, 40, 41, tr('YAKIYOR?', 'THE LAMP?'), '#ffd873');
  flame(S, 5, 28);
  for (const x of [0, 40]) S(x, 0, 4, 2, '#d9a72e');
});

/** How to join a film: the last picture of one piece is the first of the next; a star stays out. */
const spliceRules = wall('spliceRules', 96, 48, (S) => {
  S(1, 1, 95, 47, '#26403d');
  S(0, 0, 94, 46, PAPER);
  S(45, 0, 3, 2, '#c0392f');
  drawTextCentered(S, 0, 94, 4, tr('FİLM NASIL EKLENİR', 'HOW TO JOIN A FILM'), '#b8322c');
  S(6, 11, 82, 1, INK);
  /** A piece of two pictures; the shape in a picture is a circle, a square or a triangle. */
  const piece = (x: number, y: number, one: string, two: string) => {
    S(x, y, 35, 20, '#3a2f2a');
    for (let k = 0; k < 7; k++) for (const v of [1, 17]) S(x + 2 + k * 5, y + v, 2, 2, PAPER);
    [one, two].forEach((shape, n) => {
      const c = x + 9 + n * 17;
      S(c - 7, y + 5, 15, 10, '#e6dcc2');
      if (shape === 'o') disc(S, c, y + 9, 3, INK);
      else if (shape === '#') S(c - 3, y + 7, 7, 6, INK);
      else for (let k = 0; k < 7; k++) S(c - Math.floor(k / 2), y + 6 + k, 1 + 2 * Math.floor(k / 2), 1, INK);
    });
  };
  piece(8, 15, '#', 'o');
  piece(51, 15, 'o', '^');
  // the two circles are the same: a line under them
  S(33, 37, 1, 3, '#3c7a4a');
  S(60, 37, 1, 3, '#3c7a4a');
  S(33, 40, 28, 1, '#3c7a4a');
  S(44, 23, 6, 2, '#3c7a4a');
  // the star, crossed out
  drawText(S, 74, 38, '★', INK);
  for (const [dx, w] of [[3, 1], [0, 7], [1, 5], [1, 5]].entries()) S(78 + w[0], 37 + dx, w[1], 1, '#c98a1e');
  for (let k = 0; k < 8; k++) S(78 + k, 36 + k, 1, 1, '#b8322c');
});

/** Quiet, please; and a line in pencil. */
const quietSign = wall('quietSign', 60, 32, (S) => {
  S(1, 1, 59, 31, '#573a22');
  S(0, 0, 58, 30, OAK_DARK);
  S(1, 1, 56, 28, PAPER);
  drawTextCentered(S, 1, 56, 5, tr('LÜTFEN', 'PLEASE'), INK);
  drawTextCentered(S, 1, 56, 12, tr('SESSİZ OLUN', 'BE QUIET'), '#b8322c');
  S(10, 19, 38, 1, '#cfc6ac');
  drawTextCentered(S, 1, 56, 22, tr('PİYANO HARİÇ', 'NOT THE PIANO'), '#8d97ad');
});

/** A window with a cardboard sky: a moon and a cloud on strings. */
const paperMoon = wall('paperMoon', 56, 50, (S) => {
  S(0, 0, 56, 47, OAK_DARK);
  S(1, 1, 54, 45, OAK);
  S(4, 4, 48, 38, '#2f4470');
  S(4, 30, 48, 12, '#3f5a86');
  for (const [x, y] of [[9, 10], [15, 24], [46, 9], [42, 27], [25, 35]]) {
    S(x, y, 1, 3, '#d9e2ee');
    S(x - 1, y + 1, 3, 1, '#d9e2ee');
  }
  // the moon hangs on a string and has a cardboard edge
  S(29, 4, 1, 7, '#e6dcc2');
  disc(S, 29, 18, 8, '#a8803f');
  disc(S, 29, 17, 8, '#ffe9a8');
  disc(S, 27, 15, 1, '#e8c46a');
  disc(S, 32, 19, 2, '#e8c46a');
  // the cloud on its string
  S(43, 4, 1, 16, '#e6dcc2');
  disc(S, 40, 24, 4, '#c5cdd8');
  disc(S, 45, 22, 5, '#e6ebf0');
  S(36, 25, 15, 3, '#c5cdd8');
  // the bars, the sill, the end of the string to pull
  S(27, 4, 1, 38, OAK_LIT);
  S(4, 27, 48, 1, OAK_LIT);
  S(0, 44, 56, 4, OAK_LIT);
  S(0, 48, 56, 2, OAK_DARK);
  S(49, 28, 1, 14, '#e6dcc2');
  S(48, 40, 3, 3, BRASS);
});

/** The back door, half open: a lane at night, a light at the corner. */
const backDoor = wall('backDoor', 46, 51, (S) => {
  S(0, 0, 38, 51, OAK_DARK);
  S(1, 1, 36, 50, OAK);
  S(4, 4, 30, 47, '#1c2438');
  // two walls, the lane, the last light of a lamp
  S(4, 4, 9, 47, '#33304a');
  S(24, 4, 10, 47, '#2b2940');
  for (let y = 8; y < 44; y += 5) {
    S(4, y, 9, 1, '#26243a');
    S(24, y + 2, 10, 1, '#201e32');
  }
  S(13, 34, 11, 17, '#4a4658');
  for (let k = 0; k < 12; k++) S(12 - Math.floor(k / 2), 39 + k, 12 + k, 1, k % 3 ? '#5a5568' : '#4a4658');
  for (let r = 7; r > 1; r -= 2) disc(S, 22, 26, r, r > 5 ? '#4f4a4c' : r > 3 ? '#a8803f' : '#ffe08a');
  S(24, 18, 10, 18, '#2b2940');
  // the leaf, swung in
  for (let k = 0; k < 15; k++) {
    const y = 4 - Math.floor(k * 0.2);
    S(31 + k, y, 1, 51 - y, k > 12 || !k ? OAK_DARK : '#4f6a7a');
    if (k > 2 && k < 11) {
      S(31 + k, y + 5, 1, 14, '#64828f');
      S(31 + k, y + 25, 1, 17, '#64828f');
    }
  }
  S(42, 26, 2, 3, BRASS);
});

export const chapter021Assets: AssetDef[] = [filmScreen, rolledScreen, comingSoon, flamePoster, spliceRules, quietSign, paperMoon, backDoor];
