import { useState } from 'react';
import { useChapter } from '../useChapter';
import { LandmarkIcon } from './pieces';
import { LockFrame, useLock, type LockProps } from './useLock';

/** How far the compass rose is turned, by the direction that is printed at the top of the sheet. */
const ROSE: Record<string, number> = { north: 0, east: 270, south: 180, west: 90 };
/** What a reveal may add to the sheet: where the landmarks stand, and which way is up. */
type Sheet = { marks?: Record<string, string>; top?: string } | null;
const C = 38;

/**
 * A `mechanical` lock as a map (controls `col` and `row`): one square is pinned. The landmarks and the
 * compass rose come from the reveals, so the rose shows only once it was found.
 */
export function MapPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.mapHelp, s.mapWrong);
  const [cols = [], rows = []] = (lock.node?.controls ?? []).map((c) => c.options);
  const [pin, setPin] = useState<[number, number] | null>(null);
  const sheets = Object.values(state?.reveals ?? {}) as Sheet[];
  const marks = sheets.find((r) => r?.marks)?.marks ?? {};
  const top = sheets.find((r) => r?.top)?.top;
  const W = cols.length * C;
  const H = rows.length * C;
  const put = (x: number, y: number) => {
    if (lock.busy) return;
    lock.touch();
    setPin([x, y]);
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || !pin} onClick={() => pin && void lock.submit(`${cols[pin[0]]},${rows[pin[1]]}`)}>
          {pin ? `${s.mapSubmit}: ${cols[pin[0]]}${rows[pin[1]]}` : s.mapSubmit}
        </button>
      }
    >
      <svg className="m-map" viewBox={`-20 -20 ${W + 24} ${H + (top ? 62 : 24)}`}>
        <rect x="-20" y="-20" width={W + 24} height={H + (top ? 62 : 24)} rx="4" fill="#d9c69a" />
        <rect width={W} height={H} fill="#efe3c2" />
        <path d={`M0 ${H * 0.66}C${W * 0.2} ${H * 0.58} ${W * 0.3} ${H * 0.86} ${W * 0.52} ${H * 0.74}S${W * 0.8} ${H * 0.52} ${W} ${H * 0.62}`} fill="none" stroke="#b5d0d2" strokeWidth="9" />
        {cols.map((c, k) => (
          <text key={c} x={k * C + C / 2} y="-6" textAnchor="middle" fontSize="13" fontWeight="600" fill="#5b4526">
            {c}
          </text>
        ))}
        {rows.map((r, k) => (
          <text key={r} x="-10" y={k * C + C / 2 + 4} textAnchor="middle" fontSize="13" fontWeight="600" fill="#5b4526">
            {r}
          </text>
        ))}
        {Object.entries(marks).map(([id, at]) => (
          <g key={id} transform={`translate(${cols.indexOf(at[0]) * C} ${rows.indexOf(at[1]) * C})`}>
            <LandmarkIcon id={id} />
            <text x={C / 2} y={C - 2.5} textAnchor="middle" fontSize="8" fontWeight="600" fill="#3b2a18">
              {lock.name('mark', id)}
            </text>
          </g>
        ))}
        {rows.map((r, y) =>
          cols.map((c, x) => (
            <rect
              key={c + r}
              className="m-map-cell"
              role="button"
              tabIndex={0}
              aria-label={`${c}${r}`}
              x={x * C}
              y={y * C}
              width={C}
              height={C}
              onClick={() => put(x, y)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                put(x, y);
              }}
            />
          )),
        )}
        {top && (
          <g transform={`translate(${W / 2 - 60} ${H + 20})`}>
            <g transform={`rotate(${ROSE[top] ?? 0})`}>
              <circle r="15" fill="#efe3c2" stroke="#a83232" strokeWidth="1.5" />
              <path d="M0-17l5 17h-10z" fill="#a83232" />
              <path d="M0 15l5-15h-10z" fill="#8a7a5a" />
            </g>
            <text x="26" y="4.5" fontSize="13" fontWeight="600" fill="#3b2a18">
              {`↑ ${lock.name('dir', top)}`}
            </text>
          </g>
        )}
        {pin && (
          <g transform={`translate(${pin[0] * C + C / 2} ${pin[1] * C + C / 2})`} pointerEvents="none">
            <circle r="14" fill="none" stroke={lock.open ? '#2f9a55' : '#a83232'} strokeWidth="3" />
            <circle r="4" fill={lock.open ? '#2f9a55' : '#a83232'} />
          </g>
        )}
      </svg>
    </LockFrame>
  );
}
