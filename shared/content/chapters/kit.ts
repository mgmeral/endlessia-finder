import type { ChapterContent } from '../../puzzle/model';
import type { Gloom, IsoCell, IsoItem, WallArt, WallSpec } from '../../world/iso/types';
import type { RoomKind } from '../../world/types';

/**
 * Building blocks of the hand-made chapter maps. Every chapter has its rooms in its own coordinate
 * space; what they look like depends on progress, so a map is a function of the player's flags and
 * reveals (`MapView`).
 */

export interface MapView {
  flags: readonly string[];
  reveals: Readonly<Record<string, unknown>>;
  /** The game's variant (where things lie this time); 0 is the chapter as designed. */
  variant?: number;
}

export const item = (kind: string, i: number, j: number, a: number, b: number, iid: string | null, p: IsoItem['p'] = {}): IsoItem => ({
  kind,
  i,
  j,
  a,
  b,
  p: iid ? { ...p, iid } : p,
});
export const art = (wall: 'ne' | 'nw', at: number, z: number, asset: string, iid: string | null, p: WallArt['p'] = {}): WallArt => ({
  wall,
  at,
  z,
  asset,
  p: iid ? { ...p, iid } : p,
});
export const WALL: WallSpec = { kind: 'wall', door: 0 };
export const door = (at: number): WallSpec => ({ kind: 'door', door: at });

/** The player's own lantern on the floor of a dark room. */
export const lantern = (i: number, j: number) => item('stormLantern', i, j, 6, 6, null);
/** The dark of a room that nobody has lit yet: only the lanterns among its things light what is right beside them. */
export const dark = (level: number, items: readonly IsoItem[], ...more: Gloom['lights']): Gloom | undefined =>
  level ? { level, lights: [...items.filter((o) => o.kind === 'stormLantern').map((o) => ({ i: o.i + 3, j: o.j + 3, z: 14, r: 92 })), ...more] } : undefined;

/** What a chapter says about one of its rooms. */
export type RoomParts = Pick<IsoCell, 'ne' | 'nw' | 'wall' | 'floor' | 'items' | 'art' | 'gloom'>;

/** A room of chapter `chapter` (its id, e.g. `chapter-001`); `seed` keeps the chapters' rooms apart. */
export function room(chapter: string, seed: number, x: number, y: number, kind: RoomKind, parts: RoomParts): IsoCell {
  return {
    x,
    y,
    seed: seed + x * 31 + y,
    conceptId: 0,
    templateId: `${chapter}:${x},${y}`,
    room: kind,
    outdoor: false,
    people: [],
    story: { id: 'chapter', a: '' },
    ...parts,
  };
}

/** The interaction id of a picked object (engine pick ids: `i<k>` items, `a<k>` wall art). */
export function iidOf(c: IsoCell, pickId: string): string | null {
  const k = Number(pickId.slice(1));
  const v = pickId[0] === 'i' ? c.items[k]?.p.iid : pickId[0] === 'a' ? c.art[k]?.p.iid : undefined;
  return typeof v === 'string' ? v : null;
}

/** A number in [0, 1) stream for a game's variant (mulberry32): the same variant always gives the same game. */
export function variantRng(variant: number) {
  let a = variant >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The list in an order drawn from `rnd` (Fisher–Yates). */
export function shuffled<T>(list: readonly T[], rnd: () => number): T[] {
  const out = [...list];
  for (let k = out.length - 1; k > 0; k--) {
    const r = Math.floor(rnd() * (k + 1));
    [out[k], out[r]] = [out[r], out[k]];
  }
  return out;
}

/** One of the list, drawn from `rnd`. */
export const oneOf = <T>(list: readonly T[], rnd: () => number): T => list[Math.floor(rnd() * list.length)];

/** The room a game starts in: any of the chapter's open ones. */
export const startRoom = (c: ChapterContent, rnd: () => number) => oneOf(c.areas.filter((a) => c.startAreas.includes(a.id)), rnd).cell;
