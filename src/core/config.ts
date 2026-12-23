/**
 * Where the API lives. The one place every /api and /auth request takes its address from.
 *
 *   web (vite.config.ts)            ''  -> same-origin relative URLs, exactly as before
 *   mobile (vite.mobile.config.ts)  no server (HAS_API false) unless VITE_API_BASE names one
 */
export const API_BASE: string = (import.meta.env.VITE_ENDLESSIA_API_BASE ?? '').replace(/\/$/, '');

/** False in a mobile build without a server: nothing may call the API, and what needs it is not shown. */
export const HAS_API: boolean = import.meta.env.VITE_ENDLESSIA_HAS_API !== 'false';

/** Absolute (mobile) or relative (web) address of an API path such as '/api/world/preview'. */
export const apiUrl = (path: string) => API_BASE + path;
