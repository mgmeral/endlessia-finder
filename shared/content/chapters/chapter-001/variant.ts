import type { Variation } from '../index';
import { shuffled, variantRng } from '../kit';
import { CH001 } from './content';
import { CH001_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 1: the room the game starts in, the order of the
 * symbols on the observation room wall (so the code, read through the journal's table, changes),
 * and where the navy tube with the lens lies on the workbench among the pipes and the roll.
 * Variant 0 is the chapter as designed (05): the hall, 2714, the tube third on the bench.
 */

/** Where the four things on the workbench lie: [i, j] for the first pipe, the roll, the navy tube, the second pipe. */
const BENCH: readonly (readonly [number, number])[] = [[16, 7], [24, 11], [31, 6], [30, 12]];
const DESIGNED = { start: { x: 1, y: 1 }, order: ['crescent', 'eye', 'key', 'star'], bench: BENCH };

export function layout001(variant: number) {
  if (!variant) return DESIGNED;
  const rnd = variantRng(variant);
  const rooms = CH001.areas.filter((a) => CH001.startAreas.includes(a.id));
  const start = rooms[Math.floor(rnd() * rooms.length)].cell;
  return { start, order: shuffled(DESIGNED.order, rnd), bench: shuffled(BENCH, rnd) };
}

/** The journal's table: what each symbol counts for. */
const VALUE = Object.fromEntries(CH001.documents.find((d) => d.id === 'doc-astronomy-journal')!.table!.map((r) => [r.symbol, r.value]));

export function vary001(variant: number): Variation {
  const l = layout001(variant);
  const code = l.order.map((s) => VALUE[s]).join('');
  return {
    start: l.start,
    secrets: {
      ...CH001_SECRETS,
      puzzles: { ...CH001_SECRETS.puzzles, 'pz-archive-lock': { answer: code } },
      reveals: { 'rv-inscription': { symbols: l.order } },
    },
    vars: { code },
  };
}
