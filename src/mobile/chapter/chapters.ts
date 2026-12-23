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

export function overview(chapters: readonly ChapterDef[], states: ReadonlyMap<Id, ChapterState>): ChapterRow[] {
  return chapters.map((def) => {
    const s = states.get(def.content.id);
    const locked = !!def.after && states.get(def.after)?.status !== 'completed';
    const status: ChapterStatus = locked ? 'locked' : s?.status === 'completed' ? 'completed' : s && (s.seen.length || s.solved.length) ? 'active' : 'new';
    return { def, status, records: s?.records ?? [] };
  });
}

/** The chapter to play: the saved choice if it is open, else the first open one not finished, else the last open one. */
export function chooseChapter(rows: readonly ChapterRow[], saved: Id | null): ChapterDef {
  const open = rows.filter((r) => r.status !== 'locked');
  return (open.find((r) => r.def.content.id === saved) ?? open.find((r) => r.status !== 'completed') ?? open[open.length - 1] ?? rows[0]).def;
}

/** The chapter that opens when `id` is completed, if any. */
export const nextChapter = (chapters: readonly ChapterDef[], id: Id) => chapters.find((c) => c.after === id);

/** Puts this game's values into a chapter text: `{code}` becomes the code; an unknown name stays as it is. */
export const fillVars = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
