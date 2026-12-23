/** Wall art of Chapter 13, the Dark Room: the table of exposures, the silver plate, the shutter, the faces of the town and the only picture of the architect. */
import type { AssetDef } from '../../types';
import { drawText } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const PAPER = '#efe6cc';
const INK = '#3f3226';

/** Four lights and the seconds each of them takes. */
const exposureTable = wall('exposureTable', 66, 48, (S) => {
  S(0, 0, 66, 48, OAK_DARK);
  S(1, 1, 64, 46, OAK_LIT);
  S(3, 3, 60, 42, PAPER);
  for (const y of [13, 24, 34]) S(5, y, 56, 1, '#cdbf9c');
  // the sun
  disc(S, 12, 8, 2, '#e0922e');
  for (const [x, y] of [[12, 4], [12, 12], [8, 8], [16, 8], [9, 5], [15, 5], [9, 11], [15, 11]]) S(x, y, 1, 1, '#e0922e');
  // a cloud
  S(7, 19, 11, 3, '#8fa3b0');
  S(9, 17, 5, 2, '#8fa3b0');
  S(13, 16, 4, 3, '#8fa3b0');
  // a lamp
  S(10, 26, 5, 4, '#d9a733');
  S(9, 27, 7, 2, '#d9a733');
  S(11, 30, 3, 2, '#5b6570');
  S(12, 25, 1, 1, '#d9a733');
  // the moon
  disc(S, 12, 39, 3, '#5b6f9c');
  disc(S, 14, 38, 2, PAPER);
  const rows: [string, number][] = [['1-3', 6], ['4-8', 17], ['10-30', 27], ['40+', 37]];
  for (const [t, y] of rows) drawText(S, 23, y, t, INK);
  // how long: a bar for each
  [[2, 6, '#e0922e'], [5, 17, '#8fa3b0'], [11, 27, '#d9a733'], [15, 37, '#5b6f9c']].forEach(([w, y, c]) => S(46, Number(y) + 1, Number(w), 3, String(c)));
});

/** A plate as tall as a door, grey as photographic paper before the light. */
const silverDoor = wall('silverDoor', 44, 44, (S) => {
  S(0, 0, 44, 44, '#2b2e33');
  S(1, 1, 42, 43, '#565c63');
  for (let y = 3; y < 44; y++)
    for (let x = 3; x < 41; x += 2) {
      const t = (x + y * 0.8) % 46;
      S(x, y, 2, 1, t < 9 ? '#c3c9cc' : t < 15 ? '#b0b7bb' : t < 32 ? '#979fa4' : '#a5adb1');
    }
  // held by four corners, like a picture in an album
  for (const [x, y, dx, dy] of [[3, 3, 1, 1], [40, 3, -1, 1], [3, 43, 1, -1], [40, 43, -1, -1]])
    for (let k = 0; k < 7; k++) {
      const w = 7 - k;
      S(dx > 0 ? x : x - w + 1, y + dy * k, w, 1, '#1d2024');
    }
  // hardly to be seen: something was on it once
  S(15, 12, 14, 1, '#8b9398');
  S(15, 12, 1, 31, '#8b9398');
  S(28, 12, 1, 31, '#8b9398');
});

/** The shutter of the dark room: a crack full of daylight, or the black cloth over it. */
const leakyShutter = wall('leakyShutter', 44, 42, (S, p) => {
  S(0, 0, 44, 42, '#33241a');
  S(2, 2, 40, 38, OAK_DARK);
  if (p.dark) {
    for (let k = 0; k < 40; k++) {
      const c = ['#0f1014', '#17191f', '#20232b', '#17191f'][Math.floor(k / 2.6 + h2(k, 3) % 2) % 4];
      S(2 + k, 3 + (Math.abs((k % 20) - 10) < 4 ? 1 : 0), 1, 37 + (h2(Math.floor(k / 4), 5) % 3), c);
    }
    for (const x of [6, 36]) {
      disc(S, x, 4, 2, BRASS);
      S(x, 4, 1, 1, '#2b1d10');
    }
    return;
  }
  for (let k = 0; k < 10; k++) {
    S(3 + k * 4, 3, 3, 36, k % 2 ? '#6b452b' : '#5f3c25');
    S(3 + k * 4, 3, 1, 36, '#84593a');
  }
  for (const y of [8, 31]) {
    S(2, y, 40, 3, '#5f3c25');
    S(2, y, 40, 1, OAK_LIT);
  }
  // the crack
  let x = 25;
  for (let y = 3; y < 39; y++) {
    x += [0, 0, -1, 0, 1, -1, 0][h2(y, 2) % 7];
    S(x - 2, y, 6, 1, '#d9a55a');
    S(x - 1, y, 4, 1, '#ffe6a0');
    S(x, y, 2, 1, '#fffdf0');
  }
  S(8, 14, 3, 9, '#d9a55a');
  S(9, 15, 1, 7, '#fff4cc');
});

