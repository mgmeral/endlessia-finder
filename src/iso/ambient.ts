/**
 * Life around the rooms, rolled fresh on every visit like the crowd and the weather: cats, dogs,
 * pigeons pecking on squares, birds and seagulls overhead, rabbits and horses on farms, a ferry
 * on the sea, fishing boats on rivers, and a few things that belong to the country (stone lanterns
 * and cherry trees in Japan, a red phone box in Britain, bicycles and tulips in the Netherlands).
 * Trees get a species that fits the place and the season.
 */
import { landmarkByKey, type Landmark } from '../../shared/world/landmarks';
import { countryOf } from '../../shared/world/countries';
import { isLand, monumentFoot } from '../../shared/world/iso/kits/landmark';
import { FRONT, ROOM } from '../../shared/world/iso/plan';
import type { Rng } from '../../shared/world/rng';
import type { IsoCell, IsoItem } from '../../shared/world/iso/types';
import type { Weather } from './visit';

type P = IsoItem['p'];

/** Archs whose scene is mostly water or shore, where seagulls belong. */
const SHORE_ARCHS = new Set(['beach', 'seaCliffs', 'lighthouse', 'maidenTower', 'merlion', 'sails', 'osloOpera', 'harbor']);
const WATER_ROOMS = new Set(['harbor', 'yacht', 'lake', 'ship', 'pool']);
const FARM_ROOMS = new Set(['farmyard', 'field']);
/** Scenes where the monument fills the whole room: animals only at the very front. */
const FULL_SCENE = (lm?: Landmark) => !!lm && monumentFoot(lm.arch)[2] >= 120;

const TROPICAL = new Set(['TH', 'ID', 'MY', 'SG', 'PH', 'VN', 'KH', 'LA', 'MM', 'LK', 'MV', 'IN', 'BR', 'MX', 'CU', 'PR', 'BS', 'BZ', 'CR', 'PA', 'CO', 'EC', 'VE', 'PF', 'SC', 'TZ', 'KE', 'GH', 'SN', 'MG', 'BN', 'FM', 'GT']);
const DESERT = new Set(['EG', 'JO', 'AE', 'SA', 'QA', 'OM', 'MA', 'TN', 'DZ', 'IR', 'IQ', 'SY', 'LB', 'YE', 'ML', 'NA', 'TM', 'UZ']);
const MEDITERRANEAN = new Set(['IT', 'GR', 'ES', 'PT', 'HR', 'ME', 'MT', 'MC', 'BA', 'MK', 'VA', 'CY']);
const NORDIC = new Set(['NO', 'SE', 'FI', 'IS', 'DK', 'EE', 'RU', 'AQ']);
const EAST_ASIA = new Set(['KR', 'CN', 'TW', 'HK', 'MO', 'KP', 'MN']);
const AMERICAS_NORTH = new Set(['US', 'CA']);
const OCEANIA = new Set(['AU', 'NZ']);

type Species = 'pine' | 'spruce' | 'oak' | 'plane' | 'cedar' | 'broadleaf' | 'willow' | 'birch' | 'cypress' | 'olive' | 'palm' | 'sakura';
const DECIDUOUS = new Set<Species>(['oak', 'plane', 'broadleaf', 'willow', 'birch', 'sakura']);

function speciesPool(cc: string | undefined, weather: Weather | null): readonly (readonly [Species, number])[] {
  if (cc === 'JP') return weather === 'spring' ? [['sakura', 7], ['pine', 2], ['cedar', 1]] : [['sakura', 3], ['pine', 3], ['cedar', 2], ['broadleaf', 1]];
  if (cc && EAST_ASIA.has(cc)) return [['willow', 3], ['pine', 3], ['sakura', weather === 'spring' ? 3 : 1], ['broadleaf', 1]];
  if (cc === 'TR') return [['plane', 3], ['pine', 2], ['cypress', 2], ['olive', 1], ['cedar', 1]];
  if (cc && MEDITERRANEAN.has(cc)) return [['cypress', 3], ['olive', 2], ['pine', 2], ['palm', 1], ['plane', 1]];
  if (cc && TROPICAL.has(cc)) return [['palm', 5], ['broadleaf', 2]];
  if (cc && DESERT.has(cc)) return [['palm', 5], ['olive', 1]];
  if (cc && NORDIC.has(cc)) return [['spruce', 4], ['birch', 3], ['pine', 1]];
  if (cc && AMERICAS_NORTH.has(cc)) return [['oak', 2], ['spruce', 2], ['broadleaf', 2], ['pine', 1]];
  if (cc && OCEANIA.has(cc)) return [['broadleaf', 3], ['palm', 1], ['pine', 1]];
  if (cc) return [['oak', 3], ['broadleaf', 2], ['plane', 1], ['birch', 1], ['willow', 1]];
  // ordinary rooms (no country): a mixed park
  return [['broadleaf', 3], ['oak', 2], ['plane', 2], ['willow', 1], ['birch', 1], ['cedar', 1]];
}

