/**
 * Game mode rules that both sides need, written without any drawing code so the servers can run
 * them: which things in a room may hide an object, and which four are hidden in a given game.
 *
 * The game's seed never leaves the server, so the client cannot work out where the objects are; it
 * reports what was under the pointer and the server answers.
 */
import { hash, type IsoCell } from '../world';
import { FLAT_KINDS } from '../world/iso/flat';

export { FLAT_KINDS };

/** Props too small to be fair hiding places (measured: under ~60 px of drawing). */
const TINY_KINDS = new Set(['ball', 'rope', 'crows', 'duck']);
/** Wall details too small to be fair hiding places. */
const TINY_ART = new Set(['outlet', 'lightSwitch', 'extinguisher', 'thermostat']);

/** The four sides, in neighbour order: +x (down-right on screen), -x, +y (down-left), -y. */
export const SIDES: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** Hidden spots on a monument's silhouette (ids h0..h2). */
export const HOTSPOTS = 3;
/** Most ids a single click may report (what is under the pointer, front to back). */
export const MAX_IDS = 4;

/** Every fair hiding place of a room, as ids: i<item>, p<person>, a<wall art>, h<monument spot>. */
export function candidates(cell: IsoCell): string[] {
  const out: string[] = [];
  cell.items.forEach((it, k) => {
    if (FLAT_KINDS.has(it.kind) || TINY_KINDS.has(it.kind)) return;
    if (it.kind === 'monument') {
      for (let h = 0; h < HOTSPOTS; h++) out.push(`h${h}`);
      return;
    }
    out.push(`i${k}`);
  });
  cell.people.forEach((_, k) => out.push(`p${k}`));
  cell.art.forEach((a, k) => {
    if (!TINY_ART.has(a.asset)) out.push(`a${k}`);
  });
  return out;
}

/** The four hidden objects of a room in a game, one per side (index = side). */
export function hiddenIn(cell: IsoCell, seed: number): string[] {
  const pool = candidates(cell);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = hash(seed, cell.x, cell.y, i) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  // rooms with very few things (open landscapes) hide the rest on the floor
  for (let f = 0; pool.length < 4; f++) pool.push(`f${f}`);
  return pool.slice(0, 4);
}

/** Room-local floor spot (steps) of a floor hiding place f<k>. */
export function floorSpot(seed: number, x: number, y: number, id: string) {
  const k = Number(id.slice(1));
  return { i: 24 + (hash(seed, x, y, 70 + k) % 72), j: 24 + (hash(seed, x, y, 90 + k) % 72) };
}

