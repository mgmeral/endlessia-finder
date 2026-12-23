/**
 * Endlessia on Cloudflare Workers (https://endlessia.fun, also https://endlessia.metehanmeral.workers.dev).
 *
 * Same API as the Express server in server/: /api/* and /auth/* run here, everything else is the
 * Vite build in dist/ served by Workers Static Assets (see wrangler.toml). Users and exploration
 * live in D1; world cells are generated on demand (deterministic) with a small in-memory cache.
 */
import { Hono, type Context, type Next } from 'hono';
import { cors } from 'hono/cors';
import { cleanName } from '../shared/game/score';
import { finish, hint, newGame, pause, pick, resume, view, type GameState } from '../shared/game/session';
import { CHUNK, cellKey, generateIsoCell, type IsoCell, type WorldMode } from '../shared/world';
import { deleteAccount, deleteScore, getGame, putGame, deleteUser, saveScore, topScores, canEnterIn, explore, explored, exploredIn, getUser, resetExplored, upsertUser, type User } from './db';
import { authenticate, createSession, revokeSession, type Platform } from './bearer';
import { cleanup } from './cleanup';
import { verifyGoogleIdToken } from './google';
import { fromB64url, readSession, writeSession, type SessionData } from './session';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  APP_URL: string;
  /** Extra addresses (comma separated) that serve the same Worker and may complete Google sign-in. */
  ALT_URLS?: string;
  APP_ENV: string;
  SESSION_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Android and iOS OAuth client IDs (comma separated) allowed as `azp` of a native Google ID token. */
  GOOGLE_NATIVE_CLIENT_IDS?: string;
  /** Native Google/Apple sign-ins per IP (wrangler.toml [[ratelimits]]). */
  RL_AUTH: RateLimit;
  /** New native guests per IP (wrangler.toml [[ratelimits]]). */
  RL_GUEST: RateLimit;
}

type AppEnv = { Bindings: Env; Variables: { session: SessionData; user: User; authKind: 'cookie' | 'bearer' } };

const app = new Hono<AppEnv>();

const trimUrl = (u: string) => u.trim().replace(/\/$/, '');
/**
 * The address this request is served on, if it is one of ours (APP_URL or ALT_URLS); otherwise APP_URL.
 * Google must return to the same address the sign-in started on, or the session cookie is not there.
 */
