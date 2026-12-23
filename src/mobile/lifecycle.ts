import { App as CapApp } from '@capacitor/app';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';

/**
 * Calls `cb(false)` when the app goes to the background and `cb(true)` when it is back.
 * Native shells report it through @capacitor/app; the page visibility covers the browser
 * (npm run dev:mobile) and is a fallback inside the WebView. Returns the unsubscribe function.
 */
export function onAppActive(cb: (active: boolean) => void): () => void {
  const vis = () => cb(document.visibilityState === 'visible');
  document.addEventListener('visibilitychange', vis);
  let handle: Promise<PluginListenerHandle> | null = null;
  if (Capacitor.isNativePlatform()) handle = CapApp.addListener('appStateChange', ({ isActive }) => cb(isActive));
  return () => {
    document.removeEventListener('visibilitychange', vis);
    void handle?.then((h) => h.remove());
  };
}

export const platform = () => Capacitor.getPlatform(); // 'android' | 'ios' | 'web'
