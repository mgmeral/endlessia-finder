import type { AssetDef } from '../types';
import { chapter004Assets } from './chapters/chapter004';
import { chapter005Assets } from './chapters/chapter005';
import { chapter006Assets } from './chapters/chapter006';
import { chapter007Assets } from './chapters/chapter007';
import { chapter008Assets } from './chapters/chapter008';
import { chapter009Assets } from './chapters/chapter009';
import { chapter010Assets } from './chapters/chapter010';
import { chapter011Assets } from './chapters/chapter011';
import { chapter012Assets } from './chapters/chapter012';
import { chapter013Assets } from './chapters/chapter013';
import { chapter014Assets } from './chapters/chapter014';
import { chapter015Assets } from './chapters/chapter015';
import { chapter016Assets } from './chapters/chapter016';
import { chapter017Assets } from './chapters/chapter017';
import { chapter018Assets } from './chapters/chapter018';
import { chapter019Assets } from './chapters/chapter019';
import { chapter020Assets } from './chapters/chapter020';
import { chapter021Assets } from './chapters/chapter021';
import { chapter022Assets } from './chapters/chapter022';
import { chapter023Assets } from './chapters/chapter023';
import { chapter024Assets } from './chapters/chapter024';
import { chapter025Assets } from './chapters/chapter025';
import { chapter026Assets } from './chapters/chapter026';
import { chapter027Assets } from './chapters/chapter027';
import { chapter028Assets } from './chapters/chapter028';
import { chapter029Assets } from './chapters/chapter029';
import { chapter030Assets } from './chapters/chapter030';
import { disc, glyph, wall } from './chapters/kit';
import { PAINTS } from './paints';
import { h2 } from './pixel';
import { SYMBOL_IDS, type SymbolId } from './symbols';

/** Wall art of the chapters (Chapter 1, the Silent Observatory, 05 §10; Chapter 2, the Archive Below; Chapter 3, the Drowned Cistern; each chapter from 4 on has its own file). Same flat-asset contract as decor.ts. */

/** Iron-clad archive door, closed (once open the wall gets a real doorway instead). */
const archiveDoor = wall('archiveDoor', 32, 40, (S) => {
  S(0, 0, 32, 40, '#3b2f2a');
  S(2, 2, 28, 38, '#5d5048');
  for (let y = 4; y < 40; y += 9) S(2, y, 28, 2, '#6f6259');
  for (const x of [5, 26]) for (let y = 6; y < 40; y += 6) S(x, y, 1, 1, '#c9b79c');
  S(22, 20, 4, 3, '#b08d57');
  S(23, 21, 2, 1, '#2d241f');
});

const keypad = wall('keypad', 8, 12, (S) => {
  S(0, 0, 8, 12, '#2d3436');
  S(1, 1, 6, 2, '#55efc4');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) S(1 + c * 2, 4 + r * 2, 1, 1, '#dfe6e9');
  S(3, 10, 1, 1, '#dfe6e9');
});

/** The Meridian seal: an open eye inside a crescent. */
const meridianSeal = wall('meridianSeal', 13, 13, (S) => {
  S(0, 0, 13, 13, '#b08d57');
  S(1, 1, 11, 11, '#2c2a3a');
  glyph(S, 'crescent', 3, 3, '#f5d76e');
  glyph(S, 'eye', 4, 3, '#f5d76e');
});

const plaque = wall('plaque', 18, 8, (S) => {
  S(0, 0, 18, 8, '#8d6e3f');
  S(1, 1, 16, 6, '#c9a25b');
  for (let k = 0; k < 3; k++) S(3, 2 + k * 2, 8 + ((k * 5) % 5), 1, '#6b4f2a');
});

/** Library: the four symbols with their names (dots stand for the writing), no numbers (05 §3 C). */
const symbolChart = wall('symbolChart', 30, 24, (S) => {
  S(0, 0, 30, 24, '#7a5c3a');
  S(1, 1, 28, 22, '#efe3c6');
  SYMBOL_IDS.forEach((id, k) => {
    const x = 3 + (k % 2) * 14;
    const y = 2 + Math.floor(k / 2) * 11;
    glyph(S, id, x, y, '#3b2f2a');
    S(x - 1, y + 8, 9, 1, '#a08560');
  });
});

const starChart = wall('starChart', 22, 18, (S, p) => {
  const v = Number(p.v ?? 0);
  S(0, 0, 22, 18, '#2c3e50');
  S(1, 1, 20, 16, '#1b2838');
  const pts: [number, number][] = [];
  for (let k = 0; k < 6; k++) pts.push([2 + (h2(k, v) % 17), 2 + (h2(k, v, 3) % 13)]);
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1];
    const [x1, y1] = pts[k];
    for (let t = 0; t <= 8; t++) S(Math.round(x0 + ((x1 - x0) * t) / 8), Math.round(y0 + ((y1 - y0) * t) / 8), 1, 1, '#34495e');
  }
  for (const [x, y] of pts) S(x, y, 1, 1, '#f5f6fa');
});

