/**
 * AUTH-001: bearer sessions for the native apps (ADR-012, 06 §2 and §4, 09 §5).
 * Sessions are created with worker/bearer.ts directly: the sign-in endpoints that hand tokens out
 * come with AUTH-002/003. Time is moved with fake Date only, timers keep running.
 */
import { env, exports } from 'cloudflare:workers';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ABSOLUTE_MS, IDLE_MS, createSession, hashToken, revokeSession, revokeUserSessions } from '../../worker/bearer';
import { deleteUser, upsertUser } from '../../worker/db';

const BASE = 'https://endlessia.fun';
const DAY = 24 * 3600 * 1000;
const MINUTE = 60 * 1000;
const T0 = Date.UTC(2026, 0, 1);

let n = 0;
const newUser = async (guest = false) => {
  const id = guest ? `guest_bearer${++n}` : `g_bearer${++n}`;
  return upsertUser(env.DB, { id, name: guest ? 'Guest' : `Player ${n}`, email: guest ? '' : `p${n}@example.com` });
};

const call = (path: string, headers: Record<string, string> = {}, method = 'GET') =>
  exports.default.fetch(new Request(BASE + path, { method, headers }));

const me = (token: string, extra: Record<string, string> = {}) => call('/api/me', { authorization: `Bearer ${token}`, ...extra });

const row = (token: string) =>
  hashToken(token).then((h) =>
    env.DB.prepare('SELECT * FROM sessions WHERE token_hash = ?1').bind(h).first<{ last_seen_at: number; idle_expires_at: number; absolute_expires_at: number | null }>(),
  );

const at = (time: number) => vi.setSystemTime(time);

afterEach(() => {
  vi.useRealTimers();
});

describe('a valid bearer token', () => {
  it('signs the request in: /api/me is 200 for that user', async () => {
    const u = await newUser();
    const { token } = await createSession(env.DB, u.id, 'android');
    const res = await me(token);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ name: u.name, email: u.email, age: null, guest: false });
  });

  it('works for a guest, and on the routes that need a user', async () => {
    const u = await newUser(true);
    const { token } = await createSession(env.DB, u.id, 'ios');
    expect(await (await me(token)).json()).toMatchObject({ guest: true });
    const state = await call('/api/world/state', { authorization: `Bearer ${token}` });
    expect(state.status).toBe(200);
    expect((await state.json<{ explored: unknown[] }>()).explored).toHaveLength(1);
  });

  it('never sets a cookie', async () => {
    const { token } = await createSession(env.DB, (await newUser()).id, 'android');
    expect((await me(token)).headers.get('set-cookie')).toBeNull();
  });

  it('is a fresh 43-character base64url value each time', async () => {
    const u = await newUser();
    const a = await createSession(env.DB, u.id, 'android');
    const b = await createSession(env.DB, u.id, 'android');
    expect(a.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(a.token).not.toBe(b.token);
  });
});

describe('a bad Authorization header is 401', () => {
  it.each([
    ['empty', ''],
    ['scheme only', 'Bearer '],
    ['another scheme', 'Basic dXNlcjpwYXNz'],
    ['too short', `Bearer ${'a'.repeat(42)}`],
    ['too long', `Bearer ${'a'.repeat(44)}`],
    ['not base64url', `Bearer ${'+'.repeat(43)}`],
    ['unknown token', `Bearer ${'a'.repeat(43)}`],
  ])('%s', async (_label, authorization) => {
    const res = await call('/api/me', { authorization });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'unauthorized' });
  });

  it('also on public routes (the header alone decides)', async () => {
    expect((await call('/api/config', { authorization: 'Bearer nope' })).status).toBe(401);
  });
});

describe('revocation', () => {
  it('a revoked token is 401 at once', async () => {
    const { token } = await createSession(env.DB, (await newUser()).id, 'android');
    expect((await me(token)).status).toBe(200);
    await revokeSession(env.DB, token);
    expect((await me(token)).status).toBe(401);
  });

  it('signing a user out everywhere ends all their sessions, not others', async () => {
    const u = await newUser();
    const other = await newUser();
    const a = await createSession(env.DB, u.id, 'android');
    const b = await createSession(env.DB, u.id, 'ios');
    const c = await createSession(env.DB, other.id, 'ios');
    await revokeUserSessions(env.DB, u.id);
    expect((await me(a.token)).status).toBe(401);
    expect((await me(b.token)).status).toBe(401);
    expect((await me(c.token)).status).toBe(200);
  });

  it('removing a guest removes their sessions too', async () => {
    const u = await newUser(true);
    const { token } = await createSession(env.DB, u.id, 'android');
    await deleteUser(env.DB, u.id);
    expect((await me(token)).status).toBe(401);
    expect(await row(token)).toBeNull();
  });
});

