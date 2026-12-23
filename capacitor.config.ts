import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Endlessia mobile shell (Capacitor 8). The web layer is the mobile build in dist-mobile/
 * (npm run build:mobile); the desktop site in dist/ is never packaged.
 */
const config: CapacitorConfig = {
  appId: 'fun.endlessia.app',
  appName: 'Endlessia',
  webDir: 'dist-mobile',
  backgroundColor: '#0b0d1a',
  plugins: {
    // The app runs on https://localhost (Android) / capacitor://localhost (iOS). If it is built with
    // a server (VITE_API_BASE), that is another origin, so on native platforms fetch goes through
    // Capacitor's native HTTP layer instead of the WebView (built into @capacitor/core).
    CapacitorHttp: { enabled: true },
  },
};

export default config;
