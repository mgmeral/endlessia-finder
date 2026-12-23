-- Game mode leaderboard: every saved run (the same player may hold several places; only the top 10
-- are kept). Replaces the one-best-run-per-player `scores` table, whose rows are moved here.
-- The Worker also runs these statements on first use (worker/db.ts), because the Git-connected
-- deploy runs `wrangler deploy` without applying migrations.
CREATE TABLE IF NOT EXISTS runs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    TEXT    NOT NULL,
  name       TEXT    NOT NULL,
  score      INTEGER NOT NULL,
  rooms      INTEGER NOT NULL,
  seconds    REAL    NOT NULL,
  created_at TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS runs_by_score ON runs (score DESC, id ASC);
CREATE INDEX IF NOT EXISTS runs_by_user ON runs (user_id);
INSERT INTO runs (user_id, name, score, rooms, seconds, created_at)
  SELECT user_id, name, score, rooms, seconds, updated_at FROM scores ORDER BY score DESC, updated_at ASC;
DELETE FROM scores;
