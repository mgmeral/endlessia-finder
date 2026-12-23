import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { CAST, CH005 } from './content';
import { CH005_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 5: the room the game starts in, the order of the five
 * puppets on the stage, which of them is missing and the hat box it lies in. Variant 0 is the
 * chapter as designed.
 */

/** The places of the hat boxes in the costume room: [i, j]. */
export const HATBOXES: readonly (readonly [number, number])[] = [[10, 34], [36, 32], [90, 28], [36, 60], [66, 50], [92, 60]];

export function layout005(variant: number) {
  if (!variant) return { start: { x: 1, y: 1 }, order: ['fox', 'king', 'moon', 'fisher', 'bird'], lost: 'moon', mine: 3 };
  const rnd = variantRng(variant);
  return { start: startRoom(CH005, rnd), order: shuffled(CAST, rnd), lost: oneOf(CAST, rnd), mine: Math.floor(rnd() * HATBOXES.length) };
}

export function vary005(variant: number): Variation {
  const { start, order, lost } = layout005(variant);
  const name = (id: string) => `@ch005.piece.${id}`;
  return {
    start,
    secrets: { ...CH005_SECRETS, puzzles: { ...CH005_SECRETS.puzzles, 'pz-stage': { answer: order.join() } } },
    vars: { p1: name(order[0]), p2: name(order[1]), p3: name(order[2]), p4: name(order[3]), p5: name(order[4]), lost: name(lost) },
  };
}