describe('bearer and cookie together', () => {
  const cookieOfNewGuest = async () => (await call('/auth/guest', {}, 'POST')).headers.get('set-cookie')!.split(';')[0];

  it('a valid bearer wins over a cookie of another user', async () => {
    const u = await newUser();
    const { token } = await createSession(env.DB, u.id, 'android');
    const res = await me(token, { cookie: await cookieOfNewGuest() });
    expect(await res.json()).toMatchObject({ name: u.name, guest: false });
  });

  it('an invalid bearer with a valid cookie is 401: the cookie is not read', async () => {
    const cookie = await cookieOfNewGuest();
    expect((await call('/api/me', { cookie })).status).toBe(200);
    expect((await call('/api/me', { cookie, authorization: `Bearer ${'a'.repeat(43)}` })).status).toBe(401);
  });

  it('the web sign-in routes ignore Authorization and keep using the cookie', async () => {
    const res = await call('/auth/guest', { authorization: 'Bearer nope' }, 'POST');
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toMatch(/^endlessia=/);
  });
});

describe('only SHA-256(token) is stored', () => {
  it('no column of any sessions row contains the raw token', async () => {
    const tokens = await Promise.all([newUser(), newUser(true)].map(async (u) => (await createSession(env.DB, (await u).id, 'android')).token));
    const { results } = await env.DB.prepare('SELECT * FROM sessions').all<Record<string, unknown>>();
    expect(results.length).toBeGreaterThanOrEqual(2);
    const dump = JSON.stringify(results);
    for (const token of tokens) {
      expect(dump).not.toContain(token);
      const stored = results.find((r) => r.token_hash === token);
      expect(stored).toBeUndefined();
      const hash = await hashToken(token);
      expect(hash).toMatch(/^[0-9a-f]{64}$/);
      expect(results.some((r) => r.token_hash === hash)).toBe(true);
    }
  });

  it('the hash is SHA-256 of the token text', async () => {
    const known = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('abc'));
    const hex = Array.from(new Uint8Array(known), (b) => b.toString(16).padStart(2, '0')).join('');
    expect(await hashToken('abc')).toBe(hex);
    expect(hex).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

describe('lifetime (ADR-012)', () => {
  it('the limits are 30/180 days for accounts and 180 days idle for guests', () => {
    expect(IDLE_MS).toEqual({ account: 30 * DAY, guest: 180 * DAY });
    expect(ABSOLUTE_MS).toEqual({ account: 180 * DAY, guest: null });
  });

  it('account: 29 days unused is 200', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { token } = await createSession(env.DB, (await newUser()).id, 'android', T0);
    at(T0 + 29 * DAY);
    expect((await me(token)).status).toBe(200);
  });

  it('account: 31 days unused is 401 and the row is deleted', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { token, expiresAt } = await createSession(env.DB, (await newUser()).id, 'android', T0);
    expect(expiresAt).toBe(T0 + 30 * DAY);
    at(T0 + 31 * DAY);
    expect((await me(token)).status).toBe(401);
    expect(await row(token)).toBeNull();
  });

  it('account: used every day, it still ends after 180 days', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { token } = await createSession(env.DB, (await newUser()).id, 'android', T0);
    for (let d = 1; d < 180; d++) {
      at(T0 + d * DAY);
      expect((await me(token)).status, `day ${d}`).toBe(200);
    }
    at(T0 + 180 * DAY - MINUTE);
    expect((await me(token)).status).toBe(200);
    expect((await row(token))!.idle_expires_at).toBeGreaterThan(T0 + 180 * DAY);
    at(T0 + 181 * DAY);
    expect((await me(token)).status).toBe(401);
    expect(await row(token)).toBeNull();
  });

  it('guest: 179 days unused is 200, 181 days unused is 401', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const kept = await createSession(env.DB, (await newUser(true)).id, 'ios', T0);
    const lost = await createSession(env.DB, (await newUser(true)).id, 'ios', T0);
    expect(lost.expiresAt).toBe(T0 + 180 * DAY);
    at(T0 + 179 * DAY);
    expect((await me(kept.token)).status).toBe(200);
    at(T0 + 181 * DAY);
    expect((await me(lost.token)).status).toBe(401);
  });

  it('guest: has no absolute limit, regular use keeps it going past 180 days', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { token } = await createSession(env.DB, (await newUser(true)).id, 'ios', T0);
    expect((await row(token))!.absolute_expires_at).toBeNull();
    for (const d of [100, 200, 300, 400]) {
      at(T0 + d * DAY);
      expect((await me(token)).status, `day ${d}`).toBe(200);
    }
  });

  it('use extends the idle window at most once per 24 hours', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const { token } = await createSession(env.DB, (await newUser()).id, 'android', T0);
    at(T0 + 23 * 3600 * 1000);
    await me(token);
    expect((await row(token))!.last_seen_at).toBe(T0);
    at(T0 + DAY);
    await me(token);
    expect(await row(token)).toMatchObject({ last_seen_at: T0 + DAY, idle_expires_at: T0 + DAY + 30 * DAY });
    at(T0 + DAY + 3600 * 1000);
    await me(token);
    expect((await row(token))!.last_seen_at).toBe(T0 + DAY);
  });
});
