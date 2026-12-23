import type { AssetDef, Params } from '../types';
import { h2, pen } from './pixel';
import { eachDot, SYMBOL_IDS, type SymbolId } from './symbols';

/** Wall art of the chapters (Chapter 1, the Silent Observatory, 05 §10; Chapter 2, the Archive Below). Same flat-asset contract as decor.ts. */

type Pen = ReturnType<typeof pen>;
type DrawFn = (S: Pen, p: Params, f: number) => void;

function wall(id: string, w: number, h: number, draw: DrawFn): AssetDef {
  return { id, origin: 'top', size: () => ({ w, h, padL: 0 }), frames: () => 1, draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f) };
}

const glyph = (S: Pen, id: SymbolId, x: number, y: number, c: string) => eachDot(id, (dx, dy) => S(x + dx, y + dy, 1, 1, c));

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

/** Pixels of a disc of radius r round (cx, cy). */
const disc = (S: Pen, cx: number, cy: number, r: number, c: string) => {
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y));
    S(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};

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

export const chapterAssets: AssetDef[] = [archiveDoor, keypad, meridianSeal, plaque, symbolChart, starChart, faintMarks, inscription, vaultDoor, vaultDial, archivePlan, rulesFrame];
