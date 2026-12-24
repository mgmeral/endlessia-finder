import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { HALF, RULES, WIDE, flipped, hole, missing, pairsFor, weaves, type Card, type Carpet, type Rule } from './board';
import { CH022 } from './content';
import { CH022_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 22: the room the game starts in, the vat with the shuttle,
 * the carpet, the cards and their letters, and the rule for the upper half. Variant 0 is the chapter
 * as designed.
 */

/** The dye vats: [i, j]. */
export const VATS: readonly (readonly [number, number])[] = [[26, 28], [52, 24], [78, 30], [30, 60], [56, 56], [80, 62]];

export interface Layout022 {
  start: { x: number; y: number };
  /** Which of `VATS` has the shuttle. */
  mine: number;
  carpet: Carpet;
  rule: Rule;
  /** The two cards of each row above the band, from the bottom up. */
  pairs: string[][];
  spare: string;
}

const KNOTS = Array.from({ length: WIDE }, (_, k) => k);
const ALL = (1 << WIDE) - 1;
const knots = (row: number) => KNOTS.filter((k) => hole(row, k));
const bits = (list: readonly number[]) => list.reduce((a, k) => a | (1 << k), 0);

/** The lower half of a carpet: slanting stripes with a knot or two out of line. */
function pattern(rnd: () => number): number[] | null {
  const [step, period, thick, from] = [oneOf([-1, 1, 2], rnd), oneOf([4, 5], rnd), oneOf([2, 3], rnd), Math.floor(rnd() * 5)];
  const rows = Array.from({ length: HALF }, (_, r) => {
    const row = bits(KNOTS.filter((k) => (k + step * r + from + 20) % period < thick));
    return rnd() < 0.5 ? row ^ (1 << Math.floor(rnd() * WIDE)) : row;
  });
  const alike = [...rows, ...rows.map(flipped), ...rows.map((r) => ALL - r)];
  return rows.every((r) => knots(r).length >= 3 && knots(r).length <= 5) && new Set(alike).size === alike.length ? rows : null;
}

/** Two cards for each row, one that is left over, and one way only to use them; or null. */
function punch(rows: readonly number[], rnd: () => number): { cards: Card[]; pairs: string[][]; spare: string } | null {
  /** The row with a few more holes, twice, and never the same ones. */
  const pair = (row: number) => {
    const free = shuffled(knots(ALL - row), rnd);
    const [a, b] = [1 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * 2)];
    return [row | bits(free.slice(0, a)), row | bits(free.slice(a, a + b))];
  };
  const holes = [...rows.flatMap(pair), pair(oneOf(rows, rnd))[0]];
  if (new Set(holes).size < holes.length) return null;
  const letters = shuffled([...'abcdefghi'], rnd);
  const cards = holes.map((h, k): Card => ({ id: letters[k], holes: h })).sort((p, q) => (p.id < q.id ? -1 : 1));
  // some rows can be woven in more than one way, so the first pair that fits is not always the right one
  if (weaves(cards, rows).length !== 1 || rows.filter((r) => pairsFor(cards, r).length > 1).length < 2) return null;
  return { cards, pairs: rows.map((_, r) => [letters[2 * r], letters[2 * r + 1]].sort()), spare: letters[8] };
}

function lay(variant: number): Layout022 {
  if (!variant) {
    const answer = CH022_SECRETS.puzzles['pz-carpet'].answer.split(',');
    return { start: { x: 1, y: 1 }, mine: 4, carpet: CH022_SECRETS.reveals['rv-cards'], rule: 'water', pairs: Array.from({ length: HALF }, (_, r) => answer.slice(2 * r, 2 * r + 2)), spare: 'b' };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH022, rnd);
  const mine = Math.floor(rnd() * VATS.length);
  const rule = oneOf(RULES, rnd);
  for (;;) {
    const rows = pattern(rnd);
    const set = rows && punch(missing(rows, rule), rnd);
    if (rows && set) return { start, mine, carpet: { rows, cards: set.cards }, rule, pairs: set.pairs, spare: set.spare };
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout022 } | null = null;
export function layout022(variant: number): Layout022 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

const names = (pair: readonly string[]) => pair.map((id) => id.toUpperCase()).join(' + ');

export function vary022(variant: number): Variation {
  const l = layout022(variant);
  const [first] = missing(l.carpet.rows, l.rule);
  return {
    start: l.start,
    secrets: {
      ...CH022_SECRETS,
      puzzles: { ...CH022_SECRETS.puzzles, 'pz-carpet': { answer: l.pairs.flat().join() } },
      reveals: { 'rv-cards': l.carpet },
    },
    vars: {
      rule: `@ch022.rule.${l.rule}`,
      short: `@ch022.short.${l.rule}`,
      spare: l.spare.toUpperCase(),
      row: KNOTS.map((k) => (hole(first, k) ? '■' : '□')).join(''),
      order: l.pairs.map(names).join(', '),
    },
  };
}
