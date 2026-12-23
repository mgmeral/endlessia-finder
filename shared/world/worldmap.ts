/**
 * World map mode: the same rooms, but every real landmark sits where it is on Earth, and the cells
 * between them are filled with the made-up universes (offices, shops, cafés...) at random.
 *
 * Projection: equirectangular around the 40th parallel, laid out so that screen right is east and
 * screen up is north. Room (x, y) is drawn x steps down-right and y steps down-left, so
 *   east  e = x - y   (one unit = KM_E km, 256 screen px)
 *   south s = x + y   (one unit = KM_E / 2 km, 128 screen px)
 * which keeps distances on screen in proportion. Landmarks that land on a taken room (cities with
 * many of them, like İstanbul or Paris) move to the nearest free room.
 */
import { CONCEPTS, type Concept } from './concepts';
import { GEO } from './geo';
import { LANDMARKS } from './landmarks';
import { hash } from './rng';

export type WorldMode = 'endless' | 'map';

/** Kilometres per east unit; a room step east (x+1, y-1) is two units. */
const KM_E = 50;
const KM_PER_DEG_LAT = 111.32;
const KM_PER_DEG_LON = KM_PER_DEG_LAT * Math.cos((40 * Math.PI) / 180);

/**
 * The Earth is round: walking east past 180° comes back in at -180°. One lap is PERIOD east units
 * (even, so a lap keeps x and y whole); every room repeats exactly one lap further on.
 */
export const PERIOD = 2 * Math.round((360 * KM_PER_DEG_LON) / KM_E / 2);
/** The same room within the first lap (east in [-PERIOD/2, PERIOD/2)). */
export function wrapCell(x: number, y: number): { x: number; y: number } {
  const e = x - y;
  const s = x + y;
  const w = ((((e + PERIOD / 2) % PERIOD) + PERIOD) % PERIOD) - PERIOD / 2;
  return { x: (w + s) / 2, y: (s - w) / 2 };
}

/** Nearest room to a point on Earth (before collisions are resolved). */
function geoToCell(lat: number, lon: number): { x: number; y: number } {
  const e = (lon * KM_PER_DEG_LON) / KM_E;
  const s = (-lat * KM_PER_DEG_LAT) / (KM_E / 2);
  // x and y are integers, so x - y and x + y share parity: round to the nearest such pair
  let x = Math.round((e + s) / 2);
  let y = Math.round((s - e) / 2);
  const err = (a: number, b: number) => 4 * (a - b - e) ** 2 + (a + b - s) ** 2;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
    if (err(x + dx, y + dy) < err(x, y)) {
      x += dx;
      y += dy;
    }
  return { x, y };
}

/** Offsets around a room, nearest on screen first (east-west steps look twice as long). */
const RING: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) out.push([dx, dy]);
  const d = ([a, b]: [number, number]) => 4 * (a - b) ** 2 + (a + b) ** 2;
  return out.sort((p, q) => d(p) - d(q) || p[0] - q[0] || p[1] - q[1]);
})();

interface Layout {
  byCell: Map<string, number>; // "x,y" -> concept id
  byKey: Map<string, { x: number; y: number }>;
}
let layout: Layout | null = null;
function getLayout(): Layout {
  if (layout) return layout;
  const byCell = new Map<string, number>();
  const byKey = new Map<string, { x: number; y: number }>();
  // the first batches hold the best-known places, so they keep their exact spots
  for (const l of LANDMARKS) {
    const g = GEO[l.key];
    if (!g) continue;
    const c = geoToCell(g[0], g[1]);
    const free = RING.find(([dx, dy]) => !byCell.has(`${c.x + dx},${c.y + dy}`));
    if (!free) continue;
    const x = c.x + free[0];
    const y = c.y + free[1];
    const concept = CONCEPTS.find((k) => k.key === l.key);
    if (!concept) continue;
    byCell.set(`${x},${y}`, concept.id);
    byKey.set(l.key, { x, y });
  }
  layout = { byCell, byKey };
  return layout;
}

const FILLERS: Concept[] = CONCEPTS.filter((c) => c.group !== 'landmark');
const filler = (x: number, y: number, salt: number) => FILLERS[hash(0x3a9 + salt, x, y) % FILLERS.length];
const placed = (x: number, y: number) => {
  const w = wrapCell(x, y);
  return getLayout().byCell.get(`${w.x},${w.y}`);
};

/** The universe at (x, y) on the world map: a landmark where one stands, a random made-up one elsewhere. */
export function mapConceptAt(x0: number, y0: number): Concept {
  const { x, y } = wrapCell(x0, y0);
  const id = placed(x, y);
  if (id) return CONCEPTS[id - 1];
  let c = filler(x, y, 0);
  const near = [filler(x - 1, y, 0), filler(x + 1, y, 0), filler(x, y - 1, 0), filler(x, y + 1, 0)];
  for (let salt = 1; salt < 6 && near.some((n) => n.id === c.id); salt++) c = filler(x, y, salt);
  return c;
}

/** True when a real landmark stands in this room of the world map. */
export const isMapLandmark = (x: number, y: number) => placed(x, y) !== undefined;

/** Room of a landmark on the world map. */
export const mapCellOf = (key: string) => getLayout().byKey.get(key);

/** The landmark nearest to a point on Earth (great-circle distance) and its room. */
export function nearestLandmark(lat: number, lon: number): { key: string; x: number; y: number; km: number } | null {
  const r = Math.PI / 180;
  let best: { key: string; km: number } | null = null;
  for (const [key, [la, lo]] of Object.entries(GEO)) {
    const h = Math.sin(((la - lat) * r) / 2) ** 2 + Math.cos(lat * r) * Math.cos(la * r) * Math.sin(((lo - lon) * r) / 2) ** 2;
    const km = 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
    if (!best || km < best.km) best = { key, km };
  }
  const cell = best && mapCellOf(best.key);
  return best && cell ? { key: best.key, km: best.km, ...cell } : null;
}
