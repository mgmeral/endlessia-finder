import { useEffect, useRef, useState } from 'react';
import type { Result } from '../../../shared/puzzle/model';
import { PAINTS } from '../../assets/procedural/paints';
import { outcomeHaptic, tapHaptic } from '../settings';
import type { MobileStrings } from '../strings';
import { Overlay } from './panels';
import { useChapter } from './useChapter';

/** Painted marks as found, from the top down; each with its name, so no one has to tell the colours apart. */
export function ColourStack({ ids }: { ids: string[] }) {
  const { chapter, ct } = useChapter();
  return (
    <ol className="m-colours">
      {ids.map((id) => (
        <li key={id}>
          <span className="m-colour-bar" style={{ background: PAINTS[id] }} />
          {ct(`${chapter.key}.colour.${id}`)}
        </li>
      ))}
    </ol>
  );
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/**
 * A `sequence` lock as a row of valves: a tap opens the next one, the last one gives the answer. The
 * water falls with every turn, right or wrong, so the panel never says how far the order was right.
 */
export function ValvePanel({ s, puzzle, onClose, onOpened }: { s: MobileStrings; puzzle: string; onClose: () => void; onOpened: (r: Result) => void }) {
  const { act, authority, chapter, ct } = useChapter();
  const steps = authority.content.puzzles.find((p) => p.id === puzzle)?.steps ?? [];
  const lock = authority.content.interactions.find((i) => i.puzzle === puzzle);
  const [turned, setTurned] = useState<string[]>([]);
  const [msg, setMsg] = useState(s.valvesHelp);
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [dry, setDry] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);

  const turn = async (id: string) => {
    tapHaptic();
    const next = [...turned, id];
    setTurned(next);
    setMsg(s.valvesHelp);
    if (next.length < steps.length) return;
    setBusy(true);
    await wait(450); // the last wheel is seen turning before the pumps answer
    if (!alive.current) return;
    const r = await act({ type: 'submit', puzzle, answer: next.join(',') });
    if (r.outcome === 'solved' || r.outcome === 'already_solved') {
      outcomeHaptic('medium');
      setDry(true);
      await wait(800);
      onOpened(r);
      return;
    }
    outcomeHaptic('light');
    setBusy(false);
    setShake((n) => n + 1);
    setMsg(s.valvesWrong);
    setTurned([]);
  };

  return (
    <Overlay label={ct(lock?.title)} onClose={onClose} className="m-keypad-layer">
      <div className="m-keypad">
        <h2>{ct(lock?.title)}</h2>
        <div className="m-tank" aria-hidden="true">
          <div className="m-tank-water" style={{ height: dry ? 0 : `${88 - turned.length * (68 / steps.length)}%` }} />
        </div>
        <div key={shake} className={shake ? 'm-wheels m-shake' : 'm-wheels'}>
          {steps.map((id) => {
            const n = turned.indexOf(id) + 1;
            return (
              <button key={id} className="m-wheel" aria-pressed={n > 0} disabled={busy || n > 0} onClick={() => void turn(id)}>
                <Wheel paint={PAINTS[id]} />
                <span className="m-wheel-n">{n || ''}</span>
                <small>{ct(`${chapter.key}.colour.${id}`)}</small>
              </button>
            );
          })}
        </div>
        <p className="m-keypad-msg" role="status">
          {msg}
        </p>
        <button className="m-btn" disabled={busy || !turned.length} onClick={() => (tapHaptic(), setTurned([]))}>
          {s.valvesReset}
        </button>
        <button className="m-btn" onClick={onClose}>
          {s.close}
        </button>
      </div>
    </Overlay>
  );
}

/** A hand wheel seen from the front: rim, five spokes, hub. */
function Wheel({ paint }: { paint: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="25" fill="none" stroke="#05060c" strokeWidth="11" />
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x="29" y="8" width="6" height="22" fill={paint} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="25" fill="none" stroke={paint} strokeWidth="7" />
      <circle cx="32" cy="32" r="22.5" fill="none" stroke="#000" strokeOpacity="0.3" strokeWidth="2" />
      <circle cx="32" cy="32" r="12" fill="#1a1d30" stroke={paint} strokeWidth="2" />
    </svg>
  );
}
