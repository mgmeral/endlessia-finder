import { useState } from 'react';
import { STRETCHES, SWITCHES, TRACKS, run } from '../../../../shared/content/chapters/chapter-015/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, type LockProps } from './useLock';

const W = 320;
const H = 232;
const X = (col: number) => 66 + (col - 1) * 47;
const Y = (track: number) => 46 + (track - 1) * 52;
/** Half as wide as a switch: here its two tracks may change places. */
const HALF = 15;
const ENDS = [32, W - 32];
const LIT = '#e6eedd';
const DIM = '#50665e';

/**
 * A `mechanical` lock as a switch board: four tracks from the sidings to the platforms, a knob for
 * every switch between two of them. The lines show how each stands; the answer is all switches in order.
 */
export function PointsPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.pointsHelp, s.pointsWrong);
  const [crossed, setCrossed] = useState<string[]>([]);
  const siding = (Object.values(state?.reveals ?? {}) as ({ siding?: number } | null)[]).find((r) => r?.siding)?.siding;

  const turn = (id: string) => {
    if (lock.busy) return;
    lock.touch();
    setCrossed((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  };
  // the way of the train, drawn once it comes
  const way = () => {
    const { tracks } = run(siding!, crossed);
    const bends = tracks.slice(1).map((t, k) => (t === tracks[k] ? '' : `L${X(k + 1) - HALF} ${Y(tracks[k])}L${X(k + 1) + HALF} ${Y(t)}`));
    return `M${ENDS[0]} ${Y(tracks[0])}${bends.join('')}L${ENDS[1]} ${Y(tracks[tracks.length - 1])}`;
  };
  const path = lock.open && siding ? way() : null;

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy} onClick={() => void lock.submit(SWITCHES.map(({ id }) => (crossed.includes(id) ? 'crossed' : 'straight')).join())}>
          {s.pointsSubmit}
        </button>
      }
    >
      <svg className="m-points" viewBox={`0 0 ${W} ${H}`}>
        <rect width={W} height={H} rx="6" fill="#c9a14a" />
        <rect x="3" y="3" width={W - 6} height={H - 6} rx="4" fill="#1b2825" />
        <text x="10" y="19" fontSize="11" fontWeight="700" letterSpacing="0.6" fill="#e6d9ae">
          {lock.name('board', 'siding')}
        </text>
        <text x={W - 10} y="19" textAnchor="end" fontSize="11" fontWeight="700" letterSpacing="0.6" fill="#e6d9ae">
          {lock.name('board', 'platform')}
        </text>
        {TRACKS.map((t) => (
          <g key={t}>
            <path d={`M${ENDS[0]} ${Y(t)}H${ENDS[1]}`} stroke={LIT} strokeWidth="4" />
            {ENDS.map((x, k) => (
              <g key={x}>
                <rect x={k ? x : x - 24} y={Y(t) - 12} width="24" height="24" rx={k ? 4 : 12} fill="#e6d9ae" />
                <text x={k ? x + 12 : x - 12} y={Y(t) + 5.5} textAnchor="middle" fontSize="16" fontWeight="700" fill="#1b2825">
                  {t}
                </text>
              </g>
            ))}
          </g>
        ))}
        {SWITCHES.map(({ id, col, top }) => {
          const on = crossed.includes(id);
          const [l, r, a, b] = [X(col) - HALF, X(col) + HALF, Y(top), Y(top + 1)];
          const level = `M${l} ${a}H${r}M${l} ${b}H${r}`;
          const slant = `M${l} ${a}L${r} ${b}M${l} ${b}L${r} ${a}`;
          return (
            <g key={id}>
              <path d={level} stroke="#1b2825" strokeWidth="6" />
              <path d={on ? level : slant} stroke={DIM} strokeWidth="2.5" strokeDasharray="3 3" />
              <path d={on ? slant : level} stroke={LIT} strokeWidth="4" strokeLinecap="round" />
            </g>
          );
        })}
        {STRETCHES.map(({ no, track, from, to }) => (
          <text key={no} x={(X(from) + X(to)) / 2} y={Y(track) + (track < 3 ? -7 : 16)} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#f3c98a">
            {no}
          </text>
        ))}
        {path && <path d={path} className="m-points-way" pathLength="1" />}
        {SWITCHES.map(({ id, col, top }) => {
          const on = crossed.includes(id);
          const y = (Y(top) + Y(top + 1)) / 2;
          return (
            <g
              key={id}
              className="m-points-knob"
              role="button"
              tabIndex={0}
              aria-label={`${id} ${on ? s.pointsCrossed : s.pointsStraight}`}
              aria-pressed={on}
              onClick={() => turn(id)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                turn(id);
              }}
            >
              <rect x={X(col) - 22} y={y - 26} width="44" height="52" fill="transparent" />
              <circle cx={X(col)} cy={y} r="13" fill={on ? '#f3c04c' : '#8d7a4e'} stroke="#120f0a" strokeWidth="1.5" />
              <text x={X(col)} y={y + 5.5} textAnchor="middle" fontSize="16" fontWeight="700" fill="#1a150c">
                {id}
              </text>
            </g>
          );
        })}
        {path && (
          <g className="m-points-train" style={{ offsetPath: `path("${path}")` }}>
            <rect x="-15" y="-9" width="30" height="18" rx="5" fill="#2f5d4f" stroke="#fff6dc" strokeWidth="2" />
            <path d="M-10 -4h5v6h-5zM-2.5 -4h5v6h-5zM5 -4h5v6H5z" fill="#ffd98a" />
          </g>
        )}
      </svg>
    </LockFrame>
  );
}
