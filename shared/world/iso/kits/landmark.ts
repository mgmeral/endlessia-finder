/**
 * Open-air kits for real-world landmarks and city traffic. The landmark's monument is a single big
 * prop; the plaza around it gets lamps, trees and benches. Visitors are NOT placed here: the client
 * adds a fresh random crowd for every viewer (see src/iso/crowd.ts).
 */
import type { Landmark, LandmarkArch } from '../../landmarks';
import { ARCH4 } from '../../rows4';
import { ARCH3 } from '../../landmarks2';
import { FRONT, ROOM, type Plan } from '../plan';

/** Monument footprint [i, j, a, b] per architecture type. */
const FOOT: Partial<Record<LandmarkArch, [number, number, number, number]>> = {
  statue: [38, 38, 32, 32],
  tower: [36, 36, 36, 36],
  skyscraper: [40, 40, 36, 36],
  lighthouse: [30, 30, 44, 44],
  maidenTower: [28, 28, 44, 44],
  merlion: [40, 40, 36, 36],
  suspension: [0, 40, 128, 22],
  cableStayed: [0, 40, 128, 22],
  towerBridge: [0, 40, 128, 22],
  coveredBridge: [0, 40, 128, 22],
  archBridge: [0, 40, 128, 22],
  lasLajas: [0, 40, 128, 22],
  waterfall: [0, 0, 128, 40],
  greatWall: [0, 24, 128, 22],
  sphinx: [24, 34, 60, 30],
  sphinxAvenue: [10, 36, 104, 24],
  greekTemple: [20, 26, 68, 44],
  gothic: [16, 26, 70, 44],
  hallgrim: [24, 30, 64, 40],
  stave: [36, 36, 44, 44],
  sumela: [8, 0, 110, 30],
  petra: [12, 0, 100, 28],
  stadium: [12, 12, 76, 76],
  colosseum: [14, 14, 72, 72],
  pyramid: [12, 12, 72, 72],
  kaaba: [10, 10, 76, 76],
  machuPicchu: [4, 4, 90, 90],
  moai: [14, 34, 96, 16],
  kelpies: [30, 30, 56, 40],
  anitkabir: [10, 18, 100, 50],
  stele: [40, 40, 40, 40],
  pamukkale: [6, 4, 96, 80],
  cappadocia: [6, 6, 84, 84],
  cistern: [4, 4, 116, 88],
  troy: [24, 24, 60, 60],
  atomium: [34, 34, 56, 56],
  vessel: [38, 38, 44, 44],
  lotus: [24, 24, 64, 64],
  ruins: [18, 18, 68, 68],
  theater: [14, 20, 76, 60],
  facade: [14, 20, 80, 40],
  lionGate: [10, 24, 96, 40],
  castle: [10, 10, 80, 80],
  japanCastle: [16, 16, 68, 68],
  palace: [6, 14, 110, 52],
  sails: [16, 20, 80, 56],
  osloOpera: [10, 20, 90, 60],
  twinTowers: [26, 30, 64, 40],
  mbs: [6, 30, 110, 40],
  guggenheim: [14, 20, 76, 56],
  torus: [30, 30, 52, 52],
  glassHall: [20, 20, 70, 60],
  biomes: [10, 6, 90, 80],
  supertrees: [10, 6, 90, 80],
  bean: [36, 40, 48, 32],
  louvre: [6, 6, 96, 80],
  parasol: [10, 8, 100, 76],
  cubes: [10, 16, 92, 60],
  colorHouse: [16, 20, 80, 50],
  tvTower: [40, 40, 36, 36],
  town: [0, 0, 128, 62],
  trulli: [8, 8, 96, 72],
  rockTown: [0, 0, 128, 50],
  fishPool: [10, 10, 100, 70],
  seljuk: [16, 20, 76, 56],
  underground: [6, 6, 100, 80],
  angkor: [6, 4, 100, 84],
  borobudur: [14, 14, 76, 76],
  bagan: [0, 0, 128, 80],
  kailasa: [10, 10, 90, 76],
  whiteTemple: [16, 16, 80, 64],
  meteora: [0, 0, 128, 72],
  sigiriya: [16, 8, 80, 80],
  lalibela: [24, 24, 64, 64],
  mound: [16, 20, 80, 56],
  hypostyle: [8, 10, 104, 64],
  pylonTemple: [14, 18, 90, 56],
  basaltRuins: [16, 16, 72, 72],
  stepwell: [14, 14, 76, 76],
  stoneHouses: [10, 10, 90, 70],
  meru: [30, 30, 50, 50],
  canyon: [0, 0, 128, 80],
  pillars: [0, 0, 128, 80],
  saltFlat: [20, 20, 80, 60],
  slotCanyon: [0, 0, 128, 70],
  rainbowHills: [0, 0, 128, 76],
  hexColumns: [10, 10, 90, 70],
  geyser: [30, 30, 50, 50],
  hills: [0, 0, 128, 76],
  dragonTrees: [6, 6, 100, 76],
  mountainGate: [0, 0, 128, 70],
  riceTerraces: [0, 0, 128, 84],
  canalLocks: [0, 0, 128, 84],
  airportAerial: [0, 0, 128, 90],
};
Object.assign(FOOT, ARCH3, ARCH4); // third batch: footprints live next to their rows
const DEFAULT_FOOT: [number, number, number, number] = [18, 18, 68, 68];
export const monumentFoot = (arch: LandmarkArch) => FOOT[arch] ?? DEFAULT_FOOT;

