/**
 * QA-003: POST /api/world/explore through the whole Worker (session middleware, requireUser, D1).
 * Requests go to the Worker's default export; the local D1 is fresh for this file.
 */
import { env, exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { cellKey, neighbours } from '../../shared/world';

const BASE = 'https://endlessia.fun';

const call = (path: string, init: RequestInit = {}, cookie?: string) =>
  exports.default.fetch(
    new Request(BASE + path, {
      ...init,
      headers: { ...(cookie ? { cookie } : {}), ...(init.body ? { 'content-type': 'application/json' } : {}) },
    }),
  );

const exploreAt = (cookie: string | undefined, x: unknown, y: unknown) =>
  call('/api/world/explore', { method: 'POST', body: JSON.stringify({ x, y }) }, cookie);

/** A new guest: returns the session cookie and the start cell of their map. */
async function guest() {
  const res = await call('/auth/guest', { method: 'POST' });
  expect(res.status).toBe(200);
  const cookie = res.headers.get('set-cookie')!.split(';')[0];
  const state = await (await call('/api/world/state', {}, cookie)).json<{ start: { x: number; y: number }; explored: [number, number][] }>();
  return { cookie, start: state.start, explored: state.explored };
}

const exploredOf = async (cookie: string) =>
  new Set((await (await call('/api/world/state', {}, cookie)).json<{ explored: [number, number][] }>()).explored.map(([x, y]) => cellKey(x, y)));

describe('POST /api/world/explore', () => {
  it('needs a signed-in user', async () => {
    const res = await exploreAt(undefined, 0, 0);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'unauthorized' });
  });

  it('ignores a session cookie that was not signed with SESSION_SECRET', async () => {
    const { cookie } = await guest();
    const [name, value] = cookie.split('=');
    const forged = `${name}=${value.slice(0, -2)}xx`;
    expect((await exploreAt(forged, 0, 0)).status).toBe(401);
  });

  it('a new guest has only the start cell explored', async () => {
    const { start, explored } = await guest();
    expect(explored).toEqual([[start.x, start.y]]);
  });

  it('explores a neighbour of an explored cell and stores it in D1', async () => {
    const { cookie, start } = await guest();
    const [nx, ny] = neighbours(start.x, start.y)[0];
    const res = await exploreAt(cookie, nx, ny);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(await exploredOf(cookie)).toEqual(new Set([cellKey(start.x, start.y), cellKey(nx, ny)]));
  });

  it('is idempotent: exploring the same cell twice keeps one row', async () => {
    const { cookie, start } = await guest();
    const [nx, ny] = neighbours(start.x, start.y)[0];
    expect((await exploreAt(cookie, nx, ny)).status).toBe(200);
    expect((await exploreAt(cookie, nx, ny)).status).toBe(200);
    expect((await exploreAt(cookie, start.x, start.y)).status).toBe(200);
    expect((await exploreAt(cookie, start.x, start.y)).status).toBe(200);
    expect((await exploredOf(cookie)).size).toBe(2);
  });

  it('refuses a cell that does not touch the explored area (no jumping)', async () => {
    const { cookie, start } = await guest();
    const res = await exploreAt(cookie, start.x + 5, start.y + 5);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'not_adjacent' });
    expect((await exploredOf(cookie)).size).toBe(1);
  });

  it('can walk further step by step', async () => {
    const { cookie, start } = await guest();
    for (let i = 1; i <= 3; i++) expect((await exploreAt(cookie, start.x + i, start.y)).status).toBe(200);
    expect((await exploredOf(cookie)).size).toBe(4);
  });

  it.each([
    ['missing', undefined, undefined],
    ['not a number', 'a', 1],
    ['infinite', 1, 'Infinity'],
  ])('rejects %s coordinates with 400', async (_label, x, y) => {
    const { cookie } = await guest();
    const res = await exploreAt(cookie, x, y);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'bad_params' });
  });

  it("one user's exploring does not change another's map", async () => {
    const a = await guest();
    const b = await guest();
    const [nx, ny] = neighbours(a.start.x, a.start.y)[0];
    expect((await exploreAt(a.cookie, nx, ny)).status).toBe(200);
    expect((await exploredOf(b.cookie)).size).toBe(1);
    const rows = await env.DB.prepare('SELECT COUNT(*) AS n FROM explored WHERE user_id LIKE ?1').bind('guest_%').first<{ n: number }>();
    expect(rows!.n).toBeGreaterThanOrEqual(2);
  });
});
