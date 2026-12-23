import { randomBytes } from 'node:crypto';
import { Router, type Request } from 'express';
import { deleteUser, resetExplored, upsertUser } from './users';
import { deleteScore } from './scores';
import { deleteGame } from './games';

/** Guests play without signing in: a random id kept only in their session cookie. */
export const isGuest = (id: string) => id.startsWith('guest_');

export const authRouter = Router();

const cfg = () => ({
  clientId: process.env.GOOGLE_CLIENT_ID ?? '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  appUrl: (process.env.APP_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
  // the local test sign-in only ever works in the development environment
  devLogin: process.env.DEV_LOGIN === 'true' && (process.env.APP_ENV ?? 'development') === 'development',
});
export const googleConfigured = () => Boolean(cfg().clientId && cfg().clientSecret);
export const devLoginEnabled = () => cfg().devLogin;

const isLoopback = (req: Request) =>
  ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress ?? '');

// Only name + e-mail are requested. Age is asked once inside the app after sign-in.
const SCOPES = ['openid', 'email', 'profile'];

authRouter.get('/google', (req, res) => {
  const c = cfg();
  if (!googleConfigured()) return res.redirect('/?error=config');
  const state = randomBytes(16).toString('hex');
  req.session!.oauthState = state;
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: c.clientId,
    redirect_uri: `${c.appUrl}/auth/google/callback`,
    response_type: 'code',
    scope: SCOPES.join(' '),
    state,
    prompt: 'select_account',
  }).toString();
  res.redirect(url.toString());
});

authRouter.get('/google/callback', async (req, res) => {
  const c = cfg();
  const { code, state, error } = req.query as Record<string, string | undefined>;
  const expected = req.session?.oauthState;
  if (req.session) delete req.session.oauthState;
  if (error) return res.redirect('/?error=denied');
  if (!code || !state || state !== expected) return res.redirect('/?error=state');
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: c.clientId,
        client_secret: c.clientSecret,
        redirect_uri: `${c.appUrl}/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenRes.ok) throw new Error(`token ${tokenRes.status}`);
    const tokens = (await tokenRes.json()) as { id_token?: string };
    if (!tokens.id_token) throw new Error('no id_token');
    // The ID token came straight from the Google token endpoint over TLS using our client secret,
    // so its claims can be trusted without re-verifying the signature (per Google OIDC docs).
    const claims = JSON.parse(Buffer.from(tokens.id_token.split('.')[1], 'base64url').toString('utf8'));
    const issOk = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
    if (!issOk || claims.aud !== c.clientId || claims.exp * 1000 < Date.now()) throw new Error('bad claims');
    if (!claims.email || claims.email_verified === false) throw new Error('email not verified');
    const name = claims.name || [claims.given_name, claims.family_name].filter(Boolean).join(' ') || claims.email;
    const user = upsertUser({ id: `g_${claims.sub}`, name, email: claims.email });
    const was = req.session!.userId;
    if (was && isGuest(was)) {
      deleteUser(was);
      deleteScore(was);
      deleteGame(was);
    } // a guest who signs in leaves the guest account behind
    req.session!.userId = user.id;
    res.redirect('/world');
  } catch (e) {
    console.error('[auth] google callback failed:', (e as Error).message);
    res.redirect('/?error=google');
  }
});

/** Local testing only: needs DEV_LOGIN=true and a request from this machine. */
authRouter.get('/dev', (req, res) => {
  if (!devLoginEnabled() || !isLoopback(req)) return res.status(404).end();
  const user = upsertUser({ id: 'dev_local', name: 'Test Explorer', email: 'dev@localhost' });
  req.session!.userId = user.id;
  res.redirect('/world');
});

/** Start without signing in. POST so link prefetchers and crawlers never create guests. */
authRouter.post('/guest', (req, res) => {
  const user = upsertUser({ id: `guest_${randomBytes(12).toString('hex')}`, name: 'Guest', email: '' });
  req.session!.userId = user.id;
  res.json({ next: '/world' });
});

authRouter.post('/logout', (req, res) => {
  // signing out starts the map over: the next sign-in only has the start room explored;
  // a guest has no way back to their account, so it is removed altogether
  const uid = req.session?.userId;
  if (uid && isGuest(uid)) {
    deleteUser(uid);
    deleteScore(uid);
    deleteGame(uid);
  } else if (uid) resetExplored(uid);
  req.session = null;
  res.json({ ok: true });
});
