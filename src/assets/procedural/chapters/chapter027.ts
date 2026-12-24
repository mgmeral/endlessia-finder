/** Wall art of Chapter 27, The Wanted Shadow: the empty wall and its shadow, three drawings, a poster, a door that is a shadow (and open), keys, two people at a wall. */
import { inShadow, shadowOf, type Shape } from '../../../../shared/content/chapters/chapter-027/shapes';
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
const SHADOW = '#2a2436';
const SOFT = '#453c54';
/** Light on a wall, from its rim to its middle. */
const LIGHT = ['#a8946a', '#d8bc7c', '#f0d894'];

/** A round patch of lamplight. */
const lit = (S: Pen, x: number, y: number, r: number) => LIGHT.forEach((c, k) => disc(S, x, y, r - [0, 2, 5][k], c));
/** Shapes of the 100 × 70 wall in a picture, `s` of its points to a pixel. */
const cast = (S: Pen, shapes: readonly Shape[], x: number, y: number, w: number, h: number, s: number, c: string | ((px: number, py: number) => string)) => {
  for (let r = 0; r < h; r++) for (let k = 0; k < w; k++) if (inShadow(shapes, (k + 0.5) * s, (r + 0.5) * s)) S(x + k, y + r, 1, 1, typeof c === 'string' ? c : c(k, r));
};
const line = (w: number, ...l: number[]): Shape => ({ l, w });
const round = (x: number, y: number, rx: number, ry = rx): Shape => ({ c: [x, y, rx, ry] });
const eye = (x: number, y: number, r = 1.6): Shape => ({ ...round(x, y, r), cut: true });

/** What ordinary things cast in this museum, on a square of 36 × 34. */
const FIGURES: Record<string, readonly Shape[]> = {
  fish: [round(20, 17, 12, 8), { p: [10, 17, 1, 8, 4, 17, 1, 26] }, { p: [14, 10, 20, 3, 25, 10] }, { p: [16, 24, 20, 30, 23, 24] }, eye(27, 15)],
  ship: [{ p: [3, 24, 33, 24, 28, 32, 8, 32] }, line(1.6, 18, 24, 18, 2), { p: [20, 4, 32, 21, 20, 21] }, { p: [16, 7, 6, 21, 16, 21] }],
  bird: [round(18, 18, 9, 6.4), round(27, 11, 4.6), { p: [30, 9, 36, 11.5, 30, 13.5] }, { p: [11, 15, 1, 11, 2, 19, 12, 21] }, { p: [13, 15, 12, 3, 23, 13] }, line(1.3, 17, 23, 16, 32, 20, 32), line(1.3, 21, 23, 21, 32, 25, 32), eye(28, 10, 1)],
  tree: [line(4, 18, 18, 18, 33), round(18, 9, 9, 8), round(9, 15, 7.6, 6.6), round(27, 15, 7.6, 6.6), line(2, 18, 24, 25, 18)],
  house: [{ p: [6, 15, 30, 15, 30, 33, 6, 33] }, { p: [2, 17, 18, 3, 34, 17] }, { p: [24, 4, 28, 4, 28, 13, 24, 10] }, { p: [15, 23, 21, 23, 21, 33, 15, 33], cut: true }, { p: [9, 19, 13, 19, 13, 23, 9, 23], cut: true }, { p: [23, 19, 27, 19, 27, 23, 23, 23], cut: true }],
  owl: [round(18, 19, 10, 13), { p: [8, 11, 8, 1, 17, 7] }, { p: [28, 11, 28, 1, 19, 7] }, eye(14, 12, 3), eye(22, 12, 3), round(14, 12, 1.2), round(22, 12, 1.2), { p: [17, 14.5, 19, 14.5, 18, 18], cut: true }, line(1.6, 13, 30, 13, 34), line(1.6, 23, 30, 23, 34)],
  elephant: [round(15, 16, 12, 9), round(26, 13, 6.6), line(4.6, 8, 20, 8, 32), line(4.6, 14, 22, 14, 32), line(4.6, 21, 20, 21, 32), line(3.2, 31, 15, 33, 22, 33, 28, 36, 29), line(1, 24.6, 9, 23, 13, 24.4, 17.6), line(1.4, 4, 13, 1, 20), { ...line(1, 21, 8, 20, 14, 23, 19), cut: true }],
  throne: [{ p: [8, 20, 28, 20, 28, 27, 8, 27] }, { p: [10, 22, 8, 5, 13, 9, 18, 1, 23, 9, 28, 5, 26, 22] }, line(2.4, 6, 17, 6, 33), line(2.4, 30, 17, 30, 33), round(6, 15, 2.4), round(30, 15, 2.4), { p: [18, 9, 21, 13, 18, 17, 15, 13], cut: true }],
};

