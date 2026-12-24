import { iidOf } from '../../../shared/content/chapters/kit';
import { interactionText, meets } from '../../../shared/puzzle/engine';
import type { Action, ChapterContent, ChapterState, Id, Interaction, Result, TextKey } from '../../../shared/puzzle/model';
import type { IsoCell } from '../../../shared/world/iso/types';
import type { ChapterSource } from './ChapterSource';

/**
 * What the chapter screen does with a tap and what the inspect sheet shows (VS-006), as plain
 * functions so the interaction flow is tested without a renderer (VS-007).
 */

/** A tap on the scene: the first picked object that is part of the chapter, and the action it means. */
export function actionForPick(cell: IsoCell | undefined, ids: string[], held: Id | null): { iid: Id; action: Action } | null {
  if (!cell) return null;
  const iid = ids.map((id) => iidOf(cell, id)).find((v): v is string => !!v);
  if (!iid) return null;
  return { iid, action: held ? { type: 'use', item: held, iid } : { type: 'examine', iid } };
}

/** A tap on a thing to read opens its page at once, without the inspect sheet in between; not while the page is still shut away. */
export const opensPage = (content: ChapterContent, action: Action, { state, outcome }: Pick<Result, 'state' | 'outcome'>) =>
  action.type === 'examine' && outcome !== 'locked' && outcome !== 'invalid' && inspectView(content, state, action.iid)?.verb === 'read';

type GainedLine =
  | { kind: 'item' | 'collectible' | 'area'; title: TextKey }
  | { kind: 'note' | 'symbol' | 'doc' };

