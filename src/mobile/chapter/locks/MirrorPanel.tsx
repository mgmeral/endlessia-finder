import { useState, type ReactNode } from 'react';
import { MIRRORS, ROOMS, SIZE, arrives, met, shine, visited, type Lean, type Mine, type Room } from '../../../../shared/content/chapters/chapter-026/board';
import { fill } from '../../../i18n';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

const INK = '#2f2416';
/** One crossing; the rim of rock; the lamp above the mine and the deepest room below it. */
const C = 42;
const RIM = 5;
const HEAD = 27;
const FOOT = 31;
const [W, H] = [SIZE * C + RIM * 2, SIZE * C + HEAD + FOOT];

/** The middle of a crossing. */
const mid = (x: number, y: number): [number, number] => [(x + 0.5) * C, (y + 0.5) * C];

const ICONS: Record<Room, (lit: boolean) => ReactNode> = {
  kitchen: () => (
    <>
      <path d="M-8 -1H8L6 7H-6Z" fill="#c8563c" />
      <path d="M-10 -1H10" />
      <path d="M-3 -4q-2 -2 0 -4M3 -4q-2 -2 0 -4" fill="none" />
    </>
  ),
  stable: () => (
    <>
      <path d="M-6 8L-5 -2L-7 -8L-1 -5L8 -1L9 3L4 5L1 3L2 8Z" fill="#6a4a3a" />
      <path d="M-5 -2L-7 -8" stroke="#1f1814" strokeWidth="2.4" />
      <circle cx="1.6" cy="-1" r="1" fill="#ffffff" stroke="none" />
    </>
  ),
  lake: () => (
    <>
      <ellipse rx="11" ry="6.6" fill="#4aa8d4" />
      <path d="M-7 -1.6q2.4 -2 4.8 0t4.8 0M-3 2.6q2.4 -2 4.8 0t4.8 0" fill="none" stroke="#ffffff" />
    </>
  ),
  bats: (lit) => (
    <>
      <path d="M0 8C-3 8 -4 4 -3.6 0C-6 -3 -9 -2 -11 2C-11 -4 -8 -8 -4 -7L-3 -9.6L-1 -7H1L3 -9.6L4 -7C8 -8 11 -4 11 2C9 -2 6 -3 3.6 0C4 4 3 8 0 8Z" fill="#7a6a9a" />
      {lit ? (
        <g stroke="none">
          <circle cx="-2" cy="-3" r="2.3" fill="#ffffff" />
          <circle cx="2.4" cy="-3" r="2.3" fill="#ffffff" />
          <circle cx="-2" cy="-3" r="1" fill="#c8323c" />
          <circle cx="2.4" cy="-3" r="1" fill="#c8323c" />
        </g>
      ) : (
        <path d="M-3.4 -3q1.2 1.4 2.4 0M1 -3q1.2 1.4 2.4 0" fill="none" strokeWidth="1.2" />
      )}
    </>
  ),
};

/** The mirrors stay as they are when the panel is closed to read a book; `key`: the mine they belong to. */
let kept: { key: string; leans: Lean[] } | null = null;

/**
 * A `row` lock as the light table: a tap turns a mirror, and the light runs its new way at once. It is
 * counted how often it turns; which way it took on other days, only the two books know. The answer is
 * the mirrors the light meets, in their order.
 */
