import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Preferences } from '@capacitor/preferences';

/**
 * Player settings of the mobile app (MOB-002.2), kept with @capacitor/preferences so they survive a
 * restart (SharedPreferences / UserDefaults on the device, localStorage in the browser). Not for
 * secrets: the session token goes to secure storage (AUTH-006), never here.
 */
interface Settings {
  /** A light tap of the vibration motor on every touch that does something. */
  haptics: boolean;
}

export const DEFAULTS: Settings = { haptics: true };
const KEY = 'endlessia.settings.v1';

/** Where settings are kept; Preferences in the app, swapped for a fake in tests. */
export interface SettingsStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

const preferences: SettingsStore = {
  get: async (key) => (await Preferences.get({ key })).value,
  set: (key, value) => Preferences.set({ key, value }),
};

/** Stored settings over the defaults; anything unreadable or of the wrong type falls back to the default. */
export function parseSettings(raw: string | null): Settings {
  let stored: Record<string, unknown> = {};
  try {
    const v: unknown = raw ? JSON.parse(raw) : {};
    if (v && typeof v === 'object' && !Array.isArray(v)) stored = v as Record<string, unknown>;
  } catch {
    /* corrupt value: defaults */
  }
  return { haptics: typeof stored.haptics === 'boolean' ? stored.haptics : DEFAULTS.haptics };
}

let current: Settings = { ...DEFAULTS };

export const settings = () => current;

export async function loadSettings(store: SettingsStore = preferences): Promise<Settings> {
  try {
    current = parseSettings(await store.get(KEY));
  } catch {
    current = { ...DEFAULTS };
  }
  return current;
}

export async function saveSettings(next: Settings, store: SettingsStore = preferences): Promise<void> {
  current = { ...next };
  await store.set(KEY, JSON.stringify(current));
}

/** A light haptic tap, when the player has not turned haptics off. Never throws. */
export function tapHaptic() {
  if (!current.haptics || !Capacitor.isNativePlatform()) return;
  void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

/** A stronger tap for outcomes: `medium` a success (a door opens), `heavy` reserved. Never throws. */
export function outcomeHaptic(style: 'light' | 'medium') {
  if (!current.haptics || !Capacitor.isNativePlatform()) return;
  void Haptics.impact({ style: style === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {});
}
