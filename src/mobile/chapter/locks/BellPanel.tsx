import { useState } from 'react';
import { BellIcon } from './pieces';
import { LockFrame, useLock, type LockProps } from './useLock';

/** The longest peal the panel takes down; no peal in the game comes near it. */
const MAX = 24;
const W = 300;

/** A `row` lock as a set of bells: a tap on a rope rings its bell once, and the strokes are written down as they come. */
export function BellPanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.bellsHelp, s.bellsWrong);
  const bells = lock.node?.steps ?? [];
  const [peal, setPeal] = useState<string[]>([]);
  // the last bell that was rung; counted, so that the same bell swings again
  const [rung, setRung] = useState({ id: '', n: 0 });
  const w = W / bells.length;

  const ring = (id: string) => {
    if (lock.busy) return;
    lock.touch();
    setPeal((p) => (p.length < MAX ? [...p, id] : p));
    setRung((r) => ({ id, n: r.n + 1 }));
  };
  const end = async () => {
    if (!(await lock.submit(peal.join()))) setPeal([]);
  };
  const runs = peal.reduce<{ id: string; n: number }[]>((all, id) => (all.at(-1)?.id === id ? [...all.slice(0, -1), { id, n: all.at(-1)!.n + 1 }] : [...all, { id, n: 1 }]), []);

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <div className="m-pair">
          <button className="m-btn" disabled={lock.busy || !peal.length} onClick={() => (lock.touch(), setPeal((p) => p.slice(0, -1)))}>
            {s.keypadDelete}
          </button>
          <button className="m-btn m-btn-primary" disabled={lock.busy || !peal.length} onClick={() => void end()}>
            {s.bellsSubmit}
          </button>
        </div>
      }
    >
      <svg className="m-bells" viewBox={`0 0 ${W} 212`}>
        <rect width={W} height="212" rx="6" fill="#2b2f3a" />
        <rect width={W} height="16" rx="3" fill="#7d5636" />
        <rect y="13" width={W} height="3" fill="#4a2c18" />
        {bells.map((id, k) => (
          <g
            key={id}
            className="m-bell"
            role="button"
            tabIndex={0}
            aria-label={lock.name('bell', id)}
            transform={`translate(${w * (k + 0.5)} 0)`}
            onClick={() => ring(id)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              ring(id);
            }}
          >
            <rect x={-w / 2 + 2} y="18" width={w - 4} height="190" rx="6" fill="#343a47" />
            <g key={rung.id === id ? rung.n : 0} className={rung.id === id || lock.open ? 'm-bell-rung' : undefined}>
              <g className="m-bell-rope">
                <path d="M0 86v104" stroke="#cdb98c" strokeWidth="4" />
                <rect x="-7" y="126" width="14" height="44" rx="6" fill="#efe6cc" />
                {[131, 143, 155].map((y) => (
                  <rect key={y} x="-7" y={y} width="14" height="6" fill="#a83232" />
                ))}
                <circle cy="197" r="7" fill="none" stroke="#cdb98c" strokeWidth="4" />
              </g>
              <g className="m-bell-body">
                <circle cy="89" r="6" fill="#59636c" stroke="#14171c" strokeWidth="1.5" />
                <path d="M-6 14h12v10H-6z" fill="#4a535a" />
                <path d="M-9 22h18c5 0 8 4 9 12 1 16 2 30 13 43 3 4 1 9-3 9h-56c-4 0-6-5-3-9 11-13 12-27 13-43 1-8 4-12 9-12z" fill={lock.open ? '#f0cf6e' : '#c1903f'} stroke="#14171c" strokeWidth="1.5" />
                <path d="M-26 76h52" stroke="#8a6226" strokeWidth="3" />
                <svg x="-15" y="35" width="30" height="30" viewBox="0 0 64 64">
                  <BellIcon id={id} />
                </svg>
              </g>
            </g>
            <text y="117" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff3dc" stroke="#22262f" strokeWidth="3" paintOrder="stroke">
              {lock.name('bell', id)}
            </text>
          </g>
        ))}
      </svg>
      <ol className="m-peal" aria-live="polite">
        {runs.map((r, k) => (
          <li key={k} aria-label={`${lock.name('bell', r.id)} ${r.n}`}>
            <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
              <BellIcon id={r.id} />
            </svg>
            {r.n}
          </li>
        ))}
      </ol>
    </LockFrame>
  );
}
