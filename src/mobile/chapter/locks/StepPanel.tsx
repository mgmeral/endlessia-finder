import { useState } from 'react';
import { COLS, ROWS, SIGN, STEPS, STONES, stoneAt, walk, type Step, type Town } from '../../../../shared/content/chapters/chapter-018/board';
import { h2 } from '../../../iso/raster';
import { useChapter } from '../useChapter';
import { Picture } from './pictures';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

/** A cell of the board and the strip of the big doll's house above it, in units of the drawing. */
const CELL = 40;
const HOUSE = 24;
const ROOFS = ['#a8493d', '#4f6d86', '#7a5a86', '#5d7a4a'];
const NAME = { go: 'stepGo', left: 'stepLeft', right: 'stepRight' } as const;

/** What stands on a cell without a street, seen from above: a roof, or a garden, as on the table in the room. */
function Block({ x, y }: { x: number; y: number }) {
  const n = h2(x, y, 5);
  return (
    <g transform={`translate(${x * CELL} ${y * CELL})`}>
      <rect width={CELL} height={CELL} fill="#7fa364" />
      {n % 5 ? (
        <>
          <rect x="5" y="5" width="30" height="30" rx="2" fill={ROOFS[(n * 3 + 1) % 4]} stroke="#2a1d16" strokeWidth="1.2" />
          <path d="M20 5v30" stroke="#2a1d16" strokeWidth="1.6" />
          <path d="M5 12h30M5 20h30M5 28h30" stroke="#000000" strokeOpacity="0.16" strokeWidth="1.4" />
          <rect x="26" y="10" width="5" height="5" fill="#d9cdb4" stroke="#2a1d16" strokeWidth="1" />
        </>
      ) : (
        <g fill="#4f7d42" stroke="#2f4f28" strokeWidth="1.2">
          <circle cx="13" cy="14" r="8" />
          <circle cx="27" cy="26" r="9" />
        </g>
      )}
    </g>
  );
}

/** The duck from above; it looks up. */
const Duck = () => (
  <g stroke="#241a12" strokeWidth="1.2" strokeLinejoin="round">
    <path d="M-5.6 -3l-4 -5M5.6 -3l4 -5" stroke="#e8842f" strokeWidth="3" strokeLinecap="round" />
    <path d="M-9 1c0 -7 4 -10 9 -10s9 3 9 10c0 6 -4 9 -6 10l-3 5l-3 -5c-2 -1 -6 -4 -6 -10z" fill="#e2ad3a" />
    <path d="M-3 -14l3 -6l3 6z" fill="#e8842f" />
    <circle cy="-9" r="5.8" fill="#3f7a56" />
    <path d="M-2.6 -11v0.1M2.6 -11v0.1" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    <path d="M0 3c-2 -4 -6 -3 -6 0s4 4 6 0c2 4 6 3 6 0s-4 -4 -6 0z" fill="#f2d98c" />
  </g>
);

/**
 * A `mechanical` lock as the drum of a wind-up duck: every hole takes a peg, every peg is one move. The
 * pegs are written like a text, with a caret that can go back between them; then the duck walks what
 * they say through the toy town. The answer is the row of pegs.
 */
