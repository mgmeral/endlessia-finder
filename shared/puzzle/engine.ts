import type { Action, ChapterContent, ChapterSecrets, ChapterState, Effect, Id, PuzzleNode, Requirement, Result } from './model';
import { effectAppliers, handlers, requirementChecks } from './registry';

/** A fresh chapter: only the start areas are open. */
export function initialState(content: ChapterContent, now: number, variant = 0): ChapterState {
  return {
    chapter: content.id,
    contentVersion: content.contentVersion,
    variant,
    status: 'active',
    areas: [...content.startAreas],
    items: [],
    used: [],
    clues: [],
    flags: [],
    solved: [],
    documents: [],
    records: [],
    collectibles: [],
    reveals: {},
    seen: [],
    attempts: {},
    hints: {},
    hintsUsed: 0,
    startedAt: now,
  };
}

export const meets = (s: ChapterState, reqs: Requirement[]) => reqs.every((r) => requirementChecks[r.type](s, r.id));

function applyEffects(s: ChapterState, effects: Effect[], g: Result['gained'], secrets: ChapterSecrets, now: number) {
  for (const e of effects) (effectAppliers[e.type] as (s: ChapterState, e: Effect, g: Result['gained'], sec: ChapterSecrets, now: number) => void)(s, e, g, secrets, now);
}

const emptyGained = (): Result['gained'] => ({ items: [], clues: [], documents: [], records: [], areas: [], reveals: [], collectibles: [] });

/**
 * Applies one player action (PUZ-003). Pure: returns a new state and never changes the one given.
 * Puzzles are asked in content order; the first one that claims the action decides it.
 */
export function apply(content: ChapterContent, secrets: ChapterSecrets, state: ChapterState, action: Action, now: number): Result {
  const s: ChapterState = structuredClone(state);
  const g = emptyGained();
  const done = (outcome: Result['outcome'], solved: Id[] = [], text?: string): Result => ({
    state: s,
    outcome,
    solved,
    gained: g,
    text,
    completed: s.status === 'completed' && state.status !== 'completed',
  });

  const inter = 'iid' in action ? content.interactions.find((i) => i.iid === action.iid) : undefined;
  if ('iid' in action) {
    if (!inter) return done('invalid');
    if (!s.areas.includes(inter.area)) return done('locked');
  }
  if (action.type === 'use' && !requirementChecks.item(s, action.item)) return done('invalid');

  if (action.type === 'examine' && inter) {
    if (!s.seen.includes(inter.iid)) s.seen.push(inter.iid);
    applyEffects(s, inter.onExamine ?? [], g, secrets, now);
  }

  for (const node of content.puzzles) {
    const h = handlers[node.type];
    if (!h.on.includes(action.type)) continue;
    const verdict = h.judge(node, secrets.puzzles[node.id], action);
    if (verdict === 'skip') continue;
    if (s.solved.includes(node.id)) return done(verdict === 'solve' ? 'already_solved' : 'no_effect');
    if (verdict === 'wrong') {
      s.attempts[node.id] = (s.attempts[node.id] ?? 0) + 1;
      return done('wrong');
    }
    if (!meets(s, node.requires)) return done('locked');
    const solved = solve(content, s, node, g, secrets, now);
    return done('solved', solved);
  }

  if (action.type === 'use') return done('no_effect', [], inter?.useText?.[action.item]);
  if (action.type === 'submit') return done('invalid');
  if (action.type === 'activate' && inter?.verb === 'read' && inter.doc) applyEffects(s, [{ type: 'grantDocument', id: inter.doc }], g, secrets, now);
  return done('ok');
}

function solve(content: ChapterContent, s: ChapterState, node: PuzzleNode, g: Result['gained'], secrets: ChapterSecrets, now: number): Id[] {
  const out = [node.id];
  s.solved.push(node.id);
  applyEffects(s, node.onSolve, g, secrets, now);
  // deduction nodes that this puzzle completes (pz-decode-symbols with the archive lock)
  for (const k of content.puzzles)
    if (k.completesWith === node.id && !s.solved.includes(k.id)) {
      s.solved.push(k.id);
      applyEffects(s, k.onSolve, g, secrets, now);
      out.push(k.id);
    }
  return out;
}

/** Text of an interaction right now: the last `after` entry whose flag is set wins. */
export function interactionText(content: ChapterContent, s: ChapterState, iid: Id) {
  const it = content.interactions.find((i) => i.iid === iid);
  if (!it) return null;
  let title = it.title;
  let text = it.text;
  for (const a of it.after ?? [])
    if (s.flags.includes(a.flag)) {
      text = a.text;
      title = a.title ?? title;
    }
  return { title, text };
}
