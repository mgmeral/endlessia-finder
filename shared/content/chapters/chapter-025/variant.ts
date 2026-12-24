import type { Variation } from '../index';
import { oneOf, shuffled, startRoom, variantRng } from '../kit';
import { GATES, MARKS, MIDDLE, SIZE, passed, walk, type Mark, type Maze, type Way } from './board';
import { CH025 } from './content';
import { CH025_SECRETS } from './secret';

/**
 * What changes from game to game in Chapter 25: the room the game starts in, the bush the gardener did
 * not finish, where the gates, the way in and the things of the maze are, how the gates stood, and
 * which of them are friends. Variant 0 is the chapter as designed.
 */

/** The bushes of the topiary garden: [i, j]. */
export const BUSHES: readonly (readonly [number, number])[] = [[12, 12], [82, 14], [38, 38], [66, 46], [12, 66], [44, 76]];

/** Two gates, by their place in `GATES`. */
export type Pair = readonly [number, number];

export interface Layout025 {
  start: { x: number; y: number };
  /** Which of `BUSHES` still has the shears in it. */
  mine: number;
  maze: Maze;
  /** How the gates stood when the snail walked. */
  ways: Way[];
  /** The three things on its way. */
  seen: Mark[];
  /** Two gates that always stand the same way, and two that never do. */
  same: Pair;
  differ: Pair;
}

const START_SAME: Pair = [2, 5];
const START_DIFFER: Pair = [0, 1];

/** Every way the gates can stand so that no court is closed off. */
const settings = new Map<string, { ways: Way[]; path: number[] }[]>();
export function free(maze: Pick<Maze, 'odd' | 'gate'>) {
  const key = `${maze.odd}${maze.gate}`;
  if (!settings.has(key))
    settings.set(
      key,
      Array.from({ length: 2 ** GATES.length }, (_, n) => GATES.map((_g, k): Way => ((n >> k) & 1 ? 'h' : 'v'))).flatMap((ways) => {
        const path = walk(maze, ways);
        return path ? [{ ways, path }] : [];
      }),
    );
  return settings.get(key)!;
}

const agree = (ways: readonly Way[], [a, b]: Pair) => ways[a] === ways[b];

/** Every maze in which the way to the house goes past these things, in this order, and past nothing else. */
export const trails = (maze: Maze, seen: readonly Mark[]) => free(maze).filter(({ path }) => passed(maze.marks, path).join() === seen.join());

/** The book alone, the snail alone, and the snail with only one of the pairs leave more than one maze; all of it leaves one. */
export function fair(maze: Maze, trail: ReturnType<typeof trails>, same: Pair, differ: Pair): boolean {
  const count = (list: typeof trail, one: boolean, other: boolean) => list.filter(({ ways }) => (!one || agree(ways, same)) && (!other || !agree(ways, differ))).length;
  return count(trail, true, true) === 1 && count(trail, true, false) > 1 && count(trail, false, true) > 1 && count(free(maze), true, true) >= 5;
}

function lay(variant: number): Layout025 {
  if (!variant) {
    const maze = CH025_SECRETS.reveals['rv-maze'];
    const ways = CH025_SECRETS.puzzles['pz-maze'].answer.split(',') as Way[];
    return { start: { x: 1, y: 1 }, mine: 3, maze, ways, seen: passed(maze.marks, walk(maze, ways)!), same: START_SAME, differ: START_DIFFER };
  }
  const rnd = variantRng(variant);
  const start = startRoom(CH025, rnd);
  const mine = Math.floor(rnd() * BUSHES.length);
  for (;;) {
    const [odd, gate] = [rnd() < 0.5 ? 0 : 1, Math.floor(rnd() * SIZE)] as const;
    const { ways, path } = oneOf(free({ odd, gate }), rnd);
    const across = ways.filter((w) => w === 'h').length;
    if (path.length < 8 || path.length > 14 || across < 2 || across > 6) continue;
    // the same hedges with other things in the courts, so that no maze comes up much more often than the others
    for (let tries = 0; tries < 40; tries++) {
      const courts = shuffled([...Array(SIZE * SIZE).keys()].filter((c) => c !== MIDDLE && c !== path[0]), rnd);
      const maze: Maze = { odd, gate, marks: MARKS.map((id, k) => ({ id, court: courts[k] })) };
      const seen = passed(maze.marks, path);
      const trail = seen.length === 3 ? trails(maze, seen) : [];
      if (trail.length < 3 || trail.length > 7) continue;
      const pairs = shuffled(GATES.flatMap((_a, a) => GATES.flatMap((_b, b): Pair[] => (a < b ? [[a, b]] : []))), rnd);
      for (const same of pairs) for (const differ of pairs) {
        if (!agree(ways, same) || agree(ways, differ) || same.some((g) => differ.includes(g))) continue;
        if (fair(maze, trail, same, differ)) return { start, mine, maze, ways, seen, same, differ };
      }
    }
  }
}

/** The map asks for it often. */
let last: { variant: number; layout: Layout025 } | null = null;
export function layout025(variant: number): Layout025 {
  if (last?.variant !== variant) last = { variant, layout: lay(variant) };
  return last.layout;
}

export function vary025(variant: number): Variation {
  const { start, maze, ways, seen, same, differ } = layout025(variant);
  const letter = (k: number) => GATES[k].toUpperCase();
  const way = (k: number) => `@ch025.way.${ways[k]}`;
  return {
    start,
    secrets: {
      ...CH025_SECRETS,
      puzzles: { ...CH025_SECRETS.puzzles, 'pz-maze': { answer: ways.join() } },
      reveals: { 'rv-maze': maze },
    },
    vars: {
      ...Object.fromEntries(seen.map((id, k) => [`see${k + 1}`, `@ch025.mark.${id}`])),
      same1: letter(same[0]),
      same2: letter(same[1]),
      sameway: way(same[0]),
      diff1: letter(differ[0]),
      diff2: letter(differ[1]),
      diffway1: way(differ[0]),
      diffway2: way(differ[1]),
      across: ways.flatMap((w, k) => (w === 'h' ? [letter(k)] : [])).join(', '),
    },
  };
}
