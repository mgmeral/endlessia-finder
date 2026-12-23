/** CHAPTER-008: the way through it, and that the papers of every game add up to one counterweight. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_008 as C } from '../../shared/content/chapters/chapter-008';
import { CRATES, DISCS } from '../../shared/content/chapters/chapter-008/content';
import { HEAPS, layout008 } from '../../shared/content/chapters/chapter-008/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';
import { fillVars } from '../../src/mobile/chapter/chapters';

describe('chapter-008', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'a-log' },
      { type: 'activate', iid: 'a-bill' },
      { type: 'activate', iid: 'b-rule' },
      { type: 'examine', iid: 'd-tools' },
      { type: 'use', item: 'item-ice-scraper', iid: 'c-plate' },
      { type: 'activate', iid: 'c-plate' },
      { type: 'examine', iid: 'c-disc-heap' },
      { type: 'use', item: 'item-iron-disc', iid: 'b-rack' },
      { type: 'submit', puzzle: 'pz-lift', answer: '210' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('hides the weight of the cabin under the ice and holds the lever until every disc hangs', () => {
    let s = initialState(C.content, 0);
    const act = (action: Parameters<typeof apply>[3]) => {
      const r = apply(C.content, C.secrets, s, action, 0);
      s = r.state;
      return r.outcome;
    };
    expect(act({ type: 'activate', iid: 'c-plate' })).toBe('locked');
    expect(s.documents).not.toContain('doc-plate');
    act({ type: 'examine', iid: 'd-tools' });
    act({ type: 'use', item: 'item-ice-scraper', iid: 'c-plate' });
    expect(act({ type: 'activate', iid: 'c-plate' })).toBe('solved');
    expect(act({ type: 'submit', puzzle: 'pz-lift', answer: '210' })).toBe('locked');
    act({ type: 'examine', iid: 'c-disc-heap' });
    act({ type: 'use', item: 'item-iron-disc', iid: 'b-rack' });
    // with the crate that stayed behind; without any load
    for (const answer of ['260', '120']) expect(act({ type: 'submit', puzzle: 'pz-lift', answer })).toBe('wrong');
    expect(act({ type: 'submit', puzzle: 'pz-lift', answer: '210' })).toBe('solved');
    expect(s.areas).toContain('landing-bay');
  });

  it('every game: the cabin and the three crates in it make the answer, in both languages', () => {
    for (let n = 0; n <= 200; n++) {
      const { vars, secrets } = C.vary(n * 7919);
      const total = Number(secrets.puzzles['pz-lift'].answer);
      for (const lang of ['tr', 'en'] as const) {
        const texts = C.text[lang];
        const page = (id: string) => fillVars(texts[`ch008.doc.${id}.body` as keyof typeof texts], vars, texts);
        const crate = (id: string) => texts[`ch008.crate.${id}` as keyof typeof texts];
        const cabin = Number(page('plate').match(/(\d+) kg/)![1]);
        const weight = (id: string) => Number(page('bill').match(new RegExp(`${crate(id)}: (\\d+) kg`))![1]);
        const here = CRATES.filter((id) => page('log').includes(crate(id)));
        expect(here).toHaveLength(1);
        expect(cabin + CRATES.filter((id) => id !== here[0]).reduce((sum, id) => sum + weight(id), 0)).toBe(total);
      }
      // one way to hang it, and the buried disc is part of it
      const ways = Array.from({ length: 1 << DISCS.length }, (_, m) => DISCS.filter((_, k) => m & (1 << k))).filter((w) => w.reduce((a, b) => a + b, 0) === total);
      expect(ways).toHaveLength(1);
      expect(ways[0]).toContain(Number(vars.disc));
    }
  });

  it('every game: the footprints end at the heap with the disc, and the crate that stayed is not in the bay', () => {
    for (let n = 0; n <= 60; n++) {
      const variant = n * 7919;
      const cells = C.cells({ flags: [], reveals: {}, variant });
      const at = (x: number, y: number) => cells.find((c) => c.x === x && c.y === y)!.items;
      const last = at(0, 2).filter((i) => i.kind === 'snowPrint').at(-1)!;
      const near = HEAPS.map(([i, j]) => Math.hypot(i + 5 - last.i, j + 5 - last.j));
      expect(near.indexOf(Math.min(...near))).toBe(layout008(variant).mine);
      const crates = (x: number, y: number) => at(x, y).filter((i) => i.kind === 'freightCrate').map((i) => Number(i.p.v));
      expect(crates(0, 1)).toEqual([layout008(variant).left]);
      expect([...crates(1, 0), ...crates(0, 1)].sort()).toEqual([0, 1, 2, 3]);
    }
  });

  it('clears the plate, fills the rack and opens the bay', () => {
    const at = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const p = (flags: string[], x: number, y: number, iid: string) => at(flags, x, y).items.find((i) => i.p.iid === iid)!.p;
    expect(p([], 0, 2, 'c-plate').ice).toBe(true);
    expect(p(['plate-clear'], 0, 2, 'c-plate').ice).toBe(false);
    expect(p([], 1, 1, 'b-rack').missing).toBe(40);
    expect(p(['disc-hung'], 1, 1, 'b-rack').missing).toBe(0);
    expect(at([], 1, 1).ne.kind).toBe('wall');
    expect(at(['cabin-up'], 1, 1).ne).toEqual({ kind: 'door', door: 56 });
  });
});
