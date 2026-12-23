/**
 * VS-007.1: the procedural world and the web game around the VS-001…006 engine changes. The new
 * options all default to the old behaviour, and nothing added for Chapter 1 reaches world rooms.
 * World generation itself (and WORLD_VERSION) is guarded by tests/world/golden.test.ts.
 */
import { mount, unmountAll } from '../helpers/browser';
import type { Container } from 'pixi.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cellKey, generateIsoCell, type IsoCell } from '../../shared/world';
import { Rng } from '../../shared/world/rng';
import { chapterAssets } from '../../src/assets/procedural/chapter';
import { decorAssets } from '../../src/assets/procedural/decor';
import { microAssets } from '../../src/assets/procedural/micro';
import { serviceAssets } from '../../src/assets/procedural/services';
import { shopAssets } from '../../src/assets/procedural/shops';
import { travelAssets } from '../../src/assets/procedural/travel';
import type { CellSource } from '../../src/engine/sources';
import { ambientItems } from '../../src/iso/ambient';
import { chapterSprite } from '../../src/iso/chapterProps';
import type { IsoOptions } from '../../src/iso/IsoEngine';
import { artSize } from '../../src/iso/bake';
import { rollWeather } from '../../src/iso/visit';

/** Generated world rooms around the origin, all explored and enterable (like an explored region). */
class WorldRegion implements CellSource {
  version = 0;
  private cells = new Map<string, IsoCell>();
  constructor(r: number) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) this.cells.set(cellKey(x, y), generateIsoCell(x, y));
  }
  get(x: number, y: number) {
    return this.cells.get(cellKey(x, y));
  }
  ensure() {}
  isExplored(x: number, y: number) {
    return this.cells.has(cellKey(x, y));
  }
  canEnter(x: number, y: number) {
    return this.cells.has(cellKey(x, y));
  }
  enter() {}
  exploredCount() {
    return this.cells.size;
  }
}

const sample = () => {
  const out: IsoCell[] = [];
  for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) out.push(generateIsoCell(x, y), generateIsoCell(x * 7, y * 5, 'map'));
  return out;
};

/** How many things each built room draws, and how many of them are weather (walkers move, so not their order). */
async function layersOf(opts: Partial<IsoOptions>) {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.37); // the same visit roll every build
  try {
    const m = await mount(new WorldRegion(2), { interactive: false, start: { x: 0, y: 0 }, ...opts }, { width: 1200, height: 1200 });
    m.tick(30);
    const out = new Map<string, { all: number; weather: number }>();
    for (const [k, c] of m.rooms()) {
      const ch = (c as Container).children;
      out.set(k, { all: ch.length, weather: ch.filter((x) => x.zIndex >= 9e8 && x.zIndex < 1e9).length });
    }
    return out;
  } finally {
    random.mockRestore();
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  unmountAll();
});

describe('the web world keeps its visit layer', () => {
  it('is drawn by default, exactly as with visitLayer: true, and only visitLayer: false removes it', async () => {
    const byDefault = await layersOf({});
    const on = await layersOf({ visitLayer: true });
    const off = await layersOf({ visitLayer: false });
    expect(byDefault.size).toBeGreaterThan(4);
    expect([...byDefault]).toEqual([...on]);
    // the visit adds people, animals or weather to some rooms; without it there is never more, and no weather
    let fewer = 0;
    for (const [k, l] of on) {
      expect(off.get(k)!.all, k).toBeLessThanOrEqual(l.all);
      expect(off.get(k)!.weather, k).toBe(0);
      if (off.get(k)!.all < l.all) fewer++;
    }
    expect(fewer).toBeGreaterThan(0);
    expect([...on.values()].some((l) => l.weather > 0)).toBe(true);
  });
});

describe('the web game picks as before', () => {
  async function region(opts: Partial<IsoOptions>) {
    const picks: string[][] = [];
    const source = new WorldRegion(1);
    const m = await mount(source, { interactive: true, start: { x: 0, y: 0 }, onPick: ({ ids }) => picks.push(ids), ...opts }, { width: 1200, height: 1200 });
    m.tick(20);
    return { m, picks, source };
  }

  it('outside game mode (landing, world view) a tap picks nothing', async () => {
    const { m, picks } = await region({});
    for (let k = 0; k < 40; k++) m.tap(100 + k * 25, 300 + k * 15);
    expect(picks).toEqual([]);
  });

  it('in game mode a tap beside wall art does not pick it (no tolerance unless asked for)', async () => {
    const { m, picks, source } = await region({ game: true });
    let checked = 0;
    for (const [key, room] of m.rooms()) {
      const [x, y] = key.split(',').map(Number);
      const cell = source.get(x, y)!;
      cell.art.forEach((a, k) => {
        const sz = artSize(a.asset, a.p);
        if (!sz) return;
        const pts = [0, sz.w].flatMap((cu) => [0, sz.h].map((vv) => room.toGlobal({ x: a.wall === 'ne' ? 2 * a.at + cu : -2 * a.at - 1 - cu, y: vv + a.at - a.z + cu / 2 })));
        const cx = (Math.min(...pts.map((p) => p.x)) + Math.max(...pts.map((p) => p.x))) / 2;
        const top = Math.min(...pts.map((p) => p.y));
        if (cx < 0 || cx > 1200 || top < 12 || top > 1200) return;
        picks.length = 0;
        m.tap(cx, top - 8); // above the picture, on the bare wall or in the air
        expect(picks[0] ?? [], `${key} a${k}`).not.toContain(`a${k}`);
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(3);
  });
});

describe('nothing made for Chapter 1 reaches world rooms', () => {
  const cells = sample();

  it('no world item stands on a table (`lift` changes only chapter props)', () => {
    for (const c of cells) for (const it of c.items) expect(it.p.lift, `${c.x},${c.y} ${it.kind}`).toBeUndefined();
  });

  it('no world or visit item is drawn as a chapter prop', () => {
    const kinds = new Set<string>();
    for (const c of cells) {
      for (const it of c.items) kinds.add(it.kind);
      const rng = new Rng(c.seed);
      for (const it of ambientItems(c, rollWeather(c, rng), rng)) kinds.add(it.kind);
    }
    expect(kinds.size).toBeGreaterThan(50);
    for (const kind of kinds) expect(chapterSprite({ kind, i: 0, j: 0, a: 8, b: 8, p: {} }), kind).toBeNull();
  });

  it('chapter wall art replaces no world wall art', () => {
    const world = new Set([...microAssets, ...shopAssets, ...serviceAssets, ...travelAssets, ...decorAssets].map((d) => d.id));
    for (const d of chapterAssets) expect(world.has(d.id), d.id).toBe(false);
    for (const c of cells) for (const a of c.art) expect(chapterAssets.some((d) => d.id === a.asset), `${c.x},${c.y} ${a.asset}`).toBe(false);
  });
});
