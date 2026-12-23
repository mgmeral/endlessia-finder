import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { CH011, JACKS, LINES, SUBS } from './content';
import { CH011_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 11: the room the game starts in, who calls whom, the
 * numbers of the directory and the two that changed places, the line under the stain, the missing
 * cord and the basket it lies in. Variant 0 is the chapter as designed.
 */

/** The places of the knitting baskets in the rest room: [i, j]. */
export const BASKETS: readonly (readonly [number, number])[] = [[8, 28], [34, 50], [92, 24], [92, 62], [36, 92], [64, 90]];

export interface Layout011 {
  start: { x: number; y: number };
  /** Whom the five lines call, line by line. */
  calls: string[];
  /** The two that are never called at night. */
  asleep: string[];
  /** The number the directory gives each subscriber. */
  book: Record<string, string>;
  /** The two subscribers that answer on each other's number. */
  swap: string[];
  /** The line whose entry in the log is stained, the line whose cord is missing, and its basket. */
  stain: number;
  lost: number;
  mine: number;
}

export function layout011(variant: number): Layout011 {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      calls: ['doctor', 'watchmaker', 'baker', 'harbour', 'pharmacy'],
      asleep: ['hotel', 'post'],
      book: { baker: '44', doctor: '27', pharmacy: '63', hotel: '12', post: '79', watchmaker: '58', harbour: '31' },
      swap: ['baker', 'watchmaker'],
      stain: 4,
      lost: 2,
      mine: 3,
    };
  const rnd = variantRng(variant);
  const start = startRoom(CH011, rnd);
  const order = shuffled(SUBS, rnd);
  const calls = order.slice(0, LINES.length);
  const jacks = shuffled(JACKS, rnd);
  const first = oneOf(calls, rnd);
  return {
    start,
    calls,
    asleep: order.slice(LINES.length),
    book: Object.fromEntries(SUBS.map((s, k) => [s, jacks[k]])),
    // at least one of the two is called at night, so the old directory alone never opens the line
    swap: [first, oneOf(SUBS.filter((s) => s !== first), rnd)],
    stain: Math.floor(rnd() * LINES.length),
    lost: Math.floor(rnd() * LINES.length),
    mine: Math.floor(rnd() * BASKETS.length),
  };
}

/** The number a subscriber really answers on. */
export const jackOf = ({ book, swap: [x, y] }: Pick<Layout011, 'book' | 'swap'>, sub: string) => book[sub === x ? y : sub === y ? x : sub];

export function vary011(variant: number): Variation {
  const l = layout011(variant);
  const name = (id: string) => `@ch011.sub.${id}`;
  const answer = l.calls.map((s) => jackOf(l, s));
  const vars: Record<string, string> = {
    a1: name(l.asleep[0]),
    a2: name(l.asleep[1]),
    x: name(l.swap[0]),
    y: name(l.swap[1]),
    lost: `@ch011.line.${LINES[l.lost]}`,
    stained: `@ch011.line.${LINES[l.stain]}`,
    hidden: name(l.calls[l.stain]),
  };
  l.calls.forEach((s, k) => {
    vars[`w${k + 1}`] = k === l.stain ? '@ch011.stain' : name(s);
    vars[`j${k + 1}`] = answer[k];
  });
  for (const s of SUBS) vars[s] = l.book[s];
  return { start: l.start, secrets: { ...CH011_SECRETS, puzzles: { ...CH011_SECRETS.puzzles, 'pz-cords': { answer: answer.join() } } }, vars };
}