const appUrl = (c: Context<AppEnv>) => {
  const main = trimUrl(c.env.APP_URL || '');
  const allowed = [main, ...(c.env.ALT_URLS || '').split(',').map(trimUrl).filter(Boolean)];
  const origin = new URL(c.req.url).origin;
  return allowed.includes(origin) ? origin : main;
};
const secure = (c: Context<AppEnv>) => appUrl(c).startsWith('https://');
const secret = (env: Env) => env.SESSION_SECRET || '';
const googleConfigured = (env: Env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

/**
 * CORS for the native apps (API-005, ADR-012). They load the UI from their own origin (Android
 * https://localhost, iOS capacitor://localhost) and call the API cross-origin with a bearer token,
 * never with the cookie: no credentials, no wildcard. Registered before every other middleware so a
 * preflight, which carries no Authorization, is answered here. Same-origin web requests send no
 * allowed Origin and only gain `Vary: Origin`.
 */
const NATIVE_ORIGINS = ['https://localhost', 'capacitor://localhost'];
const nativeCors = cors({ origin: NATIVE_ORIGINS, allowMethods: ['GET', 'POST', 'DELETE'], allowHeaders: ['Authorization', 'Content-Type'], maxAge: 600 });
app.use('/api/*', nativeCors);
app.use('/auth/mobile/*', nativeCors);

/** Where the native apps may sign requests with a bearer token; the web sign-in routes stay cookie-only. */
const bearerPath = (path: string) => path.startsWith('/api/') || path.startsWith('/auth/mobile/');

// Without a session secret no cookie can be trusted, so refuse instead of signing with a default.
// When a native request carries an Authorization header, that header alone decides who it is
// (ADR-012): an invalid, expired or revoked token is 401 and the cookie is not even read.
app.use('*', async (c, next) => {
  if (!secret(c.env)) return c.json({ error: 'server_misconfigured', detail: 'SESSION_SECRET is not set' }, 500);
  const header = c.req.header('authorization');
  if (header !== undefined && bearerPath(c.req.path)) {
    const userId = await authenticate(c.env.DB, header);
    if (!userId) return c.json({ error: 'unauthorized' }, 401);
    c.set('session', { userId });
    c.set('authKind', 'bearer');
  } else {
    c.set('session', await readSession(c, secret(c.env)));
    c.set('authKind', 'cookie');
  }
  await next();
});

const saveSession = (c: Context<AppEnv>, data: SessionData | null) => writeSession(c, secret(c.env), data, secure(c));

// ---------------------------------------------------------------- world cells

/** Generation is deterministic, so a per-isolate LRU is all the caching we need. */
const MAX_CELLS = 4096;
const cellCache = new Map<string, IsoCell>();
let generated = 0;
let cacheHits = 0;
function getCell(x: number, y: number, mode: WorldMode = 'endless'): IsoCell {
  const k = (mode === 'map' ? 'm' : '') + cellKey(x, y);
  const hit = cellCache.get(k);
  if (hit) {
    cellCache.delete(k);
    cellCache.set(k, hit);
    cacheHits++;
    return hit;
  }
  const cell = generateIsoCell(x, y, mode);
  generated++;
  cellCache.set(k, cell);
  if (cellCache.size > MAX_CELLS) cellCache.delete(cellCache.keys().next().value!);
  return cell;
}

// ---------------------------------------------------------------- auth

/** Guests play without signing in: a random id kept only in their session cookie. */
const isGuest = (id: string) => id.startsWith('guest_');

const SCOPES = ['openid', 'email', 'profile'];

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');

app.get('/auth/google', async (c) => {
  const env = c.env;
  if (!googleConfigured(env)) return c.redirect('/?error=config');
  const state = randomHex(16);
  await saveSession(c, { ...c.get('session'), oauthState: state });
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${appUrl(c)}/auth/google/callback`,
    response_type: 'code',
    scope: SCOPES.join(' '),
    state,
    prompt: 'select_account',
  }).toString();
  return c.redirect(url.toString());
});

app.get('/auth/google/callback', async (c) => {
  const env = c.env;
  const { code, state, error } = c.req.query();
  const { oauthState: expected, ...rest } = c.get('session');
  // every path below writes the session exactly once, always without the used-up oauthState
  const fail = async (reason: string) => {
    await saveSession(c, rest);
    return c.redirect(`/?error=${reason}`);
  };
  if (error) return fail('denied');
  if (!code || !state || state !== expected) return fail('state');
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID!,
        client_secret: env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${appUrl(c)}/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenRes.ok) throw new Error(`token ${tokenRes.status}`);
    const tokens = (await tokenRes.json()) as { id_token?: string };
    if (!tokens.id_token) throw new Error('no id_token');
    // Straight from Google's token endpoint over TLS with our client secret: claims can be trusted.
    const claims = JSON.parse(new TextDecoder().decode(fromB64url(tokens.id_token.split('.')[1])));
    const issOk = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
    if (!issOk || claims.aud !== env.GOOGLE_CLIENT_ID || claims.exp * 1000 < Date.now()) throw new Error('bad claims');
    if (!claims.email || claims.email_verified === false) throw new Error('email not verified');
    const name = claims.name || [claims.given_name, claims.family_name].filter(Boolean).join(' ') || claims.email;
    const user = await upsertUser(env.DB, { id: `g_${claims.sub}`, name, email: claims.email });
    if (rest.userId && isGuest(rest.userId)) await Promise.all([deleteUser(env.DB, rest.userId), deleteScore(env.DB, rest.userId)]); // a guest who signs in leaves the guest account behind
    await saveSession(c, { ...rest, userId: user.id });
    return c.redirect('/world');
  } catch (e) {
    console.error('[auth] google callback failed:', (e as Error).message);
    return fail('google');
  }
});

// The local test sign-in exists only in the development environment (Express), never here.
app.get('/auth/dev', (c) => c.body(null, 404));

/** Start without signing in. POST so link prefetchers and crawlers never create guests. */
app.post('/auth/guest', async (c) => {
  const user = await upsertUser(c.env.DB, { id: `guest_${randomHex(12)}`, name: 'Guest', email: '' });
  await saveSession(c, { ...c.get('session'), userId: user.id });
  return c.json({ next: '/world' });
});

app.post('/auth/logout', async (c) => {
  // signing out starts the map over: the next sign-in only has the start room explored;
  // a guest has no way back to their account, so it is removed altogether
  const uid = c.get('session').userId;
  if (uid && isGuest(uid)) await Promise.all([deleteUser(c.env.DB, uid), deleteScore(c.env.DB, uid)]);
  else if (uid) await resetExplored(c.env.DB, uid);
  await saveSession(c, null);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------- native sign-in (ADR-012)

const PLATFORMS: Platform[] = ['android', 'ios'];

/** False (and a 429 is set up) when this IP went over the limiter. */
const underLimit = async (c: Context<AppEnv>, limiter: RateLimit) => {
  if ((await limiter.limit({ key: c.req.header('cf-connecting-ip') ?? 'unknown' })).success) return true;
  c.header('Retry-After', '60');
  return false;
};

/**
 * Start as a guest in the native app: a new guest user and a bearer token, which is returned only
 * here and only once. Rate limited per IP. Production mobile builds never call it (U-9).
 */
app.post('/auth/mobile/guest', async (c) => {
  const platform = (await body(c))?.platform as Platform;
  if (!PLATFORMS.includes(platform)) return c.json({ error: 'bad_request', detail: 'platform' }, 400);
  if (!(await underLimit(c, c.env.RL_GUEST))) return c.json({ error: 'rate_limited' }, 429);
  const user = await upsertUser(c.env.DB, { id: `guest_${randomHex(12)}`, name: 'Guest', email: '' });
  const { token, expiresAt } = await createSession(c.env.DB, user.id, platform);
  c.header('Cache-Control', 'no-store');
  return c.json({ token, expiresAt, user: { name: user.name, guest: true } });
});

/**
 * Sign in with the ID token the Google SDK gave the app. Every claim is verified here (google.ts);
 * the token is never trusted because it came from our app. The user is `g_<sub>`, the same account
 * as on the web. A guest signing in sends their own bearer token along: that guest session ends and
 * the guest account is left behind, as on the web (chapter progress will move over with API-001).
 */
app.post('/auth/mobile/google', async (c) => {
  if (!c.env.GOOGLE_CLIENT_ID) return c.json({ error: 'not_configured' }, 503);
  const b = await body(c);
  const platform = b?.platform as Platform;
  const nonce = b?.nonce;
  if (typeof b?.idToken !== 'string' || !PLATFORMS.includes(platform) || (nonce !== undefined && typeof nonce !== 'string'))
    return c.json({ error: 'bad_request' }, 400);
  if (!(await underLimit(c, c.env.RL_AUTH))) return c.json({ error: 'rate_limited' }, 429);
  const id = await verifyGoogleIdToken(b.idToken, {
    webClientId: c.env.GOOGLE_CLIENT_ID,
    nativeClientIds: (c.env.GOOGLE_NATIVE_CLIENT_IDS || '').split(',').map((s) => s.trim()).filter(Boolean),
    nonce,
  });
  if (!id) return c.json({ error: 'unauthorized' }, 401);
  const user = await upsertUser(c.env.DB, { id: `g_${id.sub}`, name: id.name, email: id.email });
  const previous = c.get('authKind') === 'bearer' ? c.get('session').userId : undefined;
  if (previous && isGuest(previous)) {
    await revokeSession(c.env.DB, c.req.header('authorization')!.slice('Bearer '.length));
    await Promise.all([deleteUser(c.env.DB, previous), deleteScore(c.env.DB, previous)]);
  }
  const { token, expiresAt } = await createSession(c.env.DB, user.id, platform);
  c.header('Cache-Control', 'no-store');
  return c.json({ token, expiresAt, user: { name: user.name, guest: false } });
});

/**
 * Sign this device out: its token stops working. A guest has no way back to their account, so it
 * is removed altogether, as on the web (the app asks for confirmation first).
 */
app.post('/auth/mobile/logout', async (c) => {
  const uid = c.get('session').userId;
  if (c.get('authKind') !== 'bearer' || !uid) return c.json({ error: 'unauthorized' }, 401);
  // the middleware accepted this header, so it is "Bearer <token>"
  await revokeSession(c.env.DB, c.req.header('authorization')!.slice('Bearer '.length));
  if (isGuest(uid)) await Promise.all([deleteUser(c.env.DB, uid), deleteScore(c.env.DB, uid)]);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------- api

app.get('/api/config', (c) => c.json({ google: googleConfigured(c.env), devLogin: false }));
/** The visitor's country (Cloudflare knows it), for choosing a language when the device's is not one of ours. */
app.get('/api/geo', (c) => {
  const cf = (c.req.raw as Request & { cf?: { country?: string } }).cf;
  c.header('Cache-Control', 'private, no-store');
  return c.json({ country: cf?.country ?? c.req.header('cf-ipcountry') ?? null });
});

const currentUser = async (c: Context<AppEnv>) => {
  const id = c.get('session').userId;
  return id ? getUser(c.env.DB, id) : null;
};

const requireUser = async (c: Context<AppEnv>, next: Next) => {
  const u = await currentUser(c);
  if (!u) return c.json({ error: 'unauthorized' }, 401);
  c.set('user', u);
  await next();
};

app.get('/api/me', async (c) => {
  const u = await currentUser(c);
  if (!u) return c.json({ error: 'unauthorized' }, 401);
  return c.json({ name: u.name, email: u.email, age: u.age, guest: isGuest(u.id) });
});

/**
 * Delete the signed-in account for good (SEC-006): the app's Profile screen and the web page
 * /account/delete. The body must say { confirm: "DELETE" }, so a stray request cannot do it.
 * Every device is signed out; on the web the cookie goes too.
 */
app.delete('/api/me', requireUser, async (c) => {
  if ((await body(c))?.confirm !== 'DELETE') return c.json({ error: 'bad_request', detail: 'confirm' }, 400);
  await deleteAccount(c.env.DB, c.get('user').id);
  if (c.get('authKind') === 'cookie') await saveSession(c, null);
  return c.json({ ok: true });
});

const body = async (c: Context<AppEnv>) => (await c.req.json().catch(() => null)) as Record<string, unknown> | null;


app.get('/api/world/state', requireUser, async (c) => {
  const list = await explored(c.env.DB, c.get('user').id); // the start cell comes first
  return c.json({ start: { x: list[0][0], y: list[0][1] }, explored: list });
});

/** Returns only the cells this user may see: explored ones + their direct neighbours. */
app.get('/api/world/cells', requireUser, async (c) => {
  const q = c.req.query();
  const x = Math.trunc(Number(q.x));
  const y = Math.trunc(Number(q.y));
  const w = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.width ?? CHUNK))));
  const h = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.height ?? CHUNK))));
  if (![x, y, w, h].every(Number.isFinite)) return c.json({ error: 'bad_params' }, 400);
  const set = await exploredIn(c.env.DB, c.get('user').id, x - 1, y - 1, x + w, y + h);
  const cells: IsoCell[] = [];
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (canEnterIn(set, xx, yy)) cells.push(getCell(xx, yy));
  c.header('Cache-Control', 'private, no-store');
  return c.json({ cells });
});

app.post('/api/world/explore', requireUser, async (c) => {
  const b = await body(c);
  const x = Math.trunc(Number(b?.x));
  const y = Math.trunc(Number(b?.y));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return c.json({ error: 'bad_params' }, 400);
  if (!(await explore(c.env.DB, c.get('user').id, x, y))) return c.json({ error: 'not_adjacent' }, 403);
  return c.json({ ok: true });
});

/** Start over: the map is forgotten and begins again in a new random room. */
app.post('/api/world/reset', requireUser, async (c) => {
  await resetExplored(c.env.DB, c.get('user').id);
  return c.json({ ok: true });
});

/** Public, read-only teaser for the landing page background: a fixed strip of the seed grid. */
app.get('/api/world/preview', (c) => {
  const cells: IsoCell[] = [];
  for (let y = 0; y <= 1; y++) for (let x = 0; x < 8; x++) cells.push(getCell(x, y));
  c.header('Cache-Control', 'public, max-age=3600');
  return c.json({ cells });
});

app.get('/api/world/stats', (c) => c.json({ cellsInMemory: cellCache.size, generatedCells: generated, cacheHits }));

// ---------------------------------------------------------------- world map mode (free roaming, no fog)

app.get('/api/map/cells', requireUser, (c) => {
  const q = c.req.query();
  const x = Math.trunc(Number(q.x));
  const y = Math.trunc(Number(q.y));
  const w = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.width ?? CHUNK))));
  const h = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.height ?? CHUNK))));
  if (![x, y, w, h].every(Number.isFinite)) return c.json({ error: 'bad_params' }, 400);
  const cells: IsoCell[] = [];
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) cells.push(getCell(xx, yy, 'map'));
  c.header('Cache-Control', 'private, max-age=3600');
  return c.json({ cells });
});

// ---------------------------------------------------------------- game mode

/** Game mode plays in the endless world, unfiltered: what is open is decided by the game on the client. */
app.get('/api/game/cells', requireUser, (c) => {
  const q = c.req.query();
  const x = Math.trunc(Number(q.x));
  const y = Math.trunc(Number(q.y));
  const w = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.width ?? CHUNK))));
  const h = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.height ?? CHUNK))));
  if (![x, y, w, h].every(Number.isFinite)) return c.json({ error: 'bad_params' }, 400);
  const cells: IsoCell[] = [];
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) cells.push(getCell(xx, yy));
  c.header('Cache-Control', 'private, max-age=3600');
  return c.json({ cells });
});

app.get('/api/game/top', requireUser, async (c) => {
  c.header('Cache-Control', 'no-store');
  return c.json({ top: await topScores(c.env.DB, 10) });
});

// The game itself is played here: the client reports clicks, the server keeps the seed, the open
// rooms and the clock, and only ever stores the score it counted itself (shared/game/session.ts).
const cellAt = (x: number, y: number) => getCell(x, y);
const uidOf = (c: Context<AppEnv>) => c.get('user').id;
const withGame = async (c: Context<AppEnv>, fn: (g: GameState, now: number) => Promise<Response> | Response) => {
  const g = await getGame(c.env.DB, uidOf(c));
  if (!g) return c.json({ error: 'no_game' }, 404);
  return fn(g, Date.now());
};

app.post('/api/game/start', requireUser, async (c) => {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  const g = newGame(seed, Date.now());
  await putGame(c.env.DB, uidOf(c), g);
  return c.json({ game: view(g, Date.now()) });
});

app.get('/api/game/state', requireUser, async (c) => {
  const g = await getGame(c.env.DB, uidOf(c));
  c.header('Cache-Control', 'no-store');
  return c.json({ game: g ? view(g, Date.now()) : null });
});

app.post('/api/game/pick', requireUser, async (c) => {
  const b = await body(c);
  return withGame(c, async (g, now) => {
    const x = Math.trunc(Number(b?.x));
    const y = Math.trunc(Number(b?.y));
    if (!Number.isFinite(x) || !Number.isFinite(y)) return c.json({ error: 'bad_params' }, 400);
    const f = b?.floor as { i?: unknown; j?: unknown } | undefined;
    const floor = f && typeof f === 'object' ? { i: Number(f.i), j: Number(f.j) } : null;
    const result = pick(g, cellAt, x, y, b?.ids, floor, now);
    if (result.kind !== 'slow') await putGame(c.env.DB, uidOf(c), g);
    return c.json({ result, game: view(g, now) });
  });
});

/** Sent when the page is hidden or closed (also as a beacon), and when it comes back. */
app.post('/api/game/pause', requireUser, (c) =>
  withGame(c, async (g, now) => {
    pause(g, now);
    await putGame(c.env.DB, uidOf(c), g);
    return c.json({ game: view(g, now) });
  }),
);
app.post('/api/game/resume', requireUser, (c) =>
  withGame(c, async (g, now) => {
    resume(g, now);
    await putGame(c.env.DB, uidOf(c), g);
    return c.json({ game: view(g, now) });
  }),
);

app.post('/api/game/hint', requireUser, async (c) => {
  const b = await body(c);
  return withGame(c, (g, now) => c.json({ hint: hint(g, cellAt, Math.trunc(Number(b?.x)), Math.trunc(Number(b?.y)), now) }));
});

app.post('/api/game/finish', requireUser, (c) =>
  withGame(c, async (g, now) => {
    finish(g, now);
    await putGame(c.env.DB, uidOf(c), g);
    return c.json({ game: view(g, now), top: await topScores(c.env.DB, 10) });
  }),
);

/** Save the finished game under a name. Nothing but the name comes from the client. */
app.post('/api/game/score', requireUser, async (c) => {
  const b = await body(c);
  const name = cleanName(b?.name);
  if (!name) return c.json({ error: 'name' }, 400);
  const g = await getGame(c.env.DB, uidOf(c));
  if (!g || !g.finished || g.submitted) return c.json({ error: 'no_finished_game' }, 409);
  const v = view(g, Date.now());
  if (v.rooms < 1) return c.json({ error: 'no_rooms' }, 409);
  const row = { name, rooms: v.rooms, seconds: Math.round(v.seconds * 10) / 10, score: v.score };
  const rank = await saveScore(c.env.DB, uidOf(c), row);
  g.submitted = true;
  await putGame(c.env.DB, uidOf(c), g);
  return c.json({ ...row, rank, top: await topScores(c.env.DB, 10) });
});

/** Rough location of the visitor from their IP (Cloudflare adds it to every request); never stored. */
app.get('/api/map/locate', requireUser, (c) => {
  const cf = (c.req.raw as unknown as { cf?: { latitude?: string; longitude?: string } }).cf;
  const lat = Number(cf?.latitude);
  const lon = Number(cf?.longitude);
  c.header('Cache-Control', 'private, no-store');
  return c.json(Number.isFinite(lat) && Number.isFinite(lon) && cf?.latitude ? { lat, lon } : { lat: null, lon: null });
});

app.all('/api/*', (c) => c.json({ error: 'not_found' }, 404));
app.all('/auth/*', (c) => c.body(null, 404));

// Anything else that reaches the Worker goes to the static client (assets handle SPA fallback).
/**
 * endlessia.fun itself: signed-in visitors go straight into the world with a
 * server redirect, so they never see the sign-in page first. Everyone else gets the landing page.
 */
app.get('/', async (c) => {
  const u = await currentUser(c);
  if (u) return c.redirect('/world', 302);
  return c.env.ASSETS.fetch(c.req.raw);
});

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw));

export default {
  fetch: app.fetch,
  /** Nightly cleanup of expired sessions and unreachable guests (wrangler.toml [triggers], SEC-007). */
  scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(cleanup(env.DB));
  },
} satisfies ExportedHandler<Env>;
