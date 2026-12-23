import type { Ctx2D } from './procedural/pixel';

export type Params = Record<string, unknown>;

/** A child sprite attached to an entity (e.g. an animated screen on a desk). dx/dy are relative to the entity anchor. */
export interface Part {
  asset: string;
  p: Params;
  dx: number;
  dy: number;
}

/**
 * One modular asset. The procedural `draw` is the bootstrap art; a PNG listed in
 * public/assets/manifest.json with the same id replaces it at runtime.
 *
 * Anchor: for origin 'bottom' the entity (x, y) is the feet line at the left edge of the object,
 * located at canvas pixel (padL, h). For origin 'top' it is the top-left corner at (padL, 0).
 */
export interface AssetDef {
  id: string;
  origin: 'bottom' | 'top';
  size(p: Params): { w: number; h: number; padL: number };
  frames(p: Params): number;
  /** Animation speed in frames per second (ignored for 1 frame). */
  fps?: number | ((p: Params) => number);
  /** Optional custom frame sequencer, e.g. occasional blink. Return frame index. */
  sequence?(t: number, phase: number, p: Params): number;
  draw(ctx: Ctx2D, p: Params, frame: number, ax: number, ay: number): void;
  parts?(p: Params): Part[];
  /** Which params change the pixels (texture cache key). Defaults to all params. */
  key?(p: Params): string;
}
