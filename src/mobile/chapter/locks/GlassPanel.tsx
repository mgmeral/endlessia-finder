import { useState, type ReactNode } from 'react';
import { ANGLE, COLOURS, NARROW_AT, WIDE_AT } from '../../../../shared/content/chapters/chapter-016/board';
import { useChapter } from '../useChapter';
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

/** The pictures cut into the glass, in a box of 24 round 0, 0. */
const PICTURE: Readonly<Record<string, ReactNode>> = {
  sun: <path d="M0 -5a5 5 0 1 0 0 10a5 5 0 1 0 0 -10M0 -11v3M0 8v3M-11 0h3M8 0h3M-7.8 -7.8l2.1 2.1M5.7 5.7l2.1 2.1M-7.8 7.8l2.1 -2.1M5.7 -5.7l2.1 -2.1" />,
  moon: <path d="M4 -10a10.5 10.5 0 1 0 4 15.5a8.6 8.6 0 0 1 -4 -15.5z" />,
  star: <path d="M0 -11l3.2 7.2l7.8 0.8l-5.9 5.2l1.7 7.7l-6.8 -4l-6.8 4l1.7 -7.7l-5.9 -5.2l7.8 -0.8z" />,
  ship: <path d="M-10 4h20l-4 6h-12zM-1 2v-13l-7 11zM2 1v-9l6 9z" />,
  tree: <path d="M-1.5 11v-6h3v6M0 -11l5 6h-2.5l4.5 5h-3l4 5h-16l4 -5h-3l4.5 -5h-2.5z" />,
  tower: <path d="M-5 11v-15h10v15zM-6.5 -4l6.5 -7l6.5 7zM-1.5 11v-5h3v5M-1.5 1v-2.5h3v2.5z" />,
  mountain: <path d="M-11 9l8 -17l4.5 9l2.5 -4l7 12zM-5.6 -2.5l2.2 2l1.8 -1.5l1.2 1.5" />,
  bird: <path d="M-10 2c4 0.5 5 -2 7 -4.5c2 -2.5 6 -3 7.5 -0.5l4 1l-3.5 1.5c0 5 -4 7.5 -8 7.5zM-4 -1.5c-1 -3 -3 -5 -5.5 -6c0 4 1.5 7 4 8.5" />,
  fish: <path d="M-10 -5l5 4c3 -5 10 -5.5 14 1c-4 6.5 -11 6 -14 1l-5 4c1.5 -3.5 1.5 -6.5 0 -10zM5 -1.5v0.1" />,
  leaf: <path d="M-7 8c-3 -9 3 -16 14 -17c1 11 -5 17 -14 17zM-9.5 11c3 -6 7 -10 11.5 -14" />,
  key: <path d="M0 -11a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0 -9M0 -2v13M0 10h5M0 6h4" />,
  flower: <path d="M0 -3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0 -5M-2 -3.5c-3 -6 7 -6 4 0M2 -2.5c6 -3 6 6 0 3M-2 -2.5c-6 -3 -6 6 0 3M-1.5 1.5c-3 5 6 5 3 0M0 5v6" />,
  bell: <path d="M-7 5c3 -2.5 2 -6 3 -9c1.3 -4 6.7 -4 8 0c1 3 0 6.5 3 9zM0 -7v-3M-1.5 6.5c0 3 3 3 3 0" />,
  shell: <path d="M0 9c-6 0 -10 -5 -10 -9c0 -5 5 -9 10 -9s10 4 10 9c0 4 -4 9 -10 9zM0 9v-18M0 9l-6 -15.5M0 9l6 -15.5M-3 9v2h6v-2" />,
};
const Picture = ({ id, at }: { id: string; at: string }) => (
  <g transform={at} className="m-glass-picture">
    {PICTURE[id]}
  </g>
);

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
