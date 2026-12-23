/** Game mode pieces of the world page: start screen, score list, name dialog and click feedback. */
import { useEffect, useRef, useState } from 'react';
import { NAME_MAX } from '../../shared/game/score';
import type { ScoreRow } from '../api';
import { useT } from '../i18n';

export const clock = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
};
const fmt = (n: number) => n.toLocaleString();

/** Centre of the screen over a blurred world: what the game is about, and the Start button. */
export function StartOverlay({ onStart }: { onStart: () => void }) {
  const t = useT();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="game-start">
      <section className="game-start-card">
        <h2>{t.gameMode}</h2>
        <p>{t.gameHow}</p>
        <button ref={ref} className="game-start-btn" onClick={onStart}>
          ▶ {t.gameStart}
        </button>
      </section>
    </div>
  );
}

/** The score list, opened under the Score button like a menu; closes on ×, Escape or a click outside. */
export function ScorePanel({
  top,
  you,
  over,
  rank,
  onClose,
}: {
  top: ScoreRow[] | null;
  you: { score: number; rooms: number; seconds: number };
  over: boolean;
  rank: number | null;
  onClose: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (ref.current && !ref.current.contains(el) && !el.closest('.game-score-btn')) onClose();
    };
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', key);
    };
  }, [onClose]);
  return (
    <div className="score-panel" ref={ref} role="dialog" aria-label={t.gameTop}>
      <header>
        <strong>🏆 {t.gameTop}</strong>
        <button className="score-close" aria-label="×" onClick={onClose}>
          ×
        </button>
      </header>
      {top === null ? (
        <p className="score-empty">{t.loading}</p>
      ) : top.length === 0 ? (
        <p className="score-empty">{t.gameEmpty}</p>
      ) : (
        <ol className="score-list">
          {top.map((r, k) => (
            <li key={k} className={rank === k + 1 ? 'me' : ''}>
              <span className="score-rank">{k + 1}</span>
              <span className="score-name">{r.name}</span>
              <span className="score-pts">{fmt(r.score)}</span>
              <span className="score-sub">
                {r.rooms} {t.gameRooms} · {clock(r.seconds)}
              </span>
            </li>
          ))}
        </ol>
      )}
      <footer className="score-you">
        <span>{over ? t.gameOver : t.gameYou}</span>
        <strong>{fmt(you.score)}</strong>
        <span className="score-sub">
          {you.rooms} {t.gameRooms} · {clock(you.seconds)}
          {rank ? ` · ${t.gameRank}: ${rank}` : ''}
        </span>
      </footer>
    </div>
  );
}

/** Asks for the name to show on the list after a top-10 run (a Google name comes filled in). */
export function NameDialog({ score, initial, onSave, onSkip }: { score: number; initial: string; onSave: (name: string) => Promise<void>; onSkip: () => void }) {
  const t = useT();
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, []);
  const ok = name.trim().length > 0;
  return (
    <div className="confirm-backdrop">
      <form
        className="confirm name-dialog"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!ok || busy) return;
          setBusy(true);
          await onSave(name.trim());
        }}
      >
        <p className="name-title">🏆 {t.gameNewBest}</p>
        <p className="name-score">{fmt(score)}</p>
        <label>
          {t.gameNamePrompt}
          <input ref={input} value={name} maxLength={NAME_MAX} placeholder={t.gameNamePlaceholder} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="confirm-actions">
          <button type="button" className="confirm-no" onClick={onSkip} disabled={busy}>
            {t.gameSkip}
          </button>
          <button type="submit" className="confirm-yes" disabled={!ok || busy}>
            {t.gameSave}
          </button>
        </div>
      </form>
    </div>
  );
}

export interface Toast {
  id: number;
  text: string;
  sx: number;
  sy: number;
  kind: 'good' | 'bad' | 'info';
}

/** Short messages that float up from where the player clicked. */
export function Toasts({ list }: { list: Toast[] }) {
  return (
    <div className="game-toasts" aria-live="polite">
      {list.map((m) => (
        <span key={m.id} className={`game-toast ${m.kind}`} style={{ left: m.sx, top: m.sy }}>
          {m.text}
        </span>
      ))}
    </div>
  );
}
