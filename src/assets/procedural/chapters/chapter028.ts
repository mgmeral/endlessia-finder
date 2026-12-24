/** Wall art of Chapter 28, The Unfinished Prescription: shelves of bottles, a wall of drawers (and open), two charts, signs, a lesson about spoons, pressed leaves, a child's drawing. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f6eed8';
const INK = '#2f2620';
const OAK = '#9a6a3c';
const OAK_DARK = '#5a3a1e';
const RED = '#c8463c';
const BRASS = '#d9b04c';
const BRASS_DARK = '#94712c';
const GREEN = '#3f6a52';
const GLASS = ['#7a4a22', '#3f7a5a', '#4a6f9a', '#c8b48a', '#8a3f4a', '#d8d2c0'];

/** One bottle that stands on `y`: a body, shoulders, a neck, a cork and an empty label. */
function bottle(S: Pen, x: number, y: number, w: number, h: number, c: string, shape = 0) {
  const neck = shape === 1 ? w - 2 : Math.max(2, w - 4);
  const top = y - h;
  S(x, top + 4, w, h - 4, c);
  if (shape === 2) for (let k = 0; k < 3; k++) S(x + 2 - k, top + 3 + k, w - 4 + k * 2, 1, c);
  S(x + ((w - neck) >> 1), top + 1, neck, 3, c);
  S(x + ((w - neck) >> 1), top, neck, 2, shape === 1 ? '#efe6d0' : '#b88a54');
  S(x + 1, top + 5, 1, h - 7, 'rgba(255,255,255,0.45)');
  S(x + 2, y - Math.floor(h * 0.55), w - 3, 4, PAPER);
  S(x + 3, y - Math.floor(h * 0.55) + 1, Math.max(1, w - 5), 1, '#8a7a5e');
}

/** Bottles, jars and small tins on four boards. `n`: which part of the pharmacy it is. */
const bottleShelves = wall('bottleShelves', 68, 56, (S, p) => {
  const n = Number(p.n ?? 1);
  S(0, 0, 68, 56, OAK_DARK);
  S(2, 3, 64, 51, '#3a2a1c');
  S(0, 0, 68, 3, OAK);
  for (let r = 0; r < 4; r++) {
    const y = 15 + r * 13;
    let x = 4;
    for (let k = 0; x < 58; k++) {
      const s = h2(k + n * 17, r * 7 + n);
      const w = 5 + (s % 4);
      const h = 8 + ((s >> 4) % 4);
      if ((s >> 8) % 9) bottle(S, x, y, w, h, GLASS[(s >> 12) % GLASS.length], (s >> 16) % 3);
      x += w + 1 + ((s >> 6) % 2);
    }
    S(2, y, 64, 2, OAK);
    S(2, y + 2, 64, 1, '#241a10');
  }
  for (const x of [0, 66]) S(x, 3, 2, 53, OAK);
});

/** Small drawers in a frame. `x0`..`x1` of the whole wall, moved by `dx`. */
function drawers(S: Pen, x0: number, x1: number, dx: number) {
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const x = 1 + c * 10;
    if (x < x0 || x + 9 > x1) continue;
    const y = 2 + r * 8;
    const s = h2(c + 3, r + 28);
    // here and there a drawer full of still smaller drawers
    const small = s % 11 === 0;
    S(x + dx, y, 9, 7, s % 3 ? '#a87442' : '#9a683a');
    S(x + dx, y + 6, 9, 1, '#6a4424');
    S(x + dx, y, 9, 1, '#c08a54');
    if (small) {
      for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { S(x + dx + a * 3, y + b * 3, 3, 3, '#7a5028'); S(x + dx + a * 3, y + b * 3, 2, 2, '#c08a54'); }
    } else {
      S(x + dx + 2, y + 1, 5, 2, PAPER);
      S(x + dx + 3, y + 4, 3, 1, s % 7 ? BRASS : BRASS_DARK);
    }
  }
}

/** A wall of drawers; between the ones in the middle there is light. */
const drawerWall = wall('drawerWall', 60, 56, (S) => {
  S(0, 0, 60, 56, OAK_DARK);
  drawers(S, 0, 61, 0);
  S(30, 2, 1, 54, '#ffe08a');
  for (const y of [18, 34]) S(21, y, 19, 1, '#e0a85c');
});

/** The same wall, parted in the middle. */
const openDrawerWall = wall('openDrawerWall', 60, 56, (S) => {
  S(0, 0, 60, 56, OAK_DARK);
  S(8, 2, 44, 54, '#4a3024');
  ['#7a4c34', '#b8794a', '#e8ac62', '#ffdc92'].forEach((c, k) => disc(S, 30, 27, 17 - k * 4, c));
  for (let y = 41; y < 56; y++) S(8, y, 44, 1, y % 4 ? '#96683f' : '#6a4626');
  // small lamps somewhere behind
  for (const [x, y] of [[20, 12], [27, 9], [34, 11], [41, 14]]) { S(x, y, 2, 3, '#fff2b8'); S(x, y + 3, 2, 1, BRASS_DARK); }
  drawers(S, 0, 31, -21);
  drawers(S, 30, 61, 21);
  for (const x of [8, 51]) S(x, 0, 1, 56, '#2a1a10');
});

