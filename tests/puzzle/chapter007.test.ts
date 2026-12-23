/** CHAPTER-007: the way through it, and that the papers of every game leave one place for every plant. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_007 as C } from '../../shared/content/chapters/chapter-007';
import { PLANTS, STANDS } from '../../shared/content/chapters/chapter-007/content';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';
import { fillVars } from '../../src/mobile/chapter/chapters';

const ANSWER = 'blue-eye,glass-grass,star-vine,lantern,quiet-fern';

describe('chapter-007', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'b-gardener' },
      { type: 'examine', iid: 'b-handle-pot' },
      { type: 'use', item: 'item-press-handle', iid: 'c-press' },
      { type: 'activate', iid: 'c-press' },
      { type: 'activate', iid: 'b-water' },
      { type: 'activate', iid: 'd-cabinet' },
      { type: 'activate', iid: 'a-plan' },
      { type: 'submit', puzzle: 'pz-garden', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('keeps the sheet in the press until the crank is on it', () => {
    let s = initialState(C.content, 0);
    const act = (action: Parameters<typeof apply>[3]) => {
      const r = apply(C.content, C.secrets, s, action, 0);
      s = r.state;
      return r.outcome;
    };
    expect(act({ type: 'activate', iid: 'c-press' })).toBe('locked');
    expect(s.documents).not.toContain('doc-sheet');
    act({ type: 'examine', iid: 'b-handle-pot' });
    act({ type: 'use', item: 'item-press-handle', iid: 'c-press' });
    expect(act({ type: 'activate', iid: 'c-press' })).toBe('solved');
    expect(s.documents).toContain('doc-sheet');
  });

  it('every game: light and water leave one place for every plant, in both languages', () => {
    for (let n = 0; n <= 200; n++) {
      const { vars, secrets } = C.vary(n * 7919);
      for (const lang of ['tr', 'en'] as const) {
        const texts = C.text[lang];
        const page = (id: string) => fillVars(texts[`ch007.doc.${id}.body` as keyof typeof texts], vars, texts);
        const name = (id: string) => texts[`ch007.piece.${id}` as keyof typeof texts];
        const [sun, shade] = page('sheet').split('\n\n');
        const [wet] = page('water').split('\n\n');
        const wetNumbers = [...wet.matchAll(/No\. (\d+)/g)].map((m) => m[1]);
        const number = (id: string) => page('seeds').match(new RegExp(`No\\. (\\d+): ${name(id)}`))![1];
        const wants = (id: string) => `${sun.includes(name(id)) ? 'sun' : shade.includes(name(id)) ? 'none' : 'half'} ${wetNumbers.includes(number(id)) ? 'wet' : 'dry'}`;
        const LIGHT = ['sun dry', 'sun wet', 'half wet', 'half dry', 'none wet'];
        expect(PLANTS.map(wants).sort()).toEqual([...LIGHT].sort());
        expect(STANDS.map((_, k) => PLANTS.find((p) => wants(p) === LIGHT[k])).join()).toBe(secrets.puzzles['pz-garden'].answer);
      }
    }
  });

  it('moves the plants from the cart to the stands and opens the gate', () => {
    const at = (flags: string[]) => C.cells({ flags, reveals: {} }).find((c) => c.x === 1 && c.y === 0)!;
    const plants = (flags: string[]) => at(flags).items.filter((i) => i.kind === 'gardenPlant').map((i) => [i.p.who, i.p.iid]);
    expect(plants([])).toEqual(PLANTS.map((who) => [who, 'a-plants']));
    expect(plants(['garden-set'])).toEqual(ANSWER.split(',').map((who) => [who, 'a-stands']));
    expect(at([]).nw.kind).toBe('wall');
    expect(at(['garden-set']).nw).toEqual({ kind: 'door', door: 56 });
  });
});
