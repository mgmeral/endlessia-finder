-- Endlessia (Cloudflare Workers / D1): users and the cells each user has explored.
CREATE TABLE IF NOT EXISTS users (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  age        INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- The start cell is always explored implicitly, it is never stored.
CREATE TABLE IF NOT EXISTS explored (
  user_id TEXT    NOT NULL,
  x       INTEGER NOT NULL,
  y       INTEGER NOT NULL,
  PRIMARY KEY (user_id, x, y)
) WITHOUT ROWID;
