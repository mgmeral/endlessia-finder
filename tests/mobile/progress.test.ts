/** VS-005: local progress survives a restart; a broken or foreign save starts the chapter over. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_001 } from '../../shared/content/chapters/chapter-001';
import { CH001 } from '../../shared/content/chapters/chapter-001/content';
import { CH001_SECRETS } from '../../shared/content/chapters/chapter-001/secret';
import { initialState } from '../../shared/puzzle/engine';
import { LocalAuthority } from '../../src/mobile/chapter/authority';
import { ChapterSource } from '../../src/mobile/chapter/ChapterSource';
import { migrate, parseSave, progressKey, SAVE_VERSION, type ProgressStore } from '../../src/mobile/chapter/store';

class MemoryStore implements ProgressStore {
  data = new Map<string, string>();
  async get(key: string) {
    return this.data.get(key) ?? null;
  }
  async set(key: string, value: string) {
    this.data.set(key, value);
  }
  async remove(key: string) {
    this.data.delete(key);
  }
}

/** A fresh app start on the same device storage. */
const boot = async (store: ProgressStore, now = 1000) => {
  const a = new LocalAuthority(CH001, CH001_SECRETS, store, () => now);
  await a.load();
  return a;
};

describe('local progress (VS-005)', () => {
  it('starts fresh with an empty store', async () => {
    const a = await boot(new MemoryStore());
    expect(await a.load()).toEqual(initialState(CH001, 1000));
    expect(a.lastRoom()).toBeUndefined();
  });

  it('keeps inventory, journal, flags, attempts and room across a restart', async () => {
    const store = new MemoryStore();
    const a = await boot(store);
    await a.act({ type: 'examine', iid: 'b-telescope-tube' });
    await a.act({ type: 'activate', iid: 'c-astronomy-journal' });
    await a.act({ type: 'submit', puzzle: 'pz-archive-lock', answer: '0000' });
    await a.hint(1);
    a.rememberRoom({ x: 1, y: 2 });

    const b = await boot(store, 5000);
    const s = await b.load();
    expect(s.items).toEqual(['item-brass-lens']);
    expect(s.documents).toEqual(['doc-astronomy-journal']);
    expect(s.clues).toContain('clue-symbol-table');
    expect(s.flags).toContain('tube-opened');
    expect(s.attempts['pz-archive-lock']).toBe(1);
    expect(s.hintsUsed).toBe(1);
    expect(s.startedAt).toBe(1000); // the clock of the chapter is not restarted
    expect(b.lastRoom()).toEqual({ x: 1, y: 2 });
  });

  it('plays the whole chapter across restarts and stays completed', async () => {
    const store = new MemoryStore();
    for (const action of [
      { type: 'examine', iid: 'b-telescope-tube' },
      { type: 'activate', iid: 'c-astronomy-journal' },
      { type: 'use', item: 'item-brass-lens', iid: 'd-faint-marks' },
      { type: 'submit', puzzle: 'pz-archive-lock', answer: '2714' },
      { type: 'activate', iid: 'e-record-case' },
    ] as const) {
      const a = await boot(store);
      await a.act(action);
    }
    const s = await (await boot(store)).load();
    expect(s.status).toBe('completed');
    expect(s.records).toEqual(['record-meridian-001']);
    expect(s.reveals['rv-inscription']).toEqual({ symbols: ['crescent', 'eye', 'key', 'star'] });
  });

  it('restart clears the chapter', async () => {
    const store = new MemoryStore();
    const a = await boot(store);
    await a.act({ type: 'examine', iid: 'b-telescope-tube' });
    await a.reset();
    expect((await (await boot(store)).load()).items).toEqual([]);
  });

  it('does not write when nothing changed', async () => {
    const store = new MemoryStore();
    const a = await boot(store);
    await a.act({ type: 'examine', iid: 'b-tube-1' }); // seen: a change
    const once = store.data.get(progressKey(CH001.id));
    await a.act({ type: 'examine', iid: 'b-tube-1' });
    expect(store.data.get(progressKey(CH001.id))).toBe(once);
  });

  const good = () => ({ v: SAVE_VERSION, state: initialState(CH001, 1), room: { x: 2, y: 1 } });
  it.each([
    ['nothing', null],
    ['not JSON', '{oops'],
    ['another format version', JSON.stringify({ ...good(), v: 99 })],
    ['another chapter', JSON.stringify({ ...good(), state: { ...good().state, chapter: 'chapter-002' } })],
    ['a list that is not a list', JSON.stringify({ ...good(), state: { ...good().state, items: 'lens' } })],
    ['a bad counter', JSON.stringify({ ...good(), state: { ...good().state, attempts: { x: 'many' } } })],
    ['a bad status', JSON.stringify({ ...good(), state: { ...good().state, status: 'won' } })],
    ['a newer content version', JSON.stringify({ ...good(), state: { ...good().state, contentVersion: 2 } })],
  ])('treats %s as no save', (_name, raw) => {
    expect(parseSave(raw, CH001)).toBeNull();
  });

  it('reads a good save, dropping a malformed room', () => {
    expect(parseSave(JSON.stringify(good()), CH001)?.room).toEqual({ x: 2, y: 1 });
    expect(parseSave(JSON.stringify({ ...good(), room: { x: 'a' } }), CH001)?.room).toBeUndefined();
  });

  it('has a migration hook that keeps the current version as is', () => {
    const s = initialState(CH001, 1);
    expect(migrate(s, CH001)).toBe(s);
  });

  it('plays on when the device storage fails', async () => {
    const broken: ProgressStore = {
      get: async () => {
        throw new Error('io');
      },
      set: async () => {
        throw new Error('io');
      },
      remove: async () => {},
    };
    const a = await boot(broken);
    const r = await a.act({ type: 'examine', iid: 'b-telescope-tube' });
    expect(r.outcome).toBe('solved');
  });
});

describe('ChapterSource (ENG-001/003)', () => {
  it('keeps the camera out of the closed archive and opens it with the lock', () => {
    const src = new ChapterSource(CHAPTER_001, initialState(CH001, 0));
    expect(src.canEnter(1, 1)).toBe(true);
    expect(src.canEnter(1, 0)).toBe(false);
    expect(src.isExplored(1, 0)).toBe(false);
    expect(src.canEnter(0, 1)).toBe(false); // no room there at all
    const v = src.version;
    const open = { ...initialState(CH001, 0), areas: [...CH001.startAreas, 'archive'], flags: ['archive-open'] };
    const changed = src.update(open);
    expect(src.canEnter(1, 0)).toBe(true);
    expect(changed).toEqual([{ x: 1, y: 1 }]); // the hall's wall gets its doorway
    expect(src.version).toBeGreaterThan(v);
  });

  it('reports only rooms whose picture changed, and closed rooms after a restart', () => {
    const s0 = initialState(CH001, 0);
    const src = new ChapterSource(CHAPTER_001, s0);
    expect(src.update({ ...s0, seen: ['b-tube-1'] })).toEqual([]);
    expect(src.update({ ...s0, flags: ['tube-opened'] })).toEqual([{ x: 2, y: 1 }]);
    expect(src.update({ ...s0, areas: [...CH001.startAreas, 'archive'] })).toEqual([{ x: 2, y: 1 }]); // the tube closes again
    expect(src.update(s0)).toEqual([{ x: 1, y: 0 }]); // the archive goes back into fog
  });
});