/** Lamplight with a figure in it that has nothing to do with the thing before it. */
const wallShadow = wall('wallShadow', 42, 42, (S, p) => {
  lit(S, 21, 21, 20);
  cast(S, FIGURES[String(p.figure)] ?? [], 5, 5, 36, 34, 1, SHADOW);
});

/** The wall of the shadow without an owner. `sharp`: the lamp has its cap; `shade`: the shadow that came home. */
const wantedShadow = wall('wantedShadow', 78, 54, (S, p) => {
  const home = String(p.shade ?? '');
  for (const [k, c] of LIGHT.entries()) for (let y = 0; y < 54; y++) {
    const w = Math.floor((39 - k * 2.5) * Math.sqrt(Math.max(0, 1 - Math.abs((y - 26.5) / (27 - k * 2)) ** 3.4)));
    if (w > 0) S(39 - w, y, w * 2, 1, c);
  }
  const shapes = shadowOf(home ? home.split(',') : ['long', 'beak', 'wings', 'two', 'curl']);
  if (home || p.sharp) {
    cast(S, shapes, 4, 3, 71, 50, 1.4, SHADOW);
    // the one that is home looks at its visitors
    if (home) { S(58, 18, 2, 2, LIGHT[2]); S(59, 18, 1, 1, SHADOW); }
    return;
  }
  // without the cap: a grey cloud, wherever the thing may stand
  const round9 = Array.from({ length: 16 }, (_, n) => [Math.cos(n * 2.4) * Math.sqrt(n) * 3.6, Math.sin(n * 2.4) * Math.sqrt(n) * 3.6]);
  for (let y = 0; y < 50; y++) for (let x = 0; x < 71; x++) {
    const n = round9.filter(([dx, dy]) => inShadow(shapes, x * 1.4 + dx, y * 1.4 + dy)).length + ((x + y) & 1);
    if (n > 3) S(x + 4, y + 3, 1, 1, n > 13 ? '#8f7d62' : n > 8 ? '#a8946e' : '#c8ae7c');
  }
});

/** Three witnesses, three frames, three animals: blue ink, crayons, a pencil. */
const witnessDrawings = wall('witnessDrawings', 140, 45, (S, p) => {
  const names = [tr('BİLETÇİ', 'TICKETS'), tr('ÇOCUK', 'CHILD'), tr('ZİYARETÇİ', 'VISITOR')];
  const CRAYON = ['#d8463c', '#e8923a', '#4a9a4a', '#3a7ac0', '#9a5ab8'];
  names.forEach((name, n) => {
    const x = n * 47;
    S(x, 0, 46, 36, n === 1 ? '#c9a14a' : OAK_DARK);
    S(x + 2, 2, 42, 32, PAPER);
    const paint = n === 1 ? (k: number, r: number) => ((k + r * 2) % 5 === 0 ? '#f0b8a0' : CRAYON[Math.min(4, Math.floor(k / 8.4))]) : n ? (k: number, r: number) => ((k + r) % 3 ? '#6a6a70' : '#9a9a9e') : (k: number, r: number) => ((k - r + 60) % 4 ? '#2f4f8f' : '#6f8fc8');
    cast(S, shadowOf(String(p[`w${n}`] ?? '').split(',')), x + 3, 4, 40, 28, 2.5, paint);
    if (n === 1) { disc(S, x + 5, 5, 2, '#ffd23c'); S(x + 9, 5, 2, 1, '#ffd23c'); S(x + 5, 9, 1, 2, '#ffd23c'); S(x + 8, 8, 1, 1, '#ffd23c'); }
    S(x + 3, 37, 40, 8, '#fff2cc');
    drawTextCentered(S, x + 3, 40, 39, name, INK);
  });
});

