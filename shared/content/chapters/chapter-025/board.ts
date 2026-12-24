/** The hedge maze of Chapter 25: what the map, the lock panel, the variants and the tests all need to know about it. */

/** The maze has five rows of five courts; the little house stands in the middle one. */
export const SIZE = 5;
export const MIDDLE = 12;

/** The turning gates, in reading order; each stands across (`h`) or along (`v`). */
export const GATES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const WAYS = ['h', 'v'] as const;
export type Way = (typeof WAYS)[number];

/** What stands in the courts. */
export const MARKS = ['pond', 'bench', 'swing', 'well', 'statue', 'bell', 'tree'] as const;
export type Mark = (typeof MARKS)[number];

/** Courts are numbered from 0, row by row. */
export interface Maze {
  /** Which half of the posts carries the gates (like the black or the white fields of a chessboard). */
  odd: 0 | 1;
  /** The column of the way in, below the last row. */
  gate: number;
  marks: { id: Mark; court: number }[];
}

/** The posts of the eight gates: [x, y], counted in courts from the upper left corner. */
export const posts = (odd: number): [number, number][] =>
  Array.from({ length: (SIZE - 1) ** 2 }, (_, n): [number, number] => [1 + (n % (SIZE - 1)), 1 + Math.floor(n / (SIZE - 1))]).filter(([x, y]) => (x + y) % 2 === odd);

/** Every court that can be reached from the entrance, and the court before it on the way there. */
export function reach({ odd, gate }: Pick<Maze, 'odd' | 'gate'>, ways: readonly Way[]): Map<number, number> {
  // a gate closes the two passages it stands in: `x.y` between columns, `y/x` between rows
  const closed = new Set(posts(odd).flatMap(([x, y], k) => (ways[k] === 'h' ? [`${y}/${x - 1}`, `${y}/${x}`] : [`${x}.${y - 1}`, `${x}.${y}`])));
  const from = new Map([[SIZE * (SIZE - 1) + gate, -1]]);
  for (const court of from.keys()) {
    const [x, y] = [court % SIZE, Math.floor(court / SIZE)];
    if (x && !closed.has(`${x}.${y}`)) step(court - 1);
    if (x < SIZE - 1 && !closed.has(`${x + 1}.${y}`)) step(court + 1);
    if (y && !closed.has(`${y}/${x}`)) step(court - SIZE);
    if (y < SIZE - 1 && !closed.has(`${y + 1}/${x}`)) step(court + SIZE);
    function step(next: number) {
      if (!from.has(next)) from.set(next, court);
    }
  }
  return from;
}

/** The way from the entrance to the house, court by court. Null while some court cannot be reached. */
export function walk(maze: Pick<Maze, 'odd' | 'gate'>, ways: readonly Way[]): number[] | null {
  const from = reach(maze, ways);
  if (from.size < SIZE * SIZE) return null;
  const path: number[] = [];
  for (let court = MIDDLE; court >= 0; court = from.get(court)!) path.unshift(court);
  return path;
}

/** What somebody walks past on this way, in order. */
export const passed = (marks: Maze['marks'], path: readonly number[]): Mark[] => path.flatMap((court) => marks.filter((m) => m.court === court).map((m) => m.id));
