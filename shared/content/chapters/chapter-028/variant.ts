import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { MOST, SYRUPS, measures, written, type Pour, type Spoons, type Syrup } from './board';
import { CH028 } from './content';
import { CH028_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 28: the room the game starts in, the herbs in the chests
 * and which of them hides the glasses, the cough, the size of the three vessels and the dose. Variant
 * 0 is the chapter as designed.
 */

/** Where the herb chests stand in the store. */
export const CHESTS: readonly { i: number; j: number }[] = [
  { i: 34, j: 4 },
  { i: 84, j: 4 },
  { i: 4, j: 20 },
  { i: 4, j: 50 },
  { i: 4, j: 80 },
];
/** What is painted on them. */
export const HERBS = ['daisy', 'mint', 'pine', 'poppy', 'lavender'] as const;
export type Herb = (typeof HERBS)[number];

export interface Layout028 {
  start: { x: number; y: number };
  /** The herb of each of `CHESTS`, and the one with the glasses in it. */
  herbs: Herb[];
  glasses: number;
  /** The syrup for this cough. */
  syrup: Syrup;
  /** What goes into the three vessels. */
  caps: Spoons;
  /** Spoons in the morning and in the evening, and for how many days. */
  morning: number;
  evening: number;
  days: number;
  /** All of it, with the spoon for the carpet; and a shortest way to measure it. */
  dose: number;
  way: readonly Pour[];
}

/** Five to eight pours; and whoever forgets the last spoon can measure that too, and is wrong. */
export const fair = ({ caps, dose }: Pick<Layout028, 'caps' | 'dose'>) => {
  const found = measures(caps);
  const n = found.get(dose)?.length ?? 0;
  return n > 4 && n < 9 && found.has(dose - 1);
};

/** Spoons in the morning and in the evening, as the doctor writes them. */
const RATES = [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3]] as const;

function lay(variant: number): Layout028 {
  if (!variant) {
    const { caps } = CH028_SECRETS.reveals['rv-vessels'];
    return {
      start: { x: 1, y: 1 },
      herbs: ['mint', 'daisy', 'lavender', 'pine', 'poppy'],
      glasses: 3,
      syrup: 'owl',
      caps,
      morning: 1,
      evening: 2,
      days: 4,
      dose: 13,
      way: measures(caps).get(13)!,
    };
  }
  const rnd = variantRng(variant);
  const open = { start: startRoom(CH028, rnd), herbs: shuffled([...HERBS], rnd), glasses: Math.floor(rnd() * CHESTS.length), syrup: oneOf(SYRUPS, rnd) };
  const upTo = (from: number, to: number) => from + Math.floor(rnd() * (to - from + 1));
  for (;;) {
    const a = upTo(9, MOST);
    const b = upTo(5, a - 2);
    const caps: Spoons = [a, b, upTo(2, b - 2)];
    const [morning, evening] = oneOf(RATES, rnd);
    const days = upTo(3, 7);
    const dose = (morning + evening) * days + 1;
    if (fair({ caps, dose })) return { ...open, caps, morning, evening, days, dose, way: measures(caps).get(dose)! };
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout028 } | null = null;
export function layout028(variant: number): Layout028 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary028(variant: number): Variation {
  const { start, herbs, glasses, syrup, caps, morning, evening, days, dose, way } = layout028(variant);
  return {
    start,
    secrets: {
      ...CH028_SECRETS,
      puzzles: { ...CH028_SECRETS.puzzles, 'pz-syrup': { answer: `${syrup},${dose}` } },
      reveals: { 'rv-vessels': { caps } },
    },
    vars: {
      herb: `@ch028.herb.${herbs[glasses]}`,
      cough: `@ch028.cough.${syrup}`,
      syrup: `@ch028.syrup.${syrup}`,
      a: `${caps[0]}`,
      ab: `${caps[0] - caps[1]}`,
      bc: `${caps[1] - caps[2]}`,
      b: `${caps[1]}`,
      c: `${caps[2]}`,
      morning: `${morning}`,
      evening: `${evening}`,
      days: `${days}`,
      plain: `${dose - 1}`,
      dose: `${dose}`,
      way: written(way),
    },
  };
}