/** The red lamp of a dark room. */
const redLamp = wall('redLamp', 18, 24, (S, p) => {
  const on = !!p.on;
  S(6, 0, 6, 3, '#33373c');
  S(3, 3, 12, 3, '#4a5057');
  S(3, 6, 12, 13, on ? '#ff5a3c' : '#7a2620');
  S(5, 7, 4, 11, on ? '#ffb08a' : '#94382e');
  S(3, 10, 12, 1, '#33373c');
  S(3, 15, 12, 1, '#33373c');
  S(3, 19, 12, 2, '#4a5057');
  if (!on) return;
  for (const [x, y] of [[0, 6], [0, 13], [17, 6], [17, 13], [1, 21], [16, 21]]) S(x, y, 1, 3, '#d8442e');
});

/** White photographs on a string: the light has eaten them. */
const photoLine = wall('photoLine', 80, 30, (S) => {
  for (let x = 0; x < 80; x++) S(x, 2 + Math.round(Math.sin((x / 80) * Math.PI) * 4), 1, 1, '#d8cba6');
  for (let k = 0; k < 6; k++) {
    const x = 4 + k * 13;
    const y = 3 + Math.round(Math.sin(((x + 5) / 80) * Math.PI) * 4);
    const h = k % 2 ? 17 : 15;
    S(x, y + 2, 10, h, '#8b8378');
    S(x, y + 1, 10, h, '#f8f5ea');
    S(x + 1, y + 2, 8, h - 2, k === 3 ? '#e9e4d6' : '#f2eee2');
    S(x + 4, y - 1, 2, 4, '#b8763c');
    // only a ghost is left on one of them
    if (k === 3) {
      disc(S, x + 5, y + 7, 2, '#dcd5c4');
      S(x + 3, y + 10, 5, 5, '#dcd5c4');
    }
  }
});

type Look = { hair: string; coat: string; hat?: string; veil?: boolean; cat?: boolean };
/** A face in a small frame. */
function portrait(S: Pen, x: number, y: number, w: number, h: number, l: Look, frame: string) {
  S(x, y, w, h, OAK_DARK);
  S(x + 1, y + 1, w - 2, h - 2, frame);
  S(x + 2, y + 2, w - 4, h - 4, '#cfc09a');
  const [cx, cy] = [x + (w >> 1), y + (h >> 1) - 1];
  if (l.cat) {
    disc(S, cx, cy + 1, 3, l.hair);
    S(cx - 3, cy - 3, 2, 2, l.hair);
    S(cx + 2, cy - 3, 2, 2, l.hair);
    S(cx - 2, cy + 1, 1, 1, '#ffe08a');
    S(cx + 2, cy + 1, 1, 1, '#ffe08a');
    S(cx - 2, cy + 5, 5, h - (h >> 1) - 6, l.hair);
    return;
  }
  if (l.veil) S(cx - 4, cy - 3, 9, h - (h >> 1) - 1, '#f4efe2');
  S(cx - 2, cy - 2, 5, 6, '#e3bd94');
  S(cx - 2, cy - 3, 5, 2, l.hair);
  if (l.hat) {
    S(cx - 3, cy - 3, 7, 1, l.hat);
    S(cx - 2, cy - 5, 5, 2, l.hat);
  }
  S(cx - 1, cy, 1, 1, '#2b2018');
  S(cx + 1, cy, 1, 1, '#2b2018');
  S(cx - 4, cy + 4, 9, y + h - 2 - (cy + 4), l.coat);
}

/** Everyone in the town; the frame in the middle is empty. */
const portraitWall = wall('portraitWall', 104, 48, (S) => {
  const all: Look[] = [
    { hair: '#5b4a35', coat: '#efe9da', hat: '#ffffff' },
    { hair: '#2b2018', coat: '#7a2f28', hat: '#c9a14a' },
    { hair: '#6b4a2c', coat: '#f4efe2', veil: true },
    { hair: '#3a3a40', coat: '#33405e' },
    { hair: '#8a8378', coat: '#4a5a44' },
    { hair: '#8f5b2e', coat: '#5b3a5e' },
    { hair: '#33302e', coat: '#000000', cat: true },
    { hair: '#c9b48a', coat: '#2f5a5e', hat: '#33405e' },
    { hair: '#4a2c18', coat: '#8a5a35' },
    { hair: '#a8a29a', coat: '#3a3a40' },
  ];
  const at = [[0, 2], [19, 0], [0, 25], [19, 24], [74, 2], [89, 0], [74, 25], [89, 24]];
  at.forEach(([x, y], k) => portrait(S, x, y, k % 2 ? 15 : 17, 21, all[k], k % 3 ? OAK_LIT : BRASS));
  // the empty one, bigger than the others, with a small brass plate that says nothing
  S(39, 2, 30, 38, OAK_DARK);
  S(40, 3, 28, 36, BRASS);
  S(40, 3, 28, 1, '#f0d58c');
  S(43, 6, 22, 30, '#2f3a3a');
  S(44, 7, 20, 28, '#3a4747');
  for (let k = 0; k < 9; k++) S(46 + k * 2, 9 + k * 3, 1, 3, '#465555');
  S(48, 42, 12, 4, BRASS);
  S(48, 42, 12, 1, '#f0d58c');
});

