import './env'; // must stay first: loads .env.<APP_ENV> before anything reads process.env
import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieSession from 'cookie-session';
import express, { type NextFunction, type Request, type Response } from 'express';
import { CHUNK } from '../shared/world';
import { authRouter, devLoginEnabled, googleConfigured, isGuest } from './auth';
import { cleanName } from '../shared/game/score';
import { finish, hint, newGame, pause, pick, resume, view } from '../shared/game/session';
import { deleteGame, getGame, putGame } from './games';
import { randomBytes } from 'node:crypto';
import { deleteScore, topScores, saveScore } from './scores';
import { canEnter, canSee, deleteUser, explore, explored, getUser, resetExplored, startOf } from './users';
import { getCell, storeStats } from './worldStore';
import APP from '../app.config.json';

const PORT = Number(process.env.PORT ?? 3001);
const secret = process.env.SESSION_SECRET;
if (!secret || secret.startsWith('change-me')) console.warn('[endlessia] SESSION_SECRET is not set to a real secret.');

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(
  cookieSession({
    name: 'endlessia',
    keys: [secret ?? 'dev-only-secret'],
    maxAge: 30 * 24 * 3600 * 1000,
    sameSite: 'lax',
    httpOnly: true,
    secure: (process.env.APP_URL ?? '').startsWith('https://'),
  }),
);

app.use('/auth', authRouter);

app.get('/api/config', (_req, res) => {
  res.json({ google: googleConfigured(), devLogin: devLoginEnabled() });
});
/** The visitor's country, when a Cloudflare proxy in front tells us (locally there is none). */
app.get('/api/geo', (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  res.json({ country: req.get('cf-ipcountry') ?? null });
});

const currentUser = (req: Request) => (req.session?.userId ? getUser(req.session.userId) : null);

app.get('/api/me', (req, res) => {
  const u = currentUser(req);
  if (!u) return res.status(401).json({ error: 'unauthorized' });
  res.json({ name: u.name, email: u.email, age: u.age, guest: isGuest(u.id) });
});

function requireUser(req: Request, res: Response, next: NextFunction) {
  const u = currentUser(req);
  if (!u) return res.status(401).json({ error: 'unauthorized' });
  res.locals.user = u;
  next();
}

/** Delete the signed-in account for good, as the Worker does (SEC-006). */
app.delete('/api/me', requireUser, (req, res) => {
  if (req.body?.confirm !== 'DELETE') return res.status(400).json({ error: 'bad_request', detail: 'confirm' });
  const id = res.locals.user.id as string;
  deleteUser(id);
  deleteScore(id);
  deleteGame(id);
  req.session = null;
  res.json({ ok: true });
});


// ---------------------------------------------------------------- world

app.get('/api/world/state', requireUser, (_req, res) => {
  const set = explored(res.locals.user.id);
  res.json({ start: startOf(res.locals.user.id), explored: [...set].map((k) => k.split(',').map(Number)) });
});

/** Returns only the cells this user may see: explored ones + their direct neighbours. */
app.get('/api/world/cells', requireUser, (req, res) => {
  const q = req.query as Record<string, string>;
  const x = Math.trunc(Number(q.x));
  const y = Math.trunc(Number(q.y));
  const w = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.width ?? CHUNK))));
  const h = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.height ?? CHUNK))));
  if (![x, y, w, h].every(Number.isFinite)) return res.status(400).json({ error: 'bad_params' });
  const id = res.locals.user.id;
  const cells = [];
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (canSee(id, xx, yy)) cells.push(getCell(xx, yy));
  res.setHeader('Cache-Control', 'private, no-store');
  res.json({ cells });
});

app.post('/api/world/explore', requireUser, (req, res) => {
  const x = Math.trunc(Number(req.body?.x));
  const y = Math.trunc(Number(req.body?.y));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return res.status(400).json({ error: 'bad_params' });
  const id = res.locals.user.id;
  if (!canEnter(id, x, y)) return res.status(403).json({ error: 'not_adjacent' });
  explore(id, x, y);
  res.json({ ok: true });
});

/** Start over: the user's map shrinks back to the start cell. */
app.post('/api/world/reset', requireUser, (_req, res) => {
  resetExplored(res.locals.user.id);
  res.json({ ok: true });
});

/** Public, read-only teaser for the landing page background: a fixed strip of the seed grid. */
app.get('/api/world/preview', (_req, res) => {
  const cells = [];
  for (let y = 0; y <= 1; y++) for (let x = 0; x < 8; x++) cells.push(getCell(x, y));
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.json({ cells });
});

app.get('/api/world/stats', (_req, res) => res.json(storeStats()));

// ---------------------------------------------------------------- world map mode (free roaming, no fog)

app.get('/api/map/cells', requireUser, (req, res) => {
  const q = req.query as Record<string, string>;
  const x = Math.trunc(Number(q.x));
  const y = Math.trunc(Number(q.y));
  const w = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.width ?? CHUNK))));
  const h = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.height ?? CHUNK))));
  if (![x, y, w, h].every(Number.isFinite)) return res.status(400).json({ error: 'bad_params' });
  const cells = [];
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) cells.push(getCell(xx, yy, 'map'));
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.json({ cells });
});

