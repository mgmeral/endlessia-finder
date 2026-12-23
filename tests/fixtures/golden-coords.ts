import type { WorldMode } from '../../shared/world';

/**
 * Representative rooms for the golden world fixtures: the seed grid (one per row of concepts),
 * both sides of every chunk edge around the origin, negative and far-away rooms, and world-map
 * rooms. Keep this list small; it is a regression net, not a full snapshot.
 */
export const GOLDEN_COORDS: { x: number; y: number; mode: WorldMode; why: string }[] = [
  { x: 0, y: 0, mode: 'endless', why: 'start cell, seed grid row 0' },
  { x: 7, y: 1, mode: 'endless', why: 'seed grid row 1, last column' },
  { x: 2, y: 4, mode: 'endless', why: 'seed grid row 4 (travel)' },
  { x: 5, y: 7, mode: 'endless', why: 'seed grid row 7' },
  { x: 7, y: 7, mode: 'endless', why: 'last seed grid cell' },
  { x: 8, y: 0, mode: 'endless', why: 'first cell outside the seed grid' },
  { x: -1, y: 0, mode: 'endless', why: 'chunk edge, negative x' },
  { x: -1, y: -1, mode: 'endless', why: 'negative quadrant' },
  { x: -8, y: -9, mode: 'endless', why: 'chunk boundary at -8' },
  { x: 15, y: 16, mode: 'endless', why: 'chunk boundary at 15/16' },
  { x: 123, y: -456, mode: 'endless', why: 'mixed signs' },
  { x: -4871, y: -1300, mode: 'endless', why: 'random-start territory' },
  { x: 5000, y: -5000, mode: 'endless', why: 'edge of START_SPREAD' },
  { x: 1_000_000, y: 7, mode: 'endless', why: 'far away' },
  { x: 0, y: 0, mode: 'map', why: 'world map origin' },
  { x: -61, y: 8, mode: 'map', why: 'world map, west of origin' },
  { x: 250, y: -300, mode: 'map', why: 'world map, far east' },
];
