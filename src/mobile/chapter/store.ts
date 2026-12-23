import { Preferences } from '@capacitor/preferences';
import { initialState } from '../../../shared/puzzle/engine';
import type { ChapterContent, ChapterState } from '../../../shared/puzzle/model';

/**
 * Local progress (VS-005): one JSON document per chapter in @capacitor/preferences
 * (SharedPreferences / UserDefaults on the device, localStorage in a browser). No account needed.
 * When progress moves to the server this store becomes the offline cache; the format is the same
 * ChapterState the engine uses.
 */
export interface ProgressStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export const preferencesStore: ProgressStore = {
  get: async (key) => (await Preferences.get({ key })).value,
  set: (key, value) => Preferences.set({ key, value }),
  remove: (key) => Preferences.remove({ key }),
};

/** Storage format version; bump it with a step in `migrate` when ChapterState changes shape. */
export const SAVE_VERSION = 1;
export const progressKey = (chapter: string) => `endlessia.progress.${chapter}`;

interface SaveFile {
  v: number;
  state: ChapterState;
  /** Where the camera was (UI only, not progress). */
  room?: { x: number; y: number };
}

const LISTS = ['areas', 'items', 'used', 'clues', 'flags', 'solved', 'documents', 'records', 'collectibles', 'seen'] as const;
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const counts = (v: unknown): v is Record<string, number> =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'number' && Number.isFinite(x));

/** A saved state that the engine can trust, or null. */
function checkState(v: unknown, content: ChapterContent): ChapterState | null {
  if (!v || typeof v !== 'object') return null;
  const s = v as Record<string, unknown>;
  if (s.chapter !== content.id || typeof s.contentVersion !== 'number') return null;
  if (s.status !== 'active' && s.status !== 'completed') return null;
  if (!LISTS.every((k) => strings(s[k]))) return null;
  if (!counts(s.attempts) || !counts(s.hints) || typeof s.hintsUsed !== 'number' || typeof s.startedAt !== 'number') return null;
  if (!s.reveals || typeof s.reveals !== 'object' || Array.isArray(s.reveals)) return null;
  // saves from before variants are the designed game
  if (s.variant === undefined) s.variant = 0;
  if (!Number.isInteger(s.variant)) return null;
  return v as ChapterState;
}

/**
 * PUZ-007 hook: brings a save from an older content version up to the current one. Version 1 is the
 * only one so far; anything newer than the app (a downgrade) is not understood and starts over.
 */
export function migrate(state: ChapterState, content: ChapterContent): ChapterState | null {
  if (state.contentVersion === content.contentVersion) return state;
  return null;
}

/** Parses a save; anything unreadable, foreign or from the future gives a fresh start (null). */
export function parseSave(raw: string | null, content: ChapterContent): SaveFile | null {
  if (!raw) return null;
  try {
    const f = JSON.parse(raw) as Partial<SaveFile>;
    if (f?.v !== SAVE_VERSION) return null;
    const checked = checkState(f.state, content);
    const state = checked && migrate(checked, content);
    if (!state) return null;
    const room = f.room && Number.isInteger(f.room.x) && Number.isInteger(f.room.y) ? { x: f.room.x, y: f.room.y } : undefined;
    return { v: SAVE_VERSION, state, room };
  } catch {
    return null;
  }
}

export class ChapterSave {
  private queue: Promise<void> = Promise.resolve();
  room?: { x: number; y: number };

  constructor(private content: ChapterContent, private store: ProgressStore = preferencesStore) {}

  /** The saved game, or a new one of variant `variant`. */
  async load(now: number, variant = 0): Promise<ChapterState> {
    let raw: string | null = null;
    try {
      raw = await this.store.get(progressKey(this.content.id));
    } catch {
      /* storage unavailable: play from the start */
    }
    const f = parseSave(raw, this.content);
    this.room = f?.room;
    return f?.state ?? initialState(this.content, now, variant);
  }

  /** Writes in order; a failed write never breaks the game (the next one tries again). */
  save(state: ChapterState, room = this.room): Promise<void> {
    this.room = room;
    const file: SaveFile = { v: SAVE_VERSION, state, room };
    this.queue = this.queue.then(() => this.store.set(progressKey(this.content.id), JSON.stringify(file))).catch(() => {});
    return this.queue;
  }

  clear(): Promise<void> {
    this.room = undefined;
    this.queue = this.queue.then(() => this.store.remove(progressKey(this.content.id))).catch(() => {});
    return this.queue;
  }
}
