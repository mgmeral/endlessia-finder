import type { ChapterDef } from '../../../shared/content/chapters';
import { apply, initialState, meets } from '../../../shared/puzzle/engine';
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
  /** The held item this object is waiting for, once it can be used there; null when there is none. */
  usableOn(state: ChapterState, iid: Id): Id | null;
  /** UI position to come back to (not progress). */
  rememberRoom(room: { x: number; y: number }): void;
  lastRoom(): { x: number; y: number } | undefined;
  /** Start the chapter over (debug and "play again"). */
  reset(): Promise<ChapterState>;
}

export class LocalAuthority implements ChapterAuthority {
  private state!: ChapterState;
  private save: ChapterSave;

  /**
   * `secrets`: fixed, or the answers of each game's variant; `roll` draws the variant of a new game
   * (0, the designed game, unless the caller asks for variety).
   */
  constructor(
    readonly content: ChapterContent,
    private secretsOf: ChapterSecrets | ((variant: number) => ChapterSecrets),
    store?: ProgressStore,
    private now: () => number = Date.now,
    private roll: () => number = () => 0,
  ) {
    this.save = new ChapterSave(content, store);
  }

  private get secrets() {
    return typeof this.secretsOf === 'function' ? this.secretsOf(this.state.variant) : this.secretsOf;
  }

  async load() {
    this.state = await this.save.load(this.now(), this.roll());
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

  usableOn(state: ChapterState, iid: Id) {
    for (const p of this.content.puzzles) {
      const sec = this.secrets.puzzles[p.id];
      if (sec?.item && sec.target === iid && !state.solved.includes(p.id) && meets(state, [{ type: 'item', id: sec.item }, ...p.requires])) return sec.item;
    }
    return null;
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
    this.state = initialState(this.content, this.now(), this.roll());
    await this.save.save(this.state);
    return this.state;
  }
}

/** The whole game over: every chapter loses its save; if the first one is being played it gets a new game. */
export async function resetGame(chapters: readonly ChapterDef[], playing: ChapterAuthority, store?: ProgressStore) {
  const fresh = await playing.reset();
  const kept = playing.content === chapters[0].content ? playing.content : null;
  for (const { content } of chapters) if (content !== kept) await new ChapterSave(content, store).clear();
  return fresh;
}

/** A variant for a new game: any 31-bit number but 0 (the designed game). */
export const randomVariant = () => 1 + Math.floor(Math.random() * 0x7ffffffe);

/** A chapter played on the device; every new game is a different variant. */
export const localAuthority = (chapter: ChapterDef, store?: ProgressStore) =>
  new LocalAuthority(chapter.content, (v) => chapter.vary(v).secrets, store, Date.now, randomVariant);
