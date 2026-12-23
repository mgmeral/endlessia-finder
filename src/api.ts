import { apiUrl } from './core/config';

export interface Me {
  name: string;
  email: string;
  age: number | null;
  /** Started without signing in. */
  guest?: boolean;
}

export async function getMe(): Promise<Me | null> {
  const r = await fetch(apiUrl('/api/me'));
  return r.ok ? r.json() : null;
}

export async function getConfig(): Promise<{ google: boolean; devLogin: boolean }> {
  try {
    const r = await fetch(apiUrl('/api/config'));
    return r.ok ? r.json() : { google: false, devLogin: false };
  } catch {
    return { google: false, devLogin: false };
  }
}

/** Start without signing in; returns where to go next, or null on failure. */
export async function startAsGuest(): Promise<string | null> {
  try {
    const r = await fetch(apiUrl('/auth/guest'), { method: 'POST' });
    return r.ok ? ((await r.json()) as { next: string }).next : null;
  } catch {
    return null;
  }
}

/** Forget the room the viewer was last in, so the next sign-in starts at the start room. */
export function forgetLastRoom() {
  try {
    sessionStorage.removeItem('endlessia:last');
  } catch {
    /* storage unavailable */
  }
}

export async function logout() {
  forgetLastRoom();
  await fetch(apiUrl('/auth/logout'), { method: 'POST' });
}

/** Delete the signed-in account and all its data for good (SEC-006). The server clears the cookie. */
export async function deleteAccount(): Promise<boolean> {
  try {
    const r = await fetch(apiUrl('/api/me'), {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'DELETE' }),
    });
    if (r.ok) forgetLastRoom();
    return r.ok;
  } catch {
    return false;
  }
}

export async function resetMap(): Promise<boolean> {
  const r = await fetch(apiUrl('/api/world/reset'), { method: 'POST' });
  return r.ok;
}

export interface ScoreRow {
  name: string;
  score: number;
  rooms: number;
  seconds: number;
}

/** Game mode leaderboard: the 10 best runs (one per user). */
export async function getTopScores(): Promise<ScoreRow[] | null> {
  try {
    const r = await fetch(apiUrl('/api/game/top'));
    return r.ok ? ((await r.json()) as { top: ScoreRow[] }).top : null;
  } catch {
    return null;
  }
}

/** Save the finished game under a name; rooms, time and score are the server's own count. */
export async function submitScore(name: string): Promise<(ScoreRow & { rank: number; top: ScoreRow[] }) | null> {
  try {
    const r = await fetch(apiUrl('/api/game/score'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    return r.ok ? r.json() : null;
  } catch {
    return null;
  }
}
