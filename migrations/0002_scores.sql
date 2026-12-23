-- Game mode leaderboard: each user's best run. The Worker also creates this table on first use,
-- because the Git-connected deploy runs `wrangler deploy` without applying migrations.
CREATE TABLE IF NOT EXISTS scores (
  user_id    TEXT PRIMARY KEY,
  name       TEXT    NOT NULL,
  score      INTEGER NOT NULL,
  rooms      INTEGER NOT NULL,
  seconds    REAL    NOT NULL,
  updated_at TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS scores_by_score ON scores (score DESC);
