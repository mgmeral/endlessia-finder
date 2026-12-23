import { useState } from 'react';
import { useChapter } from '../useChapter';
import { PlateLines } from './pieces';
import { LockFrame, useLock, type LockProps } from './useLock';

/** What a reveal tells about the plates: which part of the picture is on each, and the corner (0 upper left, then clockwise) at which it stands upright. */
type Rack = { plates?: { part: string; turn: number }[] } | null;
/** How many plates the slot of the lantern takes. */
const SLOT = 3;
/** A glass with its corner cut off at the upper left; the plate turns with the corner. */
const GLASS = 'M20 2H98V98H2V20z';
/** Where the number of a plate stands: beside its cut corner, one place further for each plate in the slot. */
const spot = (corner: number, k: number): [number, number] => [corner === 0 || corner === 3 ? 26 + k * 11 : 74 - k * 11, corner < 2 ? 9 : 92];

/** One plate as it lies: the glass turned to its corner, the lines turned with it. */
function Plate({ part, turn, corner, lit }: { part: string; turn: number; corner: number; lit?: boolean }) {
  return (
    <>
      <path d={GLASS} transform={`rotate(${corner * 90} 50 50)`} fill={lit ? 'rgba(255,236,190,0.1)' : 'rgba(150,190,196,0.13)'} stroke="rgba(207,230,226,0.75)" strokeWidth="1.4" />
      <g className="m-plate-lines" transform={`rotate(${(corner - turn) * 90} 50 50)`} stroke={lit ? '#ffe08a' : '#fff6da'}>
        <PlateLines id={part} />
      </g>
    </>
  );
}

/**
 * A `mechanical` lock as the slot of a magic lantern: every control is a glass plate, its options are
 * `off` and the four corners. Three plates are laid on top of each other and turned until the picture is whole.
 */
export function PlatePanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.platesHelp, s.platesWrong);
  const plates = (Object.values(state?.reveals ?? {}) as Rack[]).find((r) => r?.plates)?.plates ?? [];
  const controls = lock.node?.controls ?? [];
  const corners = controls[0]?.options.filter((o) => o !== 'off') ?? [];
  // the plates in the slot, in the order they were laid: [plate, corner]
  const [laid, setLaid] = useState<[number, number][]>([]);
  const at = (p: number) => laid.find(([x]) => x === p)?.[1];

  const lay = (p: number) => {
    if (lock.busy) return;
    lock.touch();
    setLaid((l) => (l.some(([x]) => x === p) ? l.filter(([x]) => x !== p) : l.length < SLOT ? [...l, [p, 0]] : l));
  };
  const turn = (p: number) => {
    if (lock.busy) return;
    lock.touch();
    setLaid((l) => l.map(([x, c]) => [x, x === p ? (c + 1) % corners.length : c]));
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || laid.length < SLOT} onClick={() => void lock.submit(controls.map((_, p) => corners[at(p) ?? -1] ?? 'off').join())}>
          {s.platesSubmit}
        </button>
      }
    >
      <svg className="m-plates" viewBox="-8 -8 116 116" aria-hidden="true">
        <rect x="-8" y="-8" width="116" height="116" rx="4" fill="#120c0d" />
        <circle cx="50" cy="50" r="57" fill={lock.open ? '#8f8259' : '#3b3431'} />
        <rect width="100" height="100" fill={lock.open ? '#6b6146' : '#2a2627'} />
        {laid.map(([p, c]) => (
          <Plate key={p} {...plates[p]} corner={c} lit={lock.open} />
        ))}
        {!lock.open &&
          laid.map(([p, c], k) => {
            const [x, y] = spot(c, k);
            return (
              <g key={p}>
                <circle cx={x} cy={y - 2.4} r="5" fill="#cfe6e2" />
                <text x={x} y={y} textAnchor="middle" fontSize="7" fontWeight="700" fill="#14181c">
                  {controls[p].id}
                </text>
              </g>
            );
          })}
      </svg>
      <div className="m-plate-turns">
        {Array.from({ length: SLOT }, (_, k) =>
          laid[k] ? (
            <button key={k} className="m-btn m-plate-turn" disabled={lock.busy} onClick={() => turn(laid[k][0])}>
              <b>{controls[laid[k][0]].id} ↻</b>
              <span>{lock.name('corner', corners[laid[k][1]])}</span>
            </button>
          ) : (
            <span key={k} className="m-plate-empty" />
          ),
        )}
      </div>
      <div className="m-plate-rack">
        {controls.map((c, p) => (
          <button key={c.id} className="m-btn m-plate" aria-label={c.id} aria-pressed={at(p) !== undefined} disabled={lock.busy || (laid.length === SLOT && at(p) === undefined)} onClick={() => lay(p)}>
            <svg viewBox="0 0 100 100" aria-hidden="true">
              {plates[p] && <Plate {...plates[p]} corner={0} />}
            </svg>
            {c.id}
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
