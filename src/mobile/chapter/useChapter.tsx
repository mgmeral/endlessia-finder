import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CH001_TEXT } from '../../../shared/content/chapters/chapter-001/text';
import type { Action, ChapterState, Id, Result } from '../../../shared/puzzle/model';
import { lang } from '../../i18n';
import { chapterOne, type ChapterAuthority } from './authority';

/**
 * The chapter as the screens see it: the current progress, the one way to change it (`act`, via the
 * authority) and the item the player is holding in "use" mode (04 §7).
 */
interface ChapterCtx {
  authority: ChapterAuthority;
  state: ChapterState | null;
  act(action: Action): Promise<Result>;
  hint(level: 1 | 2 | 3): Promise<{ target: Id; text: string } | null>;
  reset(): Promise<void>;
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

/** Chapter texts: Turkish or English, never a raw key on screen for a known key. */
function chapterText(key: string | undefined) {
  if (!key) return '';
  const table = lang === 'tr' ? CH001_TEXT.tr : CH001_TEXT.en;
  return table[key] ?? CH001_TEXT.en[key] ?? key;
}

export function ChapterProvider({ children, authority: given }: { children: ReactNode; authority?: ChapterAuthority }) {
  const authority = useMemo(() => given ?? chapterOne(), [given]);
  const [state, setState] = useState<ChapterState | null>(null);
  const [using, setUsing] = useState<Id | null>(null);
  const [justCompleted, setJustCompleted] = useState(false);
  // actions run one after another: a double tap must not apply two actions to the same old state
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    void authority.load().then(setState);
  }, [authority]);

  const act = useCallback(
    (action: Action) => {
      const run = queue.current.then(async () => {
        const r = await authority.act(action);
        setState(r.state);
        if (r.completed) setJustCompleted(true);
        return r;
      });
      queue.current = run.catch(() => {});
      return run;
    },
    [authority],
  );

  const hint = useCallback(
    async (level: 1 | 2 | 3) => {
      const h = await authority.hint(level);
      if (!h) return null;
      setState(h.state);
      return { target: h.target, text: chapterText(h.text) };
    },
    [authority],
  );

  const reset = useCallback(async () => {
    setUsing(null);
    setJustCompleted(false);
    setState(await authority.reset());
  }, [authority]);

  const value = useMemo<ChapterCtx>(
    () => ({ authority, state, act, hint, reset, using, setUsing, ct: chapterText, justCompleted, dismissCompleted: () => setJustCompleted(false) }),
    [authority, state, act, hint, reset, using, justCompleted],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useChapter() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useChapter outside ChapterProvider');
  return c;
}
