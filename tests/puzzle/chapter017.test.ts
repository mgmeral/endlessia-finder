/** CHAPTER-017: the way through it, and the one way to build the gear wall in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_017 as C } from '../../shared/content/chapters/chapter-017';
import { PAIRS, SHAFTS, SIZES, TOOTH, WAYS, against, fitting, spread, stoneTurn } from '../../shared/content/chapters/chapter-017/board';
import { SACKS, layout017 } from '../../shared/content/chapters/chapter-017/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'off,off,10,18,16';

describe('chapter-017', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-gear-sack' },
      { type: 'use', item: 'item-gear', iid: 'b-gears' },
      { type: 'activate', iid: 'c-plan' },
      { type: 'activate', iid: 'd-book' },
      { type: 'submit', puzzle: 'pz-gears', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens with the sixth gear only, and only when the stone turns the right way', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-gears', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-gear-sack' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-gear', iid: 'b-gears' }, 0).state;
    // the short way, both ways at once, two gears exchanged
    for (const wrong of ['12,20,off,off,off', '12,20,10,18,16', 'off,off,18,10,16']) expect(submit(wrong, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('has two ways that turn the stone to two sides', () => {
    expect(PAIRS).toHaveLength(7);
    expect(WAYS.flat().filter((id) => SHAFTS.includes(id)).sort()).toEqual(SHAFTS);
    for (const turn of [1, -1] as const) {
      expect(stoneTurn(turn, 2)).toBe(against(turn));
      expect(stoneTurn(turn, 3)).toBe(turn);
    }
  });

  it('every game: the plan and the book leave one gear for every shaft of one way', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout017(v);
      const vars = C.vary(v).vars!;
      expect(l.mine).toBeLessThan(SACKS.length);
      expect(new Set(l.gears).size).toBe(6);
      expect(l.gears).toContain(Number(vars.m));
      for (const g of l.gears) expect(SIZES).toContain(g);
      // worked out from what is written only: the wheel, the plan, the book, and the rule about neighbours
      const g = [1, 2, 3, 4, 5, 6, 7].map((k) => Number(vars[`g${k}`]));
      const [a, c] = [g[0] - Number(vars.d), g[3] - Number(vars.d)];
      const short = [a, g[1] - a];
      const long = [c, g[4] - c, g[5] - (g[4] - c)];
      expect([short[1] + Number(vars.t), long[2] + Number(vars.t)]).toEqual([g[2], g[6]]);
      for (const x of [...short, ...long]) expect(l.gears).toContain(x);
      // the stone must not turn as it used to; an odd number of gears between keeps the way of the wheel
      const answer = vars.old === vars.water ? [...short, 'off', 'off', 'off'] : ['off', 'off', ...long];
      expect(C.vary(v).secrets.puzzles['pz-gears'].answer).toBe(answer.join());
      expect(answer).toContain(Number(vars.m));
    }
  });

  it('every game: neighbours touch, and no other two gears do', () => {
    for (let n = 0; n <= 100; n++) {
      const { wall } = layout017(n * 7919);
      const { at, w, h } = spread(wall)!;
      const teeth = fitting(wall);
      const ids = Object.keys(teeth);
      ids.forEach((a, k) => {
        expect(Math.min(at[a].x, at[a].y, w - at[a].x, h - at[a].y)).toBeGreaterThanOrEqual(teeth[a] + TOOTH - 1e-6);
        for (const b of ids.slice(k + 1)) {
          const d = Math.hypot(at[a].x - at[b].x, at[a].y - at[b].y) - teeth[a] - teeth[b];
          if (PAIRS.some((p) => p.includes(a) && p.includes(b))) expect(Math.abs(d)).toBeLessThan(0.05);
          else expect(d).toBeGreaterThan(2 * TOOTH);
        }
      });
    }
  });

  it('shows what happened: the empty sack, the gears on the wall, the stone that rolled aside', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const sack = (flags: string[]) => room(flags, 0, 1).items.find((i) => i.p.iid === 'a-gear-sack')!.p;
    const wall = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.asset === 'gearWall')!.p!;
    const stone = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.p.iid === 'b-old-stone')!.i;
    const done = ['gear-found', 'gear-set', 'stone-turns'];
    expect([sack([]).gear, sack(['gear-found']).gear, sack(['gear-found']).hole]).toEqual([true, undefined, true]);
    expect([wall([]).state, wall(['gear-set']).state, wall(done).state, wall(done).on]).toEqual([0, 1, 2, 'CDE']);
    expect(stone(done)).toBeGreaterThan(stone([]) + 20);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(done, 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