/** Drawn heights (px) of the plaza furniture. */
const TALL: Record<string, number> = { streetLamp: 46, tree: 44, vendorCart: 34, bench: 10 };

/** Land (as opposed to water) at room step (i, j) for a ground type. Shared with the client crowd. */
export function isLand(ground: Landmark['ground'], i: number, j: number): boolean {
  if (ground === 'river') return i < 34 || i > 94;
  if (ground === 'sea') return i >= 92 || j >= 92;
  return true;
}

export function landmark(pl: Plan, lm: Landmark) {
  const { rng } = pl;
  const [mi, mj, ma, mb] = monumentFoot(lm.arch);
  // water first (flat, baked into the floor)
  if (lm.ground === 'river') pl.flat('waterFloor', 34, 0, 61, ROOM, {});
  if (lm.ground === 'sea') pl.flat('waterFloor', 0, 0, 92, 92, {});
  if (lm.ground === 'river') {
    pl.take(34, 0, 61, ROOM);
    if (!['suspension', 'cableStayed', 'towerBridge', 'coveredBridge', 'archBridge', 'lasLajas'].includes(lm.arch) && rng.chance(0.7))
      pl.items.push({ kind: 'rowboat', i: rng.int(44, 70), j: rng.int(70, 100), a: 18, b: 8, p: { c: rng.pick(['#c0392b', '#2980b9', '#27ae60']) } });
  }
  if (lm.ground === 'sea') pl.take(0, 0, 92, 92);
  if (lm.arch === 'cistern') pl.flat('waterFloor', mi, mj, ma, mb, {});
  if (lm.arch === 'pamukkale') pl.flat('waterFloor', 24, 92, 64, 14, {}); // warm pool in front of the terraces

  pl.items.push({ kind: 'monument', i: mi, j: mj, a: ma, b: mb, p: { ...lm.p, k: lm.key, arch: lm.arch } });
  pl.take(mi - 2, mj - 2, ma + 4, mb + 4);

  if (lm.arch === 'cappadocia')
    for (let n = 0; n < 4; n++) {
      pl.items.push({
        kind: 'hotAirBalloon', i: rng.int(10, 100), j: rng.int(10, 100), a: 16, b: 16,
        p: { c: rng.pick(['#e74c3c', '#f39c12', '#8e44ad', '#16a085', '#2e86de']), c2: rng.pick(['#f5f6fa', '#f1c40f']), z: rng.int(70, 140) },
      });
    }

  // plaza furniture in front of the monument, only on land
  if (lm.arch === 'cistern') return;
  const land = (i: number, j: number, a: number, b: number) => isLand(lm.ground, i, j) && isLand(lm.ground, i + a, j + b) && isLand(lm.ground, i, j + b) && isLand(lm.ground, i + a, j);
  const front: [number, number, number, number] = [6, ROOM - 8, Math.min(ROOM - 16, mj + mb + 6), ROOM - 6];
  const side: [number, number, number, number] = [Math.min(ROOM - 16, mi + ma + 6), ROOM - 6, 6, ROOM - 8];
  /** How much of the monument a thing standing there would hide (px², from its front base line up). */
  const hides = (i: number, j: number, a: number, b: number, h: number) => {
    const top = i + j + (a + b) / 2 - h;
    let sum = 0;
    for (let x = Math.max(2 * (i - j - b), 2 * (mi - mj - mb)); x < Math.min(2 * (i + a - j), 2 * (mi + ma - mj)); x += 2)
      sum += 2 * Math.max(0, Math.min(2 * (mi + ma) - x / 2, 2 * (mj + mb) + x / 2) - top);
    return sum;
  };
  const tryPut = (kind: string, a: number, b: number, zone: [number, number, number, number], p: Record<string, string | number | boolean>) => {
    let best: [number, number] | null = null;
    let least = Infinity;
    for (let t = 0; t < 40 && least > 0; t++) {
      const z = t % 2 ? zone : zone === front ? side : front; // the other side counts too when it hides less
      const i = rng.int(z[0], Math.max(z[0], z[1] - a));
      const j = rng.int(z[2], Math.max(z[2], z[3] - b));
      if (!land(i, j, a, b) || !pl.free(i - 1, j - 1, a + 2, b + 2)) continue;
      const c = hides(i, j, a, b, TALL[kind] ?? 0);
      if (c < least) {
        least = c;
        best = [i, j];
      }
    }
    if (best) pl.add(kind, best[0], best[1], a, b, p, 0);
  };
  const green = lm.ground === 'grass' || lm.ground === 'river';
  for (let n = 0; n < 3; n++) tryPut('streetLamp', 4, 4, rng.chance(0.5) ? front : side, {});
  for (let n = 0; n < (green ? 4 : 2); n++) tryPut('tree', 10, 10, rng.chance(0.5) ? front : side, { v: rng.int(0, 99), pine: lm.ground === 'stone' });
  if (lm.ground !== 'sand') for (let n = 0; n < 2; n++) tryPut('bench', 20, 7, front, { c: '#6d4c41', axis: 'x' });
  if (rng.chance(0.6)) tryPut('vendorCart', 20, 10, rng.chance(0.5) ? front : side, { kind: rng.int(0, 2), c: rng.pick(['#e84393', '#f39c12', '#0984e3']) });
}

