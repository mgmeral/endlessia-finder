import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Result } from '../../../../shared/puzzle/model';
import { outcomeHaptic, tapHaptic } from '../../settings';
import type { MobileStrings } from '../../strings';
import { Overlay } from '../panels';
import { useChapter } from '../useChapter';

export interface LockProps {
  s: MobileStrings;
  /** The puzzle this lock answers. */
  puzzle: string;
  onClose: () => void;
  onOpened: (r: Result) => void;
}

export const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** What every lock panel shares: the object it belongs to, its message line, and the answer it sends. */
export function useLock({ puzzle, onOpened }: LockProps, help: string, wrong: string) {
  const { act, authority, chapter, ct } = useChapter();
  const [msg, setMsg] = useState(help);
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);

  return {
    node: authority.content.puzzles.find((p) => p.id === puzzle),
    title: ct(authority.content.interactions.find((i) => i.puzzle === puzzle)?.title),
    /** The chapter's own name for a part of the lock, e.g. `place`, `left`. */
    name: (kind: string, id: string) => ct(`${chapter.key}.${kind}.${id}`),
    msg,
    /** Counts the wrong answers; as a React key it plays the shake again. */
    shake,
    busy,
    open,
    setBusy,
    alive,
    /** A control was touched: the message goes back to what to do. */
    touch: () => {
      tapHaptic();
      setMsg(help);
    },
    /** Sends the answer. The opened lock is seen for a moment before the panel closes. */
    submit: async (answer: string) => {
      setBusy(true);
      const r = await act({ type: 'submit', puzzle, answer });
      if (r.outcome === 'solved' || r.outcome === 'already_solved') {
        outcomeHaptic('medium');
        setOpen(true);
        await wait(800);
        onOpened(r);
        return true;
      }
      outcomeHaptic('light');
      setBusy(false);
      setShake((n) => n + 1);
      setMsg(wrong);
      return false;
    },
  };
}

/** The panel round a lock: its name, the lock itself (shaken by a wrong answer), the message, the buttons. */
export function LockFrame({ s, lock, onClose, children, actions }: { s: MobileStrings; lock: ReturnType<typeof useLock>; onClose: () => void; children: ReactNode; actions: ReactNode }) {
  return (
    <Overlay label={lock.title} onClose={onClose} className="m-keypad-layer">
      <div className="m-keypad">
        <h2>{lock.title}</h2>
        <div key={lock.shake} className={lock.shake ? 'm-lock m-shake' : 'm-lock'}>
          {children}
        </div>
        <p className="m-keypad-msg" role="status">
          {lock.msg}
        </p>
        {actions}
        <button className="m-btn" onClick={onClose}>
          {s.close}
        </button>
      </div>
    </Overlay>
  );
}
