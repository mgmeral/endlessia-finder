import { CHUNK, WORLD_VERSION, cellKey, nearestLandmark, neighbours, type IsoCell } from '../../shared/world';
import { apiUrl } from '../core/config';

/** Where the engine gets cells from, and which cells the viewer may enter. */
export interface CellSource {
  get(x: number, y: number): IsoCell | undefined;
  /** Called every frame with the visible cell range; must be cheap and fire requests in the background. */
  ensure(x0: number, y0: number, x1: number, y1: number): void;
  isExplored(x: number, y: number): boolean;
  canEnter(x: number, y: number): boolean;
  enter(x: number, y: number): void;
  exploredCount(): number;
  version: number; // bumps when cells or exploration change
}

/** Landing page teaser: a fixed public strip, fully revealed, no movement rules. */
export class PreviewSource implements CellSource {
  private cells = new Map<string, IsoCell>();
  version = 0;
  async load() {
    const res = await fetch(apiUrl('/api/world/preview'));
    if (!res.ok) return;
    const { cells } = (await res.json()) as { cells: IsoCell[] };
    for (const c of cells) this.cells.set(cellKey(c.x, c.y), c);
    this.version++;
  }
  get(x: number, y: number) {
    return this.cells.get(cellKey(x, y));
  }
  ensure() {}
  isExplored() {
    return true;
  }
  canEnter() {
    return true;
  }
  enter() {}
  exploredCount() {
    return this.cells.size;
  }
}

/**
 * Logged-in world: cells come from the API (server-side shared cache), and movement follows the
 * exploration rule — you may only step into a cell that touches one you have already explored.
 */
export class ApiWorldSource implements CellSource {
  private cells = new Map<string, IsoCell>();
  private explored = new Set<string>();
  private fetchedChunks = new Set<string>();
  private inflight = 0;
  /** Steps are sent in order so the server always sees a connected path. */
  private exploreQueue: Promise<void> = Promise.resolve();
  version = 0;
  start = { x: 0, y: 0 };
  onUnauthorized?: () => void;

  async init() {
    const res = await fetch(apiUrl('/api/world/state'));
    if (res.status === 401) throw new Error('unauthorized');
    const state = (await res.json()) as { start: { x: number; y: number }; explored: [number, number][] };
    this.start = state.start;
    for (const [x, y] of state.explored) this.explored.add(cellKey(x, y));
    // resume where the viewer left off only on a reload of this tab; any other way in (typing the
    // address, a new or reopened tab, coming back from sign-in) starts at the start cell again
    try {
      localStorage.removeItem('endlessia:last'); // older builds kept it forever
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const reload = nav?.type === 'reload';
      if (!reload) sessionStorage.removeItem('endlessia:last');
      const last = reload ? JSON.parse(sessionStorage.getItem('endlessia:last') ?? 'null') : null;
      if (last && this.isExplored(last.x, last.y)) this.start = last;
    } catch {
      /* storage unavailable */
    }
    this.version++;
  }

  get(x: number, y: number) {
    return this.cells.get(cellKey(x, y));
  }

  isExplored(x: number, y: number) {
    return this.explored.has(cellKey(x, y));
  }

  canEnter(x: number, y: number) {
    if (this.isExplored(x, y)) return true;
    return neighbours(x, y).some(([nx, ny]) => this.explored.has(cellKey(nx, ny)));
  }

  exploredCount() {
    return this.explored.size;
  }

  ensure(x0: number, y0: number, x1: number, y1: number) {
    if (this.inflight > 3) return;
    const cx0 = Math.floor((x0 - 1) / CHUNK);
    const cy0 = Math.floor((y0 - 1) / CHUNK);
    const cx1 = Math.floor((x1 + 1) / CHUNK);
    const cy1 = Math.floor((y1 + 1) / CHUNK);
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = `${cx},${cy}`;
        if (this.fetchedChunks.has(k)) continue;
        this.fetchedChunks.add(k);
        void this.fetchRegion(cx * CHUNK, cy * CHUNK, CHUNK, CHUNK);
      }
  }

  private async fetchRegion(x: number, y: number, w: number, h: number) {
    this.inflight++;
    try {
      const res = await fetch(apiUrl(`/api/world/cells?x=${x}&y=${y}&width=${w}&height=${h}`));
      if (res.status === 401) return this.onUnauthorized?.();
      if (!res.ok) throw new Error(String(res.status));
      const { cells } = (await res.json()) as { cells: IsoCell[] };
      for (const c of cells) this.cells.set(cellKey(c.x, c.y), c);
      if (cells.length) this.version++;
    } catch {
      // allow a retry on the next ensure()
      for (let cy = Math.floor(y / CHUNK); cy <= Math.floor((y + h - 1) / CHUNK); cy++)
        for (let cx = Math.floor(x / CHUNK); cx <= Math.floor((x + w - 1) / CHUNK); cx++) this.fetchedChunks.delete(`${cx},${cy}`);
    } finally {
      this.inflight--;
    }
  }

  enter(x: number, y: number) {
    const k = cellKey(x, y);
    try {
      if (this.canEnter(x, y)) sessionStorage.setItem('endlessia:last', JSON.stringify({ x, y }));
    } catch {
      /* storage unavailable */
    }
    if (this.explored.has(k) || !this.canEnter(x, y)) return;
    this.explored.add(k);
    this.version++;
    // Record the step first, then fetch the new frontier: the server only sends cells
    // adjacent to explored ones, so asking earlier would return them filtered out.
    this.exploreQueue = this.exploreQueue.then(async () => {
      try {
        const r = await fetch(apiUrl('/api/world/explore'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ x, y }),
        });
        if (r.status === 403) {
          this.explored.delete(k);
          this.version++;
          return;
        }
        await this.fetchRegion(x - 1, y - 1, 3, 3);
      } catch {
        /* offline: the step stays local until the next session */
      }
    });
  }
}

