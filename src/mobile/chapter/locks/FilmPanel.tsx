import { useRef, useState } from 'react';
import { FILM, eventOf, shows, skip, type Piece } from '../../../../shared/content/chapters/chapter-021/board';
import { useChapter } from '../useChapter';
import { LockFrame, useLock, wait, type LockProps } from './useLock';

/** One picture of the film, in units of its drawing. */
const W = 60;
const H = 42;

/** The order stays as it is when the panel is closed to read a paper; `key`: the pieces it belongs to. */
let kept: { key: string; places: readonly (string | null)[] } | null = null;
const EMPTY: readonly (string | null)[] = Array(FILM).fill(null);

/** One picture: the door, someone at the lamp, the lamp, the cat, the moon. */
function Scene({ picture }: { picture: number }) {
  const lit = shows(picture, 'lamp');
  const INK = '#19161b';
  return (
    <>
      <rect width={W} height={H} fill={lit ? '#f0dcae' : '#958a76'} />
      <rect y="34" width={W} height="8" fill={lit ? '#b08a5c' : '#5d5345'} />
      {lit && <circle cx="31" cy="14" r="13" fill="#fff6cf" />}
      <rect x="3" y="9" width="13" height="25" fill={shows(picture, 'door') ? INK : '#7a5234'} stroke={INK} strokeWidth="1.4" />
      {shows(picture, 'door') ? <path d="M16 9l5 3v25l-5 -3z" fill="#7a5234" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" /> : <path d="M6 12h7v8H6zM6 23h7v8H6z" fill="none" stroke="#4c3220" strokeWidth="1.2" />}
      <rect x="42" y="4" width="15" height="14" fill="#27375c" stroke={INK} strokeWidth="1.4" />
      {shows(picture, 'moon') ? <circle cx="49.5" cy="11" r="4.6" fill="#fff3b8" /> : <path d="M44 14c-1 -4 3 -5 4 -3c1 -4 7 -2 6 1c2 0 2 3 0 3h-9z" fill="#7c8aa6" />}
      <path d="M31 34V18M27 34h8" stroke={INK} strokeWidth="1.8" />
      <circle cx="31" cy="14" r="4.4" fill={lit ? '#ffc53d' : '#5a5348'} stroke={INK} strokeWidth="1.4" />
      {lit && <path d="M31 6.5v-3M37 8.5l2 -2M25 8.5l-2 -2M38.5 14h2.6" stroke="#d98a1e" strokeWidth="1.5" strokeLinecap="round" />}
      <path d="M20 34v-6h5v3h4v3z" fill="#7a5234" stroke={INK} strokeWidth="1" />
      {shows(picture, 'who') && (
        <g fill={INK}>
          <path d="M19 28c0 -8 1 -11 4 -11s4 3 4 11z" />
          <circle cx="23" cy="14" r="2.9" />
          <path d="M18.6 12.4h8.8M24.4 19l4 -3" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
      {shows(picture, 'cat') && (
        <g fill={INK}>
          <path d="M43 37c-1 -6 1 -9 4 -9s5 3 4 9z" />
          <path d="M43.6 28.4v-6l2.2 2h2.4l2.2 -2v6c-1 2.6 -5.8 2.6 -6.8 0z" />
          <path d="M50.6 36c5 1 5 -3 4 -6" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M45.7 26.6v0.1M48.3 26.6v0.1" stroke="#ffe08a" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
    </>
  );
}

/** A piece as it hangs over the bin: the holes at its edges, its first and its last picture. */
const Strip = ({ p }: { p: Piece }) => (
  <svg viewBox="0 0 132 54" aria-hidden="true">
    <rect width="132" height="54" rx="2" fill="#2c2320" />
    <path d="M5 3h124M5 51h124" stroke="#efe2c4" strokeWidth="2.6" strokeDasharray="4 5" />
    <svg x="4" y="6" width={W} height={H}>
      <Scene picture={p.from} />
    </svg>
    <svg x="68" y="6" width={W} height={H}>
      <Scene picture={p.to} />
    </svg>
    {p.second && <path d="M66 14l3.8 8.2l9 1l-6.7 6l1.9 8.8l-8 -4.5l-8 4.5l1.9 -8.8l-6.7 -6l9 -1z" fill="#ffd23d" stroke="#2c2320" strokeWidth="1.6" strokeLinejoin="round" />}
  </svg>
);

/**
 * A `row` lock as a film in pieces: a tap puts a piece at the first free place, one more tap takes it
 * out. The projector plays what is there and stops at a join where the pictures don't fit, or at a
 * second take. The answer is the letters of the pieces.
 */
export function FilmPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.filmHelp, s.filmWrong);
  const pieces = (Object.values(state?.reveals ?? {}) as ({ pieces?: Piece[] } | null)[]).find((r) => r?.pieces)?.pieces;
  const key = JSON.stringify(pieces);
  const [places, setPlaces] = useState(kept?.key === key ? kept.places : EMPTY);
  // what is on the screen: a piece and which of its two pictures; `n`: its place while the film runs
  const [shown, setShown] = useState<{ p: Piece; end: boolean; n?: number } | null>(null);
  const [stop, setStop] = useState('');
  const looks = useRef(0);
  if (!pieces) return null;

  const film = places.map((id) => pieces.find((p) => p.id === id)!);
  const full = !places.includes(null);

  const put = (next: readonly (string | null)[]) => {
    lock.touch();
    kept = { key, places: next };
    setPlaces(next);
    setStop('');
  };
  const tap = async (p: Piece) => {
    const at = places.indexOf(p.id);
    const free = places.indexOf(null);
    if (at < 0 && free < 0) return;
    put(places.map((id, k) => (k === (at < 0 ? free : at) ? (at < 0 ? p.id : null) : id)));
    const look = ++looks.current;
    setShown({ p, end: false });
    await wait(550);
    if (lock.alive.current && look === looks.current) setShown({ p, end: true });
  };
  const play = async () => {
    lock.touch();
    lock.setBusy(true);
    setStop('');
    looks.current++;
    const bad = skip(film);
    for (const [n, p] of film.entries()) {
      if (bad && n === bad) break;
      for (const end of [false, true]) {
        setShown({ p, end, n });
        await wait(end ? 520 : 260);
        if (!lock.alive.current) return;
        if (p.second && end) {
          setStop(s.filmStar);
          return lock.setBusy(false);
        }
      }
    }
    if (bad) {
      setStop(`${s.filmSkip} ${bad}`);
      return lock.setBusy(false);
    }
    if (await lock.submit(places.join())) kept = null;
  };

  const event = shown && lock.name('event', eventOf(shown.p));
  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || !full} onClick={() => void play()}>
          {s.filmSubmit}
        </button>
      }
    >
      <svg className="m-film-screen" data-open={lock.open || undefined} viewBox={`-3 -3 ${W + 6} ${H + 6}`} aria-hidden="true">
        <rect x="-3" y="-3" width={W + 6} height={H + 6} rx="2" fill="#17131a" />
        {shown ? <Scene picture={shown.end ? shown.p.to : shown.p.from} /> : <rect width={W} height={H} fill="#e8e2d2" />}
      </svg>
      <p className="m-glass-side" aria-live="polite">
        {stop || (shown ? `${shown.n === undefined ? shown.p.id.toUpperCase() : `${shown.n + 1}/${FILM}`} · ${event}` : `${s.filmPieces}: ${places.filter(Boolean).length} / ${FILM}`)}
      </p>
      <div className="m-film">
        {pieces.map((p) => {
          const at = places.indexOf(p.id);
          return (
            <button
              key={p.id}
              data-in={at >= 0 || undefined}
              data-now={(lock.busy && shown?.p === p) || undefined}
              disabled={lock.busy}
              aria-pressed={at >= 0}
              aria-label={`${p.id.toUpperCase()}${p.second ? ' ★' : ''}, ${lock.name('event', eventOf(p))}: ${at < 0 ? s.glassEmpty : at + 1}`}
              onClick={() => void tap(p)}
            >
              <Strip p={p} />
              <span>
                <b>{p.id.toUpperCase()}</b>
                <i>{at < 0 ? '' : at + 1}</i>
              </span>
            </button>
          );
        })}
      </div>
    </LockFrame>
  );
}
