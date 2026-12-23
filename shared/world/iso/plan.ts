/**
 * Isometric room geometry + a floor plan helper that kits use to place things without overlap.
 */
import { hash, Rng } from '../rng';
import type { CharacterLook, CharacterType } from '../types';
import { makeLook, type LookHints } from '../build';
import type { Facing, IsoItem, IsoPerson, IsoPose, WallArt, WallSpec } from './types';

export const ROOM = 128; // steps per side (16 tiles)
export const WALL_H = 56; // px
export const WALL_T = 3; // steps
export const DOOR_W = 16; // steps
export const DOOR_H = 40; // px
/** Front strip partly hidden by the next rooms' back walls: keep tall things out of it. */
export const FRONT = ROOM - 22;

/** Edge between (x, y) and (x, y-1), owned by (x, y): runs along X. */
export function neWall(x: number, y: number): WallSpec {
  const h = hash(0x1e, x, y);
  return { kind: (['wall', 'wall', 'door', 'door', 'door', 'low'] as const)[h % 6], door: 20 + ((h >>> 8) % (ROOM - 40 - DOOR_W)) };
}
/** Edge between (x, y) and (x-1, y), owned by (x, y): runs along Y. */
export function nwWall(x: number, y: number): WallSpec {
  const h = hash(0x1d, x, y);
  return { kind: (['wall', 'wall', 'door', 'door', 'door', 'low'] as const)[h % 6], door: 20 + ((h >>> 8) % (ROOM - 40 - DOOR_W)) };
}

const G = 2; // occupancy grid resolution in steps
const N = ROOM / G;

const WOMEN = ['Ece', 'Zeynep', 'Elif', 'Ayşe', 'Lena', 'Olga', 'Sofia', 'Yuki', 'Mei', 'Ana', 'Marie', 'Nora', 'Lucía', 'Defne', 'Hana'];
const MEN = ['Mert', 'Can', 'Emre', 'Deniz', 'Max', 'Ivan', 'Luca', 'Kenji', 'Chen', 'Pedro', 'Hugo', 'Omar', 'Kerem', 'Jonas', 'Arda'];
const ROBOTS = ['R-2B', 'Unit-7', 'Botto', 'Kilo', 'Vex', 'Pixel'];

export class Plan {
  private grid = new Uint8Array(N * N);
  items: IsoItem[] = [];
  people: IsoPerson[] = [];
  art: WallArt[] = [];
  private artSpans: Record<string, [number, number][]> = {};

  constructor(readonly rng: Rng, readonly ne: WallSpec, readonly nw: WallSpec) {
    // keep a walkway open in front of each door
    if (ne.kind === 'door') this.take(ne.door - 2, 0, 20, 30);
    if (nw.kind === 'door') this.take(0, nw.door - 2, 30, 20);
  }

  private cells(i: number, j: number, a: number, b: number, fn: (k: number) => boolean | void) {
    const i0 = Math.max(0, Math.floor(i / G));
    const j0 = Math.max(0, Math.floor(j / G));
    const i1 = Math.min(N, Math.ceil((i + a) / G));
    const j1 = Math.min(N, Math.ceil((j + b) / G));
    for (let x = i0; x < i1; x++) for (let y = j0; y < j1; y++) if (fn(x * N + y) === false) return false;
    return true;
  }
  free(i: number, j: number, a: number, b: number) {
    if (i < 0 || j < 0 || i + a > ROOM || j + b > ROOM) return false;
    return this.cells(i, j, a, b, (k) => (this.grid[k] ? false : undefined)) !== false;
  }
  take(i: number, j: number, a: number, b: number) {
    this.cells(i, j, a, b, (k) => {
      this.grid[k] = 1;
    });
  }

  /** Add a prop if its footprint (plus margin) is free. Returns success. */
  add(kind: string, i: number, j: number, a: number, b: number, p: IsoItem['p'] = {}, margin = 1): boolean {
    if (!this.free(i - margin, j - margin, a + 2 * margin, b + 2 * margin) && !this.free(i, j, a, b)) return false;
    this.take(i, j, a, b);
    this.items.push({ kind, i, j, a, b, p });
    return true;
  }
  /** A small round table with room for a chair on its left and right. */
  cafeTable(zone: [number, number, number, number], p: IsoItem['p'] = {}): IsoItem | null {
    const [i0, i1, j0, j1] = zone;
    for (let t = 0; t < 24; t++) {
      const i = G * this.rng.int(Math.ceil(i0 / G), Math.floor((i1 - 10) / G)); // on the grid, so the chairs fit
      const j = G * this.rng.int(Math.ceil(j0 / G), Math.floor((j1 - 10) / G));
      if (!this.free(i - 9, j, 28, 10)) continue;
      this.add('cafeTable', i, j, 10, 10, p);
      return this.items[this.items.length - 1];
    }
    return null;
  }
  /** Flat floor decoration (rugs): does not block. */
  flat(kind: string, i: number, j: number, a: number, b: number, p: IsoItem['p'] = {}) {
    this.items.push({ kind, i, j, a, b, p });
  }

  /** Try random spots inside a zone. */
  spot(kind: string, a: number, b: number, zone: [number, number, number, number], p: IsoItem['p'] = {}, tries = 12): IsoItem | null {
    const [i0, i1, j0, j1] = zone;
    for (let t = 0; t < tries; t++) {
      const i = this.rng.int(i0, Math.max(i0, i1 - a));
      const j = this.rng.int(j0, Math.max(j0, j1 - b));
      if (this.add(kind, i, j, a, b, p)) return this.items[this.items.length - 1];
    }
    return null;
  }

