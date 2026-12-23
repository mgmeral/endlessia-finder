/**
 * AUTH-002: POST /auth/mobile/google and the checks of 06 §4.1.1, one negative test per check.
 * Google's JWKS endpoint is replaced by a local RSA key; a second key with the same `kid` plays the
 * forger. The client IDs come from vitest.config.ts.
 */
import { env, exports } from 'cloudflare:workers';
import { SignJWT, exportJWK, generateKeyPair, type CryptoKey, type JWTPayload } from 'jose';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createSession, hashToken } from '../../worker/bearer';
import { upsertUser } from '../../worker/db';
import { GOOGLE_JWKS_URL } from '../../worker/google';

const BASE = 'https://endlessia.fun';
const WEB = 'web-client.apps.googleusercontent.com';
const ANDROID = 'android-client.apps.googleusercontent.com';
const KID = 'test-key-1';

let googleKey: CryptoKey;
let forgerKey: CryptoKey;
let jwksCalls = 0;

beforeAll(async () => {
  const google = await generateKeyPair('RS256', { extractable: true });
  googleKey = google.privateKey;
  forgerKey = (await generateKeyPair('RS256')).privateKey;
  const jwk = { ...(await exportJWK(google.publicKey)), kid: KID, alg: 'RS256', use: 'sig' };
  const realFetch = globalThis.fetch;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url === GOOGLE_JWKS_URL) {
      jwksCalls++;
      return Response.json({ keys: [jwk] });
    }
    return realFetch(input, init);
  });
});

afterAll(() => {
  vi.restoreAllMocks();
});

let subs = 0;
const nowS = () => Math.floor(Date.now() / 1000);

/** A Google-shaped ID token; override any claim, or sign with another key. */
function idToken(claims: JWTPayload & Record<string, unknown> = {}, key: CryptoKey = googleKey, kid = KID) {
  const sub = String(100000000000000000000 + ++subs);
  return new SignJWT({
    iss: 'https://accounts.google.com',
    aud: WEB,
    azp: ANDROID,
    sub,
    email: `player${subs}@example.com`,
    email_verified: true,
    name: `Player ${subs}`,
    iat: nowS(),
    exp: nowS() + 3600,
    ...claims,
  })
    .setProtectedHeader({ alg: 'RS256', kid, typ: 'JWT' })
    .sign(key);
}

let ips = 0;
const signIn = (bodyJson: unknown, headers: Record<string, string> = {}) =>
  exports.default.fetch(
    new Request(`${BASE}/auth/mobile/google`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': `198.51.100.${++ips % 250}`, ...headers },
      body: JSON.stringify(bodyJson),
    }),
  );

type Reply = { token: string; expiresAt: number; user: { name: string; guest: boolean } };
const me = (token: string) => exports.default.fetch(new Request(`${BASE}/api/me`, { headers: { authorization: `Bearer ${token}` } }));

describe('a valid Google ID token', () => {
  it('signs in as g_<sub>, the same account as on the web, and returns a bearer token', async () => {
    const res = await signIn({ idToken: await idToken({ sub: '4242', email: 'ada@example.com', name: 'Ada' }), platform: 'android' });
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('set-cookie')).toBeNull();
    const reply = await res.json<Reply>();
    expect(reply.user).toEqual({ name: 'Ada', guest: false });
    expect(reply.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const DAY = 24 * 3600 * 1000;
    expect(Math.abs(reply.expiresAt - (Date.now() + 30 * DAY))).toBeLessThan(60_000);
    expect(await (await me(reply.token)).json()).toEqual({ name: 'Ada', email: 'ada@example.com', age: null, guest: false });
    const row = await env.DB.prepare('SELECT user_id, kind, platform FROM sessions WHERE token_hash = ?1').bind(await hashToken(reply.token)).first();
    expect(row).toEqual({ user_id: 'g_4242', kind: 'account', platform: 'android' });
  });

  it('signing in again is the same user, with a new token', async () => {
    const a = await (await signIn({ idToken: await idToken({ sub: '777' }), platform: 'ios' })).json<Reply>();
    const b = await (await signIn({ idToken: await idToken({ sub: '777' }), platform: 'android' })).json<Reply>();
    expect(a.token).not.toBe(b.token);
    const users = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE id = 'g_777'").first<{ n: number }>();
    expect(users!.n).toBe(1);
  });

  it.each([
    ['the short issuer form', { iss: 'accounts.google.com' }],
    ['no azp', { azp: undefined }],
    ['the iOS client as azp', { azp: 'ios-client.apps.googleusercontent.com' }],
    ['exp 30 s ago (clock tolerance)', { exp: nowS() - 30 }],
    ['iat 30 s ahead (clock tolerance)', { iat: nowS() + 30 }],
  ])('is accepted with %s', async (_label, claims) => {
    expect((await signIn({ idToken: await idToken(claims), platform: 'android' })).status).toBe(200);
  });

  it('a matching nonce is accepted', async () => {
    const nonce = 'n-0S6_WzA2Mj';
    expect((await signIn({ idToken: await idToken({ nonce }), platform: 'android', nonce })).status).toBe(200);
  });

  it('the name falls back to given + family name, then to the email', async () => {
    const a = await (await signIn({ idToken: await idToken({ name: undefined, given_name: 'Grace', family_name: 'Hopper' }), platform: 'ios' })).json<Reply>();
    expect(a.user.name).toBe('Grace Hopper');
    const b = await (await signIn({ idToken: await idToken({ name: undefined, email: 'only@example.com' }), platform: 'ios' })).json<Reply>();
    expect(b.user.name).toBe('only@example.com');
  });

  it("Google's keys are fetched from the JWKS URL and cached", () => {
    expect(jwksCalls).toBeGreaterThanOrEqual(1);
    expect(jwksCalls).toBeLessThanOrEqual(2);
  });
});

