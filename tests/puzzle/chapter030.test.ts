/** CHAPTER-030: the way through it, and who meddles with whom in the variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_030 as C } from '../../shared/content/chapters/chapter-030';
import { COLS, LAMPS, TOUCHES, answerOf, burning, follows, luck, oneWay, switched, switchers } from '../../shared/content/chapters/chapter-030/board';
import { MASTER, POSTS, layout030 } from '../../shared/content/chapters/chapter-030/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'reel,carpet,snail,duck,balloon';
const ALL = LAMPS.map((_, n) => n);

/** Every set of lamps somebody could touch. */
const SETS = Array.from({ length: 1 << LAMPS.length }, (_, m) => ALL.filter((n) => (m >> n) & 1));

describe('chapter-030', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-lamp' },
      { type: 'use', item: 'item-wing-nut', iid: 'b-board' },
      { type: 'activate', iid: 'a-book' },
      { type: 'activate', iid: 'c-book' },
      { type: 'submit', puzzle: 'pz-lamps', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the five touches only, and not while the lamps get no air', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-lamps', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-lamp' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-wing-nut', iid: 'b-board' }, 0).state;
    expect(s.reveals['rv-moods']).toEqual({ moods: layout030(0).moods });
    for (const x of ['reel,carpet,snail,duck', 'reel,carpet,boat,snail,duck,balloon', 'carpet,boat,bee,mirror,bottle', LAMPS.join()]) expect(submit(x, s), x).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('switches a lamp and those it meddles with, whatever the order, and twice is not at all', () => {
    const moods = layout030(0).moods;
    const reel = switched(moods.pokes, 0);
    expect(reel).toEqual([0, 2, 5]);
    // the reel and the boat burnt, the mirror did not
    expect([burning(moods, []), burning(moods, [0])]).toEqual([[0, 2, 6], [5, 6]]);
    expect(burning(moods, [0, 0])).toEqual(burning(moods, []));
    expect(burning(moods, [8, 4, 0])).toEqual(burning(moods, [0, 4, 8]));
    expect(burning(moods, [0, 1, 4, 6, 8])).toEqual(ALL);
    expect(answerOf([8, 0, 6, 1, 4])).toBe(ANSWER);
    expect(LAMPS.length % COLS).toBe(0);
  });

  it('can be lit in every variant, in one way, and the notebooks say how', () => {
    const [starts, nuts, firsts] = [new Set<number>(), new Set<number>(), new Set<string>()];
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { moods, touch, first, pages, nut } = layout030(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.puzzles['pz-lamps'].answer).toBe(answerOf(touch));
      expect(secrets.reveals['rv-moods']).toEqual({ moods });
      // one of all 512 ways, and it takes exactly the five touches there are
      expect(SETS.filter((set) => burning(moods, set).length === LAMPS.length)).toEqual([touch]);
      expect(touch).toHaveLength(TOUCHES);
      expect(oneWay(moods.pokes)).toBe(true);
      // one or two others each, never itself; and no lamp is everybody's darling
      for (const [k, list] of moods.pokes.entries()) {
        expect(list.length === 1 || list.length === 2).toBe(true);
        expect(new Set([k, ...list]).size).toBe(list.length + 1);
      }
      expect(Math.max(...switchers(moods.pokes).map((by) => by.length))).toBeLessThan(4);
      expect(moods.lit.length > 2 && moods.lit.length < 7).toBe(true);
      // from the one lamp of the last hint all the others follow, from none nothing does
      expect([follows(moods.pokes, [first]).size, follows(moods.pokes, []).size]).toEqual([LAMPS.length, 0]);
      expect(vars).toMatchObject({ first: `@ch030.lamp.${LAMPS[first]}`, must: `@ch030.must.${touch.includes(first) ? 'yes' : 'no'}`, lit: `${moods.lit.length}` });
      expect(luck(moods)).toBeLessThan(0.02);
      // the texts say the same: who is written about, by whom, and with whom that lamp meddles
      expect([...pages].sort()).toEqual(ALL);
      pages.forEach((lamp, k) => {
        const [one, two] = moods.pokes[lamp].map((x) => `@ch030.lamp.${LAMPS[x]}`);
        expect([vars![`lamp${k + 1}`], vars![`mood${k + 1}`]]).toEqual([`@ch030.lamp.${LAMPS[lamp]}`, `@ch030.${k < MASTER ? 'mood' : 'says'}.${LAMPS[lamp]}`]);
        expect([vars![`one${k + 1}`], vars![`and${k + 1}`], vars![`two${k + 1}`]]).toEqual([one, two ? ', ' : '', two ?? '']);
      });
      expect([1, 2, 3, 4, 5].map((k) => vars![`touch${k}`])).toEqual(touch.map((x) => `@ch030.lamp.${LAMPS[x]}`));
      starts.add(moods.lit.length);
      nuts.add(nut);
      firsts.add(`${first}`);
    }
    expect([starts.size, nuts.size, firsts.size]).toEqual([4, POSTS.length, LAMPS.length]);
  });

  it('shows what happened: the wing nut, the cabinet, the door that was ajar, the thirtieth lamp', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const item = (flags: string[], x: number, y: number, iid: string, variant = 0) => room(flags, x, y, variant).items.find((i) => i.p.iid === iid)!;
    const awake = ['nut-found', 'lamps-awake'];
    const lit = [...awake, 'lamps-lit'];
    const board = (flags: string[]) => item(flags, 1, 1, 'b-board').p;
    expect([board([]), board(awake), board(lit)]).toMatchObject([{ air: false, lit: '' }, { air: true, lit: '0,2,6' }, { air: true, lit: ALL.join() }]);
    expect([room(awake, 1, 1).ne, room(lit, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    const front = (flags: string[]) => room(flags, 1, 1).art!.find((a) => a.p?.iid === 'b-door')!.asset;
    expect([front(awake), front(lit)]).toEqual(['shopDoorAjar', 'shopDoorOpen']);
    const night = (flags: string[]) => [[1, 1], [0, 1], [2, 1], [1, 2]].map(([x, y]) => room(flags, x, y).gloom?.level ?? 0);
    expect([night([]), night(awake), night(lit)]).toEqual([[0.7, 0.7, 0.7, 0.7], [0.7, 0.7, 0.7, 0.7], [0, 0, 0, 0]]);
    expect([room(lit, 1, 0).gloom?.level, room([...lit, 'lamp-30'], 1, 0).gloom?.level]).toEqual([0.32, 0.1]);
    expect([item(lit, 1, 0, 'e-lamps').p.n, item([...lit, 'lamp-30'], 1, 0, 'e-lamps').p.n]).toEqual([29, 30]);
    expect([item(lit, 1, 0, 'e-tea').p.empty, item([...lit, 'tea-drunk'], 1, 0, 'e-tea').p.empty]).toEqual([false, true]);
    // one lamp of the five wears the wing nut, and only until it is found
    for (let n = 0; n < 60; n++) {
      const v = n * 7919;
      const lamp = item([], 1, 2, 'd-lamp', v);
      expect([lamp.i, lamp.j]).toEqual([POSTS[layout030(v).nut].i, POSTS[layout030(v).nut].j]);
      expect(room([], 1, 2, v).items.filter((i) => i.p.nut)).toEqual([lamp]);
      expect(room(['nut-found'], 1, 2, v).items.some((i) => i.p.nut)).toBe(false);
    }
  });
});
