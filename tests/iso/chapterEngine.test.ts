/**
 * VS-007.1: the engine changes of VS-001…006, on the real IsoEngine and RoomView (tests/helpers/browser.ts
 * explains the stand-ins: canvases that draw nothing and a test-driven ticker instead of WebGL).
 * Progress comes from the real LocalAuthority and ChapterSource, wired as ChapterScreen wires them.
 * What is on screen is read back from the Pixi scene: room containers, their layers, the world transform.
 * Nothing here says how the rooms look: visual behaviour stays NOT TESTED.
 */
import { mount, roomCenter, setReducedMotion, unmountAll, type Mounted } from '../helpers/browser';
import type { Container } from 'pixi.js';
import { afterEach, describe, expect, it } from 'vitest';
import { CH001 } from '../../shared/content/chapters/chapter-001/content';
import { CHAPTER_001 } from '../../shared/content/chapters/chapter-001';
import { chapter001Cells } from '../../shared/content/chapters/chapter-001/map';
import { iidOf } from '../../shared/content/chapters/kit';
import { CH001_SECRETS } from '../../shared/content/chapters/chapter-001/secret';
import { initialState } from '../../shared/puzzle/engine';
import type { Action, ChapterState } from '../../shared/puzzle/model';
import { ROOM, WALL_H } from '../../shared/world/iso/plan';
import type { IsoCell } from '../../shared/world/iso/types';
import type { IsoOptions } from '../../src/iso/IsoEngine';
import { artSize } from '../../src/iso/bake';
import { LocalAuthority } from '../../src/mobile/chapter/authority';
import { ChapterSource } from '../../src/mobile/chapter/ChapterSource';
import { TAP_TOLERANCE, TITLE_DRAG } from '../../src/mobile/chapter/ChapterScreen';
import { actionForPick, leavesUseMode, openAreaAt, RoomTitle, startRoom } from '../../src/mobile/chapter/flow';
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

const HALL = { x: 1, y: 1 };
const ARCHIVE = { x: 1, y: 0 };
const WEATHER_Z = 9e8; // weather wash, particles and night lights sit from here up to the fog
const FOG_Z = 1e9;
/** The chapter's shortest path (tests/puzzle/chapter001.test.ts checks it is the solver's). */
const PATH: Action[] = [
  { type: 'examine', iid: 'b-telescope-tube' },
  { type: 'activate', iid: 'c-astronomy-journal' },
  { type: 'use', item: 'item-brass-lens', iid: 'd-faint-marks' },
  { type: 'submit', puzzle: 'pz-archive-lock', answer: '2714' },
  { type: 'activate', iid: 'e-record-case' },
];

/**
 * The chapter on the engine, the way ChapterScreen sets it up: its options, its onCell (the area
 * name in the header, the room saved for next time) and its progress effect (rebuild what changed).
 * With `focus`, a tap on a chapter object also does what the screen's onPick does before acting:
 * the header names the object's room and the camera glides to the object.
 */