// ---------------------------------------------------------------- game mode

/** Game mode plays in the endless world, unfiltered: what is open is decided by the game on the client. */
app.get('/api/game/cells', requireUser, (req, res) => {
  const q = req.query as Record<string, string>;
  const x = Math.trunc(Number(q.x));
  const y = Math.trunc(Number(q.y));
  const w = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.width ?? CHUNK))));
  const h = Math.min(CHUNK * 2, Math.max(1, Math.trunc(Number(q.height ?? CHUNK))));
  if (![x, y, w, h].every(Number.isFinite)) return res.status(400).json({ error: 'bad_params' });
  const cells = [];
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) cells.push(getCell(xx, yy));
  res.setHeader('Cache-Control', 'private, max-age=3600');
  res.json({ cells });
});

app.get('/api/game/top', requireUser, (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ top: topScores(10) });
});

// The game itself is played here: the client reports clicks, the server keeps the seed, the open
// rooms and the clock, and only ever stores the score it counted itself (shared/game/session.ts).
const cellAt = (x: number, y: number) => getCell(x, y);
const gameOf = (res: Response) => getGame(res.locals.user.id);
const noGame = (res: Response) => res.status(404).json({ error: 'no_game' });

app.post('/api/game/start', requireUser, (_req, res) => {
  const g = newGame(randomBytes(4).readUInt32LE(0), Date.now());
  putGame(res.locals.user.id, g);
  res.json({ game: view(g, Date.now()) });
});

app.get('/api/game/state', requireUser, (_req, res) => {
  const g = gameOf(res);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ game: g ? view(g, Date.now()) : null });
});

app.post('/api/game/pick', requireUser, (req, res) => {
  const g = gameOf(res);
  if (!g) return noGame(res);
  const now = Date.now();
  const x = Math.trunc(Number(req.body?.x));
  const y = Math.trunc(Number(req.body?.y));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return res.status(400).json({ error: 'bad_params' });
  const f = req.body?.floor;
  const floor = f && typeof f === 'object' ? { i: Number(f.i), j: Number(f.j) } : null;
  const result = pick(g, cellAt, x, y, req.body?.ids, floor, now);
  if (result.kind !== 'slow') putGame(res.locals.user.id, g);
  res.json({ result, game: view(g, now) });
});

/** Sent when the page is hidden or closed (also as a beacon), and when it comes back. */
app.post('/api/game/pause', requireUser, (_req, res) => {
  const g = gameOf(res);
  if (!g) return noGame(res);
  pause(g, Date.now());
  putGame(res.locals.user.id, g);
  res.json({ game: view(g, Date.now()) });
});
app.post('/api/game/resume', requireUser, (_req, res) => {
  const g = gameOf(res);
  if (!g) return noGame(res);
  resume(g, Date.now());
  putGame(res.locals.user.id, g);
  res.json({ game: view(g, Date.now()) });
});

app.post('/api/game/hint', requireUser, (req, res) => {
  const g = gameOf(res);
  if (!g) return noGame(res);
  res.json({ hint: hint(g, cellAt, Math.trunc(Number(req.body?.x)), Math.trunc(Number(req.body?.y)), Date.now()) });
});

app.post('/api/game/finish', requireUser, (_req, res) => {
  const g = gameOf(res);
  if (!g) return noGame(res);
  finish(g, Date.now());
  putGame(res.locals.user.id, g);
  res.json({ game: view(g, Date.now()), top: topScores(10) });
});

/** Save the finished game under a name. Nothing but the name comes from the client. */
app.post('/api/game/score', requireUser, (req, res) => {
  const g = gameOf(res);
  const name = cleanName(req.body?.name);
  if (!name) return res.status(400).json({ error: 'name' });
  if (!g || !g.finished || g.submitted) return res.status(409).json({ error: 'no_finished_game' });
  const v = view(g, Date.now());
  if (v.rooms < 1) return res.status(409).json({ error: 'no_rooms' });
  const row = { name, rooms: v.rooms, seconds: Math.round(v.seconds * 10) / 10, score: v.score };
  const rank = saveScore(res.locals.user.id, row);
  g.submitted = true;
  putGame(res.locals.user.id, g);
  res.json({ ...row, rank, top: topScores(10) });
});

/** Rough location of the visitor from their IP; only the Cloudflare Worker knows it, so null here. */
app.get('/api/map/locate', requireUser, (_req, res) => res.json({ lat: null, lon: null }));

// ---------------------------------------------------------------- client (production build)
const dist = path.resolve('dist');
if (existsSync(dist)) {
  // the home page sends signed-in visitors straight into the world (same as the Worker)
  app.get('/', (req, res, next) => {
    const u = currentUser(req);
    if (u) return res.redirect(302, '/world');
    next();
  });
  app.use(express.static(dist));
  app.get(/^\/(?!api|auth).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => console.log(`[${APP.name}] server on http://localhost:${PORT}`));
