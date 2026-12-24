/** The shadow of Chapter 27: five ordinary things on a table, four ways to turn each, and what each of them casts. */

/** The parts of the shadow, in the order of the things that cast them: two spoons, a glove, an umbrella, a comb, a walking stick. */
export const PARTS = ['head', 'face', 'back', 'legs', 'tail'] as const;
export type Part = (typeof PARTS)[number];

export const SHADES = {
  head: ['long', 'round', 'horns', 'crown'],
  face: ['beak', 'trunk', 'snout', 'whiskers'],
  back: ['wings', 'shell', 'humps', 'spikes'],
  legs: ['two', 'four', 'many', 'wheels'],
  tail: ['curl', 'fish', 'bushy', 'fan'],
} as const satisfies Record<Part, readonly string[]>;

/** A whole shadow: one shade for every part, in the order of `PARTS`. */
export type Shade = readonly string[];

/** How many parts of a statement are wrong; every witness is wrong as often. */
export const WRONG = 2;

export const slips = (said: Shade, real: Shade) => said.filter((x, k) => x !== real[k]).length;

/** Every shadow that fits the rules of the night book: each witness is wrong exactly twice, and somebody saw every part as it is. */
export function suspects(said: readonly Shade[]): string[][] {
  let all: string[][] = [[]];
  PARTS.forEach((_p, k) => (all = all.flatMap((s) => [...new Set(said.map((w) => w[k]))].map((x) => [...s, x]))));
  return all.filter((s) => said.every((w) => slips(w, s) === WRONG));
}

/** What most of the witnesses say about each part; null: every one of them says something else. */
export const majority = (said: readonly Shade[]) => PARTS.map((_p, k) => said.map((w) => w[k]).find((x, n, all) => all.indexOf(x) !== n) ?? null);
