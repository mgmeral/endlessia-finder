/**
 * Bearer sessions for the native apps (ADR-012). The web keeps the signed cookie (session.ts).
 *
 * Token: 32 random bytes, base64url (43 characters), returned once by the sign-in endpoint and kept
 * only in the device's secure storage. D1 holds SHA-256(token) as the primary key, so a lookup never
 * compares the raw token and a database leak gives no usable token. Never log a token or the
 * Authorization header.
 *
 * Lifetime: an account session ends after 30 days without use or 180 days after sign-in, whichever
 * comes first; a guest session after 180 days without use (a guest cannot sign in again, so the
 * token is the account's only key). Use extends the idle window at most once per 24 h.
 */

type SessionKind = 'guest' | 'account';
export type Platform = 'android' | 'ios';

const DAY = 24 * 3600 * 1000;
export const IDLE_MS: Record<SessionKind, number> = { account: 30 * DAY, guest: 180 * DAY };
export const ABSOLUTE_MS: Record<SessionKind, number | null> = { account: 180 * DAY, guest: null };
const TOUCH_MS = DAY;

const TOKEN = /^Bearer ([A-Za-z0-9_-]{43})$/;

interface Row {
  user_id: string;
  kind: SessionKind;
  created_at: number;
  last_seen_at: number;
  idle_expires_at: number;
  absolute_expires_at: number | null;
}

/** Same statements as migrations/0004_sessions.sql, run once per isolate (see ensureScores in db.ts). */
let sessionsReady: Promise<unknown> | null = null;
export const ensureSessions = (db: D1Database) =>
  (sessionsReady ??= db
    .batch([
      db.prepare(
        `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL,
         kind TEXT NOT NULL CHECK (kind IN ('guest', 'account')), platform TEXT NOT NULL CHECK (platform IN ('android', 'ios')),
         created_at INTEGER NOT NULL, last_seen_at INTEGER NOT NULL, idle_expires_at INTEGER NOT NULL, absolute_expires_at INTEGER) WITHOUT ROWID`,
      ),
      db.prepare('CREATE INDEX IF NOT EXISTS sessions_by_user ON sessions (user_id)'),
      db.prepare('CREATE INDEX IF NOT EXISTS sessions_by_idle ON sessions (idle_expires_at)'),
    ])
    .catch((e) => {
      sessionsReady = null;
      throw e;
    }));

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function hashToken(token: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
  return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}

const kindOf = (userId: string): SessionKind => (userId.startsWith('guest_') ? 'guest' : 'account');

/** When a session ends if it is not used again: the earlier of the idle and the absolute limit. */
const expiresAt = (r: Pick<Row, 'idle_expires_at' | 'absolute_expires_at'>) =>
  r.absolute_expires_at === null ? r.idle_expires_at : Math.min(r.idle_expires_at, r.absolute_expires_at);

/**
 * A new session for a user who has just authenticated. The token is always made here, never taken
 * from the client (no session fixation). Returns the raw token: hand it out once, never store it.
 */
export async function createSession(db: D1Database, userId: string, platform: Platform, now = Date.now()) {
  await ensureSessions(db);
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const kind = kindOf(userId);
  const absolute = ABSOLUTE_MS[kind];
  const row = { idle_expires_at: now + IDLE_MS[kind], absolute_expires_at: absolute === null ? null : now + absolute };
  await db
    .prepare(
      `INSERT INTO sessions (token_hash, user_id, kind, platform, created_at, last_seen_at, idle_expires_at, absolute_expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6, ?7)`,
    )
    .bind(await hashToken(token), userId, kind, platform, now, row.idle_expires_at, row.absolute_expires_at)
    .run();
  return { token, expiresAt: expiresAt(row) };
}

/**
 * The user id behind an `Authorization` header value, or null when it is malformed, unknown,
 * expired or revoked. An expired session is deleted; a used one is extended (at most once per 24 h).
 */
export async function authenticate(db: D1Database, header: string, now = Date.now()): Promise<string | null> {
  const m = TOKEN.exec(header);
  if (!m) return null;
  await ensureSessions(db);
  const hash = await hashToken(m[1]);
  const row = await db
    .prepare('SELECT user_id, kind, created_at, last_seen_at, idle_expires_at, absolute_expires_at FROM sessions WHERE token_hash = ?1')
    .bind(hash)
    .first<Row>();
  if (!row) return null;
  if (now > expiresAt(row)) {
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(hash).run();
    return null;
  }
  if (now - row.last_seen_at >= TOUCH_MS) {
    await db
      .prepare('UPDATE sessions SET last_seen_at = ?2, idle_expires_at = ?3 WHERE token_hash = ?1')
      .bind(hash, now, now + IDLE_MS[row.kind])
      .run();
  }
  return row.user_id;
}

/** Signs one device out: its token stops working at once. */
export async function revokeSession(db: D1Database, token: string) {
  await ensureSessions(db);
  await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(await hashToken(token)).run();
}

/** Signs a user out everywhere (account deletion, guest removal). */
export async function revokeUserSessions(db: D1Database, userId: string) {
  await ensureSessions(db);
  await db.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(userId).run();
}
