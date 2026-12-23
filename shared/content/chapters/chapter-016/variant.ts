import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { BESIDE, NARROW, WIDE, WIDE_AT, mirrored } from './board';
import { CH016 } from './content';
import { CH016_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 16: the room the game starts in, the crate with the missing
 * glass, the pictures of the window and their places, and the two that were exchanged in the second
 * window. Variant 0 is the chapter as designed.
 */

/** The crates of broken glass in the store: [i, j]. */
export const CRATES: readonly (readonly [number, number])[] = [[26, 50], [48, 50], [70, 50], [26, 74], [48, 74], [70, 74]];

export interface Layout016 {
  start: { x: number; y: number };
  /** Which of `CRATES` has the glass with the bird in it. */
  mine: number;
  /** The second window from inside: the wide glass from the upper left, the narrow from the top, both clockwise. */
  wide: string[];
  narrow: string[];
  /** The two neighbours that changed places (indices in `wide`), as the book names them. */
  swap: readonly [number, number];
  /** The narrow glass the note tells of (indices in `narrow`); the fourth it leaves out. */
  told: number[];
  /** What lies on the table, in which order. */
  table: { wide: string[]; narrow: string[] };
}

export function layout016(variant: number): Layout016 {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      mine: 1,
      wide: ['sun', 'tree', 'moon', 'ship'],
      narrow: ['bird', 'key', 'fish', 'leaf'],
      swap: [2, 1],
      told: [1, 0, 3],
      table: CH016_SECRETS.reveals['rv-panes'],
    };
  const rnd = variantRng(variant);
  const some = (n: number) => Math.floor(rnd() * n);
  const start = startRoom(CH016, rnd);
  const wide = shuffled(Object.keys(WIDE), rnd).slice(0, 4);
  const narrow = shuffled(['bird', ...shuffled(Object.keys(NARROW).slice(1), rnd).slice(0, 3)], rnd);
  const p = some(4);
  const swap = oneOf([[p, (p + 1) % 4], [(p + 1) % 4, p]] as const, rnd);
  const told = shuffled([0, 1, 2, 3], rnd).slice(1);
  return { start, mine: some(CRATES.length), wide, narrow, swap, told, table: { wide: shuffled(wide, rnd), narrow: shuffled(narrow, rnd) } };
}

export function vary016(variant: number): Variation {
  const l = layout016(variant);
  const pane = (id: string) => `@ch016.pane.${id}`;
  const [x, y] = l.swap;
  const vars: Record<string, string> = { x: pane(l.wide[x]), y: pane(l.wide[y]) };
  // the first window had the two the other way round, and the cartoon shows it from outside
  const first = l.wide.map((_, k) => l.wide[k === x ? y : k === y ? x : k]);
  first.forEach((id, k) => (vars[`o_${mirrored(WIDE_AT[k])}`] = pane(id)));
  l.wide.forEach((id, k) => (vars[`w${k + 1}`] = pane(id)));
  l.narrow.forEach((id, k) => (vars[`n${k + 1}`] = pane(id)));
  l.told.forEach((k, n) => {
    // the two beside it, named from the left and from the right by turns
    const [a, b] = n % 2 ? [BESIDE[k][1], BESIDE[k][0]] : BESIDE[k];
    vars[`p${n + 1}`] = pane(l.narrow[k]);
    vars[`a${n + 1}`] = pane(l.wide[a]);
    vars[`b${n + 1}`] = pane(l.wide[b]);
  });
  return {
    start: l.start,
    secrets: {
      ...CH016_SECRETS,
      puzzles: { ...CH016_SECRETS.puzzles, 'pz-window': { answer: [...l.wide, ...l.narrow].join() } },
      reveals: { 'rv-panes': l.table },
    },
    vars,
  };
}
