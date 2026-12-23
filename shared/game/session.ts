/**
 * Game mode, played on the server. The server keeps each player's game: its secret seed, the open
 * rooms, the objects already found and the play clock. The client only reports clicks (what was
 * under the pointer) and visibility changes; it never sends rooms, seconds or a score, so the
 * leaderboard only ever holds what the server itself counted.
 *
 * Shared by Express (server/) and the Cloudflare Worker (worker/), which only differ in storage.
 */
import { START_CELL, START_SPREAD, cellKey, hash, type IsoCell } from '../world';
import { MAX_IDS, SIDES, floorSpot, hiddenIn } from './hidden';
import { gameScore } from './score';

export interface GameState {
  seed: number;
  /** The room the game starts in (games saved before it existed started at START_CELL). */
  start?: [number, number];
  opened: string[];
  /** Objects already found, per room key. */
  used: Record<string, string[]>;
  /** Play time banked so far (ms), plus the start of the running stretch (null when paused). */
  activeMs: number;
  runningSince: number | null;
  /** Play time (ms) at the last find, for hints. */
  lastFindMs: number;
  lastPickAt: number;
  finished: boolean;
  submitted: boolean;
}

/** What the client may know about a game (never the seed or the hidden objects). */
export interface GameView {
  start: [number, number];
  opened: [number, number][];
  rooms: number;
  seconds: number;
  score: number;
  running: boolean;
  finished: boolean;
  submitted: boolean;
}

export type PickOutcome =
  | { kind: 'found'; side: number; x: number; y: number; id: string; spot?: { i: number; j: number } }
  | { kind: 'none' | 'miss' | 'closed' | 'over' | 'slow' };

/** Clicks closer together than this are ignored (keeps scripts from firing clicks in bulk). */
const MIN_PICK_GAP_MS = 150;
/** Seconds of play without a find before a hint is given. */
export const HINT_AFTER = 25;

/** Every game starts somewhere else in the endless world (from its secret seed). */
const startOf = (seed: number): [number, number] => [
  (hash(seed, 0x51a7) % (2 * START_SPREAD + 1)) - START_SPREAD,
  (hash(seed, 0x51a8) % (2 * START_SPREAD + 1)) - START_SPREAD,
];

export function newGame(seed: number, now: number): GameState {
  const start = startOf(seed >>> 0);
  return {
    seed: seed >>> 0,
    start,
    opened: [cellKey(start[0], start[1])],
    used: {},
    activeMs: 0,
    runningSince: now,
    lastFindMs: 0,
    lastPickAt: 0,
    finished: false,
    submitted: false,
  };
}

export const playMs = (g: GameState, now: number) => g.activeMs + (g.runningSince !== null ? Math.max(0, now - g.runningSince) : 0);
const roomsOf = (g: GameState) => Math.max(0, g.opened.length - 1);
const scoreOf = (g: GameState, now: number) => gameScore(roomsOf(g), playMs(g, now) / 1000);

export function view(g: GameState, now: number): GameView {
  return {
    start: g.start ?? [START_CELL.x, START_CELL.y],
    opened: g.opened.map((k) => k.split(',').map(Number) as [number, number]),
    rooms: roomsOf(g),
    seconds: Math.round(playMs(g, now)) / 1000,
    score: scoreOf(g, now),
    running: g.runningSince !== null && !g.finished,
    finished: g.finished,
    submitted: g.submitted,
  };
}

export function pause(g: GameState, now: number) {
  if (g.runningSince === null) return;
  g.activeMs = playMs(g, now);
  g.runningSince = null;
}

export function resume(g: GameState, now: number) {
  if (g.finished || g.runningSince !== null) return;
  g.runningSince = now;
}

export function finish(g: GameState, now: number) {
  pause(g, now);
  g.finished = true;
}

const ID = /^[iphaf]\d{1,4}$/;

/**
 * A click in room (x, y): `ids` are what was under the pointer, front to back (a hidden object partly
 * behind another still counts); `floor` is the floor point under it, in steps.
 */
export function pick(
  g: GameState,
  cellAt: (x: number, y: number) => IsoCell,
  x: number,
  y: number,
  rawIds: unknown,
  floor: { i: number; j: number } | null,
  now: number,
): PickOutcome {
  if (g.finished) return { kind: 'over' };
  if (now - g.lastPickAt < MIN_PICK_GAP_MS) return { kind: 'slow' };
  g.lastPickAt = now;
  resume(g, now); // a click means the player is here
  const k = cellKey(x, y);
  if (!g.opened.includes(k)) return { kind: 'closed' };
  // a room hides one object per side that is still closed: 4 in the start room, at most 3 in a room
  // entered from a neighbour (fewer when more neighbours are already open). The object of an open
  // side is no longer hidden, so clicking it is an ordinary miss.
  const hid = hiddenIn(cellAt(x, y), g.seed);
  const live = SIDES.flatMap(([dx, dy], side) => (g.opened.includes(cellKey(x + dx, y + dy)) ? [] : [{ id: hid[side], side }]));
  if (!live.length) return { kind: 'none' };
  const ids = (Array.isArray(rawIds) ? rawIds : []).filter((i): i is string => typeof i === 'string' && ID.test(i)).slice(0, MAX_IDS);
  let hit = live.find((h) => ids.includes(h.id));
  if (!hit && floor && Number.isFinite(floor.i) && Number.isFinite(floor.j)) {
    hit = live.find((h) => {
      if (h.id[0] !== 'f') return false;
      const s = floorSpot(g.seed, x, y, h.id);
      return Math.hypot(s.i - floor.i, s.j - floor.j) <= 10;
    });
  }
  if (!hit) return { kind: 'miss' };
  const { id, side } = hit;
  const [dx, dy] = SIDES[side];
  g.used[k] = [...(g.used[k] ?? []), id];
  g.opened.push(cellKey(x + dx, y + dy));
  g.lastFindMs = playMs(g, now);
  return { kind: 'found', side, x: x + dx, y: y + dy, id, spot: id[0] === 'f' ? floorSpot(g.seed, x, y, id) : undefined };
}

/** After a long search, one object of room (x, y) that would still open something. */
export function hint(g: GameState, cellAt: (x: number, y: number) => IsoCell, x: number, y: number, now: number) {
  if (g.finished || g.runningSince === null) return null;
  if (playMs(g, now) - g.lastFindMs < HINT_AFTER * 1000) return null;
  const k = cellKey(x, y);
  if (!g.opened.includes(k)) return null;
  const hid = hiddenIn(cellAt(x, y), g.seed);
  const used = g.used[k] ?? [];
  for (let side = 0; side < 4; side++) {
    const [dx, dy] = SIDES[side];
    const id = hid[side];
    if (id && !used.includes(id) && !g.opened.includes(cellKey(x + dx, y + dy))) return { id, spot: id[0] === 'f' ? floorSpot(g.seed, x, y, id) : undefined };
  }
  return null;
}
