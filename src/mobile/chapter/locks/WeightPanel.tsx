import { useState } from 'react';
import { fill } from '../../../i18n';
import { LockFrame, useLock, type LockProps } from './useLock';

/** A `balance` lock: iron discs are hung on the counterweight until it weighs what it should; the lever tries it. */
export function WeightPanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.weightsHelp, s.weightsWrong);
  const weights = lock.node?.weights ?? [];
  const [hung, setHung] = useState<number[]>([]);
  const total = hung.reduce((a, b) => a + b, 0);
  const toggle = (w: number) => (lock.touch(), setHung((x) => (x.includes(w) ? x.filter((v) => v !== w) : [...x, w].sort((a, b) => a - b))));

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || !hung.length} onClick={() => void lock.submit(String(total))}>
          {s.weightsSubmit}
        </button>
      }
    >
      <svg className={lock.open ? 'm-hoist m-hoist-up' : 'm-hoist'} viewBox="0 0 220 150" aria-hidden="true">
        <circle cx="110" cy="20" r="14" fill="none" stroke="#c9a14a" strokeWidth="5" />
        <path d="M96 20H52M124 20h44" stroke="#8b949c" strokeWidth="3" />
        <g className="m-hoist-cabin">
          <path d="M52 -80V78" stroke="#8b949c" strokeWidth="3" />
          <rect x="24" y="78" width="56" height="42" rx="6" fill="#a83232" stroke="#05060c" strokeWidth="2" />
          <rect x="31" y="85" width="18" height="16" rx="2" fill="#bfe3ea" />
          <rect x="55" y="85" width="18" height="16" rx="2" fill="#bfe3ea" />
        </g>
        <g className="m-hoist-stack">
          <path d="M168 -80V134" stroke="#8b949c" strokeWidth="3" />
          {hung.map((w, k) => {
            const half = 12 + Math.log2(w / 10) * 5;
            return <rect key={w} x={168 - half} y={120 - (hung.length - 1 - k) * 13} width={half * 2} height="11" rx="3" fill="#56616b" stroke="#05060c" strokeWidth="1.5" />;
          })}
          <rect x="140" y="132" width="56" height="5" rx="2" fill="#c9a14a" />
        </g>
      </svg>
      <p className="m-total" aria-live="polite">
        {fill(s.weightsTotal, { x: String(total) })}
      </p>
      <div className="m-discs">
        {weights.map((w) => (
          <button key={w} className="m-btn m-disc" aria-pressed={hung.includes(w)} disabled={lock.busy} onClick={() => toggle(w)}>
            {w}
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
