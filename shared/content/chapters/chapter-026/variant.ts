import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { MIRRORS, SIZE, arrives, inOrder, lawful, met, visited, ways, type Lean, type Mine, type Room, type Way } from './board';
import { CH026 } from './content';
import { CH026_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 26: the room the game starts in, the boots with the oil
 * can, and the whole mine: where its mirrors and rooms are, and the way the light took. Variant 0 is
 * the chapter as designed.
 */

/** The pairs of boots in the changing room: [i, j]. */
export const BOOTS: readonly (readonly [number, number])[] = [[8, 44], [8, 66], [32, 32], [58, 30], [90, 52], [64, 86]];

export interface Layout026 {
  start: { x: number; y: number };
  /** Which of `BOOTS` has the oil can in it. */
  mine: number;
  board: Mine;
  /** The way of the light, how often it turned, and the rooms it came past. */
  way: Way;
  turns: number;
  order: Room[];
}

/** Every way from the lamp to the deepest room. */
export const arriving = (mine: Pick<Mine, 'lamp' | 'end' | 'mirrors'>) => ways(mine).filter((w) => arrives(mine, w));

/** The book alone and the page alone leave more than one way, together they leave one; and some other way wakes the bats. */
export function fair(mine: Mine, all: readonly Way[], turns: number, order: readonly Room[]): boolean {
  const book = all.filter((w) => lawful(mine, turns, w));
  const page = all.filter((w) => inOrder(mine, order, w));
  return all.length >= 6 && book.length >= 2 && page.length >= 2 && book.filter((w) => page.includes(w)).length === 1 && all.some((w) => visited(mine, w).includes('bats'));
}

function lay(variant: number): Layout026 {
  if (!variant) {
    const board = CH026_SECRETS.reveals['rv-mine'];
    const way = arriving(board).find((w) => met(board, w).join() === CH026_SECRETS.puzzles['pz-mirrors'].answer)!;
    return { start: { x: 1, y: 1 }, mine: 3, board, way, turns: met(board, way).length, order: visited(board, way) };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH026, rnd);
  const mine = Math.floor(rnd() * BOOTS.length);
  for (;;) {
    const cells = shuffled([...Array(SIZE * SIZE).keys()], rnd);
    const mirrors = cells.slice(0, MIRRORS.length).sort((a, b) => a - b);
    const rest = cells.slice(MIRRORS.length);
    const lamp = Math.floor(rnd() * SIZE);
    const every = ways({ lamp, mirrors });
    for (const end of shuffled([...Array(SIZE).keys()], rnd)) {
      const all = every.filter((w) => arrives({ end }, w));
      if (all.length < 6) continue;
      for (const way of shuffled(all, rnd)) {
        const turns = met({ mirrors }, way).length;
        if (turns < 6 || turns > 10 || !way.leans.includes('r') || !way.leans.includes('l')) continue;
        // the three rooms lie on its way, the bats beside it
        const on = rest.filter((c) => way.path.filter((p) => p === c).length === 1);
        const off = rest.filter((c) => !way.path.includes(c));
        for (let tries = 0; tries < 24 && on.length > 2 && off.length; tries++) {
          const board: Mine = { lamp, end, mirrors, rooms: [...shuffled(on, rnd).slice(0, 3), oneOf(off, rnd)] };
          const order = visited(board, way);
          if (fair(board, all, turns, order)) return { start, mine, board, way, turns, order };
        }
      }
    }
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout026 } | null = null;
export function layout026(variant: number): Layout026 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary026(variant: number): Variation {
  const { start, board, way, turns, order } = layout026(variant);
  const row = met(board, way);
  const leaning = (lean: Lean) => MIRRORS.filter((_m, k) => way.leans[k] === lean).join(', ').toUpperCase();
  return {
    start,
    secrets: {
      ...CH026_SECRETS,
      puzzles: { ...CH026_SECRETS.puzzles, 'pz-mirrors': { answer: row.join() } },
      reveals: { 'rv-mine': board },
    },
    vars: {
      turns: String(turns),
      ...Object.fromEntries(order.map((id, k) => [`room${k + 1}`, `@ch026.room.${id}`])),
      way: row.join(', ').toUpperCase(),
      right: leaning('r'),
      left: leaning('l'),
    },
  };
}
