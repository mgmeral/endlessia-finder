/** CHAPTER-026: the way through it, and the light and the mirrors of the mine in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_026 as C } from '../../shared/content/chapters/chapter-026';
import { MIRRORS, ROOMS, SIZE, arrives, inOrder, lawful, met, shine, visited, ways, type Lean, type Mine } from '../../shared/content/chapters/chapter-026/board';
import { BOOTS, arriving, fair, layout026 } from '../../shared/content/chapters/chapter-026/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'b,a,d,e,h,i,f,g';
const leans = (text: string) => [...text] as Lean[];

describe('chapter-026', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-boot' },
      { type: 'use', item: 'item-oil-can', iid: 'b-lamp' },
      { type: 'activate', iid: 'a-book' },
      { type: 'activate', iid: 'c-diary' },
      { type: 'submit', puzzle: 'pz-mirrors', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the light of every morning only, and not while the great lamp is out', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-mirrors', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-boot' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-oil-can', iid: 'b-lamp' }, 0).state;
    const { board } = layout026(0);
    // all the other ways to the deepest room, and a light that is lost in the rock
    const others = arriving(board).map((w) => met(board, w).join()).filter((a) => a !== ANSWER);
    expect(others.length).toBeGreaterThan(4);
    for (const other of [...others, 'lost', [...ANSWER].reverse().join('')]) expect(submit(other, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('knows how light goes from mirror to mirror', () => {
    // straight down, without a mirror
    expect(shine({ lamp: 2, mirrors: [] }, [])).toEqual({ path: [2, 7, 12, 17, 22], out: [2, 5] });
    // a mirror that leans to the right sends the light from above to the left, and the other way round
    expect(shine({ lamp: 2, mirrors: [7] }, leans('r'))).toMatchObject({ path: [2, 7, 6, 5], out: [-1, 1] });
    expect(shine({ lamp: 2, mirrors: [7] }, leans('l'))).toMatchObject({ path: [2, 7, 8, 9], out: [5, 1] });
    // round a square, and out again by the other side of its first mirror
    const loop = { lamp: 1, mirrors: [6, 8, 16, 18] };
    const round = shine(loop, leans('llrl'));
    expect([met(loop, round), round.path.slice(0, 5)]).toEqual([['a', 'b', 'd'], [1, 6, 7, 8, 13]]);
    // every way that `ways` finds is the way of its mirrors, whatever the others do
    const { board } = layout026(0);
    for (const w of ways(board)) for (const free of ['r', 'l'] as const) expect(shine(board, w.leans.map((l) => l ?? free))).toEqual({ path: w.path, out: w.out });
  });

  it('every game: the book and the page together leave one way of the light', () => {
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { board, way, turns, order } = layout026(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.reveals!['rv-mine'] as Mine).toEqual(board);
      const { answer } = secrets.puzzles['pz-mirrors'];
      expect(answer).toBe(met(board, way).join());
      const all = arriving(board);
      expect(fair(board, all, turns, order), `${v}`).toBe(true);
      // found again from the texts alone
      const left = all.filter((w) => arrives(board, w) && lawful(board, turns, w) && inOrder(board, order, w));
      expect(left.map((w) => met(board, w).join())).toEqual([answer]);
      expect([order.length, new Set(order).size, order.includes('bats'), visited(board, way)]).toEqual([3, 3, false, order]);
      const used = [...board.mirrors, ...board.rooms];
      expect([board.mirrors.length, board.rooms.length, new Set(used).size, Math.max(...used) < SIZE * SIZE]).toEqual([MIRRORS.length, ROOMS.length, used.length, true]);
      expect(vars).toMatchObject({ turns: String(turns), room1: `@ch026.room.${order[0]}`, room3: `@ch026.room.${order[2]}` });
      // the strongest hint names every mirror on the way once, with its lean
      expect(`${vars!.right}, ${vars!.left}`.toLowerCase().split(', ').sort()).toEqual([...new Set(met(board, way))].sort());
    }
  });

  it('shows what happened: the oil, the light, the door, the lamp the player lit', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const boot = (flags: string[], variant = 0) => room(flags, 1, 2, variant).items.find((i) => i.p.iid === 'd-boot')!;
    const item = (flags: string[], x: number, y: number, iid: string) => room(flags, x, y).items.find((i) => i.p.iid === iid)!.p;
    const lit = ['oil-found', 'lamp-lit'];
    const done = [...lit, 'way-open'];
    expect([boot([]).p.oil, boot(['oil-found']).p.oil]).toEqual([true, false]);
    // the table tells nothing about the way before the lock is open
    expect([item([], 1, 1, 'b-table'), item(lit, 1, 1, 'b-table'), item(done, 1, 1, 'b-table')]).toMatchObject([
      { lit: false, way: '', leans: 'rrrrrrrrrrr' },
      { lit: true, way: '', leans: 'rrrrrrrrrrr' },
      { lit: true, way: layout026(0).way.path.join() },
    ]);
    expect([item([], 2, 1, 'c-mole').shades, item(lit, 2, 1, 'c-mole').shades]).toEqual([false, true]);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the dark goes step by step
    const dark = (flags: string[]) => [[1, 1], [0, 1], [2, 1], [1, 2]].map(([x, y]) => room(flags, x, y).gloom?.level ?? 0);
    expect([dark([]), dark(lit), dark(done)]).toEqual([[0.74, 0.74, 0.74, 0.74], [0, 0.3, 0.3, 0.3], [0, 0, 0, 0]]);
    expect([room(done, 1, 0).gloom?.level, room([...done, 'lamp-26'], 1, 0).gloom]).toEqual([0.45, undefined]);
    expect([item(done, 1, 0, 'e-lamps').n, item([...done, 'lamp-26'], 1, 0, 'e-lamps').n]).toEqual([25, 26]);
    // somebody else's boots creaked in another game
    const spots = new Set(Array.from({ length: 60 }, (_, n) => [boot([], n * 7919).i, boot([], n * 7919).j].join()));
    expect(spots.size).toBe(BOOTS.length);
  });
});
