import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { CH008, CRATES, DISCS } from './content';
import { CH008_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 8: the room the game starts in, every weight, the crate
 * that stayed behind, the disc that is missing and the snow heap it lies in.
 * Variant 0 is the chapter as designed.
 */

/** The snow heaps on the terrace: [i, j]. */
export const HEAPS: readonly (readonly [number, number])[] = [[92, 18], [26, 40], [54, 54], [92, 58], [26, 76], [78, 92]];

/** The discs that make a weight: each weighs twice as much as the one before, so there is only one way. */
const discsFor = (total: number) => DISCS.filter((d) => (total / 5) & (d / 5));

export function layout008(variant: number) {
  // `loads`: the weight of every crate, as in CRATES; `left`: the crate that stayed; `missing`: the disc in the snow
  if (!variant) return { start: { x: 0, y: 1 }, cabin: 120, loads: [30, 50, 20, 40], left: 1, total: 210, missing: 40, mine: 3 };
  const rnd = variantRng(variant);
  const start = startRoom(CH008, rnd);
  for (;;) {
    const cabin = 80 + 5 * Math.floor(rnd() * 18);
    const loads = shuffled([10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60], rnd).slice(0, CRATES.length);
    const left = Math.floor(rnd() * CRATES.length);
    const total = cabin + loads.reduce((a, b) => a + b, 0) - loads[left];
    // the missing disc has to be one the counterweight needs
    const hung = discsFor(total);
    if (total > 315 || hung.length < 2) continue;
    return { start, cabin, loads, left, total, missing: oneOf(hung, rnd), mine: Math.floor(rnd() * HEAPS.length) };
  }
}

export function vary008(variant: number): Variation {
  const { start, cabin, loads, left, total, missing } = layout008(variant);
  const on = CRATES.map((_, k) => k).filter((k) => k !== left);
  const vars: Record<string, string> = { cabin: String(cabin), total: String(total), disc: String(missing), left: `@ch008.crate.${CRATES[left]}` };
  loads.forEach((w, k) => (vars[`w${k + 1}`] = String(w)));
  on.forEach((k, n) => {
    vars[`c${n + 1}`] = `@ch008.crate.${CRATES[k]}`;
    vars[`k${n + 1}`] = String(loads[k]);
  });
  vars.discs = discsFor(total).join(' + ');
  return { start, secrets: { ...CH008_SECRETS, puzzles: { ...CH008_SECRETS.puzzles, 'pz-lift': { answer: String(total) } } }, vars };
}
