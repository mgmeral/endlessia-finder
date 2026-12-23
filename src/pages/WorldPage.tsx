import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { countryOf, isMapLandmark, mapCellOf, mapsUrl, placeOf, type IsoCell, type Landmark, type Story, type WorldMode } from '../../shared/world';
import { WEATHER_ICON, type Weather } from '../iso/visit';
import { getMe, getTopScores, logout, resetMap, submitScore, type Me, type ScoreRow } from '../api';
import { APP } from '../appConfig';
import { ApiWorldSource, MapWorldSource } from '../engine/sources';
import { GameSource, SIDE_ARROW } from '../engine/game';
import { NameDialog, ScorePanel, StartOverlay, Toasts, clock, type Toast } from './GameHud';
import type { IsoEngine } from '../iso/IsoEngine';
import { fill, lang, useT } from '../i18n';
import { WorldCanvas } from './WorldCanvas';

/** A fresh key per game source, so New game builds a fresh engine. */
const gameKeys = new WeakMap<object, number>();
let gameKeyNext = 0;
const gameKey = (g: object) => {
  if (!gameKeys.has(g)) gameKeys.set(g, ++gameKeyNext);
  return gameKeys.get(g)!;
};

/** The three ways to play: the endless world, the world map and the hidden-object game. */
type PageMode = WorldMode | 'game';
const PATH: Record<PageMode, string> = { endless: '/world', map: '/map', game: '/game' };
const ICON: Record<PageMode, string> = { endless: '∞', map: '🌍', game: '🎮' };

interface CellInfo {
  x: number;
  y: number;
  cell?: IsoCell;
  explored: number;
  /** Rolled per visit on the client: a fresh message and, outdoors, the weather. */
  story?: Story;
  weather?: Weather | null;
}

const MINI_R = 6; // cells shown around the current one

const lmName = (l: Landmark) => (lang === 'tr' ? l.tr : l.en);

/** Country names in the page language, from the browser's own CLDR data (no translation table). */
let regionNames: Intl.DisplayNames | null | undefined;
function countryName(cc: string): string {
  if (regionNames === undefined) {
    try {
      regionNames = new Intl.DisplayNames([lang], { type: 'region' });
    } catch {
      regionNames = null;
    }
  }
  return regionNames?.of(cc) ?? cc;
}

/**
 * Photo of a landmark: the page-summary thumbnail from English Wikipedia, fetched on demand. Some
 * articles lead with a logo, a map or a flag instead of a photo (Eiffel Tower, Petronas Towers,
 * Maldives...); then the first real photograph on the page is used instead.
 */
const NOT_A_PHOTO = /logo|map|flag_of|locator|coat_of_arms|emblem|seal_of|bases_at|diagram|plan_of|\.svg/i;
const WIKI_API = 'https://en.wikipedia.org/api/rest_v1/page';
const photoCache = new Map<string, Promise<string | null>>();
function firstPagePhoto(wiki: string): Promise<string | null> {
  return fetch(`${WIKI_API}/media-list/${encodeURIComponent(wiki)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { items?: { type?: string; title?: string; srcset?: { src: string }[] }[] } | null) => {
      const it = j?.items?.find((m) => m.type === 'image' && /\.jpe?g$/i.test(m.title ?? '') && !NOT_A_PHOTO.test(m.title ?? '') && m.srcset?.length);
      const src = it?.srcset?.[0]?.src;
      return src ? (src.startsWith('//') ? `https:${src}` : src) : null;
    })
    .catch(() => null);
}
function landmarkPhoto(l: Landmark): Promise<string | null> {
  let hit = photoCache.get(l.wiki);
  if (!hit) {
    hit = fetch(`${WIKI_API}/summary/${encodeURIComponent(l.wiki)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { thumbnail?: { source: string } } | null) => j?.thumbnail?.source ?? null)
      .then((src) => (src && !NOT_A_PHOTO.test(decodeURIComponent(src).split('?')[0]) ? src : firstPagePhoto(l.wiki).then((p) => p ?? src)))
      .catch(() => null);
    photoCache.set(l.wiki, hit);
    void hit.then((v) => v === null && photoCache.delete(l.wiki));
  }
  return hit;
}

