import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { HABITS, HOURS, PLANTS, RINGS, TREE, at, danced, meant, round, suns, visits, type Flower, type Habit, type Night } from './board';
import { CH024 } from './content';
import { CH024_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 24: the room the game starts in, the pot with the sun that
 * is no flower, where everything blooms, the habits of the four bees and their dances. Variant 0 is the
 * chapter as designed.
 */

/** The pots of the sunflowers: [i, j]. */
export const POTS: readonly (readonly [number, number])[] = [[14, 14], [80, 12], [32, 40], [62, 44], [14, 72], [46, 74]];

export interface Layout024 {
  start: { x: number; y: number };
  /** Which of `POTS` has the brass sun. */
  mine: number;
  night: Night;
  /** The habit of the bee with one dot, with two dots … */
  habits: readonly Habit[];
  /** Where the sun stands below the garden: an hour of the map. */
  sun: number;
  answer: string[];
}

const START_HABITS: readonly Habit[] = ['more', 'behind', 'plain', 'mirror'];

/** Flowers all over the map, never too near to each other for a finger; the first is the tree. Or null. */
function garden(rnd: () => number): Flower[] | null {
  const places = Array.from({ length: HOURS * RINGS }, (_, n) => ({ hour: n % HOURS, ring: 1 + Math.floor(n / HOURS) }));
  const out: Omit<Flower, 'id'>[] = [];
  for (const p of shuffled(places, rnd)) {
    const [x, y] = at(p);
    if (out.length < PLANTS.length && out.every((q) => Math.hypot(x - at(q)[0], y - at(q)[1]) > 1.2)) out.push(p);
  }
  const tree = out.findIndex((f) => f.ring === 2 || f.ring === 3);
  if (out.length < PLANTS.length || tree < 0) return null;
  return [out[tree], ...out.filter((_, k) => k !== tree)].map((f, k) => ({ id: PLANTS[k], ...f }));
}

/** By their distance two of the bees could come from the tree; only the other bees show which one does. */
export function fair(night: Night, habits: readonly Habit[], sun: number): boolean {
  const tree = night.flowers.find((f) => f.id === TREE)!;
  const maybe = night.dances.map((d, k) => meant(d, habits[k])).filter((m) => m.ring === tree.ring);
  if (maybe.length !== 2 || suns(night, habits).join() !== `${sun}`) return false;
  // the wrong one looks good for one more bee, so the first check is not enough
  const wrong = maybe.map((m) => round(tree.hour - m.turn)).find((s) => s !== sun);
  if (wrong === undefined || visits(night, habits, wrong).filter(Boolean).length < 2) return false;
  // and whoever takes the bees at their word finds nothing
  return !suns(night, habits.map(() => 'plain')).length;
}

function lay(variant: number): Layout024 {
  if (!variant) {
    const night = CH024_SECRETS.reveals['rv-dances'];
    return { start: { x: 1, y: 1 }, mine: 3, night, habits: START_HABITS, sun: suns(night, START_HABITS)[0], answer: CH024_SECRETS.puzzles['pz-dance'].answer.split(',') };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH024, rnd);
  const mine = Math.floor(rnd() * POTS.length);
  for (;;) {
    const flowers = garden(rnd);
    if (!flowers) continue;
    const habits = shuffled(HABITS, rnd).slice(0, 4);
    // the table starts with the sun at the top, so that is never its place
    const sun = 1 + Math.floor(rnd() * (HOURS - 1));
    const goes = shuffled([flowers[0], ...shuffled(flowers.slice(1), rnd).slice(0, 3)], rnd);
    const dances = goes.map((f, k) => danced(f.hour - sun, f.ring, habits[k]));
    // a bee that mixes up left and right does not run straight up or down
    if (dances.some((d, k) => d.wiggles < 1 || (habits[k] === 'mirror' && d.hour % 6 === 0))) continue;
    const night = { dances, flowers };
    if (fair(night, habits, sun)) return { start, mine, night, habits, sun, answer: goes.map((f) => f.id) };
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout024 } | null = null;
export function layout024(variant: number): Layout024 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary024(variant: number): Variation {
  const l = layout024(variant);
  return {
    start: l.start,
    secrets: {
      ...CH024_SECRETS,
      puzzles: { ...CH024_SECRETS.puzzles, 'pz-dance': { answer: l.answer.join() } },
      reveals: { 'rv-dances': l.night },
    },
    vars: {
      ...Object.fromEntries(l.habits.flatMap((h, k) => [[`bee${k + 1}`, `@ch024.habit.${h}`], [`way${k + 1}`, `@ch024.way.${h}`]])),
      tree: `${l.answer.indexOf(TREE) + 1}`,
      order: l.answer.map((id, k) => `${k + 1} → ${id.toUpperCase()}`).join(', '),
    },
  };
}