/** WANTED, and nobody knows what. `found`: it is home, and the wall has been paid. */
const wantedPoster = wall('wantedPoster', 46, 54, (S, p) => {
  S(0, 0, 46, 54, '#a8895a');
  S(1, 1, 44, 52, '#ecdcb4');
  for (let k = 0; k < 30; k++) S(1 + ((k * 13) % 43), 1 + ((k * 29) % 51), 1, 1, '#d8c494');
  drawTextCentered(S, 1, 44, 4, tr('ARANIYOR', 'WANTED'), RED);
  S(5, 11, 36, 1, INK);
  S(7, 14, 32, 27, '#d8c494');
  disc(S, 23, 28, 12, SOFT);
  const Q = ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..', '..##..'];
  Q.forEach((row, y) => [...row].forEach((c, x) => c === '#' && S(17 + x * 2, 19 + y * 2, 2, 2, '#ffe9a0')));
  drawTextCentered(S, 1, 44, 45, tr('ÖDÜL: DUVAR', 'PAY: A WALL'), INK);
  for (const [x, y] of [[2, 2], [43, 2], [2, 51], [43, 51]]) S(x, y, 1, 1, BRASS_DARK);
  if (!p.found) return;
  S(1, 23, 44, 11, RED);
  S(2, 24, 42, 9, '#fff2e8');
  drawTextCentered(S, 2, 42, 26, tr('EVE DÖNDÜ', 'BACK HOME'), RED);
});

/** Only the shadow of a door: panels, a frame, a handle, and nothing to take hold of. */
const doorShadow = wall('doorShadow', 60, 56, (S) => {
  const [DARK, MID] = ['rgba(42,36,54,0.62)', 'rgba(42,36,54,0.4)'];
  // it falls a little askew, as shadows do
  const row = (y: number, x0: number, x1: number, c: string) => S(x0 + Math.round((55 - y) * 0.1), y, x1 - x0, 1, c);
  for (let y = 5; y < 56; y++) {
    const frame = y < 9;
    if (frame) { row(y, 10, 46, DARK); continue; }
    row(y, 10, 13, DARK);
    row(y, 43, 46, DARK);
    const panel = (y > 13 && y < 30) || (y > 34 && y < 51);
    row(y, 14, 42, MID);
    if (panel) for (const [a, b] of [[17, 26], [30, 39]]) row(y, a, b, 'rgba(42,36,54,0.34)');
  }
  // the handle, with a finger's room behind it
  disc(S, 41, 33, 2, DARK);
  S(36, 32, 6, 2, DARK);
});

/** The same door, and it is real: the back of the wall behind it. */
const openShadowDoor = wall('openShadowDoor', 60, 56, (S) => {
  S(8, 2, 44, 54, SHADOW);
  S(11, 5, 38, 51, '#4a3a5e');
  // a lamp somewhere behind, puppets before it
  const glow = ['#6a4f6e', '#a8765e', '#e0a85c', '#ffd98a'];
  glow.forEach((c, k) => disc(S, 32, 27, 16 - k * 4, c));
  for (let y = 40; y < 56; y++) S(11, y, 38, 1, y % 4 ? '#7f5840' : '#5f4030');
  cast(S, FIGURES.bird, 23, 16, 18, 17, 2, SHADOW);
  S(32, 32, 1, 12, SHADOW);
  // the leaf, open to the left, in the colours of a shadow
  for (let k = 0; k < 11; k++) S(11 + k, 5 + Math.floor(k / 3), 1, 51 - Math.floor(k / 3), k > 2 && k < 8 ? '#5a4f6a' : SOFT);
  for (const y of [14, 34]) for (let k = 3; k < 8; k++) S(11 + k, y, 1, 14, '#6a5f7c');
  S(19, 31, 2, 3, BRASS);
});

/** The rules of the Shadow Hall. */
const shadowRules = wall('shadowRules', 60, 42, (S) => {
  S(0, 0, 60, 42, OAK_DARK);
  S(1, 1, 58, 40, '#3a3448');
  drawTextCentered(S, 1, 58, 4, tr('GÖLGELERE', 'PLEASE DO'), '#ffe9a0');
  drawTextCentered(S, 1, 58, 11, tr('BASMAYIN', 'NOT STEP ON'), '#ffe9a0');
  drawTextCentered(S, 1, 58, 18, tr('GIDIKLANIR', 'SHADOWS'), '#ffe9a0');
  // a foot over a shadow that laughs
  S(14, 26, 5, 6, OAK);
  S(14, 31, 10, 3, OAK);
  S(9, 36, 24, 3, '#14101e');
  S(33, 35, 5, 4, '#14101e');
  S(34, 36, 1, 1, '#ffe9a0');
  S(36, 36, 1, 1, '#ffe9a0');
  for (const [x, y] of [[41, 33], [44, 36], [47, 32]]) { S(x, y, 2, 1, '#cfc4e4'); S(x, y + 2, 2, 1, '#cfc4e4'); S(x, y, 1, 3, '#cfc4e4'); }
  S(8, 24, 30, 1, RED);
});