/** The sign of the night duty. */
const dutySign = wall('dutySign', 68, 27, (S) => {
  S(0, 0, 68, 27, BRASS_DARK);
  S(1, 1, 66, 25, GREEN);
  drawTextCentered(S, 1, 66, 4, tr('NÖBETÇİ', 'NIGHT DUTY'), '#ffe9a0');
  drawTextCentered(S, 1, 66, 11, tr('ECZANE', 'PHARMACY'), '#ffe9a0');
  S(8, 17, 52, 1, BRASS);
  drawTextCentered(S, 1, 66, 20, tr("1952'DEN BERİ", 'SINCE 1952'), PAPER);
});

/** The faces on the bottles, 13 × 11. Letters: . nothing, a the fur, b darker, c light, k ink. */
const FACES: readonly { fur: string; dark: string; light: string; rows: readonly string[] }[] = [
  { fur: '#8a5a34', dark: '#5f3a1e', light: '#e0b88a', rows: ['.aa.......aa.', 'abba.....abba', 'abbaaaaaaabba', '.aaaaaaaaaaa.', '.aaakaaakaaa.', '.aaaaaaaaaaa.', '.aaaccccaaaa.', '.aaacckkcaaa.', '.aaaccccaaaa.', '..aaaaaaaaa..', '....aaaaa....'] },
  { fur: '#d8722e', dark: '#3a2a20', light: '#fbf0dc', rows: ['b...........b', 'ab.........ba', 'aab.......baa', 'aaaaaaaaaaaaa', 'aaaaaaaaaaaaa', 'aaakaaaaakaaa', 'caaaaaaaaaaac', '.ccaaaaaaacc.', '..ccaaaaacc..', '....cakac....', '......k......'] },
  { fur: '#9a7a54', dark: '#6a4e30', light: '#f4e4b8', rows: ['a...........a', 'aaa.......aaa', 'aaaaaaaaaaaaa', 'aaccccaccccaa', 'aacckcackccaa', 'aacckcackccaa', 'aaccccaccccaa', 'baaaaakaaaaab', 'bbaaaakaaaabb', '.bbaaaaaaabb.', '..bbabababb..'] },
  { fur: '#5aa04a', dark: '#36702c', light: '#fbf6dc', rows: ['..aaa...aaa..', '.accca.accca.', '.ackca.ackca.', '.accca.accca.', 'aaaaaaaaaaaaa', 'aaaaaaaaaaaaa', 'aakaaaaaaakaa', 'aaakkkkkkkaaa', 'baaaaaaaaaaab', '.baaaaaaaaab.', '..bbbbbbbbb..'] },
  { fur: '#6f5a48', dark: '#3f3228', light: '#ecd2a8', rows: ['.b..b.b.b..b.', 'bab.babab.bab', '.bababababab.', 'babababababab', '.bccccccccc.b', 'bacckcccckcab', '.bccccccccc.b', 'baccccccccca.', '.bccccckkccb.', '...cccckkc...', '.....ccc.....'] },
];
const face = (S: Pen, n: number, x: number, y: number) => {
  const { fur, dark, light, rows } = FACES[n];
  rows.forEach((row, r) => [...row].forEach((c, k) => c !== '.' && S(x + k, y + r, 1, 1, c === 'a' ? fur : c === 'b' ? dark : c === 'c' ? light : INK)));
};

/** Which cough, which animal: five syrup bottles with a face and no word. */
const coughChart = wall('coughChart', 120, 50, (S) => {
  S(0, 0, 120, 50, OAK_DARK);
  S(2, 2, 116, 46, PAPER);
  S(2, 2, 116, 9, GREEN);
  drawTextCentered(S, 2, 116, 4, tr('HANGİ ÖKSÜRÜK HANGİ HAYVAN', 'WHICH COUGH WHICH ANIMAL'), '#ffe9a0');
  for (let n = 0; n < 5; n++) {
    const x = 5 + n * 22.4;
    const px = Math.round(x);
    S(px, 18, 20, 23, '#a8743c');
    S(px + 1, 16, 18, 2, '#a8743c');
    S(px + 7, 12, 6, 4, '#b88a54');
    S(px + 1, 19, 1, 20, '#d8a868');
    S(px + 2, 21, 16, 15, '#fffaf0');
    face(S, n, px + 3, 23);
    // the lines below: nobody has ever read them from here
    for (let l = 0; l < 2; l++) S(px + 2, 43 + l * 2, 12 + (h2(n, l) % 5), 1, '#a89878');
  }
});

