import { useState } from 'react';
import { LockFrame, useLock, type LockProps } from './useLock';

const pad = (n: number) => String(n).padStart(2, '0');

/** A `mechanical` lock as a clock face: the hands are turned step by step (controls `hour` and `minute`). */
export function ClockPanel(props: LockProps) {
  const { s, onClose } = props;
  const lock = useLock(props, s.clockHelp, s.clockWrong);
  // the hands as a slack spring leaves them: both hanging down
  const [hour, setHour] = useState(6);
  const [minute, setMinute] = useState(30);
  const turnHour = (d: number) => (lock.touch(), setHour((h) => ((h - 1 + d + 12) % 12) + 1));
  const turnMinute = (d: number) => (lock.touch(), setMinute((m) => (m + d + 60) % 60));

  const hand = (deg: number, len: number, w: number) => {
    const a = (deg * Math.PI) / 180;
    return <line x1="100" y1="100" x2={100 + Math.sin(a) * len} y2={100 - Math.cos(a) * len} stroke="#1c2333" strokeWidth={w} strokeLinecap="round" />;
  };
  const row = (label: string, value: string, turn: (d: number) => void, step: number) => (
    <div className="m-stepper">
      <button className="m-btn m-icon" aria-label={`${label} −${step}`} disabled={lock.busy} onClick={() => turn(-step)}>
        −
      </button>
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
      <button className="m-btn m-icon" aria-label={`${label} +${step}`} disabled={lock.busy} onClick={() => turn(step)}>
        +
      </button>
    </div>
  );

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy} onClick={() => void lock.submit(`${hour},${pad(minute)}`)}>
          {s.clockSubmit}
        </button>
      }
    >
      <svg className="m-clock" viewBox="0 0 200 200" role="img" aria-label={`${hour}:${pad(minute)}`}>
        <circle cx="100" cy="100" r="96" fill="#3a2a1c" />
        <circle cx="100" cy="100" r="90" fill="#c9a14a" />
        <circle cx="100" cy="100" r="85" fill="#f4eeda" />
        {Array.from({ length: 60 }, (_, k) => (
          <line key={k} x1="100" y1="18" x2="100" y2={k % 5 ? 22 : 27} stroke="#2b2620" strokeWidth={k % 5 ? 1 : 2.6} transform={`rotate(${k * 6} 100 100)`} />
        ))}
        {Array.from({ length: 12 }, (_, k) => {
          const a = ((k + 1) * Math.PI) / 6;
          return (
            <text key={k} x={100 + Math.sin(a) * 63} y={100 - Math.cos(a) * 63} textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="600" fill="#2b2620">
              {k + 1}
            </text>
          );
        })}
        {hand((hour % 12) * 30 + minute / 2, 42, 8)}
        {hand(minute * 6, 72, 4.5)}
        <circle cx="100" cy="100" r="6" fill={lock.open ? '#2f9a55' : '#a83232'} />
      </svg>
      {row(s.clockHour, String(hour), turnHour, 1)}
      {row(s.clockMinute, pad(minute), turnMinute, 5)}
    </LockFrame>
  );
}
