import { useMemo, useState, type CSSProperties } from 'react';
import { GEARS, PAIRS, SHAFTS, TOOTH, WAYS, against, spread, type GearWall, type Turn } from '../../../../shared/content/chapters/chapter-017/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

const TAU = Math.PI * 2;
const num = (x: number) => x.toFixed(2);

/** The outline of a gear with `teeth` teeth round 0, 0; its radius is as long as it has teeth. */
function outline(teeth: number) {
  const at = (r: number, t: number) => `${num(Math.cos((t / teeth) * TAU) * r)} ${num(Math.sin((t / teeth) * TAU) * r)}`;
  return `M${Array.from({ length: teeth }, (_, k) => [at(teeth - 1.9, k - 0.29), at(teeth + TOOTH, k - 0.15), at(teeth + TOOTH, k + 0.15), at(teeth - 1.9, k + 0.29)].join('L')).join('L')}Z`;
}

/** A gear: teeth, a rim, a cross of spokes. `spin`: it turns, slower the more teeth it has. */
function Gear({ teeth, colour, rot = 0, spin }: { teeth: number; colour: string; rot?: number; spin?: Turn }) {
  return (
    <g className={spin && 'm-gear-spin'} style={spin && ({ animationDuration: `${teeth * 0.3}s`, animationDirection: spin === 1 ? 'normal' : 'reverse' } as CSSProperties)}>
      <g transform={`rotate(${num((rot * 360) / TAU)})`}>
        <path d={outline(teeth)} fill={colour} stroke="#241a12" strokeWidth="0.5" strokeLinejoin="round" />
        <circle r={teeth - 3.2} fill="none" stroke="#241a12" strokeOpacity="0.35" strokeWidth="0.6" />
        {teeth > 11 && <path d={`M${3.8 - teeth} 0h${2 * teeth - 7.6}M0 ${3.8 - teeth}v${2 * teeth - 7.6}`} stroke="#241a12" strokeOpacity="0.22" strokeWidth="2" />}
      </g>
    </g>
  );
}