/** Gives a tree a species and season fitting where it stands. */
export function decorateTree(it: IsoItem, cell: IsoCell, weather: Weather | null, rng: Rng): IsoItem {
  if (it.kind !== 'tree' || it.p.species) return it;
  const cc = countryOf(landmarkByKey(cell.landmark) ?? { maps: '' })[0];
  let species: Species = rng.weighted(speciesPool(cc, weather));
  if (it.p.pine && !(cc && (TROPICAL.has(cc) || DESERT.has(cc)))) species = rng.chance(0.7) ? 'spruce' : 'pine';
  const p: P = { ...it.p, species };
  if (weather === 'autumn' && DECIDUOUS.has(species) && species !== 'sakura') p.season = 'autumn';
  if ((weather === 'snow' || weather === 'icy') && DECIDUOUS.has(species)) p.season = 'winter';
  if ((weather === 'snow' || weather === 'icy') && species === 'spruce') p.snow = true;
  return { ...it, p };
}

export function ambientItems(cell: IsoCell, weather: Weather | null, rng: Rng): IsoItem[] {
  const out: IsoItem[] = [];
  const lm = landmarkByKey(cell.landmark);
  const cc = lm ? countryOf(lm)[0] : undefined;
  const indoor = !cell.outdoor;
  if (cell.room === 'orbit' || cell.room === 'traffic') return out;

  // indoors only a pet or two
  if (indoor) {
    if (['home', 'cafe', 'library', 'nursery', 'barber', 'florist'].includes(cell.room) && rng.chance(cell.room === 'home' ? 0.8 : 0.35)) {
      const at = freeSpot(cell, rng, undefined, 4);
      if (at) out.push(animal('cat', at, rng, { sit: rng.chance(0.6) }));
    }
    return out;
  }

  const wet = weather === 'rain' || weather === 'snow';
  const night = weather === 'night';
  const full = FULL_SCENE(lm);
  const front = full ? 92 : 10;
  const spot = (sz = 6) => freeSpot(cell, rng, lm, sz, front);
  const water = lm ? lm.ground === 'sea' || lm.ground === 'river' || SHORE_ARCHS.has(lm.arch) : WATER_ROOMS.has(cell.room);

  // pigeons pecking on squares and plazas
  const urban = lm ? ['plaza', 'stone'].includes(lm.ground) : ['street', 'bazaar', 'garden'].includes(cell.room);
  if (!night && (urban || rng.chance(0.3))) {
    const flocks = wet ? rng.int(0, 1) : rng.int(1, 2);
    for (let f = 0; f < flocks; f++) {
      const at = spot(10);
      if (!at) break;
      for (let n = rng.int(3, 7); n > 0; n--) {
        const i = at[0] + rng.int(-5, 5);
        const j = at[1] + rng.int(-5, 5);
        if (okAt(cell, lm, i, j, 2, front)) out.push({ kind: 'pigeon', i, j, a: 3, b: 3, p: { v: rng.int(0, 99) } });
      }
    }
  }
  // cats and dogs: some sit, some wander along a free line
  for (const kind of ['cat', 'dog'] as const) {
    const n = wet ? rng.int(0, 1) : rng.weighted([[0, 2], [1, 4], [2, 2]] as const);
    for (let k = 0; k < n; k++) {
      const at = spot(kind === 'dog' ? 8 : 6);
      if (!at) break;
      if (rng.chance(0.55)) {
        const run = freeRun(cell, lm, at, rng, front);
        if (run) {
          out.push(animal(kind, at, rng, { from: run.from, to: run.to, axis: run.axis, speed: kind === 'dog' ? rng.int(8, 14) : rng.int(4, 8), flip: true, off: rng.int(0, 200) }));
          continue;
        }
      }
      out.push(animal(kind, at, rng, { sit: kind === 'cat' && rng.chance(0.5) }));
    }
  }
  // birds overhead (not in heavy rain, not at night)
  if (!wet && !night)
    for (let n = rng.int(1, 3); n > 0; n--) out.push(flyer('bird', rng, { c: rng.pick(['#2d3436', '#4a3426', '#34495e']) }));
  // seagulls over water and shores, a couple standing by the edge
  if (water && !night) {
    for (let n = rng.int(2, 4); n > 0; n--) out.push(flyer('seagull', rng, {}));
    for (let n = rng.int(0, 2); n > 0; n--) {
      const at = spot(6);
      if (at) out.push({ kind: 'seagull', i: at[0], j: at[1], a: 6, b: 6, p: { v: rng.int(0, 99) } });
    }
  }
  // farms: rabbits hopping about, horses grazing
  if (FARM_ROOMS.has(cell.room)) {
    for (let n = rng.int(2, 4); n > 0; n--) {
      const at = spot(4);
      if (at) out.push(animal('rabbit', at, rng, {}));
    }
    for (let n = rng.int(1, 2); n > 0; n--) {
      const at = spot(14);
      if (at) out.push({ kind: 'horse', i: at[0], j: at[1], a: 14, b: 8, p: { c: rng.pick(['#8b5a2b', '#3b2a20', '#f5f6fa', '#a0522d', '#5d4037']), v: rng.int(0, 99) } });
    }
    if (cell.room === 'field' && rng.chance(0.6)) {
      const at = spot(8);
      if (at) out.push({ kind: rng.pick(['cow', 'pig'] as const), i: at[0], j: at[1], a: 8, b: 8, p: { v: rng.int(0, 99) } });
    }
  }
  // boats: a ferry crossing the sea, fishing boats on rivers
  if (lm?.ground === 'sea') {
    // the sea covers i,j < 92: the ferry runs along i near the front of the open water
    const j = rng.int(70, 74);
    out.push({ kind: 'ferry', i: 4, j, a: 44, b: 16, p: { from: 4, to: 44, axis: 'i', speed: rng.int(3, 5), off: rng.int(0, 60), flip: true, c: rng.pick(['#2d3436', '#2d3436', '#c0392b', '#f39c12']) } });
  }
  if (lm?.ground === 'river') {
    const bridge = ['suspension', 'cableStayed', 'towerBridge', 'coveredBridge', 'archBridge', 'lasLajas', 'aqueduct'].includes(lm.arch);
    for (let n = bridge ? 1 : rng.int(1, 2); n > 0; n--) {
      const i = rng.int(40, 72);
      out.push({ kind: 'fishingBoat', i, j: 60, a: 18, b: 8, p: { from: 70, to: 110, axis: 'j', speed: rng.int(2, 4), off: rng.int(0, 80), flip: true, c: rng.pick(['#c0392b', '#2980b9', '#27ae60', '#f39c12', '#8b5e3c']) } });
    }
  }
  // things that belong to the country
  if (cc === 'JP') {
    for (let n = 2; n > 0; n--) {
      const at = spot(6);
      if (at) out.push({ kind: 'stoneLantern', i: at[0], j: at[1], a: 4, b: 4, p: {} });
    }
    for (let n = rng.int(1, 3); n > 0; n--) {
      const at = spot(12);
      if (at) out.push({ kind: 'tree', i: at[0], j: at[1], a: 10, b: 10, p: { species: 'sakura', v: rng.int(0, 99) } });
    }
  }
  if (cc === 'GB' && rng.chance(0.8)) {
    const at = spot(7);
    if (at) out.push({ kind: 'phoneBox', i: at[0], j: at[1], a: 5, b: 5, p: {} });
  }
  if (cc === 'NL' || cc === 'DK' || (cc === 'BE' && rng.chance(0.5))) {
    for (let n = rng.int(2, 4); n > 0; n--) {
      const at = spot(10);
      if (at) out.push({ kind: 'bicycle', i: at[0], j: at[1], a: 10, b: 4, p: { c: rng.pick(['#2d3436', '#c0392b', '#2980b9', '#27ae60', '#f5f6fa']) } });
    }
  }
  if (cc === 'NL') {
    const at = spot(22);
    if (at) out.push({ kind: 'tulipBed', i: at[0], j: at[1], a: 20, b: 8, p: { v: rng.int(0, 99) } });
  }
  return out;
}

