import { CH001 } from '../../../shared/content/chapters/chapter-001/content';
import { CH001_SECRETS } from '../../../shared/content/chapters/chapter-001/secret';
import { apply, initialState } from '../../../shared/puzzle/engine';
import { hintTarget, takeHint } from '../../../shared/puzzle/graph';
import type { Action, ChapterContent, ChapterSecrets, ChapterState, Id, Result, TextKey } from '../../../shared/puzzle/model';
import { ChapterSave, type ProgressStore } from './store';

/**
 * Who decides whether an action solves a puzzle. The game screens only ever talk to this interface
 * (DECISION-2026-12-05: "keep the future authentication integration point clean").
 *
 *  - LocalAuthority (today): the engine runs on the device with the chapter secrets; progress is
 *    saved on the device. No account, no network.
 *  - RemoteAuthority (later, with AUTH-004/006 and API-003): the same calls go to
 *    POST /api/chapters/:id/actions with the bearer token; the device keeps a cache.
 */
export interface ChapterAuthority {
  readonly content: ChapterContent;
  load(): Promise<ChapterState>;
  act(action: Action): Promise<Result>;
  /** The next hint level for the current target; null when that level is not open (04 §6). */
  hint(level: 1 | 2 | 3): Promise<{ target: Id; text: TextKey; state: ChapterState } | null>;
  /** Which puzzle a hint would be about, and the highest level already shown for it. */
  hintStatus(state: ChapterState): { target: Id; seen: number } | null;
  /** Texts of the levels already shown for the current target (they stay readable). */
  shownHints(state: ChapterState): TextKey[];
  /** UI position to come back to (not progress). */
  rememberRoom(room: { x: number; y: number }): void;
  lastRoom(): { x: number; y: number } | undefined;
  /** Start the chapter over (debug and "play again"). */
  reset(): Promise<ChapterState>;
}

export class LocalAuthority implements ChapterAuthority {
  private state!: ChapterState;
  private save: ChapterSave;

  constructor(
    readonly content: ChapterContent,
    private secrets: ChapterSecrets,
    store?: ProgressStore,
    private now: () => number = Date.now,
  ) {
    this.save = new ChapterSave(content, store);
  }

  async load() {
    this.state = await this.save.load(this.now());
    return this.state;
  }

  async act(action: Action) {
    const r = apply(this.content, this.secrets, this.state, action, this.now());
    if (r.state !== this.state && JSON.stringify(r.state) !== JSON.stringify(this.state)) {
      this.state = r.state;
      await this.save.save(this.state);
    }
    return { ...r, state: this.state };
  }

  async hint(level: 1 | 2 | 3) {
    const h = takeHint(this.content, this.secrets, this.state, level);
    if (!h) return null;
    this.state = h.state;
    await this.save.save(this.state);
    return { target: h.target, text: h.text, state: this.state };
  }

  hintStatus(state: ChapterState) {
    const t = hintTarget(this.content, state);
    return t ? { target: t.id, seen: state.hints[t.id] ?? 0 } : null;
  }

  shownHints(state: ChapterState) {
    const t = this.hintStatus(state);
    return t ? (this.secrets.hints[t.target] ?? []).slice(0, t.seen) : [];
  }

  rememberRoom(room: { x: number; y: number }) {
    const r = this.save.room;
    if (r && r.x === room.x && r.y === room.y) return;
    void this.save.save(this.state, room);
  }

  lastRoom() {
    return this.save.room;
  }

  async reset() {
    await this.save.clear();
    this.state = initialState(this.content, this.now());
    await this.save.save(this.state);
    return this.state;
  }
}

/** The one chapter of the prototype. */
export const chapterOne = (store?: ProgressStore) => new LocalAuthority(CH001, CH001_SECRETS, store);
