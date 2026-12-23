import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { CH007, PLANTS } from './content';
import { CH007_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 7: the room the game starts in, what light and water
 * each plant wants (and so where it belongs), the seed numbers and the pot the crank is buried in.
 * Variant 0 is the chapter as designed.
 */

/** The places of the pots in the potting room: [i, j]. */
export const POTS: readonly (readonly [number, number])[] = [[88, 28], [56, 46], [92, 56], [38, 74], [70, 78], [90, 90]];

export function layout007(variant: number) {
  // `order`: the plant of every stand; `seeds`: the number of every plant, as in PLANTS
  if (!variant) return { start: { x: 1, y: 0 }, order: ['blue-eye', 'glass-grass', 'star-vine', 'lantern', 'quiet-fern'], seeds: [14, 27, 33, 41, 58], mine: 1 };
  const rnd = variantRng(variant);
  const start = startRoom(CH007, rnd);
  const order = shuffled(PLANTS, rnd);
  const seeds = shuffled(Array.from({ length: 80 }, (_, k) => k + 11), rnd).slice(0, 5);
  return { start, order, seeds, mine: Math.floor(rnd() * POTS.length) };
}

export function vary007(variant: number): Variation {
  const { start, order, seeds } = layout007(variant);
  const name = (id: string) => `@ch007.piece.${id}`;
  const number = (id: string) => seeds[PLANTS.indexOf(id)];
  const sorted = (...ids: string[]) => ids.map(number).sort((a, b) => a - b).map(String);
  // the two sun plants in the order of the cart: their order must not say which stands where
  const [s1, s2] = PLANTS.filter((p) => p === order[0] || p === order[1]);
  const [w1, w2, w3] = sorted(order[1], order[2], order[4]);
  const [d1, d2] = sorted(order[0], order[3]);
  const vars: Record<string, string> = { s1: name(s1), s2: name(s2), shade: name(order[4]), w1, w2, w3, d1, d2 };
  order.forEach((id, k) => (vars[`p${k + 1}`] = name(id)));
  seeds.forEach((n, k) => (vars[`n${k + 1}`] = String(n)));
  return { start, secrets: { ...CH007_SECRETS, puzzles: { ...CH007_SECRETS.puzzles, 'pz-garden': { answer: order.join() } } }, vars };
}