describe('every check of 06 §4.1.1 rejects with 401', () => {
  const cases: [string, () => Promise<string>, string?][] = [
    ['forged signature (another key, same kid)', () => idToken({}, forgerKey)],
    ['unknown kid', () => idToken({}, googleKey, 'other-kid')],
    ['wrong iss', () => idToken({ iss: 'https://evil.example' })],
    ['wrong aud (the Android client)', () => idToken({ aud: ANDROID })],
    ['wrong aud (another project)', () => idToken({ aud: 'someone-else.apps.googleusercontent.com' })],
    ['azp not one of our native clients', () => idToken({ azp: 'someone-else.apps.googleusercontent.com' })],
    ['azp is the web client', () => idToken({ azp: WEB })],
    ['exp more than 60 s ago', () => idToken({ iat: nowS() - 7200, exp: nowS() - 120 })],
    ['iat more than 60 s ahead', () => idToken({ iat: nowS() + 120 })],
    ['no exp', () => idToken({ exp: undefined })],
    ['no iat', () => idToken({ iat: undefined })],
    ['no sub', () => idToken({ sub: undefined })],
    ['email_verified false', () => idToken({ email_verified: false })],
    ['email_verified missing', () => idToken({ email_verified: undefined })],
    ['email_verified as the string "true"', () => idToken({ email_verified: 'true' })],
    ['no email', () => idToken({ email: undefined })],
    ['wrong nonce', () => idToken({ nonce: 'abc' }), 'abd'],
    ['nonce sent, none in the token', () => idToken(), 'abc'],
    ['nonce in the token, none sent', () => idToken({ nonce: 'abc' })],
    ['not a JWT', async () => 'not.a.jwt'],
    ['alg none', async () => `${btoa('{"alg":"none","typ":"JWT"}').replace(/=+$/, '')}.${btoa(JSON.stringify({ iss: 'https://accounts.google.com', aud: WEB, sub: '1', email: 'x@example.com', email_verified: true, iat: nowS(), exp: nowS() + 3600 })).replace(/=+$/, '')}.`],
  ];
  it.each(cases)('%s', async (_label, make, nonce) => {
    const res = await signIn({ idToken: await make(), platform: 'android', ...(nonce ? { nonce } : {}) });
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'unauthorized' });
    expect(res.headers.get('set-cookie')).toBeNull();
  });

  it('a rejected token creates no user and no session', async () => {
    const before = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM users) AS u, (SELECT COUNT(*) FROM sessions) AS s').first();
    await signIn({ idToken: await idToken({ sub: 'never-created' }, forgerKey), platform: 'android' });
    expect(await env.DB.prepare('SELECT (SELECT COUNT(*) FROM users) AS u, (SELECT COUNT(*) FROM sessions) AS s').first()).toEqual(before);
  });
});

describe('request shape', () => {
  it.each([
    ['no idToken', { platform: 'android' }],
    ['idToken not a string', { idToken: 1, platform: 'android' }],
    ['no platform', { idToken: 'x' }],
    ['unknown platform', { idToken: 'x', platform: 'web' }],
    ['nonce not a string', { idToken: 'x', platform: 'ios', nonce: 1 }],
  ])('%s is 400', async (_label, bodyJson) => {
    const res = await signIn(bodyJson);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'bad_request' });
  });

  it('is limited to 10 per minute per IP', async () => {
    const ip = '192.0.2.77';
    for (let i = 1; i <= 10; i++) expect((await signIn({ idToken: 'x', platform: 'ios' }, { 'cf-connecting-ip': ip })).status, `request ${i}`).toBe(401);
    const eleventh = await signIn({ idToken: 'x', platform: 'ios' }, { 'cf-connecting-ip': ip });
    expect(eleventh.status).toBe(429);
    expect(eleventh.headers.get('retry-after')).toBe('60');
  });
});

describe('a guest signing in', () => {
  it("sends the guest token along: the guest session ends and the guest account is removed", async () => {
    const guestRes = await exports.default.fetch(
      new Request(`${BASE}/auth/mobile/guest`, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '192.0.2.200' }, body: JSON.stringify({ platform: 'ios' }) }),
    );
    const guest = await guestRes.json<Reply>();
    const guestId = (await env.DB.prepare('SELECT user_id FROM sessions WHERE token_hash = ?1').bind(await hashToken(guest.token)).first<{ user_id: string }>())!.user_id;
    const res = await signIn({ idToken: await idToken({ sub: '9001' }), platform: 'ios' }, { authorization: `Bearer ${guest.token}` });
    expect(res.status).toBe(200);
    const account = await res.json<Reply>();
    expect((await me(guest.token)).status).toBe(401);
    expect(await env.DB.prepare('SELECT id FROM users WHERE id = ?1').bind(guestId).first()).toBeNull();
    expect(await (await me(account.token)).json()).toMatchObject({ guest: false });
  });

  it('an account bearer sent along is left alone', async () => {
    const u = await upsertUser(env.DB, { id: 'g_other-device', name: 'Other', email: 'o@example.com' });
    const other = await createSession(env.DB, u.id, 'android');
    expect((await signIn({ idToken: await idToken(), platform: 'android' }, { authorization: `Bearer ${other.token}` })).status).toBe(200);
    expect((await me(other.token)).status).toBe(200);
  });

  it('an expired or unknown guest token sent along is 401: the app must drop it first', async () => {
    const res = await signIn({ idToken: await idToken(), platform: 'android' }, { authorization: `Bearer ${'a'.repeat(43)}` });
    expect(res.status).toBe(401);
  });
});