function LandmarkPopup({ l, at, onClose }: { l: Landmark; at: { sx: number; sy: number }; onClose: () => void }) {
  const t = useT();
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    let alive = true;
    setPhoto(undefined);
    setBroken(false);
    void landmarkPhoto(l).then((p) => alive && setPhoto(p));
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => {
      alive = false;
      window.removeEventListener('keydown', key);
    };
  }, [l, onClose]);
  // keep the card on screen, next to the point that was pressed
  const W = 300;
  const left = Math.max(12, Math.min(at.sx + 16, window.innerWidth - W - 12));
  const top = Math.max(76, Math.min(at.sy - 60, window.innerHeight - 360));
  return (
    <div className="lm-backdrop" onPointerDown={onClose} onContextMenu={(e) => e.preventDefault()}>
      <section className="lm-pop" style={{ left, top, width: W }} onPointerDown={(e) => e.stopPropagation()} role="dialog" aria-label={lmName(l)}>
        <button className="lm-close" onClick={onClose} aria-label={t.close}>
          ×
        </button>
        <div className="lm-photo">
          {photo === undefined ? (
            <span className="lm-spin" />
          ) : photo && !broken ? (
            <img src={photo} alt={lmName(l)} referrerPolicy="no-referrer" onError={() => setBroken(true)} />
          ) : (
            <span className="lm-nophoto">{t.noPhoto}</span>
          )}
        </div>
        <h2>{lmName(l)}</h2>
        {lang !== 'en' && l.en !== lmName(l) && <p className="lm-sub">{l.en}</p>}
        {countryOf(l).length > 0 && (
          <p className="lm-country">
            {countryOf(l).map((cc) => (
              <span key={cc}>
                <img
                  src={`https://flagcdn.com/20x15/${cc.toLowerCase()}.png`}
                  srcSet={`https://flagcdn.com/40x30/${cc.toLowerCase()}.png 2x`}
                  width={20}
                  height={15}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
                {countryName(cc)}
              </span>
            ))}
          </p>
        )}
        <a className="lm-maps" href={mapsUrl(l)} target="_blank" rel="noopener noreferrer">
          {t.openMaps} ↗
        </a>
      </section>
    </div>
  );
}

/**
 * World map minimap, north up: real places in gold, rooms visited this time in green. Room (x, y)
 * is at east = x - y, south = x + y, the same layout the world is drawn in.
 */
function MapMinimap({ source, info }: { source: MapWorldSource; info: CellInfo }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const R = 9;
    const ew = 5; // px per east unit
    const sh = 3; // px per south unit
    c.width = 2 * R * ew + 2 * ew;
    c.height = 2 * R * sh + 2 * sh;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let dy = -R; dy <= R; dy++)
      for (let dx = -R; dx <= R; dx++) {
        const e = dx - dy;
        const s = dx + dy;
        if (Math.abs(e) > R || Math.abs(s) > R) continue;
        const x = info.x + dx;
        const y = info.y + dy;
        const px = c.width / 2 + e * ew - ew;
        const py = c.height / 2 + s * sh - sh;
        // rooms walked through this visit fill their cell; real places are small gold dots on top
        ctx.fillStyle = source.hasVisited(x, y) ? 'rgba(94,230,200,0.75)' : 'rgba(255,255,255,0.08)';
        ctx.fillRect(px + 1, py + 0.5, 2 * ew - 2, 2 * sh - 1);
        if (isMapLandmark(x, y)) {
          ctx.fillStyle = '#ffcf6b';
          ctx.fillRect(px + ew - 1.5, py + sh - 1.5, 3, 3);
        }
      }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(c.width / 2 - ew + 0.5, c.height / 2 - sh, 2 * ew - 1, 2 * sh);
  }, [source, info]);
  return <canvas ref={ref} className="minimap" aria-hidden="true" />;
}

function Minimap({ source, info }: { source: ApiWorldSource | GameSource; info: CellInfo }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const n = MINI_R * 2 + 1;
    const cw = 10;
    const ch = 6;
    c.width = n * cw;
    c.height = n * ch;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = info.x - MINI_R + i;
        const y = info.y - MINI_R + j;
        if (source.isExplored(x, y)) {
          ctx.fillStyle = '#5ee6c8';
          ctx.fillRect(i * cw + 1, j * ch + 1, cw - 2, ch - 2);
        } else if (source.canEnter(x, y)) {
          ctx.strokeStyle = 'rgba(94,230,200,0.45)';
          ctx.strokeRect(i * cw + 1.5, j * ch + 1.5, cw - 3, ch - 3);
        }
      }
    ctx.fillStyle = '#ffcf6b';
    ctx.fillRect(MINI_R * cw + 2, MINI_R * ch + 2, cw - 4, ch - 4);
  }, [source, info]);
  return <canvas ref={ref} className="minimap" aria-hidden="true" />;
}

