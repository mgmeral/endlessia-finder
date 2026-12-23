/** CHAPTER-016: the way through it, and the one way to put the window together in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_016 as C } from '../../shared/content/chapters/chapter-016';
import { ANGLE, BESIDE, NARROW, NARROW_AT, WIDE, WIDE_AT, mirrored } from '../../shared/content/chapters/chapter-016/board';
import { CRATES, layout016 } from '../../shared/content/chapters/chapter-016/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'sun,tree,moon,ship,bird,key,fish,leaf';

describe('chapter-016', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-bird-crate' },
      { type: 'use', item: 'item-glass', iid: 'b-table' },
      { type: 'activate', iid: 'c-cartoon' },
      { type: 'activate', iid: 'd-book' },
      { type: 'activate', iid: 'd-lead' },
      { type: 'submit', puzzle: 'pz-window', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens with the eighth glass only, and only for the second window', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-window', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-bird-crate' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-glass', iid: 'b-table' }, 0).state;
    // as in the first window, as seen from outside, and with two narrow ones exchanged
    for (const wrong of ['sun,moon,tree,ship,bird,key,fish,leaf', 'tree,sun,ship,moon,bird,leaf,fish,key', 'sun,tree,moon,ship,key,bird,fish,leaf']) expect(submit(wrong, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('has a ring without gaps: four wide places, a narrow one between every two', () => {
    expect(new Set([...Object.keys(WIDE), ...Object.keys(NARROW)]).size).toBe(14);
    expect([...WIDE_AT, ...NARROW_AT].map((at) => ANGLE[at]).sort((a, b) => a - b)).toEqual([0, 45, 90, 135, 180, 225, 270, 315]);
    NARROW_AT.forEach((at, k) => {
      for (const w of BESIDE[k]) expect([45, 315]).toContain(Math.abs(ANGLE[at] - ANGLE[WIDE_AT[w]]));
    });
    expect([...WIDE_AT, ...NARROW_AT].map(mirrored)).toEqual(['ne', 'nw', 'sw', 'se', 'n', 'w', 's', 'e']);
  });

  it('every game: the drawing, the book and the note leave one window', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout016(v);
      const vars = C.vary(v).vars!;
      expect(l.mine).toBeLessThan(CRATES.length);
      expect(l.narrow).toContain('bird');
      const lies = [...l.table.wide, ...l.table.narrow].map((id) => `@ch016.pane.${id}`);
      // worked out from what is written in the documents only: the drawing, turned round, the two that changed places
      const inside = WIDE_AT.map((at) => vars[`o_${mirrored(at)}`]);
      const second = inside.map((id) => (id === vars.x ? vars.y : id === vars.y ? vars.x : id));
      const between = (wide: string[], k: number) => BESIDE[k].map((w) => wide[w]);
      const told = [1, 2, 3].map((k) => ({ id: vars[`p${k}`], beside: [vars[`a${k}`], vars[`b${k}`]] }));
      const narrow = NARROW_AT.map((_, k) => told.find((t) => t.beside.every((w) => between(second, k).includes(w)))?.id);
      const rest = lies.filter((id) => !second.includes(id) && !narrow.includes(id));
      expect(rest).toHaveLength(1);
      const answer = [...second, ...narrow.map((id) => id ?? rest[0])].map((id) => id!.replace('@ch016.pane.', ''));
      expect(C.vary(v).secrets.puzzles['pz-window'].answer).toBe(answer.join());
      // whoever forgets that two changed places finds a note that does not fit
      expect(told.some((t) => !NARROW_AT.some((_, k) => t.beside.every((w) => between(inside, k).includes(w))))).toBe(true);
    }
  });

  it('shows what happened: the crate without the glass, the full table, the window that stands open', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const crate = (flags: string[]) => room(flags, 0, 1).items.find((i) => i.p.iid === 'a-bird-crate')!.p;
    const table = (flags: string[]) => String(room(flags, 1, 1).items.find((i) => i.p.iid === 'b-table')!.p.panes);
    const arts = (flags: string[]) => room(flags, 1, 1).art.filter((a) => a.p?.iid === 'b-window').map((a) => a.asset);
    expect([crate([]).pane, crate(['glass-found']).pane, crate(['glass-found']).hole]).toEqual([true, undefined, true]);
    expect([table([]).includes('none'), table(['glass-set']).includes('none'), table(['glass-set', 'window-open'])]).toEqual([true, false, '']);
    expect([arts([]), arts(['window-open'])]).toEqual([['roseWindow'], ['roseLeaf']]);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(['window-open'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
