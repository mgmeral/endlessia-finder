/** D1 storage for users and exploration. Mirrors server/users.ts (which uses JSON files on disk). */
import { START_CELL, cellKey, neighbours, randomStart } from '../shared/world';
import { ensureSessions, revokeUserSessions } from './bearer';
import type { ScoreRow } from '../shared/game/score';
import type { GameState } from '../shared/game/session';

export interface User {
  id: string;
  name: string;
  email: string;
  age: number | null;
}

export async function upsertUser(db: D1Database, u: { id: string; name: string; email: string }): Promise<User> {
  const now = new Date().toISOString();
  const row = await db
    .prepare(
      `INSERT INTO users (id, name, email, age, created_at, updated_at) VALUES (?1, ?2, ?3, NULL, ?4, ?4)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, email = excluded.email, updated_at = excluded.updated_at
       RETURNING id, name, email, age`,
    )
    .bind(u.id, u.name, u.email, now)
    .first<User>();
  return row!;
}

export const getUser = (db: D1Database, id: string) =>
  db.prepare('SELECT id, name, email, age FROM users WHERE id = ?1').bind(id).first<User>();

/** Remove a user, their map and their native sign-ins completely (guests leaving). */
export async function deleteUser(db: D1Database, id: string) {
  await Promise.all([resetExplored(db, id), revokeUserSessions(db, id)]);
  await db.prepare('DELETE FROM users WHERE id = ?1').bind(id).run();
}

/**
 * Delete an account for good (SEC-006, store rules): the user and every row that belongs to them,
 * in one batch so nothing is left half deleted. The tables created on first use are made sure of
 * first, so the batch never fails on a table this database has not seen yet.
 * Keep this list in step with every table that has a user column.
 */
export async function deleteAccount(db: D1Database, id: string) {
  await Promise.all([ensureScores(db), ensureStarts(db), ensureSessions(db)]);
  const tables = ['sessions', 'explored', 'starts', 'games', 'runs', 'scores'];
  await db.batch([
    ...tables.map((table) => db.prepare(`DELETE FROM ${table} WHERE user_id = ?1`).bind(id)),
    db.prepare('DELETE FROM users WHERE id = ?1').bind(id),
  ]);
}

// ---------------------------------------------------------------- game leaderboard

/**
 * The Git-connected deploy runs `wrangler deploy` without migrations, so the leaderboard tables are
 * created on first use (once per isolate). migrations/0002_scores.sql and 0003_runs.sql hold the same
 * statements. `runs` keeps every saved run (one player may hold several places); the old `scores`
 * table (one best run per player) is moved into it once and stays empty.
 */
const TOP = 10;
let scoresReady: Promise<unknown> | null = null;
const ensureScores = (db: D1Database) =>
  (scoresReady ??= db
    .batch([
      db.prepare('CREATE TABLE IF NOT EXISTS scores (user_id TEXT PRIMARY KEY, name TEXT NOT NULL, score INTEGER NOT NULL, rooms INTEGER NOT NULL, seconds REAL NOT NULL, updated_at TEXT NOT NULL)'),
      db.prepare('CREATE TABLE IF NOT EXISTS games (user_id TEXT PRIMARY KEY, state TEXT NOT NULL, updated_at TEXT NOT NULL)'),
      db.prepare('CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL, name TEXT NOT NULL, score INTEGER NOT NULL, rooms INTEGER NOT NULL, seconds REAL NOT NULL, created_at TEXT NOT NULL)'),
      db.prepare('CREATE INDEX IF NOT EXISTS runs_by_score ON runs (score DESC, id ASC)'),
      db.prepare('CREATE INDEX IF NOT EXISTS runs_by_user ON runs (user_id)'),
      db.prepare(
        `INSERT INTO runs (user_id, name, score, rooms, seconds, created_at)
         SELECT user_id, name, score, rooms, seconds, updated_at FROM scores
         ORDER BY score DESC, updated_at ASC`,
      ),
      db.prepare('DELETE FROM scores'), // copied once: the old table stays empty from now on
    ])
    .catch((e) => {
      scoresReady = null;
      throw e;
    }));

export async function topScores(db: D1Database, n = TOP): Promise<ScoreRow[]> {
  await ensureScores(db);
  const { results } = await db.prepare('SELECT name, score, rooms, seconds FROM runs ORDER BY score DESC, id ASC LIMIT ?1').bind(n).all<ScoreRow>();
  return results;
}

/**
 * Adds this run to the list (every run counts, the same player may appear more than once); runs that
 * fall below the top 10 are dropped. Returns the rank of this run.
 */
