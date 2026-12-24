import { useState, type ReactNode } from 'react';
import { COLS, LAMPS, TOUCHES, answerOf, burning, type Lamp, type Moods } from '../../../../shared/content/chapters/chapter-030/board';
import { fill } from '../../../i18n';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

const INK = '#1a1512';
const BRASS = '#d9b04c';

/** Each lamp has the shape of what was found in its room. `g`: its glass, which glows or does not. */
const SHAPES: Record<Lamp, (g: string) => ReactNode> = {
  reel: (g) => (
    <>
      <circle r="13" fill={g} />
      <circle r="2.4" fill={INK} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 7.4} cy={Math.sin((a * Math.PI) / 180) * 7.4} r="2.8" fill={INK} stroke="none" />
      ))}
    </>
  ),
  carpet: (g) => (
    <>
      <path d="M-14 -9V-12M-9.4 -9V-12M-4.7 -9V-12M0 -9V-12M4.7 -9V-12M9.4 -9V-12M14 -9V-12M-14 9V12M-9.4 9V12M-4.7 9V12M0 9V12M4.7 9V12M9.4 9V12M14 9V12" stroke={BRASS} />
      <rect x="-15" y="-9" width="30" height="18" rx="1.6" fill={g} />
      <path d="M-11 0L0 -6L11 0L0 6ZM-4 0L0 -2.4L4 0L0 2.4Z" fill="none" />
    </>
  ),
  boat: (g) => (
    <>
      <path d="M0 -14V5" />
      <path d="M1.6 -13L12 2H1.6ZM-1.6 -9L-10 2H-1.6Z" fill={g} />
      <path d="M-15 5H15L9 13H-9Z" fill={g} />
    </>
  ),
  bee: (g) => (
    <>
      <ellipse cx="-5" cy="-7" rx="4.4" ry="6.6" transform="rotate(-24 -5 -7)" fill={g} opacity="0.75" />
      <ellipse cx="5" cy="-7" rx="4.4" ry="6.6" transform="rotate(24 5 -7)" fill={g} opacity="0.75" />
      <ellipse cy="4" rx="14" ry="8.4" fill={g} />
      <path d="M-6 -3.2V11.2M0 -4.2V12.2M6 -3.2V11.2" strokeWidth="3" />
      <path d="M-11 -1.6L-15 -6M11 -1.6L15 -6" fill="none" />
    </>
  ),
  snail: (g) => (
    <>
      <path d="M-14 12C-10 6 6 12 9 4L10 -5M10 -5L7.4 -11M10 -5L14 -10M-14 12H11C15 10 15 0 12 -4L10 -5" fill={g} />
      <circle cx="-3" cy="-1" r="9.6" fill={g} />
      <path d="M-3 -1C-3 -4 1.6 -3.4 1.6 0C1.6 4.6 -7.4 4.6 -7.4 -1C-7.4 -7.6 3 -8 4.6 -2.6" fill="none" />
    </>
  ),
  mirror: (g) => (
    <>
      <ellipse cy="-3" rx="11" ry="12" fill={BRASS} />
      <ellipse cy="-3" rx="7.8" ry="8.8" fill={g} />
      <path d="M-3.6 -3L2 -8.4M-1 0L4 -5" strokeWidth="1.4" />
      <path d="M0 9V13M-6 13.4H6" />
    </>
  ),
  duck: (g) => (
    <>
      <path d="M-15 -5L-10 -7C-9 -14 1 -14 1 -6C1 -3 -1 -1 -1 0C4 2 9 0 14 -5C16 5 10 12 0 12C-9 12 -13 7 -11 1C-10 -1 -9.4 -2 -9.6 -4Z" fill={g} />
      <circle cx="-5" cy="-8" r="1.3" fill={INK} stroke="none" />
      <path d="M-4 5C-1 9 6 8 8 3" fill="none" />
    </>
  ),
  bottle: (g) => (
    <>
      <path d="M-3 -13H3V-8C3 -5 9 -4 9 1V12H-9V1C-9 -4 -3 -5 -3 -8Z" fill={g} />
      <rect x="-4" y="-15" width="8" height="4" fill="#a8743c" />
      <path d="M0 0V8M-4 4H4" strokeWidth="2.6" />
    </>
  ),
  balloon: (g) => (
    <>
      <path d="M-4 6C-16 -2 -12 -15 0 -15S16 -2 4 6Z" fill={g} />
      <path d="M-1.6 6C-6 -2 -5 -13 0 -15C5 -13 6 -2 1.6 6M-3.4 6L-2.6 9.4M3.4 6L2.6 9.4" fill="none" />
      <rect x="-3.6" y="9.4" width="7.2" height="4.6" rx="1" fill="#a8743c" />
    </>
  ),
};

/** The lamps stay as they are when the panel is closed to read a notebook; `key`: the moods they belong to. */
let kept: { key: string; touched: number[] } | null = null;

/**
 * A `row` lock as nine lamps that meddle with each other: a touch switches the lamp and those it cannot
 * leave alone. Which ones these are, only the two notebooks and patience say. Five touches count; the
 * order does not, and a second touch takes the first one back. When all nine burn, the lock is open.
 */
export function MoodPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.moodHelp, s.moodWrong);
  const moods = (Object.values(state?.reveals ?? {}) as { moods?: Moods }[]).find((r) => r?.moods)?.moods;
  const key = JSON.stringify(moods);
  const [touched, setTouched] = useState<number[]>(kept?.key === key ? kept.touched : []);
  if (!moods) return null;

  const lit = burning(moods, touched);
  const spent = touched.length === TOUCHES;
  const put = async (next: number[]) => {
    lock.touch();
    kept = { key, touched: next };
    setTouched(next);
    if (burning(moods, next).length === LAMPS.length && (await lock.submit(answerOf(next)))) kept = null;
  };
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn" disabled={lock.busy || !touched.length} onClick={() => void put([])}>
          {s.moodReset}
        </button>
      }
    >
      <div className="m-moods" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }} data-open={lock.open || undefined}>
        {LAMPS.map((lamp, n) => {
          const [on, mine] = [lit.includes(n), touched.includes(n)];
          const name = lock.name('lamp', lamp);
          return (
            <button
              key={lamp}
              data-lamp={lamp}
              data-lit={on || undefined}
              aria-pressed={mine}
              aria-label={`${name}: ${on ? s.moodLit : s.moodOut}`}
              disabled={lock.busy || (spent && !mine)}
              onClick={() => void put(mine ? touched.filter((t) => t !== n) : [...touched, n])}
            >
              <svg viewBox="-24 -23 48 44" aria-hidden="true" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
                {on ? <path d="M-22 0H-18.6M18.6 0H22M-17 -16L-14.6 -13.8M17 -16L14.6 -13.8M-17 16L-14.6 13.8M17 16L14.6 13.8" stroke="#ffd873" strokeWidth="2.4" /> : null}
                {SHAPES[lamp](on ? '#ffdc7a' : '#6b7080')}
              </svg>
              <span>{name}</span>
              {mine ? <i aria-hidden="true">☝</i> : null}
            </button>
          );
        })}
      </div>
      <p className="m-moods-state" aria-live="polite">
        {fill(s.moodState, { x: `${lit.length}/${LAMPS.length}`, y: `${touched.length}/${TOUCHES}` })}
        {spent && lit.length < LAMPS.length ? <b>{s.moodSpent}</b> : null}
      </p>
    </LockFrame>
  );
}
