/**
 * World geometry contract. Every cell obeys these numbers so neighbours always line up.
 * All values are in "logical pixels"; the renderer scales them (PIXEL device px per logical px at zoom 1).
 */
export const WORLD_SEED = 0x0e11d1a;
/** Bump when generation rules change: the server keeps one shared cache per world version. */
export const WORLD_VERSION = 25;

/** Initial hand-designed concept grid. */
export const GRID = 8;
export const START_CELL = { x: 0, y: 0 } as const;
/**
 * A fresh map (endless mode, or a game) starts in a random room at most this far from START_CELL,
 * so it does not always open in the same room. Maps started before this keep START_CELL.
 */
export const START_SPREAD = 5000;
/** A random start room; `rnd` gives two numbers in [0, 1). */
export const randomStart = (rnd: () => number = Math.random) => ({
  x: Math.floor(rnd() * (2 * START_SPREAD + 1)) - START_SPREAD,
  y: Math.floor(rnd() * (2 * START_SPREAD + 1)) - START_SPREAD,
});
/** Server stores / serves cells in aligned chunks of this size. */
export const CHUNK = 8;
