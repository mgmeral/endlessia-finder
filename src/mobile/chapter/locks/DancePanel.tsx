import { useState, type CSSProperties, type PointerEvent } from 'react';
import { HOURS, RINGS, TREE, at, round, type Night } from '../../../../shared/content/chapters/chapter-024/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

const INK = '#3a2a18';
/** One ring of the garden, and the ring of hours round it. */
const RING = 20;
const RIM = 98;
const EDGE = 109;
const ALL = [...Array(HOURS).keys()];
const PETALS = ['', '#ffffff', '#b79af0', '#e6b4dc', '#f07a5c', '#a4c2f0', '#9adf8a', '#c8f0e0', '#e08ac0', '#ffd84a', '#c6a0f4', '#ffb04a'];

const place = (hour: number, r: number) => at({ hour, ring: r }).map((n) => +n.toFixed(1));

function Bee() {
  return (
    <>
      <ellipse cx="-5" cy="-1" rx="4.6" ry="2.6" fill="#eef6f8" opacity="0.9" />
      <ellipse cx="5" cy="-1" rx="4.6" ry="2.6" fill="#eef6f8" opacity="0.9" />
      <ellipse rx="3.6" ry="5.8" fill="#f2b533" stroke={INK} />
      <path d="M-3.4 0h6.8M-2.8 3h5.6" stroke={INK} strokeWidth="1.5" />
      <circle cy="-6" r="2.2" fill={INK} />
    </>
  );
}

/** The flags and the sun stay where they are when the panel is closed to read a paper; `key`: the night they belong to. */
let kept: { key: string; sun: number; flags: (string | null)[] } | null = null;

/**
 * A `row` lock as a table with bees: the comb shows the dance of one bee, the map takes a flag for the
 * flower it means, and the ring of hours turns with the sun. The panel does not know the habits and does
 * not look whether a dance ends at a flower. The answer is the flowers of the bees, one dot first.
 */