async function chapterScreen(opts: Partial<IsoOptions> = {}, screen = { width: 900, height: 900 }, store = new MemoryStore(), { focus = false } = {}) {
  const auth = new LocalAuthority(CH001, CH001_SECRETS, store, () => 1000);
  let state = await auth.load();
  const source = new ChapterSource(CHAPTER_001, state);
  const cells: { x: number; y: number }[] = [];
  const named: (string | null)[] = [];
  const picks: { x: number; y: number; ids: string[] }[] = [];
  const title = new RoomTitle(source);
  let picked = false;
  const m: Mounted = await mount(
    source,
    {
      interactive: true,
      start: startRoom(source, auth.lastRoom(), HALL),
      visitLayer: false,
      tapToPick: true,
      tapTolerance: TAP_TOLERANCE,
      onCell: ({ x, y }) => {
        cells.push({ x, y });
        title.camera(x, y);
        const a = openAreaAt(source, x, y);
        named.push(a ? a.id : null);
        if (a) auth.rememberRoom({ x, y });
      },
      onPick: ({ x, y, ids, sx, sy }) => {
        picks.push({ x, y, ids });
        if (!focus || !actionForPick(source.get(x, y), ids, null)) return;
        picked = true;
        title.picked(x, y);
        m.engine.focus(sx, sy);
      },
      ...opts,
    },
    screen,
  );
  m.tick(10); // one room is built per frame
  /** ChapterScreen's progress effect: rebuild what changed. Returns the rooms reported as changed. */
  const sync = (s: ChapterState) => {
    state = s;
    const changed = source.update(s);
    for (const c of changed) m.engine.invalidate(c.x, c.y);
    return changed;
  };
  const canvas = m.engine.app.canvas as unknown as EventTarget;
  const pointer = (type: string, x: number, y: number) => canvas.dispatchEvent(Object.assign(new Event(type), { button: 0, pointerId: 99, clientX: x, clientY: y }));
  return {
    m,
    auth,
    source,
    cells,
    named,
    picks,
    /** The area the header names (ChapterScreen: the area title, or the chapter label when null). */
    header: () => title.area,
    /**
     * A touch on the scene with ChapterScreen's gesture handling: a drag past TITLE_DRAG, or a tap
     * that picks nothing, hands the header back to the camera (RoomTitle.release).
     */
    touch(path: { x: number; y: number }[]) {
      picked = false;
      let moved = false;
      pointer('pointerdown', path[0].x, path[0].y);
      for (const p of path.slice(1)) {
        pointer('pointermove', p.x, p.y);
        if (!moved && Math.hypot(p.x - path[0].x, p.y - path[0].y) >= TITLE_DRAG) {
          moved = true;
          title.release();
        }
        m.tick(1);
      }
      const end = path.at(-1)!;
      pointer('pointerup', end.x, end.y);
      if (!picked && !moved) title.release();
    },
    /** The game sends the camera somewhere (the keypad's glide to the archive, a restart). */
    release: () => title.release(),
    get state() {
      return state;
    },
    async act(a: Action) {
      const r = await auth.act(a);
      return { r, changed: sync(r.state) };
    },
    async reset() {
      const changed = sync(await auth.reset());
      title.release();
      m.engine.goTo(HALL.x, HALL.y); // ChapterScreen: restarted → back to the hall
      return changed;
    },
  };
}

const layers = (c: Container) => c.children.filter((k) => !k.destroyed);
const fogged = (c: Container) => layers(c).some((k) => k.zIndex === FOG_Z);
const weatherLayer = (c: Container) => layers(c).filter((k) => k.zIndex >= WEATHER_Z && k.zIndex < FOG_Z);
/** Room-local box of a sprite's texture, or of a sheared wall rectangle, in screen (CSS) px. */
function artBox(m: Mounted, x: number, y: number, iid: string) {
  return (current: IsoCell) => {
    const room = m.rooms().get(`${x},${y}`)!;
    const k = current.art.findIndex((a) => a.p.iid === iid);
    const a = current.art[k];
    const sz = artSize(a.asset, a.p)!;
    const pts = [0, sz.w].flatMap((cu) =>
      [0, sz.h].map((vv) => room.toGlobal({ x: a.wall === 'ne' ? 2 * a.at + cu : -2 * a.at - 1 - cu, y: vv + a.at - a.z + cu / 2 })),
    );
    return {
      id: `a${k}`,
      x0: Math.min(...pts.map((p) => p.x)),
      x1: Math.max(...pts.map((p) => p.x)),
      y0: Math.min(...pts.map((p) => p.y)),
      y1: Math.max(...pts.map((p) => p.y)),
    };
  };
}
const cellOf = (state: ChapterState, x: number, y: number) => chapter001Cells({ flags: state.flags, reveals: state.reveals }).find((c) => c.x === x && c.y === y)!;
/** Is a camera centre over the picture of an open room (the rule IsoEngine.tryMove documents)? */
function overOpenRoom(source: ChapterSource, cam: { x: number; y: number }) {
  return CH001.areas.some((a) => {
    if (!source.canEnter(a.cell.x, a.cell.y)) return false;
    const o = { x: 2 * (a.cell.x - a.cell.y) * ROOM, y: (a.cell.x + a.cell.y) * ROOM };
    return Math.abs(cam.x - o.x) <= 2 * ROOM + 1 && cam.y >= o.y - WALL_H - 1 && cam.y <= o.y + 2 * ROOM + 1;
  });
}

