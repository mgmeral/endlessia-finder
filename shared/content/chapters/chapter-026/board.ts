/** The mirrors of Chapter 26: what the map, the lock panel, the variants and the tests all need to know about the mine. */

/** The mine is five galleries deep and five shafts wide; its crossings are numbered from 0, gallery by gallery. */
export const SIZE = 5;

/** The mirrors, in reading order; the top of each leans to the right (`r`) or to the left (`l`). Both sides shine. */
export const MIRRORS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'] as const;
export const LEANS = ['r', 'l'] as const;
export type Lean = (typeof LEANS)[number];

/** The rooms at the other crossings. The bats sleep. */
export const ROOMS = ['kitchen', 'stable', 'lake', 'bats'] as const;
export type Room = (typeof ROOMS)[number];

export interface Mine {
  /** The shaft the great lamp shines into, from above, and the shaft that ends in the deepest room. */
  lamp: number;
  end: number;
  /** The crossings of the mirrors, and of the rooms in the order of `ROOMS`. */
  mirrors: number[];
  rooms: number[];
}

/** One way of the light: the crossings it passes, and where it leaves the mine: [x, y] just outside the last one. */
export interface Ray {
  path: number[];
  out: [number, number];
}

const turned = (lean: Lean, dx: number, dy: number): [number, number] => (lean === 'r' ? [-dy, -dx] : [dy, dx]);
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;

/** The way of the light. It cannot go round in circles, because it came from outside. */
export function shine({ lamp, mirrors }: Pick<Mine, 'lamp' | 'mirrors'>, leans: readonly Lean[]): Ray {
  const path: number[] = [];
  let [x, y, dx, dy] = [lamp, 0, 0, 1];
  while (inside(x, y)) {
    const c = y * SIZE + x;
    path.push(c);
    const m = mirrors.indexOf(c);
    if (m >= 0) [dx, dy] = turned(leans[m], dx, dy);
    x += dx;
    y += dy;
  }
  return { path, out: [x, y] };
}

/** Whether the light ends in the deepest room. */
export const arrives = ({ end }: Pick<Mine, 'end'>, { out }: Ray) => out[0] === end && out[1] === SIZE;

/** The mirrors the light meets, in order; one that it meets on both sides counts twice. This is the answer of the lock. */
export const met = ({ mirrors }: Pick<Mine, 'mirrors'>, { path }: Ray) => path.flatMap((c) => (mirrors.includes(c) ? [MIRRORS[mirrors.indexOf(c)]] : []));

/** The rooms the light passes, in order. */
export const visited = ({ rooms }: Pick<Mine, 'rooms'>, { path }: Ray) => path.flatMap((c) => (rooms.includes(c) ? [ROOMS[rooms.indexOf(c)]] : []));

/** A way of the light and how the mirrors on it lean; those it does not meet are free. */
export interface Way extends Ray {
  leans: (Lean | undefined)[];
}

/** Every way the light can take out of the mine at its lower edge. */
export function ways({ lamp, mirrors }: Pick<Mine, 'lamp' | 'mirrors'>): Way[] {
  const out: Way[] = [];
  const go = (x: number, y: number, dx: number, dy: number, before: number[], leans: Way['leans']) => {
    const path = [...before];
    while (inside(x, y)) {
      const c = y * SIZE + x;
      path.push(c);
      const m = mirrors.indexOf(c);
      if (m >= 0 && !leans[m]) {
        for (const lean of LEANS) {
          const [a, b] = turned(lean, dx, dy);
          go(x + a, y + b, a, b, path, leans.map((l, k) => (k === m ? lean : l)));
        }
        return;
      }
      if (m >= 0) [dx, dy] = turned(leans[m]!, dx, dy);
      x += dx;
      y += dy;
    }
    if (y === SIZE) out.push({ path, out: [x, y], leans });
  };
  go(lamp, 0, 0, 1, [], mirrors.map(() => undefined));
  return out;
}

/** The foreman's book: the light turns this many times, and the bats get none of it. */
export const lawful = (mine: Mine, turns: number, ray: Ray) => met(mine, ray).length === turns && !visited(mine, ray).includes('bats');

/** The stableman's page: the light passes these rooms, each once and in this order. */
export const inOrder = (mine: Mine, order: readonly Room[], ray: Ray) => visited(mine, ray).filter((r) => r !== 'bats').join() === order.join();
