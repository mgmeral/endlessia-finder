/**
 * QA-002 F: golden fixtures. A small set of representative rooms, stored as readable properties
 * plus a hash of the whole room. If generation changes without a WORLD_VERSION bump, this fails:
 * the server caches rooms per version (server/worldStore.ts), so silent changes would mix old and
 * new rooms. After a deliberate rule change: bump WORLD_VERSION, then `npm run test:golden:update`.
 */
import { describe, expect, it } from 'vitest';
import { WORLD_VERSION, generateIsoCell, type WorldMode } from '../../shared/world';
import { fingerprint } from '../helpers/world';
import golden from '../fixtures/world-golden.json';

type GoldenCell = { x: number; y: number; mode: WorldMode; why: string } & ReturnType<typeof fingerprint>;

describe('F. golden world fixtures', () => {
  it('the fixtures were recorded for the current WORLD_VERSION', () => {
    expect(golden.worldVersion, 'WORLD_VERSION changed: regenerate with `npm run test:golden:update`').toBe(WORLD_VERSION);
  });

  it('covers both modes, negative rooms and at least one landmark', () => {
    const cells = golden.cells as GoldenCell[];
    expect(cells.some((c) => c.mode === 'map')).toBe(true);
    expect(cells.some((c) => c.x < 0 && c.y < 0)).toBe(true);
    expect(cells.some((c) => c.landmark)).toBe(true);
  });

  for (const g of golden.cells as GoldenCell[]) {
    it(`${g.mode} (${g.x}, ${g.y}) — ${g.why}`, () => {
      const { x, y, mode, why: _why, ...expected } = g;
      expect(fingerprint(generateIsoCell(x, y, mode))).toEqual(expected);
    });
  }
});
