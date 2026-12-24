/** Wall art of Chapter 29, The Sleeping Balloon: a gate as high as the roof (and open), the four storeys of the sky, the poster of 1783, barometers, a town with fifty windows, the house over the stream. */
import type { AssetDef } from '../../types';
import { drawTextCentered } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f6eed8';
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

/** A balloon with stripes, `r` wide to each side; its basket hangs below. */
function balloon(S: Pen, cx: number, cy: number, r: number, c: string, c2: string) {
  for (let y = -r; y <= r + 3; y++) {
    const w = y <= 0 ? Math.floor(Math.sqrt(r * r - y * y)) : Math.floor(r * Math.cos((y / (r + 4)) * 1.5));
    for (let x = -w; x <= w; x++) S(cx + x, cy + y, 1, 1, Math.abs(Math.round((x / Math.max(1, w)) * 2.5)) % 2 ? c2 : c);
  }
  S(cx - 2, cy + r + 4, 1, 3, INK);
  S(cx + 2, cy + r + 4, 1, 3, INK);
  S(cx - 2, cy + r + 7, 5, 3, '#a8743c');
}

/** One wing of the gate: planks, a cross, bolts. */
function wing(S: Pen, x: number, w: number) {
  S(x, 4, w, 52, '#7a8a72');
  for (let k = 0; k < w; k += 5) S(x + k, 4, 1, 52, '#5f6e58');
  for (const y of [8, 30, 51]) S(x, y, w, 3, '#94a48a');
  for (let k = 0; k < 40; k++) S(x + 1 + Math.floor((k / 40) * (w - 4)), 11 + k, 3, 1, '#94a48a');
  for (const y of [9, 31, 52]) for (const k of [2, w - 4]) S(x + k, y, 1, 1, '#3f4a3a');
}

/** The hangar's gate; a small balloon is painted over the middle. */
const hangarGate = wall('hangarGate', 60, 56, (S) => {
  S(0, 0, 60, 56, '#4a5448');
  S(0, 0, 60, 4, '#38403a');
  for (let k = 0; k < 6; k++) S(4 + k * 10, 1, 4, 2, BRASS_DARK);
  wing(S, 1, 28);
  wing(S, 31, 28);
  S(29, 4, 2, 52, '#2f362f');
  disc(S, 30, 22, 12, PAPER);
  balloon(S, 30, 19, 6, RED, '#ffe9a0');
  // the bolt
  S(20, 40, 20, 3, BRASS);
  S(27, 38, 6, 7, BRASS_DARK);
});

/** The same gate, pushed aside: grass, a slope, stars. */
const openHangarGate = wall('openHangarGate', 60, 56, (S) => {
  S(0, 0, 60, 56, '#4a5448');
  S(0, 0, 60, 4, '#38403a');
  S(8, 4, 44, 52, NIGHT);
  for (const [x, y] of [[13, 9], [22, 14], [31, 7], [40, 12], [47, 8], [27, 21], [44, 20]]) S(x, y, 1, 1, STAR);
  disc(S, 41, 17, 3, '#f6ecc8');
  // the hill
  for (let x = 0; x < 44; x++) {
    const h = Math.round(18 + Math.sin(((x + 4) / 44) * Math.PI) * 13);
    S(8 + x, 56 - h, 1, h, '#33563c');
    S(8 + x, 56 - h, 1, 2, '#4c7a4e');
  }
  for (let r = 0; r < 30; r++) { const w = 3 + Math.floor(r * 0.4); S(Math.round(30 + Math.sin(r * 0.16) * 5 - w / 2), 27 + r, w, 1, '#8a8058'); }
  for (let k = 0; k < 16; k++) S(10 + (h2(k, 29) % 40), 36 + (h2(k, 30) % 18), 1, 1, k % 3 ? '#6f9a5c' : '#fffaf0');
  wing(S, 0, 8);
  wing(S, 52, 8);
});

