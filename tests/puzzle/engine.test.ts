/** VS-001: the puzzle engine (registries, apply, validation, graph, hints, solver) on small made-up chapters. */
import { describe, expect, it } from 'vitest';
import { apply, initialState } from '../../shared/puzzle/engine';
import { hintTarget, solve, takeHint, topoOrder, validateChapter } from '../../shared/puzzle/graph';
import type { ChapterContent, ChapterSecrets } from '../../shared/puzzle/model';
import { effectAppliers, handlers, requirementChecks, sameAnswer } from '../../shared/puzzle/registry';

/** Two rooms: find a key (hidden object), read a note (document), open the door (4-digit lock), take the prize. */
function tiny(): { content: ChapterContent; secrets: ChapterSecrets } {
  const look = (iid: string, area: string, extra = {}) => ({ iid, area, title: `${iid}.t`, text: `${iid}.x`, ...extra });
  return {
    content: {
      id: 'tiny',
      contentVersion: 1,
      title: 'tiny',
      intro: 'tiny.intro',
      startAreas: ['room'],
      areas: [
        { id: 'room', cell: { x: 0, y: 0 }, title: 'room' },
        { id: 'vault', cell: { x: 1, y: 0 }, title: 'vault' },
      ],
      items: [{ id: 'lamp', title: 'lamp', text: 'lamp' }],
      clues: [
        { id: 'code-note', kind: 'note', text: 'n' },
        { id: 'glow', kind: 'symbol', text: 'g' },
      ],
      documents: [{ id: 'doc-note', title: 'd', body: 'd' }],
      records: [{ id: 'rec', title: 'r', quote: 'q' }],
      collectibles: [],
      interactions: [
        look('drawer', 'room'),
        look('box', 'room'),
        look('note', 'room', { verb: 'read', doc: 'doc-note' }),
        look('wall', 'room', { useText: { lamp: 'wall.nothing' } }),
        look('mural', 'room'),
        look('keypad', 'room', { verb: 'keypad', puzzle: 'pz-lock' }),
        look('prize', 'vault', { verb: 'take' }),
      ],
      puzzles: [
        { id: 'pz-lamp', type: 'hidden-object', requires: [{ type: 'area', id: 'room' }], onSolve: [{ type: 'grantItem', id: 'lamp' }] },
        { id: 'pz-note', type: 'document', target: 'note', requires: [], onSolve: [{ type: 'grantClue', id: 'code-note' }, { type: 'grantDocument', id: 'doc-note' }] },
        { id: 'pz-mural', type: 'environmental-reveal', requires: [{ type: 'item', id: 'lamp' }], onSolve: [{ type: 'grantClue', id: 'glow' }, { type: 'reveal', id: 'rv' }] },
        { id: 'pz-think', type: 'symbol-cipher', completesWith: 'pz-lock', requires: [{ type: 'clue', id: 'code-note' }, { type: 'clue', id: 'glow' }], onSolve: [] },
        { id: 'pz-lock', type: 'numeric-lock', digits: 4, requires: [], onSolve: [{ type: 'unlockArea', id: 'vault' }] },
        { id: 'pz-prize', type: 'document', target: 'prize', requires: [{ type: 'area', id: 'vault' }], onSolve: [{ type: 'grantRecord', id: 'rec' }, { type: 'completeChapter' }] },
      ],
    },
    secrets: {
      puzzles: { 'pz-lamp': { target: 'drawer' }, 'pz-mural': { target: 'mural', item: 'lamp' }, 'pz-lock': { answer: '0042' } },
      reveals: { rv: { word: 'up' } },
      hints: { 'pz-lamp': ['l1', 'l2', 'l3'], 'pz-note': ['n1', 'n2', 'n3'], 'pz-mural': ['m1', 'm2', 'm3'], 'pz-lock': ['k1', 'k2', 'k3'], 'pz-prize': ['p1', 'p2', 'p3'] },
    },
  };
}

