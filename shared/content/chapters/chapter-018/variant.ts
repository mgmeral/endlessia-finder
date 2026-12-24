import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { COLS, ROWS, SIGN, STONES, onlyWay, type Step, type Town } from './board';
import { CH018 } from './content';
import { CH018_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 18: the room the game starts in, the bear with the key, the
 * streets of the toy town and its stones, and with them the steps of the duck. Variant 0 is the chapter
 * as designed.
 */

/** The bears that sit on the shop floor: [i, j]. */
export const BEARS: readonly (readonly [number, number])[] = [[36, 40], [56, 38], [80, 46], [34, 74], [56, 78], [78, 76]];

export interface Layout018 {
  start: { x: number; y: number };
  /** Which of `BEARS` has the key. */
  mine: number;
  town: Town;
  /** The stones of the walk, in their order. */
  order: string[];
  /** Which of them is new on the board, and the broken one it stands for. */
  mended: number;
  old: string;
  steps: Step[];
}

function lay(variant: number): Layout018 {
  if (!variant) {
    const { holes: _, ...town } = CH018_SECRETS.reveals['rv-town'];
    return { start: { x: 1, y: 1 }, mine: 4, town, order: ['fish', 'star', 'bell'], mended: 1, old: 'moon', steps: CH018_SECRETS.puzzles['pz-duck'].answer.split(',') as Step[] };
  }
  const rnd = variantRng(variant);
  const some = (n: number) => Math.floor(rnd() * n);
  const start = startRoom(CH018, rnd);
  const mine = some(BEARS.length);
  const [old, ...ids] = shuffled(Object.keys(STONES), rnd);
  const order = ids.slice(0, 3);
  const mended = some(3);
  // streets are laid until there is one way only over the three stones, and it is long enough
  for (;;) {
    const cells = shuffled(Array.from({ length: COLS * ROWS }, (_, k) => k), rnd);
    const gate = 2 + some(2);
    const houses = cells.splice(0, 7 + some(3));
    if (houses.includes(gate)) continue;
    const [duck] = cells.splice(cells.findIndex((c) => c >= COLS * 2), 1);
    const plan = Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => (houses.includes(y * COLS + x) ? '#' : '.')).join(''));
    const town: Town = { plan, stones: Object.fromEntries(ids.slice(0, 5).map((id, k) => [id, cells[k]])), start: duck, face: some(4), gate };
    const steps = onlyWay(town, order);
    if (steps && steps.length > 9 && steps.filter((s) => s !== 'go').length > 3 && new Set(steps).size === 3) return { start, mine, town, order, mended, old, steps };
  }
}

/** Laying the streets takes a moment, and the map asks for them often. */
let last: { variant: number; layout: Layout018 } | null = null;
export function layout018(variant: number): Layout018 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary018(variant: number): Variation {
  const l = layout018(variant);
  const stone = (id: string) => `@ch018.stone.${id}`;
  const [a, b, c] = l.order.map((id, k) => stone(k === l.mended ? l.old : id));
  const [x, y, z] = l.order.map(stone);
  return {
    start: l.start,
    secrets: {
      ...CH018_SECRETS,
      puzzles: { ...CH018_SECRETS.puzzles, 'pz-duck': { answer: l.steps.join() } },
      reveals: { 'rv-town': { ...l.town, holes: l.steps.length } },
    },
    vars: { a, b, c, x, y, z, old: stone(l.old), new: stone(l.order[l.mended]), n: String(l.steps.length), answer: l.steps.map((s) => SIGN[s]).join(' ') },
  };
}
