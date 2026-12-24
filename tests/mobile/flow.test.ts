/**
 * VS-007 (code level): the whole Chapter 1 flow as the screen drives it. Taps go through the map's
 * pick ids, actionForPick, the LocalAuthority and inspectView, over a device store that is "restarted"
 * along the way. No renderer, no engine, no device: visual and native behaviour are NOT covered.
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../shared/content/chapters';
import { CH001 } from '../../shared/content/chapters/chapter-001/content';
import { CHAPTER_001 } from '../../shared/content/chapters/chapter-001';
import { chapter001Cells } from '../../shared/content/chapters/chapter-001/map';
import { CH001_SECRETS } from '../../shared/content/chapters/chapter-001/secret';
import { apply, initialState, interactionText } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';
import type { ChapterState } from '../../shared/puzzle/model';
import type { IsoCell } from '../../shared/world/iso/types';
import { LocalAuthority } from '../../src/mobile/chapter/authority';
import { ChapterSource } from '../../src/mobile/chapter/ChapterSource';
import { actionForPick, foundText, gainedLines, inspectView, leavesUseMode, lockNudge, opensPage, RoomTitle } from '../../src/mobile/chapter/flow';
import type { ProgressStore } from '../../src/mobile/chapter/store';

class MemoryStore implements ProgressStore {
  data = new Map<string, string>();
  async get(k: string) {
    return this.data.get(k) ?? null;
  }
  async set(k: string, v: string) {
    this.data.set(k, v);
  }
  async remove(k: string) {
    this.data.delete(k);
  }
}

/** The engine pick id of an object, as RoomView reports it (`i<k>` items, `a<k>` wall art). */
function pickOf(state: ChapterState, iid: string): { cell: IsoCell; id: string } {
  for (const cell of chapter001Cells({ flags: state.flags, reveals: state.reveals })) {
    const k = cell.items.findIndex((it) => it.p.iid === iid);
    if (k >= 0) return { cell, id: `i${k}` };
    const a = cell.art.findIndex((x) => x.p.iid === iid);
    if (a >= 0) return { cell, id: `a${a}` };
  }
  throw new Error(`${iid} is not on the map`);
}

/** A player on one device: taps, sheet buttons, the keypad; restart() is closing and reopening the app. */
class Player {
  auth!: LocalAuthority;
  state!: ChapterState;
  held: string | null = null;
  clock = 1_000;
  constructor(readonly store = new MemoryStore()) {}
  async restart() {
    this.auth = new LocalAuthority(CH001, CH001_SECRETS, this.store, () => this.clock);
    this.state = await this.auth.load();
    this.held = null; // use mode is not saved
  }
  async tap(iid: string) {
    const { cell, id } = pickOf(this.state, iid);
    const pick = actionForPick(cell, ['p0', id], this.held); // a person id first: it is skipped
    expect(pick?.iid).toBe(iid);
    const r = await this.auth.act(pick!.action);
    this.state = r.state;
    if (this.held && leavesUseMode(r.outcome)) this.held = null;
    return { r, view: inspectView(CH001, this.state, iid)! };
  }
  async button(iid: string) {
    const r = await this.auth.act({ type: 'activate', iid });
    this.state = r.state;
    return r;
  }
  async code(answer: string) {
    const r = await this.auth.act({ type: 'submit', puzzle: 'pz-archive-lock', answer });
    this.state = r.state;
    return r;
  }
}

