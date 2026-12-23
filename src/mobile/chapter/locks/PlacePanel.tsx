import { useState } from 'react';
import { PieceIcon } from './pieces';
import { LockFrame, useLock, type LockProps } from './useLock';

/**
 * A `mechanical` lock as things set out on places: pick a place, then the thing that goes there. A
 * thing stands in one place only; put somewhere else, it leaves the first. The places are drawn in
 * the order they stand in the scene.
 */
export function PlacePanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.placesHelp, s.placesWrong);
  const places = lock.node?.controls ?? [];
  const pieces = places[0]?.options ?? [];
  const [put, setPut] = useState<Record<string, string>>({});
  const [at, setAt] = useState<string | undefined>(places[0]?.id);

  const drop = (piece: string) => {
    if (!at) return;
    lock.touch();
    const next = Object.fromEntries(Object.entries(put).filter(([p, x]) => x !== piece && p !== at));
    // a tap on the thing that already stands there takes it away
    if (put[at] !== piece) next[at] = piece;
    setPut(next);
    // on to the next empty place, so five taps fill five places
    const k = places.findIndex((p) => p.id === at);
    const free = [...places.slice(k + 1), ...places.slice(0, k)].find((p) => !next[p.id]);
    if (next[at] && free) setAt(free.id);
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || places.some((p) => !put[p.id])} onClick={() => void lock.submit(places.map((p) => put[p.id]).join(','))}>
          {s.placesSubmit}
        </button>
      }
    >
      <div className={lock.open ? 'm-places m-places-open' : 'm-places'}>
        {places.map((p) => (
          <button
            key={p.id}
            className="m-place"
            aria-pressed={at === p.id}
            aria-label={`${lock.name('place', p.id)}: ${put[p.id] ? lock.name('piece', put[p.id]) : '—'}`}
            disabled={lock.busy}
            onClick={() => (lock.touch(), setAt(p.id))}
          >
            <span className="m-place-box">{put[p.id] && <PieceIcon id={put[p.id]} />}</span>
            <small>{lock.name('place', p.id)}</small>
          </button>
        ))}
      </div>
      <div className="m-pieces">
        {pieces.map((id) => (
          <button key={id} className="m-piece" aria-pressed={Object.values(put).includes(id)} disabled={lock.busy} onClick={() => drop(id)}>
            <PieceIcon id={id} />
            <small>{lock.name('piece', id)}</small>
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
