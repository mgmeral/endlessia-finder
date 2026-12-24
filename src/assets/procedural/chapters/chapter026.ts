/** Wall art of Chapter 26, The Deepest Room: the tags, the map of the mine, the door with a glass eye (and open), the bell code, a pony on holiday, the rules, two shadows. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f6eed8';
const INK = '#2f2620';
const OAK = '#8a5a30';
const OAK_DARK = '#5a3a1e';
const RED = '#c8463c';
const BRASS = '#d9b04c';
const BRASS_DARK = '#94712c';
const ROCK = ['#4a4038', '#5a4f46', '#6a5e54', '#7a6e62'];

/** Planks over a rectangle, with grain. */
const planks = (S: Pen, x: number, y: number, w: number, h: number, n: number, c = OAK) => {
  S(x, y, w, h, c);
  for (let k = 0; k <= n; k++) S(x + Math.min(w - 1, Math.round((k * w) / n)), y, 1, h, OAK_DARK);
  for (let r = 0; r < h; r += 3) for (let k = 0; k < w; k += 5) if (h2(x + k, y + r) % 3 === 0) S(x + k, y + r, 1, 3, '#7a4e28');
};

/** Rock over a rectangle. */
const rock = (S: Pen, x: number, y: number, w: number, h: number) => {
  S(x, y, w, h, ROCK[1]);
  for (let r = 0; r < h; r += 3) for (let k = 0; k < w; k += 4) {
    const n = h2(x + k, y + r, 7);
    if (n % 2) S(x + Math.min(k + ((n >>> 3) % 2), w - 3), y + Math.min(r, h - 2), 3, 2, ROCK[(n >>> 5) % 4]);
  }
};

/** Every tag hangs on its nail; number 26 shines. */
const brassTags = wall('brassTags', 60, 44, (S) => {
  S(0, 0, 60, 44, OAK_DARK);
  planks(S, 1, 1, 58, 42, 6, '#7a5232');
  S(3, 2, 54, 8, PAPER);
  drawTextCentered(S, 3, 54, 4, tr('KÜNYELER', 'TAGS'), INK);
  for (let k = 0; k < 30; k++) {
    const [x, y] = [4 + (k % 10) * 5.4, 13 + Math.floor(k / 10) * 10];
    const px = Math.round(x);
    S(px + 1, y - 1, 1, 1, '#e8e4da');
    if (k === 25) continue;
    S(px, y, 3, 1, BRASS_DARK);
    S(px, y + 1, 3, 4, BRASS);
    S(px, y + 1, 1, 1, '#ffe9a8');
    S(px + 1, y + 3, 1, 1, BRASS_DARK);
  }
  // number 26, a little bigger
  S(29, 32, 9, 8, BRASS_DARK);
  S(30, 32, 8, 7, '#ffe08a');
  drawText(S, 30, 33, '26', INK);
});

/** Five shafts, five galleries, one room at the bottom, an arrow to it. */
const mineMap = wall('mineMap', 64, 54, (S) => {
  S(0, 0, 64, 54, OAK_DARK);
  S(1, 1, 62, 52, '#e8d8ae');
  S(1, 7, 62, 1, '#6f8a4e');
  drawText(S, 3, 2, tr('MADEN', 'MINE'), INK);
  // the head of the shaft
  S(32, 2, 1, 5, RED);
  S(30, 6, 5, 1, RED);
  for (let k = 0; k < 5; k++) {
    S(8 + k * 12, 8, 1, 32, '#8a7048');
    S(8, 12 + k * 7, 49, 1, '#8a7048');
  }
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
    const n = h2(x, y, 26) % 5;
    if (n < 2) for (let d = -2; d < 3; d++) S(8 + x * 12 + d, 12 + y * 7 + (n ? d : -d), 1, 1, '#3a7a9a');
    else if (n === 2) disc(S, 8 + x * 12, 12 + y * 7, 2, '#c98a4a');
  }
  S(32, 40, 1, 5, '#8a7048');
  disc(S, 32, 47, 4, INK);
  disc(S, 32, 47, 3, '#5a4a6a');
  drawText(S, 38, 46, '?', RED);
  S(10, 47, 15, 1, RED);
  S(23, 46, 1, 3, RED);
  S(22, 45, 1, 5, RED);
  for (const [x, y] of [[2, 2], [61, 2], [2, 51], [61, 51]]) S(x, y, 1, 1, RED);
});

