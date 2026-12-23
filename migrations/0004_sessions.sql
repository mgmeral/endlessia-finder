-- Native bearer sessions (ADR-012). Only SHA-256(token) is stored; the raw token never reaches D1 or
-- the logs. Web sign-in keeps using the signed cookie and never writes here. The Worker also creates
-- this table on first use (worker/bearer.ts), because the Git-connected deploy runs `wrangler deploy`
-- without applying migrations.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash          TEXT    PRIMARY KEY,        -- hex SHA-256 of the 32-byte token
  user_id             TEXT    NOT NULL,
  kind                TEXT    NOT NULL CHECK (kind IN ('guest', 'account')),
  platform            TEXT    NOT NULL CHECK (platform IN ('android', 'ios')),
  created_at          INTEGER NOT NULL,           -- unix ms
  last_seen_at        INTEGER NOT NULL,           -- bumped at most once per 24 h
  idle_expires_at     INTEGER NOT NULL,           -- last_seen_at + 30 d (account) / 180 d (guest)
  absolute_expires_at INTEGER                     -- created_at + 180 d (account), NULL for guests
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS sessions_by_user ON sessions (user_id);
CREATE INDEX IF NOT EXISTS sessions_by_idle ON sessions (idle_expires_at);
