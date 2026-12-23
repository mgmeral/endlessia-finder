import { apply, initialState, meets } from './engine';
import type { Action, ChapterContent, ChapterSecrets, ChapterState, Effect, Id, PuzzleNode, Requirement } from './model';
import { handlers } from './registry';

/**
 * Content checks (PUZ-002, 04 §3.1), the dependency graph (Kahn, 05 §4.3), hint targets
 * (PUZ-005, 04 §6) and the solver (PUZ-008). All pure.
 */

const reqKey = (r: Requirement) => `${r.type}:${r.id}`;
/** Which requirement an effect satisfies, if any. */
const satisfies = (e: Effect): string | null =>
  e.type === 'grantItem' ? `item:${e.id}` : e.type === 'grantClue' ? `clue:${e.id}` : e.type === 'setFlag' ? `flag:${e.id}` : e.type === 'unlockArea' ? `area:${e.id}` : null;

/** Requirements of a node, counting a lock's deduction node (its knowledge) as the lock's own. */
function effectiveRequires(content: ChapterContent, node: PuzzleNode): Requirement[] {
  const extra = content.puzzles.filter((k) => k.completesWith === node.id).flatMap((k) => k.requires);
  return [...node.requires, ...extra];
}

/** Puzzles in dependency order (Kahn); content order breaks ties. Returns null on a cycle. */
export function topoOrder(content: ChapterContent): PuzzleNode[] | null {
  const producers = new Map<string, Id[]>();
  for (const p of content.puzzles)
    for (const e of p.onSolve) {
      const k = satisfies(e);
      if (k) producers.set(k, [...(producers.get(k) ?? []), p.id]);
    }
  for (const p of content.puzzles) producers.set(`solved:${p.id}`, [p.id]);
  const deps = new Map<Id, Set<Id>>();
  for (const p of content.puzzles) {
    const d = new Set<Id>();
    for (const r of effectiveRequires(content, p)) for (const src of producers.get(reqKey(r)) ?? []) if (src !== p.id) d.add(src);
    // a lock comes after the deduction it needs (the player works the code out, then types it)
    for (const k of content.puzzles) if (k.completesWith === p.id) d.add(k.id);
    deps.set(p.id, d);
  }
  const order: PuzzleNode[] = [];
  const left = [...content.puzzles];
  while (left.length) {
    const k = left.findIndex((p) => [...deps.get(p.id)!].every((d) => order.some((o) => o.id === d)));
    if (k < 0) return null;
    order.push(left.splice(k, 1)[0]);
  }
  return order;
}

