/** The chapter list: what is open, which chapter is played, and the variant of each new game. */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../shared/content/chapters';
import { CHAPTER_001 } from '../../shared/content/chapters/chapter-001';
import { CHAPTER_002 } from '../../shared/content/chapters/chapter-002';
import { CHAPTER_003 } from '../../shared/content/chapters/chapter-003';
import { initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';
import { LocalAuthority } from '../../src/mobile/chapter/authority';
import { chooseChapter, fillVars, nextChapter, overview } from '../../src/mobile/chapter/chapters';
import { parseSave, progressKey, SAVE_VERSION, type ProgressStore } from '../../src/mobile/chapter/store';

const fresh = (c = CHAPTER_001) => initialState(c.content, 0);
const done = (c = CHAPTER_001) => solve(c.content, c.secrets, 0).state;
const rows = (...states: ReturnType<typeof fresh>[]) => overview(CHAPTERS, new Map(states.map((s) => [s.chapter, s])));

describe('chapter list', () => {
  it('opens each chapter only when the one before it is completed', () => {
    expect(rows(fresh(), fresh(CHAPTER_002)).map((r) => r.status)).toEqual(['new', 'locked', 'locked']);
    expect(rows({ ...fresh(), seen: ['a-seal'] }, fresh(CHAPTER_002)).map((r) => r.status)).toEqual(['active', 'locked', 'locked']);
    const after = rows(done(), fresh(CHAPTER_002));
    expect(after.map((r) => r.status)).toEqual(['completed', 'new', 'locked']);
    expect(rows(done(), done(CHAPTER_002)).map((r) => r.status)).toEqual(['completed', 'completed', 'new']);
    expect(after[0].records).toEqual(['record-meridian-001']);
  });

  it('plays the saved choice if it is open, else the first unfinished chapter', () => {
    expect(chooseChapter(rows(fresh()), 'chapter-002')).toBe(CHAPTER_001); // still locked
    expect(chooseChapter(rows(done()), null)).toBe(CHAPTER_002);
    expect(chooseChapter(rows(done()), 'chapter-001')).toBe(CHAPTER_001);
    expect(chooseChapter(rows(done(), done(CHAPTER_002)), null)).toBe(CHAPTER_003);
    expect(chooseChapter(rows(done(), done(CHAPTER_002), done(CHAPTER_003)), null)).toBe(CHAPTER_003); // all finished: the last one
    expect(nextChapter(CHAPTERS, 'chapter-001')).toBe(CHAPTER_002);
    expect(nextChapter(CHAPTERS, 'chapter-002')).toBe(CHAPTER_003);
    expect(nextChapter(CHAPTERS, 'chapter-003')).toBeUndefined();
  });

  it('fills known values into a text and leaves the rest alone', () => {
    expect(fillVars('{code}, again {code}; {other}', { code: '1836' })).toBe('1836, again 1836; {other}');
  });
});

describe('the variant of a game', () => {
  const memory = () => {
    const data = new Map<string, string>();
    const store: ProgressStore = {
      get: async (k) => data.get(k) ?? null,
      set: async (k, v) => void data.set(k, v),
      remove: async (k) => void data.delete(k),
    };
    return { data, store };
  };
  const boot = async (store: ProgressStore, roll: number) => {
    const a = new LocalAuthority(CHAPTER_002.content, (v) => CHAPTER_002.vary(v).secrets, store, () => 0, () => roll);
    return { a, s: await a.load() };
  };

  it('is rolled for a new game, kept over a restart of the app, and rolled again on reset', async () => {
    const { store } = memory();
    const one = await boot(store, 11);
    expect(one.s.variant).toBe(11);
    await one.a.act({ type: 'examine', iid: 'd-ev-box' });
    const two = await boot(store, 22);
    expect(two.s.variant).toBe(11);
    expect((await two.a.reset()).variant).toBe(22);
  });

  it('the lock takes the code of this game, not the designed one', async () => {
    const { a } = await boot(memory().store, 11);
    const code = CHAPTER_002.vary(11).vars.code;
    expect(code).not.toBe('1836');
    expect((await a.act({ type: 'submit', puzzle: 'pz-vault-lock', answer: '1836' })).outcome).toBe('wrong');
    expect((await a.act({ type: 'submit', puzzle: 'pz-vault-lock', answer: code })).outcome).toBe('solved');
  });

  it('a save from before variants goes on as the designed game; a broken variant is no save', () => {
    const { variant: _variant, ...old } = fresh();
    const file = (state: object) => JSON.stringify({ v: SAVE_VERSION, state });
    expect(parseSave(file(old), CHAPTER_001.content)?.state.variant).toBe(0);
    expect(parseSave(file({ ...old, variant: 'x' }), CHAPTER_001.content)).toBeNull();
    expect(progressKey('chapter-002')).toBe('endlessia.progress.chapter-002');
  });
});
