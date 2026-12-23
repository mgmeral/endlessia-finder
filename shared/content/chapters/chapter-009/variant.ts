import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { CH009, COLS, GLOBES, PLACES, ROWS } from './content';
import { CH009_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 9: the room the game starts in, where the landmarks stand on
 * the map, which way is up on it, the scale, the way, the globes' places and the one with the knife.
 * Variant 0 is the chapter as designed.
 */

const DIRS = ['north', 'east', 'south', 'west'] as const;
type Dir = (typeof DIRS)[number];
type Leg = readonly [dir: Dir, squares: number];
/** A square of the map: column, row. */
type Square = readonly [number, number];

interface Layout {
  start: { x: number; y: number };
  /** The square of every landmark, as in PLACES. */
  marks: readonly Square[];
  /** The direction at the top of the sheet; never north. */
  top: Dir;
  /** How many steps one square is. */
  scale: number;
  /** The place the way starts from, and its two legs. */
  from: number;
  legs: readonly [Leg, Leg];
  /** The globes in the order they stand in the hall; the one with the knife. */
  globes: readonly string[];
  knife: string;
}

/** On a sheet with `top` at the top: one square further in direction `dir`, as [columns, rows]. */
const onSheet = (dir: Dir, top: Dir): Square => ([[0, -1], [1, 0], [0, 1], [-1, 0]] as const)[(DIRS.indexOf(dir) - DIRS.indexOf(top) + 4) % 4];

/** The squares of the way: where it starts, where it turns and where it ends. */
export function way({ marks, from, legs, top }: Pick<Layout, 'marks' | 'from' | 'legs' | 'top'>): Square[] {
  const out: Square[] = [marks[from]];
  for (const [dir, n] of legs) {
    const [x, y] = out[out.length - 1];
    const [dx, dy] = onSheet(dir, top);
    out.push([x + dx * n, y + dy * n]);
  }
  return out;
}

export const squareName = ([x, y]: Square) => COLS[x] + ROWS[y];
const inside = ([x, y]: Square) => x >= 0 && y >= 0 && x < COLS.length && y < ROWS.length;
const SQUARES = COLS.flatMap((_, x) => ROWS.map((_, y): Square => [x, y]));

const DESIGNED: Layout = {
  start: { x: 2, y: 2 },
  marks: [[4, 0], [1, 1], [6, 2], [3, 3], [0, 4], [7, 5], [2, 6], [5, 7]],
  top: 'east',
  scale: 100,
  from: 4,
  legs: [['east', 3], ['south', 4]],
  globes: GLOBES,
  knife: 'moon',
};

export function layout009(variant: number): Layout {
  if (!variant) return DESIGNED;
  const rnd = variantRng(variant);
  const start = startRoom(CH009, rnd);
  const top = oneOf(['east', 'south', 'west'] as const, rnd);
  const scale = oneOf([50, 100, 200, 250], rnd);
  const globes = shuffled(GLOBES, rnd);
  const knife = oneOf(GLOBES, rnd);
  for (;;) {
    // no two landmarks touch, so that every name has room
    const marks: Square[] = [];
    for (const [x, y] of shuffled(SQUARES, rnd)) if (marks.length < PLACES.length && marks.every(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) > 1)) marks.push([x, y]);
    if (marks.length < PLACES.length) continue;
    const from = Math.floor(rnd() * PLACES.length);
    const first = Math.floor(rnd() * 4);
    const second = (first + (rnd() < 0.5 ? 1 : 3)) % 4;
    const legs: [Leg, Leg] = [[DIRS[first], 2 + Math.floor(rnd() * 4)], [DIRS[second], 1 + Math.floor(rnd() * 4)]];
    // the way stays on the sheet, and neither its corner nor its end is a landmark
    const taken = marks.map(squareName);
    if (way({ marks, from, legs, top }).slice(1).some((q) => !inside(q) || taken.includes(squareName(q)))) continue;
    return { start, marks, top, scale, from, legs, globes, knife };
  }
}

export function vary009(variant: number): Variation {
  const l = layout009(variant);
  const [begin, turn, end] = way(l);
  const s = CH009_SECRETS;
  const vars: Record<string, string> = {
    globe: `@ch009.b-${l.knife}.title`,
    riddle: `@ch009.riddle.${l.knife}`,
    top: `@ch009.dir.${l.top}`,
    n: String(l.from + 1),
    place: `@ch009.mark.${PLACES[l.from]}`,
    scale: String(l.scale),
    begin: squareName(begin),
    turn: squareName(turn),
    answer: squareName(end),
  };
  l.legs.forEach(([dir, squares], k) => {
    vars[`to${k + 1}`] = `@ch009.to.${dir}`;
    vars[`steps${k + 1}`] = String(squares * l.scale);
    vars[`q${k + 1}`] = String(squares);
  });
  for (const id of GLOBES) vars[id] = `@ch009.equator.${id === l.knife ? 'open' : 'shut'}`;
  return {
    start: l.start,
    secrets: {
      ...s,
      puzzles: { ...s.puzzles, 'pz-find-knife': { target: `b-${l.knife}` }, 'pz-pin': { answer: [...squareName(end)].join(',') } },
      reveals: { 'rv-map': { marks: Object.fromEntries(PLACES.map((id, k) => [id, squareName(l.marks[k])])) }, 'rv-rose': { top: l.top } },
    },
    vars,
  };
}