export function DancePanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.danceHelp, s.danceWrong);
  const night = (Object.values(state?.reveals ?? {}) as (Partial<Night> | null)[]).find((r) => r?.dances) as Night | undefined;
  const key = JSON.stringify(night);
  const [sun, setSun] = useState(kept?.key === key ? kept.sun : 0);
  const [flags, setFlags] = useState<(string | null)[]>(kept?.key === key ? kept.flags : [null, null, null, null]);
  const [bee, setBee] = useState(0);
  const [fly, setFly] = useState(false);
  if (!night) return null;

  const dance = night.dances[bee];
  const mine = flags[bee];
  const flower = (id: string) => night.flowers.find((f) => f.id === id)!;
  const set = (nextSun: number, nextFlags: (string | null)[]) => {
    lock.touch();
    kept = { key, sun: nextSun, flags: nextFlags };
    setSun(nextSun);
    setFlags(nextFlags);
  };
  // a flower has one flag: it goes to the bee that asks last
  const plant = (id: string) => set(sun, flags.map((f, k) => (k === bee ? (f === id ? null : id) : f === id ? null : f)));
  const tap = (e: PointerEvent<SVGSVGElement>) => {
    if (lock.busy) return;
    const box = e.currentTarget.getBoundingClientRect();
    const size = Math.min(box.width, box.height) / (EDGE * 2);
    const [x, y] = [(e.clientX - box.left - box.width / 2) / size, (e.clientY - box.top - box.height / 2) / size];
    const far = Math.hypot(x, y);
    if (far > EDGE + 4) return;
    if (far > RIM - 9) return set(round(Math.round((Math.atan2(x, -y) / (Math.PI * 2)) * HOURS)), flags);
    const near = night.flowers.map((f) => ({ id: f.id, d: Math.hypot(x - at(f)[0] * RING, y - at(f)[1] * RING) })).sort((a, b) => a.d - b.d)[0];
    if (near.d < 17) plant(near.id);
  };
  const run = async () => {
    lock.touch();
    lock.setBusy(true);
    setFly(true);
    await wait(1200);
    if (!lock.alive.current) return;
    const solved = await lock.submit(flags.join());
    if (solved) kept = null;
    else if (lock.alive.current) setFly(false);
  };

  const name = (id: string | null) => (id ? `${id.toUpperCase()} · ${lock.name('plant', id)}` : '–');
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || flags.includes(null)} onClick={() => void run()}>
          {s.danceSubmit}
        </button>
      }
    >
      <div className="m-dance">
        <svg viewBox="-54 -54 108 108" role="img" aria-label={`${dance.hour || 12}, ${dance.wiggles} ${s.danceWiggles}`}>
          <circle r="53" fill="#8a5a2c" />
          <circle r="50" fill="#e2a83a" />
          <circle r="35" fill="#c98a28" />
          {ALL.map((h) => {
            const [x, y] = place(h, 42.5);
            return (
              <text key={h} x={x} y={y + 4} textAnchor="middle" data-now={h === dance.hour || undefined}>
                {h || 12}
              </text>
            );
          })}
          <g transform={`rotate(${(dance.hour * 360) / HOURS})`}>
            <path d="M0 27V-29M-5 -24L0 -30L5 -24" fill="none" stroke="#fff2cc" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
            {/* one bend for every wiggle */}
            <path d={ALL.slice(0, dance.wiggles).map((n) => `M-8 ${20 - n * 9}L0 ${14 - n * 9}L8 ${20 - n * 9}`).join('')} fill="none" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
            <g key={bee} className="m-dance-bee">
              <Bee />
            </g>
          </g>
        </svg>
        <div className="m-bees">
          {night.dances.map((_, k) => (
            <button key={k} aria-pressed={k === bee} disabled={lock.busy} aria-label={`${k + 1} ${s.danceBee}: ${name(flags[k])}`} onClick={() => (lock.touch(), setBee(k))}>
              <svg viewBox="0 0 26 22" aria-hidden="true">
                {[[7, 6], [19, 16], [19, 6], [7, 16]].slice(0, k + 1).map(([x, y]) => (
                  <circle key={`${x}.${y}`} cx={k ? x : 13} cy={k ? y : 11} r="3.6" fill="currentColor" />
                ))}
              </svg>
              <b>{flags[k]?.toUpperCase() ?? '–'}</b>
            </button>
          ))}
          <p>
            {dance.wiggles} {s.danceWiggles}
            <br />
            {name(mine)}
          </p>
        </div>
      </div>
      <div className="m-garden" data-open={lock.open || undefined}>
        <svg viewBox={`${-EDGE} ${-EDGE} ${EDGE * 2} ${EDGE * 2}`} role="img" aria-label={night.flowers.map((f) => `${name(f.id)}: ${f.hour || 12}/${f.ring}`).join(', ')} onPointerDown={tap}>
          <circle r={EDGE} fill="#6a4424" />
          <circle r={RIM - 10} fill="#5f8a4c" />
          <path d={ALL.map((h) => `M0 0L${place(h, RIM - 10).join(' ')}`).join('')} stroke="#7fa968" strokeWidth="0.8" />
          {ALL.slice(1, RINGS + 1).map((r) => (
            <circle key={r} r={r * RING} fill="none" stroke="#cfe6a8" strokeWidth="1.2" />
          ))}
          <path d="M-7 5C-7 -10 7 -10 7 5Z" fill="#e8a02e" stroke={INK} />
          <path d="M-6.4 0H6.4M-5 -4H5" stroke={INK} strokeWidth="0.8" />
          {ALL.map((h) => {
            const [x, y] = place(h + sun, RIM);
            return h ? (
              <text key={h} className="m-garden-hour" x={x} y={y + 4.4} textAnchor="middle">
                {h}
              </text>
            ) : (
              <g key={h} transform={`translate(${x} ${y})`}>
                <circle r="10.5" fill="#ffd23c" stroke="#fff2cc" strokeWidth="1.4" />
                <text y="4.2" textAnchor="middle">
                  12
                </text>
              </g>
            );
          })}
          {night.flowers.map((f, k) => {
            const [x, y] = place(f.hour, f.ring * RING);
            return (
              <g key={f.id} transform={`translate(${x} ${y})`} data-flower={f.id}>
                {f.id === mine && <circle r="14" fill="none" stroke="#ffd23c" strokeWidth="2.4" />}
                {f.id === TREE ? (
                  <path d="M-2 14h4l-.6 -5C9 11 13 5 10 -1C12 -8 5 -13 0 -11C-6 -14 -13 -7 -10 -1C-13 5 -8 11 -1.4 9Z" fill="#b8e07a" stroke={INK} strokeWidth="1.2" />
                ) : (
                  ALL.slice(0, 6).map((n) => <circle key={n} cx={place(n * 2 + (k % 2), 6.4)[0]} cy={place(n * 2 + (k % 2), 6.4)[1]} r="4.4" fill={PETALS[k]} stroke={INK} strokeWidth="0.7" />)
                )}
                {f.id !== TREE && <circle r="6.8" fill={PETALS[k]} />}
                <text y="4.6" textAnchor="middle">
                  {f.id.toUpperCase()}
                </text>
              </g>
            );
          })}
          {flags.map((id, k) => {
            if (!id) return null;
            const { hour, ring } = flower(id);
            // on the outer ring the flag stands on the inner side, so it never covers an hour
            const [x, y] = ring < RINGS ? place(hour, ring * RING).map((n, c) => n + (c ? -4 : 7)) : place(hour, 61).map((n, c) => n + (c ? 11 : -6));
            return (
              <g key={k} transform={`translate(${x} ${y})`}>
                <path d="M0 0V-15" stroke={INK} strokeWidth="1.6" />
                <path d="M0 -16H12V-5H0Z" fill="#c8323c" stroke="#fff2cc" strokeWidth="0.8" />
                <text className="m-garden-flag" x="6" y="-7" textAnchor="middle">
                  {k + 1}
                </text>
              </g>
            );
          })}
          {fly &&
            flags.map((id, k) => {
              const [x, y] = place(flower(id!).hour, flower(id!).ring * RING);
              return (
                <g key={k} className="m-garden-fly" style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
                  <g transform={`rotate(${(flower(id!).hour * 360) / HOURS})`}>
                    <Bee />
                  </g>
                </g>
              );
            })}
        </svg>
        {[-1, 1].map((d) => (
          <button key={d} disabled={lock.busy} aria-label={`${s.danceSun} ${d < 0 ? '↺' : '↻'}`} onClick={() => set(round(sun + d), flags)}>
            {d < 0 ? '↺' : '↻'}
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