describe('registries (PUZ-003)', () => {
  it('has a requirement check for every requirement type', () => {
    const s = { ...initialState(tiny().content, 0), areas: ['a'], items: ['i'], clues: ['c'], flags: ['f'], solved: ['p'] };
    expect(requirementChecks.area(s, 'a')).toBe(true);
    expect(requirementChecks.item(s, 'i')).toBe(true);
    expect(requirementChecks.item({ ...s, used: ['i'] }, 'i')).toBe(false);
    expect(requirementChecks.clue(s, 'c')).toBe(true);
    expect(requirementChecks.flag(s, 'f')).toBe(true);
    expect(requirementChecks.solved(s, 'p')).toBe(true);
    expect(requirementChecks.area(s, 'x')).toBe(false);
  });

  it('applies every effect type, idempotently', () => {
    const { content, secrets } = tiny();
    const s = initialState(content, 0);
    const g = { items: [], clues: [], documents: [], records: [], areas: [], reveals: [], collectibles: [] } as Record<string, string[]>;
    const run = () => {
      effectAppliers.grantItem(s, { type: 'grantItem', id: 'lamp' }, g as never, secrets, 5);
      effectAppliers.consumeItem(s, { type: 'consumeItem', id: 'lamp' }, g as never, secrets, 5);
      effectAppliers.grantClue(s, { type: 'grantClue', id: 'glow' }, g as never, secrets, 5);
      effectAppliers.grantDocument(s, { type: 'grantDocument', id: 'doc-note' }, g as never, secrets, 5);
      effectAppliers.grantRecord(s, { type: 'grantRecord', id: 'rec' }, g as never, secrets, 5);
      effectAppliers.grantCollectible(s, { type: 'grantCollectible', id: 'c' }, g as never, secrets, 5);
      effectAppliers.setFlag(s, { type: 'setFlag', id: 'f' }, g as never, secrets, 5);
      effectAppliers.unlockArea(s, { type: 'unlockArea', id: 'vault' }, g as never, secrets, 5);
      effectAppliers.reveal(s, { type: 'reveal', id: 'rv' }, g as never, secrets, 5);
      effectAppliers.completeChapter(s, { type: 'completeChapter' }, g as never, secrets, 5);
    };
    run();
    run();
    expect(s).toMatchObject({ items: ['lamp'], used: ['lamp'], clues: ['glow'], documents: ['doc-note'], records: ['rec'], collectibles: ['c'], flags: ['f'], status: 'completed', completedAt: 5 });
    expect(s.areas).toEqual(['room', 'vault']);
    expect(s.reveals).toEqual({ rv: { word: 'up' } });
    expect(g.items).toEqual(['lamp']); // gained only once
  });

  it('has a handler for every puzzle type, and the engine has no switch per type', async () => {
    expect(Object.keys(handlers).sort()).toEqual(['balance', 'document', 'environmental-reveal', 'hidden-object', 'mechanical', 'numeric-lock', 'row', 'sequence', 'signal', 'symbol-cipher']);
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('shared/puzzle/engine.ts', 'utf8');
    expect(src).not.toMatch(/switch\s*\(/);
    expect(src).not.toMatch(/'hidden-object'|'numeric-lock'|'environmental-reveal'|'sequence'|'mechanical'|'signal'|'balance'/);
  });

  it('sequence: every step once, and only the right order opens it', () => {
    const node = { id: 'pz-valves', type: 'sequence' as const, steps: ['a', 'b', 'c'], requires: [], onSolve: [] };
    const { judge, validate, solution } = handlers.sequence;
    const s = initialState(tiny().content, 0);
    const turn = (answer: string) => judge(node, { answer: 'c,a,b' }, { type: 'submit', puzzle: 'pz-valves', answer });
    expect([turn('c,a,b'), turn('a,b,c'), turn('c,a')]).toEqual(['solve', 'wrong', 'wrong']);
    expect(judge(node, { answer: 'c,a,b' }, { type: 'submit', puzzle: 'pz-other', answer: 'c,a,b' })).toBe('skip');
    expect(validate(node, { answer: 'c,a,b' })).toEqual([]);
    expect(validate(node, { answer: 'c,a,a' })).toEqual(['sequence answer must use every step once']);
    expect(validate({ ...node, steps: ['a', 'a', 'b'] }, { answer: 'a,a,b' })).toEqual(['sequence needs at least three different steps']);
    expect(solution(node, { answer: 'c,a,b' })).toEqual({ type: 'submit', puzzle: 'pz-valves', answer: 'c,a,b' });
  });

  it('mechanical: every control on its own option, together', () => {
    const controls = [{ id: 'left', options: ['fox', 'bird'] }, { id: 'right', options: ['fox', 'bird'] }];
    const node = { id: 'pz-stage', type: 'mechanical' as const, controls, distinct: true, requires: [], onSolve: [] };
    const { judge, validate } = handlers.mechanical;
    const set = (answer: string) => judge(node, { answer: 'bird,fox' }, { type: 'submit', puzzle: 'pz-stage', answer });
    expect([set('bird,fox'), set('fox,bird'), set('bird')]).toEqual(['solve', 'wrong', 'wrong']);
    expect(validate(node, { answer: 'bird,fox' })).toEqual([]);
    expect(validate(node, { answer: 'fox,fox' })).toEqual(['mechanical answer uses an option twice']);
    expect(validate({ ...node, distinct: false }, { answer: 'fox,fox' })).toEqual([]);
    expect(validate(node, { answer: 'bird,king' })).toEqual(['mechanical answer must give every control one of its options']);
    expect(validate({ ...node, controls: controls.slice(1) }, { answer: 'fox' })).toEqual(['mechanical needs at least two controls with two options each']);
  });

  it('signal: the same short and long flashes', () => {
    const node = { id: 'pz-lamp', type: 'signal' as const, requires: [], onSolve: [] };
    const { judge, validate } = handlers.signal;
    const send = (answer: string) => judge(node, { answer: '.-.' }, { type: 'submit', puzzle: 'pz-lamp', answer });
    expect([send('.-.'), send('.-'), send('-.-')]).toEqual(['solve', 'wrong', 'wrong']);
    expect(validate(node, { answer: '.-.' })).toEqual([]);
    for (const answer of ['.-', '.-x', '.'.repeat(17)]) expect(validate(node, { answer }), answer).toHaveLength(1);
  });

  it('balance: the answer is a weight the discs can make', () => {
    const node = { id: 'pz-hoist', type: 'balance' as const, weights: [10, 20, 40], requires: [], onSolve: [] };
    const { judge, validate } = handlers.balance;
    expect(judge(node, { answer: '50' }, { type: 'submit', puzzle: 'pz-hoist', answer: '50' })).toBe('solve');
    expect(judge(node, { answer: '50' }, { type: 'submit', puzzle: 'pz-hoist', answer: '60' })).toBe('wrong');
    expect(validate(node, { answer: '50' })).toEqual([]);
    for (const answer of ['0', '55', '80', 'x']) expect(validate(node, { answer }), answer).toHaveLength(1);
  });

  it('compares answers in full', () => {
    expect(sameAnswer('2714', '2714')).toBe(true);
    expect(sameAnswer('2715', '2714')).toBe(false);
    expect(sameAnswer('271', '2714')).toBe(false);
  });
});

describe('apply (VS-001)', () => {
  const { content, secrets } = tiny();
  const s0 = initialState(content, 1000);

  it('does not change the state it is given', () => {
    const before = structuredClone(s0);
    apply(content, secrets, s0, { type: 'examine', iid: 'drawer' }, 0);
    expect(s0).toEqual(before);
  });

  it('hidden object: the right object solves, any other is just looked at', () => {
    const miss = apply(content, secrets, s0, { type: 'examine', iid: 'box' }, 0);
    expect(miss.outcome).toBe('ok');
    expect(miss.state.seen).toEqual(['box']);
    const hit = apply(content, secrets, s0, { type: 'examine', iid: 'drawer' }, 0);
    expect(hit.outcome).toBe('solved');
    expect(hit.gained.items).toEqual(['lamp']);
    expect(apply(content, secrets, hit.state, { type: 'examine', iid: 'drawer' }, 0).outcome).toBe('already_solved');
  });

  it('document: activating the target solves; reading another document just files it', () => {
    const r = apply(content, secrets, s0, { type: 'activate', iid: 'note' }, 0);
    expect(r.outcome).toBe('solved');
    expect(r.state.clues).toContain('code-note');
    expect(r.state.documents).toEqual(['doc-note']);
  });

  it('environmental reveal: needs the item; wrong target has no effect and says why', () => {
    expect(apply(content, secrets, s0, { type: 'use', item: 'lamp', iid: 'mural' }, 0).outcome).toBe('invalid');
    const withLamp = apply(content, secrets, s0, { type: 'examine', iid: 'drawer' }, 0).state;
    const wrong = apply(content, secrets, withLamp, { type: 'use', item: 'lamp', iid: 'wall' }, 0);
    expect(wrong.outcome).toBe('no_effect');
    expect(wrong.text).toBe('wall.nothing');
    const right = apply(content, secrets, withLamp, { type: 'use', item: 'lamp', iid: 'mural' }, 0);
    expect(right.outcome).toBe('solved');
    expect(right.state.reveals.rv).toEqual({ word: 'up' });
    expect(right.gained.reveals).toEqual(['rv']);
  });

  it('numeric lock: wrong answers count, malformed ones too, the right one opens and completes its deduction', () => {
    const w = apply(content, secrets, s0, { type: 'submit', puzzle: 'pz-lock', answer: '1234' }, 0);
    expect(w.outcome).toBe('wrong');
    expect(w.state.attempts['pz-lock']).toBe(1);
    expect(apply(content, secrets, w.state, { type: 'submit', puzzle: 'pz-lock', answer: '42' }, 0).state.attempts['pz-lock']).toBe(2);
    expect(apply(content, secrets, s0, { type: 'submit', puzzle: 'pz-lock', answer: 'abcd' }, 0).outcome).toBe('wrong');
    const ok = apply(content, secrets, s0, { type: 'submit', puzzle: 'pz-lock', answer: '0042' }, 0);
    expect(ok.outcome).toBe('solved');
    expect(ok.solved).toEqual(['pz-lock', 'pz-think']);
    expect(ok.gained.areas).toEqual(['vault']);
    // a repeat is harmless (05 §5)
    expect(apply(content, secrets, ok.state, { type: 'submit', puzzle: 'pz-lock', answer: '0042' }, 0).outcome).toBe('already_solved');
    expect(apply(content, secrets, ok.state, { type: 'submit', puzzle: 'pz-lock', answer: '9999' }, 0).outcome).toBe('no_effect');
  });

  it('objects in a closed area cannot be touched; unknown objects are invalid', () => {
    expect(apply(content, secrets, s0, { type: 'activate', iid: 'prize' }, 0).outcome).toBe('locked');
    expect(apply(content, secrets, s0, { type: 'examine', iid: 'nope' }, 0).outcome).toBe('invalid');
    expect(apply(content, secrets, s0, { type: 'submit', puzzle: 'nope', answer: '1' }, 0).outcome).toBe('invalid');
  });

  it('completing the chapter is reported once', () => {
    const open = apply(content, secrets, s0, { type: 'submit', puzzle: 'pz-lock', answer: '0042' }, 0).state;
    const done = apply(content, secrets, open, { type: 'activate', iid: 'prize' }, 77);
    expect(done.completed).toBe(true);
    expect(done.state).toMatchObject({ status: 'completed', completedAt: 77, records: ['rec'] });
    expect(apply(content, secrets, done.state, { type: 'activate', iid: 'prize' }, 78).completed).toBe(false);
  });
});

describe('validation (PUZ-002)', () => {
  it('accepts the tiny chapter', () => {
    const { content, secrets } = tiny();
    expect(validateChapter(content, secrets)).toEqual([]);
  });

  // at least ten broken chapters, each with a meaningful message
  const broken: [string, (c: ChapterContent, s: ChapterSecrets) => void, RegExp][] = [
    ['duplicate puzzle id', (c) => c.puzzles.push({ ...c.puzzles[0] }), /duplicate id pz-lamp/],
    ['unknown puzzle type', (c) => ((c.puzzles[0] as { type: string }).type = 'riddle'), /unknown type riddle/],
    ['requirement nobody produces', (c) => c.puzzles[2].requires.push({ type: 'flag', id: 'ghost' }), /flag:ghost is never produced/],
    ['effect of an unknown item', (c) => c.puzzles[0].onSolve.push({ type: 'grantItem', id: 'sword' }), /grantItem of unknown sword/],
    ['interaction in an unknown area', (c) => (c.interactions[0].area = 'attic'), /unknown area attic/],
    ['keypad without a lock', (c) => (c.interactions[5].puzzle = undefined), /keypad needs a puzzle/],
    ['read without a document', (c) => (c.interactions[2].doc = 'doc-x'), /read needs a document/],
    ['lock without its answer', (_c, s) => delete s.puzzles['pz-lock'], /answer must have `digits` digits/],
    ['lock answer of the wrong length', (_c, s) => (s.puzzles['pz-lock'] = { answer: '42' }), /answer must have/],
    ['hidden object without a target', (_c, s) => delete s.puzzles['pz-lamp'], /needs a secret target/],
    ['secret target that is not an object', (_c, s) => (s.puzzles['pz-lamp'] = { target: 'moon' }), /secret target moon/],
    ['two chapter endings', (c) => c.puzzles[1].onSolve.push({ type: 'completeChapter' }), /exactly one completeChapter/],
    ['no story record', (c) => ((c.records = []), (c.puzzles[5].onSolve = [{ type: 'completeChapter' }])), /needs a story record/],
    ['no hidden object', (c) => (c.puzzles[0].type = 'document', (c.puzzles[0].target = 'drawer')), /at least one hidden object/],
    ['examine that opens an area', (c) => (c.interactions[0].onExamine = [{ type: 'unlockArea', id: 'vault' }]), /only through a puzzle/],
    ['two areas on one cell', (c) => (c.areas[1].cell = { x: 0, y: 0 }), /used twice/],
    ['hints for an unknown puzzle', (_c, s) => (s.hints['pz-x'] = ['a', 'b', 'c']), /hints: unknown puzzle pz-x/],
  ];
  it.each(broken)('rejects %s', (_name, breakIt, message) => {
    const { content, secrets } = tiny();
    breakIt(content, secrets);
    const errors = validateChapter(content, secrets);
    expect(errors.join('\n')).toMatch(message);
  });

  it('rejects a cycle (05 §4.3)', () => {
    const { content, secrets } = tiny();
    // the lamp now needs the glow, and the glow needs the lamp
    content.puzzles[0].requires.push({ type: 'clue', id: 'glow' });
    expect(topoOrder(content)).toBeNull();
    expect(validateChapter(content, secrets)).toContain('chapter: puzzle graph has a cycle');
  });
});

describe('hints (PUZ-005)', () => {
  const { content, secrets } = tiny();

  it('targets the first open puzzle in dependency order; the lock waits for its knowledge', () => {
    let s = initialState(content, 0);
    expect(hintTarget(content, s)?.id).toBe('pz-lamp');
    s = apply(content, secrets, s, { type: 'examine', iid: 'drawer' }, 0).state;
    expect(hintTarget(content, s)?.id).toBe('pz-note');
    s = apply(content, secrets, s, { type: 'use', item: 'lamp', iid: 'mural' }, 0).state;
    expect(hintTarget(content, s)?.id).toBe('pz-note'); // glow seen, note unread: the note first
    s = apply(content, secrets, s, { type: 'activate', iid: 'note' }, 0).state;
    expect(hintTarget(content, s)?.id).toBe('pz-lock');
  });

  it('opens levels one at a time and counts each new level once', () => {
    const s = initialState(content, 0);
    expect(takeHint(content, secrets, s, 2)).toBeNull();
    const h1 = takeHint(content, secrets, s, 1)!;
    expect(h1).toMatchObject({ target: 'pz-lamp', text: 'l1' });
    expect(takeHint(content, secrets, h1.state, 3)).toBeNull();
    const h2 = takeHint(content, secrets, h1.state, 2)!;
    const again = takeHint(content, secrets, h2.state, 1)!;
    expect(again.state.hintsUsed).toBe(2);
    expect(takeHint(content, secrets, h2.state, 3)!.text).toBe('l3');
  });
});

describe('solver (PUZ-008)', () => {
  it('solves the tiny chapter without guessing', () => {
    const { content, secrets } = tiny();
    const r = solve(content, secrets);
    expect(r.completed).toBe(true);
    expect(r.actions.map((a) => a.type)).toEqual(['examine', 'activate', 'use', 'submit', 'activate']);
  });

  it('gets stuck when a step is impossible', () => {
    const { content, secrets } = tiny();
    secrets.puzzles['pz-lamp'] = { target: 'mural' }; // the lamp is now "hidden" where nobody gets it first
    content.puzzles[0].requires.push({ type: 'item', id: 'lamp' });
    expect(solve(content, secrets).completed).toBe(false);
  });
});
