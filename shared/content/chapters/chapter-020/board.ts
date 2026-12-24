/**
 * The model of the fifty rooms (Chapter 20), as its lock, its generator and the tests see it: the twenty
 * rooms found so far stand on turning plates, five by four, seen from above. A room is a set of doors:
 * 1 top, 2 right, 4 bottom, 8 left. The other thirty rooms are still under their cloth, behind the top row.
 */

export const COLS = 5;
export const ROWS = 4;
/** The rooms by the number of their record. */
export const ROOMS = ['star', 'book', 'drop', 'clock', 'puppet', 'light', 'leaf', 'cabin', 'compass', 'moon', 'phone', 'bell', 'camera', 'news', 'train', 'window', 'wheel', 'duck', 'letter', 'house'] as const;

/** The front door of the model: the room it belongs to, and the side it is on (0 top, then with the clock). */
export interface Front {
  at: number;
  side: number;
}
export interface Model {
  /** The rooms in their places, row by row, and the doors of each as they stand at the start. */
  rooms: string[];
  doors: number[];
  front: Front;
}

/** The doors of a room after `n` quarter turns with the clock. */
export const turned = (doors: number, n = 1) => ((doors << n % 4) | (doors >> (4 - (n % 4)))) & 15;
export const has = (doors: number, side: number) => (doors & (1 << side)) > 0;

/** The place on the other side of a wall; -1: outside. */
export function beyond(at: number, side: number): number {
  const x = (at % COLS) + [0, 1, 0, -1][side];
  const y = Math.floor(at / COLS) + [-1, 0, 1, 0][side];
  return x < 0 || y < 0 || x >= COLS || y >= ROWS ? -1 : y * COLS + x;
}

/** The rooms the light of the front door reaches: it goes only where a door looks at a door. */
export function lit(doors: readonly number[], front: Front): Set<number> {
  const seen = new Set<number>();
  const next = has(doors[front.at], front.side) ? [front.at] : [];
  while (next.length) {
    const at = next.pop()!;
    if (seen.has(at)) continue;
    seen.add(at);
    for (let side = 0; side < 4; side++) {
      const to = beyond(at, side);
      if (to >= 0 && has(doors[at], side) && has(doors[to], (side + 2) % 4)) next.push(to);
    }
  }
  return seen;
}

/** Every way to turn the rooms so that all of them are lit and no door looks at a wall; stops after `max`. */
export function ways(doors: readonly number[], front: Front, max: number): number[][] {
  const out: number[][] = [];
  const set: number[] = [];
  const place = (at: number) => {
    if (at === doors.length) {
      if (lit(set, front).size === at) out.push([...set]);
      return;
    }
    for (const d of new Set([0, 1, 2, 3].map((n) => turned(doors[at], n)))) {
      const fits = [0, 1, 2, 3].every((side) => {
        const to = beyond(at, side);
        if (to < 0) return has(d, side) === (at === front.at && side === front.side);
        return to > at || has(d, side) === has(set[to], (side + 2) % 4);
      });
      if (!fits) continue;
      set[at] = d;
      place(at + 1);
      if (out.length >= max) return;
    }
  };
  place(0);
  return out;
}

/** Two rooms side by side, by their places: [at, side]. */
export type Pair = readonly [number, number];
export const joined = (doors: readonly number[], [at, side]: Pair) => has(doors[at], side);

/** The doors of a room as the texts write them. */
export const arrows = (doors: number) => [...'↑→↓←'].filter((_, side) => has(doors, side)).join('');
