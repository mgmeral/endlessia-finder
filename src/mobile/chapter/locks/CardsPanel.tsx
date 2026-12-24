import { useState } from 'react';
import { HALF, WIDE, hole, through, type Card } from '../../../../shared/content/chapters/chapter-022/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

/** One knot of the carpet, in units of the drawing. */
const W = 12;
const H = 9;
const KNOTS = [...Array(WIDE).keys()];

/** The cards stay on the loom when the panel is closed to read a paper; `key`: the box they belong to. */
let kept: { key: string; places: readonly (string | null)[] } | null = null;
const EMPTY: readonly (string | null)[] = Array(2 * HALF).fill(null);

const dark = (row: number) => KNOTS.filter((k) => hole(row, k)).map((k) => k + 1).join(' ');

/** A row of the carpet; `faint`: only one card is in, the needle may still stop at the other one. */
const Row = ({ row, y, faint }: { row: number; y: number; faint?: boolean }) => (
  <g transform={`translate(0 ${y})`}>
    {KNOTS.map((k) => (
      <g key={k} transform={`translate(${k * W} 0)`}>
        <rect width={W} height={H} fill={hole(row, k) && !faint ? '#7a2036' : '#efe0bd'} stroke="#b9a67c" strokeWidth="0.6" />
        {hole(row, k) && (faint ? <circle cx={W / 2} cy={H / 2} r="1.7" fill="#7a2036" opacity="0.55" /> : <path d={`M3.4 2.6l5.2 3.8M8.6 2.6l-5.2 3.8`} stroke="#c8788a" strokeWidth="0.9" />)}
      </g>
    ))}
  </g>
);

/**
 * A `row` lock as a carpet loom: a tap puts a card at the first free place, two cards make a row, one
 * more tap takes a card out. A knot is dark where both cards have a hole. The answer is the letters of
 * the pairs, the row above the band first, a and b of a pair in the order of the alphabet.
 */
export function CardsPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.cardsHelp, s.cardsWrong);
  const box = (Object.values(state?.reveals ?? {}) as ({ rows?: number[]; cards?: Card[] } | null)[]).find((r) => r?.cards) as { rows: number[]; cards: Card[] } | undefined;
  const key = JSON.stringify(box);
  const [places, setPlaces] = useState(kept?.key === key ? kept.places : EMPTY);
  // the row under the needle while the loom runs
  const [now, setNow] = useState(-1);
  if (!box) return null;
  const { rows, cards } = box;

  const card = (id: string | null) => cards.find((c) => c.id === id);
  const pairs = [...Array(HALF).keys()].map((n) => places.slice(2 * n, 2 * n + 2).filter((id): id is string => !!id).sort());
  const free = places.indexOf(null);

  const tap = (id: string) => {
    const at = places.indexOf(id);
    if (at < 0 && free < 0) return;
    lock.touch();
    const next = places.map((old, k) => (k === (at < 0 ? free : at) ? (at < 0 ? id : null) : old));
    kept = { key, places: next };
    setPlaces(next);
  };
  const weave = async () => {
    lock.touch();
    lock.setBusy(true);
    for (let n = 0; n < HALF; n++) {
      setNow(n);
      await wait(380);
      if (!lock.alive.current) return;
    }
    setNow(-1);
    if (await lock.submit(pairs.flat().join())) kept = null;
  };

  const y = (n: number) => (HALF - 1 - n) * (H + 1);
  const band = HALF * (H + 1);
  const next = now >= 0 ? now : free < 0 || lock.open ? -1 : free >> 1;
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || free >= 0} onClick={() => void weave()}>
          {s.cardsSubmit}
        </button>
      }
    >
      <svg className="m-carpet" data-open={lock.open || undefined} viewBox={`-16 -2 ${WIDE * W + 46} ${2 * band + 11}`} role="img" aria-label={rows.map((row, n) => `-${n + 1}: ${dark(row)}`).join(', ')}>
        <path d={KNOTS.map((k) => `M${k * W + 3} 0V${band}M${k * W + 9} 0V${band}`).join('')} stroke="#efe6cc" strokeWidth="1.2" />
        {pairs.map((pair, n) => {
          const [a, b] = pair.map((id) => card(id)!.holes);
          return (
            <g key={n}>
              {pair.length > 0 && <Row row={pair.length > 1 ? through(a, b) : a} y={y(n)} faint={pair.length < 2} />}
              {next === n && <rect x="-1" y={y(n) - 0.5} width={WIDE * W + 2} height={H + 1} fill="none" stroke="#ffd873" strokeWidth="1.6" />}
              <text x="-5" y={y(n) + 7.6} textAnchor="end">
                {n + 1}
              </text>
              <text x={WIDE * W + 4} y={y(n) + 7.6}>
                {pair.join('+').toUpperCase()}
              </text>
            </g>
          );
        })}
        <rect y={band} width={WIDE * W} height="6" fill="#e2a92f" />
        <path d={`M0 ${band + 3}h${WIDE * W}`} stroke="#8a5f12" strokeWidth="1.4" strokeDasharray="3 3" />
        {rows.map((row, n) => (
          <Row key={n} row={row} y={band + 7 + (HALF - 1 - n) * (H + 1)} />
        ))}
      </svg>
      <p className="m-glass-side" aria-live="polite">
        {s.cardsLaid}: {places.filter(Boolean).length} / {2 * HALF}
      </p>
      <div className="m-film m-cards">
        {cards.map((c) => {
          const at = places.indexOf(c.id);
          return (
            <button
              key={c.id}
              data-in={at >= 0 || undefined}
              data-now={(now >= 0 && at >> 1 === now) || undefined}
              disabled={lock.busy}
              aria-pressed={at >= 0}
              aria-label={`${c.id.toUpperCase()}, ${s.cardsHoles} ${dark(c.holes)}: ${at < 0 ? s.glassEmpty : (at >> 1) + 1}`}
              onClick={() => tap(c.id)}
            >
              <svg viewBox="0 0 100 24" aria-hidden="true">
                <path d="M2 1h92l4 4v18H2z" fill="#eadfba" stroke="#a8946a" strokeWidth="1.4" />
                {KNOTS.map((k) => (hole(c.holes, k) ? <circle key={k} cx={8 + k * 12} cy="12.5" r="4.8" fill="#2c211a" /> : <circle key={k} cx={8 + k * 12} cy="12.5" r="1" fill="#b7a67e" />))}
              </svg>
              <span>
                <b>{c.id.toUpperCase()}</b>
                <i>{at < 0 ? '' : (at >> 1) + 1}</i>
              </span>
            </button>
          );
        })}
      </div>
    </LockFrame>
  );
}
