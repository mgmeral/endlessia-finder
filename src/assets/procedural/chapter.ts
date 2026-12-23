import type { AssetDef, Params } from '../types';
import { h2, pen } from './pixel';
import { eachDot, SYMBOL_IDS, type SymbolId } from './symbols';

/** Wall art of Chapter 1, the Silent Observatory (05 §10). Same flat-asset contract as decor.ts. */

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

export const chapterAssets: AssetDef[] = [archiveDoor, keypad, meridianSeal, plaque, symbolChart, starChart, faintMarks, inscription];
