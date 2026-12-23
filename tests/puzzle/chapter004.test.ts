/** CHAPTER-004: the way through it, and the time its variants put on the clock. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_004 as C } from '../../shared/content/chapters/chapter-004';
import { TRAINS, layout004 } from '../../shared/content/chapters/chapter-004/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const minuteOf = (answer: string) => answer.split(',').map(Number).reduce((h, m) => h * 60 + m);

describe('chapter-004', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'd-log' },
      { type: 'examine', iid: 'c-roped-suitcase' },
      { type: 'use', item: 'item-winding-key', iid: 'a-clock' },
      { type: 'examine', iid: 'b-book' },
      { type: 'activate', iid: 'a-board' },
      { type: 'submit', puzzle: 'pz-clock', answer: '9,55' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('takes no time before the clock is wound, and not the time of the board after it', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-clock', answer }, 0).outcome;
    expect(submit('9,55')).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'c-roped-suitcase' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-winding-key', iid: 'a-clock' }, 0).state;
    expect(submit('9,30', s)).toBe('wrong');
    expect(submit('9,55', s)).toBe('solved');
  });

  it('every game: due time plus delay, a time the clock can show and no other train gives', () => {
    for (let n = 1; n <= 300; n++) {
      const { train, late } = layout004(n * 7919);
      const answer = C.vary(n * 7919).secrets.puzzles['pz-clock'].answer!;
      expect(minuteOf(answer)).toBe(train[1] + late);
      const clock = C.content.puzzles.find((p) => p.id === 'pz-clock')!.controls!;
      answer.split(',').forEach((v, k) => expect(clock[k].options).toContain(v));
      expect(TRAINS.map((t) => t[1])).not.toContain(train[1] + late);
    }
  });

  it('lists the trains in the document as the map draws them, and opens the shutter with the clock', () => {
    for (const lang of ['tr', 'en'] as const) {
      const body = C.text[lang]['ch004.doc.timetable.body'];
      for (const [id, at] of TRAINS) expect(body).toContain(`${Math.floor(at / 60)}${lang === 'tr' ? '.' : ':'}${String(at % 60).padStart(2, '0')} — ${C.text[lang][`ch004.dest.${id}`]}`);
    }
    const hall = (flags: string[]) => C.cells({ flags, reveals: {} }).find((c) => c.x === 1 && c.y === 1)!;
    expect(hall([]).nw.kind).toBe('wall');
    expect(hall(['clock-set']).nw).toEqual({ kind: 'door', door: 56 });
    expect(hall(['clock-set']).art.some((a) => a.asset === 'rollerShutter')).toBe(false);
  });
});