/** Seven nails, six keys, seven shadows. */
const keyShadows = wall('keyShadows', 64, 44, (S) => {
  S(0, 0, 64, 44, OAK_DARK);
  S(1, 1, 62, 42, '#d8c8a0');
  S(2, 2, 60, 8, '#4a4a38');
  drawTextCentered(S, 2, 60, 4, tr('ANAHTARLAR', 'KEYS'), '#ffe9a0');
  const key = (x: number, y: number, c: string, n: number) => {
    disc(S, x + 1, y + 2, 2, c);
    S(x + 1, y + 2, 1, 1, '#d8c8a0');
    S(x + 1, y + 5, 1, 10, c);
    S(x + 2, y + 12, 2, 1, c);
    S(x + 2, y + 14, n % 2 ? 2 : 1, 1, c);
  };
  for (let n = 0; n < 7; n++) {
    const x = 4 + n * 8.6;
    const px = Math.round(x);
    key(px + 2, 16, '#a8946e', n);
    if (n !== 4) key(px, 14, n % 3 === 1 ? '#8b949a' : BRASS_DARK, n);
    S(px + 1, 13, 1, 2, INK);
    S(px - 1, 33, 6, 4, PAPER);
    S(px, 34 + (n % 2), 4, 1, INK);
  }
  // the seventh nail has a name of its own
  S(36, 32, 10, 6, RED);
  S(37, 33, 8, 4, PAPER);
  S(38, 34, 6, 1, INK);
  S(38, 36, 4, 1, INK);
});

/** Two shadows at a wall: yours, and a small one with a lamp in its left hand and a duck under its arm. */
const twoAtTheWall = wall('twoAtTheWall', 84, 55, (S) => {
  for (const [k, c] of LIGHT.entries()) for (let y = 0; y < 55; y++) {
    const w = Math.floor((42 - k * 3) * Math.sqrt(Math.max(0, 1 - Math.abs((y - 27) / (27.5 - k * 2.4)) ** 3)));
    if (w > 0) S(42 - w, y, w * 2, 1, c);
  }
  const at = (dx: number, list: readonly Shape[]) => cast(S, list, dx, 0, 44, 54, 1, SHADOW);
  // the player: tall, with one hand up
  at(40, [round(20, 12, 5), line(3, 20, 16, 20, 20), { p: [13, 19, 27, 19, 28, 38, 12, 38] }, line(4, 16, 37, 16, 51), line(4, 24, 37, 24, 51), line(3.4, 13, 21, 7, 26, 5, 18), line(3.4, 27, 21, 31, 30, 30, 37)]);
  // the other one: a long coat, a long scarf, feet that stand on their toes
  at(6, [round(20, 23, 4.8), { p: [16, 27, 24, 27, 28, 46, 12, 46] }, line(3, 18, 45, 18, 51), line(3, 23, 45, 23, 51), line(2.6, 16, 28, 26, 29, 30, 34, 29, 40), line(3, 15, 30, 8, 32)]);
  // the lamp in the left hand still gives light, also as a shadow
  disc(S, 11, 33, 4, '#fff6d0');
  S(9, 29, 5, 1, SHADOW);
  S(11, 27, 1, 2, SHADOW);
  S(9, 36, 5, 2, SHADOW);
  for (const x of [8, 14]) S(x, 30, 1, 7, SHADOW);
  S(11, 32, 1, 3, '#e8923a');
  // the duck looks at the visitor
  cast(S, [round(8, 9, 6, 3.6), round(14.5, 4.6, 3), { p: [16, 3.6, 21, 5.4, 16, 6.6] }, { p: [4, 9, 0, 3, 7, 6] }], 32, 32, 22, 14, 1, SHADOW);
  S(47, 36, 1, 1, LIGHT[2]);
  for (let k = 0; k < 5; k++) S(8 + k * 16, 53, 6, 1, h2(k, 27) % 2 ? '#8f7d5e' : '#a8946a');
});

export const chapter027Assets: AssetDef[] = [wallShadow, wantedShadow, witnessDrawings, wantedPoster, doorShadow, openShadowDoor, shadowRules, keyShadows, twoAtTheWall];
