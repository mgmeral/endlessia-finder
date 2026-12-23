import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { GameState } from '../shared/game/session';

/** Game mode: each player's current game, kept on the server (local development: a JSON file). */
const FILE = path.resolve('data', 'games.json');
let all: Record<string, GameState> | null = null;
const load = () => (all ??= existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}) as Record<string, GameState>;

export const getGame = (userId: string): GameState | null => load()[userId] ?? null;
export function putGame(userId: string, g: GameState) {
  load()[userId] = g;
  writeFileSync(FILE, JSON.stringify(all));
}
export function deleteGame(userId: string) {
  if (load()[userId]) {
    delete all![userId];
    writeFileSync(FILE, JSON.stringify(all));
  }
}
