import { useState } from 'react';
import { ANGLE, COLOURS, NARROW_AT, WIDE_AT } from '../../../../shared/content/chapters/chapter-016/board';
import { useChapter } from '../useChapter';
import { Picture } from './pictures';
import { LockFrame, useLock, type LockProps } from './useLock';

const MID = 160;
const LEAD = '#4f585e';
const PLACES = [...WIDE_AT, ...NARROW_AT];
const isWide = (at: string) => WIDE_AT.includes(at);

/** A piece of the ring: from `r0` to `r1`, `half` degrees to each side of `deg`. */
function piece(cx: number, cy: number, deg: number, half: number, r0: number, r1: number) {
  const p = (r: number, d: number) => `${(cx + Math.cos((d * Math.PI) / 180) * r).toFixed(1)} ${(cy + Math.sin((d * Math.PI) / 180) * r).toFixed(1)}`;
  return `M${p(r0, deg - half)}L${p(r1, deg - half)}A${r1} ${r1} 0 0 1 ${p(r1, deg + half)}L${p(r0, deg + half)}A${r0} ${r0} 0 0 0 ${p(r0, deg - half)}Z`;
}

/**
 * A `mechanical` lock as a round window seen from inside: eight places round the clear glass in the
 * middle. Tap a glass and then a place, or the other way round; wide glass goes into the corners only.
 * The answer is the glass in every place, in the order of the controls.
 */
export function GlassPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.glassHelp, s.glassWrong);
  const [set, setSet] = useState<Readonly<Record<string, string>>>({});
  const [hand, setHand] = useState<string | null>(null);
  const [empty, setEmpty] = useState<string | null>(null);
  const panes = (Object.values(state?.reveals ?? {}) as ({ wide?: string[]; narrow?: string[] } | null)[]).find((r) => r?.wide);
  const wide = panes?.wide ?? [];
  const narrow = panes?.narrow ?? [];
  const fits = (id: string, at: string) => wide.includes(id) === isWide(at);

  const put = (id: string, at: string) => {
    setSet((m) => ({ ...Object.fromEntries(Object.entries(m).filter(([, x]) => x !== id)), [at]: id }));
    setHand(null);
    setEmpty(null);
  };
  const tapPiece = (id: string) => {
    if (lock.busy) return;
    lock.touch();
    if (empty && fits(id, empty)) put(id, empty);
    else {
      setHand(hand === id ? null : id);
      setEmpty(null);
    }
  };
  const tapPlace = (at: string) => {
    if (lock.busy) return;
    lock.touch();
    if (hand && set[at] !== hand && fits(hand, at)) put(hand, at);
    else if (set[at]) setHand(hand === set[at] ? null : set[at]);
    else {
      setEmpty(empty === at ? null : at);
      setHand(null);
    }
  };

  const tray = (ids: string[]) => (
    <div className="m-glass-tray">
      {ids.map((id) => {
        const used = Object.values(set).includes(id);
        const big = wide.includes(id);
        return (
          <button key={id} className="m-glass-piece" aria-pressed={hand === id} data-used={used || undefined} disabled={lock.busy} onClick={() => tapPiece(id)}>
            <svg viewBox="0 0 72 60" aria-hidden="true">
              <path d={piece(36, 100, -90, big ? 23 : 13, 46, 94)} fill={COLOURS[id]} stroke={LEAD} strokeWidth="2.5" />
              <Picture id={id} at="translate(36 30) scale(1.2)" />
            </svg>
            <small>{lock.name('pane', id)}</small>
          </button>
        );
      })}
    </div>
  );

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || PLACES.some((at) => !set[at])} onClick={() => void lock.submit(lock.node!.controls!.map((c) => set[c.id]).join())}>
          {s.glassSubmit}
        </button>
      }
    >
      <svg className={`m-glass${lock.open ? ' m-glass-open' : ''}`} viewBox="0 0 320 320">
        <circle cx={MID} cy={MID} r="156" fill="#a3967d" />
        <circle cx={MID} cy={MID} r="149" fill={LEAD} />
        {PLACES.map((at) => {
          const id = set[at];
          const deg = ANGLE[at];
          const half = isWide(at) ? 27.8 : 14.8;
          const [x, y] = [MID + Math.cos((deg * Math.PI) / 180) * 100, MID + Math.sin((deg * Math.PI) / 180) * 100];
          const open = !lock.open && (at === empty || (!!hand && set[at] !== hand && fits(hand, at)));
          return (
            <g
              key={at}
              className="m-glass-place"
              role="button"
              tabIndex={0}
              aria-label={`${lock.name('at', at)}: ${id ? lock.name('pane', id) : s.glassEmpty}`}
              aria-pressed={at === empty || (!!id && id === hand)}
              onClick={() => tapPlace(at)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                tapPlace(at);
              }}
            >
              <path d={piece(MID, MID, deg, half, 56, 143)} fill={id ? COLOURS[id] : '#171e22'} />
              {(open || (id && id === hand)) && <path d={piece(MID, MID, deg, half - 2, 60, 139)} fill="none" stroke="#ffe08a" strokeWidth="3" strokeDasharray={id && id === hand ? undefined : '6 5'} />}
              {id && <Picture id={id} at={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${isWide(at) ? 2 : 1.6})`} />}
            </g>
          );
        })}
        <circle cx={MID} cy={MID} r="50" className="m-glass-clear" />
        <path d="M133 143l22 -22M130 160l38 -38M190 178l-16 16" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <circle cx={MID} cy={MID} r="51.5" fill="none" stroke="#8d979d" strokeWidth="2" />
      </svg>
      <p className="m-glass-side">{s.glassInside}</p>
      {tray(wide)}
      {tray(narrow)}
    </LockFrame>
  );
}
