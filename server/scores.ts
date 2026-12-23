import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { ScoreRow } from '../shared/game/score';

/**
 * Game mode leaderboard for local development, in a JSON file: every saved run (the same player may
 * hold several places), best first, only the top 10 kept. An older data/scores.json (one best run per
 * player) is read once as the starting list.
 */
const FILE = path.resolve('data', 'runs.json');
const OLD = path.resolve('data', 'scores.json');
const TOP = 10;
type Run = ScoreRow & { userId: string; at: string };

function read(): Run[] {
  if (existsSync(FILE)) return JSON.parse(readFileSync(FILE, 'utf8'));
  if (!existsSync(OLD)) return [];
  const old: Record<string, ScoreRow & { at: string }> = JSON.parse(readFileSync(OLD, 'utf8'));
  return Object.entries(old)
    .map(([userId, b]) => ({ ...b, userId }))
    .sort((a, b) => b.score - a.score || a.at.localeCompare(b.at));
}
const write = (runs: Run[]) => writeFileSync(FILE, JSON.stringify(runs, null, 2));

export const topScores = (n = TOP): ScoreRow[] => read().slice(0, n).map(({ name, score, rooms, seconds }) => ({ name, score, rooms, seconds }));

/** Adds this run (a tie goes after the earlier runs); runs below the top 10 are dropped. Returns its rank. */
export function saveScore(userId: string, row: ScoreRow): number {
  const runs = read();
  const rank = runs.filter((r) => r.score >= row.score).length + 1;
  runs.splice(rank - 1, 0, { ...row, userId, at: new Date().toISOString() });
  write(runs.slice(0, TOP));
  return rank;
}

export function deleteScore(userId: string) {
  const runs = read();
  const left = runs.filter((r) => r.userId !== userId);
  if (left.length !== runs.length) write(left);
}