/** Letters that get smaller; a letter is five rows of three points. */
const LETTERS: Record<string, string> = { E: '111100110100111', O: '111101101101111', T: '111010010010010', N: '110101101101101', H: '101101111101101', L: '100100100100111' };
const eyeTest = wall('eyeTest', 46, 50, (S) => {
  S(0, 0, 46, 50, '#c8bca0');
  S(1, 1, 44, 48, '#fffaf0');
  const row = (y: number, s: number, text: string) => {
    const x0 = 23 - (text.length * 4 * s - s) / 2;
    [...text].forEach((l, n) => [...LETTERS[l]].forEach((b, k) => b === '1' && S(Math.round(x0 + n * 4 * s + (k % 3) * s), y + Math.floor(k / 3) * s, s, s, INK)));
  };
  row(3, 3, 'E');
  row(20, 2, 'OTN');
  row(32, 1, 'HELTON');
  for (let k = 0; k < 13; k++) S(10 + k * 2, 39, 1, 2, '#6a5a4a');
  for (let k = 0; k < 9; k++) S(14 + k * 2, 43, 1, 1, '#8a7a6a');
  S(5, 46, 36, 1, RED);
});

/** A request to the patients. */
const quietPlease = wall('quietPlease', 52, 30, (S) => {
  S(0, 0, 52, 30, OAK_DARK);
  S(1, 1, 50, 28, PAPER);
  drawTextCentered(S, 1, 50, 4, tr('LÜTFEN', 'PLEASE'), RED);
  drawTextCentered(S, 1, 50, 12, tr('SESSİZCE', 'COUGH'), INK);
  drawTextCentered(S, 1, 50, 20, tr('ÖKSÜRÜN', 'QUIETLY'), INK);
});

/** The lesson of the extra spoon: a spoon, a small mouth that turns away, a drop, a carpet. */
const dropLesson = wall('dropLesson', 76, 44, (S) => {
  S(0, 0, 76, 44, OAK);
  S(2, 2, 72, 40, '#2f4a40');
  const C = '#e8efe4';
  const chalk = (x: number, y: number, w: number, h = 1) => S(x, y, w, h, C);
  // the first spoon: a face with its mouth shut
  for (let k = 0; k < 28; k++) { const t = (k / 28) * Math.PI * 2; S(Math.round(16 + Math.cos(t) * 7), Math.round(15 + Math.sin(t) * 7), 1, 1, C); }
  chalk(13, 13, 1, 2); chalk(18, 13, 1, 2);
  chalk(13, 19, 6);
  for (let k = 0; k < 4; k++) chalk(12 + k * 2, 6 - (k % 2), 1, 2);
  // the spoon, held out in vain
  chalk(36, 13, 14); chalk(28, 11, 8); chalk(27, 12, 1, 3); chalk(28, 15, 8); chalk(36, 12, 1, 3);
  chalk(30, 13, 4, 1);
  // the drop, on its way
  for (const y of [18, 22, 26]) { S(31, y, 1, 2, '#ffd27a'); }
  // the carpet with its fringe; it looks pleased
  S(14, 32, 34, 5, RED);
  S(17, 34, 28, 1, '#ffd27a');
  for (let k = 0; k < 6; k++) { chalk(11, 32 + k, k % 2 ? 0 : 3); chalk(48, 32 + k, k % 2 ? 0 : 3); }
  // so: one more
  chalk(58, 17, 9); chalk(62, 13, 1, 9);
  S(61, 27, 3, 9, '#ffe9a0'); S(59, 29, 2, 1, '#ffe9a0'); S(59, 35, 7, 1, '#ffe9a0');
});

/** Four leaves under glass. */
const leafPictures = wall('leafPictures', 74, 26, (S) => {
  const LEAF = ['#5a8a4a', '#b8863a', '#7a9a4a', '#a85a3a'];
  for (let n = 0; n < 4; n++) {
    const x = n * 19;
    S(x, 0, 17, 26, n % 2 ? OAK : OAK_DARK);
    S(x + 1, 1, 15, 24, PAPER);
    const c = LEAF[n];
    S(x + 8, 7, 1, 15, '#4a3a20');
    if (n === 0) for (let k = 0; k < 5; k++) { S(x + 4, 6 + k * 3, 4, 2, c); S(x + 9, 7 + k * 3, 4, 2, c); }
    if (n === 1) for (let y = 0; y < 13; y++) { const w = Math.round(5 * Math.sin(((y + 1) / 14) * Math.PI)); S(x + 8 - w, 5 + y, w * 2 + 1, 1, y % 4 === 3 ? '#8a5f24' : c); }
    if (n === 2) for (const [a, b] of [[5, 8], [11, 8], [8, 5], [5, 13], [11, 13]]) disc(S, x + a, b, 2, c);
    if (n === 3) for (let y = 0; y < 12; y++) { const w = y < 4 ? y + 1 : y % 3 ? 6 - (y >> 1) : 7 - (y >> 1); S(x + 8 - Math.max(0, w), 5 + y, Math.max(0, w) * 2 + 1, 1, c); }
    S(x + 5, 23, 7, 1, '#a89878');
  }
});

