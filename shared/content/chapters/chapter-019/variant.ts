import type { Variation } from '../index';
import { shuffled, startRoom, variantRng } from '../kit';
import { CITIES, H, R, ROUTE, STAMP, W, type Mark } from './board';
import { CH019 } from './content';
import { CH019_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 19: the room the game starts in, the post box with the ink
 * pad, the cities the letter went to, its dates, and where the marks lie on the envelope. Variant 0 is
 * the chapter as designed.
 */

/** The old post boxes: [i, j]. */
export const BOXES: readonly (readonly [number, number])[] = [[26, 34], [50, 34], [74, 34], [26, 66], [50, 66], [74, 66]];

export interface Layout019 {
  start: { x: number; y: number };
  /** Which of `BOXES` has the ink pad. */
  mine: number;
  /** The cities in the order the letter went, and the one on the rack it never saw. */
  order: string[];
  lost: string;
  /** The city whose stamp is a month behind, and the two whose date can't be read. */
  slow: string;
  blurred: string[];
  marks: Mark[];
  rack: string[];
}

type Spot = Pick<Mark, 'city' | 'face' | 'x' | 'y'>;
/** A quiet edge round the marks, how far two marks that touch are apart, and the address they leave free. */
const EDGE = R + 5;
const STEP = 40;
const ADDRESS = { x0: 84, y0: 102, x1: 200, y1: 134 };

/** Lays the runs of marks on the two faces, or gives up: marks of one run lie one on the other, others keep apart. */
function place(runs: readonly (readonly string[])[], rnd: () => number): Spot[] | null {
  const out: Spot[] = [];
  for (const [n, run] of runs.entries()) {
    const face = n ? Math.floor(rnd() * 2) : 0;
    let [x, y] = n ? [EDGE + rnd() * (W - 2 * EDGE), EDGE + rnd() * (H - 2 * EDGE)] : [STAMP.x, STAMP.y];
    let turn = rnd() * Math.PI * 2;
    const mine: Spot[] = [];
    for (const city of run) {
      if (mine.length) {
        turn += rnd() - 0.5;
        x += Math.cos(turn) * STEP;
        y += Math.sin(turn) * STEP;
      }
      if (x < EDGE || y < EDGE || x > W - EDGE || y > H - EDGE) return null;
      if (!face && Math.hypot(x - Math.max(ADDRESS.x0, Math.min(ADDRESS.x1, x)), y - Math.max(ADDRESS.y0, Math.min(ADDRESS.y1, y))) < R) return null;
      if ([...out, ...mine.slice(0, -1)].some((o) => o.face === face && Math.hypot(o.x - x, o.y - y) < 2 * R + 5)) return null;
      mine.push({ city, face, x: Math.round(x), y: Math.round(y) });
    }
    out.push(...mine);
  }
  return [0, 1].every((f) => out.filter((m) => m.face === f).length > 1) ? out : null;
}

function lay(variant: number): Layout019 {
  if (!variant) {
    const { marks, rack } = CH019_SECRETS.reveals['rv-envelope'];
    const order = CH019_SECRETS.puzzles['pz-letter'].answer.split(',');
    return { start: { x: 1, y: 1 }, mine: 2, order, lost: 'shell', slow: 'mountain', blurred: ['fish', 'flower'], marks: marks as unknown as Mark[], rack };
  }
  const rnd = variantRng(variant);
  const some = (n: number) => Math.floor(rnd() * n);
  const start = startRoom(CH019, rnd);
  const mine = some(BOXES.length);
  const [lost, ...order] = shuffled(Object.keys(CITIES), rnd).slice(0, ROUTE + 1);
  const slow = 2 + some(4);
  const blurred = shuffled([1, 2, 3, 4, 5, 6].filter((k) => k !== slow), rnd).slice(0, 2).sort();
  // read a month too early, the slow city has to come before one it came after: else nobody would miss the circular
  let days: number[];
  do {
    days = [38 + some(12)];
    while (days.length < ROUTE) days.push(days[days.length - 1] + 9 + some(26));
  } while (!days.some((d, k) => k < slow && !blurred.includes(k) && d > days[slow] - 28));
  // where a date can't be read, the marks before and after it lie under and over it
  const runs: string[][] = [];
  order.forEach((city, k) => (blurred.includes(k) || blurred.includes(k - 1) ? runs[runs.length - 1].push(city) : runs.push([city])));
  let laid = place(runs, rnd);
  while (!laid) laid = place(runs, rnd);
  // the list keeps the marks of a run together, but the runs not in their order
  const lead = shuffled(runs.map((_, n) => n), rnd);
  const run = (m: Spot) => lead.indexOf(runs.findIndex((r) => r.includes(m.city)));
  const marks = laid
    .map((m): Mark => {
      const k = order.indexOf(m.city);
      return { ...m, date: blurred.includes(k) ? null : [Math.min(28, (days[k] % 30) + 1), Math.floor(days[k] / 30) - (k === slow ? 1 : 0)] };
    })
    .sort((p, q) => run(p) - run(q));
  return { start, mine, order, lost, slow: order[slow], blurred: blurred.map((k) => order[k]), marks, rack: shuffled([lost, ...order], rnd) };
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout019 } | null = null;
export function layout019(variant: number): Layout019 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary019(variant: number): Variation {
  const l = layout019(variant);
  const city = (id: string) => `@ch019.city.${id}`;
  const [a, b, c, d, e, f, g] = l.order.map(city);
  return {
    start: l.start,
    secrets: {
      ...CH019_SECRETS,
      puzzles: { ...CH019_SECRETS.puzzles, 'pz-letter': { answer: l.order.join() } },
      reveals: { 'rv-envelope': { marks: l.marks, rack: l.rack } },
    },
    vars: { a, b, c, d, e, f, g, slow: city(l.slow), p: city(l.blurred[0]), q: city(l.blurred[1]), lost: city(l.lost) },
  };
}
