/** CHAPTER-023: the way through it, and the one order of the gates in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_023 as C } from '../../shared/content/chapters/chapter-023';
import { EDGE, FISH, POOLS, after, chartOk, flows, logOk, orders, type Stairs } from '../../shared/content/chapters/chapter-023/board';
import { NIGHTS } from '../../shared/content/chapters/chapter-023/nights';
import { BOOTS, layout023, night } from '../../shared/content/chapters/chapter-023/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'd,a,f,c,b,e';

describe('chapter-023', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-frog-boots' },
      { type: 'use', item: 'item-float', iid: 'b-desk' },
      { type: 'activate', iid: 'c-rules' },
      { type: 'activate', iid: 'a-log' },
      { type: 'submit', puzzle: 'pz-pools', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the one order only, and not before the float is in', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-pools', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-frog-boots' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-float', iid: 'b-desk' }, 0).state;
    for (const other of ['a,b,c,d,e,f', 'e,b,c,f,a,d', 'a,d,f,c,b,e']) expect(submit(other, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('knows water: it goes down, it does not run over, and it obeys four limits', () => {
    const [down, out, inn] = [{ id: 'a', from: 3, to: 2, n: 2 }, { id: 'b', from: 1, to: 0, n: 3 }, { id: 'c', from: 5, to: 4, n: 6 }];
    expect([after([3, 2, 4, 1], down), after([3, 2, 4, 1], out), after([3, 2, 4, 1], inn)]).toEqual([[3, 4, 2, 1], [0, 2, 4, 1], [3, 2, 4, 7]]);
    expect([flows([0, 8, 3, 3]), flows([-1, 3, 3, 3]), flows([3, 9, 3, 3])]).toEqual([true, false, false]);
    const limits = { line: 5, boat: { pool: 1, needs: 2 }, heron: { pool: 2, knees: 3 } };
    expect([chartOk([5, 3, 1, 4], limits), chartOk([6, 3, 1, 4], limits), chartOk([5, 3, 0, 4], limits)]).toEqual([true, false, false]);
    expect([logOk([2, 3, 1, 1], limits), logOk([1, 3, 1, 1], limits), logOk([2, 4, 1, 1], limits)]).toEqual([true, false, false]);
    expect(orders({ levels: [3, 2, 4, 1], gates: [down, out, inn] }, () => true).ways).toHaveLength(6);
  });

  it('every game: the two papers together leave one order, one paper leaves more', () => {
    expect(new Set(NIGHTS).size).toBe(NIGHTS.length);
    for (const line of NIGHTS) {
      const { stairs, limits, order } = night(line, [...'abcdef']);
      const [chart, log] = [(w: readonly number[]) => chartOk(w, limits), (w: readonly number[]) => logOk(w, limits)];
      expect(orders(stairs, (w) => chart(w) && log(w)).ways, line).toEqual([order]);
      for (const one of [chart, log]) expect(orders(stairs, one).ways.length, line).toBeGreaterThan(1);
    }
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const { stairs, limits, order } = layout023(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.reveals!['rv-pools'] as Stairs).toEqual(stairs);
      expect(secrets.puzzles['pz-pools'].answer).toBe(order.join());
      expect(stairs.gates.map((g) => g.id).join('')).toBe('abcdef');
      for (const g of stairs.gates) expect(g.from).toBeGreaterThan(g.to);
      // the night starts well and ends level
      const end = order.reduce((w, id) => after(w, stairs.gates.find((g) => g.id === id)!), stairs.levels);
      expect(chartOk(stairs.levels, limits) && logOk(stairs.levels, limits)).toBe(true);
      expect([end.length, new Set(end).size]).toEqual([POOLS, 1]);
      expect([limits.line < EDGE, limits.boat.needs > FISH, limits.boat.pool !== limits.heron.pool]).toEqual([true, true, true]);
      expect(vars).toMatchObject({ line: `${limits.line}`, boat: `${limits.boat.pool}`, heron: `${limits.heron.pool}`, first: order[0].toUpperCase() });
    }
  });

  it('shows what happened: the boots, the desk, the pools, the water door', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const boots = (flags: string[], variant = 0) => room(flags, 1, 2, variant).items.find((i) => i.p.iid === 'd-frog-boots')!;
    const hall = (flags: string[], iid: string) => room(flags, 1, 1).items.find((i) => i.p.iid === iid)!.p;
    const gates = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.p.iid === 'b-gates')!.asset;
    const done = ['float-found', 'float-in', 'pools-level'];
    expect([boots([]).p, boots(['float-found']).p]).toMatchObject([{ frog: true, float: true }, { frog: true, float: false }]);
    expect([hall([], 'b-desk'), hall(['float-in'], 'b-desk'), hall(done, 'b-desk')]).toMatchObject([{ float: false, done: false }, { float: true, done: false }, { float: true, done: true }]);
    expect([hall([], 'b-pools'), hall(done, 'b-pools')]).toMatchObject([{ levels: '3,2,2,4', boat: 1, heron: 2 }, { levels: '3,3,3,3', boat: 0, heron: 2 }]);
    expect([gates([]), gates(done)]).toEqual(['waterDoor', 'openWaterDoor']);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the frog sits in other boots in another game
    const spots = new Set(Array.from({ length: 60 }, (_, n) => [boots([], n * 7919).i, boots([], n * 7919).j].join()));
    expect(spots.size).toBe(BOOTS.length);
  });
});
