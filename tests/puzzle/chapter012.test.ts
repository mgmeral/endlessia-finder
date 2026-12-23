/** CHAPTER-012: the way through it, and the peals of its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_012 as C } from '../../shared/content/chapters/chapter-012';
import { BELLS } from '../../shared/content/chapters/chapter-012/content';
import { layout012 } from '../../shared/content/chapters/chapter-012/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const PEAL = 'bread,wedding,wedding,wedding,fire,fire,fire,fire,storm,storm';

describe('chapter-012', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-sand-box' },
      { type: 'use', item: 'item-clapper', iid: 'c-mute-bell' },
      { type: 'activate', iid: 'a-calls' },
      { type: 'activate', iid: 'b-book' },
      { type: 'activate', iid: 'd-casting' },
      { type: 'submit', puzzle: 'pz-bells', answer: PEAL },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('needs all four bells, and the old weights ring them in the wrong order', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-bells', answer }, 0).outcome;
    expect(submit(PEAL)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-sand-box' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-clapper', iid: 'c-mute-bell' }, 0).state;
    // by the weights of 1871 the Wedding Bell would come after the Fire Bell
    expect(submit('bread,fire,fire,fire,fire,wedding,wedding,wedding,storm,storm', s)).toBe('wrong');
    expect(submit('bread,wedding,fire,storm', s)).toBe('wrong');
    expect(submit(PEAL, s)).toBe('solved');
  });

  it('every game: the board, the book and the casting book leave one peal', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout012(v);
      // what the player reads: three numbers and the ten strokes, the weights and the bell that lost some
      const seen = BELLS.filter((b) => b !== l.rust).map((b) => l.count[b]);
      const hidden = 10 - seen.reduce((a, b) => a + b, 0);
      expect(new Set([...seen, hidden]).size).toBe(4);
      expect(hidden).toBeGreaterThan(0);
      const now = (b: string) => l.cast[b] - (b === l.again ? l.less : 0);
      const by = (w: (b: string) => number) => [...BELLS].sort((a, b) => (l.up ? w(a) - w(b) : w(b) - w(a)));
      const peal = by(now).flatMap((b) => Array<string>(b === l.rust ? hidden : l.count[b]).fill(b)).join();
      expect(C.vary(v).secrets.puzzles['pz-bells'].answer).toBe(peal);
      // no two weigh the same, and the old weights would give another order
      expect(new Set(BELLS.map(now)).size).toBe(4);
      expect(new Set(BELLS.map((b) => l.cast[b])).size).toBe(4);
      expect(by((b) => l.cast[b]).join()).not.toBe(by(now).join());
      // the bells in the tower are drawn as heavy as they are today
      expect([...BELLS].sort((a, b) => now(b) - now(a))).toEqual(l.order);
    }
  });

  it('shows what happened: the bell without a clapper, the box of sand, the oak door', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const mute = (flags: string[]) => room(flags, 2, 1).items.filter((i) => i.p.mute).map((i) => i.p.v);
    const box = (flags: string[]) => room(flags, 1, 2).items.find((i) => i.p.iid === 'd-sand-box')!.p;
    const oak = (flags: string[]) => room(flags, 1, 1).art.some((a) => a.asset === 'bellDoor');
    expect([mute([]), mute(['bells-complete'])]).toEqual([['fire'], []]);
    expect([box([]).ring, box(['clapper-found']).ring, box(['clapper-found']).dent]).toEqual([true, false, true]);
    expect([oak([]), oak(['pealed'])]).toEqual([true, false]);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(['pealed'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
