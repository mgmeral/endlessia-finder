/** CHAPTER-019: the way through it, and the one order the postmarks allow in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_019 as C } from '../../shared/content/chapters/chapter-019';
import { CITIES, H, R, ROUTE, W, onStamp, onlyOrder, touches, type Mark } from '../../shared/content/chapters/chapter-019/board';
import { BOXES } from '../../shared/content/chapters/chapter-019/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'ship,tower,fish,mountain,bell,flower,tree';
const letterOf = (variant: number) => C.vary(variant).secrets.reveals!['rv-envelope'] as { marks: Mark[]; rack: string[] };

describe('chapter-019', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-ink-box' },
      { type: 'use', item: 'item-ink-pad', iid: 'b-table' },
      { type: 'activate', iid: 'c-guide' },
      { type: 'activate', iid: 'd-circular' },
      { type: 'submit', puzzle: 'pz-letter', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the true order only, and not before there is ink on the stamps', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-letter', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-ink-box' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-ink-pad', iid: 'b-table' }, 0).state;
    // February as it stands there; the city that is not on the envelope
    for (const wrong of ['ship,mountain,tower,fish,bell,flower,tree', ANSWER.replace('fish', 'shell')]) expect(submit(wrong, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('reads the envelope by the rules of the guide', () => {
    const { marks } = letterOf(0);
    expect(onlyOrder(marks, 'mountain')!.join()).toBe(ANSWER);
    // two marks without a date that don't touch leave the order open
    expect(onlyOrder(marks.map((m) => (m.city === 'fish' ? { ...m, y: 130 } : m)), 'mountain')).toBeNull();
  });

  it('every game: the envelope allows one order, and another one without the circular', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const { vars: words, secrets } = C.vary(v);
      const vars = Object.fromEntries(Object.entries(words!).map(([k, w]) => [k, w.replace('@ch019.city.', '')]));
      const { marks, rack } = letterOf(v);
      const { answer } = secrets.puzzles['pz-letter'];
      expect(onlyOrder(marks, vars.slow)?.join()).toBe(answer);
      expect(onlyOrder(marks, null)?.join()).not.toBe(answer);
      expect(new Set(marks.map((m) => m.city)).size).toBe(ROUTE);
      expect([...rack].sort()).toEqual([...marks.map((m) => m.city), vars.lost].sort());
      for (const id of rack) expect(CITIES).toHaveProperty(id);
      expect(marks.filter((m) => !m.date).map((m) => m.city).sort()).toEqual([vars.p, vars.q].sort());
      expect(marks.find((m) => m.city === vars.slow)!.date).not.toBeNull();
      expect(marks.filter(onStamp)).toHaveLength(1);
      // all of it on the paper; marks that touch do so for a reason, and no picture is hidden
      for (const m of marks) {
        expect(Math.min(m.x, m.y, W - m.x, H - m.y)).toBeGreaterThanOrEqual(R);
        for (const o of marks) if (o !== m && touches(m, o)) {
          expect(m.date === null || o.date === null).toBe(true);
          expect(Math.hypot(m.x - o.x, m.y - o.y)).toBeGreaterThan(38);
        }
      }
      expect(new Set(marks.map((m) => m.face)).size).toBe(2);
    }
  });

  it('shows what happened: the flag, the ink, the strip, the wall that rolls apart', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const box = (flags: string[]) => room(flags, 0, 1).items.find((i) => i.p.iid === 'a-ink-box')!.p.flag;
    const table = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.kind === 'markTable')!.p;
    const wall = (flags: string[]) => room(flags, 1, 1).items.filter((i) => i.p.iid === 'b-wall').map((i) => i.kind);
    const done = ['ink-found', 'inked', 'letter-home'];
    expect([box([]), box(['ink-found'])]).toEqual(['up', 'down']);
    expect([table([]), table(['inked']), table(done)]).toMatchObject([{ ink: false, done: false }, { ink: true, done: false }, { ink: true, done: true }]);
    expect([wall([]), wall(done)]).toEqual([['sortWall'], ['sortLeaf', 'sortLeaf']]);
    expect([room([], 1, 1).ne, room(done, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    // the raised flag stands on another box in another game
    const spots = new Set(Array.from({ length: 40 }, (_, n) => room([], 0, 1, n * 7919).items.find((i) => i.p.iid === 'a-ink-box')!.p.v));
    expect(spots.size).toBe(BOXES.length);
  });
});
