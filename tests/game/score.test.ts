/** Leaderboard score and names (shared/game/score.ts). */
import { describe, expect, it } from 'vitest';
import { NAME_MAX, cleanName, gameScore } from '../../shared/game/score';

describe('gameScore()', () => {
  it('is rooms × 10000 / average seconds per room', () => {
    expect(gameScore(10, 100)).toBe(10_000); // 10 rooms, 10 s each
    expect(gameScore(4, 8)).toBe(20_000);
  });

  it('never rewards a tiny or broken time with more than 1 s per room', () => {
    expect(gameScore(5, 0)).toBe(50_000);
    expect(gameScore(5, 0.001)).toBe(50_000);
    expect(gameScore(5, Number.NaN)).toBe(50_000);
  });

  it('is zero without rooms', () => {
    expect(gameScore(0, 10)).toBe(0);
    expect(gameScore(-3, 10)).toBe(0);
    expect(gameScore(Number.NaN, 10)).toBe(0);
  });
});

describe('cleanName()', () => {
  it('strips control and invisible characters, collapses spaces and trims', () => {
    expect(cleanName('  Ada\u0000 ​  Lovelace\n ')).toBe('Ada Lovelace');
    expect(cleanName('‮evil')).toBe('evil');
    expect(cleanName(undefined)).toBe('');
  });

  it('keeps at most NAME_MAX characters, counting emoji as one', () => {
    expect([...cleanName('x'.repeat(40))]).toHaveLength(NAME_MAX);
    expect([...cleanName('🎮'.repeat(30))]).toHaveLength(NAME_MAX);
  });
});
