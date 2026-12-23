/** CHAPTER-009: the way through it, and that the papers of every game lead to one square of the map. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_009 as C } from '../../shared/content/chapters/chapter-009';
import { COLS, GLOBES, PLACES, ROWS } from '../../shared/content/chapters/chapter-009/content';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';
import { fillVars } from '../../src/mobile/chapter/chapters';

const DIRS = ['north', 'east', 'south', 'west'];

describe('chapter-009', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'd-journal' },
      { type: 'activate', iid: 'd-index' },
      { type: 'activate', iid: 'c-route' },
      { type: 'activate', iid: 'c-scale' },
      { type: 'examine', iid: 'b-moon' },
      { type: 'use', item: 'item-map-knife', iid: 'a-map' },
      { type: 'submit', puzzle: 'pz-pin', answer: 'E,2' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('takes no pin before the compass rose is bare, and not the square of a map with north at the top', () => {
    let s = initialState(C.content, 0);
    const act = (action: Parameters<typeof apply>[3]) => {
      const r = apply(C.content, C.secrets, s, action, 0);
      s = r.state;
      return r.outcome;
    };
    expect(act({ type: 'submit', puzzle: 'pz-pin', answer: 'E,2' })).toBe('locked');
    act({ type: 'examine', iid: 'b-stars' });
    expect(s.items).toEqual([]);
    act({ type: 'examine', iid: 'b-moon' });
    act({ type: 'use', item: 'item-map-knife', iid: 'a-map' });
    // from the theatre with north up the way would leave the sheet; from two other places it would not
    for (const answer of ['A,2', 'H,4', 'E,1']) expect(act({ type: 'submit', puzzle: 'pz-pin', answer })).toBe('wrong');
    expect(act({ type: 'submit', puzzle: 'pz-pin', answer: 'E,2' })).toBe('solved');
    expect(s.areas).toContain('paper-room');
  });

  it('every game: note, atlas, scale and compass rose lead to the answer, in both languages', () => {
    for (let n = 0; n <= 200; n++) {
      const { vars, secrets } = C.vary(n * 7919);
      const { marks } = secrets.reveals['rv-map'] as { marks: Record<string, string> };
      const { top } = secrets.reveals['rv-rose'] as { top: string };
      expect(top).not.toBe('north');
      for (const lang of ['tr', 'en'] as const) {
        const texts = C.text[lang] as Record<string, string>;
        const page = (id: string) => fillVars(texts[`ch009.doc.${id}.body`], vars, texts);
        const record = page('route').match(/(\d+)\. kaydın|record (\d+)/)!.slice(1).find(Boolean);
        const name = page('index').match(new RegExp(`(?:Kayıt|Record) ${record}: (.+)`))![1];
        const from = marks[PLACES.find((id) => texts[`ch009.mark.${id}`] === name)!];
        const square = Number(page('scale').match(/= (\d+)/)![1]);
        let [x, y] = [COLS.indexOf(from[0]), ROWS.indexOf(from[1])];
        for (const [, to, steps] of page('route').matchAll(/^\d\. (\S+): (\d+)/gm)) {
          const turn = (DIRS.findIndex((d) => texts[`ch009.to.${d}`] === to) - DIRS.indexOf(top) + 4) % 4;
          const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][turn];
          expect(Number(steps) % square).toBe(0);
          [x, y] = [x + (dx * Number(steps)) / square, y + (dy * Number(steps)) / square];
        }
        expect(`${COLS[x]},${ROWS[y]}`).toBe(secrets.puzzles['pz-pin'].answer);
        expect(Object.values(marks)).not.toContain(COLS[x] + ROWS[y]);
      }
    }
  });

  it('every game: only the globe of the riddle has a gap, and it is the one with the knife', () => {
    for (let n = 0; n <= 60; n++) {
      const variant = n * 7919;
      const { vars, secrets } = C.vary(variant);
      const globes = C.cells({ flags: [], reveals: {}, variant }).flatMap((c) => c.items).filter((i) => i.kind === 'deskGlobe');
      expect(globes.map((g) => String(g.p.who)).sort()).toEqual([...GLOBES].sort());
      const [gap, ...more] = globes.filter((g) => g.p.gap);
      expect(more).toEqual([]);
      expect(secrets.puzzles['pz-find-knife'].target).toBe(gap.p.iid);
      expect(vars.riddle).toBe(`@ch009.riddle.${gap.p.who}`);
    }
  });

  it('opens the globe, bares the rose and rolls up the wall map', () => {
    const at = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const p = (flags: string[], x: number, y: number, iid: string) => at(flags, x, y).items.find((i) => i.p.iid === iid)!.p;
    expect(p(['knife-found'], 1, 1, 'b-moon')).toMatchObject({ gap: false, open: true });
    expect(p([], 0, 1, 'a-map')).toMatchObject({ bare: false, pin: '' });
    expect(p(['rose-bare'], 0, 1, 'a-map').bare).toBe(true);
    expect(p(['rose-bare', 'door-open'], 0, 1, 'a-map').pin).toBe('E2');
    expect(at([], 0, 1).ne.kind).toBe('wall');
    expect(at(['door-open'], 0, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
