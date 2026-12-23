import { createHash } from 'node:crypto';
import { CHUNK, cellKey, generateIsoCell, type IsoCell, type WorldMode } from '../../shared/world';

/** Short SHA-256 of a value's JSON (key order is fixed by how the generator builds the object). */
export const sha = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);

/** Hash of a cell without its own coordinates and seed, i.e. of what the room looks like. */
export function contentHash(cell: IsoCell): string {
  const { x: _x, y: _y, seed: _seed, ...rest } = cell;
  return sha(rest);
}

/**
 * The normalized form kept in the golden fixtures: meaningful properties that are easy to read in
 * a diff, plus a hash of the full cell so any change to the generated room is caught.
 */
export function fingerprint(cell: IsoCell) {
  return {
    seed: cell.seed,
    conceptId: cell.conceptId,
    templateId: cell.templateId,
    room: cell.room,
    landmark: cell.landmark ?? null,
    outdoor: cell.outdoor,
    walls: [cell.ne.kind, cell.nw.kind],
    floor: cell.floor.kind,
    counts: [cell.items.length, cell.people.length, cell.art.length],
    story: cell.story.id,
    hash: sha(cell),
  };
}

/** The cells of one aligned chunk, in the order server/worldStore.ts builds them (row by row). */
export function chunkCells(cx: number, cy: number, mode: WorldMode = 'endless'): IsoCell[] {
  const out: IsoCell[] = [];
  for (let y = cy * CHUNK; y < (cy + 1) * CHUNK; y++) for (let x = cx * CHUNK; x < (cx + 1) * CHUNK; x++) out.push(generateIsoCell(x, y, mode));
  return out;
}

export const keyOf = (c: IsoCell) => cellKey(c.x, c.y);

/** Fixed pseudo-random coordinates (not Math.random: the test itself must be deterministic). */
export function sampleCoords(n: number, spread: number, salt = 1): [number, number][] {
  const out: [number, number][] = [];
  let s = 0x9e3779b9 ^ salt;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < n; i++) out.push([Math.floor(next() * (2 * spread + 1)) - spread, Math.floor(next() * (2 * spread + 1)) - spread]);
  return out;
}
