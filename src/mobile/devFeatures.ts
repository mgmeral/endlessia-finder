/**
 * Debug-only features of the mobile shell.
 *
 * Guest exploration (POST /auth/guest + the endless world) creates a guest account on whatever API
 * the app talks to, and the endless world is not part of the mobile MVP (ADR-011). It exists only
 * for local testing: vite.mobile.config.ts turns it on for the dev server and for development
 * builds pointed at a non-production API, and a production build compiles it out because MODE is
 * 'production' there whatever the environment says. This is a UI guard, not an access control:
 * the Worker's own rules still decide who may do what.
 */
export const GUEST_EXPLORATION: boolean =
  import.meta.env.MODE !== 'production' && import.meta.env.VITE_ENDLESSIA_MOBILE_GUEST === 'true';

/**
 * `mobile.html?chapter=10`: start in Chapter 10 with every chapter up to it open, for trying a
 * chapter out. No save is changed by it: without the address part the game goes on where it was.
 * 0 when not asked for, and always in a production build.
 */
export const JUMP_TO_CHAPTER: number = import.meta.env.MODE !== 'production' ? Number(new URLSearchParams(location.search).get('chapter')) || 0 : 0;
