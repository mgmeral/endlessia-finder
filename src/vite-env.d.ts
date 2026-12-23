/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set only by the mobile build (vite.mobile.config.ts): the API's origin. Unset on the web. */
  readonly VITE_ENDLESSIA_API_BASE?: string;
  /** Set only by the mobile build: 'false' when the app is built without a server. */
  readonly VITE_ENDLESSIA_HAS_API?: string;
  /** Set only by the mobile build: 'true' compiles in the debug-only guest exploration. */
  readonly VITE_ENDLESSIA_MOBILE_GUEST?: string;
}
