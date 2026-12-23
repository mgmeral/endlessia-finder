import { useEffect, useMemo, useRef, useState } from 'react';
import { logout, startAsGuest } from '../../api';
import { APP } from '../../appConfig';
import { ApiWorldSource, PreviewSource, type CellSource } from '../../engine/sources';
import { fill, useT } from '../../i18n';
import type { IsoEngine, IsoOptions } from '../../iso/IsoEngine';
import { WorldCanvas } from '../../pages/WorldCanvas';
import { BottomSheet } from '../components/BottomSheet';
import { PerfOverlay } from '../components/PerfOverlay';
import { GUEST_EXPLORATION } from '../devFeatures';
import { onAppActive } from '../lifecycle';
import { tapHaptic } from '../settings';
import type { MobileStrings } from '../strings';

type Mode = 'preview' | 'guest';

/** MOB-002.3: a tap this close (CSS px) to a small object still picks it. */
const TAP_TOLERANCE = 22;

/**
 * The MOB-001 world preview (since VS-006 opened from Profile; Explore shows Chapter 1): the existing engine, full screen, in portrait. The shell keeps it mounted while other
 * tabs are open (`visible` false), so coming back does not rebuild the world; it only stops drawing.
 *
 *  - preview: the public, read-only strip of the seed grid (GET /api/world/preview, no sign-in)
 *  - guest:   the existing guest flow (POST /auth/guest, then the normal exploration API).
 *             Debug builds only (GUEST_EXPLORATION): a production build has no way into it.
 *
 * A tap on an object glides the camera to it and opens the inspect sheet; a tap on nothing shows a
 * short note (04 §10). What an object is and what can be done with it comes with Chapter 1 (M4).
 */
export function ExploreScreen({ s, visible, onBack }: { s: MobileStrings; visible: boolean; onBack?: () => void }) {
  const t = useT();
  const [mode, setMode] = useState<Mode>('preview');
  const [attempt, setAttempt] = useState(0);
  const [source, setSource] = useState<{ src: CellSource; start: { x: number; y: number } } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [engine, setEngine] = useState<IsoEngine | null>(null);
  const [room, setRoom] = useState<{ x: number; y: number } | null>(null);
  const [diag, setDiag] = useState(false);
  const [inspect, setInspect] = useState<{ x: number; y: number } | null>(null);
  const [toast, setToast] = useState(false);
  const appActive = useRef(document.visibilityState === 'visible');
  const shown = useRef(visible);
  shown.current = visible;

  useEffect(() => {
    let cancelled = false;
    setSource(null);
    setEngine(null);
    setError(null);
    void (async () => {
      try {
        if (mode === 'guest' && GUEST_EXPLORATION) {
          if (!(await startAsGuest())) throw new Error(s.errorGuest);
          const w = new ApiWorldSource();
          w.onUnauthorized = () => !cancelled && setError(`${s.errorGuest} (401)`);
          await w.init(); // throws when the session cookie did not come back with the request
          if (!cancelled) setSource({ src: w, start: w.start });
        } else {
          const p = new PreviewSource();
          await p.load();
          if (!p.exploredCount()) throw new Error(s.errorPreview);
          if (!cancelled) setSource({ src: p, start: { x: 1, y: 0 } });
        }
      } catch (e) {
        if (!cancelled) setError(`${mode === 'preview' ? s.errorPreview : s.errorGuest}: ${(e as Error).message}`);
      }
    })();
    return () => {
      cancelled = true;
    };
    // the labels are fixed for the session; a new attempt or mode rebuilds the source
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, attempt]);

  // draw only while the app is in front and this tab is the one on screen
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
    const id = window.setTimeout(() => setToast(false), 1600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const engineRef = useRef<IsoEngine | null>(null);
  engineRef.current = engine;
  const options = useMemo<IsoOptions>(
    () => ({
      interactive: true,
      start: source?.start,
      onCell: ({ x, y }) => setRoom((r) => (r && r.x === x && r.y === y ? r : { x, y })),
      tapToPick: true,
      tapTolerance: TAP_TOLERANCE,
      onPick: ({ x, y, ids, sx, sy }) => {
        tapHaptic();
        if (!ids.length) {
          setToast(true);
          return;
        }
        engineRef.current?.focus(sx, sy);
        setToast(false);
        setInspect({ x, y });
      },
    }),
    [source],
  );

  const switchTo = (next: Mode) => {
    if (next === mode || (next === 'guest' && !GUEST_EXPLORATION)) return;
    if (mode === 'guest') void logout(); // a guest that leaves is deleted, as on the web
    setMode(next);
  };

  const cell = inspect ? source?.src.get(inspect.x, inspect.y) : undefined;
  const story = cell ? fill(t.stories[cell.story.id] ?? '', { a: cell.story.a, b: cell.story.b }) : '';

  return (
    // kept laid out while away (visibility, not display): the engine sizes itself to this element
    <main className={visible ? 'm-explore m-world' : 'm-explore m-world m-away'} aria-hidden={!visible}>
      {source && (
        <WorldCanvas
          key={`${mode}-${attempt}`}
          source={source.src}
          options={options}
          className="m-canvas"
          onReady={(e) => {
            e.setPaused(!(appActive.current && shown.current));
            setEngine(e);
          }}
          onError={(e) => setError(`${s.errorEngine}: ${(e as Error)?.message ?? e}`)}
        />
      )}

      <header className="m-top">
        {onBack && (
          <button className="m-btn" onClick={onBack}>
            ‹ {s.back}
          </button>
        )}
        <strong>{APP.name}</strong>
        <span className="m-muted">
          {mode === 'preview' ? s.preview : s.guest}
          {room ? ` · ${s.room} ${room.x}, ${room.y}` : ''}
        </span>
      </header>

      {(!source || !engine) && !error && <div className="m-center m-muted">{s.loading}</div>}
      {error && (
        <div className="m-center m-error" role="alert">
          <p>{error}</p>
          <button className="m-btn" onClick={() => setAttempt((n) => n + 1)}>
            {s.retry}
          </button>
        </div>
      )}

      {diag && engine && <PerfOverlay engine={engine} />}

      <div className="m-tools">
        {GUEST_EXPLORATION && (
          <div className="m-seg" role="tablist">
            <button className="m-btn" role="tab" aria-selected={mode === 'preview'} onClick={() => switchTo('preview')}>
              {s.preview}
            </button>
            <button className="m-btn" role="tab" aria-selected={mode === 'guest'} onClick={() => switchTo('guest')}>
              {s.guest}
            </button>
          </div>
        )}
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
          {s.nothingHere}
        </p>
      )}

      {inspect && cell && (
        <BottomSheet title={t.rooms[cell.room] ?? s.room} closeLabel={s.close} onClose={() => setInspect(null)}>
          {story && <p>{story}</p>}
          <p className="m-muted">{s.objectsSoon}</p>
        </BottomSheet>
      )}
    </main>
  );
}
