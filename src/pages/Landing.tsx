import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { forgetLastRoom, getConfig, getMe, startAsGuest } from '../api';
import { APP } from '../appConfig';
import { PreviewSource } from '../engine/sources';
import { roomCenter } from '../iso/IsoEngine';
import { useT } from '../i18n';
import { WorldCanvas } from './WorldCanvas';

function usePreviewSource() {
  return useMemo(() => {
    const s = new PreviewSource();
    void s.load();
    return s;
  }, []);
}

/** Landing teaser: drift slowly along the office row of the seed grid. */
const TEASER = { from: roomCenter(1, 0), to: roomCenter(6, 1), speed: 14 };

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function Landing() {
  const t = useT();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [cfg, setCfg] = useState<{ google: boolean; devLogin: boolean } | null>(null);
  const [starting, setStarting] = useState(false);
  const source = usePreviewSource();
  const options = useMemo(() => ({ interactive: false, autoPan: TEASER, start: { x: 1, y: 0 } }), []);

  useEffect(() => {
    // signed in: straight into the world; signed out (logged out or session expired): the next
    // sign-in starts at the start room again (explored rooms are kept on the server)
    void getMe().then((me) => (me ? nav('/world', { replace: true }) : forgetLastRoom()));
    void getConfig().then(setCfg);
  }, [nav]);

  const error = params.get('error');
  const errorText = error === 'denied' ? t.errDenied : error === 'config' ? t.configMissing : error ? t.errGoogle : null;

  return (
    <main className="landing">
      <WorldCanvas source={source} options={options} className="world-canvas teaser" />
      <div className="landing-shade" aria-hidden="true" />
      <section className="hero">
        <p className="eyebrow">
          <span className="eyebrow-dot" /> x ∞ · y ∞
        </p>
        <h1 className="logo" data-text={APP.name}>
          {APP.name}
        </h1>
        <p className="slogan">{APP.slogan}</p>
        <p className="lead">{t.lead}</p>
        <div className="actions">
          <a className="btn-google" href="/auth/google" aria-disabled={cfg?.google === false}>
            <GoogleMark />
            <span>{t.signIn}</span>
          </a>
          <button
            className="btn-guest"
            disabled={starting}
            onClick={async () => {
              setStarting(true);
              const next = await startAsGuest();
              if (next) nav(next, { replace: true });
              else setStarting(false);
            }}
          >
            {t.startGuest}
          </button>
          {cfg?.devLogin && (
            <a className="btn-ghost" href="/auth/dev">
              {t.devLogin}
            </a>
          )}
        </div>
        {errorText && (
          <p className="notice" role="alert">
            {errorText}
          </p>
        )}
        <p className="privacy">{t.privacy}</p>
      </section>
      <div className="compass" aria-hidden="true">
        <span>↑</span>
        <span>←</span>
        <span className="compass-core" />
        <span>→</span>
        <span>↓</span>
      </div>
    </main>
  );
}
