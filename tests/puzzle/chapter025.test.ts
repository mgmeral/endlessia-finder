/** CHAPTER-025: the way through it, and the eight gates of the maze in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_025 as C } from '../../shared/content/chapters/chapter-025';
import { GATES, MIDDLE, SIZE, passed, posts, reach, walk, type Maze, type Way } from '../../shared/content/chapters/chapter-025/board';
import { BUSHES, fair, free, layout025, trails } from '../../shared/content/chapters/chapter-025/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'v,h,v,h,h,v,h,v';
const ways = (text: string) => [...text] as Way[];

describe('chapter-025', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-half' },
      { type: 'use', item: 'item-shears', iid: 'b-table' },
      { type: 'activate', iid: 'a-book' },
      { type: 'activate', iid: 'c-diary' },
      { type: 'submit', puzzle: 'pz-maze', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the gates of the snail only, and not while the ivy is on the table', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-maze', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-half' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-shears', iid: 'b-table' }, 0).state;
    for (const other of ['v,v,v,v,v,v,v,v', 'h,v,h,v,v,h,v,h', 'v,h,v,h,h,v,h,h']) expect(submit(other, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('knows how one walks between hedges', () => {
    expect(posts(1)).toEqual([[2, 1], [4, 1], [1, 2], [3, 2], [2, 3], [4, 3], [1, 4], [3, 4]]);
    expect([...posts(0), ...posts(1)]).toHaveLength((SIZE - 1) ** 2);
    // these gates shut the way in: four courts, and no way to the house
    const shut = [{ odd: 1, gate: 2 } as const, ways('vvhhhhvv')] as const;
    expect([walk(...shut), [...reach(...shut).keys()].sort((a, b) => a - b)]).toEqual([null, [16, 17, 21, 22]]);
    expect(walk({ odd: 1, gate: 2 }, ways('vvvvvvvv'))).toEqual([22, 17, 12]);
    const maze = C.secrets.reveals!['rv-maze'] as Maze;
    const path = walk(maze, ANSWER.split(',') as Way[])!;
    expect(path).toEqual([22, 17, 16, 15, 10, 5, 0, 1, 6, 11, 12]);
    expect(passed(maze.marks, path)).toEqual(['swing', 'bench', 'statue']);
    // 25 courts and 24 open passages: where every court can be reached, there is one way to it and no other
    for (const { ways: w } of free(maze)) {
      const open = 2 * SIZE * (SIZE - 1) - 2 * w.length;
      expect(open).toBe(SIZE * SIZE - 1);
    }
  });

  it('every game: the book and the snail together leave one maze', () => {
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { maze, ways: now, seen, same, differ } = layout025(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.reveals!['rv-maze'] as Maze).toEqual(maze);
      expect(secrets.puzzles['pz-maze'].answer).toBe(now.join());
      expect(fair(maze, trails(maze, seen), same, differ), `${v}`).toBe(true);
      // found again from the texts alone
      const left = free(maze).filter(({ ways: w, path }) => w[same[0]] === w[same[1]] && w[differ[0]] !== w[differ[1]] && passed(maze.marks, path).join() === seen.join());
      expect(left.map(({ ways: w }) => w.join())).toEqual([now.join()]);
      expect([seen.length, new Set([...same, ...differ]).size, maze.marks.some((m) => m.court === MIDDLE)]).toEqual([3, 4, false]);
      expect(new Set(maze.marks.map((m) => m.court)).size).toBe(maze.marks.length);
      expect(vars).toMatchObject({ see1: `@ch025.mark.${seen[0]}`, see3: `@ch025.mark.${seen[2]}`, same1: GATES[same[0]].toUpperCase(), diffway2: `@ch025.way.${now[differ[1]]}` });
    }
  });

  it('shows what happened: the shears, the ivy, the small house, the door of leaves', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const half = (flags: string[], variant = 0) => room(flags, 1, 2, variant).items.find((i) => i.p.iid === 'd-half')!;
    const hall = (flags: string[], iid: string) => room(flags, 1, 1).items.find((i) => i.p.iid === iid)!.p;
    const leaves = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.p.iid === 'b-door')!.asset;
    const done = ['shears-found', 'ivy-cut', 'way-open'];
    expect([half([]).p.shears, half(['shears-found']).p.shears]).toEqual([true, false]);
    // the wind turned all the gates; nobody sees on the map how they stood
    expect([hall([], 'b-table'), hall(['ivy-cut'], 'b-table'), hall(done, 'b-table')]).toMatchObject([
      { ivy: true, done: false, ways: 'vvvvvvvv' },
      { ivy: false, done: false, ways: 'vvvvvvvv' },
      { ivy: false, done: true, ways: ANSWER.replaceAll(',', '') },
    ]);
    expect([hall([], 'b-peacock').open, hall(done, 'b-peacock').open]).toEqual([false, true]);
    expect([leaves([]), leaves(done)]).toEqual(['hedgeDoor', 'openHedgeDoor']);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the gardener left another bush unfinished in another game
    const spots = new Set(Array.from({ length: 60 }, (_, n) => [half([], n * 7919).i, half([], n * 7919).j].join()));
    expect(spots.size).toBe(BUSHES.length);
  });
});