function animal(kind: 'cat' | 'dog' | 'rabbit', at: [number, number], rng: Rng, extra: P): IsoItem {
  const size = kind === 'dog' ? 8 : kind === 'cat' ? 6 : 4;
  const fur = kind === 'cat' ? ['#2d3436', '#e67e22', '#f5f6fa', '#7f8c8d', '#d35400', '#a1887f']
    : kind === 'dog' ? ['#d4a056', '#5d4037', '#2d3436', '#f5f6fa', '#c0874a', '#8d6e63'] : ['#f5f6fa', '#8d6e63', '#95a5a6'];
  return { kind, i: at[0], j: at[1], a: size, b: size, p: { c: rng.pick(fur), v: rng.int(0, 99), ...extra } };
}

/** A bird crossing the room high up, re-entering from the other side. */
function flyer(kind: 'bird' | 'seagull', rng: Rng, extra: P): IsoItem {
  const axis = rng.chance(0.5) ? 'i' : 'j';
  const lane = rng.int(10, ROOM - 20);
  return {
    kind, i: axis === 'i' ? 0 : lane, j: axis === 'j' ? 0 : lane, a: kind === 'bird' ? 4 : 6, b: kind === 'bird' ? 4 : 6,
    p: { z: rng.int(80, 150), from: 0, to: ROOM - 8, axis, loop: true, speed: rng.int(14, 26), off: rng.int(0, ROOM), over: true, v: rng.int(0, 99), ...extra },
  };
}

