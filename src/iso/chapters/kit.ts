/** What the chapters' props share (chapterProps.ts and one file per chapter from Chapter 4 on). */
import type { IsoItem } from '../../../shared/world/iso/types';
import { px } from '../raster';
import { propMaker, type Kit, type KitSprite } from '../scenery-kit';

export type PropSet = Record<string, (it: IsoItem) => KitSprite>;

export const prop = propMaker(96, 12);

export const NAVY = '#2e4a7d';
export const BRASS = '#c9a14a';
export const HOLE = '#0d0f14';
export const STEEL = '#8b949a';
export const lift = (it: IsoItem) => Number(it.p.lift ?? 0);
/** A glint in the frames that show it: a small cross of light at a 3D point. */
export const glint = (k: Kit, i: number, j: number, z: number) =>
  k.after((ctx) => {
    const q = k.at(i, j, z);
    px(ctx, q.x - 0.5, q.y - 3, 1, 5, '#fff8d6');
    px(ctx, q.x - 2.5, q.y - 1, 5, 1, '#fff8d6');
  });