/** Thick beams round the way in. */
const beams = (S: Pen) => {
  S(0, 0, 60, 56, OAK_DARK);
  planks(S, 1, 1, 58, 6, 1);
  planks(S, 1, 8, 6, 48, 1);
  planks(S, 53, 8, 6, 48, 1);
  for (const x of [3, 56]) for (const y of [3, 50]) S(x, y, 2, 2, '#aeb8bc');
};

/** The door that waits for the light: an eye of glass looks at the viewer. */
const mineDoor = wall('mineDoor', 60, 56, (S) => {
  beams(S);
  planks(S, 8, 8, 44, 48, 5, '#94683c');
  for (const y of [19, 47]) {
    S(8, y, 44, 4, '#4f565c');
    for (let x = 11; x < 52; x += 8) S(x, y + 1, 2, 2, '#aeb8bc');
  }
  S(11, 9, 38, 9, PAPER);
  drawTextCentered(S, 11, 38, 11, tr('IŞIK YOK', 'NO LIGHT'), INK);
  disc(S, 30, 34, 9, BRASS_DARK);
  disc(S, 30, 34, 8, BRASS);
  disc(S, 30, 34, 6, '#eaf6fa');
  disc(S, 30, 34, 3, '#3a7a9a');
  disc(S, 30, 34, 1, INK);
  S(27, 31, 2, 2, '#ffffff');
  // it is a little sleepy
  S(24, 28, 13, 2, BRASS);
  S(25, 30, 11, 1, BRASS_DARK);
});

/** Open: ninety steps down, and the end of them shines. */
const openMineDoor = wall('openMineDoor', 60, 56, (S) => {
  beams(S);
  rock(S, 8, 8, 44, 48);
  const glow = ['#fff6c8', '#ffe9a0', '#f0cc80', '#c9a070', '#9a7c60', '#7a6656'];
  // every step nearer to the viewer is wider and darker
  for (let r = 0; r < 9; r++) {
    const [w, y] = [12 + r * 4, 20 + r * 4];
    S(30 - w / 2, y, w, 4, shadeStep(r));
    S(30 - w / 2, y, w, 1, glow[Math.min(5, Math.floor(r / 1.6))]);
  }
  disc(S, 30, 15, 8, '#8f7450');
  disc(S, 30, 15, 6, glow[2]);
  disc(S, 30, 15, 4, glow[1]);
  disc(S, 30, 15, 2, '#ffffff');
  for (const [x, y] of [[20, 12], [40, 11], [24, 6 + 4], [37, 19]]) S(x, y, 1, 1, '#d8b8ff');
  // a hand rail of rope
  for (let k = 0; k < 14; k++) S(47 - k, 40 - k * 2, 1, 2, '#d8c08a');
  S(47, 38, 2, 14, OAK);
});
function shadeStep(r: number) {
  return ['#b0905c', '#a08056', '#8f7450', '#7f684a', '#6f5c44', '#62523e', '#564838', '#4c4034', '#443a30'][r];
}

/** One bell, two bells, three bells, four bells: tea. */
const bellCode = wall('bellCode', 48, 48, (S) => {
  S(0, 0, 48, 48, OAK_DARK);
  S(1, 1, 46, 46, '#3f5a4a');
  const words = [tr('DUR', 'STOP'), tr('AŞAĞI', 'DOWN'), tr('YUKARI', 'UP'), tr('ÇAY', 'TEA')];
  words.forEach((word, r) => {
    const y = 6 + r * 11;
    for (let k = 0; k <= r; k++) {
      const x = 3 + k * 5;
      S(x + 1, y - 1, 1, 1, BRASS_DARK);
      S(x, y, 3, 2, BRASS);
      S(x - (k ? 0 : 0), y + 2, 4, 1, '#ffe08a');
      S(x + 1, y + 3, 1, 1, BRASS_DARK);
    }
    drawText(S, 24, y - 1, word, r === 3 ? '#8fb09a' : PAPER);
  });
  // the paint of the last row is worn off by fingers
  for (let k = 0; k < 12; k++) S(3 + ((k * 7) % 20), 37 + (k % 6), 2, 1, '#54705e');
});

