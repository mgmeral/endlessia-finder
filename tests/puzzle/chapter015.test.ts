/** CHAPTER-015: the way through it, and the one open way over the switches in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_015 as C } from '../../shared/content/chapters/chapter-015';
import { RUNS, STRETCHES, SWITCHES, TRACKS, run } from '../../shared/content/chapters/chapter-015/board';
import { BUCKETS, LINES, answerOf, layout015, waysOpen } from '../../shared/content/chapters/chapter-015/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'straight,straight,crossed,crossed,straight,straight,crossed,straight';

describe('chapter-015', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-handle-bucket' },
      { type: 'use', item: 'item-handle', iid: 'b-levers' },
      { type: 'activate', iid: 'a-map' },
      { type: 'activate', iid: 'd-map' },
      { type: 'activate', iid: 'c-log' },
      { type: 'submit', puzzle: 'pz-points', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('moves no switch without the handle, and calls the train over the open way only', () => {
    const submit = (crossed: string[], s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-points', answer: answerOf(crossed) }, 0).outcome;
    expect(submit(['C', 'D', 'G'])).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-handle-bucket' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-handle', iid: 'b-levers' }, 0).state;
    // over a closed track to the right platform, to the wrong platform, and one switch more than needed
    expect(run(3, ['C']).platform).toBe(2);
    for (const crossed of [['C'], ['C', 'D'], ['C', 'D', 'G', 'H'], []]) expect(submit(crossed, s)).toBe('wrong');
    expect(submit(['C', 'D', 'G'], s)).toBe('solved');
  });

  it('has a board without gaps: every train rolls over numbered tracks, from every siding to every platform', () => {
    expect(SWITCHES.map((s) => s.id)).toEqual([...'ABCDEFGH']);
    for (const s of STRETCHES) expect(s.no.startsWith(String(s.track))).toBe(true);
    for (const r of RUNS) {
      expect(r.passed.length).toBeGreaterThanOrEqual(3);
      for (let k = 1; k < 5; k++) expect(r.over.some((no) => STRETCHES.some((s) => s.no === no && s.track === r.tracks[k] && s.from <= k && k < s.to))).toBe(true);
    }
    for (const a of TRACKS) expect(new Set(RUNS.filter((r) => r.siding === a).map((r) => r.platform)).size).toBe(4);
  });

  it('every game: the two plans and the log leave one way', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout015(v);
      const vars = C.vary(v).vars!;
      expect(new Set(l.old).size).toBe(4);
      expect(l.old.every((x) => LINES.includes(x))).toBe(true);
      expect(l.mine).toBeLessThan(BUCKETS.length);
      // worked out from what is written in the documents only
      const left = [1, 2, 3].map((k) => vars[`n${k}`]);
      const gone = [1, 2, 3, 4].filter((k) => !left.includes(vars[`p${k}`]));
      expect(gone).toEqual([Number(vars.platform)]);
      const flooded = [1, 2, 3].map((k) => vars[`f${k}`]);
      expect(flooded).toContain(vars.dry);
      const closed = [...flooded.filter((x) => x !== vars.dry), vars.torn];
      expect([...closed].sort()).toEqual([1, 2, 3].map((k) => vars[`c${k}`]));
      const ways = RUNS.filter((r) => r.siding === Number(vars.siding) && r.platform === gone[0] && !r.over.some((no) => closed.includes(no)));
      expect(ways).toHaveLength(1);
      expect(ways[0].crossed.join(', ')).toBe(vars.set);
      expect(C.vary(v).secrets.puzzles['pz-points'].answer).toBe(answerOf(ways[0].crossed));
      // whoever forgets the track that was opened again finds none, whoever forgets the last day may find more
      expect(waysOpen(l.way, [...closed, vars.dry])).toHaveLength(0);
      expect(ways[0].crossed.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('shows what happened: the empty bucket, the handle on the board, the train that has come', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const bucket = (flags: string[]) => room(flags, 1, 2).items.find((i) => i.p.iid === 'd-handle-bucket')!.p;
    const board = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.p.iid === 'b-levers')!.p;
    const track = (flags: string[]) => room(flags, 1, 1).art.filter((a) => a.p?.iid === 'b-track').map((a) => !!a.p?.train);
    expect([bucket([]).handle, bucket(['handle-found']).handle, bucket(['handle-found']).hole]).toEqual([true, undefined, true]);
    expect([board([]).handle, board(['handle-set']).handle, board(['handle-set', 'train-here']).done]).toEqual([false, true, true]);
    expect([track([]), track(['train-here'])]).toEqual([[false, false], [true, true]]);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(['train-here'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
