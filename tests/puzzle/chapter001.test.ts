/** VS-002/VS-003: CHAPTER-001 content, map and texts (05 §11 criteria 1 and 2). */
import { describe, expect, it } from 'vitest';
import { CH001 } from '../../shared/content/chapters/chapter-001/content';
import { chapter001Cells } from '../../shared/content/chapters/chapter-001/map';
import { iidOf } from '../../shared/content/chapters/kit';
import { CH001_SECRETS } from '../../shared/content/chapters/chapter-001/secret';
import { CH001_TEXT } from '../../shared/content/chapters/chapter-001/text';
import { apply, initialState, interactionText } from '../../shared/puzzle/engine';
import { hintTarget, solve, topoOrder, validateChapter } from '../../shared/puzzle/graph';
import { SYMBOLS, type SymbolId } from '../../src/assets/procedural/symbols';

describe('chapter-001 content', () => {
  it('is valid', () => {
    expect(validateChapter(CH001, CH001_SECRETS)).toEqual([]);
  });

  it('has no cycle and the order of 05 §4.3', () => {
    expect(topoOrder(CH001)!.map((p) => p.id)).toEqual(['pz-find-lens', 'pz-read-journal', 'pz-reveal-inscription', 'pz-decode-symbols', 'pz-archive-lock', 'pz-collect-record']);
  });

  it('is solved end to end by the solver in the shortest path (6 puzzle nodes, 5 actions)', () => {
    const r = solve(CH001, CH001_SECRETS, 1);
    expect(r.completed).toBe(true);
    expect(r.state.solved.sort()).toEqual(CH001.puzzles.map((p) => p.id).sort());
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'b-telescope-tube' },
      { type: 'activate', iid: 'c-astronomy-journal' },
      { type: 'use', item: 'item-brass-lens', iid: 'd-faint-marks' },
      { type: 'submit', puzzle: 'pz-archive-lock', answer: '2714' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
    expect(r.state.records).toEqual(['record-meridian-001']);
  });

  it('follows the special hint case of 05 §6', () => {
    let s = initialState(CH001, 0);
    s = apply(CH001, CH001_SECRETS, s, { type: 'examine', iid: 'b-telescope-tube' }, 0).state;
    s = apply(CH001, CH001_SECRETS, s, { type: 'use', item: 'item-brass-lens', iid: 'd-faint-marks' }, 0).state;
    expect(hintTarget(CH001, s)?.id).toBe('pz-read-journal'); // inscription seen, journal unread
    const t = apply(CH001, CH001_SECRETS, initialState(CH001, 0), { type: 'activate', iid: 'c-astronomy-journal' }, 0).state;
    expect(hintTarget(CH001, t)?.id).toBe('pz-find-lens'); // the lens comes before the reveal
    const u = apply(CH001, CH001_SECRETS, t, { type: 'examine', iid: 'b-telescope-tube' }, 0).state;
    expect(hintTarget(CH001, u)?.id).toBe('pz-reveal-inscription'); // journal read, inscription not seen
  });

  it('handles the edge cases of 05 §7', () => {
    const s0 = initialState(CH001, 0);
    expect(apply(CH001, CH001_SECRETS, s0, { type: 'examine', iid: 'd-faint-marks' }, 0).outcome).toBe('ok'); // no lens: just a look
    const lens = apply(CH001, CH001_SECRETS, s0, { type: 'examine', iid: 'b-telescope-tube' }, 0).state;
    const chart = apply(CH001, CH001_SECRETS, lens, { type: 'use', item: 'item-brass-lens', iid: 'd-star-chart' }, 0);
    expect(chart.outcome).toBe('no_effect');
    const scope = apply(CH001, CH001_SECRETS, lens, { type: 'use', item: 'item-brass-lens', iid: 'b-telescope' }, 0);
    expect(scope).toMatchObject({ outcome: 'no_effect', text: 'ch001.b-telescope.use' });
    expect(apply(CH001, CH001_SECRETS, s0, { type: 'examine', iid: 'b-tube-1' }, 0).outcome).toBe('ok'); // wrong tube, no penalty
    expect(apply(CH001, CH001_SECRETS, s0, { type: 'submit', puzzle: 'pz-archive-lock', answer: '1234' }, 0).outcome).toBe('wrong'); // allowed, wrong
    expect(apply(CH001, CH001_SECRETS, s0, { type: 'activate', iid: 'e-record-case' }, 0).outcome).toBe('locked'); // archive closed
  });

  it("draws the journal's symbol table: read in the inscription's order it gives the lock code", () => {
    const table = CH001.documents.find((d) => d.id === 'doc-astronomy-journal')!.table!;
    const value = Object.fromEntries(table.map((r) => [r.symbol, r.value]));
    expect(CH001_SECRETS.reveals['rv-inscription'].symbols.map((s) => value[s]).join('')).toBe(CH001_SECRETS.puzzles['pz-archive-lock'].answer);
    for (const r of table) {
      expect(SYMBOLS[r.symbol as SymbolId]).toBeDefined();
      for (const lang of ['tr', 'en'] as const) expect(CH001_TEXT[lang][`ch001.symbol.${r.symbol}`]).toBeTruthy();
    }
  });

  it('changes texts with progress (inscription, archive door)', () => {
    const lens = apply(CH001, CH001_SECRETS, initialState(CH001, 0), { type: 'examine', iid: 'b-telescope-tube' }, 0).state;
    const seen = apply(CH001, CH001_SECRETS, lens, { type: 'use', item: 'item-brass-lens', iid: 'd-faint-marks' }, 0).state;
    expect(interactionText(CH001, seen, 'd-faint-marks')).toEqual({ title: 'ch001.d-inscription.title', text: 'ch001.d-inscription.text' });
    expect(seen.used).toContain('item-brass-lens');
  });
});

