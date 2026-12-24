import { useState, type ReactNode } from 'react';
import { SYRUPS, VESSELS, full, pour, type Spoons, type Syrup, type Vessel } from '../../../../shared/content/chapters/chapter-028/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

const INK = '#2f2416';
const EMPTY: Spoons = [0, 0, 0];

const eyes = (x: number, y: number, r = 1.9) => (
  <g fill={INK} stroke="none">
    <circle cx={-x} cy={y} r={r} />
    <circle cx={x} cy={y} r={r} />
  </g>
);

/** The animals on the bottles, for everybody who cannot read yet; round the middle of a square of 40. */
const FACES: Record<Syrup, ReactNode> = {
  bear: (
    <>
      <circle cx="-10" cy="-10" r="5" fill="#8a5a34" />
      <circle cx="10" cy="-10" r="5" fill="#8a5a34" />
      <circle r="14" fill="#8a5a34" />
      <ellipse cy="5.6" rx="6.6" ry="5.2" fill="#e0b88a" />
      <ellipse cy="3" rx="2.6" ry="1.8" fill={INK} />
      {eyes(5.6, -2.6)}
    </>
  ),
  fox: (
    <>
      <path d="M-14 -15L-4 -9H4L14 -15L13 1L0 15L-13 1Z" fill="#e07a30" />
      <path d="M-13 1L-3 2L0 15ZM13 1L3 2L0 15Z" fill="#fbf0dc" strokeWidth="1.2" />
      <circle cy="13" r="2.2" fill={INK} />
      {eyes(5.6, -2.4)}
    </>
  ),
  owl: (
    <>
      <path d="M-13 -15L-6 -11H6L13 -15C15 -3 14 14 0 14S-15 -3 -13 -15Z" fill="#9a7a54" />
      <circle cx="-5.6" cy="-2.6" r="5.8" fill="#f8ecc4" />
      <circle cx="5.6" cy="-2.6" r="5.8" fill="#f8ecc4" />
      <path d="M-2 2H2L0 7Z" fill="#f0a020" strokeWidth="1.2" />
      {eyes(5, -2.6, 2.5)}
    </>
  ),
  frog: (
    <>
      <ellipse cy="3" rx="15" ry="10.6" fill="#5fae4c" />
      <circle cx="-7.6" cy="-8" r="5.4" fill="#5fae4c" />
      <circle cx="7.6" cy="-8" r="5.4" fill="#5fae4c" />
      <circle cx="-7.6" cy="-8.4" r="3.3" fill="#fffdf0" strokeWidth="1" />
      <circle cx="7.6" cy="-8.4" r="3.3" fill="#fffdf0" strokeWidth="1" />
      <path d="M-9.4 4.6Q0 11.4 9.4 4.6" fill="none" />
      {eyes(7.6, -8.4, 1.6)}
    </>
  ),
  hedgehog: (
    <>
      <path d="M-15 8L-17 2L-13.6 0L-16 -6L-11 -6.4L-11.4 -12.4L-6 -10.6L-4 -16L0 -12.4L4 -16L6 -10.6L11.4 -12.4L11 -6.4L16 -6L13.6 0L17 2L15 8Z" fill="#6f5a48" />
      <path d="M-10.6 4C-10.6 -5 10.6 -5 10.6 4S4 14 0 14S-10.6 13 -10.6 4Z" fill="#ecd2a8" />
      <circle cy="7.6" r="2.5" fill={INK} />
      {eyes(4.8, 2.6)}
    </>
  ),
};

/** The glasses, 80 wide and 124 high, standing on 120: outline, and where the syrup stands when it is empty and full. */
const GLASS: Record<Vessel, { d: string; top: number }> = {
  a: { d: 'M28 24V38C12 46 5 62 5 80C5 104 18 120 40 120S75 104 75 80C75 62 68 46 52 38V24Z', top: 42 },
  b: { d: 'M25 4V114C25 118 28 120 31 120H49C52 120 55 118 55 114V4Z', top: 14 },
  c: { d: 'M28 78V112C28 117 31 120 35 120H45C49 120 52 117 52 112V78Z', top: 84 },
};

/** What is in the glasses stays there when the panel is closed to read a book; `key`: the glasses it belongs to. */
let kept: { key: string; syrup: Syrup; now: Spoons } | null = null;

/**
 * A `mechanical` lock as the pharmacist's counter: a bottle fills the big glass, a tap on one glass and
 * then on another pours. No glass has a line on it; how much goes into it only the book knows. The
 * answer is the syrup and the spoons in the chosen glass.
 */
export function PourPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.pourHelp, s.pourWrong);
  const caps = (Object.values(state?.reveals ?? {}) as ({ caps?: Spoons } | null)[]).find((r) => r?.caps)?.caps;
  const key = `${caps}`;
  const [syrup, setSyrup] = useState<Syrup | null>(kept?.key === key ? kept.syrup : null);
  const [now, setNow] = useState<Spoons>(kept?.key === key ? kept.now : EMPTY);
  const [held, setHeld] = useState<number | null>(null);
  if (!caps) return null;

  const put = (from: Syrup, next: Spoons) => {
    kept = { key, syrup: from, now: next };
    setSyrup(from);
    setNow(next);
    setHeld(null);
  };
  const take = (from: Syrup) => {
    lock.touch();
    put(from, full(caps));
  };
  const tap = (k: number) => {
    lock.touch();
    if (held === k) setHeld(null);
    else if (syrup && held !== null && now[k] < caps[k]) put(syrup, pour(caps, now, [held, k]));
    else setHeld(now[k] ? k : null);
  };
  const run = async () => {
    if (syrup && held !== null && (await lock.submit(`${syrup},${now[held]}`))) kept = null;
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || held === null} onClick={() => void run()}>
          {s.pourSubmit}
        </button>
      }
    >
      <div className="m-pour-syrups">
        {SYRUPS.map((x) => (
          <button key={x} aria-pressed={syrup === x} disabled={lock.busy} onClick={() => take(x)}>
            <svg viewBox="-20 -20 40 38" aria-hidden="true" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
              {FACES[x]}
            </svg>
            <span>{lock.name('syrup', x)}</span>
          </button>
        ))}
      </div>
      <div className="m-pour" data-open={lock.open || undefined}>
        {VESSELS.map((v, k) => {
          const { d, top } = GLASS[v];
          const part = now[k] / caps[k];
          return (
            <button key={v} aria-pressed={held === k} disabled={lock.busy} aria-label={`${v.toUpperCase()}, ${lock.name('vessel', v)}: ${Math.round(part * 100)}%`} onClick={() => tap(k)}>
              <svg viewBox="0 0 80 124" aria-hidden="true">
                <clipPath id={`m-pour-${v}`}>
                  <path d={d} />
                </clipPath>
                <path d={d} fill="#e8f5f7" />
                <g clipPath={`url(#m-pour-${v})`}>
                  <g className="m-pour-syrup" style={{ transform: `translateY(${120 - (120 - top) * part}px)` }}>
                    <rect y="0" width="80" height="124" fill="#a8602c" />
                    <rect y="0" width="80" height="3.4" fill="#d89048" />
                  </g>
                </g>
                <path d={d} fill="none" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
                <circle cx="40" cy="102" r="10.4" fill="#fffaf0" stroke={INK} strokeWidth="1.4" />
                <text x="40" y="107" textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>
                  {v.toUpperCase()}
                </text>
              </svg>
              <span>{lock.name('vessel', v)}</span>
            </button>
          );
        })}
      </div>
    </LockFrame>
  );
}
