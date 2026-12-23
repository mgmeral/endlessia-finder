import { CHUNK, START_CELL, WORLD_VERSION, cellKey, type IsoCell } from '../../shared/world';
import { apiUrl } from '../core/config';
import type { GameView, PickOutcome } from '../../shared/game/session';
import type { ScoreRow } from '../api';
import type { CellSource } from './sources';

/**
 * Game mode on the client. The game is played on the server (shared/game/session.ts): it alone
 * knows the seed and so where the four objects of each room are hidden, and it keeps the clock.
 * This side draws the open rooms, sends each click (what was under the pointer) and shows the
 * answer; between answers the clock just keeps ticking locally for display.
 */

/** Arrow on screen of each side, in neighbour order +x, -x, +y, -y. */
export const SIDE_ARROW = ['↘', '↖', '↙', '↗'];

async function post<T>(url: string, body?: unknown): Promise<T | null> {
  try {
    const r = await fetch(apiUrl(url), { method: 'POST', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

export class GameSource implements CellSource {
  private cells = new Map<string, IsoCell>();
  private fetchedChunks = new Set<string>();
  private inflight = 0;
  /** Nothing is open until a game starts (each game starts in a different room). */
  private opened = new Set<string>();
  version = 0;
  start: { x: number; y: number } = { x: START_CELL.x, y: START_CELL.y };
  /** The clock: the server's seconds at the last answer, plus local time while it runs. */
  private syncSeconds = 0;
  private syncAt = performance.now();
  running = false;
  started = false;
  finished = false;
  rooms = 0;
  /** Play time at the last find (local estimate), for asking for hints. */
  lastFindAt = 0;
  onUnauthorized?: () => void;

  /** On a reload of this tab the running game continues; any other way in starts at the Start button. */
  async init() {
    try {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      if (nav?.type !== 'reload' || sessionStorage.getItem('endlessia:game') !== 'on') {
        sessionStorage.removeItem('endlessia:game');
        return;
      }
    } catch {
      return;
    }
    const r = await fetch(apiUrl('/api/game/state')).catch(() => null);
    if (r?.status === 401) return this.onUnauthorized?.();
    const j = r?.ok ? ((await r.json()) as { game: GameView | null }) : null;
    if (j?.game) {
      this.apply(j.game);
      this.started = true;
      this.lastFindAt = this.seconds;
      if (!j.game.running && !j.game.finished) void this.resume();
    }
  }

  private apply(v: GameView) {
    this.start = { x: v.start[0], y: v.start[1] };
    const before = [...this.opened].join(';');
    this.opened = new Set(v.opened.map(([x, y]) => cellKey(x, y)));
    this.syncSeconds = v.seconds;
    this.syncAt = performance.now();
    this.running = v.running;
    this.finished = v.finished;
    this.rooms = v.rooms;
    if ([...this.opened].join(';') !== before) this.version++;
  }

  get seconds() {
    return this.syncSeconds + (this.running ? (performance.now() - this.syncAt) / 1000 : 0);
  }
  /** Live score for the display (the server's own count decides what gets saved). */
  get score() {
    if (this.rooms <= 0) return 0;
    return Math.round((this.rooms * 10000) / Math.max(1, this.seconds / this.rooms));
  }

  private mark(on: boolean) {
    try {
      if (on) sessionStorage.setItem('endlessia:game', 'on');
      else sessionStorage.removeItem('endlessia:game');
    } catch {
      /* storage unavailable */
    }
  }

  /** Start: a new game on the server, on a freshly reset map (only the start room open). */
  async begin() {
    const j = await post<{ game: GameView }>('/api/game/start');
    if (!j) return false;
    this.apply(j.game);
    this.started = true;
    this.lastFindAt = 0;
    this.mark(true);
    return true;
  }

  async pick(x: number, y: number, ids: string[], floor: { i: number; j: number }): Promise<PickOutcome | null> {
    if (!this.started || this.finished) return null;
    if (!this.isExplored(x, y)) return { kind: 'closed' };
    const j = await post<{ result: PickOutcome; game: GameView }>('/api/game/pick', { x, y, ids, floor });
    if (!j) return null;
    this.apply(j.game);
    if (j.result.kind === 'found') this.lastFindAt = this.seconds;
    return j.result;
  }

  async hint(x: number, y: number) {
    const j = await post<{ hint: { id: string; spot?: { i: number; j: number } } | null }>('/api/game/hint', { x, y });
    return j?.hint ?? null;
  }

  /** The page was hidden or closed: stop the clock (a beacon still gets out while the page unloads). */
  pause() {
    if (!this.started || this.finished || !this.running) return;
    this.syncSeconds = this.seconds;
    this.syncAt = performance.now();
    this.running = false;
    if (!navigator.sendBeacon?.(apiUrl('/api/game/pause'))) void post('/api/game/pause');
  }
  async resume() {
    if (!this.started || this.finished || this.running) return;
    const j = await post<{ game: GameView }>('/api/game/resume');
    if (j) this.apply(j.game);
  }

  async finish(): Promise<ScoreRow[]> {
    const j = await post<{ game: GameView; top: ScoreRow[] }>('/api/game/finish');
    if (j) this.apply(j.game);
    this.finished = true;
    this.running = false;
    this.mark(false);
    return j?.top ?? [];
  }

  // ---------------------------------------------------------------- CellSource

  get(x: number, y: number) {
    return this.cells.get(cellKey(x, y));
  }
  isExplored(x: number, y: number) {
    return this.opened.has(cellKey(x, y));
  }
  canEnter(x: number, y: number) {
    return this.opened.has(cellKey(x, y));
  }
  exploredCount() {
    return this.opened.size;
  }
  enter() {}

  ensure(x0: number, y0: number, x1: number, y1: number) {
    if (this.inflight > 3) return;
    const cx0 = Math.floor((x0 - 1) / CHUNK);
    const cy0 = Math.floor((y0 - 1) / CHUNK);
    const cx1 = Math.floor((x1 + 1) / CHUNK);
    const cy1 = Math.floor((y1 + 1) / CHUNK);
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = `${cx},${cy}`;
        if (this.fetchedChunks.has(k) || this.inflight > 3) continue;
        this.fetchedChunks.add(k);
        void this.fetchChunk(cx, cy);
      }
  }

  private async fetchChunk(cx: number, cy: number) {
    this.inflight++;
    try {
      const res = await fetch(apiUrl(`/api/game/cells?x=${cx * CHUNK}&y=${cy * CHUNK}&width=${CHUNK}&height=${CHUNK}&v=${WORLD_VERSION}`));
      if (res.status === 401) return this.onUnauthorized?.();
      if (!res.ok) throw new Error(String(res.status));
      const { cells } = (await res.json()) as { cells: IsoCell[] };
      for (const c of cells) this.cells.set(cellKey(c.x, c.y), c);
      if (cells.length) this.version++;
    } catch {
      this.fetchedChunks.delete(`${cx},${cy}`);
    } finally {
      this.inflight--;
    }
  }
}