/** The sky as a house of four storeys: trees, towers, birds, clouds; a number on each. */
const skyStoreys = wall('skyStoreys', 42, 55, (S) => {
  S(0, 0, 42, 55, OAK_DARK);
  const SKY = ['#8fc4e0', '#a8d4e8', '#c0e0ec', '#d8ecec'];
  for (let n = 0; n < 4; n++) {
    const y = 1 + n * 13;
    S(1, y, 40, 13, SKY[n]);
    S(1, y + 12, 40, 1, '#5f86a0');
    S(1, y, 9, 12, PAPER);
    drawTextCentered(S, 1, 9, y + 4, String(4 - n), INK);
  }
  // clouds
  for (const [x, y] of [[19, 8], [32, 7]]) { disc(S, x, y, 2, '#ffffff'); disc(S, x + 3, y + 1, 2, '#ffffff'); S(x - 4, y + 2, 11, 2, '#ffffff'); }
  // birds
  for (const [x, y] of [[15, 20], [24, 17], [33, 21]]) { S(x, y, 2, 1, INK); S(x + 2, y + 1, 1, 1, INK); S(x + 3, y, 2, 1, INK); }
  // towers
  for (const [x, h] of [[15, 7], [25, 9], [34, 6]]) { S(x, 39 - h, 4, h, '#a86a4a'); S(x + 1, 38 - h, 2, 1, RED); S(x + 1, 41 - h, 1, 2, LIT); }
  // trees
  for (const x of [15, 24, 33]) { disc(S, x + 1, 45, 3, '#4c8a4a'); S(x + 1, 48, 1, 4, OAK); }
  S(1, 52, 40, 2, '#6f9a54');
});

/** The first passengers, 1783: a sheep, a rooster and a duck look over the rim of one basket. */
const flightOf1783 = wall('flightOf1783', 50, 54, (S) => {
  S(0, 0, 50, 54, BRASS_DARK);
  S(1, 1, 48, 52, '#efe0b4');
  drawTextCentered(S, 1, 48, 4, '1783', RED);
  // the envelope comes in from above
  for (let y = 0; y < 14; y++) { const w = Math.round(17 * Math.cos((y / 15) * 1.45)); for (let x = -w; x <= w; x++) S(25 + x, 12 + y, 1, 1, Math.floor((x + 40) / 5) % 2 ? '#4a6f9a' : BRASS); }
  for (const x of [16, 33]) S(x, 24, 1, 12, INK);
  S(14, 36, 23, 12, '#a8743c');
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) S(14 + k * 4 + (r % 2) * 2, 37 + r * 3, 2, 1, '#7a4f28');
  S(13, 35, 25, 2, OAK_DARK);
  // the sheep
  disc(S, 18, 31, 3, '#ffffff'); S(17, 31, 3, 4, '#d8c4a8'); S(17, 32, 1, 1, INK); S(19, 32, 1, 1, INK);
  // the rooster
  S(24, 29, 3, 6, '#b8562c'); S(24, 27, 1, 2, RED); S(26, 27, 1, 2, RED); S(27, 30, 2, 1, BRASS); S(26, 30, 1, 1, INK); S(26, 32, 1, 2, RED);
  // the duck
  disc(S, 32, 32, 2, '#f0c040'); S(34, 32, 2, 1, '#e8722e'); S(33, 31, 1, 1, INK);
  for (let k = 0; k < 5; k++) S(9 + (h2(k, 1) % 30), 50, 5, 1, '#a89060');
});

/** Four barometers that do not agree. */
const barometers = wall('barometers', 74, 30, (S) => {
  S(0, 0, 74, 30, OAK_DARK);
  S(1, 1, 72, 28, OAK);
  [0.4, 2.2, 3.6, 5.2].forEach((t, n) => {
    const cx = 10 + n * 18;
    disc(S, cx, 14, 8, n % 2 ? BRASS_DARK : BRASS);
    disc(S, cx, 14, 6, '#fffaf0');
    for (let k = 0; k < 8; k++) S(Math.round(cx + Math.cos(k * 0.785) * 5), Math.round(14 + Math.sin(k * 0.785) * 5), 1, 1, INK);
    for (let r = 0; r < 5; r++) S(Math.round(cx + Math.cos(t) * r), Math.round(14 + Math.sin(t) * r), 1, 1, RED);
    S(cx, 14, 1, 1, INK);
    S(cx - 2, 25, 5, 2, BRASS);
  });
});

