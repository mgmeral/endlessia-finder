import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { RUNS, STRETCHES, SWITCHES, type Run } from './board';
import { CH015 } from './content';
import { CH015_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 15: the room the game starts in, the bucket with the
 * handle, the directions of the two plans, the siding of the train, the closed tracks, and with them
 * the way through the switches. Variant 0 is the chapter as designed.
 */

/** The fire buckets of the siding tunnel, along both walls: [i, j]. */
export const BUCKETS: readonly (readonly [number, number])[] = [[36, 4], [47, 4], [78, 4], [92, 4], [4, 82], [4, 95]];

export const LINES = ['harbour', 'museum', 'tower', 'garden', 'market', 'hill', 'bridge', 'theatre', 'lighthouse'];

/** The ways from the same siding to the same platform that no closed track is on. */
export const waysOpen = (r: Run, closed: readonly string[]) => RUNS.filter((x) => x.siding === r.siding && x.platform === r.platform && !x.over.some((no) => closed.includes(no)));
/** The answer of the lock: how every switch has to stand. */
export const answerOf = (crossed: readonly string[]) => SWITCHES.map((s) => (crossed.includes(s.id) ? 'crossed' : 'straight')).join();

/** Ways worth looking for: at least three switches crossed. They are drawn by their switches, so that all come up equally often. */
const LONG = RUNS.filter((r) => r.crossed.length >= 3);
const SETS = [...new Set(LONG.map((r) => r.crossed.join()))];

export interface Layout015 {
  start: { x: number; y: number };
  /** Which of `BUCKETS` has the handle. */
  mine: number;
  /** The directions of the old plan by platform, and those the new one still has. */
  old: string[];
  left: string[];
  way: Run;
  /** Closed on the first day, by water; one of these dried and was opened again; closed on the last day, its rails gone. */
  flooded: string[];
  dry: string;
  torn: string;
}

export function layout015(variant: number): Layout015 {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      mine: 4,
      old: ['harbour', 'tower', 'museum', 'garden'],
      left: ['museum', 'garden', 'harbour'],
      way: RUNS.find((r) => r.siding === 3 && r.crossed.join() === 'C,D,G')!,
      flooded: ['22', '32', '41'],
      dry: '22',
      torn: '23',
    };
  const rnd = variantRng(variant);
  const start = startRoom(CH015, rnd);
  const mine = Math.floor(rnd() * BUCKETS.length);
  const old = shuffled(LINES, rnd).slice(0, 4);
  const set = oneOf(SETS, rnd);
  for (;;) {
    const way = oneOf(LONG.filter((r) => r.crossed.join() === set), rnd);
    const closed = shuffled(STRETCHES.filter((s) => !way.over.includes(s.no)).map((s) => s.no as string), rnd).slice(0, 3);
    // one way is left, and at least two of the closed tracks are needed to see that
    if (waysOpen(way, closed).length !== 1 || closed.filter((x) => waysOpen(way, closed.filter((y) => y !== x)).length > 1).length < 2) continue;
    const dry = oneOf(way.over, rnd);
    return { start, mine, old, left: shuffled(old.filter((_, k) => k + 1 !== way.platform), rnd), way, flooded: [closed[0], closed[1], dry].sort(), dry, torn: closed[2] };
  }
}

export function vary015(variant: number): Variation {
  const l = layout015(variant);
  const line = (id: string) => `@ch015.line.${id}`;
  const closed = [...l.flooded.filter((x) => x !== l.dry), l.torn].sort();
  const vars: Record<string, string> = { lost: line(l.old[l.way.platform - 1]), platform: String(l.way.platform), siding: String(l.way.siding), dry: l.dry, torn: l.torn, set: l.way.crossed.join(', ') };
  l.old.forEach((x, k) => (vars[`p${k + 1}`] = line(x)));
  l.left.forEach((x, k) => (vars[`n${k + 1}`] = line(x)));
  l.flooded.forEach((x, k) => (vars[`f${k + 1}`] = x));
  closed.forEach((x, k) => (vars[`c${k + 1}`] = x));
  return {
    start: l.start,
    secrets: { ...CH015_SECRETS, puzzles: { ...CH015_SECRETS.puzzles, 'pz-points': { answer: answerOf(l.way.crossed) } }, reveals: { 'rv-train': { siding: l.way.siding } } },
    vars,
  };
}