export function StepPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.stepHelp, s.stepWrong);
  const [pegs, setPegs] = useState<readonly Step[]>([]);
  const [caret, setCaret] = useState(0);
  // how much of the walk is done; `out`: through the small door; `end`: why the duck stopped on the way
  const [at, setAt] = useState(0);
  const [out, setOut] = useState(false);
  const [end, setEnd] = useState<'still' | 'bump' | null>(null);
  const town = (Object.values(state?.reveals ?? {}) as ((Town & { holes: number }) | null)[]).find((r) => r?.plan);
  if (!town) return null;

  const trip = walk(town, pegs);
  const { cell } = trip.poses[at];
  const deg = pegs.slice(0, at).reduce((d, p) => d + (p === 'left' ? -90 : p === 'right' ? 90 : 0), town.face * 90);
  const [x, y] = out ? [town.gate, -0.72] : [cell % COLS, Math.floor(cell / COLS)];
  const stepped = pegs.slice(0, at).flatMap((p, k) => (p === 'go' ? (stoneAt(town, trip.poses[k + 1].cell) ?? []) : []));

  const edit = (next: readonly Step[], to: number) => {
    lock.touch();
    setPegs(next);
    setCaret(to);
    setAt(0);
    setEnd(null);
  };
  const add = (step: Step) => edit([...pegs.slice(0, caret), step, ...pegs.slice(caret)], caret + 1);
  const tapPeg = (k: number) => edit(pegs, k >= pegs.length ? pegs.length : caret === k + 1 ? k : k + 1);
  const letGo = async () => {
    lock.touch();
    lock.setBusy(true);
    setEnd(null);
    setAt(0);
    await wait(at ? 600 : 300);
    for (let k = 1; k < trip.poses.length; k++) {
      if (!lock.alive.current) return;
      setAt(k);
      await wait(360);
    }
    if (!lock.alive.current) return;
    if (trip.end !== 'gate') {
      setEnd(trip.end);
      return lock.setBusy(false);
    }
    setOut(true);
    await wait(700);
    if (!lock.alive.current || (await lock.submit(pegs.join()))) return;
    setOut(false);
    setAt(0);
  };

  const now = out ? at : lock.busy ? at - 1 : end === 'bump' ? at : -1;
  const side = end === 'bump' ? `${s.stepBump} ${at + 1}` : end === 'still' ? s.stepStill : `${s.stepPegs}: ${pegs.length} / ${town.holes}`;
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || !pegs.length} onClick={() => void letGo()}>
          {s.stepSubmit}
        </button>
      }
    >
      <svg className="m-town" viewBox={`0 ${-HOUSE} ${COLS * CELL} ${ROWS * CELL + HOUSE}`} role="img" aria-label={lock.title}>
        <rect y={-HOUSE} width={COLS * CELL} height={HOUSE} fill="#d38374" />
        <path d={`M0 ${-HOUSE + 8}h${COLS * CELL}M0 ${-HOUSE + 16}h${COLS * CELL}`} stroke="#b86c5e" strokeWidth="1" />
        <path d={`M${town.gate * CELL + 6} 0v-10a14 12 0 0 1 28 0v10z`} fill={lock.open ? '#ffe9a8' : '#3f6f73'} stroke="#f7ead0" strokeWidth="2.4" />
        <rect width={COLS * CELL} height={ROWS * CELL} fill="#dccfae" />
        <path d={Array.from({ length: COLS - 1 }, (_, k) => `M${(k + 1) * CELL} 0v${ROWS * CELL}`).join('') + Array.from({ length: ROWS - 1 }, (_, k) => `M0 ${(k + 1) * CELL}h${COLS * CELL}`).join('')} stroke="#b3a183" strokeWidth="1.4" />
        <path d={`M${town.gate * CELL + 9} 3h22`} stroke="#c0463a" strokeWidth="4" strokeDasharray="4 3" />
        {town.plan.flatMap((row, j) => [...row].map((c, i) => c === '#' && <Block key={`${i},${j}`} x={i} y={j} />))}
        {Object.entries(town.stones).map(([id, c]) => (
          <g key={id} transform={`translate(${(c % COLS) * CELL} ${Math.floor(c / COLS) * CELL})`}>
            <rect x="3" y="3" width="34" height="34" rx="5" fill={STONES[id]} stroke="#2a1d16" strokeWidth="1.4" />
            <Picture id={id} at="translate(20 20) scale(1.25)" />
          </g>
        ))}
        <g className="m-town-duck" style={{ transform: `translate(${(x + 0.5) * CELL}px, ${(y + 0.5) * CELL}px) rotate(${deg}deg)` }}>
          <g key={end} className={end === 'bump' ? 'm-town-bump' : undefined}>
            <Duck />
          </g>
        </g>
        {stepped.map((id, k) => (
          <g key={k} className="m-town-num" transform={`translate(${((town.stones[id] % COLS) + 1) * CELL - 7} ${Math.floor(town.stones[id] / COLS) * CELL + 8})`}>
            <circle r="7.5" />
            <text y="4">{k + 1}</text>
          </g>
        ))}
      </svg>
      <p className="m-glass-side">{side}</p>
      <div className="m-drum" style={{ gridTemplateColumns: `repeat(${Math.ceil(town.holes / 2)}, minmax(0, 1fr))` }}>
        {Array.from({ length: town.holes }, (_, k) => (
          <button
            key={k}
            className="m-peg"
            data-step={pegs[k]}
            data-caret={(!lock.busy && caret === k) || undefined}
            data-now={now === k || undefined}
            disabled={lock.busy}
            aria-label={`${k + 1}: ${pegs[k] ? s[NAME[pegs[k]]] : s.glassEmpty}`}
            onClick={() => tapPeg(k)}
          >
            {pegs[k] && SIGN[pegs[k]]}
          </button>
        ))}
      </div>
      <div className="m-steps">
        {STEPS.map((step) => (
          <button key={step} className="m-step" data-step={step} disabled={lock.busy || pegs.length === town.holes} onClick={() => add(step)}>
            <b aria-hidden="true">{SIGN[step]}</b>
            <small>{s[NAME[step]]}</small>
          </button>
        ))}
        <button className="m-step" disabled={lock.busy || !caret} onClick={() => edit([...pegs.slice(0, caret - 1), ...pegs.slice(caret)], caret - 1)}>
          <b aria-hidden="true">⌫</b>
          <small>{s.keypadDelete}</small>
        </button>
      </div>
    </LockFrame>
  );
}
