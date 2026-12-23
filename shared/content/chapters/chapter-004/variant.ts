import type { Variation } from '../index';
import { oneOf, startRoom, variantRng } from '../kit';
import { CH004 } from './content';
import { CH004_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 4: the room the game starts in, the train E.V. missed and
 * how late it left (so the time on the clock), and which suitcase holds the winding key. Variant 0 is
 * the chapter as designed.
 */

/** The morning trains as the board lists them: destination (`ch004.dest.*`) and the minute of the day. */
export const TRAINS: readonly (readonly [string, number])[] = [
  ['cape', 6 * 60 + 40],
  ['bridge', 7 * 60 + 15],
  ['figs', 8 * 60 + 5],
  ['cistern', 9 * 60 + 30],
  ['north', 10 * 60 + 50],
];
const DELAYS = [10, 15, 20, 25, 40];
/** The places of the suitcases on the platform: [i, j]. */
export const SUITCASES: readonly (readonly [number, number])[] = [[34, 10], [86, 40], [20, 44], [58, 46], [36, 62], [88, 62]];

export function layout004(variant: number) {
  if (!variant) return { start: { x: 1, y: 1 }, train: TRAINS[3], late: 25, mine: 2 };
  const rnd = variantRng(variant);
  return { start: startRoom(CH004, rnd), train: oneOf(TRAINS, rnd), late: oneOf(DELAYS, rnd), mine: Math.floor(rnd() * SUITCASES.length) };
}

export function vary004(variant: number): Variation {
  const { start, train, late } = layout004(variant);
  const at = train[1] + late;
  const hour = String(Math.floor(at / 60));
  const minute = String(at % 60).padStart(2, '0');
  return {
    start,
    secrets: { ...CH004_SECRETS, puzzles: { ...CH004_SECRETS.puzzles, 'pz-clock': { answer: `${hour},${minute}` } } },
    vars: { dest: `@ch004.dest.${train[0]}`, late: String(late), hour, minute },
  };
}
