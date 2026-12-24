import { useState, type ReactNode } from 'react';
import { PARTS, SHADES, type Part } from '../../../../shared/content/chapters/chapter-027/board';
import { BODY, CAST, type Shape } from '../../../../shared/content/chapters/chapter-027/shapes';
import { LockFrame, useLock, type LockProps } from './useLock';

const INK = '#2f2416';
const SHADOW = '#2a2436';
const LIGHT = '#f6dfa2';

/** The things on the table, each on its turntable; a square of 40 round the middle of the plate. */
const THINGS: Record<Part, ReactNode> = {
  head: (
    <>
      <path d="M-5 -6V12M5 -6V12" fill="none" strokeWidth="5" />
      <path d="M-5 -6V12M5 -6V12" fill="none" stroke="#cfd6dc" strokeWidth="2.2" />
      <ellipse cx="-5" cy="-11" rx="3.8" ry="6" fill="#e6ecf0" />
      <ellipse cx="5" cy="-11" rx="3.8" ry="6" fill="#e6ecf0" />
    </>
  ),
  face: (
    <path d="M-5 12V3L-10 -2C-12 -5 -9 -7 -7 -5L-5 -3L-6 -13C-6 -16 -3 -16 -2.6 -13L-2 -6L-1 -15C-.6 -17.6 2.4 -17.4 2.4 -14.6L2 -6L4 -13.6C5 -16 7.6 -15 7.2 -12.6L6 -4L8.4 -8C10 -10 12 -8.6 11 -6.4L6 5V12Z" fill="#d8604a" />
  ),
  back: (
    <>
      <path d="M0 -14V9C0 13 5 13 5 9" fill="none" strokeWidth="2.4" />
      <path d="M-14 0C-13 -12 -5 -15 0 -15S13 -12 14 0C11 -3 7 -3 5 0C3 -3 -3 -3 -5 0C-7 -3 -11 -3 -14 0Z" fill="#4f86b4" />
      <path d="M-5 0C-5 -8 -2 -13 0 -15C2 -13 5 -8 5 0C3 -3 -3 -3 -5 0Z" fill="#f0e6c8" />
    </>
  ),
  legs: <path d="M-14 -8C-14 -11 14 -11 14 -8V8H11.6V-2H9V8H6.6V-2H4V8H1.4V-2H-1V8H-3.6V-2H-6V8H-8.6V-2H-11V10H-14Z" fill="#e6b04c" strokeWidth="1.2" />,
  tail: (
    <>
      <path d="M-3 13V-7C-3 -17 9 -17 9 -8" fill="none" strokeWidth="6" />
      <path d="M-3 13V-7C-3 -17 9 -17 9 -8" fill="none" stroke="#9a6238" strokeWidth="3.2" />
      <circle cx="9" cy="-7" r="2.4" fill="#f0c85a" />
    </>
  ),
};

/** A quarter turn is seen as a thing that gets narrow, then shows its back. */
const TURNS = [1, 0.5, -1, -0.5];

const draw = (x: Shape, k: number) => {
  const c = x.cut ? LIGHT : SHADOW;
  if (x.p) return <polygon key={k} points={x.p.join(' ')} fill={c} stroke={c} strokeWidth="1" strokeLinejoin="round" />;
  if (x.c) return <ellipse key={k} cx={x.c[0]} cy={x.c[1]} rx={x.c[2]} ry={x.c[3]} fill={c} />;
  return <polyline key={k} points={x.l!.join(' ')} fill="none" stroke={c} strokeWidth={x.w} strokeLinecap="round" strokeLinejoin="round" />;
};

/** The things stay as they are turned when the panel is closed to read a paper. */
let kept: { puzzle: string; turned: number[] } | null = null;

/**
 * A `mechanical` lock as the table of the shadows: a tap turns a thing by a quarter and its shadow on
 * the wall becomes another one. All parts together are one animal; its parts are also written below
 * the wall, in the words the witnesses use.
 */
export function ShadowPanel(props: LockProps) {
  const { s, onClose, puzzle } = props;
  const lock = useLock(props, s.shadowHelp, s.shadowWrong);
  const [turned, setTurned] = useState<number[]>(kept?.puzzle === puzzle ? kept.turned : PARTS.map(() => 0));

  const shade = PARTS.map((p, k) => SHADES[p][turned[k]] as string);
  const words = PARTS.map((p, k) => lock.name(p, shade[k]));
  const turn = (k: number) => {
    lock.touch();
    const next = turned.map((t, n) => (n === k ? (t + 1) % SHADES[PARTS[k]].length : t));
    kept = { puzzle, turned: next };
    setTurned(next);
  };
  const run = async () => {
    if (await lock.submit(shade.join())) kept = null;
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy} onClick={() => void run()}>
          {s.shadowSubmit}
        </button>
      }
    >
      <div className="m-shadow" data-open={lock.open || undefined}>
        <svg viewBox="-4 -5 108 80" role="img" aria-label={words.join(', ')}>
          <rect x="-4" y="-5" width="108" height="80" rx="5" fill="#8f7a58" />
          <ellipse cx="50" cy="35" rx="56" ry="42" fill="#d8bc7c" />
          <ellipse cx="50" cy="35" rx="53" ry="39" fill={LIGHT} />
          {BODY.map(draw)}
          {PARTS.map((p, k) => (
            <g key={p + shade[k]} className="m-shadow-part">
              {CAST[p][shade[k]].map(draw)}
            </g>
          ))}
          {lock.open && <circle className="m-shadow-eye" cx="79" cy="23.4" r="2" fill={LIGHT} />}
        </svg>
      </div>
      <p className="m-shadow-words" aria-live="polite">
        {words.join(' · ')}
      </p>
      <div className="m-shadow-things">
        {PARTS.map((p, k) => (
          <button key={p} disabled={lock.busy} aria-label={`${lock.name('thing', p)}: ${words[k]}`} onClick={() => turn(k)}>
            <svg viewBox="-20 -20 40 44" aria-hidden="true">
              <ellipse cy="15" rx="17" ry="6.4" fill="#c9a14a" stroke={INK} strokeWidth="1.6" />
              <ellipse cy="13.4" rx="15" ry="5" fill="#f4e6c0" stroke={INK} strokeWidth="1" />
              <circle cx={[0, 11.6, 0, -11.6][turned[k]]} cy={[17, 13.4, 10, 13.4][turned[k]]} r="1.8" fill="#c8463c" />
              <g className="m-shadow-thing" style={{ transform: `scaleX(${TURNS[turned[k]]})` }} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
                {THINGS[p]}
              </g>
            </svg>
            <span>{lock.name('thing', p)}</span>
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
