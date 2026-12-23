/** CHAPTER-014: the way through it, and the missing name of its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_014 as C } from '../../shared/content/chapters/chapter-014';
import { LETTERS } from '../../shared/content/chapters/chapter-014/content';
import { NARROW, STARS, WIDE, layout014 } from '../../shared/content/chapters/chapter-014/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'T,H,U,B,A,N';

describe('chapter-014', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-open-drawer' },
      { type: 'use', item: 'item-stick', iid: 'b-press' },
      { type: 'activate', iid: 'a-widths' },
      { type: 'activate', iid: 'c-notebook' },
      { type: 'activate', iid: 'd-log' },
      { type: 'submit', puzzle: 'pz-headline', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('takes no letter without the composing stick, and prints only the name that fits', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-headline', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-open-drawer' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-stick', iid: 'b-press' }, 0).state;
    // as wide as the gap, but with the broken letter; then too short, too long, and half a name
    for (const name of ['RUKBAT', 'SHAULA', 'KOCHAB', 'THUB']) expect(submit([...name].join(), s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('has every star of its list in the case of letters, and room for it in the composing stick', () => {
    for (const name of STARS) {
      expect([...name].every((x) => LETTERS.includes(x)), name).toBe(true);
      expect(name.length).toBeLessThanOrEqual(9);
    }
    expect([...NARROW, ...WIDE].every((x) => LETTERS.includes(x))).toBe(true);
  });

  it('every game: the rule, the notebook and the log leave one name', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout014(v);
      const vars = C.vary(v).vars!;
      expect(new Set(l.names).size).toBe(6);
      // worked out from what is written in the documents only
      const names = [1, 2, 3, 4, 5, 6].map((k) => vars[`n${k}`]);
      const width = (name: string) => [...name].reduce((sum, x) => sum + Number([...'EFLST'].includes(x) ? vars.narrow : [...'GMO'].includes(x) ? vars.wide : vars.middle), 0);
      const gap = Number(vars.total) - Number(vars.used);
      const whole = names.filter((x) => !x.includes(vars.broken));
      expect(whole).toHaveLength(3);
      expect(whole.filter((x) => width(x) === gap)).toEqual([l.word]);
      expect(C.vary(v).secrets.puzzles['pz-headline'].answer).toBe([...l.word].join());
      // whoever forgets the broken letter finds more than one
      expect(names.filter((x) => width(x) === gap).length).toBeGreaterThan(1);
      // the line is longer than the name, by more than a word
      expect(l.used).toBeGreaterThan(20);
    }
  });

  it('shows what happened: the empty drawer, the stick on the press, the page that became a door', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const drawer = (flags: string[]) => room(flags, 0, 1).items.find((i) => i.p.iid === 'a-open-drawer')!.p;
    const press = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.p.iid === 'b-press')!.p;
    const page = (flags: string[]) => room(flags, 1, 1).art.some((a) => a.asset === 'frontPage');
    expect([drawer([]).stick, drawer(['stick-found']).stick, drawer(['stick-found']).open]).toEqual([true, false, true]);
    expect([press([]).stick, press(['stick-set']).stick, press(['stick-set', 'printed']).printed]).toEqual([false, true, true]);
    expect([page([]), page(['printed'])]).toEqual([true, false]);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(['printed'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
