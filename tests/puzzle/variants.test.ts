/** Every new game changes the start room, where the hidden thing lies and the code or order; all of them must stay fair. */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../shared/content/chapters';
import { iidOf } from '../../shared/content/chapters/kit';
import { solve, validateChapter } from '../../shared/puzzle/graph';
import { fillVars } from '../../src/mobile/chapter/chapters';

const VARIANTS = Array.from({ length: 300 }, (_, i) => (i * 7919 * 104729) % 0x7fffffff);

describe.each(CHAPTERS.map((c) => [c.content.id, c] as const))('%s variants', (_id, c) => {
  const { id: lock, type } = c.content.puzzles.find((p) => p.type === 'numeric-lock' || p.type === 'sequence')!;
  const lockHint = c.secrets.hints[lock][2];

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

  it('the strongest lock hint tells the code or the order of this game', () => {
    for (const n of VARIANTS.slice(0, 20)) {
      const v = c.vary(n);
      for (const lang of ['tr', 'en'] as const) {
        const text = fillVars(c.text[lang][lockHint], v.vars);
        const answer = v.secrets.puzzles[lock].answer!;
        // an order is told in colour names, in the player's language
        expect(text).toContain(type === 'sequence' ? answer.split(',').map((id) => c.text[lang][`${c.key}.colour.${id}`]).join(', ') : answer);
        expect(text).not.toContain('{');
      }
    }
  });

  it('no text but the strongest lock hint names a value of the game', () => {
    for (const lang of ['tr', 'en'] as const)
      for (const [k, t] of Object.entries(c.text[lang])) if (k !== lockHint) expect(t.includes('{'), k).toBe(false);
  });

  it('games differ: every open room is a start, many codes, the things move', () => {
    const all = VARIANTS.map((n) => ({ v: c.vary(n), map: JSON.stringify(c.cells({ flags: [], reveals: {}, variant: n })) }));
    expect(new Set(all.map((a) => `${a.v.start.x},${a.v.start.y}`)).size).toBe(c.content.startAreas.length);
    expect(new Set(all.map((a) => a.v.secrets.puzzles[lock].answer)).size).toBeGreaterThan(20);
    expect(new Set(all.map((a) => a.map)).size).toBeGreaterThan(4);
  });

  it('every variant keeps every object on the map, and none inside another', () => {
    const designed = overlaps(0);
    for (const n of VARIANTS.slice(0, 60)) {
      const onMap = new Set(c.cells({ flags: [], reveals: {}, variant: n }).flatMap((r) => [...r.items.map((_, k) => iidOf(r, `i${k}`)), ...r.art.map((_, k) => iidOf(r, `a${k}`))]));
      expect(c.content.interactions.map((i) => i.iid).filter((iid) => !onMap.has(iid)), `variant ${n}`).toEqual([]);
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
