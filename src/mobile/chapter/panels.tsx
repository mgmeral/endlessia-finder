import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CHAPTERS, type ChapterDef } from '../../../shared/content/chapters';
import type { ChapterState, Result } from '../../../shared/puzzle/model';
import { fill } from '../../i18n';
import { back } from '../back';
import { BottomSheet } from '../components/BottomSheet';
import { outcomeHaptic, tapHaptic } from '../settings';
import type { MobileStrings } from '../strings';
import { nextChapter } from './chapters';
import { Glyph, Seal } from './icons';
import { Photo } from './photo';
import { useChapter } from './useChapter';

/**
 * A full-screen layer over the scene (document, lock, chapter end); Android back closes it.
 * Rendered into <body> so it covers the tab bar from any tab (see BottomSheet).
 */
export function Overlay({ label, onClose, children, className = '' }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => back.push(() => closeRef.current()), []);
  useEffect(() => box.current?.focus(), []);
  return createPortal(
    <div ref={box} className={`m-overlay ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
      {children}
    </div>,
    document.body,
  );
}

/** A document page (04 §8): the full text, as found. `lead`: what the thing looks like, when read on the spot. */
export function DocumentView({ s, doc, lead, onClose }: { s: MobileStrings; doc: string; lead?: string; onClose: () => void }) {
  const { chapter, authority, ct } = useChapter();
  const d = authority.content.documents.find((x) => x.id === doc);
  if (!d) return null;
  return (
    <Overlay label={ct(d.title)} onClose={onClose} className="m-paper">
      {lead && <p className="m-doc-lead">{lead}</p>}
      <article className="m-doc">
        <h2>{ct(d.title)}</h2>
        {d.picture && <Photo id={d.picture} />}
        {ct(d.body)
          .split('\n\n')
          .map((p, k) => (
            <p key={k}>{p}</p>
          ))}
        {d.table && (
          <table className="m-doc-table">
            <tbody>
              {d.table.map((r) => (
                <tr key={r.symbol}>
                  <td>
                    <Glyph id={r.symbol} size={30} />
                  </td>
                  <td>{ct(`${chapter.key}.symbol.${r.symbol}`)}</td>
                  <td className="m-doc-value">{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
      <button className="m-btn m-doc-close" onClick={onClose}>
        {s.close}
      </button>
    </Overlay>
  );
}

/** A code lock (05 §5): one box per digit, 0–9, delete, confirm. */
export function Keypad({ s, puzzle, onClose, onOpened }: { s: MobileStrings; puzzle: string; onClose: () => void; onOpened: (r: Result) => void }) {
  const { act, authority, ct, state } = useChapter();
  const digits = authority.content.puzzles.find((p) => p.id === puzzle)?.digits ?? 4;
  // the object the lock belongs to names it, and says when it is open
  const lock = authority.content.interactions.find((i) => i.puzzle === puzzle);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const open = state?.solved.includes(puzzle);

  const press = (d: string) => {
    tapHaptic();
    setMsg(null);
    setCode((c) => (c.length < digits ? c + d : c));
  };
  const submit = async () => {
    if (code.length !== digits) return setMsg(s.keypadDigits);
    setBusy(true);
    const r = await act({ type: 'submit', puzzle, answer: code });
    setBusy(false);
    if (r.outcome === 'solved' || r.outcome === 'already_solved') {
      outcomeHaptic('medium');
      onOpened(r);
      return;
    }
    outcomeHaptic('light');
    setShake((n) => n + 1);
    setMsg(s.keypadWrong);
    setCode('');
  };

  return (
    <Overlay label={ct(lock?.title)} onClose={onClose} className="m-keypad-layer">
      <div className="m-keypad">
        <h2>{ct(lock?.title)}</h2>
        <div key={shake} className={shake ? 'm-code m-shake' : 'm-code'} aria-live="polite" aria-label={code.split('').join(' ')}>
          {Array.from({ length: digits }, (_, k) => (
            <span key={k} className="m-code-box">
              {code[k] ?? ''}
            </span>
          ))}
        </div>
        <p className="m-keypad-msg" role="status">
          {open ? ct(lock?.after?.[0]?.text) : msg ?? ' '}
        </p>
        <div className="m-keys">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} className="m-btn m-key" disabled={busy || open} onClick={() => press(d)}>
              {d}
            </button>
          ))}
          <button className="m-btn m-key" disabled={busy || open || !code} onClick={() => (tapHaptic(), setCode((c) => c.slice(0, -1)))}>
            {s.keypadDelete}
          </button>
          <button className="m-btn m-key" disabled={busy || open} onClick={() => press('0')}>
            0
          </button>
          <button className="m-btn m-key m-key-ok" disabled={busy || open || code.length !== digits} onClick={() => void submit()}>
            {s.keypadSubmit}
          </button>
        </div>
        <button className="m-btn m-keypad-close" onClick={onClose}>
          {s.close}
        </button>
      </div>
    </Overlay>
  );
}

/** Hint panel (04 §6): three levels for the current target, level 3 only after a confirmation. */
export function HintSheet({ s, onClose }: { s: MobileStrings; onClose: () => void }) {
  const { authority, state, hint, ct } = useChapter();
  const [confirm, setConfirm] = useState(false);
  if (!state) return null;
  const status = authority.hintStatus(state);
  const shown = authority.shownHints(state);
  const next = status && status.seen < 3 ? ((status.seen + 1) as 1 | 2 | 3) : null;

  const open = async () => {
    if (!next) return;
    if (next === 3 && !confirm) return setConfirm(true);
    tapHaptic();
    setConfirm(false);
    await hint(next);
  };

  return (
    <BottomSheet title={s.hint} closeLabel={s.close} onClose={onClose}>
      {!status ? (
        <p className="m-muted">{s.hintNone}</p>
      ) : (
        <>
          <ol className="m-hints">
            {shown.map((t, k) => (
              <li key={k}>
                <span className="m-hint-level">{s.hintLevels[k]}</span>
                <p>{ct(t)}</p>
              </li>
            ))}
          </ol>
          {confirm && <p className="m-note">{s.hintConfirm}</p>}
          {next && (
            <button className="m-btn m-hint-next" onClick={() => void open()}>
              {s.hintShow}: {s.hintLevels[next - 1]}
            </button>
          )}
        </>
      )}
    </BottomSheet>
  );
}

const minutes = (ms: number) => Math.max(1, Math.round(ms / 60000));

/** Chapter end (05 §8): the record card, its words and the statistics. */
export function ChapterEnd({ s, state, onRecords, onClose }: { s: MobileStrings; state: ChapterState; onRecords: () => void; onClose: () => void }) {
  const { authority, ct, choose } = useChapter();
  const rec = authority.content.records[0];
  const next = nextChapter(CHAPTERS, authority.content.id);
  return (
    <Overlay label={s.endTitle} onClose={onClose} className="m-end">
      <p className="m-end-kicker">{s.endTitle}</p>
      <div className="m-record-card m-record-new">
        <Seal size={44} />
        <h2>{ct(rec.title)}</h2>
        <blockquote>{ct(rec.quote)}</blockquote>
      </div>
      <dl className="m-stats">
        <div>
          <dt>{s.endTime}</dt>
          <dd>{fill(s.minutes, { x: String(minutes((state.completedAt ?? Date.now()) - state.startedAt)) })}</dd>
        </div>
        <div>
          <dt>{s.endHints}</dt>
          <dd>{state.hintsUsed}</dd>
        </div>
        <div>
          <dt>{s.endCollectibles}</dt>
          <dd>
            {state.collectibles.length} / {authority.content.collectibles.length}
          </dd>
        </div>
      </dl>
      <div className="m-end-actions">
        {next && (
          <button className="m-btn m-btn-primary" onClick={() => (onClose(), choose(next.content.id))}>
            {fill(s.endNext, { x: ct(next.content.title) })}
          </button>
        )}
        <button className={next ? 'm-btn' : 'm-btn m-btn-primary'} onClick={onRecords}>
          {s.endToRecords}
        </button>
        <button className="m-btn" onClick={onClose}>
          {s.endBack}
        </button>
      </div>
    </Overlay>
  );
}

/** First start: the chapter's opening lines. */
export function Intro({ s, onStart }: { s: MobileStrings; onStart: () => void }) {
  const { authority, chapter, ct } = useChapter();
  const c = authority.content;
  return (
    <Overlay label={ct(c.title)} onClose={onStart} className="m-intro">
      <p className="m-end-kicker">{chapterLabel(s, chapter)}</p>
      <h1>{ct(c.title)}</h1>
      <p>{ct(c.intro)}</p>
      <button className="m-btn m-btn-primary" onClick={onStart}>
        {s.start}
      </button>
    </Overlay>
  );
}

/** "Chapter 2": the chapter's place in the play order. */
export const chapterLabel = (s: MobileStrings, c: ChapterDef) => fill(s.chapterN, { x: String(CHAPTERS.indexOf(c) + 1) });
