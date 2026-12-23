/**
 * Google ID token verification for the native apps (06 §4.1.1, AUTH-002).
 *
 * The web sign-in gets its ID token straight from Google's token endpoint with the client secret, so
 * it may trust the claims. A native app hands us a token it got from the Google SDK on the device:
 * that proves nothing until the signature and every claim are checked here.
 *
 *   signature  RS256 against Google's JWKS (cached by jose, refreshed on an unknown `kid`)
 *   iss        https://accounts.google.com or accounts.google.com
 *   aud        the web client ID (the native SDKs issue the token for `serverClientId`)
 *   azp        when present, one of the native (Android/iOS) client IDs
 *   exp / iat  60 s clock tolerance both ways
 *   email      email_verified === true
 *   nonce      when the app sent one, or the token has one, both must be there and equal
 */
import { createRemoteJWKSet, decodeProtectedHeader, jwtVerify } from 'jose';

export const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];
const TOLERANCE_S = 60;

const jwks = createRemoteJWKSet(new URL(GOOGLE_JWKS_URL));

interface GoogleIdentity {
  sub: string;
  email: string;
  name: string;
}

interface GoogleCheck {
  /** GOOGLE_CLIENT_ID: the web client the native SDKs request the token for. */
  webClientId: string;
  /** Android and iOS client IDs allowed as `azp`. */
  nativeClientIds: string[];
  /** The nonce the app generated for this sign-in, if any. */
  nonce?: string;
  now?: number;
}

const enc = new TextEncoder();
function sameSecret(a: string, b: string) {
  const x = enc.encode(a);
  const y = enc.encode(b);
  return x.byteLength === y.byteLength && crypto.subtle.timingSafeEqual(x, y);
}

/** The verified identity behind a Google ID token, or null if any check fails. Never logs the token. */
export async function verifyGoogleIdToken(idToken: string, check: GoogleCheck): Promise<GoogleIdentity | null> {
  const now = check.now ?? Date.now();
  // Turn away what is not even an RS256 JWS before jose sees it: jose throws for these before its
  // first await, which workerd reports as an unhandled rejection even though we catch it below.
  try {
    const header = decodeProtectedHeader(idToken);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || idToken.split('.').length !== 3) return null;
  } catch {
    return null;
  }
  let claims: Record<string, unknown>;
  try {
    ({ payload: claims } = await jwtVerify(idToken, jwks, {
      algorithms: ['RS256'],
      issuer: ISSUERS,
      audience: check.webClientId,
      requiredClaims: ['exp', 'iat', 'sub'],
      clockTolerance: TOLERANCE_S,
      currentDate: new Date(now),
    }));
  } catch {
    return null;
  }
  if (typeof claims.iat !== 'number' || claims.iat > now / 1000 + TOLERANCE_S) return null;
  if (claims.azp !== undefined && !check.nativeClientIds.includes(String(claims.azp))) return null;
  if (claims.email_verified !== true || typeof claims.email !== 'string' || !claims.email) return null;
  if (typeof claims.sub !== 'string' || !claims.sub) return null;
  if (check.nonce !== undefined || claims.nonce !== undefined) {
    if (typeof check.nonce !== 'string' || typeof claims.nonce !== 'string' || !sameSecret(check.nonce, claims.nonce)) return null;
  }
  const given = [claims.given_name, claims.family_name].filter((s) => typeof s === 'string' && s).join(' ');
  const name = (typeof claims.name === 'string' && claims.name) || given || claims.email;
  return { sub: claims.sub, email: claims.email, name };
}
