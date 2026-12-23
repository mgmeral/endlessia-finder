import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { BELLS, CH012 } from './content';
import { CH012_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 12: the room the game starts in, the weights of the bells
 * and the one that was cast again, how often each rings, the line the rust has eaten, which way the
 * farewell peal goes, the bell without a clapper and the box it lies in. Variant 0 is the chapter as designed.
 */

/** The places of the moulding boxes in the foundry: [i, j]. */
export const BOXES: readonly (readonly [number, number])[] = [[78, 30], [94, 52], [76, 72], [44, 92], [20, 88], [92, 92]];

/** Roughly what the four bells weigh, from the heaviest to the lightest. */
const WEIGHTS = [860, 660, 480, 310];

export interface Layout012 {
  start: { x: number; y: number };
  /** The bells from the heaviest to the lightest, as they hang today. */
  order: string[];
  /** The weights of the casting book, and how much lighter the bell that was cast again came out. */
  cast: Record<string, number>;
  again: string;
  less: number;
  /** The peal goes up from the lightest bell; otherwise down from the heaviest. */
  up: boolean;
  /** How often each bell rings; the number of `rust` cannot be read on the board. */
  count: Record<string, number>;
  rust: string;
  /** The bell without a clapper, and the box where the clapper lies. */
  mute: string;
  mine: number;
}

export function layout012(variant: number): Layout012 {
  if (!variant)
    return {
      start: { x: 1, y: 1 },
      order: ['storm', 'fire', 'wedding', 'bread'],
      cast: { storm: 860, wedding: 690, fire: 640, bread: 300 },
      again: 'wedding',
      less: 230,
      up: true,
      count: { storm: 2, wedding: 3, fire: 4, bread: 1 },
      rust: 'bread',
      mute: 'fire',
      mine: 2,
    };
  const rnd = variantRng(variant);
  const start = startRoom(CH012, rnd);
  const order = shuffled(BELLS, rnd);
  const now = WEIGHTS.map((w) => w + 10 * Math.floor(rnd() * 5) - 20);
  // the bell that was cast again used to be heavier than one that is above it now
  const k = 1 + Math.floor(rnd() * 3);
  const old = now[Math.floor(rnd() * k)] + 30 + 10 * Math.floor(rnd() * 3);
  const strokes = shuffled([1, 2, 3, 4], rnd);
  return {
    start,
    order,
    cast: Object.fromEntries(order.map((b, n) => [b, n === k ? old : now[n]])),
    again: order[k],
    less: old - now[k],
    up: rnd() < 0.5,
    count: Object.fromEntries(BELLS.map((b, n) => [b, strokes[n]])),
    rust: oneOf(BELLS, rnd),
    mute: oneOf(BELLS, rnd),
    mine: Math.floor(rnd() * BOXES.length),
  };
}

export function vary012(variant: number): Variation {
  const l = layout012(variant);
  const name = (id: string) => `@ch012.bell.${id}`;
  const peal = l.up ? [...l.order].reverse() : l.order;
  const vars: Record<string, string> = {
    way: l.up ? '@ch012.way.up' : '@ch012.way.down',
    again: name(l.again),
    less: String(l.less),
    now: String(l.cast[l.again] - l.less),
    rusty: name(l.rust),
    mute: name(l.mute),
  };
  for (const b of BELLS) {
    vars[`w_${b}`] = String(l.cast[b]);
    vars[`n_${b}`] = b === l.rust ? '@ch012.rust' : String(l.count[b]);
  }
  peal.forEach((b, k) => {
    vars[`b${k + 1}`] = name(b);
    vars[`c${k + 1}`] = String(l.count[b]);
  });
  const answer = peal.flatMap((b) => Array<string>(l.count[b]).fill(b)).join();
  return { start: l.start, secrets: { ...CH012_SECRETS, puzzles: { ...CH012_SECRETS.puzzles, 'pz-bells': { answer } } }, vars };
}
