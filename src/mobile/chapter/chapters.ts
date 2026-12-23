import type { ChapterDef } from '../../../shared/content/chapters';
import type { ChapterState, Id } from '../../../shared/puzzle/model';

/**
 * The chapter list (04 §9): which chapters are open, which one is played. Plain functions over the
 * saved progress of every chapter, so the rules are tested without a screen.
 */

export type ChapterStatus = 'locked' | 'new' | 'active' | 'completed';
export interface ChapterRow {
  def: ChapterDef;
  status: ChapterStatus;
  /** Records the player holds from this chapter. */
  records: Id[];
}

/** Where the chosen chapter is kept (UI only, not progress). */
export const CHOICE_KEY = 'endlessia.chapter';

/** Every chapter with its status; the first `openTo` are open whatever the progress (development only). */
export function overview(chapters: readonly ChapterDef[], states: ReadonlyMap<Id, ChapterState>, openTo = 0): ChapterRow[] {
  return chapters.map((def, k) => {
    const s = states.get(def.content.id);
    const locked = k >= openTo && !!def.after && states.get(def.after)?.status !== 'completed';
    const status: ChapterStatus = locked ? 'locked' : s?.status === 'completed' ? 'completed' : s && (s.seen.length || s.solved.length) ? 'active' : 'new';
    return { def, status, records: s?.records ?? [] };
  });
}

/** The chapter to play: the saved choice if it is open, else the first open one not finished, else the last open one. */
export function chooseChapter(rows: readonly ChapterRow[], saved: Id | null): ChapterDef {
  const open = rows.filter((r) => r.status !== 'locked');
  return (open.find((r) => r.def.content.id === saved) ?? open.find((r) => r.status !== 'completed') ?? open[open.length - 1] ?? rows[0]).def;
}

/** The list on the Records tab, however many chapters there are: the open ones and the next locked one, and the finished ones apart. */
export function visibleRows(rows: readonly ChapterRow[], playing: ChapterDef) {
  const next = rows.find((r) => r.status === 'locked');
  const done = rows.filter((r) => r.status === 'completed' && r.def !== playing);
  return { now: rows.filter((r) => !done.includes(r) && (r.status !== 'locked' || r === next)), done };
}

/** The chapter that opens when `id` is completed, if any. */
export const nextChapter = (chapters: readonly ChapterDef[], id: Id) => chapters.find((c) => c.after === id);

/**
 * Puts this game's values into a chapter text: `{code}` becomes the code; an unknown name stays as it is.
 * A value `@key` is itself a text (a plant, a direction), so it comes out in the player's language.
 */
export const fillVars = (text: string, vars: Record<string, string>, texts: Record<string, string> = {}) =>
  text.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = vars[k] ?? m;
    return v.startsWith('@') ? (texts[v.slice(1)] ?? v) : v;
  });
