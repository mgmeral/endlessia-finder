import { useState } from 'react';
import { CITIES, H, R, ROUTE, STAMP, W, onStamp, touches, type Mark } from '../../../../shared/content/chapters/chapter-019/board';
import { useChapter } from '../useChapter';
import { Picture } from './pictures';
import { LockFrame, useLock, type LockProps } from './useLock';

const PAPER = '#ece1c4';
const INK = '#3a2f24';

/** A postmark: two rings, the picture of the city, the date or a smudge. Its paper hides what is under it. */
function Postmark({ m, date }: { m: Mark; date: string | null }) {
  const ink = CITIES[m.city];
  return (
    <>
      <circle r={R} fill={PAPER} fillOpacity={onStamp(m) ? 0.72 : 1} />
      <circle r={R} fill={ink} fillOpacity="0.12" />
      <circle r={R - 1.2} fill="none" stroke={ink} strokeWidth="2.4" />
      <circle r={R - 5} fill="none" stroke={ink} strokeWidth="1" />
      <Picture id={m.city} at="translate(0 -7) scale(0.95)" />
      {date ? (
        <text y="15" className="m-mark-date" fill={ink}>
          {date}
        </text>
      ) : (
        <path d="M-17 9c4 -3 7 1 11 -1s7 -2 10 0s8 -2 12 1c3 3 -1 7 -5 6s-6 3 -10 2s-6 -1 -9 0s-11 -2 -9 -8z" fill={ink} fillOpacity="0.75" />
      )}
    </>
  );
}

/**
 * A `row` lock as a letter that went from city to city: an envelope with postmarks on both faces, a
 * strip of paper with seven places, and the hand stamps. A tap on a mark reads it. The answer is the
 * cities in the order the letter saw them.
 */
export function StampPanel(props: LockProps) {
  const { s, onClose } = props;
  const { state } = useChapter();
  const lock = useLock(props, s.stampHelp, s.stampWrong);
  const [face, setFace] = useState(0);
  const [looked, setLooked] = useState<string | null>(null);
  const [strip, setStrip] = useState<readonly (string | null)[]>(Array(ROUTE).fill(null));
  const letter = (Object.values(state?.reveals ?? {}) as ({ marks: Mark[]; rack: string[] } | null)[]).find((r) => r?.rack);
  if (!letter) return null;

  const look = letter.marks.find((m) => m.city === looked);
  const months = s.stampMonths.split(' ');
  const city = (id: string) => lock.name('city', id);
  const dateOf = (m: Mark) => m.date && `${m.date[0]} ${months[m.date[1]]}`;
  const near = (up: boolean) => (look ? letter.marks.filter((m) => m !== look && touches(m, look) && letter.marks.indexOf(m) > letter.marks.indexOf(look) === up).map((m) => city(m.city)) : []);
  const [under, over] = [near(false), near(true)];

  const tapMark = (id: string) => {
    lock.touch();
    setLooked(looked === id ? null : id);
  };
  const turn = () => {
    lock.touch();
    setLooked(null);
    setFace(1 - face);
  };
  const tapStamp = (id: string) => {
    lock.touch();
    const at = strip.indexOf(strip.includes(id) ? id : null);
    if (at >= 0) setStrip(strip.map((x, k) => (k === at ? (x ? null : id) : x)));
  };
  const clear = (at: number) => {
    lock.touch();
    setStrip(strip.map((x, k) => (k === at ? null : x)));
  };

  return (
    <LockFrame
      s={s}
      lock={lock}
      onClose={onClose}
      actions={
        <button className="m-btn m-btn-primary" disabled={lock.busy || strip.includes(null)} onClick={() => void lock.submit(strip.join())}>
          {s.stampSubmit}
        </button>
      }
    >
      <svg key={face} className="m-mail" viewBox={`0 0 ${W} ${H}`}>
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="3" fill={PAPER} stroke="#8d7b58" strokeWidth="2" />
        {face ? (
          <path d={`M2 2L${W / 2} 96L${W - 2} 2M2 ${H - 2}L122 78M${W - 2} ${H - 2}L178 78`} fill="none" stroke="#b9a77e" strokeWidth="2" />
        ) : (
          <>
            <g transform={`translate(${STAMP.x} ${STAMP.y})`}>
              <rect x="-26" y="-31" width="52" height="62" fill="#fbf6e6" stroke="#8d7b58" strokeWidth="1.6" strokeDasharray="3 2" />
              <rect x="-22" y="-27" width="44" height="54" fill="#c9604c" />
            </g>
            <text x="142" y="123" className="m-mail-to" fill={INK}>
              {s.stampTo}
            </text>
            <path d="M88 132h108" stroke="#b9a77e" strokeWidth="1.4" />
          </>
        )}
        {letter.marks
          .filter((m) => m.face === face)
          .map((m) => (
            <g
              key={m.city}
              className="m-mark"
              transform={`translate(${m.x} ${m.y})`}
              role="button"
              tabIndex={0}
              aria-label={`${city(m.city)}: ${dateOf(m) ?? s.stampNoDate}`}
              aria-pressed={look === m}
              onClick={() => tapMark(m.city)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                tapMark(m.city);
              }}
            >
              <Postmark m={m} date={dateOf(m)} />
            </g>
          ))}
        {look && <circle cx={look.x} cy={look.y} r={R + 2.5} className="m-mark-ring" />}
      </svg>
      <div className="m-mail-side">
        <p aria-live="polite">
          {look ? (
            <>
              <b>
                {city(look.city)} · {dateOf(look) ?? s.stampNoDate}
              </b>
              {onStamp(look) && <span>{s.stampOnStamp}</span>}
              {under.length > 0 && <span>{`${s.stampUnder}: ${under.join(', ')}`}</span>}
              {over.length > 0 && <span>{`${s.stampOver}: ${over.join(', ')}`}</span>}
            </>
          ) : (
            s.stampLook
          )}
        </p>
        <button className="m-btn" onClick={turn}>
          <span aria-hidden="true">↻ </span>
          {face ? s.stampFront : s.stampBack}
        </button>
      </div>
      <div className="m-strip" data-open={lock.open || undefined}>
        {strip.map((id, k) => (
          <button key={k} disabled={lock.busy || !id} aria-label={`${k + 1}: ${id ? city(id) : s.glassEmpty}`} onClick={() => clear(k)}>
            {id ? (
              <svg viewBox="-16 -16 32 32" aria-hidden="true">
                <circle r="14.5" fill={CITIES[id]} fillOpacity="0.16" stroke={CITIES[id]} strokeWidth="2" />
                <Picture id={id} at="scale(0.85)" />
              </svg>
            ) : (
              k + 1
            )}
          </button>
        ))}
      </div>
      <div className="m-glass-tray">
        {letter.rack.map((id) => (
          <button key={id} className="m-glass-piece m-hand-stamp" data-used={strip.includes(id) || undefined} disabled={lock.busy || (!strip.includes(id) && !strip.includes(null))} onClick={() => tapStamp(id)}>
            <svg viewBox="-16 -16 32 32" aria-hidden="true">
              <circle r="14.5" fill={PAPER} stroke={CITIES[id]} strokeWidth="2.4" />
              <Picture id={id} at="scale(0.9)" />
            </svg>
            <small>{city(id)}</small>
          </button>
        ))}
      </div>
    </LockFrame>
  );
}
