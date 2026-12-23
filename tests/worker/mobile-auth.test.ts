/**
 * AUTH-003: native guest sign-in and sign-out (06 §4.1). Every test uses its own client IP, so the
 * per-IP rate limit of one test never reaches another.
 */
import { env, exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { createSession, hashToken } from '../../worker/bearer';
import { upsertUser } from '../../worker/db';
import { neighbours } from '../../shared/world';

const BASE = 'https://endlessia.fun';
let ipCount = 0;
const newIp = () => `203.0.113.${++ipCount}`;

const call = (path: string, init: { method?: string; headers?: Record<string, string>; json?: unknown } = {}) =>
  exports.default.fetch(
    new Request(BASE + path, {
      method: init.method ?? 'GET',
      headers: { ...(init.json !== undefined ? { 'content-type': 'application/json' } : {}), ...init.headers },
      body: init.json !== undefined ? JSON.stringify(init.json) : undefined,
    }),
  );

const signInGuest = (platform: unknown = 'android', ip = newIp()) =>
  call('/auth/mobile/guest', { method: 'POST', headers: { 'cf-connecting-ip': ip }, json: { platform } });

type GuestReply = { token: string; expiresAt: number; user: { name: string; guest: boolean } };

async function guest(platform: 'android' | 'ios' = 'android') {
  const res = await signInGuest(platform);
  expect(res.status).toBe(200);
  return res.json<GuestReply>();
}

const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
const logout = (headers: Record<string, string> = {}) => call('/auth/mobile/logout', { method: 'POST', headers });
const userIdOf = async (token: string) =>
  (await env.DB.prepare('SELECT user_id FROM sessions WHERE token_hash = ?1').bind(await hashToken(token)).first<{ user_id: string }>())?.user_id;

describe('POST /auth/mobile/guest', () => {
  it.each(['android', 'ios'] as const)('creates a guest and returns a bearer token once (%s)', async (platform) => {
    const res = await signInGuest(platform);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('set-cookie')).toBeNull();
    const reply = await res.json<GuestReply>();
    expect(reply.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(reply.user).toEqual({ name: 'Guest', guest: true });
    const DAY = 24 * 3600 * 1000;
    expect(Math.abs(reply.expiresAt - (Date.now() + 180 * DAY))).toBeLessThan(60_000);
    const row = await env.DB.prepare('SELECT user_id, kind, platform FROM sessions WHERE token_hash = ?1').bind(await hashToken(reply.token)).first();
    expect(row).toMatchObject({ kind: 'guest', platform });
    expect(String(row!.user_id)).toMatch(/^guest_[0-9a-f]{24}$/);
  });

  it('every call is a new guest with a new token', async () => {
    const a = await guest();
    const b = await guest();
    expect(a.token).not.toBe(b.token);
    expect(await userIdOf(a.token)).not.toBe(await userIdOf(b.token));
  });

  it.each([
    ['missing', undefined],
    ['unknown', 'windows'],
    ['wrong type', 1],
  ])('needs a platform: %s is 400', async (_label, platform) => {
    const res = await call('/auth/mobile/guest', { method: 'POST', headers: { 'cf-connecting-ip': newIp() }, json: platform === undefined ? {} : { platform } });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'bad_request', detail: 'platform' });
  });

  it('a body that is not JSON is 400', async () => {
    const res = await exports.default.fetch(new Request(`${BASE}/auth/mobile/guest`, { method: 'POST', body: 'x', headers: { 'cf-connecting-ip': newIp() } }));
    expect(res.status).toBe(400);
  });

  it('is limited to 5 per minute per IP: the 6th is 429 with Retry-After, another IP still gets in', async () => {
    const ip = newIp();
    for (let i = 1; i <= 5; i++) expect((await signInGuest('android', ip)).status, `request ${i}`).toBe(200);
    const sixth = await signInGuest('android', ip);
    expect(sixth.status).toBe(429);
    expect(sixth.headers.get('retry-after')).toBe('60');
    expect(await sixth.json()).toEqual({ error: 'rate_limited' });
    expect((await signInGuest('android', newIp())).status).toBe(200);
  });

  it('a GET is not a sign-in', async () => {
    const res = await call('/auth/mobile/guest', { headers: { 'cf-connecting-ip': newIp() } });
    expect(res.status).not.toBe(200);
  });
});

describe('the guest token in use', () => {
  it('/api/me knows the guest', async () => {
    const { token } = await guest();
    const res = await call('/api/me', { headers: bearer(token) });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ name: 'Guest', guest: true });
  });

  it('exploring works with the guest token', async () => {
    const { token } = await guest('ios');
    const state = await (await call('/api/world/state', { headers: bearer(token) })).json<{ start: { x: number; y: number } }>();
    const [nx, ny] = neighbours(state.start.x, state.start.y)[0];
    const res = await call('/api/world/explore', { method: 'POST', headers: bearer(token), json: { x: nx, y: ny } });
    expect(res.status).toBe(200);
    const after = await (await call('/api/world/state', { headers: bearer(token) })).json<{ explored: [number, number][] }>();
    expect(after.explored).toContainEqual([nx, ny]);
  });

  it('a native origin can read the token reply (CORS)', async () => {
    const res = await call('/auth/mobile/guest', {
      method: 'POST',
      headers: { 'cf-connecting-ip': newIp(), origin: 'capacitor://localhost' },
      json: { platform: 'ios' },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('access-control-allow-origin')).toBe('capacitor://localhost');
  });
});

describe('POST /auth/mobile/logout', () => {
  it('ends the session: the token is 401 afterwards', async () => {
    const { token } = await guest();
    const res = await logout(bearer(token));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect((await call('/api/me', { headers: bearer(token) })).status).toBe(401);
    expect((await logout(bearer(token))).status).toBe(401);
  });

  it('a guest is removed altogether: user, map and sessions', async () => {
    const { token } = await guest();
    const uid = (await userIdOf(token))!;
    await logout(bearer(token));
    for (const table of ['users', 'sessions']) {
      const column = table === 'users' ? 'id' : 'user_id';
      const left = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?1`).bind(uid).first<{ n: number }>();
      expect(left!.n, table).toBe(0);
    }
  });

  it("an account keeps its user and its other devices' sessions", async () => {
    const u = await upsertUser(env.DB, { id: 'g_logout1', name: 'Player', email: 'p@example.com' });
    const phone = await createSession(env.DB, u.id, 'android');
    const tablet = await createSession(env.DB, u.id, 'ios');
    expect((await logout(bearer(phone.token))).status).toBe(200);
    expect((await call('/api/me', { headers: bearer(phone.token) })).status).toBe(401);
    expect((await call('/api/me', { headers: bearer(tablet.token) })).status).toBe(200);
  });

  it('needs a bearer token: no auth is 401, a web cookie is 401', async () => {
    expect((await logout()).status).toBe(401);
    const cookie = (await call('/auth/guest', { method: 'POST' })).headers.get('set-cookie')!.split(';')[0];
    expect((await call('/api/me', { headers: { cookie } })).status).toBe(200);
    expect((await logout({ cookie })).status).toBe(401);
    expect((await call('/api/me', { headers: { cookie } })).status).toBe(200);
  });

  it('an unknown token is 401', async () => {
    expect((await logout(bearer('a'.repeat(43)))).status).toBe(401);
  });
});
