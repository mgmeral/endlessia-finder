import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { CH010, KEEPERS, SPOTS, TRACES, YEARS } from './content';
import { CH010_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 10: the room the game starts in, the order of the frames and
 * of the small clocks, the handover times, where the mirror lies, where the nine things stand and which
 * keeper left which word. Variant 0 is the chapter as designed.
 */

type Spot = keyof typeof SPOTS;

/** Keepers and things are numbers here: their places in KEEPERS and TRACES. */
interface Layout {
  start: { x: number; y: number };
  /** Whose frame hangs where, and whose small clock, from left to right. */
  frames: readonly number[];
  clocks: readonly number[];
  /** The first handover (minute of the half day), and the minutes from one to the next. */
  first: number;
  step: number;
  spot: Spot;
  /** The things as they stand in the ring. */
  ring: readonly number[];
  /** The thing each keeper's word speaks of, and whose word stands where on the page. */
  words: readonly number[];
  page: readonly number[];
}

const DESIGNED: Layout = {
  start: { x: 1, y: 1 },
  frames: [2, 0, 3, 1],
  clocks: [1, 3, 0, 2],
  first: 8 * 60 + 20,
  step: 50,
  spot: 'books',
  ring: [0, 4, 7, 2, 8, 5, 1, 6, 3],
  words: [5, 2, 7, 1],
  page: [3, 1, 0, 2],
};

const FOUR = KEEPERS.map((_, k) => k);

export function layout010(variant: number): Layout {
  if (!variant) return DESIGNED;
  const rnd = variantRng(variant);
  /** The four keepers in some order, but not in the one they came in. */
  const mixed = () => {
    let out = shuffled(FOUR, rnd);
    while (out.every((x, k) => x === k)) out = shuffled(FOUR, rnd);
    return out;
  };
  const things = () => shuffled(TRACES.map((_, k) => k), rnd);
  const start = startRoom(CH010, rnd);
  const [frames, clocks, page] = [mixed(), mixed(), mixed()];
  const step = oneOf([25, 35, 40, 50, 55, 65, 70, 80], rnd);
  let first = 0;
  // twelve o'clock on New Year's Eve would be the first guess
  do first = 60 + 5 * Math.floor(rnd() * 132);
  while ((first + 4 * step) % 720 === 0);
  return { start, frames, clocks, first, step, spot: oneOf(Object.keys(SPOTS) as Spot[], rnd), ring: things(), words: things().slice(0, 4), page };
}

/** The handover to keeper `k` (4: to the next one), as a clock face shows it. */
export function handover({ first, step }: Pick<Layout, 'first' | 'step'>, k: number): [hour: string, minute: string] {
  const at = first + k * step;
  return [String(((Math.floor(at / 60) + 11) % 12) + 1), String(at % 60).padStart(2, '0')];
}

export function vary010(variant: number): Variation {
  const l = layout010(variant);
  const s = CH010_SECRETS;
  const next = handover(l, 4);
  const code = l.words.map((x) => x + 1).join('');
  const vars: Record<string, string> = { step: String(l.step), hour: next[0], minute: next[1], spot: `@ch010.${SPOTS[l.spot]}.title`, riddle: `@ch010.riddle.${l.spot}`, code };
  for (const id of Object.keys(SPOTS)) vars[id] = `@ch010.mirror.${id === l.spot ? 'here' : 'none'}`;
  for (const k of FOUR) {
    const n = k + 1;
    vars[`year${n}`] = String(YEARS[l.frames[k]]);
    vars[`frame${n}`] = `@ch010.piece.${KEEPERS[l.frames[k]]}`;
    vars[`clock${n}`] = `@ch010.piece.${KEEPERS[l.clocks[k]]}`;
    [vars[`h${n}`], vars[`m${n}`]] = handover(l, l.clocks[k]);
    vars[`who${n}`] = `@ch010.piece.${KEEPERS[l.page[k]]}`;
    vars[`word${n}`] = `@ch010.word.${TRACES[l.words[l.page[k]]]}`;
    // for the hints: in the order the keepers came
    vars[`thing${n}`] = `@ch010.a-${TRACES[l.words[k]]}.title`;
    vars[`n${n}`] = String(l.words[k] + 1);
  }
  [vars.lastHour, vars.lastMinute] = handover(l, 3);
  return {
    start: l.start,
    secrets: {
      ...s,
      puzzles: {
        ...s.puzzles,
        'pz-frames': { answer: l.frames.map((k) => KEEPERS[k]).join(',') },
        'pz-clock': { answer: next.join(',') },
        'pz-find-mirror': { target: SPOTS[l.spot] },
        'pz-center-door': { answer: code },
      },
    },
    vars,
  };
}
