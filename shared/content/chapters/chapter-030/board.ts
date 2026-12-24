/** The nine lamps of Chapter 30: the master's first tries, one for each of the rooms 21 to 29. Whoever touches one of them switches others too. */

export const LAMPS = ['reel', 'carpet', 'boat', 'bee', 'snail', 'mirror', 'duck', 'bottle', 'balloon'] as const;
export type Lamp = (typeof LAMPS)[number];
/** So many hang in a row. */
export const COLS = 3;
/** The lamps take five touches; at the sixth they all sulk. */
export const TOUCHES = 5;

export interface Moods {
  /** The lamps that burn before anybody has touched one (indexes into `LAMPS`). */
  lit: readonly number[];
  /** With whom each lamp meddles when it is touched, besides switching itself. */
  pokes: readonly (readonly number[])[];
}

/** What a touch switches: the lamp itself and those it meddles with. */
export const switched = (pokes: Moods['pokes'], lamp: number): number[] => [lamp, ...pokes[lamp]];

/** The lamps that burn after these touches. The order does not matter, and two touches of one lamp are none. */
export function burning({ lit, pokes }: Moods, touched: readonly number[]): number[] {
  const on = LAMPS.map((_, n) => lit.includes(n));
  for (const t of touched) for (const n of switched(pokes, t)) on[n] = !on[n];
  return LAMPS.flatMap((_, n) => (on[n] ? [n] : []));
}

/** The answer of the lock: the lamps that were touched, as they hang. */
export const answerOf = (touched: readonly number[]) =>
  [...touched]
    .sort((a, b) => a - b)
    .map((n) => LAMPS[n])
    .join();

/** Who can switch each lamp: itself and whoever meddles with it. */
export const switchers = (pokes: Moods['pokes']): number[][] => LAMPS.map((_, n) => LAMPS.flatMap((_, by) => (switched(pokes, by).includes(n) ? [by] : [])));

/**
 * What follows once these lamps are decided: where all switchers of a lamp but one are decided, that one
 * is as well, for the lamp has to burn in the end. All nine: the rest is only counting.
 */
export function follows(pokes: Moods['pokes'], decided: readonly number[]): Set<number> {
  const known = new Set(decided);
  const by = switchers(pokes);
  for (let more = true; more; ) {
    more = false;
    for (const list of by) {
      const open = list.filter((n) => !known.has(n));
      if (open.length !== 1) continue;
      known.add(open[0]);
      more = true;
    }
  }
  return known;
}

/** Whether these lamps can be lit in one way only, however they burn at the start (the touches are independent, mod 2). */
export function oneWay(pokes: Moods['pokes']): boolean {
  const rows = LAMPS.map((_, n) => switched(pokes, n).reduce((m, x) => m | (1 << x), 0));
  for (let bit = 0; bit < rows.length; bit++) {
    const at = rows.findIndex((r, k) => k >= bit && (r >> bit) & 1);
    if (at < 0) return false;
    [rows[bit], rows[at]] = [rows[at], rows[bit]];
    for (let k = 0; k < rows.length; k++) if (k !== bit && (rows[k] >> bit) & 1) rows[k] ^= rows[bit];
  }
  return true;
}

/** The chance of somebody who reads nothing and touches any dark lamp, until all burn or the touches are used up. */
export function luck(moods: Moods, touched: readonly number[] = []): number {
  const on = burning(moods, touched);
  if (on.length === LAMPS.length) return 1;
  if (touched.length === TOUCHES) return 0;
  const out = LAMPS.flatMap((_, n) => (on.includes(n) ? [] : [n]));
  return out.reduce((sum, n) => sum + (touched.includes(n) ? 0 : luck(moods, [...touched, n])), 0) / out.length;
}
