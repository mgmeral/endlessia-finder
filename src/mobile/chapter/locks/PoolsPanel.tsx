import { useState } from 'react';
import { EDGE, LAKE, POOLS, after, flows, type Gate, type Stairs } from '../../../../shared/content/chapters/chapter-023/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

/** One pool of the drawing: its width, one mark of water, and how much higher the next pool stands. */
const W = 47;
const MARK = 8;
const STEP = 15;
const RIVER = 22;
const FLOOR = EDGE * MARK + (POOLS - 1) * STEP + 8;
const VIEW = [RIVER + POOLS * W + 24, FLOOR + 13];
const MARKS = [...Array(EDGE).keys()].map((n) => n + 1);

const left = (n: number) => RIVER + (n - 1) * W;
const foot = (n: number) => FLOOR - (n - 1) * STEP;
/** Where the water of a place stands, for the arrow of a gate. */
const spot = (place: number, levels: readonly number[]) =>
  place === 0 ? [RIVER / 2, FLOOR + 2] : place === LAKE ? [left(LAKE) + 12, foot(POOLS) - 6 * MARK] : [left(place) + W / 2, foot(place) - levels[place - 1] * MARK];

/** The gates stay as they are when the panel is closed to read a paper; `key`: the night they belong to. */
let kept: { key: string; way: string[] } | null = null;

/**
 * A `row` lock as four pools on a hill: a tap opens a gate and the water goes down, a tap on an open gate
 * takes it back with all that came after it. The panel does not know the rules of the papers, it only
 * shows the marks. The answer is the letters of the gates in the order they were opened.
 */
export function PoolsPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.poolsHelp, s.poolsWrong);
  const night = (Object.values(state?.reveals ?? {}) as (Partial<Stairs> | null)[]).find((r) => r?.gates) as Stairs | undefined;
  const key = JSON.stringify(night);
  const [way, setWay] = useState(kept?.key === key ? kept.way : []);
  // how many gates are open while the night runs once more
  const [now, setNow] = useState(-1);
  if (!night) return null;

  const gate = (id: string) => night.gates.find((g) => g.id === id)!;
  const shown = now < 0 ? way : way.slice(0, now);
  const before = shown.slice(0, -1).reduce((w, id) => after(w, gate(id)), night.levels);
  const last = shown.length ? gate(shown[shown.length - 1]) : null;
  const levels = last ? after(before, last) : night.levels;
  const place = (n: number) => (n === 0 ? s.poolsRiver : n === LAKE ? s.poolsLake : `${n}`);

  const tap = (g: Gate) => {
    lock.touch();
    const at = way.indexOf(g.id);
    const next = at < 0 ? [...way, g.id] : way.slice(0, at);
    kept = { key, way: next };
    setWay(next);
  };
  const run = async () => {
    lock.touch();
    lock.setBusy(true);
    for (let n = 0; n <= way.length; n++) {
      setNow(n);
      await wait(420);
      if (!lock.alive.current) return;
    }
    setNow(-1);
    if (await lock.submit(way.join())) kept = null;
  };

  const [x0, y0] = last ? spot(last.from, before) : [0, 0];
  const [x1, y1] = last ? spot(last.to, levels) : [0, 0];
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || way.length < night.gates.length} onClick={() => void run()}>
          {s.poolsSubmit}
        </button>
      }
    >
      <svg className="m-pools" data-open={lock.open || undefined} viewBox={`0 0 ${VIEW[0]} ${VIEW[1]}`} role="img" aria-label={levels.map((w, k) => `${k + 1}: ${w}`).join(', ')}>
        <rect y={FLOOR - 4} width={RIVER} height="17" fill="#3f93a4" />
        <rect x={left(LAKE)} y={foot(POOLS) - 6 * MARK} width="24" height={VIEW[1]} fill="#3f93a4" />
        {levels.map((w, k) => {
          const [x, y] = [left(k + 1), foot(k + 1)];
          return (
            <g key={k}>
              <rect x={x} y={y} width={W} height={VIEW[1]} fill="#77817d" />
              <rect x={x} y={y - EDGE * MARK} width={W} height={EDGE * MARK} fill="#1f2c33" />
              <rect className="m-pool-water" x={x} y={y - w * MARK} width={W} height={w * MARK} fill="#3f93a4" />
              <rect className="m-pool-water" x={x} y={y - w * MARK} width={W} height="1.6" fill="#d8f0f0" />
              <path d={MARKS.map((n) => `M${x + W - 8} ${y - n * MARK}h5`).join('')} stroke="#f6f3e6" strokeWidth="1" />
              <path d={`M${x} ${y - EDGE * MARK - 2}V${VIEW[1]}M${x + W} ${y - EDGE * MARK - 2}V${VIEW[1]}`} stroke="#aeb7b2" strokeWidth="2.4" />
              <text x={x + 5} y={y - 4}>
                {w}
              </text>
              <text className="m-pool-name" x={x + W / 2} y={y + 9} textAnchor="middle">
                {k + 1}
              </text>
            </g>
          );
        })}
        {last && (
          <>
            <path key={last.id} className="m-pool-flow" d={`M${x0} ${y0}C${x0} ${y0 - 16} ${x1} ${Math.min(y0 - 16, y1 - 24)} ${x1} ${y1 - 3}`} fill="none" stroke="#ffd873" strokeWidth="2" strokeLinecap="round" />
            <path d={`M${x1 - 3.4} ${y1 - 6.6}l3.4 4.6 3.4 -4.6`} fill="none" stroke="#ffd873" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
      <div className="m-gates">
        {night.gates.map((g) => {
          const at = way.indexOf(g.id);
          return (
            <button
              key={g.id}
              data-in={at >= 0 || undefined}
              data-now={(now > 0 && at === now - 1) || undefined}
              disabled={lock.busy || (at < 0 && !flows(after(levels, g)))}
              aria-pressed={at >= 0}
              aria-label={`${g.id.toUpperCase()}: ${place(g.from)} → ${place(g.to)}, ${g.n} ${s.poolsMarks}${at < 0 ? '' : `, ${at + 1}.`}`}
              onClick={() => tap(g)}
            >
              <b>{g.id.toUpperCase()}</b>
              <span>
                {place(g.from)} → {place(g.to)}
                <small>
                  {g.n} {s.poolsMarks}
                </small>
              </span>
              <i>{at < 0 ? '' : at + 1}</i>
            </button>
          );
        })}
      </div>
    </LockFrame>
  );
}
