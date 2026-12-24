import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { LAMPS, TOUCHES, answerOf, burning, follows, luck, oneWay, switchers, type Moods } from './board';
import { CH030 } from './content';
import { CH030_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 30: the room the game starts in, the lamp in the yard with
 * the wing nut on it, who meddles with whom, which lamps burn at the start and who wrote about which
 * lamp. Variant 0 is the chapter as designed.
 */

/** Where the lamps on trial stand in the yard. */
export const POSTS: readonly { i: number; j: number }[] = [
  { i: 12, j: 12 },
  { i: 38, j: 8 },
  { i: 88, j: 10 },
  { i: 10, j: 44 },
  { i: 10, j: 84 },
];

/** So many lamps the master wrote about; the apprentice wrote about the others. */
export const MASTER = 5;

export interface Layout030 {
  start: { x: number; y: number };
  /** The lamp with the wing nut: which of `POSTS`. */
  nut: number;
  moods: Moods;
  /** The five lamps to touch, as they hang. */
  touch: number[];
  /** The lamp from which all others follow. */
  first: number;
  /** The lamps in the order in which they are written about. */
  pages: number[];
}

const ALL = LAMPS.map((_, n) => n);

/** Lamps from which all the others follow. */
export const keys = (pokes: Moods['pokes']) => ALL.filter((n) => follows(pokes, [n]).size === LAMPS.length);

/** Whether these moods can be worked out: no lamp with more than three switchers, one way to do it, one decision from which the rest follows. */
export const clear = (pokes: Moods['pokes']) => switchers(pokes).every((by) => by.length < 4) && oneWay(pokes) && !follows(pokes, []).size && keys(pokes).length > 0;

/** Whether nobody stumbles upon it, and it is neither too bright nor too dark at the start. */
export const fair = (moods: Moods) => moods.lit.length > 2 && moods.lit.length < 7 && luck(moods) < 0.02;

function lay(variant: number): Layout030 {
  if (!variant) {
    const { moods } = CH030_SECRETS.reveals['rv-moods'];
    return { start: { x: 1, y: 1 }, nut: 3, moods, touch: [0, 1, 4, 6, 8], first: keys(moods.pokes)[0], pages: [...ALL] };
  }
  const rnd = variantRng(variant);
  const open = { start: startRoom(CH030, rnd), nut: Math.floor(rnd() * POSTS.length) };
  for (;;) {
    const pokes = ALL.map((n) => shuffled(ALL.filter((x) => x !== n), rnd).slice(0, 1 + Math.floor(rnd() * 2)));
    if (!clear(pokes)) continue;
    for (let tries = 0; tries < 8; tries++) {
      const touch = shuffled(ALL, rnd)
        .slice(0, TOUCHES)
        .sort((a, b) => a - b);
      // from the end back to the start: what these touches light was dark
      const moods: Moods = { pokes, lit: burning({ lit: ALL, pokes }, touch) };
      if (fair(moods)) return { ...open, moods, touch, first: oneOf(keys(pokes), rnd), pages: shuffled(ALL, rnd) };
    }
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout030 } | null = null;
export function layout030(variant: number): Layout030 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary030(variant: number): Variation {
  const { start, moods, touch, first, pages } = layout030(variant);
  return {
    start,
    secrets: {
      ...CH030_SECRETS,
      puzzles: { ...CH030_SECRETS.puzzles, 'pz-lamps': { answer: answerOf(touch) } },
      reveals: { 'rv-moods': { moods } },
    },
    vars: {
      ...Object.fromEntries(
        pages.flatMap((n, k) => {
          const [one, two] = moods.pokes[n];
          return [
            [`lamp${k + 1}`, `@ch030.lamp.${LAMPS[n]}`],
            [`mood${k + 1}`, `@ch030.${k < MASTER ? 'mood' : 'says'}.${LAMPS[n]}`],
            [`one${k + 1}`, `@ch030.lamp.${LAMPS[one]}`],
            [`and${k + 1}`, two === undefined ? '' : ', '],
            [`two${k + 1}`, two === undefined ? '' : `@ch030.lamp.${LAMPS[two]}`],
          ];
        }),
      ),
      ...Object.fromEntries(touch.map((n, k) => [`touch${k + 1}`, `@ch030.lamp.${LAMPS[n]}`])),
      first: `@ch030.lamp.${LAMPS[first]}`,
      must: `@ch030.must.${touch.includes(first) ? 'yes' : 'no'}`,
      lit: `${moods.lit.length}`,
    },
  };
}