/** Problems in a chapter's content and secrets; empty when it is playable. */
export function validateChapter(content: ChapterContent, secrets: ChapterSecrets): string[] {
  const errors: string[] = [];
  const dup = (kind: string, ids: Id[]) => {
    const seen = new Set<Id>();
    for (const id of ids) {
      if (!id) errors.push(`${kind}: empty id`);
      else if (seen.has(id)) errors.push(`${kind}: duplicate id ${id}`);
      seen.add(id);
    }
  };
  dup('area', content.areas.map((a) => a.id));
  dup('item', content.items.map((a) => a.id));
  dup('clue', content.clues.map((a) => a.id));
  dup('document', content.documents.map((a) => a.id));
  dup('record', content.records.map((a) => a.id));
  dup('interaction', content.interactions.map((a) => a.iid));
  dup('puzzle', content.puzzles.map((a) => a.id));

  const has = {
    area: new Set(content.areas.map((a) => a.id)),
    item: new Set(content.items.map((a) => a.id)),
    clue: new Set(content.clues.map((a) => a.id)),
    document: new Set(content.documents.map((a) => a.id)),
    record: new Set(content.records.map((a) => a.id)),
    collectible: new Set(content.collectibles.map((a) => a.id)),
    puzzle: new Set(content.puzzles.map((a) => a.id)),
    iid: new Set(content.interactions.map((a) => a.iid)),
    reveal: new Set(Object.keys(secrets.reveals)),
  };
  const cells = new Set<string>();
  for (const a of content.areas) {
    const k = `${a.cell.x},${a.cell.y}`;
    if (cells.has(k)) errors.push(`area ${a.id}: cell ${k} used twice`);
    cells.add(k);
  }
  for (const a of content.startAreas) if (!has.area.has(a)) errors.push(`startAreas: unknown area ${a}`);

  const effectTarget: Record<Effect['type'], keyof typeof has | null> = {
    grantItem: 'item', consumeItem: 'item', grantClue: 'clue', grantDocument: 'document', grantRecord: 'record',
    grantCollectible: 'collectible', setFlag: null, unlockArea: 'area', reveal: 'reveal', completeChapter: null,
  };
  const checkEffects = (where: string, effects: Effect[]) => {
    for (const e of effects) {
      if (!(e.type in effectTarget)) errors.push(`${where}: unknown effect ${e.type}`);
      const set = effectTarget[e.type];
      if (set && 'id' in e && !has[set].has(e.id)) errors.push(`${where}: ${e.type} of unknown ${e.id}`);
    }
  };

  // every requirement must be producible: start areas, or some effect anywhere in the chapter
  const produced = new Set<string>(content.startAreas.map((a) => `area:${a}`));
  const allEffects = [...content.puzzles.flatMap((p) => p.onSolve), ...content.interactions.flatMap((i) => i.onExamine ?? [])];
  for (const e of allEffects) {
    const k = satisfies(e);
    if (k) produced.add(k);
  }
  for (const p of content.puzzles) produced.add(`solved:${p.id}`);

  for (const it of content.interactions) {
    if (!has.area.has(it.area)) errors.push(`interaction ${it.iid}: unknown area ${it.area}`);
    if (!it.title || !it.text) errors.push(`interaction ${it.iid}: missing text`);
    checkEffects(`interaction ${it.iid}`, it.onExamine ?? []);
    for (const e of it.onExamine ?? []) if (e.type === 'completeChapter' || e.type === 'unlockArea') errors.push(`interaction ${it.iid}: ${e.type} only through a puzzle`);
    if (it.verb && it.verb !== 'read' && it.verb !== 'take' && !(it.puzzle && has.puzzle.has(it.puzzle))) errors.push(`interaction ${it.iid}: ${it.verb} needs a puzzle`);
    if (it.verb === 'read' && !(it.doc && has.document.has(it.doc))) errors.push(`interaction ${it.iid}: read needs a document`);
    for (const item of Object.keys(it.useText ?? {})) if (!has.item.has(item)) errors.push(`interaction ${it.iid}: useText for unknown item ${item}`);
  }

  for (const p of content.puzzles) {
    const h = handlers[p.type];
    if (!h) {
      errors.push(`puzzle ${p.id}: unknown type ${p.type}`);
      continue;
    }
    if (p.area && !has.area.has(p.area)) errors.push(`puzzle ${p.id}: unknown area ${p.area}`);
    for (const r of p.requires) if (!produced.has(reqKey(r))) errors.push(`puzzle ${p.id}: requirement ${reqKey(r)} is never produced`);
    checkEffects(`puzzle ${p.id}`, p.onSolve);
    if (p.target && !has.iid.has(p.target)) errors.push(`puzzle ${p.id}: unknown target ${p.target}`);
    if (p.completesWith && !has.puzzle.has(p.completesWith)) errors.push(`puzzle ${p.id}: completesWith unknown ${p.completesWith}`);
    const sec = secrets.puzzles[p.id];
    if (sec?.target && !has.iid.has(sec.target)) errors.push(`puzzle ${p.id}: secret target ${sec.target} is not an object`);
    if (sec?.item && !has.item.has(sec.item)) errors.push(`puzzle ${p.id}: secret item ${sec.item} unknown`);
    for (const m of h.validate(p, sec)) errors.push(`puzzle ${p.id}: ${m}`);
  }
  for (const k of Object.keys(secrets.puzzles)) if (!has.puzzle.has(k)) errors.push(`secrets: unknown puzzle ${k}`);
  for (const k of Object.keys(secrets.hints)) if (!has.puzzle.has(k)) errors.push(`hints: unknown puzzle ${k}`);

  // chapter rules (04 §3.1)
  const count = (t: string) => content.puzzles.filter((p) => p.type === t).length;
  if (!count('hidden-object')) errors.push('chapter: needs at least one hidden object');
  if (!content.clues.length) errors.push('chapter: needs at least one clue');
  if (!content.puzzles.some((p) => p.onSolve.some((e) => e.type === 'unlockArea'))) errors.push('chapter: needs a lock that opens something');
  if (!content.records.length) errors.push('chapter: needs a story record');
  const ends = content.puzzles.filter((p) => p.onSolve.some((e) => e.type === 'completeChapter'));
  if (ends.length !== 1) errors.push(`chapter: needs exactly one completeChapter (has ${ends.length})`);

  if (!errors.length && !topoOrder(content)) errors.push('chapter: puzzle graph has a cycle');
  return errors;
}

/**
 * Hint target (04 §6, PUZ-005): the first unsolved puzzle, in dependency order, whose requirements
 * (a lock's counting the knowledge it needs) are all met. Deduction nodes are hinted through their lock.
 */
export function hintTarget(content: ChapterContent, s: ChapterState): PuzzleNode | null {
  if (s.status === 'completed') return null;
  const order = topoOrder(content) ?? content.puzzles;
  for (const p of order) {
    if (s.solved.includes(p.id) || p.completesWith) continue;
    if (meets(s, effectiveRequires(content, p))) return p;
  }
  return null;
}

/**
 * Hint levels (04 §6): level n+1 opens only after level n was shown for the same target. Returns
 * the state with the level recorded, or null when that level is not open yet.
 */
export function takeHint(content: ChapterContent, secrets: ChapterSecrets, s: ChapterState, level: 1 | 2 | 3) {
  const target = hintTarget(content, s);
  if (!target) return null;
  const texts = secrets.hints[target.id];
  if (!texts) return null;
  const seen = s.hints[target.id] ?? 0;
  if (level > seen + 1) return null;
  const next = structuredClone(s);
  if (level > seen) {
    next.hints[target.id] = level;
    next.hintsUsed++;
  }
  return { state: next, target: target.id, text: texts[level - 1] };
}

/**
 * Solver (PUZ-008): plays the chapter from the start using the secrets. Returns the actions it took
 * and whether the chapter was completed; it stops when no puzzle can move forward.
 */
export function solve(content: ChapterContent, secrets: ChapterSecrets, now = 0): { actions: Action[]; state: ChapterState; completed: boolean } {
  let s = initialState(content, now);
  const actions: Action[] = [];
  for (let guard = 0; guard < content.puzzles.length * 2 && s.status !== 'completed'; guard++) {
    let moved = false;
    for (const p of topoOrder(content) ?? []) {
      if (s.solved.includes(p.id) || !meets(s, effectiveRequires(content, p))) continue;
      const a = handlers[p.type].solution(p, secrets.puzzles[p.id]);
      if (!a) continue;
      const r = apply(content, secrets, s, a, now);
      if (r.outcome !== 'solved') continue;
      s = r.state;
      actions.push(a);
      moved = true;
      break;
    }
    if (!moved) break;
  }
  return { actions, state: s, completed: s.status === 'completed' };
}