/** A small in-page yes / cancel dialog (instead of the browser's confirm box). */
function ConfirmDialog({ text, yes, no, onYes, onNo }: { text: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  const [busy, setBusy] = useState(false);
  const noRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    noRef.current?.focus(); // the safe answer is the default
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onNo();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onNo]);
  return (
    <div className="confirm-backdrop" onPointerDown={onNo}>
      <section className="confirm" role="alertdialog" aria-modal="true" aria-label={text} onPointerDown={(e) => e.stopPropagation()}>
        <p>{text}</p>
        <div className="confirm-actions">
          <button ref={noRef} className="confirm-no" onClick={onNo} disabled={busy}>{no}</button>
          <button
            className="confirm-yes"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              onYes();
            }}
          >
            {yes}
          </button>
        </div>
      </section>
    </div>
  );
}

/** Closes a dropdown on a click outside it or on Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('pointerdown', away);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', key);
    };
  }, [open, close]);
  return ref;
}

/**
 * Next to the user menu: Endless mode (/world), World mode (/map) and Game mode (/game). Leaving a
 * game that is running finishes it first (so a top-10 run can still be saved). Maps are never reset
 * by switching; that is the user's own choice in the user menu.
 */
function ModeMenu({ mode, beforeLeave }: { mode: PageMode; beforeLeave?: () => Promise<void> }) {
  const t = useT();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const label: Record<PageMode, string> = { endless: t.endlessMap, map: t.worldMap, game: t.gameMode };
  const go = (m: PageMode) => async () => {
    setOpen(false);
    if (m === mode) return;
    await beforeLeave?.();
    nav(PATH[m]);
  };
  return (
    <div className="hud-card hud-user hud-mode" ref={ref}>
      <button className="hud-username" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="hud-mode-icon" aria-hidden="true">{ICON[mode]}</span>
        <span className="hud-name">{label[mode]}</span>
        <span className="hud-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="hud-menu" role="menu">
          {(['endless', 'map', 'game'] as const).map((m) => (
            <button key={m} role="menuitemradio" aria-checked={mode === m} className={mode === m ? 'on' : ''} onClick={go(m)}>
              {ICON[m]} {label[m]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The user's name in the top right; a click opens sign out, back to the start and (endless map only) map reset. */
function UserMenu({ name, guest, homeLabel, onHome, onReset, onLogout }: { name: string; guest?: boolean; homeLabel: string; onHome: () => void; onReset?: () => void; onLogout: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);
  const pick = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };
  return (
    <div className="hud-card hud-user" ref={ref}>
      <button className="hud-username" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="hud-avatar" aria-hidden="true">{name.trim().charAt(0).toUpperCase() || '?'}</span>
        <span className="hud-name">{name}</span>
        <span className="hud-caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="hud-menu" role="menu">
          <button role="menuitem" onClick={pick(onHome)}>{homeLabel}</button>
          {onReset && <button role="menuitem" onClick={pick(onReset)}>{t.resetMap}</button>}
          <hr />
          {guest && (
            <>
              <a role="menuitem" className="hud-menu-link" href="/auth/google">{t.signIn}</a>
              <p className="hud-menu-note">{t.guestNote}</p>
            </>
          )}
          <button role="menuitem" onClick={pick(onLogout)}>{t.logout}</button>
          <a role="menuitem" className="hud-menu-link hud-menu-danger" href="/account/delete">{t.deleteMenu}</a>
        </div>
      )}
    </div>
  );
}

export function WorldPage({ mode = 'endless' }: { mode?: PageMode }) {
  const t = useT();
  const nav = useNavigate();
  const [me, setMe] = useState<Me | null>(null);
  const [source, setSource] = useState<ApiWorldSource | MapWorldSource | GameSource | null>(null);
  const game = source instanceof GameSource ? source : null;
  const [, setTick] = useState(0); // game mode: re-render the clock and score
  const [scoreOpen, setScoreOpen] = useState(false);
  const [top, setTop] = useState<ScoreRow[] | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [askName, setAskName] = useState<{ score: number; done: () => void } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const infoRef = useRef<CellInfo | null>(null);
  const [info, setInfo] = useState<CellInfo | null>(null);
  const [zoom, setZoom] = useState(1);
  const [hint, setHint] = useState(true);
  const [popup, setPopup] = useState<{ l: Landmark; sx: number; sy: number } | null>(null);
  const engineRef = useRef<IsoEngine | null>(null);
  // the size of the top bar's parts, so the story box and the score list keep clear of them
  const mainRef = useRef<HTMLElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const placeRef = useRef<HTMLDivElement | null>(null);
  const measureHud = useCallback(() => {
    const el = rightRef.current;
    const place = placeRef.current;
    const main = mainRef.current;
    if (!el || !place || !main) return;
    // the story box may reach right up to the rightmost button of the top row, never under it
    const cards = [...el.querySelectorAll<HTMLElement>(':scope > .hud-card, :scope > .game-bar > .hud-card')].map((c) => c.getBoundingClientRect());
    const top = Math.min(...cards.map((r) => r.top));
    const last = cards.filter((r) => r.top - top < 4).sort((a, b) => b.right - a.right)[0];
    const m = main.getBoundingClientRect();
    main.style.setProperty('--hud-name-w', `${Math.round(m.right - (last ?? el.getBoundingClientRect()).left)}px`);
    main.style.setProperty('--hud-right-h', `${el.offsetHeight}px`);
    main.style.setProperty('--hud-place-h', `${place.offsetHeight}px`);
  }, []);
  useLayoutEffect(measureHud); // every render: buttons come and go with the game's state and the mode
  useEffect(() => {
    const ro = new ResizeObserver(measureHud);
    if (rightRef.current) ro.observe(rightRef.current);
    if (placeRef.current) ro.observe(placeRef.current);
    return () => ro.disconnect();
  }, [measureHud]);
  const [askReset, setAskReset] = useState(false);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const u = await getMe();
      if (!alive) return;
      if (!u) return nav('/', { replace: true });
      setMe(u);
      const s = mode === 'game' ? new GameSource() : mode === 'map' ? new MapWorldSource() : new ApiWorldSource();
      s.onUnauthorized = () => nav('/', { replace: true });
      await s.init();
      if (alive) setSource(s);
    })();
    const timer = setTimeout(() => setHint(false), 9000);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [nav, mode]);

  const onCell = useCallback((i: CellInfo) => {
    infoRef.current = i;
    setInfo(i);
  }, []);

  // ---- game mode (played on the server; this side reports clicks and shows the answers)
  const toast = useCallback((text: string, sx: number, sy: number, kind: Toast['kind']) => {
    const id = Math.random();
    setToasts((l) => [...l.slice(-4), { id, text, sx, sy, kind }]);
    setTimeout(() => setToasts((l) => l.filter((m) => m.id !== id)), 1400);
  }, []);
  const onPick = useCallback(
    async (p: { x: number; y: number; ids: string[]; floor: { i: number; j: number }; sx: number; sy: number }) => {
      const g = source instanceof GameSource ? source : null;
      if (!g || !g.started || g.finished) return;
      const r = await g.pick(p.x, p.y, p.ids, p.floor);
      if (!r) return;
      if (r.kind === 'found') {
        engineRef.current?.flash(p.x, p.y, r.id, r.spot);
        toast(`${SIDE_ARROW[r.side]} ${t.gameFound}`, p.sx, p.sy, 'good');
      } else if (r.kind === 'miss') toast(`✗ ${t.gameMiss}`, p.sx, p.sy, 'bad');
      else if (r.kind === 'none') toast(t.gameNoneLeft, p.sx, p.sy, 'info');
      setTick((n) => n + 1);
    },
    [source, toast, t],
  );
  const loadTop = useCallback(async () => {
    setTop(null);
    setTop((await getTopScores()) ?? []);
  }, []);
  // the clock stops while the page is hidden or closed; hints after a long search
  useEffect(() => {
    if (!game) return;
    let asking = false;
    let hinted = -1e9;
    const timer = window.setInterval(() => {
      if (!game.started || game.finished || document.hidden) return;
      const here = infoRef.current;
      if (here && !asking && game.seconds - game.lastFindAt > 25 && game.seconds - hinted > 6) {
        asking = true;
        hinted = game.seconds;
        void game.hint(here.x, here.y).then((h) => {
          asking = false;
          if (h) engineRef.current?.flash(here.x, here.y, h.id, h.spot);
        });
      }
      setTick((n) => n + 1);
    }, 250);
    const vis = () => (document.hidden ? game.pause() : void game.resume().then(() => setTick((n) => n + 1)));
    const gone = () => game.pause();
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', gone);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', gone);
    };
  }, [game]);
  /** Stop the clock; a top-10 run asks for a name and is saved; then the score list opens. */
  const finishGame = useCallback(async () => {
    if (!game || !game.started || game.finished) return;
    const list = await game.finish();
    setTick((n) => n + 1);
    const score = game.score;
    const fits = score > 0 && (list.length < 10 || score > list[list.length - 1].score);
    if (fits) {
      await new Promise<void>((done) => setAskName({ score, done }));
    } else {
      setTop(list);
      setRank(null);
    }
    setScoreOpen(true);
  }, [game]);
  const saveName = useCallback(
    async (name: string) => {
      if (!game || !askName) return;
      const r = await submitScore(name);
      if (r) {
        setTop(r.top);
        setRank(r.rank <= 10 ? r.rank : null);
      } else await loadTop();
      const done = askName.done;
      setAskName(null);
      done();
    },
    [game, askName, loadTop],
  );
  const skipName = useCallback(() => {
    if (!askName) return;
    const done = askName.done;
    setAskName(null);
    void loadTop();
    done();
  }, [askName, loadTop]);
  /** New game: a fresh engine on the reset map, waiting at the Start button again. */
  const newGame = useCallback(() => {
    if (!game) return;
    const s = new GameSource();
    s.onUnauthorized = () => nav('/', { replace: true });
    setScoreOpen(false);
    setRank(null);
    setInfo(null);
    setSource(s);
  }, [game, nav]);
  const onInspect = useCallback((i: { cell: IsoCell; sx: number; sy: number }) => {
    const l = placeOf(i.cell);
    if (l) setPopup({ l, sx: i.sx, sy: i.sy });
  }, []);
  const closePopup = useCallback(() => setPopup(null), []);
  const options = useMemo(
    () => (source ? { interactive: true, start: source.start, onCell, onZoom: setZoom, onInspect, game: mode === 'game', onPick } : null),
    [source, onCell, onInspect, mode, onPick],
  );

  const cell = info?.cell;
  const here = placeOf(cell);
  const rooms = here ? lmName(here) : cell ? t.rooms[cell.room] : '';
  const st = info?.story ?? cell?.story;
  const story = st ? fill(t.stories[st.id] ?? '', { a: st.a, b: st.b }) : '';
  const weather = info?.weather;
  const zoomPct = Math.round(zoom * 100);

  return (
    <main className="world" ref={mainRef}>
      {source && options ? (
        <WorldCanvas key={game ? `g${gameKey(game)}` : 'w'} source={source} options={options} onReady={(e) => (engineRef.current = e)} />
      ) : (
        <div className="world-loading">{mode === 'map' && me ? t.mapLocating : t.loading}</div>
      )}

      <header className="hud-top">
        <div className="hud-card hud-place" ref={placeRef}>
          <span className="hud-brand">{APP.name}</span>
          {info && (
            <>
              <span className="hud-room">{rooms || '···'}</span>
              <span className="hud-meta">
                ({info.x}, {info.y})
                {weather && (
                  <span className="hud-weather">
                    {' · '}
                    {WEATHER_ICON[weather]} {t.weatherNames[weather]}
                  </span>
                )}
              </span>
              {here && <span className="hud-meta hud-lm">{t.landmarkHint}</span>}
            </>
          )}
        </div>
        {/* game mode: one row, Finish · Score · Mode · Name; other modes: Name above Mode */}
        <div className={game ? 'hud-right hud-row' : 'hud-right'} ref={rightRef}>
          {game ? (
            <>
        {game && (
          <div className="game-bar">
            {game.started && !game.finished && (
              <button className="hud-card game-finish-btn" onClick={() => void finishGame()}>
                ⏹ {t.gameFinish}
              </button>
            )}
            {game.finished && (
              <button className="hud-card game-finish-btn" onClick={newGame}>
                ↻ {t.gameNewGame}
              </button>
            )}
            <button
              className="hud-card game-score-btn"
              aria-expanded={scoreOpen}
              onClick={() => {
                if (!scoreOpen) void loadTop();
                setScoreOpen((o) => !o);
              }}
            >
              🏆 {t.gameScore}
            </button>
            {scoreOpen && (
              <ScorePanel
                top={top}
                you={{ score: game.score, rooms: game.rooms, seconds: game.seconds }}
                over={game.finished}
                rank={rank}
                onClose={() => setScoreOpen(false)}
              />
            )}
          </div>
        )}
        <ModeMenu mode={mode} beforeLeave={game ? finishGame : undefined} />
        <UserMenu
          name={me?.guest ? t.guestName : (me?.name ?? '')}
          guest={me?.guest}
          homeLabel={mode === 'map' ? t.goNearest : t.goHome}
          onHome={() => {
            if (!source) return;
            // on the world map "home" is the real place nearest to the visitor, not the reload spot
            const home = source instanceof MapWorldSource ? (mapCellOf(source.startKey) ?? source.start) : source.start;
            engineRef.current?.goTo(home.x, home.y);
          }}
          onReset={mode === 'game' ? undefined : () => setAskReset(true)}
          onLogout={async () => {
            await logout();
            nav('/', { replace: true });
          }}
        />
            </>
          ) : (
            <>
        <UserMenu
          name={me?.guest ? t.guestName : (me?.name ?? '')}
          guest={me?.guest}
          homeLabel={mode === 'map' ? t.goNearest : t.goHome}
          onHome={() => {
            if (!source) return;
            // on the world map "home" is the real place nearest to the visitor, not the reload spot
            const home = source instanceof MapWorldSource ? (mapCellOf(source.startKey) ?? source.start) : source.start;
            engineRef.current?.goTo(home.x, home.y);
          }}
          onReset={mode === 'game' ? undefined : () => setAskReset(true)}
          onLogout={async () => {
            await logout();
            nav('/', { replace: true });
          }}
        />
        <ModeMenu mode={mode} beforeLeave={game ? finishGame : undefined} />
            </>
          )}
        </div>
      </header>
      {askReset && (
        <ConfirmDialog
          text={t.resetConfirm}
          yes={t.resetYes}
          no={t.cancel}
          onNo={() => setAskReset(false)}
          onYes={async () => {
            // the world map has nothing stored on the server: forget the spot and the visited rooms
            if (mode === 'endless' && !(await resetMap())) return setAskReset(false);
            try {
              sessionStorage.removeItem(mode === 'map' ? 'endlessia:last:map' : 'endlessia:last');
            } catch {
              /* storage unavailable */
            }
            window.location.reload(); // the engine starts again from the start cell with an empty map
          }}
        />
      )}

      {story && (
        <aside className={here ? 'story story-lm' : 'story'} key={`${info?.x},${info?.y},${st?.id}`}>
          <p>{story}</p>
        </aside>
      )}

      <footer className="hud-bottom">
        <div className="hud-card hud-explore">
          {source && info && (source instanceof MapWorldSource ? <MapMinimap source={source} info={info} /> : source instanceof GameSource ? <Minimap source={source} info={info} /> : <Minimap source={source} info={info} />)}
          {game ? (
            <div className="game-stats">
              <strong>{game.score.toLocaleString()}</strong>
              <span>
                {game.rooms} {t.gameRooms} · {clock(game.seconds)}
              </span>
            </div>
          ) : (
            <div>
              <strong>{info?.explored ?? 1}</strong>
              <span>{mode === 'map' ? t.visited : t.explored}</span>
              {mode === 'map' && (
                <span className="mini-legend">
                  <i /> {t.realPlaces}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="zoom" role="group" aria-label="Zoom">
          <button aria-label={t.zoomIn} onClick={() => engineRef.current?.zoomBy(1.35)} disabled={zoom >= 9.99}>
            +
          </button>
          <span>{zoomPct}%</span>
          <button aria-label={t.zoomOut} onClick={() => engineRef.current?.zoomBy(1 / 1.35)} disabled={zoom <= (engineRef.current?.minZoom() ?? 0) + 0.001}>
            −
          </button>
        </div>
      </footer>

      {/* the game is over: the map stays visible but softly blurred, so it doesn't look still running */}
      {game?.finished && <div className="game-over-veil" aria-hidden="true" />}

      {popup && <LandmarkPopup l={popup.l} at={popup} onClose={closePopup} />}

      {game && source && !game.started && !game.finished && (
        <StartOverlay
          onStart={async () => {
            setHint(false);
            if (await game.begin()) {
              engineRef.current?.goTo(game.start.x, game.start.y); // every game starts in a different room
              setTick((n) => n + 1);
            }
          }}
        />
      )}
      {askName && game && <NameDialog score={askName.score} initial={me?.guest ? '' : (me?.name ?? '')} onSave={saveName} onSkip={skipName} />}
      <Toasts list={toasts} />

      {hint && (
        <div className="hint" onClick={() => setHint(false)}>
          <p>{t.help}</p>
          <p className="hint-sub">{mode === 'map' ? t.mapHint : t.fogHint}</p>
        </div>
      )}
    </main>
  );
}
