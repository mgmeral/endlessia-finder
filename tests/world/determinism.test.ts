/**
 * QA-002: the deterministic world contract of shared/world.
 *
 * The world has one fixed seed (WORLD_SEED); a room is a pure function of (x, y, mode). There is
 * no per-world seed parameter, so "different seeds" here means different coordinates (each room
 * derives its own seed from them) and different seeds fed to the shared PRNG (rng.test.ts).
 */
import { describe, expect, it, vi } from 'vitest';
import { CHUNK, GRID, PERIOD, WORLD_SEED, WORLD_VERSION, cellKey, conceptAt, generateIsoCell, mapConceptAt, neighbours } from '../../shared/world';
import { ROOM, DOOR_W } from '../../shared/world/iso/plan';
import { chunkCells, contentHash, keyOf, sampleCoords, sha } from '../helpers/world';

const SAMPLE = sampleCoords(60, 10_000, 7);

describe('A. same input, same room', () => {
  it('generating a room twice gives identical output (endless and map)', () => {
    for (const [x, y] of SAMPLE)
      for (const mode of ['endless', 'map'] as const) expect(sha(generateIsoCell(x, y, mode))).toBe(sha(generateIsoCell(x, y, mode)));
  });

  it('repeated calls in one process do not drift (no hidden random state)', () => {
    const first = SAMPLE.map(([x, y]) => sha(generateIsoCell(x, y)));
    for (let round = 0; round < 3; round++) expect(SAMPLE.map(([x, y]) => sha(generateIsoCell(x, y)))).toEqual(first);
  });

  it('the returned cell carries its own coordinates and a seed derived from them', () => {
    for (const [x, y] of SAMPLE) {
      const c = generateIsoCell(x, y);
      expect([c.x, c.y]).toEqual([x, y]);
      expect(Number.isInteger(c.seed) && c.seed >= 0 && c.seed < 2 ** 32).toBe(true);
    }
  });
});

describe('B. different rooms differ', () => {
  const coords = sampleCoords(400, 10_000, 11);
  const cells = coords.map(([x, y]) => generateIsoCell(x, y));

  it('room seeds are distinct across 400 sampled rooms', () => {
    expect(new Set(cells.map((c) => c.seed)).size).toBe(cells.length);
  });

  it('room contents (without x, y, seed) are distinct for at least 99% of sampled rooms', () => {
    expect(new Set(cells.map(contentHash)).size).toBeGreaterThanOrEqual(Math.ceil(cells.length * 0.99));
  });

  it('outside the seed grid a room never repeats the concept of its east neighbour (sampled band)', () => {
    let repeats = 0;
    for (let y = -30; y < 30; y++) for (let x = 20; x < 80; x++) if (conceptAt(x, y).id === conceptAt(x + 1, y).id) repeats++;
    // the re-roll is bounded (5 tries), so this is a strong tendency, not a guarantee
    expect(repeats).toBeLessThanOrEqual(36); // ≤ 1% of 3600 pairs; measured 0 at WORLD_VERSION 24
  });
});

describe('C. coordinate stability and generation order', () => {
  it('the order in which rooms are generated does not change any room', () => {
    const coords = sampleCoords(80, 5_000, 3);
    const forward = new Map(coords.map(([x, y]) => [cellKey(x, y), sha(generateIsoCell(x, y))]));
    const backward = new Map([...coords].reverse().map(([x, y]) => [cellKey(x, y), sha(generateIsoCell(x, y))]));
    const interleaved = new Map<string, string>();
    for (let i = 0; i < coords.length; i++) {
      const [x, y] = coords[(i * 37) % coords.length];
      generateIsoCell(-x, y, 'map'); // unrelated work in between
      interleaved.set(cellKey(x, y), sha(generateIsoCell(x, y)));
    }
    expect(backward).toEqual(forward);
    expect(interleaved).toEqual(forward);
  });

  it('a fresh module instance gives the same rooms whichever mode is touched first (lazy world-map layout)', async () => {
    const coords = sampleCoords(20, 2_000, 5);
    const run = async (mapFirst: boolean) => {
      vi.resetModules();
      const w = await import('../../shared/world');
      const order = mapFirst ? (['map', 'endless'] as const) : (['endless', 'map'] as const);
      const out: Record<string, string> = {};
      for (const mode of order) for (const [x, y] of coords) out[`${mode}:${x},${y}`] = sha(w.generateIsoCell(x, y, mode));
      return out;
    };
    expect(await run(true)).toEqual(await run(false));
  });

  it('negative coordinates are supported and stable', () => {
    for (const [x, y] of [[-1, -1], [-8, -8], [-9, 0], [0, -1], [-123456, -7]] as const) {
      const c = generateIsoCell(x, y);
      expect([c.x, c.y]).toEqual([x, y]);
      expect(sha(c)).toBe(sha(generateIsoCell(x, y)));
    }
  });
});

