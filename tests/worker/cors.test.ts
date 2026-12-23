/**
 * API-005: CORS for the native apps (06 §4, ADR-012 §8). The preflight table of
 * DECISION-CLOSURE-AND-MOB-001-REVIEW.md §3.2 and the CORS row of 09, against the whole Worker.
 */
import { exports } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';

const BASE = 'https://endlessia.fun';
const ANDROID = 'https://localhost';
const IOS = 'capacitor://localhost';

const send = (method: string, path: string, headers: Record<string, string> = {}) =>
  exports.default.fetch(new Request(BASE + path, { method, headers }));

const preflight = (origin: string, method = 'POST', requestHeaders = 'authorization,content-type', path = '/api/world/explore') =>
  send('OPTIONS', path, { origin, 'access-control-request-method': method, 'access-control-request-headers': requestHeaders });

const acao = (res: Response) => res.headers.get('access-control-allow-origin');
const list = (value: string | null) => (value ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const varyOf = (res: Response) => list(res.headers.get('vary'));

/** What a browser does with a preflight response: is the actual request allowed to follow? */
function browserAllows(res: Response, origin: string, method: string, requestHeaders: string[]) {
  if (!res.ok || acao(res) !== origin) return false;
  const methods = list(res.headers.get('access-control-allow-methods'));
  const headers = list(res.headers.get('access-control-allow-headers'));
  const safelisted = ['GET', 'HEAD', 'POST'].includes(method);
  return (safelisted || methods.includes(method.toLowerCase())) && requestHeaders.every((h) => headers.includes(h));
}

describe('preflight (OPTIONS)', () => {
  it.each([ANDROID, IOS])('allows %s with Authorization and Content-Type', async (origin) => {
    const res = await preflight(origin);
    expect(res.status).toBe(204);
    expect(acao(res)).toBe(origin);
    expect(list(res.headers.get('access-control-allow-methods'))).toEqual(['get', 'post', 'delete']);
    expect(list(res.headers.get('access-control-allow-headers'))).toEqual(['authorization', 'content-type']);
    expect(res.headers.get('access-control-max-age')).toBe('600');
    expect(res.headers.get('access-control-allow-credentials')).toBeNull();
    expect(varyOf(res)).toContain('origin');
    expect(browserAllows(res, origin, 'POST', ['authorization', 'content-type'])).toBe(true);
  });

  it.each(['https://evil.example', 'http://localhost', 'https://localhost:8100', 'https://endlessia.fun.evil.example', 'null'])(
    'gives no Access-Control-Allow-Origin to %s',
    async (origin) => {
      const res = await preflight(origin);
      expect(acao(res)).toBeNull();
      expect(res.headers.get('access-control-allow-credentials')).toBeNull();
      expect(browserAllows(res, origin, 'POST', ['authorization'])).toBe(false);
    },
  );

  it('does not allow PUT', async () => {
    const res = await preflight(ANDROID, 'PUT');
    expect(browserAllows(res, ANDROID, 'PUT', ['authorization'])).toBe(false);
  });

  it('does not allow other request headers', async () => {
    const res = await preflight(ANDROID, 'POST', 'x-foo');
    expect(browserAllows(res, ANDROID, 'POST', ['x-foo'])).toBe(false);
  });

  it('is answered before the auth layer: no cookie, no bearer, still 204', async () => {
    for (const path of ['/api/me', '/api/world/state', '/api/game/start', '/auth/mobile/guest']) {
      const res = await preflight(IOS, 'POST', 'authorization,content-type', path);
      expect(res.status, path).toBe(204);
      expect(acao(res), path).toBe(IOS);
    }
  });

  it('is not added to the web sign-in routes', async () => {
    for (const path of ['/auth/guest', '/auth/logout', '/auth/google']) {
      const res = await preflight(ANDROID, 'POST', 'content-type', path);
      expect(acao(res), path).toBeNull();
    }
  });
});

describe('actual requests', () => {
  it.each([ANDROID, IOS])('a GET from %s gets the origin back and Vary: Origin', async (origin) => {
    const res = await send('GET', '/api/config', { origin });
    expect(res.status).toBe(200);
    expect(acao(res)).toBe(origin);
    expect(varyOf(res)).toContain('origin');
    expect(res.headers.get('access-control-allow-credentials')).toBeNull();
  });

  it('an error response from a native origin is still readable (401 carries ACAO)', async () => {
    const res = await send('GET', '/api/me', { origin: ANDROID });
    expect(res.status).toBe(401);
    expect(acao(res)).toBe(ANDROID);
  });

  it('a GET from a foreign origin gets no Access-Control-Allow-Origin', async () => {
    const res = await send('GET', '/api/config', { origin: 'https://evil.example' });
    expect(acao(res)).toBeNull();
  });
});

describe('web (same origin) is unchanged', () => {
  it('a request without Origin gets no CORS headers, only Vary: Origin', async () => {
    const res = await send('GET', '/api/config');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ google: false, devLogin: false });
    for (const [name] of res.headers) expect(name.startsWith('access-control-'), name).toBe(false);
    expect(varyOf(res)).toContain('origin');
  });

  it('a same-origin request with Origin: https://endlessia.fun gets no CORS headers', async () => {
    const res = await send('GET', '/api/config', { origin: BASE });
    expect(acao(res)).toBeNull();
  });

  it('the cookie flow still works: guest sign-in, then /api/me', async () => {
    const signIn = await send('POST', '/auth/guest');
    expect(signIn.status).toBe(200);
    const cookie = signIn.headers.get('set-cookie')!.split(';')[0];
    const me = await send('GET', '/api/me', { cookie });
    expect(me.status).toBe(200);
    expect(await me.json()).toMatchObject({ name: 'Guest', guest: true });
  });

  it('the session cookie keeps its attributes', async () => {
    const setCookie = (await send('POST', '/auth/guest')).headers.get('set-cookie')!;
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
    expect(setCookie).toMatch(/Secure/i);
  });
});