  /**
   * Place a sequence of props against a back wall. `pick` returns [kind, len, depth, params] or null to skip.
   * Things against the NE wall stand along X, against the NW wall along Y.
   */
  alongWall(side: 'ne' | 'nw', pick: () => [string, number, number, IsoItem['p']] | null, from = 8, to = ROOM - 10) {
    let at = from + this.rng.int(0, 8);
    let guard = 0;
    while (at < to && guard++ < 40) {
      const choice = pick();
      if (!choice) {
        at += this.rng.int(6, 14);
        continue;
      }
      const [kind, len, depth, p] = choice;
      if (at + len > to) break;
      const ok = side === 'ne' ? this.add(kind, at, 3, len, depth, { ...p, axis: 'x' }, 0) : this.add(kind, 3, at, depth, len, { ...p, axis: 'y' }, 0);
      at += (ok ? len : 4) + this.rng.int(2, 8);
    }
  }

  person(i: number, j: number, pose: IsoPose, facing: Facing, hints: LookHints | CharacterType = {}, walk?: IsoPerson['walk']) {
    const look: CharacterLook = makeLook(this.rng, typeof hints === 'string' ? { type: hints } : hints);
    const name = look.type === 'robot' ? this.rng.pick(ROBOTS) : look.type === 'dino' ? 'Rex' : this.rng.pick(look.type === 'woman' ? WOMEN : MEN);
    const p: IsoPerson = { name, i, j, pose, facing, look, phase: this.rng.next(), walk };
    this.people.push(p);
    return p;
  }

  /** Hang one piece of art at an exact spot (e.g. a mirror above each barber chair). */
  artAt(side: 'ne' | 'nw', at: number, asset: string, p: WallArt['p'] = {}): boolean {
    const spec = side === 'ne' ? this.ne : this.nw;
    if (spec.kind === 'low' || spec.kind === 'none') return false;
    const [wpx, z] = ART_SIZE[asset] ?? [16, 42];
    const steps = Math.ceil(wpx / 2) + 1;
    if (at < 4 || at + steps > ROOM - 6) return false;
    if (spec.kind === 'door' && at + steps > spec.door - 2 && at < spec.door + DOOR_W + 2) return false;
    const band = z <= 28 ? 'low' : 'main';
    const spans = this.artSpans[side + band] ?? (this.artSpans[side + band] = []);
    if (spans.some(([s, e]) => at < e + 1 && at + steps > s - 1)) return false;
    spans.push([at, at + steps]);
    this.art.push({ wall: side, at, z, asset, p: { v: this.rng.int(0, 999), ...p } });
    return true;
  }

  /** Hang flat wall art along a wall, skipping door gaps. */
  hang(side: 'ne' | 'nw', pool: (readonly [string, number])[], spacing: [number, number] = [4, 12], from = 6, to = ROOM - 8) {
    const spec = side === 'ne' ? this.ne : this.nw;
    if (spec.kind === 'low' || spec.kind === 'none') return;
    let at = from + this.rng.int(0, 8);
    let guard = 0;
    while (at < to && guard++ < 30) {
      const asset = this.rng.weighted(pool);
      const [wpx, z] = ART_SIZE[asset] ?? [16, 42];
      const steps = Math.ceil(wpx / 2) + 1;
      if (at + steps > to) break;
      if (spec.kind === 'door' && at + steps > spec.door - 2 && at < spec.door + DOOR_W + 2) {
        at = spec.door + DOOR_W + 3;
        continue;
      }
      // big art and the low band (sockets, extinguishers) never collide; each band keeps its own spans
      const band = z <= 28 ? 'low' : 'main';
      const spans = this.artSpans[side + band] ?? (this.artSpans[side + band] = []);
      if (spans.some(([s, e]) => at < e + 1 && at + steps > s - 1)) {
        at += 3;
        continue;
      }
      spans.push([at, at + steps]);
      this.art.push({ wall: side, at, z, asset, p: { v: this.rng.int(0, 999), c: this.rng.pick(['#e84393', '#0984e3', '#00b894', '#e17055', '#6c5ce7', '#fdcb6e']) } });
      at += steps + this.rng.int(spacing[0], spacing[1]);
    }
  }
}

/** Flat wall art sizes: [width px, height of the top edge above the floor px]. */
const ART_SIZE: Record<string, [number, number]> = {
  window: [36, 46], bigWindow: [60, 48], poster: [12, 40], whiteboard: [36, 44], clock: [9, 48], painting: [20, 42],
  bigscreen: [40, 48], shelfWall: [26, 40], ac: [22, 54], board: [24, 42], sign: [20, 50], plantHang: [10, 50],
  neonSign: [26, 46], figureShelf: [28, 40], wallboard: [48, 50], diploma: [12, 40], cables: [30, 54],
  shopSign: [52, 54], bunting: [40, 54], priceBoard: [42, 42], meatBoard: [42, 42], waterBoard: [42, 42], washBoard: [42, 42], dealBoard: [42, 42], crossSign: [12, 46], eyeChart: [14, 44], xrayBox: [22, 44], meatHooks: [30, 48],
  barberMirror: [18, 44], barberPole: [4, 42], shutter: [30, 44], helmetRack: [30, 40], hoseReel: [16, 36],
  pegboard: [36, 44], abcStrip: [40, 50], curtainWindow: [40, 46], metroMap: [36, 44], porthole: [12, 40],
  lifebuoy: [10, 40], shipMap: [24, 42], chalkboard: [62, 46], departureBoard: [60, 52], runwayWindow: [60, 50],
  spaceWindow: [44, 50], photo: [8, 36], calendar: [8, 38], sticky: [4, 34], extinguisher: [5, 22],
  outlet: [3, 8], lightSwitch: [3, 26], thermostat: [4, 28], artFrame: [40, 50], planeWindow: [8, 40], overheadBin: [30, 54],
};

