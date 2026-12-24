import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { PARTS, SHADES, WRONG, majority, slips, suspects, type Part, type Shade } from './board';
import { CH027 } from './content';
import { CH027_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 27: the room the game starts in, the shadows of the
 * covered things and which of them hides the lamp's cap, and the wanted shadow with its three
 * witnesses. Variant 0 is the chapter as designed.
 */

/** Where the covered things stand in the store room, and where their shadows fall: right above them for the viewer. */
export const LUMPS: readonly { i: number; j: number; wall: 'ne' | 'nw'; at: number }[] = [
  { i: 20, j: 2, wall: 'ne', at: 8 },
  { i: 90, j: 2, wall: 'ne', at: 78 },
  { i: 2, j: 26, wall: 'nw', at: 14 },
  { i: 2, j: 55, wall: 'nw', at: 43 },
  { i: 2, j: 84, wall: 'nw', at: 72 },
];
/** What their shadows look like. */
export const FIGURES = ['fish', 'ship', 'bird', 'tree', 'house'] as const;
export type Figure = (typeof FIGURES)[number];

export interface Layout027 {
  start: { x: number; y: number };
  /** The shadow of each of `LUMPS`, and the one with the cap under it. */
  figures: Figure[];
  cap: number;
  /** The wanted shadow, and what the three witnesses say. */
  real: Shade;
  said: Shade[];
  /** What the guard knows for sure that it did not have. */
  not: { part: Part; shade: string };
}

const without = (not: Layout027['not'], s: Shade) => s[PARTS.indexOf(not.part)] !== not.shade;

/** The witnesses alone leave two to four shadows, the guard's word leaves one; and to believe what most of them say is not enough. */
export function fair({ real, said, not }: Pick<Layout027, 'real' | 'said' | 'not'>): boolean {
  const all = suspects(said);
  const most = majority(said);
  const same = PARTS.filter((_p, k) => said.every((w) => w[k] === said[0][k])).length;
  const left = all.filter((s) => without(not, s));
  return all.length > 1 && all.length < 5 && same < 2 && most.some((x, k) => x && x !== real[k]) && left.length === 1 && left[0].join() === real.join();
}

function lay(variant: number): Layout027 {
  if (!variant) {
    return {
      start: { x: 1, y: 1 },
      figures: ['house', 'fish', 'tree', 'ship', 'bird'],
      cap: 3,
      real: CH027_SECRETS.puzzles['pz-shadow'].answer.split(','),
      said: [
        ['round', 'beak', 'wings', 'four', 'fish'],
        ['round', 'trunk', 'shell', 'four', 'fish'],
        ['crown', 'trunk', 'wings', 'two', 'curl'],
      ],
      not: { part: 'legs', shade: 'four' },
    };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH027, rnd);
  const figures = shuffled([...FIGURES], rnd);
  const cap = Math.floor(rnd() * LUMPS.length);
  for (;;) {
    const real: Shade = PARTS.map((p) => oneOf(SHADES[p], rnd));
    const said = [0, 1, 2].map(() => {
      const bad = shuffled([...PARTS.keys()], rnd).slice(0, WRONG);
      return PARTS.map((p, k) => (bad.includes(k) ? oneOf(SHADES[p].filter((x) => x !== real[k]), rnd) : real[k]));
    });
    if (!said.every((w) => slips(w, real) === WRONG)) continue;
    const wrong = suspects(said).flatMap((s) => PARTS.flatMap((part, k) => (s[k] !== real[k] ? [{ part, shade: s[k] }] : [])));
    const not = shuffled(wrong, rnd).find((n) => fair({ real, said, not: n }));
    if (not) return { start, figures, cap, real, said, not };
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout027 } | null = null;
export function layout027(variant: number): Layout027 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary027(variant: number): Variation {
  const { start, figures, cap, real, said, not } = layout027(variant);
  const shades = (pre: string, s: Shade) => PARTS.map((p, k) => [`${pre}${p}`, `@ch027.${p}.${s[k]}`] as const);
  return {
    start,
    secrets: { ...CH027_SECRETS, puzzles: { ...CH027_SECRETS.puzzles, 'pz-shadow': { answer: real.join() } } },
    vars: {
      figure: `@ch027.figure.${figures[cap]}`,
      ...Object.fromEntries([...said.flatMap((w, n) => shades(`w${n + 1}`, w)), ...shades('real', real)]),
      not: `@ch027.${not.part}.${not.shade}`,
    },
  };
}