describe('chapter-001 texts (CH001-004)', () => {
  const keys = new Set<string>();
  const add = (k: string | undefined) => k && keys.add(k);
  add(CH001.title);
  for (const a of CH001.areas) add(a.title);
  for (const x of CH001.items) (add(x.title), add(x.text));
  for (const x of CH001.clues) add(x.text);
  for (const x of CH001.documents) (add(x.title), add(x.body));
  for (const x of CH001.records) (add(x.title), add(x.quote));
  for (const x of CH001.collectibles) add(x.title);
  for (const i of CH001.interactions) {
    add(i.title);
    add(i.text);
    for (const a of i.after ?? []) (add(a.text), add(a.title));
    for (const t of Object.values(i.useText ?? {})) add(t);
  }
  for (const h of Object.values(CH001_SECRETS.hints)) h.forEach(add);

  it.each(['tr', 'en'] as const)('has every key in %s', (lang) => {
    const missing = [...keys].filter((k) => !CH001_TEXT[lang][k]);
    expect(missing).toEqual([]);
  });

  it('has the same keys in both languages', () => {
    expect(Object.keys(CH001_TEXT.en).sort()).toEqual(Object.keys(CH001_TEXT.tr).sort());
  });
});

describe('chapter-001 map (CH001-001)', () => {
  const view = { flags: [] as string[], reveals: {} };

  it('puts every area on its cell and every object on the map', () => {
    const cells = chapter001Cells(view);
    for (const a of CH001.areas) expect(cells.some((c) => c.x === a.cell.x && c.y === a.cell.y)).toBe(true);
    const onMap = new Set<string>();
    for (const c of cells) {
      c.items.forEach((_, k) => onMap.add(iidOf(c, `i${k}`) ?? ''));
      c.art.forEach((_, k) => onMap.add(iidOf(c, `a${k}`) ?? ''));
    }
    const missing = CH001.interactions.map((i) => i.iid).filter((iid) => !onMap.has(iid));
    expect(missing).toEqual([]);
  });

  it('places doors as in 05 §2 and opens the archive only with its flag', () => {
    const by = (cs: ReturnType<typeof chapter001Cells>, x: number, y: number) => cs.find((c) => c.x === x && c.y === y)!;
    const closed = chapter001Cells(view);
    expect(by(closed, 1, 1).ne.kind).toBe('wall');
    expect(by(closed, 2, 1).nw).toEqual({ kind: 'door', door: 40 });
    expect(by(closed, 1, 2).ne).toEqual({ kind: 'door', door: 40 });
    expect(by(closed, 2, 2).ne).toEqual({ kind: 'door', door: 56 });
    expect(by(closed, 2, 2).nw).toEqual({ kind: 'door', door: 40 });
    const open = chapter001Cells({ flags: ['archive-open'], reveals: {} });
    expect(by(open, 1, 1).ne).toEqual({ kind: 'door', door: 56 });
    expect(by(open, 1, 1).art.some((a) => a.asset === 'archiveDoor')).toBe(false);
  });

  it('draws the inscription from the reveal payload only', () => {
    const before = chapter001Cells(view).find((c) => c.x === 2 && c.y === 2)!;
    expect(before.art.find((a) => a.p.iid === 'd-faint-marks')!.asset).toBe('faintMarks');
    const after = chapter001Cells({ flags: ['inscription-revealed'], reveals: { 'rv-inscription': { symbols: ['a', 'b'] } } }).find((c) => c.x === 2 && c.y === 2)!;
    expect(after.art.find((a) => a.p.iid === 'd-faint-marks')!.p).toMatchObject({ order: 'a,b' });
  });

  it('keeps tall things out of the front strip and everything inside the room', () => {
    for (const c of chapter001Cells(view))
      for (const it of c.items) {
        expect(it.i).toBeGreaterThanOrEqual(0);
        expect(it.j).toBeGreaterThanOrEqual(0);
        expect(it.i + it.a).toBeLessThanOrEqual(106);
        expect(it.j + it.b).toBeLessThanOrEqual(106);
      }
  });
});
