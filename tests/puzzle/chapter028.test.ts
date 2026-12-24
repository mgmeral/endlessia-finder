/** CHAPTER-028: the way through it, and the prescription and its three vessels in the variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_028 as C } from '../../shared/content/chapters/chapter-028';
import { MOST, SYRUPS, VESSELS, full, measures, pour, type Spoons } from '../../shared/content/chapters/chapter-028/board';
import { CHESTS, HERBS, fair, layout028 } from '../../shared/content/chapters/chapter-028/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'owl,13';

describe('chapter-028', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-chest' },
      { type: 'use', item: 'item-reading-glasses', iid: 'b-scrip' },
      { type: 'activate', iid: 'b-scrip' },
      { type: 'activate', iid: 'a-chart' },
      { type: 'activate', iid: 'c-book' },
      { type: 'submit', puzzle: 'pz-syrup', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the right syrup and all its spoons only, and not while nobody can read the doctor', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-syrup', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-chest' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-reading-glasses', iid: 'b-scrip' }, 0).state;
    expect(s.reveals['rv-vessels']).toEqual({ caps: layout028(0).caps });
    // 12: whoever forgets the carpet; 4 and 3: one day, with and without it
    for (const x of ['owl,12', 'owl,4', 'owl,3', ...SYRUPS.filter((y) => y !== 'owl').map((y) => `${y},13`)]) expect(submit(x, s), x).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('pours until one vessel is empty or the other is full', () => {
    const caps: Spoons = [8, 5, 3];
    expect(pour(caps, full(caps), [0, 1])).toEqual([3, 5, 0]);
    expect(pour(caps, [3, 5, 0], [1, 2])).toEqual([3, 2, 3]);
    expect(pour(caps, [3, 2, 3], [2, 0])).toEqual([6, 2, 0]);
    // the old riddle: half of eight takes six pours
    expect(measures(caps).get(4)).toHaveLength(6);
    // six, four and two never make an odd number
    expect([...measures([6, 4, 2]).keys()].some((n) => n % 2)).toBe(false);
  });

  it('can be measured in every variant, but not without some thinking', () => {
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { herbs, glasses, syrup, caps, morning, evening, days, dose, way } = layout028(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.puzzles['pz-syrup'].answer).toBe(`${syrup},${dose}`);
      expect(secrets.reveals['rv-vessels']).toEqual({ caps });
      expect(dose).toBe((morning + evening) * days + 1);
      expect(fair({ caps, dose }), `${v}`).toBe(true);
      expect(caps[0] <= MOST && caps[0] > caps[1] && caps[1] > caps[2] && caps[2] > 1).toBe(true);
      // the vessels again, as the book tells them, and the way of the strongest hint
      const [a, b] = [Number(vars!.a), Number(vars!.a) - Number(vars!.ab)];
      expect([a, b, b - Number(vars!.bc)]).toEqual([...caps]);
      const steps = vars!.way.split(', ').map((x) => x.split(' → ').map((y) => VESSELS.indexOf(y.toLowerCase() as 'a')) as [number, number]);
      expect(steps).toEqual(way.map((x) => [...x]));
      expect(steps.reduce<Spoons>((now, x) => pour(caps, now, x), full(caps))).toContain(dose);
      expect(vars).toMatchObject({ herb: `@ch028.herb.${herbs[glasses]}`, cough: `@ch028.cough.${syrup}`, plain: `${dose - 1}` });
      expect([...herbs].sort()).toEqual([...HERBS].sort());
    }
  });

  it('shows what happened: the glasses, the bottle that waits, the wall of drawers, the lamp the player lit', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const item = (flags: string[], x: number, y: number, iid: string, variant = 0) => room(flags, x, y, variant).items.find((i) => i.p.iid === iid)!;
    const clear = ['glasses-found', 'scrip-clear'];
    const given = [...clear, 'syrup-given'];
    expect([item([], 1, 2, 'd-chest').p.open, item(clear, 1, 2, 'd-chest').p.open]).toEqual([false, true]);
    expect([item([], 1, 1, 'b-scrip').p.clear, item(clear, 1, 1, 'b-scrip').p.clear]).toEqual([false, true]);
    expect([[], clear, given].map((f) => item(f, 1, 1, 'b-counter').p)).toMatchObject([{ ready: false, done: false }, { ready: true, done: false }, { ready: false, done: true }]);
    expect([room(clear, 1, 1).ne, room(given, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    const dark = (flags: string[]) => [[1, 1], [0, 1], [2, 1], [1, 2]].map(([x, y]) => room(flags, x, y).gloom?.level ?? 0);
    expect([dark([]), dark(clear), dark(given)]).toEqual([[0.7, 0.7, 0.7, 0.7], [0.7, 0.7, 0.7, 0.7], [0, 0, 0, 0]]);
    expect([room(given, 1, 0).gloom?.level, room([...given, 'lamp-28'], 1, 0).gloom]).toEqual([0.45, undefined]);
    expect([item(given, 1, 0, 'e-lamps').p.n, item([...given, 'lamp-28'], 1, 0, 'e-lamps').p.n]).toEqual([27, 28]);
    // the chest with the glasses carries the herb the note asks for, wherever it stands
    const spots = new Set<string>();
    for (let n = 0; n < 60; n++) {
      const { herbs, glasses } = layout028(n * 7919);
      const chest = item([], 1, 2, 'd-chest', n * 7919);
      spots.add([chest.i, chest.j].join());
      expect([chest.i, chest.j, chest.p.herb]).toEqual([CHESTS[glasses].i, CHESTS[glasses].j, herbs[glasses]]);
    }
    expect(spots.size).toBe(CHESTS.length);
  });
});