/** A child's drawing in crayons: a house over a stream, something round that is half in the water, three friends. */
const streamPicture = wall('streamPicture', 88, 52, (S) => {
  S(0, 0, 88, 52, BRASS_DARK);
  S(2, 2, 84, 48, '#fbf6e6');
  const cray = (x: number, y: number, w: number, h: number, c: string) => { for (let r = 0; r < h; r++) for (let k = 0; k < w; k++) if (h2(x + k, y + r) % 7) S(x + k, y + r, 1, 1, c); };
  cray(3, 3, 82, 5, '#a8c8e8');
  // the grass, and the stream that runs under the house
  cray(3, 41, 20, 8, '#7ab05a');
  cray(74, 41, 11, 8, '#7ab05a');
  cray(23, 42, 51, 7, '#5a9ad0');
  for (let k = 0; k < 8; k++) { S(24 + k * 6, 44, 3, 1, '#e4f2fb'); S(27 + k * 6, 47, 3, 1, '#e4f2fb'); }
  // the house on its legs
  cray(27, 22, 22, 17, '#e8b04c');
  for (let r = 0; r < 9; r++) cray(37 - r - 3, 13 + r, r * 2 + 8, 1, RED);
  for (const x of [29, 46]) cray(x, 39, 2, 6, OAK_DARK);
  S(34, 28, 6, 6, '#fff2b0'); S(34, 28, 6, 1, INK); S(34, 33, 6, 1, INK); S(34, 28, 1, 6, INK); S(39, 28, 1, 6, INK); S(36, 28, 1, 6, INK);
  cray(43, 12, 3, 6, '#7a5a44');
  for (let k = 0; k < 3; k++) S(45 + k * 2, 9 - k * 2, 3, 1, '#9a9a9e');
  // the round thing: an O with a star in it
  for (let k = 0; k < 90; k++) { const t = (k / 90) * Math.PI * 2; for (const r of [11, 10]) S(Math.round(61 + Math.cos(t) * r), Math.round(36 + Math.sin(t) * r), 1, 1, '#6a4226'); }
  for (let s = 0; s < 4; s++) for (let r = -10; r <= 10; r++) S(Math.round(61 + Math.cos(s * 0.785 + 0.3) * r), Math.round(36 + Math.sin(s * 0.785 + 0.3) * r), 1, 1, '#8a5f38');
  for (let s = 0; s < 8; s++) S(Math.round(60 + Math.cos(s * 0.785 + 0.3) * 12), Math.round(35 + Math.sin(s * 0.785 + 0.3) * 12), 3, 3, '#6a4226');
  // the tall one with a pencil behind the ear, the small one with a lamp, the duck
  disc(S, 9, 21, 3, '#f0c8a0'); S(6, 17, 7, 2, '#8a8a8e'); S(12, 17, 1, 5, '#f0c040'); S(12, 22, 1, 1, INK); S(8, 20, 1, 1, INK); S(10, 20, 1, 1, INK);
  cray(7, 25, 5, 11, '#4a6f9a'); S(7, 36, 1, 7, INK); S(11, 36, 1, 7, INK);
  disc(S, 18, 32, 2, '#f0c8a0'); S(17, 32, 1, 1, INK); S(19, 32, 1, 1, INK); S(16, 29, 5, 1, OAK_DARK);
  cray(16, 35, 5, 5, RED); S(17, 40, 1, 4, INK); S(19, 40, 1, 4, INK);
  S(21, 35, 3, 1, INK); disc(S, 24, 37, 1, '#ffd23c'); S(24, 35, 1, 1, '#e8923a');
  cray(77, 38, 6, 3, '#f0c040'); S(82, 35, 2, 3, '#f0c040'); S(84, 36, 1, 1, '#e8722e'); S(83, 35, 1, 1, INK);
  // a small flame for a name
  S(80, 12, 1, 1, '#ffb33c'); S(79, 13, 3, 2, '#ff9a3c'); S(79, 15, 3, 1, '#e8722e'); S(80, 14, 1, 1, '#fff2b0');
});

export const chapter028Assets: AssetDef[] = [bottleShelves, drawerWall, openDrawerWall, dutySign, coughChart, eyeTest, quietPlease, dropLesson, leafPictures, streamPicture];
