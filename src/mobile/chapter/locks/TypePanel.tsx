import { useState } from 'react';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

/** What a reveal tells about the type case: the letter whose compartment is empty. */
type Case = { broken?: string } | null;
/** The composing stick takes this many letters; no name in the notebook is longer. */
const MAX = 9;
const SORT = 30;
const W = MAX * SORT + 26;

/**
 * A `row` lock as a composing stick: letters are taken out of the case and stand side by side. As on
 * every real sort the face is a mirror image; the paper strip above shows what the press will print.
 */
export function TypePanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.typeHelp, s.typeWrong);
  const broken = (Object.values(state?.reveals ?? {}) as Case[]).find((r) => r?.broken)?.broken;
  const letters = lock.node?.steps ?? [];
  const [line, setLine] = useState<string[]>([]);

  const set = (x: string) => {
    if (lock.busy) return;
    lock.touch();
    setLine((l) => (l.length < MAX ? [...l, x] : l));
  };
  const pull = async () => {
    if (!(await lock.submit(line.join()))) setLine([]);
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <div className="m-pair">
          <button className="m-btn" disabled={lock.busy || !line.length} onClick={() => (lock.touch(), setLine((l) => l.slice(0, -1)))}>
            {s.keypadDelete}
          </button>
          <button className="m-btn m-btn-primary" disabled={lock.busy || !line.length} onClick={() => void pull()}>
            {s.typeSubmit}
          </button>
        </div>
      }
    >
      <div className={lock.open ? 'm-headline m-headline-done' : 'm-headline'}>
        <small>{lock.name('headline', 'paper')}</small>
        <span>{lock.name('headline', 'line')}</span>
        <b aria-live="polite">{line.join('') || ' '}</b>
      </div>
      <svg className="m-type-stick" viewBox={`0 0 ${W} 66`} aria-hidden="true">
        <path d={`M2 8h9v44h${W - 13}v10H2z`} fill="#8b959b" stroke="#22282c" strokeWidth="1.5" />
        <path d={`M4 10h5v44h${W - 11}v2H4z`} fill="#c9d1d5" />
        {line.map((x, k) => (
          <g key={k} transform={`translate(${12 + k * SORT} 10)`}>
            <rect width={SORT - 1} height="42" rx="2" fill="#7d878e" stroke="#2d3438" strokeWidth="1" />
            <rect x="2" y="2" width={SORT - 5} height="32" rx="1" fill="#b4bdc2" />
            <text transform={`translate(${(SORT - 1) / 2} 28) scale(-1 1)`} textAnchor="middle" fontSize="25" fontWeight="700" fontFamily="Georgia, 'Times New Roman', serif" fill="#23282b">
              {x}
            </text>
            <path d={`M8 38h${SORT - 17}`} stroke="#4a5359" strokeWidth="2" />
          </g>
        ))}
        {/* the slide that holds the line */}
        <path d={`M${13 + line.length * SORT} 4h9v48h-9z`} fill="#d9b04f" stroke="#4a3714" strokeWidth="1.5" />
        <circle cx={17.5 + line.length * SORT} cy="13" r="3" fill="#7a5a20" />
      </svg>
      <div className="m-type-case">
        {letters.map((x) =>
          x === broken ? (
            <span key={x} className="m-type-gone" aria-label={`${x} ✕`}>
              {x}
            </span>
          ) : (
            <button key={x} className="m-btn m-type-sort" disabled={lock.busy || line.length === MAX} onClick={() => set(x)}>
              {x}
            </button>
          ),
        )}
      </div>
    </LockFrame>
  );
}
