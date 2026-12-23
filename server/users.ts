import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { START_CELL, cellKey, neighbours, randomStart } from '../shared/world';

interface User {
  id: string;
  name: string;
  email: string;
  age: number | null;
  createdAt: string;
  updatedAt: string;
}

const DIR = path.resolve('data');
const USERS = path.join(DIR, 'users.json');
const EXPLORE_DIR = path.join(DIR, 'explored');
mkdirSync(EXPLORE_DIR, { recursive: true });

function readUsers(): Record<string, User> {
  return existsSync(USERS) ? JSON.parse(readFileSync(USERS, 'utf8')) : {};
}

export function upsertUser(u: { id: string; name: string; email: string }): User {
  const all = readUsers();
  const now = new Date().toISOString();
  const prev = all[u.id];
  const user: User = { ...(prev ?? { age: null, createdAt: now }), ...u, updatedAt: now };
  all[u.id] = user;
  writeFileSync(USERS, JSON.stringify(all, null, 2));
  return user;
}

export function getUser(id: string): User | null {
  return readUsers()[id] ?? null;
}

// ---------------------------------------------------------------- exploration

const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, '_');
const exploreFile = (id: string) => path.join(EXPLORE_DIR, `${safeId(id)}.json`);
const exploredCache = new Map<string, Set<string>>();
const startCache = new Map<string, { x: number; y: number }>();

/**
 * The file holds { start, cells }. A fresh map starts in a random room; files from before (a bare
 * list of cells) started at START_CELL and keep it.
 */
function load(id: string) {
  const f = exploreFile(id);
  const raw: unknown = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  let start: { x: number; y: number };
  let cells: string[];
  if (Array.isArray(raw)) [start, cells] = [{ ...START_CELL }, raw];
  else if (raw && typeof raw === 'object') ({ start, cells } = raw as { start: { x: number; y: number }; cells: string[] });
  else [start, cells] = [randomStart(), []];
  const set = new Set<string>([cellKey(start.x, start.y), ...cells]);
  startCache.set(id, start);
  exploredCache.set(id, set);
  if (!raw) save(id);
  return set;
}
const save = (id: string) => writeFileSync(exploreFile(id), JSON.stringify({ start: startCache.get(id), cells: [...exploredCache.get(id)!] }));

export const explored = (id: string): Set<string> => exploredCache.get(id) ?? load(id);

/** Where the user's map starts. */
export function startOf(id: string) {
  explored(id);
  return startCache.get(id)!;
}

/** A cell may be entered only if it touches an explored cell (no jumping). */
export function canEnter(id: string, x: number, y: number): boolean {
  const set = explored(id);
  if (set.has(cellKey(x, y))) return true;
  return neighbours(x, y).some(([nx, ny]) => set.has(cellKey(nx, ny)));
}

/** Cells whose content the user may see: explored ones + their direct neighbours (fogged). */
export function canSee(id: string, x: number, y: number): boolean {
  return canEnter(id, x, y);
}

/** Remove a user and their map completely (guests leaving). */
export function deleteUser(id: string) {
  const all = readUsers();
  if (all[id]) {
    delete all[id];
    writeFileSync(USERS, JSON.stringify(all, null, 2));
  }
  exploredCache.delete(id);
  startCache.delete(id);
  rmSync(exploreFile(id), { force: true });
}

/** Forget everything the user explored, start included: the map begins again in a new random room. */
export function resetExplored(id: string) {
  exploredCache.delete(id);
  startCache.delete(id);
  rmSync(exploreFile(id), { force: true });
  load(id);
}

export function explore(id: string, x: number, y: number): boolean {
  if (!canEnter(id, x, y)) return false;
  const set = explored(id);
  const k = cellKey(x, y);
  if (!set.has(k)) {
    set.add(k);
    save(id);
  }
  return true;
}
