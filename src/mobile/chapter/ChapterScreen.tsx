import { useEffect, useMemo, useRef, useState } from 'react';
import { interactionText } from '../../../shared/puzzle/engine';
import type { Interaction, Result } from '../../../shared/puzzle/model';
import { PAINTS } from '../../assets/procedural/paints';
import { fill, useT } from '../../i18n';
import type { IsoEngine, IsoOptions } from '../../iso/IsoEngine';
import { WorldCanvas } from '../../pages/WorldCanvas';
import { BottomSheet } from '../components/BottomSheet';
import { PerfOverlay } from '../components/PerfOverlay';
import { onAppActive } from '../lifecycle';
import { outcomeHaptic, tapHaptic } from '../settings';
import type { MobileStrings } from '../strings';
import { ChapterSource } from './ChapterSource';
import { actionForPick, foundText, gainedLines, inspectView, leavesUseMode, lockNudge, openAreaAt, opensPage, RoomTitle, startRoom } from './flow';
import { Glyph } from './icons';
import { LOCKS } from './locks';
import { ChapterEnd, chapterLabel, DocumentView, HintSheet, Intro } from './panels';
import { useChapter } from './useChapter';

/** MOB-002.3: a tap this close (CSS px) to a small object still picks it. */
export const TAP_TOLERANCE = 22;
/** VS-008: a touch that moves this far (CSS px) is a drag, the engine's own tap limit (IsoEngine: 7). */
export const TITLE_DRAG = 7;

/**
 * Explore tab in chapter mode (VS-006): the chapter being played, in the existing engine. A tap
 * examines the object under the finger (the authority decides whether that finds something); the
 * inspect sheet offers the object's one action (take, open its lock, use the item it waits for), and
 * a thing to read opens its page at once. In "use" mode the tap applies the held item instead. The
 * shell keeps this screen mounted under the other tabs.
 */