describe('D. chunks', () => {
  it('a chunk is exactly the CHUNK×CHUNK rooms it covers, each equal to the room generated alone', () => {
    for (const [cx, cy] of [[0, 0], [-1, -1], [-1, 0], [3, -7]] as const) {
      const cells = chunkCells(cx, cy);
      expect(cells).toHaveLength(CHUNK * CHUNK);
      expect(new Set(cells.map(keyOf)).size).toBe(CHUNK * CHUNK);
      for (const c of cells) {
        expect(Math.floor(c.x / CHUNK)).toBe(cx);
        expect(Math.floor(c.y / CHUNK)).toBe(cy);
        expect(sha(c)).toBe(sha(generateIsoCell(c.x, c.y)));
      }
    }
  });

  it('the 2×2 chunks around the origin tile the plane with no gap and no overlap', () => {
    const order = [[0, 0], [-1, 0], [0, -1], [-1, -1]] as const;
    const all = order.flatMap(([cx, cy]) => chunkCells(cx, cy));
    const keys = new Set(all.map(keyOf));
    expect(keys.size).toBe(4 * CHUNK * CHUNK);
    for (let y = -CHUNK; y < CHUNK; y++) for (let x = -CHUNK; x < CHUNK; x++) expect(keys.has(cellKey(x, y))).toBe(true);
  });

  it('neighbouring chunks are the same whichever is generated first, and repeated requests are identical', () => {
    const a1 = chunkCells(0, 0).map(sha);
    const b1 = chunkCells(1, 0).map(sha);
    const b2 = chunkCells(1, 0).map(sha);
    const a2 = chunkCells(0, 0).map(sha);
    expect(a2).toEqual(a1);
    expect(b2).toEqual(b1);
  });

  it('rooms on both sides of a chunk edge have their own valid walls (each room owns its NE and NW wall)', () => {
    for (const [x, y] of [[CHUNK - 1, 0], [CHUNK, 0], [0, CHUNK - 1], [0, CHUNK], [-1, 0], [0, -1]] as const) {
      const c = generateIsoCell(x, y);
      for (const w of [c.ne, c.nw]) {
        expect(['wall', 'door', 'low', 'none']).toContain(w.kind);
        expect(w.door).toBeGreaterThanOrEqual(20);
        expect(w.door + DOOR_W).toBeLessThanOrEqual(ROOM - 20);
      }
    }
    // the exploration rule's 4-neighbourhood is symmetric
    for (const [nx, ny] of neighbours(3, 4)) expect(neighbours(nx, ny).some(([a, b]) => a === 3 && b === 4)).toBe(true);
  });
});

describe('E. world version and seed grid', () => {
  it('WORLD_VERSION and WORLD_SEED are the documented values (bump the version with any rule change)', () => {
    expect(WORLD_VERSION).toBe(25);
    expect(WORLD_SEED).toBe(0x0e11d1a);
  });

  it('inside the 8×8 seed grid every room is its own concept, id = y·8 + x + 1', () => {
    const ids = new Set<number>();
    for (let y = 0; y < GRID; y++)
      for (let x = 0; x < GRID; x++) {
        const c = generateIsoCell(x, y);
        expect(c.conceptId).toBe(y * GRID + x + 1);
        ids.add(c.conceptId);
      }
    expect(ids.size).toBe(GRID * GRID);
  });
});

describe('world map mode (wraps around the Earth every PERIOD east units)', () => {
  const lap = (x: number, y: number): [number, number] => [x + PERIOD / 2, y - PERIOD / 2]; // one lap east

  it('PERIOD is even, so one lap keeps x and y whole', () => {
    expect(PERIOD % 2).toBe(0);
  });

  it('one lap further on, a room has the same seed, concept, room kind, wall colours and floor', () => {
    for (const [x, y] of sampleCoords(60, 1_000, 13)) {
      const a = generateIsoCell(x, y, 'map');
      const b = generateIsoCell(...lap(x, y), 'map');
      expect(mapConceptAt(...lap(x, y)).id).toBe(mapConceptAt(x, y).id);
      expect([b.seed, b.conceptId, b.room, b.landmark]).toEqual([a.seed, a.conceptId, a.room, a.landmark]);
      expect(b.wall).toEqual(a.wall);
      expect(b.floor).toEqual(a.floor);
    }
  });

  // Known gap (QA-F1, QA-001-002 report): neWall/nwWall are derived from the raw (x, y), not the
  // wrapped room, so walls/doors (and the furniture that avoids the doors) differ one lap away.
  // Fixing it changes world-map output and needs a WORLD_VERSION bump: product-owner decision.
  it.todo('one lap further on, a room has the same walls and furniture (QA-F1)');
});
