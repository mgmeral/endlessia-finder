import { useState, type ReactNode } from 'react';
import { COLS, MOVES, PLACES, ROWS, SIGNS, flownOver, fly, trail, type Move, type Place, type Sky } from '../../../../shared/content/chapters/chapter-029/board';
import { fill } from '../../../i18n';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

const INK = '#2f2416';
/** One square of the map, the rim round it; the rim at the top says where north is. */
const C = 44;
const RIM = 5;
const HEAD = 13;
const [W, H] = [COLS * C, ROWS * C];

/** The middle of a cell. */
const mid = (cell: number): [number, number] => [((cell % COLS) + 0.5) * C, (Math.floor(cell / COLS) + 0.5) * C];

const ICONS: Record<Place | 'hill' | 'hangar', ReactNode> = {
  mill: (
    <>
      <path d="M-10 7V-2L-4 -8L2 -2V7Z" fill="#e8b04c" />
      <circle cx="6" cy="2" r="5.4" fill="#fff6dc" />
      <path d="M6 -3.4V7.4M0.6 2H11.4" />
    </>
  ),
  lighthouse: (
    <>
      <path d="M-4 8L-2.6 -4H2.6L4 8Z" fill="#ffffff" />
      <path d="M-3.4 3H3.4M-3 -1H3" stroke="#c8463c" strokeWidth="2.4" />
      <path d="M-3 -4V-8H3V-4Z" fill="#ffd23c" />
      <path d="M6 -7L11 -9M6 -5L11 -3M-6 -7L-11 -9M-6 -5L-11 -3" />
    </>
  ),
  tower: (
    <>
      <path d="M-5 8V-3H5V8ZM-6.4 -3L0 -10L6.4 -3Z" fill="#c88a6a" />
      <path d="M-2.6 3.4C-2.6 -1 2.6 -1 2.6 3.4Z" fill="#ffd23c" />
    </>
  ),
  maze: (
    <>
      <rect x="-9" y="-8" width="18" height="16" fill="#8ac46a" />
      <path d="M-5 8V-4H5V4H0V0M5 -8V-4M-9 2H-5" fill="none" strokeWidth="1.8" stroke="#2f5a2a" />
    </>
  ),
  greenhouse: (
    <>
      <path d="M-10 8V-1L0 -8L10 -1V8Z" fill="#d6f0f6" />
      <path d="M-10 -1H10M-4 -5V8M4 -5V8" strokeWidth="1" />
      <path d="M0 8V3M0 4C-4 4 -4 0 -4 0C0 0 0 4 0 4C0 1 3 0 3 0C3 4 0 4 0 4Z" fill="#5a9a4a" stroke="#2f5a2a" strokeWidth="1" />
    </>
  ),
  observatory: (
    <>
      <path d="M-8 1C-8 -10 8 -10 8 1Z" fill="#b8c4d4" />
      <rect x="-9" y="1" width="18" height="7" fill="#efe0bd" />
      <path d="M0 -3L7 -10" stroke={INK} strokeWidth="4" />
      <path d="M0 -3L7 -10" stroke="#ffd23c" strokeWidth="1.8" />
    </>
  ),
  station: (
    <>
      <rect x="-8" y="-8" width="16" height="13" rx="3" fill="#4a7ab8" />
      <path d="M-5 -5H-1V-1H-5ZM1 -5H5V-1H1Z" fill="#fff2b0" />
      <circle cx="-4.4" cy="6" r="2" fill="#ffffff" />
      <circle cx="4.4" cy="6" r="2" fill="#ffffff" />
    </>
  ),
  cablecar: (
    <>
      <path d="M-11 -9L11 -6M0 -7.4V-2" />
      <rect x="-7" y="-2" width="14" height="10" rx="2.4" fill="#e85a4a" />
      <path d="M-4.4 0.6H-0.8V4H-4.4ZM0.8 0.6H4.4V4H0.8Z" fill="#fff2b0" />
    </>
  ),
  hill: (
    <>
      <path d="M-12 8C-8 -4 -3 -6 0 -6S8 -4 12 8Z" fill="#6fa858" />
      <path d="M0 -5V-10M0 -10L6 -8.4L0 -6.8" fill="#c8463c" />
    </>
  ),
  hangar: (
    <>
      <path d="M-11 8V0C-11 -10 11 -10 11 0V8Z" fill="#a8b4bc" />
      <path d="M-6 8V0H6V8Z" fill="#4a5a66" />
    </>
  ),
};

/** The flight goes on where it was when the panel is closed to read a book; `key`: the land it belongs to. */
let kept: { key: string; moves: Move[] } | null = null;

/**
 * A `row` lock as a flight: nothing steers but up and down, and the wind of each storey does the rest.
 * The map says no word about the winds. The answer is what the balloon was over, in its order, and the
 * hill it came down on; whoever comes down anywhere else is lost.
 */
