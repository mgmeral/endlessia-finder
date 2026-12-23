import type { Action, ChapterSecrets, ChapterState, Effect, PuzzleNode, PuzzleType, Requirement, Result } from './model';

/**
 * Registries (PUZ-003): requirement checks, effects and puzzle-type handlers are looked up by type,
 * so the engine itself has no switch per type and a new puzzle type is one new entry here.
 */

type Gained = Result['gained'];

export const requirementChecks: { [K in Requirement['type']]: (s: ChapterState, id: string) => boolean } = {
  area: (s, id) => s.areas.includes(id),
  item: (s, id) => s.items.includes(id) && !s.used.includes(id),
  clue: (s, id) => s.clues.includes(id),
  flag: (s, id) => s.flags.includes(id),
  solved: (s, id) => s.solved.includes(id),
};

const add = (list: string[], id: string) => {
  if (list.includes(id)) return false;
  list.push(id);
  return true;
};

/** Effects mutate a state the engine has already copied. Each is idempotent. */
export const effectAppliers: {
  [K in Effect['type']]: (s: ChapterState, e: Extract<Effect, { type: K }>, g: Gained, secrets: ChapterSecrets, now: number) => void;
} = {
  grantItem: (s, e, g) => void (add(s.items, e.id) && g.items.push(e.id)),
  consumeItem: (s, e) => void add(s.used, e.id),
  grantClue: (s, e, g) => void (add(s.clues, e.id) && g.clues.push(e.id)),
  grantDocument: (s, e, g) => void (add(s.documents, e.id) && g.documents.push(e.id)),
  grantRecord: (s, e, g) => void (add(s.records, e.id) && g.records.push(e.id)),
  grantCollectible: (s, e, g) => void (add(s.collectibles, e.id) && g.collectibles.push(e.id)),
  setFlag: (s, e) => void add(s.flags, e.id),
  unlockArea: (s, e, g) => void (add(s.areas, e.id) && g.areas.push(e.id)),
  reveal: (s, e, g, secrets) => {
    if (e.id in s.reveals) return;
    s.reveals[e.id] = secrets.reveals[e.id] ?? null;
    g.reveals.push(e.id);
  },
  completeChapter: (s, _e, _g, _sec, now) => {
    if (s.status === 'completed') return;
    s.status = 'completed';
    s.completedAt = now;
  },
};

/** What an action means for one puzzle: solves it, is a wrong answer, or has nothing to do with it. */
type Verdict = 'solve' | 'wrong' | 'skip';

interface PuzzleHandler {
  /** Action types this puzzle type listens to. */
  on: Action['type'][];
  judge(node: PuzzleNode, secret: ChapterSecrets['puzzles'][string] | undefined, action: Action): Verdict;
  /** Content check for this type (VS-001 validation); returns problems. */
  validate(node: PuzzleNode, secret: ChapterSecrets['puzzles'][string] | undefined): string[];
  /** The action that solves it, for the solver (PUZ-008); null when it is solved some other way. */
  solution(node: PuzzleNode, secret: ChapterSecrets['puzzles'][string] | undefined): Action | null;
}

/** Answers are compared without leaking how much matched (05 §5); the answer length is not secret. */
export function sameAnswer(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let k = 0; k < a.length; k++) diff |= a.charCodeAt(k) ^ b.charCodeAt(k);
  return diff === 0;
}

/** What every lock does with a typed-in answer; `judge` is the plain comparison. */
const lock: Pick<PuzzleHandler, 'on' | 'judge' | 'solution'> = {
  on: ['submit'],
  judge: (n, sec, a) => {
    if (a.type !== 'submit' || a.puzzle !== n.id) return 'skip';
    return sec?.answer !== undefined && sameAnswer(a.answer, sec.answer) ? 'solve' : 'wrong';
  },
  solution: (n, sec) => (sec?.answer ? { type: 'submit', puzzle: n.id, answer: sec.answer } : null),
};

