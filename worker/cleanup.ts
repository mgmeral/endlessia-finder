/**
 * Nightly cleanup (SEC-007), run by the Cron Trigger in wrangler.toml.
 *
 * 1. Expired bearer sessions are deleted (authenticate() already refuses them; this frees the rows).
 * 2. Guests nobody can reach any more are deleted with everything they own. A guest's only key is
 *    their session: the web cookie is written once, when the guest starts, and expires 30 days later;
 *    a native guest's token lives while it is used (180 days idle, ADR-012). So a guest is gone when
 *    they are older than the cookie's lifetime and have no live native session.
 *
 * Registered accounts are never touched here; they can always sign in again.
 */
import { ensureSessions } from './bearer';
import { deleteAccount } from './db';

const DAY = 24 * 3600 * 1000;
/** The web cookie's lifetime (session.ts) plus a day, so a cookie never outlives its guest. */
const WEB_GUEST_MS = 31 * DAY;
/** Guests deleted per run at most, to stay well inside one invocation's limits; the rest go next night. */
export const GUESTS_PER_RUN = 500;

export async function cleanup(db: D1Database, now = Date.now()) {
  await ensureSessions(db);
  const sessions = await db
    .prepare('DELETE FROM sessions WHERE idle_expires_at < ?1 OR (absolute_expires_at IS NOT NULL AND absolute_expires_at < ?1)')
    .bind(now)
    .run();
  const { results } = await db
    .prepare(
      `SELECT id FROM users
       WHERE id LIKE 'guest\\_%' ESCAPE '\\' AND updated_at < ?1
         AND NOT EXISTS (SELECT 1 FROM sessions WHERE sessions.user_id = users.id)
       LIMIT ?2`,
    )
    .bind(new Date(now - WEB_GUEST_MS).toISOString(), GUESTS_PER_RUN)
    .all<{ id: string }>();
  for (const { id } of results) await deleteAccount(db, id);
  return { sessions: sessions.meta.changes ?? 0, guests: results.length };
}
