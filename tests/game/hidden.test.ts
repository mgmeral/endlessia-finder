/** Hidden-object rules (shared/game/hidden.ts): which things may hide an object, and which do. */
import { describe, expect, it } from 'vitest';
import { generateIsoCell } from '../../shared/world';
import { FLAT_KINDS, HOTSPOTS, candidates, floorSpot, hiddenIn } from '../../shared/game/hidden';
import { sampleCoords } from '../helpers/world';

const ROOMS = sampleCoords(40, 5_000, 21).map(([x, y]) => generateIsoCell(x, y));

describe('candidates()', () => {
  it('lists only fair hiding places with well-formed ids', () => {
    for (const cell of ROOMS) {
      const ids = candidates(cell);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[ipah]\d{1,4}$/);
      for (const id of ids.filter((i) => i[0] === 'i')) expect(FLAT_KINDS.has(cell.items[Number(id.slice(1))].kind)).toBe(false);
      const monuments = cell.items.filter((it) => it.kind === 'monument').length;
      expect(ids.filter((i) => i[0] === 'h')).toHaveLength(monuments * HOTSPOTS);
    }
  });
});

describe('hiddenIn()', () => {
  it('picks four distinct ids per room and game, deterministically', () => {
    for (const cell of ROOMS) {
      const a = hiddenIn(cell, 12345);
      expect(a).toEqual(hiddenIn(cell, 12345));
      expect(a).toHaveLength(4);
      expect(new Set(a).size).toBe(4);
      const pool = new Set(candidates(cell));
      for (const id of a) expect(pool.has(id) || /^f\d$/.test(id)).toBe(true);
    }
  });

  it('different game seeds hide different things in the same room (most of the time)', () => {
    const cell = ROOMS.find((c) => candidates(c).length >= 8)!;
    const picks = new Set<string>();
    for (let s = 1; s <= 200; s++) picks.add(hiddenIn(cell, s).join(','));
    expect(picks.size).toBeGreaterThan(100); // measured 194 of 200 for a room with 8 candidates
  });

  it('rooms with fewer than four hiding places top up with floor spots inside the room', () => {
    const sparse = { ...ROOMS[0], items: [], people: [], art: [] };
    expect(hiddenIn(sparse, 7)).toEqual(['f0', 'f1', 'f2', 'f3']);
    for (let k = 0; k < 4; k++) {
      const s = floorSpot(7, sparse.x, sparse.y, `f${k}`);
      expect(s.i >= 24 && s.i < 96 && s.j >= 24 && s.j < 96).toBe(true);
      expect(s).toEqual(floorSpot(7, sparse.x, sparse.y, `f${k}`));
    }
  });
});