export function MirrorPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.mirrorsHelp, s.mirrorsWrong);
  const mine = (Object.values(state?.reveals ?? {}) as (Partial<Mine> | null)[]).find((r) => r?.mirrors) as Mine | undefined;
  const key = JSON.stringify(mine);
  const [leans, setLeans] = useState<Lean[]>(kept?.key === key ? kept.leans : MIRRORS.map((): Lean => 'r'));
  if (!mine) return null;

  const ray = shine(mine, leans);
  const [row, seen, there] = [met(mine, ray), visited(mine, ray), arrives(mine, ray)];
  const turn = (k: number) => {
    lock.touch();
    const next = leans.map((l, n): Lean => (n === k ? (l === 'r' ? 'l' : 'r') : l));
    kept = { key, leans: next };
    setLeans(next);
  };
  const run = async () => {
    if (await lock.submit(there ? row.join() : 'lost')) kept = null;
  };

  const [lx] = mid(mine.lamp, 0);
  const [ex] = mid(mine.end, 0);
  // to the middle of the next crossing, or into the rock at the side
  const last = ray.path[ray.path.length - 1];
  const [ox, oy] = mid(...ray.out);
  const [px, py] = mid(last % SIZE, Math.floor(last / SIZE));
  const stop: [number, number] = there ? [ex, SIZE * C + 12] : [px + (ox - px) * 0.56, py + (oy - py) * 0.56];
  const way = [[lx, -8], ...ray.path.map((c) => mid(c % SIZE, Math.floor(c / SIZE))), stop];
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy} onClick={() => void run()}>
          {s.mirrorsSubmit}
        </button>
      }
    >
      <div className="m-mirrors" data-open={lock.open || undefined}>
        <svg viewBox={`${-RIM} ${-HEAD} ${W} ${H}`} role="img" aria-label={mine.rooms.map((c, n) => `${lock.name('room', ROOMS[n])}: ${(c % SIZE) + 1}/${Math.floor(c / SIZE) + 1}`).join(', ')}>
          <rect x={-RIM} y={-6} width={W} height={SIZE * C + FOOT + 6} rx="5" fill="#8a7660" />
          <path d={`M${-RIM} -6H${W - RIM}`} stroke="#6f8a4e" strokeWidth="5" />
          {/* the galleries and the shafts */}
          <path d={Array.from({ length: SIZE }, (_, n) => `M4 ${mid(0, n)[1]}H${SIZE * C - 4}M${mid(n, 0)[0]} 6V${SIZE * C - 6}`).join('')} stroke="#2c241e" strokeWidth="13" strokeLinecap="round" />
          <path d={`M${lx} -6V${C / 2}M${ex} ${SIZE * C - 12}v14`} stroke="#2c241e" strokeWidth="13" />
          <path key={leans.join('')} className="m-mirrors-ray" pathLength="1" d={`M${way.map((p) => p.join(' ')).join('L')}`} />
          {/* the lamp above the mine */}
          <g transform={`translate(${lx} -14)`} stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
            <path d="M-13 -9C-13 5 13 5 13 -9Z" fill="#e2b13c" />
            <circle cy="-3" r="4.6" fill="#fff6c8" />
          </g>
          <text x={lx + (mine.lamp > 2 ? -17 : 17)} y={-13} textAnchor={mine.lamp > 2 ? 'end' : 'start'} className="m-mirrors-lamp">
            {lock.name('room', 'lamp')}
          </text>
          {/* the deepest room below it */}
          <rect x={ex - 21} y={SIZE * C + 1} width="42" height="26" rx="7" fill={there ? '#ffe9a0' : '#2c241e'} stroke={there ? '#ffd23c' : '#5a4a3e'} strokeWidth="2" />
          <path d={`M${ex - 12} ${SIZE * C + 15}l3 -9l3 9zM${ex + 6} ${SIZE * C + 15}l3 -7l3 7z`} fill={there ? '#b48ae8' : '#5a4a6e'} />
          <text x={ex} y={SIZE * C + 23.6} textAnchor="middle" fill={there ? INK : '#f4ead2'}>
            {lock.name('room', 'deep')}
          </text>
          {mine.rooms.map((c, n) => {
            const id = ROOMS[n];
            const [x, y] = mid(c % SIZE, Math.floor(c / SIZE));
            const lit = seen.includes(id);
            return (
              <g key={id} transform={`translate(${x} ${y})`}>
                <rect x="-20" y="-18" width="40" height="36" rx="7" fill={lit ? '#ffe9a0' : '#cdbb98'} stroke={lit ? '#ffd23c' : '#5a4a3e'} strokeWidth="2" />
                <g transform="translate(0 -5)" stroke={INK} strokeLinejoin="round" strokeLinecap="round">
                  {ICONS[id](lit)}
                </g>
                <text y="14.6" textAnchor="middle" fill={INK} textLength={lock.name('room', id).length > 8 ? 37 : undefined} lengthAdjust="spacingAndGlyphs">
                  {lock.name('room', id)}
                </text>
              </g>
            );
          })}
          {mine.mirrors.map((c, k) => {
            const [x, y] = mid(c % SIZE, Math.floor(c / SIZE));
            return (
              <g key={c} transform={`translate(${x} ${y})`}>
                <g className="m-mirrors-glass" style={{ transform: `rotate(${leans[k] === 'r' ? 45 : -45}deg)` }}>
                  <rect x="-3.4" y="-18" width="6.8" height="36" rx="2.6" fill="#dff4ff" stroke={INK} strokeWidth="1.4" />
                  <path d="M0 -14V14" stroke="#7fb8d8" strokeWidth="1.4" />
                </g>
              </g>
            );
          })}
        </svg>
        {mine.mirrors.map((c, k) => {
          const [x, y] = mid(c % SIZE, Math.floor(c / SIZE));
          return (
            <button
              key={c}
              disabled={lock.busy}
              data-lean={leans[k]}
              aria-label={`${MIRRORS[k].toUpperCase()}: ${lock.name('lean', leans[k])}`}
              style={{ left: `${((x + RIM) / W) * 100}%`, top: `${((y + HEAD) / H) * 100}%` }}
              onClick={() => turn(k)}
            >
              <span>{MIRRORS[k].toUpperCase()}</span>
            </button>
          );
        })}
      </div>
      <p className="m-mirrors-count" aria-live="polite">
        {fill(s.mirrorsTurns, { x: String(row.length) })}
      </p>
    </LockFrame>
  );
}
