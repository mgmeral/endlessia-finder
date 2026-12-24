import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import type { Limits, Stairs } from './board';
import { CH023 } from './content';
import { NIGHTS } from './nights';
import { CH023_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 23: the room the game starts in, the boots with the frog,
 * the night (the water, the gates, the red line, where the boat and the heron are) and the letters of the
 * gates. Variant 0 is the chapter as designed.
 */

/** The pairs of boots in the boathouse: [i, j]. */
export const BOOTS: readonly (readonly [number, number])[] = [[6, 20], [6, 44], [34, 6], [58, 6], [84, 34], [84, 66]];

const LETTERS = [...'abcdef'];

export interface Layout023 {
  start: { x: number; y: number };
  /** Which of `BOOTS` has the frog. */
  mine: number;
  stairs: Stairs;
  limits: Limits;
  /** The gates in the one order that works. */
  order: string[];
}

/** One line of the table, with these letters for its gates. */
export function night(line: string, letters: readonly string[]): Pick<Layout023, 'stairs' | 'limits' | 'order'> {
  const [w1, w2, w3, w4, red, boat, needs, heron, knees] = [...line].map(Number);
  const gates = line.slice(10).match(/.../g)!.map((g, k) => ({ id: letters[k], from: +g[0], to: +g[1], n: +g[2] }));
  return {
    stairs: { levels: [w1, w2, w3, w4], gates: gates.sort((a, b) => (a.id < b.id ? -1 : 1)) },
    limits: { line: red, boat: { pool: boat, needs }, heron: { pool: heron, knees } },
    order: [...letters],
  };
}

function lay(variant: number): Layout023 {
  if (!variant) return { start: { x: 1, y: 1 }, mine: 3, ...night('322451223 321534312103211421', CH023_SECRETS.puzzles['pz-pools'].answer.split(',')) };
  const rnd = variantRng(variant);
  const start = startRoom(CH023, rnd);
  const mine = Math.floor(rnd() * BOOTS.length);
  return { start, mine, ...night(NIGHTS[Math.floor(rnd() * NIGHTS.length)], shuffled(LETTERS, rnd)) };
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout023 } | null = null;
export function layout023(variant: number): Layout023 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary023(variant: number): Variation {
  const { start, stairs, limits, order } = layout023(variant);
  const big = order.map((id) => id.toUpperCase());
  return {
    start,
    secrets: {
      ...CH023_SECRETS,
      puzzles: { ...CH023_SECRETS.puzzles, 'pz-pools': { answer: order.join() } },
      reveals: { 'rv-pools': stairs },
    },
    vars: {
      line: `${limits.line}`,
      boat: `${limits.boat.pool}`,
      needs: `${limits.boat.needs}`,
      heron: `${limits.heron.pool}`,
      knees: `${limits.heron.knees}`,
      first: big[0],
      second: big[1],
      order: big.join(', '),
    },
  };
}
