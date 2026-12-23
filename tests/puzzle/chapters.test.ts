/** What every chapter must keep, however many there are: valid content, whole texts in both languages, a complete map. */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../shared/content/chapters';
import { initialState } from '../../shared/puzzle/engine';
import { solve, topoOrder, validateChapter } from '../../shared/puzzle/graph';
import { FLAT_KINDS } from '../../shared/world/iso/flat';
import { inspectView } from '../../src/mobile/chapter/flow';
import { LANGS, locksOf, onMap, textKeys } from '../helpers/chapterTools';

/** Letters that only Turkish has. */
const TR_ONLY = /[çğıöşüÇĞİÖŞÜ]/;

it('the chapters follow one another, each with its own id and key', () => {
  CHAPTERS.forEach((c, k) => {
    const n = String(k + 1).padStart(3, '0');
    expect([c.content.id, c.key, c.after]).toEqual([`chapter-${n}`, `ch${n}`, k ? CHAPTERS[k - 1].content.id : undefined]);
    expect(c.content.records.map((r) => r.id)).toEqual([`record-meridian-${n}`]);
  });
});

describe.each(CHAPTERS.map((c) => [c.content.id, c] as const))('%s', (_id, c) => {
  const { content, secrets, text } = c;
  const solved = solve(content, secrets, 1);
  const views = [
    { flags: [], reveals: {} },
    { flags: solved.state.flags, reveals: solved.state.reveals },
  ];

  it('is valid, has no cycle and is solved end to end', () => {
    expect(validateChapter(content, secrets)).toEqual([]);
    expect(topoOrder(content)).toBeTruthy();
    expect(solved.completed).toBe(true);
    expect([...solved.state.solved].sort()).toEqual(content.puzzles.map((p) => p.id).sort());
    expect(solved.state.records).toEqual(content.records.map((r) => r.id));
  });

  it('has a hidden thing, clues to put together, open rooms to start from and a locked one', () => {
    expect(content.puzzles.some((p) => p.type === 'hidden-object')).toBe(true);
    expect(content.clues.length).toBeGreaterThanOrEqual(2);
    expect(content.startAreas.length).toBeGreaterThanOrEqual(3);
    expect(content.areas.length).toBeGreaterThan(content.startAreas.length);
    expect([...solved.state.areas].sort()).toEqual(content.areas.map((a) => a.id).sort());
  });

  it('gives three hints to every puzzle the player works on', () => {
    for (const p of content.puzzles) expect(secrets.hints[p.id]?.length ?? 0, p.id).toBe(p.completesWith ? 0 : 3);
  });

  it.each(LANGS)('has every text key in %s, none unused, empty or padded', (lang) => {
    const keys = textKeys(c);
    // names that only a variant puts into a text (`@key`), or a map panel's compass
    for (let n = 0; n < 300; n++) {
      const v = c.vary(n * 7919);
      for (const x of Object.values(v.vars)) if (x.startsWith('@')) keys.add(x.slice(1));
      for (const r of Object.values(v.secrets.reveals) as { top?: string }[]) if (r.top) keys.add(`${c.key}.dir.${r.top}`);
    }
    expect(Object.keys(text[lang]).sort()).toEqual([...keys].sort());
    for (const [k, v] of Object.entries(text[lang])) expect(v.trim() || '(empty)', k).toBe(v);
  });

  it('is written without Turkish letters in English', () => {
    for (const [k, v] of Object.entries(text.en)) expect(TR_ONLY.test(v), `${k}: ${v}`).toBe(false);
  });

  it('puts every area on its cell and every object on the map; only an opened door goes away', () => {
    const [before, after] = views.map((view) => {
      const cells = c.cells(view);
      for (const a of content.areas) expect(cells.some((r) => r.x === a.cell.x && r.y === a.cell.y), a.id).toBe(true);
      const ids = onMap(cells);
      return content.interactions.filter((i) => !ids.has(i.iid));
    });
    expect(before.map((i) => i.iid)).toEqual([]);
    expect(after.filter((i) => i.verb).map((i) => i.iid)).toEqual([]);
    expect(after.length).toBeLessThanOrEqual(content.puzzles.flatMap((p) => p.onSolve).filter((e) => e.type === 'unlockArea').length);
  });

  it('draws only known objects, each in the room its interaction names', () => {
    const area = new Map(content.areas.map((a) => [`${a.cell.x},${a.cell.y}`, a.id]));
    for (const view of views)
      for (const cell of c.cells(view))
        for (const iid of onMap([cell])) if (iid) expect(content.interactions.find((i) => i.iid === iid)?.area, iid).toBe(area.get(`${cell.x},${cell.y}`));
  });

  it('keeps every object inside its room, and all but the painted floors out of the front strip', () => {
    for (const view of views)
      for (const cell of c.cells(view))
        for (const it of cell.items) {
          expect(Math.min(it.i, it.j), `${cell.x},${cell.y} ${it.kind}`).toBeGreaterThanOrEqual(0);
          expect(Math.max(it.i + it.a, it.j + it.b), `${cell.x},${cell.y} ${it.kind}`).toBeLessThanOrEqual(FLAT_KINDS.has(it.kind) ? 128 : 106);
        }
  });

  it('offers a lock only while it can be worked, and never again once it is open', () => {
    const s0 = initialState(content, 0);
    for (const p of locksOf(c)) {
      const at = content.interactions.find((i) => i.puzzle === p.id)!;
      expect(inspectView(content, s0, at.iid)?.verb, p.id).toBe(p.requires.some((r) => r.type !== 'area' || !content.startAreas.includes(r.id)) ? null : at.verb);
      expect(inspectView(content, solved.state, at.iid)?.verb, p.id).toBeNull();
    }
  });
});