/** How a balloon is made, in pencil: rings, a hole marked with a cross, a duck to scale. */
const balloonPlan = wall('balloonPlan', 60, 50, (S) => {
  S(0, 0, 60, 50, '#4a6f9a');
  S(1, 1, 58, 48, '#3a5a84');
  for (let k = 6; k < 58; k += 8) S(k, 1, 1, 48, '#44668f');
  for (let k = 6; k < 48; k += 8) S(1, k, 58, 1, '#44668f');
  const L = '#dcecf6';
  for (let t = 0; t < 70; t++) { const a = Math.PI + (t / 70) * Math.PI; S(Math.round(26 + Math.cos(a) * 16), Math.round(20 + Math.sin(a) * 15), 1, 1, L); }
  for (let y = 0; y < 16; y++) { const w = Math.round(16 * Math.cos((y / 18) * 1.4)); S(26 - w, 20 + y, 1, 1, L); S(26 + w, 20 + y, 1, 1, L); }
  for (let x = 11; x < 42; x += 2) S(x, 20, 1, 1, L);
  S(22, 38, 9, 1, L); S(22, 38, 1, 6, L); S(30, 38, 1, 6, L); S(22, 44, 9, 1, L);
  // the hole
  for (let k = -2; k < 3; k++) { S(33 + k, 13 + k, 1, 1, '#ffb0a0'); S(33 + k, 13 - k, 1, 1, '#ffb0a0'); }
  // the scale: one duck high
  S(47, 6, 1, 38, L); S(45, 6, 5, 1, L); S(45, 43, 5, 1, L);
  disc(S, 54, 26, 1, '#ffe9a0'); S(51, 28, 6, 2, '#ffe9a0'); S(56, 26, 1, 1, '#e8923a');
});

/** The town below the hill at night: fifty windows, `n` of them lit. */
const valleyWindows = wall('valleyWindows', 236, 54, (S, p) => {
  const n = Number(p.n ?? 28);
  S(0, 0, 236, 54, NIGHT);
  S(0, 0, 236, 12, DARKER);
  for (let k = 0; k < 60; k++) S(h2(k, 1) % 236, h2(k, 2) % 18, 1, 1, k % 4 ? '#8f9cc4' : STAR);
  disc(S, 204, 9, 5, '#f6ecc8');
  disc(S, 202, 8, 4, DARKER);
  // hills far away
  for (let x = 0; x < 236; x++) { const h = Math.round(30 + Math.sin(x * 0.035) * 4 + Math.sin(x * 0.011 + 1) * 4); S(x, 54 - h, 1, h, '#22345a'); }
  // ten houses in each of two rows, one a little lower than the other; the windows are in them
  let w = 0;
  for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) {
    const s = h2(c + 5, r + 3);
    const [x, y] = [6 + c * 23 + r * 5, 30 + r * 14 - (s % 3)];
    const wide = 16;
    const many = (c + r) % 2 ? 3 : 2;
    const body = ['#3a4668', '#46425f', '#34506a', '#4a4a58'][(s >>> 4) % 4];
    S(x, y, wide, 54 - y, body);
    // a roof, a dome or battlements
    const top = (s >>> 7) % 4;
    if (top === 0) disc(S, x + 8, y, 5, '#2c3654');
    else if (top === 1) for (let k = 0; k < 4; k++) S(x + k * 4 + 1, y - 2, 2, 2, body);
    else for (let k = 0; k < 6; k++) S(x + 2 + k, y - k - 1, wide - 4 - k * 2 > 0 ? wide - 4 - k * 2 : 1, 1, top === 2 ? '#5a3a48' : '#3f3450');
    S(x, y, wide, 1, '#59658a');
    for (let k = 0; k < many; k++, w++) {
      const wx = x + (many === 3 ? 1 + k * 5 : 3 + k * 7);
      const on = (w * 23) % 50 < n;
      S(wx, y + 4, 4, 5, on ? LIT : '#1a2340');
      if (on) { S(wx - 1, y + 3, 6, 7, 'rgba(255,216,115,0.22)'); S(wx, y + 4, 4, 5, LIT); S(wx + 1, y + 5, 1, 2, '#fff6da'); }
      else S(wx, y + 4, 4, 1, '#2c3858');
    }
  }
});

