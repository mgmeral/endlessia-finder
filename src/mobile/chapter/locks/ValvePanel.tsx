import { useState } from 'react';
import { PAINTS } from '../../../assets/procedural/paints';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

/**
 * A `sequence` lock as a row of valves: a tap opens the next one, the last one gives the answer. The
 * water falls with every turn, right or wrong, so the panel never says how far the order was right.
 */
export function ValvePanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.valvesHelp, s.valvesWrong);
  const steps = lock.node?.steps ?? [];
  const [turned, setTurned] = useState<string[]>([]);

  const turn = async (id: string) => {
    lock.touch();
    const next = [...turned, id];
    setTurned(next);
    if (next.length < steps.length) return;
    lock.setBusy(true);
    await wait(450); // the last wheel is seen turning before the pumps answer
    if (lock.alive.current && !(await lock.submit(next.join(',')))) setTurned([]);
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn" disabled={lock.busy || !turned.length} onClick={() => (lock.touch(), setTurned([]))}>
          {s.valvesReset}
        </button>
      }
    >
      <div className="m-tank" aria-hidden="true">
        <div className="m-tank-water" style={{ height: lock.open ? 0 : `${88 - turned.length * (68 / steps.length)}%` }} />
      </div>
      <div className="m-wheels">
        {steps.map((id) => {
          const n = turned.indexOf(id) + 1;
          return (
            <button key={id} className="m-wheel" aria-pressed={n > 0} disabled={lock.busy || n > 0} onClick={() => void turn(id)}>
              <Wheel paint={PAINTS[id]} />
              <span className="m-wheel-n">{n || ''}</span>
              <small>{lock.name('colour', id)}</small>
            </button>
          );
        })}
      </div>
    </LockFrame>
  );
}

/** A hand wheel seen from the front: rim, five spokes, hub. */
function Wheel({ paint }: { paint: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="25" fill="none" stroke="#05060c" strokeWidth="11" />
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x="29" y="8" width="6" height="22" fill={paint} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="25" fill="none" stroke={paint} strokeWidth="7" />
      <circle cx="32" cy="32" r="22.5" fill="none" stroke="#000" strokeOpacity="0.3" strokeWidth="2" />
      <circle cx="32" cy="32" r="12" fill="#1a1d30" stroke={paint} strokeWidth="2" />
    </svg>
  );
}
