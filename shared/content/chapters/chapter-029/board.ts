/** The balloon of Chapter 29: a map from above, four storeys of wind, and a flight that is steered by nothing but going up and down. */

/** The map: north is at the top, a cell is `x + y * COLS`. The balloon drifts one square an hour. */
export const COLS = 6;
export const ROWS = 5;
/** The highest storey of the wind; 0 is the ground. */
export const TOP = 4;

/** A wind is called after where it comes from. */
export const WINDS = ['north', 'east', 'south', 'west'] as const;
export type Wind = (typeof WINDS)[number];
/** Where it carries whatever hangs in it. */
export const DRIFT: Record<Wind, readonly [dx: number, dy: number]> = { north: [0, 1], east: [-1, 0], south: [0, -1], west: [1, 0] };

/** What one can fly over. The flight always goes over the mill, and it ends on the hill. */
export const PLACES = ['mill', 'lighthouse', 'tower', 'maze', 'greenhouse', 'observatory', 'station', 'cablecar'] as const;
export type Place = (typeof PLACES)[number];
/** What an answer is made of. */
export const STOPS = [...PLACES, 'hill'] as const;
export type Stop = (typeof STOPS)[number];

export interface Sky {
  hangar: number;
  hill: number;
  /** The cell of each of `PLACES`. */
  places: readonly number[];
  /** The wind of the storeys, from the lowest up. */
  winds: readonly Wind[];
  /** Hours the gas lasts. */
  gas: number;
}

export const MOVES = ['up', 'stay', 'down'] as const;
export type Move = (typeof MOVES)[number];
const CLIMB: Record<Move, number> = { up: 1, stay: 0, down: -1 };

/** Where the balloon is: over which cell, in which storey. */
export interface Spot {
  cell: number;
  height: number;
}
export const moored = (sky: Pick<Sky, 'hangar'>): Spot => ({ cell: sky.hangar, height: 0 });

/** One hour: a storey up, down or neither, and then the wind of that storey. Null: not possible, or the map ends there. */
export function fly(winds: readonly Wind[], { cell, height }: Spot, move: Move): Spot | null {
  const h = height + CLIMB[move];
  if (h < 0 || h > TOP || (!height && move !== 'up')) return null;
  if (!h) return { cell, height: 0 };
  const [dx, dy] = DRIFT[winds[h - 1]];
  const [x, y] = [(cell % COLS) + dx, Math.floor(cell / COLS) + dy];
  return x < 0 || y < 0 || x >= COLS || y >= ROWS ? null : { cell: x + y * COLS, height: h };
}

/** The places it has been over, in their order (twice in a row is once); the hill counts only for who lands on it. */
export function flownOver(sky: Pick<Sky, 'places' | 'hill'>, way: readonly Spot[]): Stop[] {
  const out: Stop[] = [];
  for (const { cell } of way) {
    const n = sky.places.indexOf(cell);
    if (n >= 0 && out.at(-1) !== PLACES[n]) out.push(PLACES[n]);
  }
  const end = way.at(-1);
  if (way.length > 1 && end && !end.height && end.cell === sky.hill) out.push('hill');
  return out;
}

/** A shortest flight over exactly these places, in this order, that ends on the hill; null: the wind does not blow that way. */
export function shortest(sky: Omit<Sky, 'gas'>, route: readonly Place[]): Move[] | null {
  const seen = new Set<string>();
  let row: { at: Spot; done: number; way: Move[] }[] = [{ at: moored(sky), done: 0, way: [] }];
  while (row.length) {
    const next: typeof row = [];
    for (const { at, done, way } of row) {
      for (const move of MOVES) {
        const to = fly(sky.winds, at, move);
        if (!to) continue;
        const over = PLACES[sky.places.indexOf(to.cell)];
        const now = over && over === route[done] ? done + 1 : done;
        // over somebody who is not in the book, or back to somebody it has left
        if (over && over !== route[now - 1]) continue;
        const steps = [...way, move];
        if (!to.height) {
          if (to.cell === sky.hill && now === route.length) return steps;
          continue;
        }
        const id = `${to.cell},${to.height},${now}`;
        if (seen.has(id)) continue;
        seen.add(id);
        next.push({ at: to, done: now, way: steps });
      }
    }
    row = next;
  }
  return null;
}

/** All spots of a flight, the hangar first. */
export function trail(sky: Pick<Sky, 'hangar' | 'winds'>, moves: readonly Move[]): Spot[] {
  const out = [moored(sky)];
  for (const m of moves) {
    const to = fly(sky.winds, out[out.length - 1], m);
    if (!to) break;
    out.push(to);
  }
  return out;
}

/** How the texts write the moves. */
export const SIGNS: Record<Move, string> = { up: '▲', stay: '●', down: '▼' };
export const written = (moves: readonly Move[]) => moves.map((m) => SIGNS[m]).join(' ');