/** Far off, over a stream: a small house, a wheel that stands, one light in the window. */
const streamHouse = wall('streamHouse', 236, 54, (P) => {
  // the picture is drawn round the house; the land goes on to both sides
  const S = (x: number, y: number, w: number, h: number, c: string) => P(x + 70, y, w, h, c);
  S(-70, 0, 236, 54, NIGHT);
  S(-70, 0, 236, 12, DARKER);
  for (let k = 0; k < 60; k++) S((h2(k, 7) % 236) - 70, h2(k, 8) % 22, 1, 1, k % 4 ? '#8f9cc4' : STAR);
  for (let x = -70; x < 166; x++) { const h = Math.round(24 + Math.sin(x * 0.06 + 2) * 4); S(x, 54 - h, 1, h, '#22345a'); }
  S(-70, 40, 236, 14, '#2c4a3c');
  for (let k = 0; k < 80; k++) S((h2(k, 3) % 236) - 70, 41 + (h2(k, 4) % 12), 2, 1, '#3c6148');
  // the stream comes towards you
  for (let y = 0; y < 16; y++) { const w = 16 + y * 2; S(Math.round(52 - w / 2 + y * 0.6), 38 + y, w, 1, y % 4 === 3 ? '#5f8ab8' : '#3f6796'); }
  // the house stands over it on two feet
  S(40, 22, 22, 15, '#6a5a58');
  S(40, 22, 22, 1, '#8a7a70');
  for (const x of [41, 58]) S(x, 37, 3, 5, '#3a2f30');
  for (let k = 0; k < 9; k++) S(38 + k, 21 - k, 26 - k * 2, 1, k % 3 === 2 ? '#7a3f3c' : '#8f4a42');
  S(56, 9, 3, 7, '#4a3f42');
  // the light, and its double in the water
  S(45, 25, 8, 9, 'rgba(255,216,115,0.25)');
  S(46, 26, 6, 7, LIT); S(48, 26, 1, 7, '#8a5f38'); S(46, 29, 6, 1, '#8a5f38');
  for (let k = 0; k < 4; k++) S(48 + k, 43 + k * 3, 5 - k, 1, LIT);
  // the wheel
  for (let k = 0; k < 90; k++) { const t = (k / 90) * Math.PI * 2; for (const r of [11, 10]) S(Math.round(74 + Math.cos(t) * r), Math.round(33 + Math.sin(t) * r), 1, 1, '#a87f54'); }
  for (let s = 0; s < 4; s++) for (let r = -10; r <= 10; r++) S(Math.round(74 + Math.cos(s * 0.785 + 0.3) * r), Math.round(33 + Math.sin(s * 0.785 + 0.3) * r), 1, 1, '#7a5a3c');
  for (let s = 0; s < 8; s++) S(Math.round(73 + Math.cos(s * 0.785 + 0.3) * 12), Math.round(32 + Math.sin(s * 0.785 + 0.3) * 12), 3, 3, '#8a6844');
  S(62, 32, 12, 2, '#3a2f30');
  // trees
  for (const [x, y] of [[14, 32], [97, 30], [-22, 33], [-52, 30], [132, 32], [148, 29]]) { S(x, y, 2, 11, '#2f2620'); disc(S, x + 1, y - 3, 6, '#27483a'); disc(S, x - 1, y - 5, 3, '#33593f'); }
});

export const chapter029Assets: AssetDef[] = [hangarGate, openHangarGate, skyStoreys, flightOf1783, barometers, balloonPlan, valleyWindows, streamHouse];
