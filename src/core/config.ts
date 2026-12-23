/**
 * Where the API lives. The one place every /api and /auth request takes its address from.
 *
 *   web (vite.config.ts)            ''  -> same-origin relative URLs, exactly as before
 *   mobile (vite.mobile.config.ts)  the production Worker, https://endlessia.fun (VITE_API_BASE overrides it)
 */
export const API_BASE: string = (import.meta.env.VITE_ENDLESSIA_API_BASE ?? '').replace(/\/$/, '');

/** Absolute (mobile) or relative (web) address of an API path such as '/api/world/preview'. */
export const apiUrl = (path: string) => API_BASE + path;
