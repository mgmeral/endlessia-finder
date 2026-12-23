/** CHAPTER-006: the way through it, and the ships its variants write into the register. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_006 as C } from '../../shared/content/chapters/chapter-006';
import { LETTERS, callOf } from '../../shared/content/chapters/chapter-006/content';
import { layout006 } from '../../shared/content/chapters/chapter-006/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

/** N U R and the closing flash. */
const CALL = '-...-.-.-';

describe('chapter-006', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'a-log' },
      { type: 'examine', iid: 'd-bulb-crate' },
      { type: 'use', item: 'item-lamp-bulb', iid: 'b-lamp' },
      { type: 'activate', iid: 'a-register' },
      { type: 'activate', iid: 'b-chart' },
      { type: 'activate', iid: 'b-rule' },
      { type: 'submit', puzzle: 'pz-signal', answer: CALL },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('gives no light without the bulb, and no answer to a call that is not closed', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-signal', answer }, 0).outcome;
    expect(submit(CALL)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-bulb-crate' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-lamp-bulb', iid: 'b-lamp' }, 0).state;
    expect(submit(CALL.slice(0, -1), s)).toBe('wrong');
    expect(submit(CALL, s)).toBe('solved');
  });

  it('the chart gives every letter as the lamp takes it, in both languages', () => {
    for (const lang of ['tr', 'en'] as const) {
      const rows = C.text[lang]['ch006.doc.chart.body'].split('\n').filter((l) => l.includes(':'));
      expect(Object.fromEntries(rows.map((l) => [l[0], [...l.slice(2).replaceAll(' ', '')].map((x) => (x === '•' ? '.' : '-')).join('')]))).toEqual(LETTERS);
    }
  });

  it('every game: port and cargo fit one ship only, and no two calls sound the same', () => {
    for (let n = 0; n <= 300; n++) {
      const { ship, ports, cargoes, signs } = layout006(n * 7919);
      const fits = ports.map((p, k) => k).filter((k) => ports[k] === ports[ship] && cargoes[k] === cargoes[ship]);
      expect(fits).toEqual([ship]);
      expect(ports.filter((p) => p === ports[ship])).toHaveLength(2);
      expect(cargoes.filter((c) => c === cargoes[ship])).toHaveLength(2);
      expect(new Set(signs.map(callOf)).size).toBe(5);
      expect(C.vary(n * 7919).secrets.puzzles['pz-signal'].answer).toBe(callOf(signs[ship]));
    }
  });

  it('opens the rock and lights the lamp once the call is answered', () => {
    const at = (x: number, y: number, flags: string[]) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const lamp = (flags: string[]) => at(1, 0, flags).items.find((i) => i.kind === 'lensLamp')!.p;
    expect(lamp([])).toMatchObject({ bulb: false, lit: false });
    expect(lamp(['bulb-fitted'])).toMatchObject({ bulb: true, lit: false });
    expect(lamp(['bulb-fitted', 'rock-open'])).toMatchObject({ bulb: true, lit: true });
    expect(at(0, 1, []).ne.kind).toBe('wall');
    expect(at(0, 1, ['rock-open']).ne).toEqual({ kind: 'door', door: 56 });
  });
});
