/**
 * SEC-006: DELETE /api/me. "No row of the user is left in D1" is checked against every table that
 * has a user column, found from the schema itself: a new table that deleteAccount forgets fails here.
 */
import { env, exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { createSession } from '../../worker/bearer';
import { saveScore, upsertUser } from '../../worker/db';
import { fromB64url } from '../../worker/session';
import { neighbours } from '../../shared/world';

const BASE = 'https://endlessia.fun';

const call = (path: string, init: { method?: string; headers?: Record<string, string>; json?: unknown } = {}) =>
  exports.default.fetch(
    new Request(BASE + path, {
      method: init.method ?? 'GET',
      headers: { ...(init.json !== undefined ? { 'content-type': 'application/json' } : {}), ...init.headers },
      body: init.json !== undefined ? JSON.stringify(init.json) : undefined,
    }),
  );

const deleteMe = (headers: Record<string, string>, json: unknown = { confirm: 'DELETE' }) => call('/api/me', { method: 'DELETE', headers, json });

/** Rows that belong to the user, per table, over every table with a user_id column (and users.id). */
async function rowsOf(userId: string) {
  const { results: tables } = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name != 'd1_migrations'").all<{ name: string }>();
  const counts: Record<string, number> = {};
  for (const { name } of tables) {
    const { results: cols } = await env.DB.prepare(`PRAGMA table_info(${name})`).all<{ name: string }>();
    const col = name === 'users' ? 'id' : cols.some((c) => c.name === 'user_id') ? 'user_id' : null;
    if (!col) continue;
    counts[name] = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${name} WHERE ${col} = ?1`).bind(userId).first<{ n: number }>())!.n;
  }
  return counts;
}
const total = (counts: Record<string, number>) => Object.values(counts).reduce((a, b) => a + b, 0);

/** An account with something in every table: two devices, a walked map, a game in progress, a saved score. */
async function busyAccount(id: string) {
  const user = await upsertUser(env.DB, { id, name: 'Busy', email: `${id}@example.com` });
  const phone = await createSession(env.DB, user.id, 'android');
  const tablet = await createSession(env.DB, user.id, 'ios');
  const auth = { authorization: `Bearer ${phone.token}` };
  const { start } = await (await call('/api/world/state', { headers: auth })).json<{ start: { x: number; y: number } }>();
  const [nx, ny] = neighbours(start.x, start.y)[0];
  expect((await call('/api/world/explore', { method: 'POST', headers: auth, json: { x: nx, y: ny } })).status).toBe(200);
  expect((await call('/api/game/start', { method: 'POST', headers: auth })).status).toBe(200);
  await saveScore(env.DB, user.id, { name: 'Busy', score: 42, rooms: 3, seconds: 60 });
  return { user, phone, tablet, auth };
}

describe('DELETE /api/me', () => {
  it('the schema check sees every table with user data', async () => {
    const { user } = await busyAccount('g_schema-check');
    const counts = await rowsOf(user.id);
    expect(Object.keys(counts).sort()).toEqual(['explored', 'games', 'runs', 'scores', 'sessions', 'starts', 'users']);
    for (const table of ['users', 'sessions', 'explored', 'starts', 'games', 'runs']) expect(counts[table], table).toBeGreaterThan(0);
  });

  it('with a bearer token: removes every row of the user and signs every device out', async () => {
    const { user, phone, tablet, auth } = await busyAccount('g_delete-bearer');
    const res = await deleteMe(auth);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get('set-cookie')).toBeNull();
    expect(total(await rowsOf(user.id))).toBe(0);
    for (const token of [phone.token, tablet.token]) expect((await call('/api/me', { headers: { authorization: `Bearer ${token}` } })).status).toBe(401);
  });

  it('leaves other users alone', async () => {
    const other = await busyAccount('g_delete-bystander');
    const before = await rowsOf(other.user.id);
    const { auth } = await busyAccount('g_delete-target');
    expect((await deleteMe(auth)).status).toBe(200);
    expect(await rowsOf(other.user.id)).toEqual(before);
    expect((await call('/api/me', { headers: other.auth })).status).toBe(200);
  });

  it('with the web cookie: removes the guest and clears the cookie', async () => {
    const signIn = await call('/auth/guest', { method: 'POST' });
    const cookie = signIn.headers.get('set-cookie')!.split(';')[0];
    const { start } = await (await call('/api/world/state', { headers: { cookie } })).json<{ start: { x: number; y: number } }>();
    const [nx, ny] = neighbours(start.x, start.y)[0];
    await call('/api/world/explore', { method: 'POST', headers: { cookie }, json: { x: nx, y: ny } });
    // the cookie payload is readable (only signed): base64url JSON before the dot
    const id = JSON.parse(new TextDecoder().decode(fromB64url(cookie.slice('endlessia='.length).split('.')[0]))).userId as string;
    expect(id).toMatch(/^guest_/);
    expect(total(await rowsOf(id))).toBeGreaterThan(0);
    const res = await deleteMe({ cookie });
    expect(res.status).toBe(200);
    expect(res.headers.get('set-cookie')).toMatch(/^endlessia=;.*Max-Age=0/i);
    expect((await call('/api/me', { headers: { cookie } })).status).toBe(401);
    expect(total(await rowsOf(id))).toBe(0);
  });

  it.each([
    ['no body', undefined],
    ['no confirm', {}],
    ['another word', { confirm: 'yes' }],
    ['lower case', { confirm: 'delete' }],
  ])('without { confirm: "DELETE" } (%s) it is 400 and nothing is deleted', async (_label, json) => {
    const { user, auth } = await busyAccount(`g_delete-unconfirmed-${_label.replace(/\W/g, '')}`);
    const before = await rowsOf(user.id);
    const res = await call('/api/me', { method: 'DELETE', headers: auth, json });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'bad_request', detail: 'confirm' });
    expect(await rowsOf(user.id)).toEqual(before);
  });

  it('needs a signed-in user', async () => {
    expect((await deleteMe({})).status).toBe(401);
    expect((await deleteMe({ authorization: `Bearer ${'a'.repeat(43)}` })).status).toBe(401);
  });

  it('a native origin may call it (CORS allows DELETE)', async () => {
    const pre = await call('/api/me', {
      method: 'OPTIONS',
      headers: { origin: 'https://localhost', 'access-control-request-method': 'DELETE', 'access-control-request-headers': 'authorization,content-type' },
    });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-methods')).toContain('DELETE');
  });
});
