/** CHAPTER-018: the way through it, and the one walk of the duck in its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_018 as C } from '../../shared/content/chapters/chapter-018';
import { COLS, ROWS, STEPS, STONES, onlyWay, walk, type Step, type Town } from '../../shared/content/chapters/chapter-018/board';
import { BEARS, layout018 } from '../../shared/content/chapters/chapter-018/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'go,go,go,left,go,left,go,right,go,right,go,go';
const steps = (answer: string) => answer.split(',') as Step[];

describe('chapter-018', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-key-bear' },
      { type: 'use', item: 'item-duck-key', iid: 'b-town' },
      { type: 'activate', iid: 'd-song' },
      { type: 'activate', iid: 'c-book' },
      { type: 'submit', puzzle: 'pz-duck', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the walk of the song only, and not before the duck is wound up', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-duck', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-key-bear' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-duck-key', iid: 'b-town' }, 0).state;
    // straight to the door past the star; the right way with a turn too few
    for (const wrong of ['go,go,go,left,go,go,right,go', ANSWER.slice(3)]) expect(submit(wrong, s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('walks as the pegs say', () => {
    const { town } = layout018(0);
    expect(walk(town, steps(ANSWER))).toMatchObject({ pressed: ['fish', 'star', 'bell'], end: 'gate' });
    expect(walk(town, steps('go,go,go,go'))).toMatchObject({ end: 'bump', poses: { length: 4 } });
    expect(walk(town, steps('left,right'))).toMatchObject({ end: 'still', pressed: [] });
    // it turns on the spot
    expect(walk(town, ['left']).poses).toEqual([{ cell: town.start, face: 0 }, { cell: town.start, face: 3 }]);
  });

  it('every game: the song and the book leave one row of pegs that fills the drum', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout018(v);
      const { vars: words, secrets } = C.vary(v);
      const vars = Object.fromEntries(Object.entries(words!).map(([k, w]) => [k, w.replace('@ch018.stone.', '')]));
      const { holes, ...town } = secrets.reveals!['rv-town'] as Town & { holes: number };
      expect(l.mine).toBeLessThan(BEARS.length);
      expect(town.plan.map((row) => row.length)).toEqual(Array(ROWS).fill(COLS));
      expect(Object.keys(town.stones)).toHaveLength(5);
      for (const [id, cell] of Object.entries(town.stones)) {
        expect(STONES).toHaveProperty(id);
        expect(town.plan[Math.floor(cell / COLS)][cell % COLS]).toBe('.');
      }
      expect(town.stones).not.toHaveProperty(vars.old);
      // worked out from what is written only: the song, with the new stone for the broken one
      const order = [vars.a, vars.b, vars.c].map((id) => (id === vars.old ? vars.new : id));
      expect(order).toContain(vars.new);
      const way = onlyWay(town, order)!;
      expect(way.join()).toBe(secrets.puzzles['pz-duck'].answer);
      expect([way.length, String(way.length)]).toEqual([holes, vars.n]);
      expect(walk(town, way)).toMatchObject({ pressed: order, end: 'gate' });
      for (const step of STEPS) expect(way).toContain(step);
    }
  });

  it('shows what happened: the bear without its key, the duck in the town and at the end of its walk, the open house', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const bear = (flags: string[]) => room(flags, 0, 1).items.find((i) => i.p.iid === 'a-key-bear')!.p.neck;
    const town = (flags: string[]) => room(flags, 1, 1).items.find((i) => i.kind === 'toyTown')!.p;
    const house = (flags: string[]) => room(flags, 1, 1).items.filter((i) => i.p.iid === 'b-house').map((i) => i.kind);
    const done = ['key-found', 'key-set', 'duck-walks'];
    expect([bear([]), bear(['key-found'])]).toEqual(['key', 'bare']);
    expect([town([]).key, town(['key-set']).key, town(done).key]).toEqual([false, true, undefined]);
    expect(String(town(done).trail).split(';')).toHaveLength(steps(ANSWER).filter((x) => x === 'go').length - 1);
    expect([house([]), house(done)]).toEqual([['dollFront'], ['dollLeaf', 'dollLeaf']]);
    expect(room([], 1, 1).ne.kind).toBe('wall');
    expect(room(done, 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