/** Where the visitor is: the browser's location if they allow it, else the rough IP location, else null. */
async function locate(): Promise<{ lat: number; lon: number } | null> {
  const precise = new Promise<{ lat: number; lon: number } | null>((done) => {
    if (!('geolocation' in navigator)) return done(null);
    const timer = setTimeout(() => done(null), 8000);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        clearTimeout(timer);
        done({ lat: p.coords.latitude, lon: p.coords.longitude });
      },
      () => {
        clearTimeout(timer);
        done(null);
      },
      { maximumAge: 3600_000, timeout: 7000, enableHighAccuracy: false },
    );
  });
  const rough = fetch(apiUrl('/api/map/locate'))
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { lat: number | null; lon: number | null } | null) => (j && j.lat != null && j.lon != null ? { lat: j.lat, lon: j.lon } : null))
    .catch(() => null);
  return (await precise) ?? (await rough);
}

/** Hagia Sophia: where the world map opens when the visitor's location is unknown. */
const FALLBACK = { lat: 41.0083, lon: 28.98 };

/**
 * World map mode: the landmarks stand where they are on Earth with made-up universes between them.
 * There is no fog and no exploration rule here; every room can be entered. The start is the real
 * place nearest to the visitor.
 */
export class MapWorldSource implements CellSource {
  private cells = new Map<string, IsoCell>();
  private visited = new Set<string>();
  private fetchedChunks = new Set<string>();
  private inflight = 0;
  version = 0;
  start = { x: 0, y: 0 };
  startKey = '';
  onUnauthorized?: () => void;

  async init() {
    const here = (await locate()) ?? FALLBACK;
    const near = nearestLandmark(here.lat, here.lon) ?? nearestLandmark(FALLBACK.lat, FALLBACK.lon)!;
    this.start = { x: near.x, y: near.y };
    this.startKey = near.key;
    // same rule as the endless world: only a reload of this tab resumes where the viewer was
    try {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const reload = nav?.type === 'reload';
      if (!reload) sessionStorage.removeItem('endlessia:last:map');
      const last = reload ? JSON.parse(sessionStorage.getItem('endlessia:last:map') ?? 'null') : null;
      if (last && Number.isInteger(last.x) && Number.isInteger(last.y)) this.start = { x: last.x, y: last.y };
    } catch {
      /* storage unavailable */
    }
    this.version++;
  }

  get(x: number, y: number) {
    return this.cells.get(cellKey(x, y));
  }
  isExplored() {
    return true;
  }
  canEnter() {
    return true;
  }
  hasVisited(x: number, y: number) {
    return this.visited.has(cellKey(x, y));
  }
  exploredCount() {
    return this.visited.size;
  }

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
      const res = await fetch(apiUrl(`/api/map/cells?x=${cx * CHUNK}&y=${cy * CHUNK}&width=${CHUNK}&height=${CHUNK}&v=${WORLD_VERSION}`));
      if (res.status === 401) return this.onUnauthorized?.();
      if (!res.ok) throw new Error(String(res.status));
      const { cells } = (await res.json()) as { cells: IsoCell[] };
      for (const c of cells) this.cells.set(cellKey(c.x, c.y), c);
      if (cells.length) this.version++;
    } catch {
      this.fetchedChunks.delete(`${cx},${cy}`); // retry on the next ensure()
    } finally {
      this.inflight--;
    }
  }

  enter(x: number, y: number) {
    try {
      sessionStorage.setItem('endlessia:last:map', JSON.stringify({ x, y }));
    } catch {
      /* storage unavailable */
    }
    const k = cellKey(x, y);
    if (this.visited.has(k)) return;
    this.visited.add(k);
    this.version++;
  }
}
