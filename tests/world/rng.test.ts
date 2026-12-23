/** QA-002: the seeded randomness every room is built from (shared/world/rng.ts, constants.ts). */
import { describe, expect, it } from 'vitest';
import { Rng, START_SPREAD, hash, randomStart } from '../../shared/world';

describe('hash()', () => {
  it('is a pure 32-bit function of its integer arguments, including negatives', () => {
    for (const args of [[0], [1, 2], [-1, -2], [0x150, -4871, -1300], [2 ** 31 - 1, -(2 ** 31)]]) {
      const h = hash(...args);
      expect(h).toBe(hash(...args));
      expect(Number.isInteger(h) && h >= 0 && h < 2 ** 32).toBe(true);
    }
  });

  it('depends on argument order and on every argument', () => {
    expect(hash(1, 2)).not.toBe(hash(2, 1));
    expect(hash(0x150, 3, 4)).not.toBe(hash(0x150, 3, 5));
    expect(hash(0x150, 3, 4)).not.toBe(hash(0x151, 3, 4));
  });
});

describe('Rng (mulberry32)', () => {
  it('the same seed gives the same sequence', () => {
    const a = new Rng(1234);
    const b = new Rng(1234);
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next());
  });

  it('different seeds give different sequences (1000 seeds, all distinct)', () => {
    const seqs = new Set<string>();
    for (let s = 1; s <= 1000; s++) {
      const r = new Rng(s);
      seqs.add([r.next(), r.next(), r.next()].join());
    }
    expect(seqs.size).toBe(1000);
  });

  it('seed 0 is replaced by a fixed non-zero seed (documented fallback)', () => {
    expect(new Rng(0).next()).toBe(new Rng(0x9e3779b9).next());
  });

  it('stays inside its ranges', () => {
    const r = new Rng(99);
    for (let i = 0; i < 2000; i++) {
      const v = r.next();
      expect(v >= 0 && v < 1).toBe(true);
      const n = r.int(-3, 5);
      expect(Number.isInteger(n) && n >= -3 && n <= 5).toBe(true);
    }
    expect(r.pick(['only'])).toBe('only');
    expect(r.weighted([['a', 0], ['b', 1]] as const)).toBe('b');
  });
});

describe('randomStart()', () => {
  it('is deterministic for a given source of numbers and stays within START_SPREAD', () => {
    const fixed = (v: number) => () => v;
    expect(randomStart(fixed(0))).toEqual({ x: -START_SPREAD, y: -START_SPREAD });
    expect(randomStart(fixed(0.5))).toEqual({ x: 0, y: 0 });
    expect(randomStart(fixed(0.9999999))).toEqual({ x: START_SPREAD, y: START_SPREAD });
  });
});
