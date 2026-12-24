/** CHAPTER-024: the way through it, and the four flowers of the bees in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_024 as C } from '../../shared/content/chapters/chapter-024';
import { HABITS, HOURS, PLANTS, RINGS, TREE, at, danced, meant, suns, visits, type Night } from '../../shared/content/chapters/chapter-024/board';
import { POTS, fair, layout024 } from '../../shared/content/chapters/chapter-024/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'g,c,h,a';

describe('chapter-024', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-awake' },
      { type: 'use', item: 'item-sun', iid: 'b-table' },
      { type: 'activate', iid: 'c-chart' },
      { type: 'activate', iid: 'a-ledger' },
      { type: 'submit', puzzle: 'pz-dance', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the four flowers only, and not before the sun is in', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-dance', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-awake' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-sun', iid: 'b-table' }, 0).state;
    for (const other of ['a,c,h,g', 'g,c,h,e', 'b,c,d,e']) expect(submit(other, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('knows the habits of the bees', () => {
    expect(HABITS.map((h) => meant({ hour: 1, wiggles: 2 }, h))).toEqual([{ turn: 1, ring: 2 }, { turn: 1, ring: 1 }, { turn: 1, ring: 3 }, { turn: 7, ring: 2 }, { turn: 11, ring: 2 }]);
    for (const h of HABITS) for (let turn = 0; turn < HOURS; turn++) expect(meant(danced(turn, 3, h), h)).toEqual({ turn, ring: 3 });
    // counted from the sun, clockwise
    const flowers = [{ id: 'a', hour: 1, ring: 2 }, { id: 'b', hour: 10, ring: 1 }];
    const night: Night = { dances: [{ hour: 3, wiggles: 2 }, { hour: 0, wiggles: 1 }], flowers };
    expect([visits(night, ['plain', 'plain'], 10), visits(night, ['plain', 'plain'], 9), suns(night, ['plain', 'plain'])]).toEqual([['a', 'b'], [null, null], [10]]);
    expect(at({ hour: 3, ring: 2 }).map((n) => Math.round(n) + 0)).toEqual([2, 0]);
    expect(at({ hour: 0, ring: 4 }).map((n) => Math.round(n) + 0)).toEqual([0, -4]);
  });

  it('every game: two bees could be the one from the tree, one sun fits them all', () => {
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { night, habits, sun, answer } = layout024(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.reveals!['rv-dances'] as Night).toEqual(night);
      expect(secrets.puzzles['pz-dance'].answer).toBe(answer.join());
      expect(fair(night, habits, sun), `${v}`).toBe(true);
      expect(visits(night, habits, sun)).toEqual(answer);
      expect([sun > 0, answer.includes(TREE), new Set(answer).size, new Set(habits).size]).toEqual([true, true, 4, 4]);
      expect(night.flowers.map((f) => f.id)).toEqual(PLANTS);
      for (const d of night.dances) expect(d.wiggles >= 1 && d.wiggles <= RINGS + 1).toBe(true);
      // a finger can tell them apart
      for (const f of night.flowers) for (const g of night.flowers) if (f !== g) expect(Math.hypot(at(f)[0] - at(g)[0], at(f)[1] - at(g)[1])).toBeGreaterThan(1.1);
      expect(vars).toMatchObject({ bee1: `@ch024.habit.${habits[0]}`, way4: `@ch024.way.${habits[3]}`, tree: `${answer.indexOf(TREE) + 1}` });
    }
  });

  it('shows what happened: the sunflower, the table, the hive, the wax door', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const awake = (flags: string[], variant = 0) => room(flags, 1, 2, variant).items.find((i) => i.p.iid === 'd-awake')!;
    const hall = (flags: string[], iid: string) => room(flags, 1, 1).items.find((i) => i.p.iid === iid)!.p;
    const wax = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.p.iid === 'b-door')!.asset;
    const done = ['sun-found', 'sun-in', 'dance-read'];
    expect([awake([]).p.awake, awake(['sun-found']).p.awake]).toEqual([true, false]);
    expect([hall([], 'b-table'), hall(['sun-in'], 'b-table'), hall(done, 'b-table')]).toMatchObject([{ sun: -1, flags: '' }, { sun: 0, flags: '' }, { sun: 8, flags: '5.2,9.2,11.3,10.3' }]);
    expect([hall([], 'b-hive'), hall(['sun-in'], 'b-hive'), hall(done, 'b-hive')]).toMatchObject([{ dance: false, done: false }, { dance: true, done: false }, { dance: false, done: true }]);
    expect([wax([]), wax(done)]).toEqual(['waxDoor', 'openWaxDoor']);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // another sunflower cannot sleep in another game
    const spots = new Set(Array.from({ length: 60 }, (_, n) => [awake([], n * 7919).i, awake([], n * 7919).j].join()));
    expect(spots.size).toBe(POTS.length);
  });
});
