/** CHAPTER-002 content, map and texts. */
import { describe, expect, it } from 'vitest';
import { iidOf } from '../../shared/content/chapters/kit';
import { CH002 } from '../../shared/content/chapters/chapter-002/content';
import { chapter002Cells } from '../../shared/content/chapters/chapter-002/map';
import { CH002_SECRETS } from '../../shared/content/chapters/chapter-002/secret';
import { CH002_TEXT } from '../../shared/content/chapters/chapter-002/text';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve, validateChapter } from '../../shared/puzzle/graph';

const TR_ONLY = /[çğıöşüÇĞİÖŞÜ]/;

describe('chapter-002 content', () => {
  it('is valid', () => {
    expect(validateChapter(CH002, CH002_SECRETS)).toEqual([]);
  });

  it('is solved end to end by the solver', () => {
    const r = solve(CH002, CH002_SECRETS, 1);
    expect(r.completed).toBe(true);
    expect(r.state.solved.sort()).toEqual(CH002.puzzles.map((p) => p.id).sort());
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-ev-box' },
      { type: 'activate', iid: 'c-ledger' },
      { type: 'use', item: 'item-drawer-key', iid: 'b-red-drawer' },
      { type: 'submit', puzzle: 'pz-vault-lock', answer: '1836' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
    expect(r.state.records).toEqual(['record-meridian-002']);
  });

  it('keeps the card out of the state until the red drawer is open, and the vault shut until the code', () => {
    const s0 = initialState(CH002, 0);
    const look = apply(CH002, CH002_SECRETS, s0, { type: 'examine', iid: 'b-red-drawer' }, 0);
    expect(look.outcome).toBe('ok');
    expect(look.state.reveals).toEqual({});
    expect(apply(CH002, CH002_SECRETS, s0, { type: 'submit', puzzle: 'pz-vault-lock', answer: '6381' }, 0).outcome).toBe('wrong'); // the card as printed
    expect(apply(CH002, CH002_SECRETS, s0, { type: 'activate', iid: 'e-record-case' }, 0).outcome).toBe('locked');
  });
});

describe('chapter-002 texts', () => {
  const keys = new Set<string>();
  const add = (k: string | undefined) => k && keys.add(k);
  add(CH002.title);
  add(CH002.intro);
  for (const a of CH002.areas) add(a.title);
  for (const x of CH002.items) (add(x.title), add(x.text));
  for (const x of CH002.clues) add(x.text);
  for (const x of CH002.documents) (add(x.title), add(x.body));
  for (const x of CH002.records) (add(x.title), add(x.quote));
  for (const x of CH002.collectibles) add(x.title);
  for (const i of CH002.interactions) {
    add(i.title);
    add(i.text);
    for (const a of i.after ?? []) (add(a.text), add(a.title));
    for (const t of Object.values(i.useText ?? {})) add(t);
  }
  for (const h of Object.values(CH002_SECRETS.hints)) h.forEach(add);

  it.each(['tr', 'en'] as const)('has every key in %s, none empty or padded', (lang) => {
    expect([...keys].filter((k) => !CH002_TEXT[lang][k])).toEqual([]);
    for (const [k, v] of Object.entries(CH002_TEXT[lang])) expect(v.trim(), k).toBe(v);
  });

  it('has the same keys in both languages, English without Turkish letters', () => {
    expect(Object.keys(CH002_TEXT.en).sort()).toEqual(Object.keys(CH002_TEXT.tr).sort());
    for (const [k, v] of Object.entries(CH002_TEXT.en)) expect(TR_ONLY.test(v), `${k}: ${v}`).toBe(false);
  });
});

describe('chapter-002 map', () => {
  it('puts every area on its cell and every object on the map', () => {
    const cells = chapter002Cells({ flags: [], reveals: {} });
    for (const a of CH002.areas) expect(cells.some((c) => c.x === a.cell.x && c.y === a.cell.y)).toBe(true);
    const onMap = new Set<string>();
    for (const c of cells) {
      c.items.forEach((_, k) => onMap.add(iidOf(c, `i${k}`) ?? ''));
      c.art.forEach((_, k) => onMap.add(iidOf(c, `a${k}`) ?? ''));
    }
    expect(CH002.interactions.map((i) => i.iid).filter((iid) => !onMap.has(iid))).toEqual([]);
  });

  it('opens the vault wall only with its flag', () => {
    const landing = (flags: string[]) => chapter002Cells({ flags, reveals: {} }).find((c) => c.x === 1 && c.y === 1)!;
    expect(landing([]).ne.kind).toBe('wall');
    expect(landing(['vault-open']).ne).toEqual({ kind: 'door', door: 56 });
    expect(landing(['vault-open']).art.some((a) => a.asset === 'vaultDoor')).toBe(false);
  });
});
