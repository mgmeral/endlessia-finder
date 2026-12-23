/** CHAPTER-011: the way through it, and the calls its variants put on the board. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_011 as C } from '../../shared/content/chapters/chapter-011';
import { LINES, SUBS } from '../../shared/content/chapters/chapter-011/content';
import { layout011 } from '../../shared/content/chapters/chapter-011/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

describe('chapter-011', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'c-cord-basket' },
      { type: 'use', item: 'item-cord', iid: 'b-board' },
      { type: 'activate', iid: 'b-log' },
      { type: 'activate', iid: 'a-directory' },
      { type: 'activate', iid: 'd-faults' },
      { type: 'submit', puzzle: 'pz-cords', answer: '27,44,58,31,63' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('needs all five cords, and the numbers of the old directory do not connect', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-cords', answer }, 0).outcome;
    expect(submit('27,44,58,31,63')).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'c-cord-basket' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-cord', iid: 'b-board' }, 0).state;
    expect(submit('27,58,44,31,63', s)).toBe('wrong');
    expect(submit('27,44,58,31,63', s)).toBe('solved');
  });

  it('every game: the log, the notice and the fault book leave one number for each line', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout011(v);
      // what the player reads: four entries of the log, the two that sleep, the printed numbers, the exchange
      const read = l.calls.map((s, k) => (k === l.stain ? null : s));
      const left = SUBS.filter((s) => !read.includes(s) && !l.asleep.includes(s));
      expect(left).toHaveLength(1);
      const [x, y] = l.swap;
      expect(x).not.toBe(y);
      const now = { ...l.book, [x]: l.book[y], [y]: l.book[x] };
      const answer = read.map((s) => now[s ?? left[0]]).join();
      expect(C.vary(v).secrets.puzzles['pz-cords'].answer).toBe(answer);
      expect(l.calls.map((s) => l.book[s]).join()).not.toBe(answer);
    }
  });

  it('shows what happened: the missing cord, the basket, the booth that was a door', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const board = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.p.iid === 'b-board')!.p;
    const plug = (flags: string[]) => room(flags, 2, 1).items.filter((i) => i.p.plug).length;
    const booth = (flags: string[]) => room(flags, 1, 1).art.some((a) => a.asset === 'cabinEleven');
    expect(board([]).gap).toBe(LINES.indexOf('theatre'));
    expect(board(['cord-found', 'cords-complete']).gap).toBe(-1);
    expect([plug([]), plug(['cord-found'])]).toEqual([1, 0]);
    expect([booth([]), booth(['connected'])]).toEqual([true, false]);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(['connected'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
