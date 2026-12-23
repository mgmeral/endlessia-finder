import { useState } from 'react';
import { LineIcon } from './pieces';
import { LockFrame, useLock, type LockProps } from './useLock';

const W = 300;
/** Where the lines stand at the foot of the board. */
const FOOT = 196;
/** One colour per cord; the pictures and the names tell them apart as well. */
const CORDS = ['#c8463c', '#d9a23a', '#4f9a6a', '#4a86b8', '#a05aa8'];

/**
 * A `mechanical` lock as a switchboard: each control is a line with its cord, each option a numbered
 * jack. Tap a line, then a jack; a jack that is taken gives its cord back. The answer is the jack of every line.
 */
export function CordPanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.cordsHelp, s.cordsWrong);
  const lines = lock.node?.controls ?? [];
  const jacks = lines[0]?.options ?? [];
  const [plugs, setPlugs] = useState<(string | null)[]>(lines.map(() => null));
  const [hand, setHand] = useState(0);
  const x = (k: number) => (W / lines.length) * (k + 0.5);
  // two rows of jacks, the upper one longer
  const upper = Math.ceil(jacks.length / 2);
  const at = (jack: string) => {
    const k = jacks.indexOf(jack);
    const row = k < upper ? 0 : 1;
    const n = row ? jacks.length - upper : upper;
    return { x: (W / n) * ((row ? k - upper : k) + 0.5), y: row ? 92 : 38 };
  };
  const plug = (jack: string) => {
    if (lock.busy) return;
    lock.touch();
    const next = plugs.map((p, k) => (k === hand ? (p === jack ? null : jack) : p === jack ? null : p));
    setPlugs(next);
    // the next line without a jack is taken in hand
    const free = next.findIndex((p, k) => !p && k > hand);
    const any = free < 0 ? next.indexOf(null) : free;
    if (next[hand] && any >= 0) setHand(any);
  };
  const press = (run: () => void) => ({
    role: 'button',
    tabIndex: 0,
    onClick: run,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      run();
    },
  });

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || plugs.includes(null)} onClick={() => void lock.submit(plugs.join())}>
          {s.cordsSubmit}
        </button>
      }
    >
      <svg className="m-cords" viewBox={`0 0 ${W} 262`}>
        <rect width={W} height="262" rx="6" fill="#5b3d26" />
        <rect x="5" y="5" width={W - 10} height="118" rx="4" fill="#23272e" />
        {jacks.map((j) => {
          const p = at(j);
          const by = plugs.indexOf(j);
          return (
            <g key={j} className="m-cord-part" aria-label={j} aria-pressed={by >= 0} {...press(() => plug(j))}>
              <rect x={p.x - 22} y={p.y - 30} width="44" height="50" rx="5" fill="transparent" />
              <circle cx={p.x} cy={p.y + 6} r="11" fill="#c9a14a" />
              <circle cx={p.x} cy={p.y + 6} r="6" fill="#0d0f14" />
            </g>
          );
        })}
        {lines.map((l, k) => (
          <g key={l.id} className="m-cord-part" aria-label={lock.name('line', l.id)} aria-pressed={k === hand} {...press(() => !lock.busy && setHand(k))}>
            <rect x={x(k) - 28} y={FOOT - 24} width="56" height="86" rx="6" fill={k === hand ? '#8a6238' : '#6f4c2f'} stroke={k === hand ? '#ffe08a' : '#3f2a19'} strokeWidth="2" />
            <circle cx={x(k)} cy={FOOT - 12} r="6" fill={CORDS[k % CORDS.length]} stroke="#1d1712" strokeWidth="1.5" />
            <svg x={x(k) - 17} y={FOOT - 2} width="34" height="34" viewBox="0 0 64 64">
              <LineIcon id={l.id} />
            </svg>
            <text x={x(k)} y={FOOT + 51} textAnchor="middle" fontSize={lock.name('line', l.id).length > 9 ? 9.4 : 10.5} fontWeight="600" fill="#fff3dc">
              {lock.name('line', l.id)}
            </text>
          </g>
        ))}
        {plugs.map((j, k) => {
          if (!j) return null;
          const p = at(j);
          const c = lock.open ? '#ffd86a' : CORDS[k % CORDS.length];
          return (
            <g key={lines[k].id} pointerEvents="none">
              <path d={`M${x(k)} ${FOOT - 12}C${x(k)} ${FOOT - 58} ${p.x} ${p.y + 62} ${p.x} ${p.y + 8}`} fill="none" stroke="#120d09" strokeWidth="7" opacity="0.45" />
              <path d={`M${x(k)} ${FOOT - 12}C${x(k)} ${FOOT - 58} ${p.x} ${p.y + 62} ${p.x} ${p.y + 8}`} fill="none" stroke={c} strokeWidth="4.5" />
              <circle cx={p.x} cy={p.y + 6} r="8.5" fill="#f0d68a" stroke={c} strokeWidth="3.5" />
            </g>
          );
        })}
        {/* the numbers stand over the cords */}
        {jacks.map((j) => (
          <text key={j} x={at(j).x} y={at(j).y - 11} textAnchor="middle" fontSize="15" fontWeight="700" fill="#f3ecd8" stroke="#14171c" strokeWidth="4" paintOrder="stroke" pointerEvents="none">
            {j}
          </text>
        ))}
      </svg>
    </LockFrame>
  );
}
