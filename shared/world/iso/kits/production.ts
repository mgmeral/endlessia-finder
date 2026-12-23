/**
 * Isometric kits for making things (seed grid row y=3): car factory, aircraft factory, textile
 * workshop, carpentry, gardener, robot factory, AI lab.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const CARS = ['#c0392b', '#2980b9', '#f1c40f', '#ecf0f1', '#2d3436', '#27ae60', '#8e44ad'];
const WORKER = (pl: Plan) => ({ shirt: pl.rng.pick(['#e67e22', '#2c3e50', '#2980b9']), hairStyle: 'helmet' as const });

/** A conveyor along X with things riding on it and robot arms beside it. */
function line(pl: Plan, j: number, rider: string, stages: number, riderP: (k: number) => Record<string, string | number | boolean>) {
  const { rng } = pl;
  const len = ROOM - 28;
  pl.add('conveyor', 12, j, len, 14, { a: len }, 0);
  pl.flat('safetyLine', 10, j - 4, len + 4, 2, {});
  pl.flat('safetyLine', 10, j + 17, len + 4, 2, {});
  for (let k = 0, i = 16; i + 26 <= 12 + len && k < stages; k++, i += 30) {
    pl.items.push({ kind: rider, i, j: j + 1, a: 26, b: 12, p: riderP(k) });
    if (rng.chance(0.7)) pl.add('robotArm', i + 6, j - 12, 8, 8, { v: rng.int(0, 9) }, 0);
    else pl.person(i + 12, j + 22, rng.pick(['fix', 'stand'] as const), 3, WORKER(pl));
  }
}

export function carfactory(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['sign', 2], ['bigscreen', 1], ['wallboard', 1]], [10, 20]);
  pl.hang('nw', [['sign', 1], ['pegboard', 2]], [10, 20]);
  line(pl, 34, 'carBody', 4, (k) => ({ stage: k, c: rng.pick(CARS) }));
  pl.alongWall('nw', () => (rng.chance(0.5) ? ['tireStack', 8, 8, {}] : rng.chance(0.5) ? ['partsRack', 18, 8, { v: rng.int(0, 99) }] : null), 60);
  for (let n = 0; n < 2; n++) pl.spot('car', 40, 18, [30, FRONT, 66, FRONT], { c: rng.pick(CARS) });
  for (let n = 0; n < 2; n++) pl.person(rng.int(30, FRONT), FRONT + 6, 'walk', 0, WORKER(pl), { axis: 'i', from: 14, to: FRONT + 8, speed: rng.int(9, 13) });
}

export function planefactory(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['sign', 2], ['wallboard', 1]], [14, 24]);
  pl.hang('nw', [['sign', 1], ['bigscreen', 1]], [14, 24]);
  pl.add('fuselage', 14, 30, 92, 22, { c: rng.pick(['#f5f6fa', '#dfe6e9']), stripe: rng.pick(['#2980b9', '#c0392b', '#27ae60']) }, 0);
  pl.add('scaffold', 30, 56, 14, 10, {}, 0);
  pl.add('scaffold', 70, 56, 14, 10, {}, 0);
  pl.person(37, 60, 'fix', 3, WORKER(pl));
  pl.person(77, 60, 'fix', 3, WORKER(pl));
  pl.add('wingPart', 32, 76, 56, 16, {}, 0);
  pl.person(60, 96, 'stand', 3, WORKER(pl));
  for (let n = 0; n < 3; n++) pl.spot('crate', 8, 8, [86, FRONT, 60, FRONT], { goods: 3 });
}

export function textile(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['window', 3], ['board', 2], ['clock', 1], ['poster', 1]]);
  pl.hang('nw', [['shelfWall', 2], ['board', 1], ['window', 2]]);
  pl.alongWall('ne', () => (rng.chance(0.7) ? ['fabricRack', 22, 8, { v: rng.int(0, 999) }] : null), 8);
  pl.alongWall('nw', () => (rng.chance(0.5) ? ['clothesRack', 18, 7, { v: rng.int(0, 999) }] : rng.chance(0.4) ? ['mannequin', 6, 6, { c: rng.pick(['#e84393', '#2e86de', '#2d3436', '#f1c40f']) }] : null), 24);
  for (let rj = 28; rj + 14 <= FRONT - 18; rj += 22)
    for (let ri = 26; ri + 18 <= FRONT - 4; ri += 24) {
      if (!pl.add('sewingTable', ri, rj, 18, 9, { v: rng.int(0, 999), c: rng.pick(['#e84393', '#2e86de', '#27ae60', '#f39c12']) }, 0)) continue;
      pl.add('chair', ri + 6, rj + 11, 6, 6, { c: '#636e72' }, 0);
      if (rng.chance(0.85)) pl.person(ri + 9, rj + 14, 'typeBack', 3);
    }
  if (pl.add('cuttingTable', 40, FRONT - 14, 36, 14, { c: rng.pick(['#e84393', '#2e86de', '#f39c12']) }, 0)) pl.person(58, FRONT + 4, 'cut', 3);
}