export function FlyPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.flyHelp, s.flyWrong);
  const sky = (Object.values(state?.reveals ?? {}) as { sky?: Sky }[]).find((r) => r?.sky)?.sky;
  const key = JSON.stringify(sky);
  const [moves, setMoves] = useState<Move[]>(kept?.key === key ? kept.moves : []);
  if (!sky) return null;

  const way = trail(sky, moves);
  const at = way[way.length - 1];
  const over = flownOver(sky, way);
  const gas = sky.gas - moves.length;
  const fly1 = (next: Move[]) => {
    lock.touch();
    kept = { key, moves: next };
    setMoves(next);
  };
  const land = async () => {
    if (await lock.submit(over.at(-1) === 'hill' ? over.join() : 'lost')) kept = null;
  };

  const [x, y] = mid(at.cell);
  const spots = [...sky.places.map((c, n) => ({ c, id: PLACES[n] as Place | 'hill' | 'hangar' })), { c: sky.hill, id: 'hill' as const }, { c: sky.hangar, id: 'hangar' as const }];
  const label = { up: s.flyUp, stay: s.flyStay, down: s.flyDown };
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || !moves.length || at.height > 0} onClick={() => void land()}>
          {s.flySubmit}
        </button>
      }
    >
      <div className="m-fly" data-open={lock.open || undefined}>
        <svg viewBox={`${-RIM} ${-HEAD} ${W + RIM * 2} ${H + HEAD + RIM}`} role="img" aria-label={spots.map(({ c, id }) => `${lock.name('place', id)}: ${(c % COLS) + 1}/${Math.floor(c / COLS) + 1}`).join(', ')}>
          <rect x={-RIM} y={-HEAD} width={W + RIM * 2} height={H + HEAD + RIM} rx="6" fill="#8a6a3a" />
          <text x={W / 2} y="-3.6" textAnchor="middle" fill="#fff2cc">
            {s.flyNorth}
          </text>
          <rect width={W} height={H} rx="3" fill="#cfe0a8" />
          {Array.from({ length: COLS * ROWS }, (_, c) => (c % COLS + Math.floor(c / COLS)) % 2 ? <rect key={c} x={(c % COLS) * C} y={Math.floor(c / COLS) * C} width={C} height={C} fill="#c2d698" /> : null)}
          {spots.map(({ c, id }) => {
            const [px, py] = mid(c);
            const seen = id === 'hangar' || over.includes(id);
            return (
              <g key={id} transform={`translate(${px} ${py})`}>
                <rect x="-20.5" y="-20.5" width="41" height="41" rx="7" fill={seen ? '#ffe9a0' : '#f4ead2'} stroke={id === 'hill' ? '#c8463c' : INK} strokeWidth={id === 'hill' ? 2.4 : 1.2} />
                <g transform="translate(0 -5.4)" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
                  {ICONS[id]}
                </g>
                <text y="15.4" textAnchor="middle" fill={INK} textLength={lock.name('place', id).length > 8 ? 37 : undefined} lengthAdjust="spacingAndGlyphs">
                  {lock.name('place', id)}
                </text>
              </g>
            );
          })}
          <polyline points={way.map((p) => mid(p.cell).join()).join(' ')} fill="none" stroke="#c8463c" strokeWidth="2.6" strokeDasharray="1 5" strokeLinecap="round" />
          {/* its shadow stays on the ground; the higher it is, the further away */}
          <ellipse className="m-fly-balloon" style={{ transform: `translate(${x}px, ${y + 8}px)` }} rx={9 - at.height} ry={3.4 - at.height * 0.3} fill="#2f241666" />
          <g className="m-fly-balloon" style={{ transform: `translate(${x}px, ${y + 4 - at.height * 4}px)` }} stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
            <path d="M-3.4 -3L-2.4 1M3.4 -3L2.4 1" />
            <rect x="-3.4" y="0.6" width="6.8" height="4.8" rx="1" fill="#a8743c" />
            <path d="M-3.4 -2.4C-13 -10 -11 -23 0 -23S13 -10 3.4 -2.4Z" fill="#e85a4a" />
            <circle cy="-13" r="6.2" fill="#fffaf0" strokeWidth="1" />
            <text y="-9.4" textAnchor="middle" fill={INK} stroke="none" className="m-fly-height">
              {at.height}
            </text>
          </g>
        </svg>
      </div>
      <div className="m-fly-moves">
        {MOVES.map((m) => (
          <button key={m} data-move={m} disabled={lock.busy || gas < 1 || !fly(sky.winds, at, m)} onClick={() => fly1([...moves, m])}>
            <b aria-hidden="true">{SIGNS[m]}</b>
            {label[m]}
          </button>
        ))}
        <button data-move="back" disabled={lock.busy || !moves.length} onClick={() => fly1(moves.slice(0, -1))}>
          <b aria-hidden="true">↺</b>
          {s.flyBack}
        </button>
      </div>
      <p className="m-fly-state" aria-live="polite">
        {fill(s.flyState, { x: String(at.height), y: String(gas) })}
        <br />
        {over.map((p) => lock.name('place', p)).join(' → ') || '—'}
      </p>
    </LockFrame>
  );
}
