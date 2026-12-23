export * from './constants';
export * from './types';
export * from './rng';
export * from './concepts';
export * from './iso/types';
export { generateIsoCell } from './iso/generate';
;

export const cellKey = (x: number, y: number) => `${x},${y}`;

/** 4-neighbour adjacency used by the exploration rule. */
export const neighbours = (x: number, y: number): [number, number][] => [
  [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1],
];
export * from './landmarks';
export * from './countries';
export * from './worldmap';
;