export function carpentry(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['pegboard', 4], ['window', 2], ['clock', 1]], [6, 12]);
  pl.hang('nw', [['pegboard', 3], ['shelfWall', 2]], [6, 12]);
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['lumberStack', 24, 9, { v: rng.int(0, 9) }] : null), 24);
  for (const [wi, wj] of [[34, 30], [72, 30], [34, 66]]) {
    if (!pl.add('workbench', wi, wj, 26, 12, { v: rng.int(0, 999) }, 1)) continue;
    pl.person(wi + 13, wj + 16, rng.pick(['fix', 'cut', 'standType'] as const), 3, { shirt: rng.pick(['#8b5e3c', '#2c3e50', '#c0392b']), hairStyle: rng.chance(0.4) ? 'cap' : undefined });
  }
  if (pl.add('tableSaw', 76, 66, 16, 12, {}, 1)) pl.person(84, 82, 'fix', 3, { shirt: '#2c3e50' });
  pl.flat('sawdust', 30, 26, 70, 60, {});
  for (let n = 0; n < 2; n++) pl.spot(rng.pick(['chairUnfinished', 'cabinetUnfinished']), 8, 8, [24, FRONT, 84, FRONT], {});
}

export function garden(pl: Plan) {
  const { rng } = pl;
  // raised beds in rows, trees along the back, the gardener at work
  for (let bj = 22; bj + 12 <= FRONT - 10; bj += 24)
    for (let bi = 24; bi + 24 <= FRONT; bi += 32) {
      if (!pl.add('flowerBed', bi, bj, 24, 12, { v: rng.int(0, 999), veg: rng.chance(0.4) }, 2)) continue;
      if (rng.chance(0.35)) pl.person(bi + 12, bj + 16, rng.pick(['spray', 'fix', 'stand'] as const), 3, { shirt: rng.pick(['#27ae60', '#6ab04c', '#e67e22']), hairStyle: rng.chance(0.5) ? 'cap' : undefined });
    }
  for (let k = 8; k < ROOM - 16; k += rng.int(18, 28)) pl.add('tree', k, 4, 10, 10, { v: rng.int(0, 99) }, 0);
  for (let k = 30; k < ROOM - 16; k += rng.int(22, 30)) pl.add('tree', 4, k, 10, 10, { v: rng.int(0, 99) }, 0);
  pl.spot('wheelbarrow', 12, 8, [20, FRONT, 60, FRONT], {});
  if (rng.chance(0.6)) pl.spot('gnome', 4, 4, [20, FRONT, 20, FRONT], {});
  if (rng.chance(0.5)) pl.spot('dog', 10, 5, [20, FRONT, 70, FRONT], { c: rng.pick(['#d4a373', '#2d3436', '#f5f6fa']) });
}

export function robotfactory(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['bigscreen', 2], ['sign', 1], ['wallboard', 1]], [10, 20]);
  pl.hang('nw', [['sign', 1], ['cables', 2]], [10, 20]);
  line(pl, 30, 'robotBody', 4, (k) => ({ stage: k }));
  pl.alongWall('nw', () => (rng.chance(0.55) ? ['chargingDock', 10, 8, {}] : null), 56);
  for (const it of pl.items.filter((i) => i.kind === 'chargingDock')) pl.person(it.i + 14, it.j + 4, 'stand', 0, 'robot');
  pl.person(40, FRONT - 4, 'walk', 0, 'robot', { axis: 'i', from: 16, to: FRONT, speed: 8 });
  pl.person(rng.int(30, 80), 70, 'standType', 3, { shirt: '#f5f6fa', glasses: true });
}

export function ailab(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['whiteboard', 4], ['bigscreen', 2], ['window', 1]], [6, 12]);
  pl.hang('nw', [['whiteboard', 2], ['bigscreen', 2]], [6, 12]);
  pl.add('aiCore', 52, 42, 20, 20, {}, 2);
  for (const [di, dj] of [[18, 20], [86, 20], [18, 72], [86, 72]]) {
    const d = pl.add('desk', di, dj, 24, 12, { c: '#2d3436', monitors: 2, dark: true, v: rng.int(0, 99) }, 0);
    if (d) {
      pl.add('chair', di + 9, dj + 14, 7, 7, { c: '#636e72' }, 0);
      if (rng.chance(0.85)) pl.person(di + 12, dj + 17, 'typeBack', 3, { glasses: rng.chance(0.5) });
    }
  }
  pl.person(rng.int(40, 80), 70, 'chat', rng.pick([0, 1] as const));
  pl.person(rng.int(40, 80), 76, 'coffee', 2);
  if (rng.chance(0.6)) pl.person(FRONT, 40, 'walk', 1, 'robot', { axis: 'j', from: 14, to: FRONT, speed: 8 });
}