/** Observation room: scratches you cannot read with the naked eye. */
const faintMarks = wall('faintMarks', 34, 14, (S) => {
  for (let k = 0; k < 26; k++) S(2 + (h2(k, 7) % 30), 2 + (h2(k, 9) % 10), 1 + (h2(k, 4) % 2), 1, k % 3 ? '#d8cfc2' : '#cfc5b6');
});

/** The same place after the lens: the symbols in the order the sky shows (`p.order`, from the reveal). */
const inscription = wall('inscription', 34, 14, (S, p) => {
  const order = String(p.order ?? '').split(',').filter((s): s is SymbolId => (SYMBOL_IDS as string[]).includes(s));
  S(0, 0, 34, 14, '#e9dfcf');
  order.forEach((id, k) => {
    const x = 1 + k * 8;
    glyph(S, id, x, 3, '#7a3e1d');
    if (k < order.length - 1) S(x + 7, 6, 1, 1, '#b07a4a');
  });
  S(0, 0, 34, 1, '#f6e7a8');
  S(0, 13, 34, 1, '#f6e7a8');
});

// ---------------------------------------------------------------- chapter 2

/** Round steel vault door in a square frame: bolts round the rim, a three-spoke wheel in the middle. */
const vaultDoor = wall('vaultDoor', 32, 40, (S) => {
  S(0, 0, 32, 40, '#3c4145');
  S(1, 1, 30, 39, '#4d5357');
  disc(S, 16, 21, 15, '#2c3033');
  disc(S, 16, 21, 14, '#7d868b');
  disc(S, 16, 21, 12, '#8d969b');
  // the locking bolts round the rim
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    S(Math.round(15.5 + Math.cos(a) * 13), Math.round(20.5 + Math.sin(a) * 13), 2, 2, '#4b5256');
  }
  // the handle: a three-spoke wheel with knobs
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 - Math.PI / 2;
    for (let t = 2; t <= 8; t++) S(Math.round(15.5 + Math.cos(a) * t), Math.round(20.5 + Math.sin(a) * t), 2, 2, '#b08d3a');
    disc(S, Math.round(16 + Math.cos(a) * 9), Math.round(21 + Math.sin(a) * 9), 1, '#d9b04f');
  }
  disc(S, 16, 21, 3, '#c9a14a');
  S(16, 21, 1, 1, '#6b5524');
  // the hinge on the left
  S(1, 13, 2, 4, '#2c3033');
  S(1, 25, 2, 4, '#2c3033');
});

/** Four-ring combination dial beside the vault door. */
const vaultDial = wall('vaultDial', 10, 14, (S) => {
  S(0, 0, 10, 14, '#2d3134');
  for (let r = 0; r < 4; r++) {
    S(1, 1 + r * 3, 8, 2, '#b7bfc4');
    for (let x = 2; x < 9; x += 2) S(x, 1 + r * 3, 1, 1, '#5d6468');
  }
  S(4, 13, 2, 1, '#c9a14a');
});

/** Plan of the archive: five rooms in blue lines, the vault marked in red. */
const archivePlan = wall('archivePlan', 30, 24, (S) => {
  S(0, 0, 30, 24, '#6d5a46');
  S(1, 1, 28, 22, '#efe7d2');
  const roomAt = (x: number, y: number, c: string) => {
    S(x, y, 8, 1, c);
    S(x, y + 6, 8, 1, c);
    S(x, y, 1, 7, c);
    S(x + 7, y, 1, 7, c);
  };
  roomAt(8, 2, '#b03a2e');
  roomAt(8, 9, '#3a5a8c');
  roomAt(16, 9, '#3a5a8c');
  roomAt(8, 16, '#3a5a8c');
  roomAt(16, 16, '#3a5a8c');
  S(11, 5, 2, 1, '#b03a2e');
  for (const [x, y] of [[15, 12], [11, 15], [19, 15], [15, 19]]) S(x, y, 2, 1, '#efe7d2');
  for (let k = 0; k < 3; k++) S(3, 4 + k * 3, 3, 1, '#a08a6a');
});

/** Framed list of the archive rules: three numbered lines of writing. */
const rulesFrame = wall('rulesFrame', 18, 24, (S) => {
  S(0, 0, 18, 24, '#4a3626');
  S(1, 1, 16, 22, '#c9a14a');
  S(2, 2, 14, 20, '#f1e9d4');
  S(5, 3, 8, 1, '#3b2f2a');
  for (let k = 0; k < 3; k++) {
    S(3, 7 + k * 5, 1, 2, '#3b2f2a');
    S(5, 7 + k * 5, 9 - ((k * 3) % 4), 1, '#8a7d6b');
    S(5, 9 + k * 5, 7 + (k % 2) * 2, 1, '#8a7d6b');
  }
});

// ---------------------------------------------------------------- chapter 3

