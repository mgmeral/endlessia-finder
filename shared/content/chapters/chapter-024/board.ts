/**
 * The dance of the bees, without any drawing. A bee runs over the comb: up is the sun, and every wiggle
 * is one ring round the hive. Each bee has its own habit, so what it dances is not quite where it was.
 */

export const HOURS = 12;
export const RINGS = 4;
/** The tree one of the bees comes from every night. */
export const TREE = 'a';
/** Everything in bloom; each night its places are new. */
export const PLANTS: readonly string[] = [...'abcdefghijkl'];

export type Habit = 'plain' | 'more' | 'less' | 'behind' | 'mirror';
export const HABITS: readonly Habit[] = ['plain', 'more', 'less', 'behind', 'mirror'];

/** A run over the comb: the hour it runs to (0: up, 3: right) and how often the bee wiggles. */
export interface Dance {
  hour: number;
  wiggles: number;
}
/** Something in bloom: its hour on the map (0: the top) and its ring, from the hive outwards. */
export interface Flower {
  id: string;
  hour: number;
  ring: number;
}
/** What the table shows: the dances of the bees with 1, 2, 3 and 4 dots, and the flowers of the map. */
export interface Night {
  dances: Dance[];
  flowers: Flower[];
}

export const round = (hour: number) => ((hour % HOURS) + HOURS) % HOURS;

/** What a bee means: how far to turn from the sun, and the ring. */
export function meant({ hour, wiggles }: Dance, habit: Habit): { turn: number; ring: number } {
  const turn = habit === 'behind' ? round(hour + HOURS / 2) : habit === 'mirror' ? round(-hour) : hour;
  return { turn, ring: habit === 'more' ? wiggles - 1 : habit === 'less' ? wiggles + 1 : wiggles };
}
/** The dance a bee makes for a place; the other way round. */
export function danced(turn: number, ring: number, habit: Habit): Dance {
  const hour = habit === 'behind' ? round(turn + HOURS / 2) : habit === 'mirror' ? round(-turn) : round(turn);
  return { hour, wiggles: habit === 'more' ? ring + 1 : habit === 'less' ? ring - 1 : ring };
}

/** The flower each bee comes from when the sun stands at `sun`; null: nothing blooms there. */
export const visits = ({ dances, flowers }: Night, habits: readonly Habit[], sun: number) =>
  dances.map((d, k) => {
    const { turn, ring } = meant(d, habits[k]);
    return flowers.find((f) => f.hour === round(sun + turn) && f.ring === ring)?.id ?? null;
  });

/** Every place of the sun that makes sense: each bee has a flower of its own, and one of them is the tree. */
export const suns = (night: Night, habits: readonly Habit[]) =>
  Array.from({ length: HOURS }, (_, sun) => sun).filter((sun) => {
    const v = visits(night, habits, sun);
    return !v.includes(null) && new Set(v).size === v.length && v.includes(TREE);
  });

/** Where a place lies on the map, in steps of one ring, from the hive; y grows down. */
export const at = ({ hour, ring }: Pick<Flower, 'hour' | 'ring'>): [number, number] => [Math.sin((hour / HOURS) * Math.PI * 2) * ring, -Math.cos((hour / HOURS) * Math.PI * 2) * ring];
