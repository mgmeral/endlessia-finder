/** MOB-002.2: settings survive a restart (a fresh load from the same store) and haptics can be turned off. */
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULTS, loadSettings, parseSettings, saveSettings, settings, type SettingsStore } from '../../src/mobile/settings';

class MemoryStore implements SettingsStore {
  data = new Map<string, string>();
  async get(key: string) {
    return this.data.get(key) ?? null;
  }
  async set(key: string, value: string) {
    this.data.set(key, value);
  }
}

describe('settings', () => {
  beforeEach(async () => {
    await loadSettings(new MemoryStore()); // back to the defaults
  });

  it('haptics are on by default', async () => {
    expect(await loadSettings(new MemoryStore())).toEqual({ haptics: true });
    expect(DEFAULTS.haptics).toBe(true);
  });

  it('turning haptics off is kept across a restart', async () => {
    const store = new MemoryStore();
    await saveSettings({ haptics: false }, store);
    expect(settings().haptics).toBe(false);
    await loadSettings(new MemoryStore()); // another "device": defaults
    expect(settings().haptics).toBe(true);
    expect(await loadSettings(store)).toEqual({ haptics: false }); // the same device after a restart
  });

  it.each([
    ['nothing stored', null],
    ['not JSON', '{oops'],
    ['an array', '[1,2]'],
    ['a wrong type', '{"haptics":"no"}'],
    ['null', 'null'],
  ])('falls back to the defaults for %s', (_label, raw) => {
    expect(parseSettings(raw)).toEqual(DEFAULTS);
  });

  it('ignores unknown keys', () => {
    expect(parseSettings('{"haptics":false,"other":1}')).toEqual({ haptics: false });
  });

  it('a store that fails to read gives the defaults instead of an error', async () => {
    const broken: SettingsStore = { get: () => Promise.reject(new Error('io')), set: async () => {} };
    expect(await loadSettings(broken)).toEqual(DEFAULTS);
  });
});