/** Watertight iron door: dogs round the rim, a hand wheel, and the cistern's water behind the round window. */
const floodDoor = wall('floodDoor', 32, 40, (S) => {
  S(0, 0, 32, 40, '#2c3a3f');
  S(2, 2, 28, 38, '#4d646b');
  S(3, 3, 26, 36, '#5c767e');
  S(3, 3, 26, 1, '#7a959d');
  for (const x of [1, 29]) for (const y of [6, 18, 30]) {
    S(x, y, 2, 4, '#a9b4b8');
    S(x, y + 3, 2, 1, '#69767b');
  }
  for (let k = 0; k < 9; k++) S(5 + k * 2 + (k > 3 ? 4 : 0) - (k > 7 ? 2 : 0), 37, 1, 1, '#9db0b6');
  // the window: water up to the top of the glass, a few bubbles in it
  disc(S, 16, 13, 8, '#a38140');
  disc(S, 16, 13, 6, '#1f5a74');
  S(12, 9, 9, 1, '#3f8aa3');
  S(11, 11, 4, 1, '#3f8aa3');
  S(18, 14, 4, 1, '#2f7690');
  for (const [x, y] of [[14, 16], [18, 11], [16, 13], [13, 13]]) S(x, y, 1, 1, '#b9e3ec');
  S(12, 8, 2, 1, '#e4f6fa');
  // the wheel that locks it
  disc(S, 16, 29, 6, '#a8322a');
  disc(S, 16, 29, 4, '#5c767e');
  S(10, 29, 13, 1, '#a8322a');
  S(16, 23, 1, 13, '#a8322a');
  disc(S, 16, 29, 1, '#c9a14a');
  // it leaks a little
  S(8, 38, 16, 2, '#3f8aa3');
  S(24, 34, 1, 4, '#8fc3cf');
});

/** The water gauge: an enamel scale under a crust of limescale, or cleaned (`p.marks`: its painted lines from the top down, from the reveal). */
const waterGauge = wall('waterGauge', 16, 46, (S, p) => {
  const marks = String(p.marks ?? '').split(',').filter((c) => PAINTS[c]);
  S(0, 0, 16, 46, '#8a6d2f');
  S(1, 1, 14, 44, '#c9a14a');
  S(2, 2, 12, 42, '#f3f1e6');
  for (let y = 4; y < 43; y += 2) S(2, y, y % 4 ? 1 : 2, 1, '#4a5358');
  if (marks.length) {
    marks.forEach((c, k) => {
      S(4, 4 + k * 8, 10, 6, '#5f6a6e');
      S(5, 5 + k * 8, 8, 4, PAINTS[c]);
    });
    return;
  }
  // scale: chalky lumps over everything, dull stains where the paint is
  S(2, 2, 12, 42, '#cbc6b4');
  for (let k = 0; k < 90; k++) S(2 + (h2(k, 3) % 11), 2 + (h2(k, 5) % 41), 1 + (h2(k, 6) % 2), 1 + (h2(k, 8) % 2), ['#dedaca', '#b5af9b', '#e8e5d8', '#a9a38f'][h2(k, 9) % 4]);
  for (let k = 0; k < 5; k++) S(5 + (h2(k, 11) % 3), 6 + k * 8, 5, 1, '#8f8c80');
  for (const [x, y] of [[0, 9], [14, 20], [0, 31], [15, 38]]) S(x, y, 2, 4, '#dedaca');
});

/** What the water left on the cistern's walls: a ragged line, slime and drips below it. */
const tideMark = wall('tideMark', 64, 42, (S, p) => {
  const v = Number(p.v ?? 0);
  for (let x = 0; x < 64; x++) {
    const top = h2(x >> 2, v) % 3;
    S(x, top, 1, 1, '#c3c6b8');
    S(x, top + 1, 1, 41 - top, 'rgba(36,54,46,0.42)');
    if (h2(x, v, 2) % 5 === 0) S(x, top + 1, 1, 4 + (h2(x, v, 3) % 16), 'rgba(70,104,72,0.55)');
  }
});

export const chapterAssets: AssetDef[] = [archiveDoor, keypad, meridianSeal, plaque, symbolChart, starChart, faintMarks, inscription, vaultDoor, vaultDial, archivePlan, rulesFrame, floodDoor, waterGauge, tideMark, ...chapter004Assets, ...chapter005Assets, ...chapter006Assets, ...chapter007Assets, ...chapter008Assets, ...chapter009Assets, ...chapter010Assets, ...chapter011Assets, ...chapter012Assets, ...chapter013Assets, ...chapter014Assets, ...chapter015Assets, ...chapter016Assets, ...chapter017Assets, ...chapter018Assets, ...chapter019Assets, ...chapter020Assets, ...chapter021Assets, ...chapter022Assets, ...chapter023Assets, ...chapter024Assets, ...chapter025Assets, ...chapter026Assets, ...chapter027Assets, ...chapter028Assets, ...chapter029Assets, ...chapter030Assets];