/** City traffic: a three-lane road with cars looping through, pavements and a crossing. */
export function traffic(pl: Plan) {
  const { rng } = pl;
  const CARS = ['#c0392b', '#2980b9', '#f1c40f', '#27ae60', '#f5f6fa', '#2d3436', '#e67e22', '#8e44ad'];
  pl.flat('road', 0, 30, ROOM, 56, {});
  pl.take(0, 30, ROOM, 56);
  // cars drive along X in three lanes; each loops back to the start when it leaves the room
  for (const [lj, speed] of [[31, 20], [49, 26], [67, 30]] as const) {
    const n = rng.int(1, 2);
    for (let k = 0; k < n; k++)
      pl.items.push({ kind: 'car', i: 0, j: lj, a: 40, b: 18, p: { c: rng.pick(CARS), from: -44, to: ROOM + 4, axis: 'i', loop: true, speed, off: k * 86 + rng.int(0, 30) } });
  }
  for (let k = 6; k < ROOM - 10; k += rng.int(22, 30)) pl.add('streetLamp', k, 24, 4, 4, {}, 0);
  for (let k = 10; k < ROOM - 10; k += rng.int(26, 34)) pl.add('tree', k, 6, 10, 10, { v: rng.int(0, 99) }, 0);
  for (let k = 12; k < FRONT - 20; k += rng.int(30, 40)) pl.add('streetLamp', k, 92, 4, 4, {}, 0);
  pl.spot('vendorCart', 20, 10, [10, FRONT, 94, FRONT], { kind: rng.int(0, 2), c: '#e84393' });
  // people waiting at the crossing and walking along the pavements
  for (let n = 0; n < rng.int(2, 4); n++) pl.person(rng.int(52, 64), rng.int(88, 96), rng.pick(['stand', 'phone'] as const), 3);
  for (let n = 0; n < rng.int(1, 3); n++) pl.person(rng.int(50, 64), rng.int(18, 26), rng.pick(['stand', 'phone'] as const), 1);
  for (let n = 0; n < 3; n++) pl.person(rng.int(10, 100), rng.chance(0.5) ? 20 : 100, 'walk', 0, {}, { axis: 'i', from: 8, to: ROOM - 10, speed: rng.int(8, 13) });
}
