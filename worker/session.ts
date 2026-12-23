/**
 * Signed cookie session, the Workers counterpart of `cookie-session` in the Express server.
 *
 * Cookie value: base64url(JSON payload) + "." + base64url(HMAC-SHA256(payload, SESSION_SECRET)).
 * The payload is readable by the client but cannot be changed without the secret, which is
 * exactly what cookie-session gives us. Same name, 30 day lifetime, SameSite=Lax, HttpOnly.
 */
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

export interface SessionData {
  userId?: string;
  oauthState?: string;
}

const COOKIE = 'endlessia';
const MAX_AGE = 30 * 24 * 3600; // seconds

const enc = new TextEncoder();
const dec = new TextDecoder();

function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromB64url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const keys = new Map<string, Promise<CryptoKey>>();
function hmacKey(secret: string): Promise<CryptoKey> {
  let k = keys.get(secret);
  if (!k) {
    k = crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    keys.set(secret, k);
  }
  return k;
}

async function sign(data: SessionData, secret: string): Promise<string> {
  const payload = b64url(enc.encode(JSON.stringify({ ...data, exp: Date.now() + MAX_AGE * 1000 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64url(new Uint8Array(sig))}`;
}

async function verify(value: string | undefined, secret: string): Promise<SessionData> {
  if (!value) return {};
  const dot = value.indexOf('.');
  if (dot < 1) return {};
  const payload = value.slice(0, dot);
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(secret), fromB64url(value.slice(dot + 1)), enc.encode(payload));
    if (!ok) return {};
    const { exp, ...data } = JSON.parse(dec.decode(fromB64url(payload))) as SessionData & { exp?: number };
    if (typeof exp !== 'number' || exp < Date.now()) return {};
    return data;
  } catch {
    return {};
  }
}

export const readSession = (c: Context, secret: string) => verify(getCookie(c, COOKIE), secret);

/** Writes the session, or clears the cookie when `data` is null / empty. */
export async function writeSession(c: Context, secret: string, data: SessionData | null, secure: boolean) {
  if (!data || Object.values(data).every((v) => v === undefined)) {
    deleteCookie(c, COOKIE, { path: '/', secure, httpOnly: true, sameSite: 'Lax' });
    return;
  }
  setCookie(c, COOKIE, await sign(data, secret), { path: '/', maxAge: MAX_AGE, secure, httpOnly: true, sameSite: 'Lax' });
}
