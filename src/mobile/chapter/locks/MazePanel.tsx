import { useState, type ReactNode } from 'react';
import { GATES, MIDDLE, SIZE, posts, reach, walk, type Mark, type Maze, type Way } from '../../../../shared/content/chapters/chapter-025/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

const INK = '#2f2416';
const HEDGE = '#3f7a3e';
/** One court; the hedge round the maze; the room for the way in below it. */
const C = 42;
const RIM = 7;
const FOOT = 17;
const [W, H] = [SIZE * C + RIM * 2, SIZE * C + RIM * 2 + FOOT];

/** The middle of a court. */
const mid = (court: number): [number, number] => [((court % SIZE) + 0.5) * C, (Math.floor(court / SIZE) + 0.5) * C];

const ICONS: Record<Mark | 'house', ReactNode> = {
  pond: (
    <>
      <ellipse rx="11" ry="6.4" fill="#b8b2a0" />
      <ellipse rx="8.6" ry="4.4" fill="#5fb0d8" />
      <path d="M-5 0q2.5 -2 5 0t5 0" fill="none" stroke="#ffffff" />
    </>
  ),
  bench: <path d="M-11 -5.6h22v3.4h-22zM-11 -.6h22v3h-22zM-8.6 2.4v5.4M8.6 2.4v5.4M-8.6 -8v6M8.6 -8v6" fill="#c98a4a" />,
  swing: (
    <>
      <path d="M-10 8L-6 -8H6L10 8M-3 -8V3M3 -8V3" fill="none" stroke="#c8463c" strokeWidth="1.8" />
      <path d="M-5 2h10v2.6h-10z" fill="#e2a92f" />
    </>
  ),
  well: (
    <>
      <path d="M-6 1V-5M6 1V-5M0 -5V-1" fill="none" />
      <path d="M-10 -4L0 -10L10 -4Z" fill="#b8543c" />
      <path d="M-8 0H8V8H-8Z" fill="#a8a294" />
      <path d="M-8 4H8M-3 0V4M4 4V8" fill="none" strokeWidth=".8" />
    </>
  ),
  statue: (
    <>
      <path d="M-7 4H7V8H-7Z" fill="#8f8a80" />
      <path d="M-4 4C-5 -3 -3 -4 0 -4S5 -3 4 4Z" fill="#f4f0e6" />
      <path d="M3 -2L8 -8" fill="none" stroke="#f4f0e6" strokeWidth="2.6" />
      <circle cy="-6.4" r="3" fill="#f4f0e6" />
    </>
  ),
  bell: (
    <>
      <path d="M-8 4C-4 1 -6 -8 0 -8S4 1 8 4Z" fill="#f0c85a" />
      <circle cy="6.2" r="2" fill="#8f7434" />
    </>
  ),
  tree: (
    <>
      <path d="M-1.6 8V0H1.6V8Z" fill="#8a5a30" />
      <circle cy="-3" r="7.2" fill="#e8a0b8" />
      <path d="M-3 -5v.1M2 -6v.1M3 -1v.1M-2 0v.1" stroke="#c8463c" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  house: (
    <>
      <path d="M-8 -1H8V9H-8Z" fill="#f6ead0" />
      <path d="M4 -9H7V-3H4Z" fill="#8a5a4a" />
      <path d="M-11 0L0 -10L11 0Z" fill="#c8463c" />
      <path d="M-2.4 9V3H2.4V9Z" fill="#ffd873" />
    </>
  ),
};

/** The gates stay where they are when the panel is closed to read a paper; `key`: the maze they belong to. */
let kept: { key: string; ways: Way[] } | null = null;

/**
 * A `mechanical` lock as a plan of the hedge maze: a tap turns a gate, and courts that nobody can walk
 * to from the entrance are hatched. The way to the house is drawn only when the maze is solved: which
 * way it was, only the book and the snail know. The answer is how every gate stands, A first.
 */
export function MazePanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.mazeHelp, s.mazeWrong);
  const maze = (Object.values(state?.reveals ?? {}) as (Partial<Maze> | null)[]).find((r) => r?.marks) as Maze | undefined;
  const key = JSON.stringify(maze);
  const [ways, setWays] = useState<Way[]>(kept?.key === key ? kept.ways : GATES.map((): Way => 'v'));
  if (!maze) return null;

  const open = reach(maze, ways);
  const way = lock.open && walk(maze, ways);
  const [gx] = mid(maze.gate);
  const turn = (k: number) => {
    lock.touch();
    const next = ways.map((w, n): Way => (n === k ? (w === 'h' ? 'v' : 'h') : w));
    kept = { key, ways: next };
    setWays(next);
  };
  const run = async () => {
    if (await lock.submit(ways.join())) kept = null;
  };

  const things = [...maze.marks, { id: 'house' as const, court: MIDDLE }];
  const at = posts(maze.odd);
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy} onClick={() => void run()}>
          {s.mazeSubmit}
        </button>
      }
    >
      <div className="m-maze" data-open={lock.open || undefined}>
        <svg viewBox={`${-RIM} ${-RIM} ${W} ${H}`} role="img" aria-label={things.map((t) => `${lock.name('mark', t.id)}: ${(t.court % SIZE) + 1}/${Math.floor(t.court / SIZE) + 1}`).join(', ')}>
          <defs>
            <pattern id="m-maze-shut" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V6" stroke="#6a4424" strokeWidth="3.4" />
            </pattern>
          </defs>
          <rect x={-RIM} y={-RIM} width={W} height={W} rx="5" fill={HEDGE} />
          <rect width={SIZE * C} height={SIZE * C} fill="#ecdcb0" />
          <path d={[1, 2, 3, 4].map((n) => `M${n * C} 0V${SIZE * C}M0 ${n * C}H${SIZE * C}`).join('')} stroke="#cdb888" strokeDasharray="2 4" />
          {/* the way in */}
          <path d={`M${gx - C / 2 + 5} ${SIZE * C}h${C - 10}v${RIM + FOOT}h${10 - C}z`} fill="#ecdcb0" />
          <path d={`M${gx} ${H - RIM - 2}V${SIZE * C + 5}m-5 6l5 -6l5 6`} fill="none" stroke="#a8322e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <text x={gx + (maze.gate > 2 ? -C / 2 : C / 2)} y={H - RIM - 4} textAnchor={maze.gate > 2 ? 'end' : 'start'} className="m-maze-in">
            {lock.name('mark', 'gate')}
          </text>
          {things.map(({ id, court }) => {
            const [x, y] = mid(court);
            return (
              <g key={id} transform={`translate(${x} ${y})`}>
                <g transform="translate(0 -4)" stroke={INK} strokeLinejoin="round">
                  {ICONS[id]}
                </g>
                <text y="14.5" textAnchor="middle">
                  {lock.name('mark', id)}
                </text>
              </g>
            );
          })}
          {Array.from({ length: SIZE * SIZE }, (_, c) => c)
            .filter((c) => !open.has(c))
            .map((c) => (
              <rect key={c} x={mid(c)[0] - C / 2} y={mid(c)[1] - C / 2} width={C} height={C} fill="url(#m-maze-shut)" opacity="0.62" />
            ))}
          {way && <path className="m-maze-way" pathLength="1" d={`M${gx} ${H - RIM}L${way.map((c) => mid(c).join(' ')).join('L')}`} />}
          {at.map(([x, y], k) => (
            <g key={k} transform={`translate(${x * C} ${y * C})`}>
              <g className="m-maze-gate" style={{ transform: `rotate(${ways[k] === 'h' ? 90 : 0}deg)` }}>
                <rect x="-4" y={2 - C} width="8" height={C * 2 - 4} rx="4" fill={HEDGE} stroke="#1f4424" strokeWidth="1.2" />
                <path d={`M0 ${7 - C}V-13M0 13V${C - 7}`} stroke="#86c062" strokeWidth="2" strokeDasharray="1 4" strokeLinecap="round" />
              </g>
            </g>
          ))}
          {posts(1 - maze.odd).map(([x, y]) => (
            <circle key={`${x}.${y}`} cx={x * C} cy={y * C} r="3.4" fill="#1f4424" />
          ))}
        </svg>
        {at.map(([x, y], k) => (
          <button key={k} disabled={lock.busy} aria-label={`${GATES[k].toUpperCase()}: ${lock.name('way', ways[k])}`} style={{ left: `${((x * C + RIM) / W) * 100}%`, top: `${((y * C + RIM) / H) * 100}%` }} onClick={() => turn(k)}>
            <span>{GATES[k].toUpperCase()}</span>
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
