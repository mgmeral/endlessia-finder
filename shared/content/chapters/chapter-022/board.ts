/** The half-done carpet of Chapter 22 and the cards that weave its other half. The variants, the lock panel, the loom in the room and the tests share it. */

/** Knots in a row. */
export const WIDE = 8;
/** Rows below the band in the middle, and above it. */
export const HALF = 4;
const ALL = (1 << WIDE) - 1;

/** How the upper half follows from the lower one: as in water, as on a playing card, as at night. */
export const RULES = ['water', 'turn', 'night'] as const;
export type Rule = (typeof RULES)[number];

/** A punched card; bit k of `holes` is the hole over knot k, from the left. */
export interface Card {
  id: string;
  holes: number;
}
export interface Carpet {
  /** The dark knots of the rows that are there, from the bottom up. */
  rows: number[];
  cards: Card[];
}

export const hole = (row: number, k: number) => (row & (1 << k)) > 0;
/** The row read from right to left. */
export const flipped = (row: number) => Array.from({ length: WIDE }, (_, k) => (hole(row, WIDE - 1 - k) ? 1 << k : 0)).reduce((a, b) => a | b);
/** What two cards on top of each other weave: a dark knot where both have a hole. */
export const through = (a: number, b: number) => a & b;
/** The rows above the band, from the bottom up. */
export const missing = (rows: readonly number[], rule: Rule) => [...rows].reverse().map((r) => (rule === 'water' ? r : rule === 'turn' ? flipped(r) : ALL & ~r));

/** Every way to weave `rows` with two cards for each row and no card twice (at most `limit`). */
export function weaves(cards: readonly Card[], rows: readonly number[], limit = 50): [Card, Card][][] {
  const pairs = rows.map((row) => pairsFor(cards, row));
  const out: [Card, Card][][] = [];
  const go = (way: [Card, Card][]) => {
    if (out.length === limit) return;
    if (way.length === rows.length) return void out.push(way);
    for (const pair of pairs[way.length]) if (!way.flat().some((c) => pair.includes(c))) go([...way, pair]);
  };
  go([]);
  return out;
}
/** The pairs of cards that weave this row. */
export const pairsFor = (cards: readonly Card[], row: number) => cards.flatMap((a, k) => cards.slice(k + 1).flatMap((b): [Card, Card][] => (through(a.holes, b.holes) === row ? [[a, b]] : [])));
