import type { AssetDef, Params } from '../types';
import { pen } from './pixel';

type DrawFn = (S: ReturnType<typeof pen>, p: Params, f: number) => void;

/** Floor object helper: anchor = feet line at left edge; S() uses ly < 0 upwards. */
export function floorAsset(
  id: string,
  dims: (p: Params) => { w: number; h: number; padL?: number },
  draw: DrawFn,
  extra: Partial<AssetDef> = {},
): AssetDef {
  return {
    id,
    origin: 'bottom',
    size: (p) => {
      const d = dims(p);
      return { w: d.w + (d.padL ?? 0) * 2, h: d.h, padL: d.padL ?? 0 };
    },
    frames: () => 1,
    draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f),
    ...extra,
  };
}





























;
