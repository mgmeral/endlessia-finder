/** CHAPTER-005: the way through it, and the places its variants give the puppets. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_005 as C } from '../../shared/content/chapters/chapter-005';
import { CAST } from '../../shared/content/chapters/chapter-005/content';
import { layout005 } from '../../shared/content/chapters/chapter-005/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

/** Every order of the five puppets. */
const orders = (left: string[]): string[][] => (left.length ? left.flatMap((p) => orders(left.filter((x) => x !== p)).map((rest) => [p, ...rest])) : [[]]);

describe('chapter-005', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'a-manager' },
      { type: 'examine', iid: 'c-string-box' },
      { type: 'use', item: 'item-lost-puppet', iid: 'b-rack' },
      { type: 'activate', iid: 'b-play' },
      { type: 'submit', puzzle: 'pz-stage', answer: 'fox,king,moon,fisher,bird' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('cannot be set while a puppet is missing, nor in the order of the programme', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-stage', answer }, 0).outcome;
    expect(submit('fox,king,moon,fisher,bird')).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'c-string-box' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-lost-puppet', iid: 'b-rack' }, 0).state;
    expect(submit(CAST.join(), s)).toBe('wrong');
    expect(submit('fox,king,moon,fisher,bird', s)).toBe('solved');
  });

  it('every game: the play and the short string leave one order only', () => {
    for (let n = 1; n <= 300; n++) {
      const [p1, p2, p3, p4, p5] = layout005(n * 7919).order;
      const fits = orders(CAST).filter((o) => {
        const at = (p: string) => o.indexOf(p);
        const pair = at(p1) < 2 === at(p2) < 2 && at(p2) === at(p1) + 1;
        return at(p3) === 2 && pair && (at(p5) === 0 || at(p5) === 4) && Math.abs(at(p4) - at(p5)) === 1;
      });
      expect(fits).toHaveLength(2); // the play alone does not say on which side
      expect(fits.filter((o) => o[0] === p1)).toEqual([[p1, p2, p3, p4, p5]]);
      expect(C.vary(n * 7919).secrets.puzzles['pz-stage'].answer).toBe([p1, p2, p3, p4, p5].join());
    }
  });

  it('shows the puppets where they are: one missing, all on the rack, all on the stage', () => {
    const room = (flags: string[]) => C.cells({ flags, reveals: {} }).find((c) => c.x === 1 && c.y === 1)!;
    const rack = (flags: string[]) => room(flags).items.find((i) => i.kind === 'puppetRack')!.p.who;
    const stage = (flags: string[]) => room(flags).items.filter((i) => i.kind === 'puppet').map((i) => i.p.who);
    expect(rack([])).toBe('king,fisher,fox,bird');
    expect(rack(['cast-complete'])).toBe(CAST.join());
    expect(stage(['cast-complete'])).toEqual([]);
    expect(rack(['cast-complete', 'stage-set'])).toBe('');
    expect(stage(['cast-complete', 'stage-set'])).toEqual(['fox', 'king', 'moon', 'fisher', 'bird']);
    expect(room([]).ne.kind).toBe('wall');
    expect(room(['stage-set']).ne).toEqual({ kind: 'door', door: 56 });
  });
});
