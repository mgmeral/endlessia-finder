import { useState } from 'react';
import { COLS, ROOMS, ROWS, arrows, has, lit, turned, type Model } from '../../../../shared/content/chapters/chapter-020/board';
import { useChapter } from '../useChapter';
import { Picture } from './pictures';
import { LockFrame, useLock, type LockProps } from './useLock';

/** Half the way from a room to the next one, half a room to the outside of its walls, half a door. */
const CELL = 30;
const HALF = 26;
const GAP = 8;

/** The turns stay as they are when the panel is closed to read a paper; `key`: the model they belong to. */
let kept: { key: string; turns: readonly number[] } | null = null;

/** The four walls of a room, open where a door is. */
const walls = (doors: number) =>
  [0, 1, 2, 3]
    .map((side) => {
      const at = (along: number) => [`${along} ${-HALF + 2}`, `${HALF - 2} ${along}`, `${-along} ${HALF - 2}`, `${-HALF + 2} ${-along}`][side];
      return has(doors, side) ? `M${at(-HALF)}L${at(-GAP)}M${at(GAP)}L${at(HALF)}` : `M${at(-HALF)}L${at(HALF)}`;
    })
    .join('');
/** The ground behind the doors, up to the next room. */
const steps = (doors: number) => [0, 1, 2, 3].filter((side) => has(doors, side)).map((side) => [`M${-GAP} 0V${-CELL}H${GAP}V0z`, `M0 ${-GAP}H${CELL}V${GAP}H0z`, `M${-GAP} 0V${CELL}H${GAP}V0z`, `M0 ${-GAP}H${-CELL}V${GAP}H0z`][side]).join('');

/**
 * A `row` lock as the model of the house, seen from above: twenty rooms on turning plates. A tap turns a
 * room by a quarter; light comes in at the front door and goes on wherever a door looks at a door. The
 * answer is the doors of the rooms, row by row.
 */
export function RoomPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.roomsHelp, s.roomsWrong);
  const model = (Object.values(state?.reveals ?? {}) as (Model | null)[]).find((r) => r?.front);
  const key = model ? `${model.rooms} ${model.doors}` : '';
  // quarter turns since the start: they only grow, so that a room never spins back
  const [turns, setTurns] = useState<readonly number[]>(kept?.key === key ? kept.turns : Array(COLS * ROWS).fill(0));
  const [last, setLast] = useState<number | null>(null);
  if (!model) return null;

  const doors = model.doors.map((d, at) => turned(d, turns[at]));
  const bright = lit(doors, model.front);
  const say = (at: number) => `${lock.name('room', model.rooms[at])} ${arrows(doors[at])} · ${bright.has(at) ? s.roomLit : s.roomDark}`;
  const middle = (at: number) => [CELL * (2 * (at % COLS) + 1), CELL * (2 * Math.floor(at / COLS) + 1)];

  const turn = (at: number) => {
    if (lock.busy) return;
    lock.touch();
    const next = turns.map((n, k) => (k === at ? n + 1 : n));
    kept = { key, turns: next };
    setTurns(next);
    setLast(at);
  };
  const submit = async () => {
    if (await lock.submit(doors.join())) kept = null;
  };

  const [W, H] = [2 * CELL * COLS, 2 * CELL * ROWS];
  const [fx, fy] = middle(model.front.at);
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || bright.size < doors.length} onClick={() => void submit()}>
          {s.roomsSubmit}
        </button>
      }
    >
      <svg className="m-model" data-open={lock.open || undefined} viewBox={`-20 -26 ${W + 40} ${H + 46}`}>
        <rect x="-7" y="-7" width={W + 14} height={H + 14} rx="3" className="m-model-board" />
        {/* the other thirty rooms, under their cloth */}
        <path d={`M-10 -2V-14q12 -14 30 -8t34 -1t38 2t36 -4t40 4t38 -3t36 3t36 -2q24 -4 32 9V-2q-10 7 -20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0t-20 0z`} className="m-model-cloth" />
        {/* the front door stands open and the light of the street comes in */}
        <g transform={`translate(${fx} ${fy}) rotate(${(model.front.side - 2) * 90})`} role="img" aria-label={s.roomsFront}>
          <path d={`M${-GAP} ${CELL - 1}h${2 * GAP}v8l4 12h${-2 * GAP - 8}l4 -12z`} className="m-model-light" />
          <path d={`M${GAP} ${CELL + 7}l7 11v-7l-7 -11z`} className="m-model-leaf" />
          <path d={`M${GAP} ${CELL + 1}l8 11`} className="m-model-leaf" />
        </g>
        {model.rooms.map((id, at) => {
          const [x, y] = middle(at);
          return (
            <g
              key={at}
              className="m-room"
              data-lit={bright.has(at) || undefined}
              data-last={last === at || undefined}
              transform={`translate(${x} ${y})`}
              role="button"
              tabIndex={0}
              aria-label={say(at)}
              onClick={() => turn(at)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                turn(at);
              }}
            >
              <rect x={-CELL} y={-CELL} width={2 * CELL} height={2 * CELL} fill="transparent" />
              <g className="m-room-plate" style={{ transform: `rotate(${turns[at] * 90}deg)` }}>
                <path d={steps(model.doors[at])} className="m-room-floor" />
                <rect x={-HALF} y={-HALF} width={2 * HALF} height={2 * HALF} rx="2" className="m-room-floor" />
                <path d={walls(model.doors[at])} className="m-room-wall" />
              </g>
              <Picture id={id} at="scale(1.15)" />
            </g>
          );
        })}
      </svg>
      <p className="m-model-side">
        <span aria-live="polite">{last === null ? '' : say(last)}</span>
        <b>
          {bright.size}/{ROOMS.length} {s.roomsLit}
        </b>
      </p>
    </LockFrame>
  );
}
