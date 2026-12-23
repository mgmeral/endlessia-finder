/**
 * Mobile build (Capacitor): mobile.html -> src/mobile/main.tsx, written to dist-mobile/.
 *
 * Kept apart from vite.config.ts on purpose: the web build (dist/, served by the Worker's static
 * assets, see wrangler.toml) is not touched by anything here.
 *
 *   npm run build:mobile       production: API https://endlessia.fun (VITE_API_BASE overrides it),
 *                              debug-only guest exploration compiled out
 *   npm run build:mobile:dev   development build for a native debug run: needs ENDLESSIA_DEV_API_BASE
 *                              (a non-production API origin); guest exploration enabled against it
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

/** Hosts of the live Worker: a development build must never create guests there. */
const PRODUCTION_HOSTS = ['endlessia.fun', 'endlessia.metehanmeral.workers.dev'];
const DEV_PROXY_TARGET = 'http://localhost:3001';

/** API origin baked into the bundle, and whether the debug-only guest exploration is compiled in. */
function apiSetup(command: 'build' | 'serve', mode: string): { apiBase: string; guest: boolean } {
  if (command === 'serve') return { apiBase: '', guest: mode !== 'production' }; // same origin -> DEV_PROXY_TARGET
  if (mode === 'production') return { apiBase: process.env.VITE_API_BASE ?? 'https://endlessia.fun', guest: false };
  // any other build mode is a development build: no silent fallback to the live API
  const dev = process.env.ENDLESSIA_DEV_API_BASE?.trim().replace(/\/$/, '');
  if (!dev) throw new Error(`[mobile] a '${mode}' build needs ENDLESSIA_DEV_API_BASE (the development API origin); it never falls back to https://endlessia.fun`);
  let host: string;
  try {
    host = new URL(dev).hostname;
  } catch {
    throw new Error(`[mobile] ENDLESSIA_DEV_API_BASE is not a URL: ${dev}`);
  }
  if (PRODUCTION_HOSTS.includes(host)) throw new Error(`[mobile] ENDLESSIA_DEV_API_BASE points at the live API (${host}); development builds may create guest accounts`);
  return { apiBase: dev, guest: true };
}

export default defineConfig(({ command, mode }) => {
  const { apiBase, guest } = apiSetup(command, mode);
  return {
    plugins: [react(), mobileIndex()],
    // nothing in public/ belongs in the app: _headers and assets/ are for the Worker's static site,
    // and the WebView needs no favicon (the app icons are in android/ and ios/)
    publicDir: false,
    define: {
      'import.meta.env.VITE_ENDLESSIA_API_BASE': JSON.stringify(apiBase),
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