describe('Chapter 1 played through the screen logic', () => {
  it('plays from the first tap to the record, with restarts in between', async () => {
    const p = new Player();
    await p.restart();
    expect(p.state.status).toBe('active');

    // hall: the door and the keypad tell what is needed
    let t = await p.tap('a-archive-door');
    expect(t.view.text).toBe('ch001.a-archive-door.text');
    expect(gainedLines(CH001, t.r)).toEqual([{ kind: 'note' }]);
    t = await p.tap('a-keypad');
    expect(t.view.verb).toBe('keypad');
    t = await p.tap('a-meridian-seal');
    expect(gainedLines(CH001, t.r)).toEqual([{ kind: 'symbol' }]);
    t = await p.tap('a-visitor-book');
    expect(t.view.verb).toBe('read');
    await p.button('a-visitor-book');
    expect(p.state.documents).toEqual(['doc-visitor-book']);

    // workshop: the wrong tube is just a pipe, the navy tube gives the lens
    t = await p.tap('b-tube-1');
    expect(t.r.outcome).toBe('ok');
    t = await p.tap('b-telescope-tube');
    expect(t.r.outcome).toBe('solved');
    expect(gainedLines(CH001, t.r)).toEqual([{ kind: 'item', title: 'ch001.item.lens.title' }]);
    expect(t.view.text).toBe('ch001.b-telescope-tube.open');

    await p.restart(); // app closed in the workshop
    expect(p.state.items).toEqual(['item-brass-lens']);

    // using the lens on the wrong things changes nothing and keeps use mode
    p.held = 'item-brass-lens';
    t = await p.tap('b-telescope');
    expect(t.r).toMatchObject({ outcome: 'no_effect', text: 'ch001.b-telescope.use' });
    expect(p.held).toBe('item-brass-lens');
    t = await p.tap('d-star-chart');
    expect(t.r.outcome).toBe('no_effect');

    // observation room: the lens reveals the inscription; the sheet draws the order every time
    t = await p.tap('d-faint-marks');
    expect(t.r.outcome).toBe('solved');
    expect(p.held).toBeNull();
    expect(t.view).toMatchObject({ title: 'ch001.d-inscription.title', symbols: ['crescent', 'eye', 'key', 'star'] });
    t = await p.tap('d-faint-marks');
    expect(t.view.symbols).toEqual(['crescent', 'eye', 'key', 'star']);
    expect(p.state.used).toEqual(['item-brass-lens']);

    // library: the chart names the symbols, the journal gives the numbers
    await p.tap('c-symbol-chart');
    t = await p.tap('c-astronomy-journal');
    expect(t.view.verb).toBe('read');
    const read = await p.button('c-astronomy-journal');
    expect(read.solved).toEqual(['pz-read-journal']);

    // three wrong codes light up the hint button (05 §5)
    for (const c of ['1234', '7214', '4172']) expect((await p.code(c)).outcome).toBe('wrong');
    expect(lockNudge(CH001, p.state)).toBe(true);

    await p.restart(); // closed at the keypad
    expect(lockNudge(CH001, p.state)).toBe(true);
    const open = await p.code('2714');
    expect(open.solved).toEqual(['pz-archive-lock', 'pz-decode-symbols']);
    expect(lockNudge(CH001, p.state)).toBe(false);
    expect((await p.tap('a-keypad')).view.verb).toBeNull(); // nothing left to type

    // archive: take the record, the chapter ends once
    t = await p.tap('e-record-case');
    expect(t.view.verb).toBe('take');
    p.clock = 1_000 + 17 * 60_000;
    const end = await p.button('e-record-case');
    expect(end.completed).toBe(true);
    expect((await p.tap('e-record-case')).view).toMatchObject({ text: 'ch001.e-record-case.empty', verb: null });

    await p.restart();
    expect(p.state).toMatchObject({ status: 'completed', completedAt: 1_000 + 17 * 60_000, records: ['record-meridian-001'] });
    // a finished chapter can still be walked through: every door stays open (05 §8)
    const src = new ChapterSource(CHAPTER_001, p.state);
    for (const a of CH001.areas) expect(src.canEnter(a.cell.x, a.cell.y)).toBe(true);
  });

  it('a tap on nothing of the chapter is not an action', () => {
    const cell = chapter001Cells({ flags: [], reveals: {} }).find((c) => c.x === 1 && c.y === 1)!;
    const window = cell.art.findIndex((a) => a.asset === 'window');
    expect(actionForPick(cell, [`a${window}`], null)).toBeNull();
    expect(actionForPick(cell, [], null)).toBeNull();
    expect(actionForPick(undefined, ['i0'], null)).toBeNull();
  });

  it('a tap on a thing to read opens its page; the held item, a closed room and other things do not', () => {
    for (const { content, secrets } of CHAPTERS) {
      const open = solve(content, secrets, 1).state;
      const fresh = { ...initialState(content, 0), areas: open.areas };
      for (const i of content.interactions) {
        const look = { type: 'examine' as const, iid: i.iid };
        // a page shut away behind a puzzle of its own can only be read once that is done
        const shut = content.puzzles.some((p) => p.type === 'document' && p.target === i.iid && p.requires.some((r) => r.type !== 'area'));
        expect(opensPage(content, look, { state: open, outcome: 'ok' }), i.iid).toBe(i.verb === 'read');
        expect(opensPage(content, look, { state: fresh, outcome: 'ok' }), i.iid).toBe(i.verb === 'read' && !shut);
        expect(opensPage(content, look, { state: open, outcome: 'locked' }), i.iid).toBe(false);
        expect(opensPage(content, { type: 'use', item: 'item-any', iid: i.iid }, { state: open, outcome: 'invalid' }), i.iid).toBe(false);
      }
    }
  });

  it('restarting the chapter from Profile empties everything and closes the archive again', async () => {
    const p = new Player();
    await p.restart();
    await p.code('2714');
    await p.tap('b-telescope-tube');
    p.state = await p.auth.reset();
    await p.restart();
    expect(p.state.areas).toEqual(CH001.startAreas);
    expect(p.state.items).toEqual([]);
    expect(new ChapterSource(CHAPTER_001, p.state).canEnter(1, 0)).toBe(false);
  });

  it('every chapter: an object offers the item it waits for once it can be used, and nothing else does', async () => {
    for (const c of CHAPTERS) {
      const secrets = c.vary(7).secrets;
      const auth = new LocalAuthority(c.content, secrets, new MemoryStore(), () => 1);
      let state = await auth.load();
      const offers = () => c.content.interactions.flatMap((i) => auth.usableOn(state, i.iid) ?? []);
      let used = 0;
      for (const action of solve(c.content, secrets, 1).actions) {
        if (action.type === 'use') {
          used++;
          expect(auth.usableOn(state, action.iid), c.content.id).toBe(action.item);
          expect(offers(), c.content.id).toContain(action.item);
        }
        // never an item the player does not hold, and each on one object only
        for (const item of offers()) expect(state.items.includes(item) && !state.used.includes(item)).toBe(true);
        expect(new Set(offers()).size).toBe(offers().length);
        state = (await auth.act(action)).state;
        if (action.type === 'use') expect(auth.usableOn(state, action.iid), c.content.id).toBeNull();
      }
      expect(used, c.content.id).toBeGreaterThan(0);
      expect(offers()).toEqual([]);
    }
  });

  it('every chapter: a find by looking tells how it was found, and only once', () => {
    for (const { content, secrets, key } of CHAPTERS) {
      let s = initialState(content, 0);
      for (const action of solve(content, secrets, 1).actions) {
        const r = apply(content, secrets, s, action, 0);
        const before = action.type === 'examine' ? interactionText(content, s, action.iid)!.text : null;
        expect(foundText(content, action, r), key).toBe(r.gained.items.length ? before : null);
        if (action.type === 'examine') expect(foundText(content, action, apply(content, secrets, r.state, action, 0))).toBeNull();
        s = r.state;
      }
    }
  });

  it('hints follow progress and stay readable after a restart', async () => {
    const p = new Player();
    await p.restart();
    expect(p.auth.hintStatus(p.state)).toEqual({ target: 'pz-find-lens', seen: 0 });
    await p.auth.hint(1);
    await p.auth.hint(2);
    await p.restart();
    expect(p.auth.shownHints(p.state)).toEqual(['ch001.hint.lens.1', 'ch001.hint.lens.2']);
    expect(p.state.hintsUsed).toBe(2);
    await p.tap('b-telescope-tube');
    expect(p.auth.hintStatus(p.state)).toEqual({ target: 'pz-read-journal', seen: 0 });
    expect(p.auth.shownHints(p.state)).toEqual([]);
    expect(await p.auth.hint(3)).toBeNull(); // no skipping levels
  });
});

