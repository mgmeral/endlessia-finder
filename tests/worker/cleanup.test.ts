/**
 * SEC-007: the nightly cleanup (worker/cleanup.ts) and its Cron handler. Users are created at fixed
 * past times with a fake Date; the cleanup then runs at NOW.
 */
import { createExecutionContext, createScheduledController, waitOnExecutionContext } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSession, hashToken } from '../../worker/bearer';
import { GUESTS_PER_RUN, cleanup } from '../../worker/cleanup';
import { upsertUser } from '../../worker/db';
import worker from '../../worker/index';

const DAY = 24 * 3600 * 1000;
const NOW = Date.UTC(2027, 5, 1, 3, 17);

afterEach(() => {
  vi.useRealTimers();
});

/** A user whose row was written `daysAgo` days before NOW. */
async function userAt(id: string, daysAgo: number) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW - daysAgo * DAY);
  const u = await upsertUser(env.DB, { id, name: id, email: '' });
  vi.useRealTimers();
  return u;
}

/** A native session created `createdDaysAgo` and last used `usedDaysAgo` days before NOW. */
async function sessionAt(userId: string, createdDaysAgo: number, usedDaysAgo = createdDaysAgo) {
  const kind = userId.startsWith('guest_') ? 'guest' : 'account';
  const { token } = await createSession(env.DB, userId, 'android', NOW - createdDaysAgo * DAY);
  const lastSeen = NOW - usedDaysAgo * DAY;
  await env.DB.prepare('UPDATE sessions SET last_seen_at = ?2, idle_expires_at = ?3 WHERE token_hash = ?1')
    .bind(await hashToken(token), lastSeen, lastSeen + (kind === 'guest' ? 180 : 30) * DAY)
    .run();
  return token;
}

const userExists = async (id: string) => (await env.DB.prepare('SELECT 1 FROM users WHERE id = ?1').bind(id).first()) !== null;
const sessionExists = async (token: string) => (await env.DB.prepare('SELECT 1 FROM sessions WHERE token_hash = ?1').bind(await hashToken(token)).first()) !== null;

describe('cleanup', () => {
  it('removes web guests older than the cookie, with their rows, and keeps younger ones', async () => {
    await userAt('guest_web_old', 40);
    await env.DB.prepare('INSERT INTO explored (user_id, x, y) VALUES (?1, 1, 1)').bind('guest_web_old').run();
    await userAt('guest_web_young', 10);
    await userAt('guest_web_edge', 30);
    await cleanup(env.DB, NOW);
    expect(await userExists('guest_web_old')).toBe(false);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM explored WHERE user_id = 'guest_web_old'").first<{ n: number }>())!.n).toBe(0);
    expect(await userExists('guest_web_young')).toBe(true);
    expect(await userExists('guest_web_edge')).toBe(true);
  });

  it('keeps an old native guest whose session is still in use', async () => {
    await userAt('guest_native_live', 200);
    const token = await sessionAt('guest_native_live', 200, 10);
    await cleanup(env.DB, NOW);
    expect(await userExists('guest_native_live')).toBe(true);
    expect(await sessionExists(token)).toBe(true);
  });

  it('removes a native guest after 180 days without use: session and account', async () => {
    await userAt('guest_native_idle', 400);
    const token = await sessionAt('guest_native_idle', 400, 181);
    await cleanup(env.DB, NOW);
    expect(await sessionExists(token)).toBe(false);
    expect(await userExists('guest_native_idle')).toBe(false);
  });

  it('removes expired account sessions (30 days idle, 180 days absolute) but never the account', async () => {
    await userAt('g_cleanup_idle', 400);
    const idle = await sessionAt('g_cleanup_idle', 60, 31);
    await userAt('g_cleanup_absolute', 400);
    const absolute = await sessionAt('g_cleanup_absolute', 181, 1);
    await userAt('g_cleanup_live', 400);
    const live = await sessionAt('g_cleanup_live', 100, 2);
    await cleanup(env.DB, NOW);
    expect(await sessionExists(idle)).toBe(false);
    expect(await sessionExists(absolute)).toBe(false);
    expect(await sessionExists(live)).toBe(true);
    for (const id of ['g_cleanup_idle', 'g_cleanup_absolute', 'g_cleanup_live']) expect(await userExists(id), id).toBe(true);
  });

  it('matches the guest_ prefix literally ("_" is not a wildcard)', async () => {
    await userAt('guestX_lookalike', 400);
    await cleanup(env.DB, NOW);
    expect(await userExists('guestX_lookalike')).toBe(true);
  });

  it('reports what it removed, and a second run finds nothing more', async () => {
    await userAt('guest_report', 50);
    await userAt('g_report', 500);
    await sessionAt('g_report', 100, 40);
    const first = await cleanup(env.DB, NOW);
    expect(first.guests).toBeGreaterThanOrEqual(1);
    expect(first.sessions).toBeGreaterThanOrEqual(1);
    expect(await cleanup(env.DB, NOW)).toEqual({ sessions: 0, guests: 0 });
  });

  it(`removes at most ${GUESTS_PER_RUN} guests per run`, async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW - 60 * DAY);
    const stmt = env.DB.prepare("INSERT INTO users (id, name, email, age, created_at, updated_at) VALUES (?1, 'Guest', '', NULL, ?2, ?2)");
    const at = new Date().toISOString();
    vi.useRealTimers();
    const n = GUESTS_PER_RUN + 3;
    await env.DB.batch(Array.from({ length: n }, (_, i) => stmt.bind(`guest_bulk${i}`, at)));
    expect((await cleanup(env.DB, NOW)).guests).toBe(GUESTS_PER_RUN);
    expect((await cleanup(env.DB, NOW)).guests).toBe(3);
  });
});

describe('the Cron handler', () => {
  it('runs the cleanup', async () => {
    await userAt('guest_cron', 365);
    const ctx = createExecutionContext();
    worker.scheduled(createScheduledController({ scheduledTime: Date.now(), cron: '17 3 * * *' }), env, ctx);
    await waitOnExecutionContext(ctx);
    expect(await userExists('guest_cron')).toBe(false);
  });
});