/** The north window of the studio: soft light, white curtains on a rail. */
const studioWindow = wall('studioWindow', 100, 44, (S) => {
  S(0, 0, 100, 44, '#4f5a5e');
  S(2, 2, 96, 40, '#a9c4d2');
  S(2, 26, 96, 16, '#c4d3d2');
  for (let k = 0; k < 24; k++) S(4 + k * 4, 34 - (h2(k, 5) % 7), 4, 8 + (h2(k, 5) % 7), '#8d9ba3');
  for (let k = 0; k < 6; k++) S(6 + (h2(k, 8) % 80), 6 + (h2(k, 9) % 12), 10, 2, '#dbe7ea');
  for (let x = 2; x < 98; x += 16) S(x, 2, 1, 40, '#4f5a5e');
  for (const y of [15, 29]) S(2, y, 96, 1, '#4f5a5e');
  for (const [x, w] of [[0, 18], [84, 16]])
    for (let k = 0; k < w; k++) S(x + k, 0, 1, 43, ['#f2eee0', '#dcd6c4', '#e9e4d4'][Math.floor(k / 2) % 3]);
  S(0, 0, 100, 2, OAK);
  S(0, 0, 100, 1, OAK_LIT);
});

/** Negatives against the light: dark faces, white eyes, white coats. */
const negativeWindow = wall('negativeWindow', 60, 40, (S) => {
  S(0, 0, 60, 40, '#33404a');
  S(2, 2, 56, 36, '#fff6dc');
  for (let k = 0; k < 8; k++) {
    const [x, y] = [4 + (k % 4) * 14, 4 + Math.floor(k / 4) * 17];
    S(x, y, 11, 15, '#22292d');
    S(x + 1, y + 1, 9, 13, '#5c6b70');
    S(x + 3, y + 3, 5, 5, '#23292c');
    S(x + 3, y + 2, 5, 2, k % 3 ? '#e6efea' : '#aab8b8');
    S(x + 4, y + 5, 1, 1, '#ffffff');
    S(x + 6, y + 5, 1, 1, '#ffffff');
    S(x + 2, y + 9, 7, 5, k % 2 ? '#dfe8e2' : '#93a3a5');
  }
  S(2, 20, 56, 1, '#33404a');
});

/** The only picture of the architect: a long coat from behind, a door ajar, light on the floor. No colours. */
const backPortrait = wall('backPortrait', 48, 50, (S) => {
  S(0, 0, 48, 50, '#33302c');
  S(1, 1, 46, 48, '#6b665e');
  S(1, 1, 46, 1, '#a39c90');
  S(4, 4, 40, 42, '#8b857b');
  S(4, 34, 40, 12, '#6f6a61');
  // the door: a dark leaf swung open, light behind it
  S(24, 9, 15, 26, '#4a463f');
  S(25, 10, 13, 25, '#fbf6e6');
  for (let k = 0; k < 5; k++) S(25 + k, 10 + k, 1, 25 - k, '#59544b');
  S(28, 23, 1, 2, '#d8d0bc');
  // the light runs over the floor to their feet
  for (let k = 0; k < 9; k++) S(27 - k * 2, 35 + k, 12, 1, k < 6 ? '#e6dfca' : '#c9c2ae');
  // the figure
  S(13, 14, 5, 6, '#33302c');
  S(12, 13, 7, 3, '#24221f');
  S(11, 20, 9, 5, '#24221f');
  S(10, 22, 11, 14, '#2c2a26');
  S(9, 33, 13, 6, '#24221f');
  S(15, 25, 1, 13, '#1a1917');
  S(12, 39, 3, 3, '#1a1917');
  S(17, 39, 3, 3, '#1a1917');
  S(20, 20, 1, 15, '#b7b09e');
});

/** One sheet with fifty small doors; thirteen of them are crossed. */
const doorSheet = wall('doorSheet', 84, 50, (S) => {
  S(0, 0, 84, 50, '#33302c');
  S(1, 1, 82, 48, '#d9d3c4');
  for (let n = 0; n < 50; n++) {
    const [x, y] = [3 + (n % 10) * 8, 3 + Math.floor(n / 10) * 9];
    const g = ['#7d776c', '#6b665c', '#8b857a', '#59554c'][h2(n, 3) % 4];
    S(x, y, 6, 8, '#2c2a26');
    S(x + 1, y + 1, 4, 7, g);
    S(x + 1 + (n % 2) * 3, y + 4, 1, 1, '#efe9da');
    if (h2(n, 7) % 3 === 0) S(x + 1, y + 1, 4, 2, '#b7b09e');
    if (n < 13) {
      for (let k = 0; k < 6; k++) {
        S(x + k, y + 1 + k, 1, 1, '#c23a34');
        S(x + 5 - k, y + 1 + k, 1, 1, '#c23a34');
      }
    }
  }
});

export const chapter013Assets: AssetDef[] = [exposureTable, silverDoor, leakyShutter, redLamp, photoLine, portraitWall, studioWindow, negativeWindow, backPortrait, doorSheet];