afterEach(() => {
  setReducedMotion(false);
  unmountAll();
});

describe('1. chapter mode draws only the authored rooms', () => {
  it('no passers-by, crowds, animals or weather in any chapter room, on every visit', async () => {
    const { m } = await chapterScreen();
    const cells = chapter001Cells({ flags: [], reveals: {} });
    expect([...m.rooms().keys()].sort()).toEqual(cells.map((c) => `${c.x},${c.y}`).sort());
    for (let visit = 0; visit < 5; visit++) {
      for (const c of cells) {
        const room = m.rooms().get(`${c.x},${c.y}`)!;
        expect(weatherLayer(room), `${c.x},${c.y} weather`).toEqual([]);
        // background + at most one sprite per authored item (no people are authored), plus the fog layers
        const drawn = layers(room).filter((k) => k.zIndex > -1e7 && k.zIndex < WEATHER_Z && k.zIndex !== 0);
        expect(drawn.length, `${c.x},${c.y} sprites`).toBeLessThanOrEqual(c.items.length);
        expect(c.people).toEqual([]);
      }
      // rebuild every room (each build rolls a new visit)
      for (const c of cells) m.engine.invalidate(c.x, c.y);
      m.tick(10);
    }
  });

  it('every object a tap can reach is one the room was authored with', async () => {
    const { m, source, picks } = await chapterScreen();
    // tap a grid over the whole screen
    for (let sy = 20; sy < 900; sy += 30) for (let sx = 20; sx < 900; sx += 30) m.tap(sx, sy);
    const ids = picks.flatMap((p) => p.ids.map((id) => ({ cell: source.get(p.x, p.y)!, id })));
    expect(ids.length).toBeGreaterThan(20);
    for (const { cell, id } of ids) {
      const k = Number(id.slice(1));
      expect(id[0] === 'i' ? k < cell.items.length : id[0] === 'a' ? k < cell.art.length : false, `${cell.x},${cell.y} ${id}`).toBe(true);
    }
    // and the interactive ones are reachable: most taps that pick something name an interaction
    expect(new Set(ids.map(({ cell, id }) => iidOf(cell, id)).filter(Boolean)).size).toBeGreaterThan(15);
  });
});

