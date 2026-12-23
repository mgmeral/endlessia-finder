/** CHAPTER-013: the way through it, and the glass plates of its variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_013 as C } from '../../shared/content/chapters/chapter-013';
import { CORNERS, PLATES } from '../../shared/content/chapters/chapter-013/content';
import { layout013 } from '../../shared/content/chapters/chapter-013/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'off,ne,off,sw,off,nw';

describe('chapter-013', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'a-black-sheet' },
      { type: 'use', item: 'item-cloth', iid: 'b-window' },
      { type: 'activate', iid: 'a-table' },
      { type: 'activate', iid: 'c-diary' },
      { type: 'activate', iid: 'd-register' },
      { type: 'submit', puzzle: 'pz-plates', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('throws no picture on the wall in daylight, and only the whole door opens', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-plates', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'a-black-sheet' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-cloth', iid: 'b-window' }, 0).state;
    // the right plates turned the other way round, and a plate too few
    expect(submit('off,se,off,sw,off,nw', s)).toBe('wrong');
    expect(submit('off,ne,off,sw,off,off', s)).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('every game: the table, the diary and the register leave three plates, each turned one way', () => {
    for (let n = 1; n <= 300; n++) {
      const v = n * 7919;
      const l = layout013(v);
      // the table: lamp light takes 10 to 30 seconds; the diary: every evening longer than the one before
      const lamp = PLATES.map((p) => p - 1).filter((p) => l.seconds[p] >= 10 && l.seconds[p] <= 30);
      expect(lamp).toHaveLength(3);
      expect(new Set(l.seconds).size).toBe(6);
      const byTime = [...lamp].sort((a, b) => l.seconds[a] - l.seconds[b]);
      const corner = (p: number) => CORNERS[(l.first + byTime.indexOf(p) * (l.right ? 1 : 3)) % 4];
      expect(C.vary(v).secrets.puzzles['pz-plates'].answer).toBe(PLATES.map((p) => (lamp.includes(p - 1) ? corner(p - 1) : 'off')).join());
      // turned like that, the three parts of the door stand upright on top of each other
      expect(lamp.map((p) => l.plates[p].part).sort()).toEqual(['frame', 'leaf', 'light']);
      for (const p of lamp) expect(CORNERS[l.plates[p].turn]).toBe(corner(p));
      // the others fall into the lines of the table too, never between them
      const rest = l.seconds.filter((_, p) => !lamp.includes(p));
      expect(rest.every((t) => t <= 3 || (t >= 4 && t <= 8) || t > 40)).toBe(true);
    }
  });

  it('shows what happened: the pulled sheet, the red room, the picture that became a door', () => {
    const room = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const sheet = (flags: string[]) => room(flags, 0, 1).items.find((i) => i.p.iid === 'a-black-sheet')!.p;
    const plate = (flags: string[]) => room(flags, 1, 1).art.some((a) => a.asset === 'silverDoor');
    const shutter = (flags: string[]) => room(flags, 1, 1).art.find((a) => a.asset === 'leakyShutter')!.p.dark;
    expect([sheet([]).black, sheet([]).off, sheet(['cloth-found']).black, sheet(['cloth-found']).off]).toEqual([true, false, false, true]);
    expect([shutter([]), shutter(['dark'])]).toEqual([false, true]);
    expect(room([], 1, 1).wall.base).not.toBe(room(['dark'], 1, 1).wall.base);
    expect([plate(['dark']), plate(['dark', 'projected'])]).toEqual([true, false]);
    expect(room(['dark'], 1, 1).ne.kind).toBe('wall');
    expect(room(['dark', 'projected'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