/** A pony in a meadow, with a straw hat and dark glasses. */
const ponyPhoto = wall('ponyPhoto', 60, 46, (S) => {
  S(0, 0, 60, 46, OAK_DARK);
  S(1, 1, 58, 44, '#f4efe2');
  S(4, 4, 52, 32, '#9fd4ee');
  disc(S, 48, 10, 4, '#ffe27a');
  for (const [x, y] of [[10, 8], [30, 6]]) { S(x, y, 9, 2, '#ffffff'); S(x + 2, y - 1, 5, 1, '#ffffff'); }
  S(4, 24, 52, 12, '#7cba58');
  for (let k = 0; k < 26; k++) S(4 + ((k * 11) % 51), 25 + ((k * 5) % 10), 1, 2, k % 3 ? '#5fa044' : '#a5d878');
  // the pony: body, legs, neck, head
  const COAT = '#4a3a34';
  S(19, 18, 19, 9, COAT);
  S(18, 19, 1, 6, COAT);
  for (const x of [20, 24, 32, 36]) { S(x, 26, 2, 7, COAT); S(x, 33, 2, 1, '#1f1814'); }
  S(15, 18, 4, 9, '#1f1814');
  S(35, 12, 6, 9, COAT);
  S(38, 9, 9, 6, COAT);
  S(44, 12, 5, 4, '#6a564c');
  S(48, 13, 1, 1, INK);
  S(33, 10, 4, 9, '#1f1814');
  // hat, glasses, a smile
  S(35, 7, 14, 1, '#e2b13c');
  S(38, 3, 8, 4, '#f0c85a');
  S(38, 6, 8, 1, RED);
  S(41, 9, 3, 3, '#101014');
  S(45, 9, 3, 3, '#101014');
  S(40, 9, 8, 1, '#e23c5a');
  S(41, 10, 1, 1, '#ffffff');
  S(45, 10, 1, 1, '#ffffff');
  S(45, 15, 3, 1, INK);
  drawTextCentered(S, 1, 58, 38, tr('BİRİNCİ GÜN', 'DAY ONE'), '#5a5048');
});

/** Four rules; the fourth is underlined twice. */
const minerRules = wall('minerRules', 60, 50, (S) => {
  S(0, 0, 60, 50, '#5a6460');
  S(1, 1, 58, 48, PAPER);
  S(1, 1, 58, 8, RED);
  drawTextCentered(S, 1, 58, 3, tr('KURALLAR', 'RULES'), '#ffffff');
  [tr('BARET', 'HELMET'), tr('LAMBA', 'LAMP'), tr('KÜNYE', 'TAG'), tr('KÖSTEBEK', 'MOLE')].forEach((word, r) => {
    drawText(S, 4, 12 + r * 9, `${r + 1}.`, RED);
    drawText(S, 13, 12 + r * 9, word, INK);
  });
  // helmet, lamp, tag, mole
  disc(S, 52, 15, 3, '#e2b13c');
  S(48, 16, 9, 1, '#b8862c');
  S(49, 17, 7, 2, PAPER);
  S(51, 21, 3, 6, BRASS);
  S(51, 22, 3, 3, '#fff2b0');
  S(50, 30, 5, 5, BRASS);
  S(52, 31, 1, 1, INK);
  disc(S, 52, 41, 3, '#4f4a58');
  S(54, 41, 2, 1, '#f0a0a8');
  S(50, 40, 2, 1, INK);
  S(53, 40, 1, 1, INK);
  S(13, 45, 32, 1, RED);
  S(13, 47, 32, 1, RED);
});

/** The light of the mirrors on the rock, and two shadows in it: a tall one, and one that is quicker. */
const twoShadows = wall('twoShadows', 72, 54, (S) => {
  const [SH, SOFT] = ['#2a2436', '#453c54'];
  disc(S, 36, 27, 26, '#a8946a');
  disc(S, 36, 27, 24, '#d8bc7c');
  disc(S, 36, 27, 20, '#f0d894');
  const person = (x: number, h: number, c: string, up: boolean) => {
    const top = 52 - h;
    disc(S, x, top + 4, 4, c);
    S(x - 5, top + 9, 11, Math.round(h * 0.42), c);
    S(x - 6, top + 11, 13, Math.round(h * 0.3), c);
    S(x - 5, top + 9 + Math.round(h * 0.42), 4, 44 - top - Math.round(h * 0.42), c);
    S(x + 2, top + 9 + Math.round(h * 0.42), 4, 44 - top - Math.round(h * 0.42), c);
    if (up) { S(x - 9, top + 3, 3, 10, c); S(x - 10, top - 1, 4, 4, c); }
  };
  person(26, 40, SH, true);
  // the other one: long legs, a coat, already half round the corner
  person(49, 46, SOFT, false);
  S(42, 19, 15, 24, SOFT);
  S(56, 27, 3, 11, SOFT);
});

export const chapter026Assets: AssetDef[] = [brassTags, mineMap, mineDoor, openMineDoor, bellCode, ponyPhoto, minerRules, twoShadows];