export async function saveScore(db: D1Database, userId: string, r: ScoreRow): Promise<number> {
  await ensureScores(db);
  const above = await db.prepare('SELECT count(*) AS n FROM runs WHERE score >= ?1').bind(r.score).first<{ n: number }>();
  await db.batch([
    db.prepare('INSERT INTO runs (user_id, name, score, rooms, seconds, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(userId, r.name, r.score, r.rooms, r.seconds, new Date().toISOString()),
    db.prepare('DELETE FROM runs WHERE id NOT IN (SELECT id FROM runs ORDER BY score DESC, id ASC LIMIT ?1)').bind(TOP),
  ]);
  return (above?.n ?? 0) + 1;
}

/** Game mode: each player's current game (shared/game/session.ts), as JSON. */
export async function getGame(db: D1Database, userId: string): Promise<GameState | null> {
  await ensureScores(db);
  const row = await db.prepare('SELECT state FROM games WHERE user_id = ?1').bind(userId).first<{ state: string }>();
  return row ? (JSON.parse(row.state) as GameState) : null;
}
export async function putGame(db: D1Database, userId: string, g: GameState) {
  await ensureScores(db);
  await db
    .prepare('INSERT INTO games (user_id, state, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(user_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at')
    .bind(userId, JSON.stringify(g), new Date().toISOString())
    .run();
}

export async function deleteScore(db: D1Database, userId: string) {
  await ensureScores(db);
  await db.batch([
    db.prepare('DELETE FROM scores WHERE user_id = ?1').bind(userId),
    db.prepare('DELETE FROM runs WHERE user_id = ?1').bind(userId),
    db.prepare('DELETE FROM games WHERE user_id = ?1').bind(userId),
  ]);
}

// ---------------------------------------------------------------- exploration

/**
 * Where the user's map starts (`starts` table, created on first use like the leaderboard). A fresh
 * map gets a random room; a map explored before starts existed keeps START_CELL. The start counts as
 * explored without a row in `explored`.
 */
let startsReady: Promise<unknown> | null = null;
const ensureStarts = (db: D1Database) =>
  (startsReady ??= db
    .prepare('CREATE TABLE IF NOT EXISTS starts (user_id TEXT PRIMARY KEY, x INTEGER NOT NULL, y INTEGER NOT NULL)')
    .run()
    .catch((e) => {
      startsReady = null;
      throw e;
    }));

async function startOf(db: D1Database, id: string): Promise<{ x: number; y: number }> {
  await ensureStarts(db);
  const row = await db.prepare('SELECT x, y FROM starts WHERE user_id = ?1').bind(id).first<{ x: number; y: number }>();
  if (row) return row;
  const old = await db.prepare('SELECT 1 FROM explored WHERE user_id = ?1 LIMIT 1').bind(id).first();
  const s = old ? START_CELL : randomStart();
  // two first requests at once: whichever lands first wins, both answer with it
  return (await db
    .prepare('INSERT INTO starts (user_id, x, y) VALUES (?1, ?2, ?3) ON CONFLICT(user_id) DO UPDATE SET x = starts.x RETURNING x, y')
    .bind(id, s.x, s.y)
    .first<{ x: number; y: number }>())!;
}

/** Every explored cell of the user, the start cell first. */
export async function explored(db: D1Database, id: string): Promise<[number, number][]> {
  const start = await startOf(db, id);
  const { results } = await db.prepare('SELECT x, y FROM explored WHERE user_id = ?1').bind(id).all<{ x: number; y: number }>();
  const out: [number, number][] = [[start.x, start.y]];
  for (const r of results) if (r.x !== start.x || r.y !== start.y) out.push([r.x, r.y]);
  return out;
}

/** Explored cells inside a rectangle (inclusive bounds), as a set of "x,y" keys, plus the start cell. */
export async function exploredIn(db: D1Database, id: string, x0: number, y0: number, x1: number, y1: number) {
  await ensureStarts(db);
  const { results } = await db
    .prepare(
      `SELECT x, y FROM explored WHERE user_id = ?1 AND x BETWEEN ?2 AND ?3 AND y BETWEEN ?4 AND ?5
       UNION ALL SELECT x, y FROM starts WHERE user_id = ?1`,
    )
    .bind(id, x0, x1, y0, y1)
    .all<{ x: number; y: number }>();
  return new Set(results.map((r) => cellKey(r.x, r.y)));
}

/** A cell may be entered / seen only if it is explored or touches an explored cell (no jumping). */
export const canEnterIn = (set: Set<string>, x: number, y: number) =>
  set.has(cellKey(x, y)) || neighbours(x, y).some(([nx, ny]) => set.has(cellKey(nx, ny)));

/** Forget everything the user explored, start included: the next visit begins in a new random room. */
export async function resetExplored(db: D1Database, id: string) {
  await ensureStarts(db);
  await db.batch([db.prepare('DELETE FROM explored WHERE user_id = ?1').bind(id), db.prepare('DELETE FROM starts WHERE user_id = ?1').bind(id)]);
}

export async function explore(db: D1Database, id: string, x: number, y: number): Promise<boolean> {
  const set = await exploredIn(db, id, x - 1, y - 1, x + 1, y + 1);
  if (!canEnterIn(set, x, y)) return false;
  if (!set.has(cellKey(x, y))) await db.prepare('INSERT OR IGNORE INTO explored (user_id, x, y) VALUES (?1, ?2, ?3)').bind(id, x, y).run();
  return true;
}