export function ChapterScreen({ s, visible, onRecords }: { s: MobileStrings; visible: boolean; onRecords: () => void }) {
  const t = useT();
  const { chapter, variation, authority, state, act, using, setUsing, ct, justCompleted, dismissCompleted } = useChapter();
  const content = authority.content;
  // this game's first room (a new game may start in any open room)
  const home = variation?.start ?? chapter.start;
  const [source, setSource] = useState<ChapterSource | null>(null);
  const [engine, setEngine] = useState<IsoEngine | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [area, setArea] = useState<string | null>(null);
  const [inspect, setInspect] = useState<{ iid: string; result?: Result; found?: string | null } | null>(null);
  const [doc, setDoc] = useState<{ id: string; lead: string } | null>(null);
  const [lock, setLock] = useState<string | null>(null);
  const [hints, setHints] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [intro, setIntro] = useState(false);
  const [diag, setDiag] = useState(false);
  const appActive = useRef(document.visibilityState === 'visible');
  const shown = useRef(visible);
  shown.current = visible;
  const engineRef = useRef<IsoEngine | null>(null);
  engineRef.current = engine;
  const actRef = useRef(act);
  actRef.current = act;
  const usingRef = useRef(using);
  usingRef.current = using;
  // VS-008: the header's area, and the touch on the scene in progress (did it pick something?)
  const title = useMemo(() => (source ? new RoomTitle(source) : null), [source]);
  const gesture = useRef<{ x: number; y: number; picked: boolean; moved: boolean } | null>(null);
  const releaseTitle = () => title && setArea(title.release());

  // the source is made once, from the first loaded state; later progress updates it in place
  useEffect(() => {
    if (!state || source) return;
    setSource(new ChapterSource(chapter, state));
    if (!state.seen.length && state.status === 'active') setIntro(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, attempt]);

  // progress → picture: rebuild the rooms that changed, let the fog lift from newly opened ones
  const started = useRef(false);
  useEffect(() => {
    if (!state || !source) return;
    for (const c of source.update(state)) engine?.invalidate(c.x, c.y);
    // restarted from Profile: back to the first room, with the opening lines
    if (started.current && !state.seen.length && !state.solved.length) {
      releaseTitle();
      engine?.goTo(home.x, home.y);
      setIntro(true);
    }
    started.current = state.seen.length > 0 || state.solved.length > 0;
  }, [state, source, engine]);

  useEffect(
    () =>
      onAppActive((a) => {
        appActive.current = a;
        engine?.setPaused(!(a && shown.current));
      }),
    [engine],
  );
  useEffect(() => {
    engine?.setPaused(!(visible && appActive.current));
    if (!visible) setInspect(null);
  }, [engine, visible]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  /** One line about what an action brought, for the toast and the sheet. */
  const gained = (r: Result) =>
    gainedLines(content, r).map((l) =>
      'title' in l
        ? fill(l.kind === 'item' ? s.gainedItem : l.kind === 'collectible' ? s.gainedCollectible : s.areaOpened, { x: ct(l.title) })
        : l.kind === 'symbol' ? s.gainedSymbol : l.kind === 'doc' ? s.gainedDoc : s.gainedNote,
    );

  /** Reads a thing: its page, with what it looks like above the text. */
  const read = async (it: Interaction) => {
    const r = await actRef.current({ type: 'activate', iid: it.iid });
    setInspect(null);
    setDoc({ id: it.doc!, lead: interactionText(content, r.state, it.iid)?.text ?? it.text });
    if (r.gained.clues.length) setToast(gained(r).join(' '));
  };

  const options = useMemo<IsoOptions>(
    () => ({
      interactive: true,
      start: source ? startRoom(source, authority.lastRoom(), home) : home,
      visitLayer: false,
      tapToPick: true,
      tapTolerance: TAP_TOLERANCE,
      onCell: ({ x, y }) => {
        if (title) setArea(title.camera(x, y));
        // only an open room is saved (D-5)
        if (source && openAreaAt(source, x, y)) authority.rememberRoom({ x, y });
      },
      onPick: ({ x, y, ids, sx, sy }) => {
        tapHaptic();
        const held = usingRef.current;
        const pick = actionForPick(source?.get(x, y), ids, held);
        if (!pick) {
          setToast(s.nothingHere);
          return;
        }
        const { iid, action } = pick;
        // the header names the object's room, even if the glide to it ends over a neighbour (P-2)
        if (gesture.current) gesture.current.picked = true;
        if (title) setArea(title.picked(x, y));
        engineRef.current?.focus(sx, sy);
        void actRef.current(action).then((r) => {
          if (held && r.outcome === 'no_effect') {
            setToast(r.text ? ct(r.text) : s.useNoEffect);
            return;
          }
          if (r.outcome === 'solved' || r.gained.clues.length || r.gained.collectibles.length) outcomeHaptic(r.outcome === 'solved' ? 'medium' : 'light');
          // the item did its job, or is no longer usable: leave use mode
          if (held && leavesUseMode(r.outcome)) setUsing(null);
          const it = content.interactions.find((i) => i.iid === iid);
          if (it && opensPage(content, action, r)) void read(it);
          else setInspect({ iid, result: r, found: foundText(content, action, r) });
        });
      },
    }),
    // the callbacks read the latest state through refs; the engine is built once per source
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [source],
  );

  const inter: Interaction | undefined = inspect ? content.interactions.find((i) => i.iid === inspect.iid) : undefined;
  const view = inspect && state ? inspectView(content, state, inspect.iid) : null;
  const nudge = !!state && lockNudge(content, state);
  const fits = inspect && state ? authority.usableOn(state, inspect.iid) : null;
  const heldItem = using ? content.items.find((i) => i.id === using) : undefined;

  const primary = async () => {
    if (!inter) return;
    tapHaptic();
    if (inter.puzzle) {
      setInspect(null);
      setLock(inter.puzzle);
      return;
    }
    if (inter.verb === 'read' && inter.doc) return read(inter);
    const r = await act({ type: 'activate', iid: inter.iid });
    if (r.outcome === 'solved') outcomeHaptic('medium');
    setInspect({ iid: inter.iid, result: r });
  };

  /** Uses the item the object waits for, straight from its sheet (the way through the inventory stays). */
  const useHere = async (item: string, iid: string) => {
    tapHaptic();
    const r = await act({ type: 'use', item, iid });
    if (r.outcome === 'solved') outcomeHaptic('medium');
    setInspect({ iid, result: r });
  };

  const verbLabel = !view?.verb ? null : view.verb === 'read' || view.verb === 'take' ? s[view.verb] : (s[LOCKS[view.verb].label] as string);
  const lockVerb = lock && content.interactions.find((i) => i.puzzle === lock)?.verb;
  const LockPanel = lockVerb && lockVerb !== 'read' && lockVerb !== 'take' ? LOCKS[lockVerb].Panel : null;

  return (
    <main
      className={visible ? 'm-explore' : 'm-explore m-away'}
      aria-hidden={!visible}
      // touches on the scene (not on the panels above it): a drag, or a tap that picks nothing, hands
      // the header back to the camera. The engine's own listeners on the canvas run first, so a
      // picking tap has already called onPick when its pointerup arrives here.
      onPointerDown={(e) => {
        gesture.current = e.target instanceof HTMLCanvasElement && e.isPrimary ? { x: e.clientX, y: e.clientY, picked: false, moved: false } : null;
      }}
      onPointerMove={(e) => {
        const g = gesture.current;
        if (!g || g.moved || Math.hypot(e.clientX - g.x, e.clientY - g.y) < TITLE_DRAG) return;
        g.moved = true;
        releaseTitle();
      }}
      onPointerUp={() => {
        if (gesture.current && !gesture.current.picked && !gesture.current.moved) releaseTitle();
        gesture.current = null;
      }}
    >
      {source && (
        <WorldCanvas
          key={attempt}
          source={source}
          options={options}
          className="m-canvas"
          onReady={(e) => {
            e.setPaused(!(appActive.current && shown.current));
            setEngine(e);
          }}
          onError={(e) => setError(`${s.errorEngine}: ${(e as Error)?.message ?? e}`)}
        />
      )}

      <header className="m-top m-chapter-top">
        <div className="m-top-title">
          <strong>{ct(content.title)}</strong>
          <span className="m-muted">{area ? ct(content.areas.find((a) => a.id === area)?.title) : chapterLabel(s, chapter)}</span>
        </div>
        <button className={nudge ? 'm-btn m-hint-btn m-pulse' : 'm-btn m-hint-btn'} aria-label={s.hint} onClick={() => (tapHaptic(), setHints(true))}>
          ⓘ <span>{s.hint}</span>
        </button>
      </header>

      {(!state || !engine) && !error && <div className="m-center m-muted">{s.loading}</div>}
      {error && (
        <div className="m-center m-error" role="alert">
          <p>{error}</p>
          <button
            className="m-btn"
            onClick={() => {
              setError(null);
              setEngine(null);
              setAttempt((n) => n + 1);
            }}
          >
            {s.retry}
          </button>
        </div>
      )}

      {diag && engine && <PerfOverlay engine={engine} />}

      <div className="m-tools">
        {heldItem && (
          <div className="m-using" role="status">
            <span>{fill(s.useMode, { x: ct(heldItem.title) })}</span>
            <button className="m-btn" onClick={() => setUsing(null)}>
              {s.cancel}
            </button>
          </div>
        )}
        {nudge && !heldItem && <p className="m-nudge">{s.hintNudge}</p>}
        <div className="m-row">
          <button className="m-btn m-icon" aria-label={t.zoomOut} disabled={!engine} onClick={() => engine?.stepZoom(-1)}>
            −
          </button>
          <button className="m-btn m-icon" aria-label={t.zoomIn} disabled={!engine} onClick={() => engine?.stepZoom(1)}>
            +
          </button>
          <button className="m-btn" aria-pressed={diag} onClick={() => setDiag((d) => !d)}>
            {s.diagnostics}
          </button>
        </div>
      </div>

      {toast && (
        <p className="m-toast" role="status">
          {toast}
        </p>
      )}

      {inspect && inter && view && (
        <BottomSheet title={ct(view.title)} closeLabel={s.close} onClose={() => setInspect(null)}>
          {inspect.found && <p>{ct(inspect.found)}</p>}
          <p>{ct(view.text)}</p>
          {view.symbols && <SymbolRow ids={view.symbols} arrows />}
          {view.code && <CodeRow code={view.code} />}
          {view.colours && <ColourStack ids={view.colours} />}
          {inspect.result &&
            gained(inspect.result).map((l) => (
              <p key={l} className="m-note">
                {l}
              </p>
            ))}
          {(fits || verbLabel) && (
            <div className="m-row m-sheet-actions">
              {fits && (
                <button className="m-btn m-btn-primary" onClick={() => void useHere(fits, inter.iid)}>
                  {fill(s.useItem, { x: ct(content.items.find((i) => i.id === fits)?.title) })}
                </button>
              )}
              {verbLabel && (
                <button className="m-btn m-btn-primary" onClick={() => void primary()}>
                  {verbLabel}
                </button>
              )}
            </div>
          )}
        </BottomSheet>
      )}

      {doc && <DocumentView s={s} doc={doc.id} lead={ct(doc.lead)} onClose={() => setDoc(null)} />}
      {lock && LockPanel && (
        <LockPanel
          s={s}
          puzzle={lock}
          onClose={() => setLock(null)}
          onOpened={(r) => {
            setLock(null);
            // the lock opened a room: say so and go there
            const opened = content.areas.find((a) => r.gained.areas.includes(a.id));
            if (!opened) return;
            setToast(fill(s.areaOpened, { x: ct(opened.title) }));
            releaseTitle();
            engine?.glideTo(opened.cell.x, opened.cell.y);
          }}
        />
      )}
      {hints && <HintSheet s={s} onClose={() => setHints(false)} />}
      {intro && <Intro s={s} onStart={() => setIntro(false)} />}
      {justCompleted && state && (
        <ChapterEnd
          s={s}
          state={state}
          onClose={dismissCompleted}
          onRecords={() => {
            dismissCompleted();
            onRecords();
          }}
        />
      )}
    </main>
  );
}

export function SymbolRow({ ids, arrows = false }: { ids: string[]; arrows?: boolean }) {
  const { chapter, ct } = useChapter();
  return (
    <div className="m-symbols">
      {ids.map((id, k) => (
        <span key={id + k} className="m-symbol">
          {arrows && k > 0 && <span className="m-arrow">→</span>}
          <span className="m-symbol-box">
            <Glyph id={id} label={ct(`${chapter.key}.symbol.${id}`)} />
            <small>{ct(`${chapter.key}.symbol.${id}`)}</small>
          </span>
        </span>
      ))}
    </div>
  );
}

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

/** A number as it is written on something found (e.g. a catalogue card), one box per digit. */
export function CodeRow({ code }: { code: string }) {
  return (
    <div className="m-symbols m-code-row" aria-label={code.split('').join(' ')}>
      {code.split('').map((d, k) => (
        <span key={k} className="m-symbol-box m-digit">
          {d}
        </span>
      ))}
    </div>
  );
}
