/**
 * Puzzle engine model (PUZ-001, VS-001). Plain data, no DOM and no D1: the same engine runs on the
 * device today (LocalAuthority, DECISION-2026-12-05 VS-1) and in the Worker once progress moves to
 * the server. Texts are keys; the client turns them into words.
 */

export type Id = string;
/** A text key, e.g. `ch001.a.door`. */
export type TextKey = string;

export type PuzzleType = 'hidden-object' | 'document' | 'environmental-reveal' | 'symbol-cipher' | 'numeric-lock' | 'sequence' | 'mechanical' | 'signal' | 'balance' | 'row';
/** The kinds of lock a player can work, each with its own panel (src/mobile/chapter/locks). */
export type LockVerb = 'keypad' | 'valves' | 'clock' | 'places' | 'lamp' | 'weights' | 'map' | 'cords' | 'bells' | 'plates' | 'type' | 'points' | 'glass' | 'gears' | 'steps' | 'stamps' | 'rooms' | 'film' | 'cards' | 'pools' | 'dance' | 'maze' | 'mirrors' | 'shadow' | 'pour' | 'fly' | 'moods';

/** What must be true before a puzzle can be solved. */
export type Requirement =
  | { type: 'area'; id: Id }
  | { type: 'item'; id: Id }
  | { type: 'clue'; id: Id }
  | { type: 'flag'; id: Id }
  | { type: 'solved'; id: Id };

/** What solving a puzzle (or examining something) changes. */
export type Effect =
  | { type: 'grantItem'; id: Id }
  | { type: 'consumeItem'; id: Id }
  | { type: 'grantClue'; id: Id }
  | { type: 'grantDocument'; id: Id }
  | { type: 'grantRecord'; id: Id }
  | { type: 'grantCollectible'; id: Id }
  | { type: 'setFlag'; id: Id }
  | { type: 'unlockArea'; id: Id }
  | { type: 'reveal'; id: Id }
  | { type: 'completeChapter' };

export interface PuzzleNode {
  id: Id;
  type: PuzzleType;
  /** Where it is played; the hint panel and the solver use it. */
  area?: Id;
  requires: Requirement[];
  onSolve: Effect[];
  /** `document`: the object whose primary action reads or takes it (public; documents are not secret). */
  target?: Id;
  /** `numeric-lock`: number of digits. */
  digits?: number;
  /** `sequence`: the things to work in the right order, as they stand in the picture; the answer is their ids joined with commas. `row`: the things at hand, each worked as often as it takes. */
  steps?: Id[];
  /** `mechanical`: the parts that are set, each to one of its options; the answer is one option per part, joined with commas. */
  controls?: { id: Id; options: Id[] }[];
  /** `mechanical`: no option may be used twice (things that are set out on places). */
  distinct?: boolean;
  /** `balance`: the weights at hand; the answer is what the chosen ones must weigh together. */
  weights?: number[];
  /** `symbol-cipher` as a pure deduction node: done when this other puzzle is solved. */
  completesWith?: Id;
}

/** What tapping an object shows, and what its buttons do. */
export interface Interaction {
  iid: Id;
  area: Id;
  title: TextKey;
  text: TextKey;
  /** Text shown instead of `text` once a flag is set (e.g. the inscription after the reveal). */
  after?: { flag: Id; text: TextKey; title?: TextKey }[];
  /** Effects of simply looking at it (notes, symbols, harmless documents). Never secret. */
  onExamine?: Effect[];
  /** The primary button of the inspect sheet. A lock's verb opens its panel; `read`/`take` send `activate`. */
  verb?: 'read' | 'take' | LockVerb;
  /** A lock: the puzzle its panel answers. The button shows once the puzzle's `requires` are met. */
  puzzle?: Id;
  /** `read`: the document opened by the button. */
  doc?: Id;
  /** Text when an item is used on it without effect (05 §7); defaults to a generic line. */
  useText?: Record<Id, TextKey>;
}

/** What the journal draws under a clue: the Meridian seal, fixed glyphs, or what a reveal gave. */
export type ClueShow = { seal: true } | { glyphs: string[] } | { reveal: Id };

export interface ChapterContent {
  id: Id;
  contentVersion: number;
  title: TextKey;
  /** The opening lines shown on the first start. */
  intro: TextKey;
  startAreas: Id[];
  areas: { id: Id; cell: { x: number; y: number }; title: TextKey }[];
  items: { id: Id; title: TextKey; text: TextKey }[];
  clues: { id: Id; kind: 'note' | 'symbol'; text: TextKey; show?: ClueShow }[];
  /** `table`: symbol → value rows drawn under the text with the symbols' pictures (what the body says in words); `picture`: over the text. */
  documents: { id: Id; title: TextKey; body: TextKey; table?: { symbol: string; value: string }[]; picture?: Id }[];
  records: { id: Id; title: TextKey; quote: TextKey }[];
  collectibles: { id: Id; title: TextKey }[];
  interactions: Interaction[];
  puzzles: PuzzleNode[];
}

/** The part that must never reach a client once a server decides (05 §4.2). Local prototype: VS-2. */
export interface ChapterSecrets {
  puzzles: Record<Id, { answer?: string; target?: Id; item?: Id }>;
  reveals: Record<Id, unknown>;
  /** Three levels per hint target (04 §6). */
  hints: Record<Id, [TextKey, TextKey, TextKey]>;
}

/** Everything a player has done in one chapter. Saved as JSON (VS-005). */
export interface ChapterState {
  chapter: Id;
  contentVersion: number;
  /** Drawn once per game: where the game starts, where the hidden thing lies, what the code is. 0 = as designed. */
  variant: number;
  status: 'active' | 'completed';
  areas: Id[];
  items: Id[];
  used: Id[];
  clues: Id[];
  flags: Id[];
  solved: Id[];
  documents: Id[];
  records: Id[];
  collectibles: Id[];
  reveals: Record<Id, unknown>;
  /** Objects examined at least once. */
  seen: Id[];
  /** Wrong answers per puzzle. */
  attempts: Record<Id, number>;
  /** Highest hint level shown per target. */
  hints: Record<Id, number>;
  hintsUsed: number;
  startedAt: number;
  completedAt?: number;
}

export type Action =
  | { type: 'examine'; iid: Id }
  | { type: 'activate'; iid: Id }
  | { type: 'use'; item: Id; iid: Id }
  | { type: 'submit'; puzzle: Id; answer: string };

export type Outcome =
  /** A puzzle was solved by this action. */
  | 'solved'
  /** An answer or a guess was wrong; nothing changed but the attempt counter. */
  | 'wrong'
  /** The action is valid but does nothing here (05 §7). */
  | 'no_effect'
  | 'already_solved'
  /** Requirements are not met yet (e.g. the area is closed). */
  | 'locked'
  /** Plain examine or read without a puzzle. */
  | 'ok'
  | 'invalid';

export interface Result {
  state: ChapterState;
  outcome: Outcome;
  /** Puzzles solved by this action (a lock also completes its deduction node). */
  solved: Id[];
  /** What the player gained, for toasts and badges. */
  gained: { items: Id[]; clues: Id[]; documents: Id[]; records: Id[]; areas: Id[]; reveals: Id[]; collectibles: Id[] };
  /** Specific text for no_effect / locked, if the content has one. */
  text?: TextKey;
  completed: boolean;
}
