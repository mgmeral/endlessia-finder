import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { CH013, CORNERS, PLATES } from './content';
import { CH013_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 13: the room the game starts in, the dust sheet that hides
 * the black cloth, how long every plate was open, which part of the picture is on which of them, and
 * how the cut corner went round. Variant 0 is the chapter as designed.
 */

/** The covered things of the studio: [i, j]. */
export const SHEETS: readonly (readonly [number, number])[] = [[94, 40], [85, 83], [94, 62], [72, 94], [50, 94], [28, 94]];

export interface Layout013 {
  start: { x: number; y: number };
  /** Which of `SHEETS` has the black cloth under it. */
  mine: number;
  /** Seconds per plate, 1 to 6: three by lamp light (10 to 30), the others in the sun, under clouds and by moonlight. */
  seconds: number[];
  /** The three evening plates (0 to 5) from the first evening to the last. */
  evenings: number[];
  /** Where the cut corner lay on the first evening, and whether it went round clockwise. */
  first: number;
  right: boolean;
  /** What is on each glass, and at which corner it stands upright. */
  plates: { part: string; turn: number }[];
}

export function layout013(variant: number): Layout013 {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      mine: 1,
      seconds: [5, 24, 2, 12, 50, 18],
      evenings: [3, 5, 1],
      first: 3,
      right: true,
      plates: CH013_SECRETS.reveals['rv-plates'].plates,
    };
  const rnd = variantRng(variant);
  const some = (n: number) => Math.floor(rnd() * n);
  const start = startRoom(CH013, rnd);
  const places = shuffled(PLATES.map((n) => n - 1), rnd);
  const evenings = places.slice(0, 3);
  const others = places.slice(3);
  const seconds = PLATES.map(() => 0);
  evenings.forEach((p, k) => (seconds[p] = 11 + k * 7 + some(5)));
  seconds[others[0]] = 1 + some(3);
  seconds[others[1]] = 4 + some(5);
  seconds[others[2]] = 45 + 5 * some(5);
  const first = some(4);
  const right = rnd() < 0.5;
  const parts = shuffled(['frame', 'leaf', 'light'], rnd);
  const odd = shuffled(['mast', 'sail', 'palm'], rnd);
  return {
    start,
    mine: some(SHEETS.length),
    seconds,
    evenings,
    first,
    right,
    plates: PLATES.map((_, p) => {
      const k = evenings.indexOf(p);
      return k < 0 ? { part: odd[others.indexOf(p)], turn: some(4) } : { part: parts[k], turn: (first + (right ? k : 4 - k)) % 4 };
    }),
  };
}

export function vary013(variant: number): Variation {
  const l = layout013(variant);
  const corner = (p: number) => CORNERS[l.plates[p].turn];
  const vars: Record<string, string> = {
    first: `@ch013.corner.${CORNERS[l.first]}`,
    way: l.right ? '@ch013.way.right' : '@ch013.way.left',
  };
  l.seconds.forEach((s, p) => (vars[`s${p + 1}`] = String(s)));
  l.evenings.forEach((p, k) => (vars[`e${k + 1}`] = String(p + 1)));
  [...l.evenings].sort().forEach((p, k) => {
    vars[`p${k + 1}`] = String(p + 1);
    vars[`c${k + 1}`] = `@ch013.corner.${corner(p)}`;
  });
  const answer = PLATES.map((_, p) => (l.evenings.includes(p) ? corner(p) : 'off')).join();
  return {
    start: l.start,
    secrets: { ...CH013_SECRETS, puzzles: { ...CH013_SECRETS.puzzles, 'pz-plates': { answer } }, reveals: { 'rv-plates': { plates: l.plates } } },
    vars,
  };
}
