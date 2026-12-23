import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CHAPTERS, type ChapterDef, type Variation } from '../../../shared/content/chapters';
import type { Action, ChapterState, Id, Result } from '../../../shared/puzzle/model';
import { lang } from '../../i18n';
import { JUMP_TO_CHAPTER } from '../devFeatures';
import { localAuthority, resetGame, type ChapterAuthority } from './authority';
import { CHOICE_KEY, chooseChapter, fillVars, overview, type ChapterRow } from './chapters';
import { ChapterSave, preferencesStore, type ProgressStore } from './store';

/**
 * The chapter as the screens see it: which one is played, the current progress, the one way to
 * change it (`act`, via the authority) and the item the player is holding in "use" mode (04 §7).
 */
interface ChapterCtx {
  chapter: ChapterDef;
  /** This game of the chapter (start room, answers); null until the progress is read. */
  variation: Variation | null;
  /** Every chapter with its status, for the chapter list. */
  chapters: ChapterRow[];
  /** Play another (open) chapter. */
  choose(id: Id): void;
  authority: ChapterAuthority;
  state: ChapterState | null;
  act(action: Action): Promise<Result>;
  hint(level: 1 | 2 | 3): Promise<{ target: Id; text: string } | null>;
  reset(): Promise<void>;
  /** Forget every chapter and play from the first one. */
  resetAll(): Promise<void>;
  /** Item chosen with "Use" in the inventory; the next tap on the scene uses it. */
  using: Id | null;
  setUsing(item: Id | null): void;
  /** Chapter text in the app language (tr, else en). */
  ct(key: string | undefined): string;
  /** The chapter-complete screen should show (set by the action that completed it). */
  justCompleted: boolean;
  dismissCompleted(): void;
}

const Ctx = createContext<ChapterCtx | null>(null);

// the keys carry their chapter's prefix, so one table holds them all (the list names every chapter)
const TEXT = {
  tr: Object.assign({}, ...CHAPTERS.map((c) => c.text.tr)) as Record<string, string>,
  en: Object.assign({}, ...CHAPTERS.map((c) => c.text.en)) as Record<string, string>,
};

/** Chapter texts: Turkish or English, never a raw key on screen for a known key; `{name}` takes this game's value. */
function chapterText(key: string | undefined, vars: Record<string, string> = {}) {
  if (!key) return '';
  const texts = lang === 'tr' ? TEXT.tr : TEXT.en;
  return fillVars(texts[key] ?? TEXT.en[key] ?? key, vars, texts);
}

async function loadAll(store: ProgressStore, now: number) {
  const states = new Map<Id, ChapterState>();
  for (const c of CHAPTERS) states.set(c.content.id, await new ChapterSave(c.content, store).load(now));
  return states;
}

export function ChapterProvider({ children, store = preferencesStore }: { children: ReactNode; store?: ProgressStore }) {
  const [rows, setRows] = useState<ChapterRow[] | null>(null);
  const [chapter, setChapter] = useState<ChapterDef | null>(null);
  const [state, setState] = useState<ChapterState | null>(null);
  const [using, setUsing] = useState<Id | null>(null);
  const [justCompleted, setJustCompleted] = useState(false);
  // actions run one after another: a double tap must not apply two actions to the same old state
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const refresh = useCallback(async () => {
    const r = overview(CHAPTERS, await loadAll(store, Date.now()), JUMP_TO_CHAPTER);
    setRows(r);
    return r;
  }, [store]);

  // the first chapter to show: the one played last, if it is still open
  useEffect(() => {
    void (async () => {
      const r = await refresh();
      let saved: string | null = null;
      try {
        saved = await store.get(CHOICE_KEY);
      } catch {
        /* storage unavailable */
      }
      setChapter(CHAPTERS[JUMP_TO_CHAPTER - 1] ?? chooseChapter(r, saved));
    })();
  }, [refresh, store]);

  const authority = useMemo(() => (chapter ? localAuthority(chapter, store) : null), [chapter, store]);
  const variant = state?.variant;
  const variation = useMemo(() => (chapter && variant !== undefined ? chapter.vary(variant) : null), [chapter, variant]);
  const ct = useCallback((key: string | undefined) => chapterText(key, variation?.vars), [variation]);

  useEffect(() => {
    if (!authority) return;
    setState(null);
    setUsing(null);
    setJustCompleted(false);
    void authority.load().then(setState);
  }, [authority]);

  const choose = useCallback(
    (id: Id) => {
      const row = rows?.find((r) => r.def.content.id === id);
      if (!row || row.status === 'locked' || row.def === chapter) return;
      setChapter(row.def);
      void store.set(CHOICE_KEY, id).catch(() => {});
    },
    [rows, chapter, store],
  );

  const act = useCallback(
    (action: Action) => {
      const run = queue.current.then(async () => {
        const r = await authority!.act(action);
        setState(r.state);
        if (r.completed) {
          setJustCompleted(true);
          void refresh(); // the next chapter opens
        }
        return r;
      });
      queue.current = run.catch(() => {});
      return run;
    },
    [authority, refresh],
  );

  const hint = useCallback(
    async (level: 1 | 2 | 3) => {
      const h = await authority!.hint(level);
      if (!h) return null;
      setState(h.state);
      return { target: h.target, text: chapterText(h.text, chapter?.vary(h.state.variant).vars) };
    },
    [authority, chapter],
  );

  const reset = useCallback(async () => {
    setUsing(null);
    setJustCompleted(false);
    setState(await authority!.reset());
    void refresh();
  }, [authority, refresh]);

  const resetAll = useCallback(async () => {
    setUsing(null);
    setJustCompleted(false);
    const fresh = await resetGame(CHAPTERS, authority!, store);
    await store.remove(CHOICE_KEY).catch(() => {});
    if (chapter === CHAPTERS[0]) setState(fresh);
    else setChapter(CHAPTERS[0]);
    void refresh();
  }, [authority, chapter, refresh, store]);

  const value = useMemo<ChapterCtx | null>(
    () =>
      chapter && authority && rows
        ? { chapter, variation, chapters: rows, choose, authority, state, act, hint, reset, resetAll, using, setUsing, ct, justCompleted, dismissCompleted: () => setJustCompleted(false) }
        : null,
    [chapter, variation, rows, choose, authority, state, act, hint, reset, resetAll, using, ct, justCompleted],
  );
  // nothing to show until the chapter list is read (a few ms from local storage)
  return value ? <Ctx.Provider value={value}>{children}</Ctx.Provider> : null;
}

export function useChapter() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useChapter outside ChapterProvider');
  return c;
}