// ---------------------------------------------------------------- free floor

const SOLID_SKIP = new Set(['rug', 'road', 'waterFloor', 'lakeWater', 'foamFloor', 'safetyLine', 'platformEdge', 'sawdust', 'earth', 'furrows', 'pitch', 'enclosure']);

function okAt(cell: IsoCell, lm: Landmark | undefined, i: number, j: number, sz: number, front: number): boolean {
  if (i < 6 || j < 6 || i + sz > ROOM - 4 || j + sz > ROOM - 4) return false;
  if (lm) {
    if (!isLand(lm.ground, i, j) || !isLand(lm.ground, i + sz, j + sz)) return false;
    // stay in front of the monument (keeps depth sorting right) or at the open front of full scenes
    const mon = cell.items.find((it) => it.kind === 'monument');
    if (mon && !(i >= mon.i + mon.a + 3 || j >= mon.j + mon.b + 3)) return false;
    if (i < front && j < front) return false;
  } else if (!cell.outdoor && (i > FRONT || j > FRONT)) return false;
  for (const it of cell.items) {
    if (it.kind === 'monument' || it.p.z != null) continue;
    const flat = SOLID_SKIP.has(it.kind);
    if (flat && it.kind !== 'waterFloor' && it.kind !== 'lakeWater') continue;
    if (i < it.i + it.a + 2 && i + sz > it.i - 2 && j < it.j + it.b + 2 && j + sz > it.j - 2) return false;
  }
  for (const p of cell.people) if (!p.walk && Math.abs(p.i - i) < sz && Math.abs(p.j - j) < sz) return false;
  return true;
}

function freeSpot(cell: IsoCell, rng: Rng, lm: Landmark | undefined, sz: number, front = 10): [number, number] | null {
  for (let t = 0; t < 40; t++) {
    const i = rng.int(6, ROOM - 6 - sz);
    const j = rng.int(6, ROOM - 6 - sz);
    if (okAt(cell, lm, i, j, sz, front)) return [i, j];
  }
  return null;
}

/** A clear straight run through a spot, for an animal to wander back and forth on. */
function freeRun(cell: IsoCell, lm: Landmark | undefined, at: [number, number], rng: Rng, front: number) {
  const axis = rng.chance(0.5) ? 'i' : 'j';
  const ok = (k: number) => (axis === 'i' ? okAt(cell, lm, k, at[1], 4, front) : okAt(cell, lm, at[0], k, 4, front));
  let lo = axis === 'i' ? at[0] : at[1];
  let hi = lo;
  while (lo > 6 && ok(lo - 1)) lo--;
  while (hi < ROOM - 10 && ok(hi + 1)) hi++;
  return hi - lo >= 20 ? { axis, from: lo, to: hi } : null;
}
