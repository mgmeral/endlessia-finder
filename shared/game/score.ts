export const NAME_MAX = 24;

export function gameScore(rooms: number, seconds: number): number {
  if (!Number.isFinite(rooms) || rooms <= 0) return 0;
  const avg = Math.max(1, (Number.isFinite(seconds) ? seconds : 0) / rooms);
  return Math.round((rooms * 10000) / avg);
}

/** A leaderboard name: single spaces, no control characters, at most NAME_MAX characters. */
export function cleanName(raw: unknown): string {
  const s = String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return [...s].slice(0, NAME_MAX).join('');
}

export interface ScoreRow {
  name: string;
  score: number;
  rooms: number;
  seconds: number;
}
