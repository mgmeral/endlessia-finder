import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { COLS, MOVES, PLACES, ROWS, WINDS, fly, moored, shortest, trail, written, type Move, type Place, type Sky, type Stop } from './board';
import { CH029 } from './content';
import { CH029_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 29: the room the game starts in, the wind sock with the
 * patch in it, the land seen from above, the four winds, the flight of 1953 and the order in which the
 * pages of the logbook were sewn in. Variant 0 is the chapter as designed.
 */

/** Where the wind socks stand in the yard. */
export const SOCKS: readonly { i: number; j: number }[] = [
  { i: 10, j: 10 },
  { i: 34, j: 6 },
  { i: 86, j: 8 },
  { i: 8, j: 42 },
  { i: 8, j: 78 },
];

export interface Layout029 {
  start: { x: number; y: number };
  /** The wind sock that hangs: which of `SOCKS`. */
  limp: number;
  sky: Sky;
  /** What the flight went over, before it came down on the hill; and a shortest way to do it again. */
  route: Place[];
  way: Move[];
  /** The pages of the logbook as they were sewn in: the stop, and the sandbags that were left. */
  pages: { stop: Stop; bags: number }[];
}

/** Hours of the shortest flight, and the gas on top of them. */
export const [SHORT, LONG, SPARE] = [9, 13, 2];
/** Sandbags at the start. */
export const BAGS = 14;

/** Long enough to think about, and up to the third storey at least. */
export const fair = (sky: Omit<Sky, 'gas'>, way: readonly Move[]) => way.length >= SHORT && way.length <= LONG && trail(sky, way).some((s) => s.height > 2);

/** A flight blown anywhere; the places are then put under it. Null: this one came to nothing. */
function blown(rnd: () => number): { sky: Omit<Sky, 'gas'>; route: Place[] } | null {
  const winds = shuffled([...WINDS], rnd);
  const hangar = Math.floor(rnd() * COLS * ROWS);
  const hours = SHORT + Math.floor(rnd() * (LONG - SHORT + 1));
  const spots = [moored({ hangar })];
  while (spots.length <= hours) {
    const left = hours - spots.length;
    const next = MOVES.map((m) => fly(winds, spots[spots.length - 1], m)).filter((s) => s && s.height <= left && (!left || s.height > 0));
    if (!next.length) return null;
    spots.push(oneOf(next, rnd)!);
  }
  const cells = spots.map((s) => s.cell);
  const hill = cells[hours];
  const once = [...new Set(cells)].filter((c) => c !== hangar && c !== hill && cells.indexOf(c) === cells.lastIndexOf(c));
  if (hill === hangar || once.length < 3) return null;
  const under = shuffled(once, rnd).slice(0, 3).sort((a, b) => cells.indexOf(a) - cells.indexOf(b));
  const [a, b, ...others] = shuffled(PLACES.slice(1), rnd);
  const route = shuffled<Place>(['mill', a, b], rnd);
  const free = shuffled(Array.from({ length: COLS * ROWS }, (_, c) => c).filter((c) => !cells.includes(c)), rnd);
  const at = (p: Place) => (route.includes(p) ? under[route.indexOf(p)] : free[others.indexOf(p)]);
  return { sky: { hangar, hill, places: PLACES.map(at), winds }, route };
}

function lay(variant: number): Layout029 {
  if (!variant) {
    const { sky } = CH029_SECRETS.reveals['rv-sky'];
    const route: Place[] = ['lighthouse', 'mill', 'maze'];
    return {
      start: { x: 1, y: 1 },
      limp: 3,
      sky,
      route,
      way: shortest(sky, route)!,
      pages: [{ stop: 'mill', bags: 7 }, { stop: 'hill', bags: 2 }, { stop: 'lighthouse', bags: 11 }, { stop: 'maze', bags: 4 }],
    };
  }
  const rnd = variantRng(variant);
  const open = { start: startRoom(CH029, rnd), limp: Math.floor(rnd() * SOCKS.length) };
  for (;;) {
    const land = blown(rnd);
    const way = land && shortest(land.sky, land.route);
    if (!land || !way || !fair(land.sky, way)) continue;
    const { sky, route } = land;
    // a bag that is thrown out does not come back: the fewer are left, the later it was
    let bags = BAGS;
    const log = [...route, 'hill' as const].map((stop) => ({ stop, bags: (bags -= 2 + Math.floor(rnd() * 2)) }));
    let pages = shuffled(log, rnd);
    while (pages.every((p, n) => p === log[n])) pages = shuffled(log, rnd);
    return { ...open, sky: { ...sky, gas: way.length + SPARE }, route, way, pages };
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout029 } | null = null;
export function layout029(variant: number): Layout029 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary029(variant: number): Variation {
  const { start, sky, route, way, pages } = layout029(variant);
  return {
    start,
    secrets: {
      ...CH029_SECRETS,
      puzzles: { ...CH029_SECRETS.puzzles, 'pz-flight': { answer: [...route, 'hill'].join() } },
      reveals: { 'rv-sky': { sky } },
    },
    vars: {
      ...Object.fromEntries(pages.flatMap(({ stop, bags }, n) => [[`page${n + 1}`, `@ch029.page.${stop}`], [`bags${n + 1}`, `${bags}`]])),
      ...Object.fromEntries(sky.winds.flatMap((w, n) => [[`wind${n + 1}`, `@ch029.wind.${w}`], [`to${n + 1}`, `@ch029.to.${w}`]])),
      ...Object.fromEntries(route.map((p, n) => [`stop${n + 1}`, `@ch029.place.${p}`])),
      gas: `${sky.gas}`,
      way: written(way),
    },
  };
}
