/** What the chapters' wall art shares (chapter.ts and one file per chapter from Chapter 4 on). */
import type { AssetDef, Params } from '../../types';
import { pen } from '../pixel';
import { eachDot, type SymbolId } from '../symbols';

export type Pen = ReturnType<typeof pen>;
type DrawFn = (S: Pen, p: Params, f: number) => void;

export function wall(id: string, w: number, h: number, draw: DrawFn): AssetDef {
  return { id, origin: 'top', size: () => ({ w, h, padL: 0 }), frames: () => 1, draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f) };
}

export const glyph = (S: Pen, id: SymbolId, x: number, y: number, c: string) => eachDot(id, (dx, dy) => S(x + dx, y + dy, 1, 1, c));

/** Pixels of a disc of radius r round (cx, cy). */
export const disc = (S: Pen, cx: number, cy: number, r: number, c: string) => {
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y));
    S(cx - w, cy + y, 2 * w + 1, 1, c);
  }
};
