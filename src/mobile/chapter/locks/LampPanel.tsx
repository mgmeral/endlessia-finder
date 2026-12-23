import { useState } from 'react';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

/** The longest call the panel takes down; no call in the game comes near it. */
const MAX = 20;

/** A `signal` lock as a lamp: short and long flashes, sent as one call. Each flash is written down as it is made. */
export function LampPanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.lampHelp, s.lampWrong);
  const [call, setCall] = useState('');
  const [lit, setLit] = useState(false);

  const flash = async (c: '.' | '-') => {
    lock.touch();
    setCall((x) => (x.length < MAX ? x + c : x));
    setLit(true);
    await wait(c === '.' ? 140 : 420);
    if (lock.alive.current) setLit(false);
  };
  const send = async () => {
    if (!(await lock.submit(call))) setCall('');
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <div className="m-pair">
          <button className="m-btn" disabled={lock.busy || !call} onClick={() => (lock.touch(), setCall((x) => x.slice(0, -1)))}>
            {s.keypadDelete}
          </button>
          <button className="m-btn m-btn-primary" disabled={lock.busy || !call} onClick={() => void send()}>
            {s.lampSend}
          </button>
        </div>
      }
    >
      <svg className={lit || lock.open ? 'm-lamp m-lamp-lit' : 'm-lamp'} viewBox="0 0 200 104" aria-hidden="true">
        <path className="m-lamp-beam" d="M100 52 0 6v92zM100 52l100-46v92z" />
        <rect x="70" y="86" width="60" height="14" rx="3" fill="#3a4046" />
        <rect x="78" y="14" width="44" height="74" rx="20" fill="#26303a" stroke="#c9a14a" strokeWidth="3" />
        {[25, 35, 69, 79].map((y) => (
          <line key={y} x1="83" y1={y} x2="117" y2={y} stroke="#6d8fa8" strokeWidth="1.5" />
        ))}
        <circle className="m-lamp-core" cx="100" cy="52" r="11" />
        <path d="M82 15l18-13 18 13z" fill="#a83232" />
      </svg>
      <p className="m-signal" aria-live="polite" aria-label={[...call].map((c) => (c === '.' ? s.lampShort : s.lampLong)).join(', ')}>
        {[...call].map((c, k) => (
          <i key={k} className={c === '.' ? 'm-dot' : 'm-dash'} />
        ))}
      </p>
      <div className="m-pair">
        <button className="m-btn m-flash" disabled={lock.busy} onClick={() => void flash('.')}>
          <i className="m-dot" /> {s.lampShort}
        </button>
        <button className="m-btn m-flash" disabled={lock.busy} onClick={() => void flash('-')}>
          <i className="m-dash" /> {s.lampLong}
        </button>
      </div>
    </LockFrame>
  );
}