/** An arrow along the rim of a gear, over its middle. */
function Arrow({ r, turn }: { r: number; turn: Turn }) {
  const [x, y] = [Math.sin(1) * r * turn, -Math.cos(1) * r];
  return (
    <g fill="none" stroke="#241a12" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${num(-x)} ${num(y)}A${num(r)} ${num(r)} 0 0 ${turn === 1 ? 1 : 0} ${num(x)} ${num(y)}`} />
      <path d={`M${num(x - 3.2 * turn)} ${num(y - 0.6)}L${num(x)} ${num(y)}L${num(x + 0.5 * turn)} ${num(y - 3.2)}`} />
    </g>
  );
}

/**
 * A `mechanical` lock as a wall of gears: the wheel's gear on the left, the stone's on the right, bare
 * shafts between them on two ways. Tap a gear and then a shaft, or the other way round; a gear that is
 * too big hits its neighbour, one that is too small turns nothing. The answer is the gear on every
 * shaft of the way that reaches the stone, in the order of the controls.
 */
export function GearPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.gearHelp, s.gearWrong);
  const [set, setSet] = useState<Readonly<Record<string, number>>>({});
  const [hand, setHand] = useState<number | null>(null);
  const [bare, setBare] = useState<string | null>(null);
  const [tooBig, setTooBig] = useState(false);
  const [run, setRun] = useState(false);
  const wall = (Object.values(state?.reveals ?? {}) as ((GearWall & { gears: number[] }) | null)[]).find((r) => r?.gaps);
  const room = useMemo(() => (wall ? spread(wall) : null), [wall]);
  if (!wall || !room) return null;

  const { at, w, h } = room;
  const on: Record<string, number | undefined> = { water: wall.water, ...set, stone: wall.stone };
  const gap = (a: string, b: string) => PAIRS.findIndex((p) => p.includes(a) && p.includes(b));
  const holds = (a: string, b: string) => !!on[a] && !!on[b] && on[a]! + on[b]! === wall.gaps[gap(a, b)];
  const whole = WAYS.filter((way) => way.every((id, k) => !k || holds(way[k - 1], id)));

  // a gear is turned a little until its teeth stand between the teeth of the one before it
  const rot: Record<string, number> = { water: 0 };
  const spin: Record<string, Turn> = { water: wall.turn };
  for (const way of WAYS)
    for (let k = 1; k < way.length && holds(way[k - 1], way[k]); k++) {
      const [a, b] = [way[k - 1], way[k]];
      if (rot[b] !== undefined) break;
      const t = Math.atan2(at[b].y - at[a].y, at[b].x - at[a].x);
      const part = ((((t - rot[a]) / TAU) * on[a]!) % 1 + 1) % 1;
      rot[b] = t + Math.PI - ((0.5 - part) * TAU) / on[b]!;
      spin[b] = against(spin[a]);
    }

  const fits = (teeth: number, id: string, others: Record<string, number | undefined>) =>
    Object.entries(others).every(([o, n]) => {
      if (!n || o === id) return true;
      const k = gap(o, id);
      return k < 0 ? Math.hypot(at[o].x - at[id].x, at[o].y - at[id].y) >= teeth + n + 1 : teeth + n <= wall.gaps[k];
    });
  const put = (teeth: number, id: string) => {
    const rest = Object.fromEntries(Object.entries(set).filter(([, n]) => n !== teeth));
    if (!fits(teeth, id, { ...on, ...Object.fromEntries(SHAFTS.map((x) => [x, rest[x]])) })) return setTooBig(true);
    setSet({ ...rest, [id]: teeth });
    setHand(null);
    setBare(null);
  };
  const touch = () => {
    lock.touch();
    setTooBig(false);
  };
  const tapGear = (teeth: number) => {
    if (lock.busy) return;
    touch();
    if (bare) put(teeth, bare);
    else setHand(hand === teeth ? null : teeth);
  };
  const tapShaft = (id: string) => {
    if (lock.busy) return;
    touch();
    if (hand && set[id] !== hand) return put(hand, id);
    if (set[id]) {
      // off the shaft and into the hand
      setHand(hand ? null : set[id]);
      if (!hand) setSet(Object.fromEntries(Object.entries(set).filter(([x]) => x !== id)));
      return;
    }
    setBare(bare === id ? null : id);
  };
  const pull = async () => {
    const [way] = whole;
    lock.setBusy(true);
    setHand(null);
    setBare(null);
    setRun(true);
    await wait(1600);
    if (!lock.alive.current) return;
    if (!(await lock.submit(lock.node!.controls!.map((c) => (way.includes(c.id) ? set[c.id] : 'off')).join()))) setRun(false);
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || whole.length !== 1} onClick={() => void pull()}>
          {s.gearSubmit}
        </button>
      }
    >
      <svg className="m-gears" viewBox={`-1 -1 ${num(w + 2)} ${num(h + 2)}`} style={{ maxWidth: `min(320px, ${Math.round((40 * w) / h)}vh)` }}>
        {WAYS.map((way) => (
          <polyline key={way.length} points={way.map((id) => `${num(at[id].x)},${num(at[id].y)}`).join(' ')} fill="none" stroke="#3a2717" strokeWidth="1" strokeDasharray="2 2" />
        ))}
        {(['water', 'stone'] as const).map((id) => (
          <g key={id} transform={`translate(${num(at[id].x)} ${num(at[id].y)})`}>
            <Gear teeth={wall[id]} colour={id === 'water' ? '#c9a14a' : '#aeaba0'} rot={rot[id]} spin={run ? spin[id] : undefined} />
            {id === 'water' && !run && <Arrow r={wall.water - 4.6} turn={wall.turn} />}
            <text y={id === 'water' ? 3.4 : 1.6} className="m-gear-num">
              {wall[id]}
            </text>
            <text y={id === 'water' ? 7.4 : -4} className="m-gear-side">
              {id === 'water' ? s.gearWater : s.gearStone}
            </text>
          </g>
        ))}
        {SHAFTS.map((id) => {
          const teeth = set[id];
          const wanted = !lock.busy && (bare === id || (!!hand && teeth !== hand));
          return (
            <g
              key={id}
              className="m-gear-shaft"
              transform={`translate(${num(at[id].x)} ${num(at[id].y)})`}
              role="button"
              tabIndex={0}
              aria-label={`${s.gearShaft} ${id}: ${teeth ? `${teeth} ${s.gearTeeth}` : s.glassEmpty}`}
              aria-pressed={bare === id}
              onClick={() => tapShaft(id)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                tapShaft(id);
              }}
            >
              <circle className="m-gear-tap" r={Math.max(teeth ?? 0, 9.5)} fill="transparent" />
              {teeth ? (
                <>
                  <Gear teeth={teeth} colour={GEARS[teeth]} rot={rot[id]} spin={run ? spin[id] : undefined} />
                  <text y={teeth > 11 ? 4.6 : 4} className="m-gear-num">
                    {teeth}
                  </text>
                  <text y={teeth > 11 ? -2.6 : -1.6} className="m-gear-side">
                    {id}
                  </text>
                </>
              ) : (
                <>
                  <circle r="6" fill="#2b1c10" stroke="#8b949a" strokeWidth="1" />
                  <text y="2.7" className="m-gear-id">
                    {id}
                  </text>
                </>
              )}
              {wanted && <circle r={teeth ? teeth + 2.6 : 8.4} fill="none" stroke="#ffe08a" strokeWidth="1" strokeDasharray="2.4 1.8" />}
            </g>
          );
        })}
      </svg>
      <p className="m-glass-side">{tooBig ? s.gearTooBig : whole.length > 1 ? s.gearJam : whole.length ? s.gearReady : s.gearLoose}</p>
      <div className="m-gear-tray">
        {wall.gears.map((teeth) => (
          <button
            key={teeth}
            className="m-glass-piece m-gear-piece"
            aria-pressed={hand === teeth}
            data-used={Object.values(set).includes(teeth) || undefined}
            disabled={lock.busy}
            onClick={() => tapGear(teeth)}
          >
            <svg viewBox="-24 -24 48 48" aria-hidden="true">
              <Gear teeth={teeth} colour={GEARS[teeth]} />
            </svg>
            <b>{teeth}</b>
            <small>{s.gearTeeth}</small>
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