describe('2. progress redraws exactly the rooms whose picture changed', () => {
  it('each step of the chapter rebuilds its room and keeps the others', async () => {
    const ch = await chapterScreen();
    const { m } = ch;
    const expected: string[][] = [['2,1'], [], ['2,2'], ['1,1'], ['1,0']];
    for (let k = 0; k < PATH.length; k++) {
      const before = new Map(m.rooms());
      const { r, changed } = await ch.act(PATH[k]);
      expect(r.outcome, JSON.stringify(PATH[k])).toBe('solved');
      expect(changed.map((c) => `${c.x},${c.y}`).sort()).toEqual(expected[k]);
      m.tick(10);
      const after = m.rooms();
      for (const [key, room] of after) {
        if (expected[k].includes(key)) expect(room, `${key} rebuilt`).not.toBe(before.get(key));
        else expect(room, `${key} kept`).toBe(before.get(key));
      }
    }
  });

  it('after the archive door opens the hall is rebuilt, so wall taps still name the right object', async () => {
    const ch = await chapterScreen();
    for (const a of PATH.slice(0, 4)) await ch.act(a);
    ch.m.tick(10);
    // the door picture left the wall: the seal and keypad moved down the art list (a<k> changed)
    const hall = cellOf(ch.state, 1, 1);
    for (const iid of ['a-meridian-seal', 'a-keypad']) {
      const b = artBox(ch.m, 1, 1, iid)(hall);
      ch.picks.length = 0;
      ch.m.tap((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
      const p = ch.picks[0];
      expect(p).toMatchObject({ x: 1, y: 1 });
      expect(actionForPick(ch.source.get(1, 1), p.ids, null)?.iid, iid).toBe(iid);
    }
  });
});

describe('3. opening the archive lifts its fog', () => {
  it('is fogged and closed until the lock opens, then clear and enterable', async () => {
    const ch = await chapterScreen();
    const archive = () => ch.m.rooms().get('1,0')!;
    expect(fogged(archive())).toBe(true);
    for (const k of ['1,1', '2,1', '1,2', '2,2']) expect(fogged(ch.m.rooms().get(k)!), k).toBe(false);
    for (const a of PATH.slice(0, 3)) await ch.act(a);
    ch.m.tick(60);
    expect(fogged(archive())).toBe(true);
    await ch.act(PATH[3]); // the code
    ch.m.tick(60); // the fog fades for ~0.7 s
    expect(fogged(archive())).toBe(false);
    expect(ch.source.canEnter(1, 0)).toBe(true);
  });

  it('wall art in the fogged archive is never picked, even within the tap tolerance', async () => {
    const ch = await chapterScreen();
    ch.m.engine.goTo(1, 0); // the camera jump itself is not limited; the taps are
    ch.m.tick(5);
    for (let sy = 20; sy < 900; sy += 30) for (let sx = 20; sx < 900; sx += 30) ch.m.tap(sx, sy);
    expect(ch.picks.filter((p) => p.x === 1 && p.y === 0 && p.ids.length)).toEqual([]);
  });
});

describe('4. the camera keeps to the open rooms', () => {
  it('starts in the middle of the saved room', async () => {
    const { m } = await chapterScreen({ start: { x: 2, y: 2 } });
    const c = roomCenter(2, 2);
    expect(m.camera()).toMatchObject({ x: c.x, y: c.y });
  });

  it("glides to an open room and reports it; over a closed room's edge it names and saves nothing", async () => {
    const ch = await chapterScreen();
    ch.m.engine.glideTo(2, 1);
    ch.m.tick(1);
    expect(ch.m.camera().x).not.toBeCloseTo(roomCenter(2, 1).x, 0); // a glide, not a jump
    ch.m.tick(120);
    expect(ch.m.camera().x).toBeCloseTo(roomCenter(2, 1).x, 0);
    expect(ch.m.camera().y).toBeCloseTo(roomCenter(2, 1).y, 0);
    expect(ch.cells.at(-1)).toEqual({ x: 2, y: 1 });

    ch.m.engine.glideTo(1, 0);
    ch.m.tick(240);
    expect(overOpenRoom(ch.source, ch.m.camera())).toBe(true);
    // the hall's picture reaches over the archive's corner, so the camera may rest there (the
    // engine's rule); the screen must not name the locked archive or save it as the room to return to
    expect(ch.named).not.toContain('archive');
    expect(ch.auth.lastRoom()).not.toEqual(ARCHIVE);
  });

  it('a saved room that is closed is not where the camera starts', async () => {
    const store = new MemoryStore();
    const a = new LocalAuthority(CH001, CH001_SECRETS, store, () => 1);
    await a.load();
    a.rememberRoom(ARCHIVE); // e.g. saved by a build before VS-007.1
    await new Promise((r) => setTimeout(r, 0));
    const ch = await chapterScreen({}, undefined, store);
    expect(ch.m.camera()).toMatchObject(roomCenter(HALL.x, HALL.y));
    expect(startRoom(ch.source, { x: 2, y: 2 }, HALL)).toEqual({ x: 2, y: 2 });
  });

  it('jumps instead of gliding when the system asks for reduced motion', async () => {
    const { m } = await chapterScreen();
    setReducedMotion(true);
    m.engine.glideTo(1, 2);
    m.tick(1);
    expect(m.camera()).toMatchObject(roomCenter(1, 2));
  });

  it('a touch ends a glide (it does not carry on after the finger lifts)', async () => {
    const { m } = await chapterScreen();
    m.engine.glideTo(2, 2);
    m.tick(2);
    m.tap(450, 450);
    m.tick(1);
    const stopped = m.camera();
    m.tick(60);
    expect(m.camera()).toEqual(stopped);
    expect(stopped.y).toBeLessThan(roomCenter(2, 2).y - 10); // (2,2) is straight below the hall
  });

  it('a long drag towards the locked archive stops at the open rooms; once open it goes in', async () => {
    const ch = await chapterScreen();
    const canvas = ch.m.engine.app.canvas as unknown as EventTarget;
    const drag = () => {
      // the archive is up and to the right on screen: the finger moves down and left
      let x = 600;
      let y = 300;
      const ev = (t: string) => Object.assign(new Event(t), { button: 0, pointerId: 7, clientX: x, clientY: y });
      canvas.dispatchEvent(ev('pointerdown'));
      for (let k = 0; k < 60; k++) {
        x -= 20;
        y += 10;
        canvas.dispatchEvent(ev('pointermove'));
        expect(overOpenRoom(ch.source, ch.m.camera())).toBe(true);
        ch.m.tick(1);
      }
      canvas.dispatchEvent(ev('pointerup'));
      ch.m.tick(120); // the fling
    };
    drag();
    expect(overOpenRoom(ch.source, ch.m.camera())).toBe(true);
    expect(ch.named).not.toContain('archive');
    expect(ch.auth.lastRoom()).not.toEqual(ARCHIVE);

    for (const a of PATH.slice(0, 4)) await ch.act(a);
    ch.m.engine.goTo(1, 1);
    ch.m.tick(5);
    ch.m.engine.glideTo(ARCHIVE.x, ARCHIVE.y); // what the keypad does after the right code
    ch.m.tick(120);
    expect(ch.cells.at(-1)).toEqual(ARCHIVE);
    expect(ch.named.at(-1)).toBe('archive');
    expect(ch.auth.lastRoom()).toEqual(ARCHIVE);
    expect(ch.m.camera().x).toBeCloseTo(roomCenter(1, 0).x, 0);
  });
});

describe('5. a fingertip beside a small wall object still picks it', () => {
  for (const iid of ['a-keypad', 'a-meridian-seal', 'a-plaque']) {
    it(`${iid}: inside, within ${TAP_TOLERANCE} px, and beyond`, async () => {
      const ch = await chapterScreen();
      const hall = cellOf(ch.state, 1, 1);
      const b = artBox(ch.m, 1, 1, iid)(hall);
      const tapAt = (sx: number, sy: number) => {
        ch.picks.length = 0;
        ch.m.tap(sx, sy);
        return actionForPick(ch.source.get(1, 1), ch.picks[0]?.ids ?? [], null)?.iid ?? null;
      };
      const my = (b.y0 + b.y1) / 2;
      expect(tapAt((b.x0 + b.x1) / 2, my), 'inside').toBe(iid);
      // just above the box: in the wall, clear of the other objects
      expect(tapAt((b.x0 + b.x1) / 2, b.y0 - TAP_TOLERANCE / 2), 'within tolerance').toBe(iid);
      expect(tapAt((b.x0 + b.x1) / 2, b.y0 - TAP_TOLERANCE - 8), 'beyond tolerance').not.toBe(iid);
    });
  }

  it('without a tolerance (the web game) only a tap inside the picture picks it', async () => {
    const ch = await chapterScreen({ tapTolerance: undefined });
    const b = artBox(ch.m, 1, 1, 'a-keypad')(cellOf(ch.state, 1, 1));
    ch.m.tap((b.x0 + b.x1) / 2, b.y0 - TAP_TOLERANCE / 2);
    expect(ch.picks[0].ids).not.toContain(b.id);
    ch.picks.length = 0;
    ch.m.tap((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2);
    expect(ch.picks[0].ids).toContain(b.id);
  });
});

describe('6. use mode ends at the right moments', () => {
  it('stays on a miss, ends when the item did its job or can no longer be used', async () => {
    const ch = await chapterScreen();
    await ch.act(PATH[0]); // the lens is in the inventory
    let held: string | null = 'item-brass-lens';
    const useOn = async (iid: string) => {
      const r = (await ch.act({ type: 'use', item: held!, iid })).r;
      if (leavesUseMode(r.outcome)) held = null;
      return r.outcome;
    };
    expect(await useOn('a-plaque')).toBe('no_effect');
    expect(held).toBe('item-brass-lens');
    expect(await useOn('d-faint-marks')).toBe('solved');
    expect(held).toBeNull();
    // the lens was used up: a stale "use" (another screen still holding it) is invalid and ends use mode
    held = 'item-brass-lens';
    expect(await useOn('d-faint-marks')).toBe('invalid');
    expect(held).toBeNull();
  });

  it('only "solved" and "invalid" end it', () => {
    const all = ['solved', 'wrong', 'no_effect', 'already_solved', 'locked', 'ok', 'invalid'] as const;
    expect(all.filter(leavesUseMode)).toEqual(['solved', 'invalid']);
  });
});

describe('7. restarting the chapter', () => {
  it('restores the first state, the closed archive with its fog, the door, and the hall camera', async () => {
    const ch = await chapterScreen();
    for (const a of PATH) await ch.act(a);
    await ch.auth.hint(1);
    ch.m.engine.goTo(1, 0);
    ch.m.tick(60);
    expect(ch.state.status).toBe('completed');
    expect(fogged(ch.m.rooms().get('1,0')!)).toBe(false);

    const changed = await ch.reset();
    expect(ch.state).toEqual(initialState(CH001, 1000));
    expect(changed.map((c) => `${c.x},${c.y}`).sort()).toEqual(['1,0', '1,1', '2,1', '2,2']);
    ch.m.tick(10);
    expect(fogged(ch.m.rooms().get('1,0')!)).toBe(true);
    expect(ch.source.canEnter(1, 0)).toBe(false);
    expect(ch.m.camera()).toMatchObject(roomCenter(HALL.x, HALL.y));
    expect(ch.cells.at(-1)).toEqual(HALL);
    // every room is drawn as at the start
    const fresh = chapter001Cells({ flags: [], reveals: {} });
    for (const c of fresh) expect(ch.source.get(c.x, c.y)).toEqual(c);
    // the door picture is back on the hall wall, and it is the door again that a tap there names
    const b = artBox(ch.m, 1, 1, 'a-archive-door')(cellOf(ch.state, 1, 1));
    ch.picks.length = 0;
    ch.m.tap((b.x0 + b.x1) / 2, b.y0 + 4);
    expect(actionForPick(ch.source.get(1, 1), ch.picks[0].ids, null)?.iid).toBe('a-archive-door');
    // the hint for the first puzzle starts over; nothing is held over in the store
    expect(ch.auth.hintStatus(ch.state)).toEqual({ target: 'pz-find-lens', seen: 0 });
    expect(ch.auth.lastRoom()).toEqual(HALL); // the saved archive room went with the reset; the hall is the new one
  });

  it('a restart right after the archive opened closes it again (its own picture did not change)', async () => {
    const ch = await chapterScreen();
    for (const a of PATH.slice(0, 4)) await ch.act(a);
    ch.m.tick(60);
    expect(fogged(ch.m.rooms().get('1,0')!)).toBe(false);
    const changed = await ch.reset();
    expect(changed.map((c) => `${c.x},${c.y}`)).toContain('1,0');
    ch.m.tick(10);
    expect(fogged(ch.m.rooms().get('1,0')!)).toBe(true);
  });

  it('a reopened app after the restart loads the first state too', async () => {
    const store = new MemoryStore();
    const a = new LocalAuthority(CH001, CH001_SECRETS, store, () => 5);
    await a.load();
    for (const x of PATH) await a.act(x);
    a.rememberRoom(ARCHIVE);
    await a.reset();
    const b = new LocalAuthority(CH001, CH001_SECRETS, store, () => 9);
    expect(await b.load()).toEqual(initialState(CH001, 5));
    expect(b.lastRoom()).toBeUndefined();
  });
});

describe('8. the header names the room being played (VS-008)', () => {
  /** A phone-sized view, as in the MuMu playtest (900×1600 at 1.5 device px per CSS px). */
  const PHONE = { width: 600, height: 1000 };
  const centre = (b: { x0: number; x1: number; y0: number; y1: number }) => ({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 });
  const tapOn = (ch: Awaited<ReturnType<typeof chapterScreen>>, x: number, y: number, iid: string) => {
    const p = centre(artBox(ch.m, x, y, iid)(cellOf(ch.state, x, y)));
    ch.touch([p]);
    ch.m.tick(240); // the glide to the object
  };
  /** A drag of the scene by (dx, dy) screen px, in small steps. */
  const drag = (ch: Awaited<ReturnType<typeof chapterScreen>>, dx: number, dy: number) => {
    const path = Array.from({ length: 41 }, (_, k) => ({ x: 300 + (dx * k) / 40, y: 500 + (dy * k) / 40 }));
    ch.touch(path);
    ch.m.tick(240); // the fling
  };

  it('P-1: after a tap on the keypad the header still names the hall, though the camera rests over the locked archive', async () => {
    const ch = await chapterScreen({}, PHONE, undefined, { focus: true });
    expect(ch.header()).toBe('entrance-hall');
    tapOn(ch, 1, 1, 'a-keypad');
    expect(ch.picks.at(-1)?.x).toBe(1);
    // the glide to the keypad ends over the archive's corner (the playtest's "Chapter 1")
    expect(ch.cells.at(-1)).toEqual(ARCHIVE);
    expect(ch.header()).toBe('entrance-hall');
    // D-5 still holds: the locked archive is neither named by the camera nor saved
    expect(ch.named).not.toContain('archive');
    expect(ch.auth.lastRoom()).toEqual(HALL);
  });

  it("P-2: after a tap on the observation room's marks the header names the observation room, not the room the glide ends over", async () => {
    const ch = await chapterScreen({ start: { x: 2, y: 2 } }, PHONE, undefined, { focus: true });
    expect(ch.header()).toBe('observation-room');
    tapOn(ch, 2, 2, 'd-faint-marks');
    expect(actionForPick(ch.source.get(2, 2), ch.picks.at(-1)!.ids, null)?.iid).toBe('d-faint-marks');
    expect(ch.cells.at(-1)).toEqual({ x: 2, y: 1 }); // the glide crossed the wall: the camera is over the workshop
    expect(ch.header()).toBe('observation-room');
    // the player moves on: a drag hands the header back to the camera
    const cam = ch.m.camera();
    const to = roomCenter(2, 1);
    drag(ch, -(to.x - cam.x) * cam.zoom, -(to.y - cam.y) * cam.zoom);
    // (the fling may carry the camera on, over the empty corner beyond: the last open room stays)
    expect(ch.header()).toBe('workshop');
    expect(ch.header()).toBe(ch.named.filter(Boolean).at(-1));
  });

  it('dragging over the locked archive or out into empty space keeps the last open room', async () => {
    const ch = await chapterScreen({}, PHONE, undefined, { focus: true });
    // up and right, towards the archive: the finger moves down and left
    drag(ch, -500, 250);
    expect(ch.header()).toBe('entrance-hall');
    expect(ch.auth.lastRoom()).not.toEqual(ARCHIVE);
    // out past the far corners of the map, in every direction
    for (const [dx, dy] of [[900, 0], [0, -900], [-900, 0], [0, 900], [600, -600]] as const) {
      drag(ch, dx, dy);
      expect(ch.header(), `${dx},${dy}`).not.toBeNull();
      expect(ch.header()).not.toBe('archive');
      expect(ch.header()).toBe(ch.named.filter(Boolean).at(-1));
    }
    expect(ch.auth.lastRoom()).not.toEqual(ARCHIVE);
  });

  it('a tap on nothing hands the header back to the camera; the glide to the open archive names it', async () => {
    const ch = await chapterScreen({ start: { x: 2, y: 2 } }, PHONE, undefined, { focus: true });
    tapOn(ch, 2, 2, 'd-faint-marks');
    const camera = ch.named.at(-1);
    expect(ch.header()).toBe('observation-room');
    expect(camera).not.toBe('observation-room');
    ch.touch([{ x: 5, y: 995 }]); // the void at the bottom corner of the screen
    expect(ch.picks.at(-1)!.ids).toEqual([]);
    expect(ch.header()).toBe(camera);

    for (const a of PATH.slice(0, 4)) await ch.act(a);
    ch.release(); // ChapterScreen, after the right code
    ch.m.engine.glideTo(ARCHIVE.x, ARCHIVE.y);
    ch.m.tick(240);
    expect(ch.header()).toBe('archive');
    expect(ch.auth.lastRoom()).toEqual(ARCHIVE);
  });

  it('a restart names the hall again', async () => {
    const ch = await chapterScreen({}, PHONE, undefined, { focus: true });
    for (const a of PATH.slice(0, 4)) await ch.act(a);
    ch.release();
    ch.m.engine.glideTo(ARCHIVE.x, ARCHIVE.y);
    ch.m.tick(240);
    expect(ch.header()).toBe('archive');
    await ch.reset();
    ch.m.tick(10);
    expect(ch.header()).toBe('entrance-hall');
  });
});
