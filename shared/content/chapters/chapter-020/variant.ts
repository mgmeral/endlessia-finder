import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { COLS, ROOMS, ROWS, arrows, beyond, joined, lit, turned, ways, type Front, type Model, type Pair } from './board';
import { CH020 } from './content';
import { PLANS } from './plans';
import { CH020_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 20: the room the game starts in, the pile of books with the
 * cardboard door, the plan of the model and its front door, which room stands where, how they are turned
 * at the start, and the two facts about neighbours. Variant 0 is the chapter as designed.
 */

/** The piles of books in the library: [i, j]. */
export const PILES: readonly (readonly [number, number])[] = [[36, 30], [60, 26], [86, 34], [38, 62], [62, 88], [20, 90]];

export interface Layout020 {
  start: { x: number; y: number };
  /** Which of `PILES` has the door in it. */
  mine: number;
  /** The model as it stands at the start, and the doors of its rooms when it is right. */
  model: Model;
  right: number[];
  /** Two neighbours who want a wall between them, and two who want a door. */
  apart: Pair;
  close: Pair;
}

/** Every wall between two rooms, once. */
const WALLS: readonly Pair[] = Array.from({ length: COLS * ROWS }, (_, at) => [1, 2].filter((side) => beyond(at, side) >= 0).map((side): Pair => [at, side])).flat();

/** A plan of the list, or the same one in a mirror. */
function planOf(text: string, mirrored: boolean): { front: Front; doors: number[] } {
  const [at, side, hex] = text.split(' ');
  const front = { at: Number(at), side: Number(side) };
  const doors = [...hex].map((c) => parseInt(c, 16));
  if (!mirrored) return { front, doors };
  const other = (k: number) => k + COLS - 1 - 2 * (k % COLS);
  return {
    front: { at: other(front.at), side: (4 - front.side) % 4 },
    doors: doors.map((_, k) => doors[other(k)]).map((d) => (d & 5) | ((d & 2) << 2) | ((d & 8) >> 2)),
  };
}

/** Pairs of facts that leave only `right` of all the ways to finish a house; neither does it alone. */
export function facts(all: readonly number[][], right: readonly number[]): [apart: Pair, close: Pair][] {
  const left = (w: Pair, want: boolean) => all.filter((d) => joined(d, w) === want);
  const useful = (want: boolean) => WALLS.filter((w) => joined(right, w) === want && left(w, want).length > 1 && left(w, want).length < all.length);
  const close = useful(true);
  return useful(false).flatMap((p) => close.filter((q) => left(p, false).filter((d) => joined(d, q)).length === 1).map((q): [Pair, Pair] => [p, q]));
}

function lay(variant: number): Layout020 {
  if (!variant) {
    const model = CH020_SECRETS.reveals['rv-model'];
    return { start: { x: 1, y: 1 }, mine: 2, model, right: CH020_SECRETS.puzzles['pz-house'].answer.split(',').map(Number), apart: [7, 1], close: [12, 1] };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH020, rnd);
  const mine = Math.floor(rnd() * PILES.length);
  const { front, doors } = planOf(oneOf(PLANS, rnd), rnd() < 0.5);
  const all = ways(doors, front, 9);
  const [right, pairs] = oneOf(all.map((d) => [d, facts(all, d)] as const).filter(([, f]) => f.length), rnd);
  const [apart, close] = oneOf(pairs, rnd);
  // the front door was cut into room number one
  const [first, ...others] = ROOMS;
  const rooms: string[] = shuffled(others, rnd);
  rooms.splice(front.at, 0, first);
  let turns: number[];
  do turns = right.map((d) => turned(d, Math.floor(rnd() * 4)));
  while (lit(turns, front).size > 2 || turns.filter((d, k) => d === right[k]).length > 7);
  return { start, mine, model: { rooms, doors: turns, front }, right, apart, close };
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout020 } | null = null;
export function layout020(variant: number): Layout020 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary020(variant: number): Variation {
  const l = layout020(variant);
  const room = (at: number) => `@ch020.room.${l.model.rooms[at]}`;
  const row = (y: number) => l.right.slice(y * COLS, (y + 1) * COLS).map(arrows).join(' · ');
  return {
    start: l.start,
    secrets: {
      ...CH020_SECRETS,
      puzzles: { ...CH020_SECRETS.puzzles, 'pz-house': { answer: l.right.join() } },
      reveals: { 'rv-model': l.model },
    },
    vars: { a: row(0), b: row(1), c: row(2), d: row(3), p: room(l.apart[0]), q: room(beyond(...l.apart)), r: room(l.close[0]), t: room(beyond(...l.close)) },
  };
}
