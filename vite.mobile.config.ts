/**
 * Mobile build (Capacitor): mobile.html -> src/mobile/main.tsx, written to dist-mobile/.
 *
 * Kept apart from vite.config.ts on purpose: the web build (dist/, served by the Worker's static
 * assets, see wrangler.toml) is not touched by anything here.
 *
 *   npm run build:mobile       production: no server, the app sends nothing anywhere and what needs a
 *                              server is compiled out (VITE_API_BASE=<our own API origin> brings it
 *                              back); debug-only guest exploration compiled out
 *   npm run build:mobile:dev   development build for a native debug run: needs ENDLESSIA_DEV_API_BASE
 *                              (a development API origin); guest exploration enabled against it
 *   npm run dev:mobile         http://localhost:5174/mobile.html, API through the proxy below
 *                              (the local Express server), guest exploration enabled
 */
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Capacitor loads index.html from webDir; the mobile page is authored as mobile.html. */
const mobileIndex = (): Plugin => ({
  name: 'mobile-index-html',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const page = bundle['mobile.html'];
    if (page) page.fileName = 'index.html';
  },
});

/** The original project's servers (and everything under them): no build of ours may talk to them. */
const FOREIGN_HOSTS = ['endlessia.fun', 'metehanmeral.workers.dev'];
const DEV_PROXY_TARGET = 'http://localhost:3001';

/** API origin baked into the bundle, if there is one, and whether the debug-only guest exploration is compiled in. */
function apiSetup(command: 'build' | 'serve', mode: string): { apiBase: string; hasApi: boolean; guest: boolean } {
  if (command === 'serve') return { apiBase: '', hasApi: true, guest: mode !== 'production' }; // same origin -> DEV_PROXY_TARGET
  // any build mode but production is a development build, which exists only to be tried against an API
  const production = mode === 'production';
  const name = production ? 'VITE_API_BASE' : 'ENDLESSIA_DEV_API_BASE';
  const base = process.env[name]?.trim().replace(/\/$/, '');
  if (!base) {
    if (production) return { apiBase: '', hasApi: false, guest: false };
    throw new Error(`[mobile] a '${mode}' build needs ${name} (the development API origin)`);
  }
  let host: string;
  try {
    host = new URL(base).hostname;
  } catch {
    throw new Error(`[mobile] ${name} is not a URL: ${base}`);
  }
  if (FOREIGN_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) throw new Error(`[mobile] ${name} points at a server that is not ours (${host})`);
  return { apiBase: base, hasApi: true, guest: !production };
}

export default defineConfig(({ command, mode }) => {
  const { apiBase, hasApi, guest } = apiSetup(command, mode);
  return {
    plugins: [react(), mobileIndex()],
    // nothing in public/ belongs in the app: _headers and assets/ are for the Worker's static site,
    // and the WebView needs no favicon (the app icons are in android/ and ios/)
    publicDir: false,
    define: {
      'import.meta.env.VITE_ENDLESSIA_API_BASE': JSON.stringify(apiBase),
      'import.meta.env.VITE_ENDLESSIA_HAS_API': JSON.stringify(hasApi ? 'true' : 'false'),
      'import.meta.env.VITE_ENDLESSIA_MOBILE_GUEST': JSON.stringify(guest ? 'true' : 'false'),
    },
    build: {
      outDir: 'dist-mobile',
      emptyOutDir: true,
      rollupOptions: { input: 'mobile.html' },
    },
    server: {
      port: 5174,
      strictPort: true,
      proxy: {
        '/api': DEV_PROXY_TARGET,
        '/auth': DEV_PROXY_TARGET,
      },
    },
  };
});
