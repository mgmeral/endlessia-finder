/** Every new game changes the start room, where the hidden thing lies and the code or order; all of them must stay fair. */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../shared/content/chapters';
import { solve, validateChapter } from '../../shared/puzzle/graph';
import { fillVars } from '../../src/mobile/chapter/chapters';
import { LANGS, locksOf, onMap, readable } from '../helpers/chapterTools';

const VARIANTS = Array.from({ length: 300 }, (_, i) => (i * 7919 * 104729) % 0x7fffffff);

describe.each(CHAPTERS.map((c) => [c.content.id, c] as const))('%s variants', (_id, c) => {
  const locks = locksOf(c);
  const answers = (n: number) => locks.map((p) => c.vary(n).secrets.puzzles[p.id].answer!);

  it('variant 0 is the chapter as designed', () => {
    const v = c.vary(0);
    expect(v.start).toEqual(c.start);
    expect(v.secrets).toEqual(c.secrets);
  });

  it('every variant is valid, solvable and starts in an open room', () => {
    const open = c.content.areas.filter((a) => c.content.startAreas.includes(a.id)).map((a) => a.cell);
    for (const n of VARIANTS) {
      const v = c.vary(n);
      expect(validateChapter(c.content, v.secrets), `variant ${n}`).toEqual([]);
      expect(solve(c.content, v.secrets, 1).completed, `variant ${n}`).toBe(true);
      expect(open, `variant ${n}`).toContainEqual(v.start);
      expect(c.vary(n), `variant ${n} again`).toEqual(v); // a saved game comes back the same
    }
  });

  it('the strongest hint of every lock tells the answer of this game, and no hint before it does', () => {
    for (const n of VARIANTS.slice(0, 40))
      for (const lang of LANGS)
        for (const [k, p] of locks.entries()) {
          const [one, two, three] = c.secrets.hints[p.id].map((h) => fillVars(c.text[lang][h], c.vary(n).vars, c.text[lang]));
          const parts = readable(c, p, answers(n)[k], lang);
          let at = 0;
          for (const part of parts) {
            const found = three.indexOf(part, at);
            expect(found, `variant ${n} ${lang}: "${part}" in "${three}"`).toBeGreaterThanOrEqual(0);
            at = found + part.length;
          }
          for (const h of [one, two]) expect(parts.every((part) => h.includes(part)), h).toBe(false);
        }
  });

  it('leaves no unfilled name in any text', () => {
    for (const n of VARIANTS.slice(0, 40))
      for (const lang of LANGS) for (const [k, t] of Object.entries(c.text[lang])) expect(fillVars(t, c.vary(n).vars, c.text[lang]), `variant ${n} ${k}`).not.toMatch(/[{}@]/);
  });

  it('games differ: every open room is a start, many codes, the things move', () => {
    const all = VARIANTS.map((n) => ({ v: c.vary(n), map: JSON.stringify(c.cells({ flags: [], reveals: {}, variant: n })) }));
    expect(new Set(all.map((a) => `${a.v.start.x},${a.v.start.y}`)).size).toBe(c.content.startAreas.length);
    expect(new Set(VARIANTS.map((n) => answers(n).join('|'))).size).toBeGreaterThan(20);
    expect(new Set(all.map((a) => a.map)).size).toBeGreaterThan(4);
  });

  it('every variant keeps every object on the map, and none inside another', () => {
    const designed = overlaps(0);
    for (const n of VARIANTS.slice(0, 60)) {
      const ids = onMap(c.cells({ flags: [], reveals: {}, variant: n }));
      expect(c.content.interactions.map((i) => i.iid).filter((iid) => !ids.has(iid)), `variant ${n}`).toEqual([]);
      expect(overlaps(n), `variant ${n}`).toBeLessThanOrEqual(designed);
    }
  });

  /** Pairs of things on the same height whose footprints cross (things on a table are lifted). */
  function overlaps(variant: number) {
    let n = 0;
    for (const r of c.cells({ flags: [], reveals: {}, variant }))
      r.items.forEach((a, i) =>
        r.items.slice(i + 1).forEach((b) => {
          if ((a.p.lift ?? 0) !== (b.p.lift ?? 0)) return;
          if (a.i < b.i + b.a && b.i < a.i + a.a && a.j < b.j + b.b && b.j < a.j + a.b) n++;
        }),
      );
    return n;
  }
});