/** One line per thing gained, deduplicated by kind and title (two notes read as one "note added"). */
export function gainedLines(content: ChapterContent, r: Result): GainedLine[] {
  const out: GainedLine[] = [];
  const title = (list: { id: Id; title: TextKey }[], id: Id) => list.find((x) => x.id === id)?.title ?? id;
  for (const id of r.gained.items) out.push({ kind: 'item', title: title(content.items, id) });
  for (const id of r.gained.clues) out.push({ kind: content.clues.find((c) => c.id === id)?.kind === 'symbol' ? 'symbol' : 'note' });
  for (const _ of r.gained.documents) out.push({ kind: 'doc' });
  for (const id of r.gained.collectibles) out.push({ kind: 'collectible', title: title(content.collectibles, id) });
  for (const id of r.gained.areas) out.push({ kind: 'area', title: title(content.areas, id) });
  const seen = new Set<string>();
  return out.filter((l) => {
    const k = `${l.kind}:${'title' in l ? l.title : ''}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

interface InspectView {
  title: TextKey;
  text: TextKey;
  /** The sheet's one button, if it should be offered now. */
  verb: NonNullable<Interaction['verb']> | null;
  /** Symbols to draw under the text (the revealed inscription), in order. */
  symbols: string[] | null;
  /** Digits to draw under the text (a revealed number), in the order written. */
  code: string | null;
  /** Colours to draw under the text (painted marks), from the top down. */
  colours: string[] | null;
}

/** What the inspect sheet shows for an object, given the progress after the tap. */
export function inspectView(content: ChapterContent, state: ChapterState, iid: Id): InspectView | null {
  const inter = content.interactions.find((i) => i.iid === iid);
  const text = interactionText(content, state, iid);
  if (!inter || !text) return null;
  let verb = inter.verb ?? null;
  // nothing left to do: the record is taken, the lock is open
  if (verb === 'take' && content.puzzles.some((p) => p.target === iid && state.solved.includes(p.id))) verb = null;
  const lock = inter.puzzle && content.puzzles.find((p) => p.id === inter.puzzle);
  // or its page is still shut away (in a press, under a lid)
  if (verb === 'read' && content.puzzles.some((p) => p.type === 'document' && p.target === iid && !meets(state, p.requires))) verb = null;
  // or the lock cannot be worked yet (its spring is slack, a piece is missing): the text says so
  if (lock && (state.solved.includes(lock.id) || !meets(state, lock.requires))) verb = null;
  // what a reveal gave (symbols, a number, colours) keeps showing every time the object is looked at
  const reveal = content.puzzles.find((p) => p.onSolve.some((e) => e.type === 'reveal') && p.onSolve.some((e) => e.type === 'setFlag' && inter.after?.some((a) => a.flag === e.id)));
  const rv = reveal?.onSolve.find((e) => e.type === 'reveal');
  const payload = rv && 'id' in rv ? (state.reveals[rv.id] as { symbols?: unknown; code?: unknown; colours?: unknown } | undefined) : undefined;
  const ids = (list: unknown) => (Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : null);
  const code = typeof payload?.code === 'string' ? payload.code : null;
  return { title: text.title, text: text.text, verb, symbols: ids(payload?.symbols), code, colours: ids(payload?.colours) };
}

/** An item found by looking at a thing: the text from before the tap tells how, and stands above the one from now on. */
export function foundText(content: ChapterContent, action: Action, r: Pick<Result, 'state' | 'solved' | 'gained'>): TextKey | null {
  if (action.type !== 'examine' || !r.gained.items.length) return null;
  const set = content.puzzles.filter((p) => r.solved.includes(p.id)).flatMap((p) => p.onSolve.flatMap((e) => (e.type === 'setFlag' ? [e.id] : [])));
  return interactionText(content, { ...r.state, flags: r.state.flags.filter((f) => !set.includes(f)) }, action.iid)?.text ?? null;
}

/** 05 §5: after three wrong answers to a lock the hint button is highlighted, until it opens. */
const LOCK_NUDGE_AFTER = 3;
export function lockNudge(content: ChapterContent, state: ChapterState) {
  return content.interactions.some((i) => i.puzzle && !state.solved.includes(i.puzzle) && (state.attempts[i.puzzle] ?? 0) >= LOCK_NUDGE_AFTER);
}

/** After a tap in "use" mode: the item did its job (solved) or can no longer be used (invalid), so use mode ends. */
export const leavesUseMode = (outcome: Result['outcome']) => outcome === 'solved' || outcome === 'invalid';

type Rooms = Pick<ChapterSource, 'canEnter' | 'areaAt'>;
/**
 * The area the camera is over, only if it is open. The camera may rest over the edge of a closed
 * neighbour (the open room's picture reaches there), which must not name or save the locked room.
 */
export const openAreaAt = (rooms: Rooms, x: number, y: number) => (rooms.canEnter(x, y) ? rooms.areaAt(x, y) : undefined);
/**
 * The area named in the header (VS-008). The room under the camera names it, but only an open one:
 * over a closed room or empty space the last name stays. A picked object names its own room and
 * keeps it while the camera glides to the object (the glide can end over a neighbour), until the
 * player moves the camera again (`release`). Only the header reads this; what is saved is not.
 */
export class RoomTitle {
  area: Id | null = null;
  private cell: { x: number; y: number } | null = null;
  private held = false;
  constructor(private rooms: Rooms) {}
  /** The camera is over room (x, y) (IsoEngine's onCell). */
  camera(x: number, y: number) {
    this.cell = { x, y };
    if (!this.held) this.name(x, y);
    return this.area;
  }
  /** An object of room (x, y) was picked. */
  picked(x: number, y: number) {
    if (this.name(x, y)) this.held = true;
    return this.area;
  }
  /** The player moved the camera, or the game sends it somewhere: the camera's room names the area again. */
  release() {
    this.held = false;
    if (this.cell) this.name(this.cell.x, this.cell.y);
    return this.area;
  }
  private name(x: number, y: number) {
    const a = openAreaAt(this.rooms, x, y);
    if (a) this.area = a.id;
    return !!a;
  }
}
/** Where the camera starts: the saved room if it is open, else `fallback`. */
export const startRoom = (rooms: Rooms, saved: { x: number; y: number } | undefined, fallback: { x: number; y: number }) =>
  saved && rooms.canEnter(saved.x, saved.y) ? saved : fallback;