describe('the header names an open room (VS-008)', () => {
  it('keeps the last open room over a closed room or empty space; a picked object names its room until released', async () => {
    const p = new Player();
    await p.restart();
    const t = new RoomTitle(new ChapterSource(CHAPTER_001, p.state));
    expect(t.area).toBeNull(); // before the camera reports anything: the chapter label
    expect(t.camera(1, 1)).toBe('entrance-hall');
    expect(t.camera(1, 0)).toBe('entrance-hall'); // the locked archive (P-1)
    expect(t.camera(5, 5)).toBe('entrance-hall'); // outside the map
    expect(t.release()).toBe('entrance-hall');
    // an object of the observation room, while the glide to it ends over the workshop (P-2)
    expect(t.picked(2, 2)).toBe('observation-room');
    expect(t.camera(2, 1)).toBe('observation-room');
    expect(t.release()).toBe('workshop');
    // a pick in a closed room names nothing and holds nothing
    expect(t.picked(1, 0)).toBe('workshop');
    expect(t.camera(2, 2)).toBe('observation-room');
  });

  it('names the archive once it is open', async () => {
    const p = new Player();
    await p.restart();
    await p.code('2714');
    const t = new RoomTitle(new ChapterSource(CHAPTER_001, p.state));
    expect(t.camera(1, 0)).toBe('archive');
  });
});