export const handlers: Record<PuzzleType, PuzzleHandler> = {
  'hidden-object': {
    on: ['examine'],
    // a tap on any other object is just looking at it: no penalty (05 §7)
    judge: (_n, sec, a) => (a.type === 'examine' && a.iid === sec?.target ? 'solve' : 'skip'),
    validate: (_n, sec) => (sec?.target ? [] : ['hidden-object needs a secret target']),
    solution: (_n, sec) => (sec?.target ? { type: 'examine', iid: sec.target } : null),
  },
  document: {
    on: ['activate'],
    judge: (n, _sec, a) => (a.type === 'activate' && a.iid === n.target ? 'solve' : 'skip'),
    validate: (n) => (n.target ? [] : ['document needs a target object']),
    solution: (n) => (n.target ? { type: 'activate', iid: n.target } : null),
  },
  'environmental-reveal': {
    on: ['use'],
    judge: (_n, sec, a) => (a.type === 'use' && a.iid === sec?.target && a.item === sec?.item ? 'solve' : 'skip'),
    validate: (_n, sec) => (sec?.target && sec.item ? [] : ['environmental-reveal needs a secret target and item']),
    solution: (_n, sec) => (sec?.target && sec.item ? { type: 'use', item: sec.item, iid: sec.target } : null),
  },
  'numeric-lock': {
    ...lock,
    validate: (n, sec) => {
      const out: string[] = [];
      if (!n.digits || n.digits < 1) out.push('numeric-lock needs digits');
      if (!sec?.answer || !/^\d+$/.test(sec.answer) || sec.answer.length !== n.digits) out.push('numeric-lock answer must have `digits` digits');
      return out;
    },
  },
  sequence: {
    ...lock,
    validate: (n, sec) => {
      const out: string[] = [];
      const steps = n.steps ?? [];
      if (steps.length < 3 || new Set(steps).size !== steps.length) out.push('sequence needs at least three different steps');
      if (sec?.answer?.split(',').sort().join() !== [...steps].sort().join()) out.push('sequence answer must use every step once');
      return out;
    },
  },
  row: {
    ...lock,
    validate: (n, sec) => {
      const out: string[] = [];
      const steps = n.steps ?? [];
      const row = sec?.answer?.split(',') ?? [];
      if (steps.length < 3 || new Set(steps).size !== steps.length) out.push('row needs at least three different steps');
      if (row.length < 3 || row.some((x) => !steps.includes(x))) out.push('row answer must be at least three of its steps, repeats allowed');
      return out;
    },
  },
  mechanical: {
    ...lock,
    validate: (n, sec) => {
      const out: string[] = [];
      const controls = n.controls ?? [];
      const set = sec?.answer?.split(',') ?? [];
      if (controls.length < 2 || controls.some((c) => c.options.length < 2)) out.push('mechanical needs at least two controls with two options each');
      if (set.length !== controls.length || controls.some((c, k) => !c.options.includes(set[k]))) out.push('mechanical answer must give every control one of its options');
      if (n.distinct && new Set(set).size !== set.length) out.push('mechanical answer uses an option twice');
      return out;
    },
  },
  signal: {
    ...lock,
    validate: (_n, sec) => (sec?.answer && /^[.-]{3,16}$/.test(sec.answer) ? [] : ['signal answer must be 3 to 16 short (.) and long (-) flashes']),
  },
  balance: {
    ...lock,
    validate: (n, sec) => {
      const sums = (n.weights ?? []).reduce((all, w) => [...all, ...all.map((x) => x + w)], [0]);
      return sums.includes(Number(sec?.answer)) && Number(sec?.answer) > 0 ? [] : ['balance answer must be the weight of some of its weights'];
    },
  },
  'symbol-cipher': {
    // Chapter 1 uses it as a deduction node only: it is done when its lock opens (04 §5)
    on: [],
    judge: () => 'skip',
    validate: (n) => (n.completesWith ? [] : ['symbol-cipher without a submission needs completesWith']),
    solution: () => null,
  },
};
