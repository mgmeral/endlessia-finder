/**
 * Isometric kits for street life and services (seed grid row y=2).
 */
import { FRONT, ROOM, type Plan } from '../plan';
import { shopRoom } from './shops';

const CARS = ['#c0392b', '#2980b9', '#f1c40f', '#ecf0f1', '#2d3436', '#27ae60', '#8e44ad', '#e67e22'];
const FABRIC = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#d35480', '#16a085'];

export function waterseller(pl: Plan) {
  shopRoom(pl, {
    icon: 6, sign: '#0984e3',
    wall: [['jugRack', 5], ['plant', 1]],
    counterItem: 'register', staff: { shirt: '#0984e3', hairStyle: 'cap' },
    front: [['waterJug', 4], ['waterCart', 1]], art: [['waterBoard', 2], ['poster', 1], ['clock', 1]], customers: [0, 2],
  });
  // a delivery worker carrying a jug across the shop
  pl.person(60, FRONT - 2, 'carry', 0, { shirt: '#0984e3', hairStyle: 'cap' }, { axis: 'i', from: 40, to: FRONT, speed: 8 });
}

export function street(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['shutter', 4], ['window', 3], ['sign', 1]], [2, 8]);
  pl.hang('nw', [['shutter', 3], ['window', 3], ['poster', 1]], [2, 8]);
  pl.alongWall('ne', () => (rng.chance(0.4) ? ['streetLamp', 4, 4, {}] : rng.chance(0.3) ? ['bench', 20, 7, { c: '#2d3436' }] : null), 8);
  // vendor carts in the middle of the street, sellers behind, buyers in front
  for (const cj of [40, 76]) {
    for (let ci = 20 + rng.int(0, 8); ci + 20 <= FRONT; ci += 32 + rng.int(0, 8)) {
      if (!rng.chance(0.8)) continue;
      if (!pl.add('vendorCart', ci, cj, 20, 10, { kind: rng.int(0, 3), c: rng.pick(FABRIC), v: rng.int(0, 999) }, 1)) continue;
      pl.person(ci + 10, cj - 4, rng.chance(0.6) ? 'chat' : 'stand', 1, { hairStyle: rng.chance(0.4) ? 'cap' : undefined });
      if (rng.chance(0.7)) pl.person(ci + rng.int(3, 17), cj + 16, rng.pick(['stand', 'coffee', 'phone'] as const), 3);
    }
  }
  for (let n = 0; n < 3; n++) pl.person(rng.int(20, FRONT), rng.int(20, FRONT), 'walk', 0, {}, rng.chance(0.5) ? { axis: 'i', from: 12, to: FRONT + 8, speed: rng.int(10, 16) } : { axis: 'j', from: 12, to: FRONT + 8, speed: rng.int(10, 16) });
}

export function firestation(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['helmetRack', 3], ['hoseReel', 2], ['board', 1]], [6, 14]);
  pl.hang('nw', [['helmetRack', 2], ['hoseReel', 2], ['clock', 1]], [6, 14]);
  if (pl.add('fireTruck', 30, 30, 58, 22, { v: rng.int(0, 9) }, 0)) {
    if (rng.chance(0.7)) pl.person(92, 44, 'fix', 2, { shirt: '#2d3436', hairStyle: 'helmet' });
  }
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['locker', 10, 8, { v: rng.int(0, 3) }] : null), 40);
  pl.spot('firePole', 4, 4, [14, 30, 70, 96], {});
  pl.spot('dog', 10, 5, [30, FRONT, 70, FRONT], { c: '#f5f6fa', spots: true });
  for (let n = 0; n < rng.int(1, 3); n++) pl.person(rng.int(30, FRONT), rng.int(64, FRONT), rng.pick(['chat', 'coffee', 'stand'] as const), rng.pick([0, 1, 2, 3] as const), { shirt: '#2d3436', hairStyle: rng.chance(0.5) ? 'helmet' : undefined });
}

export function mechanic(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['pegboard', 4], ['poster', 1], ['clock', 1]], [6, 14]);
  pl.hang('nw', [['pegboard', 3], ['calendar', 1], ['sign', 1]], [6, 14]);
  if (pl.add('carLift', 30, 32, 44, 22, { c: rng.pick(CARS) }, 0)) pl.person(52, 43, 'fix', rng.pick([0, 2] as const), { shirt: '#2c3e50', hairStyle: rng.chance(0.5) ? 'cap' : undefined });
  if (pl.add('car', 34, 70, 40, 18, { c: rng.pick(CARS), hood: true }, 0)) pl.person(78, 79, 'fix', 2, { shirt: '#2c3e50' });
  const wallPick = () => {
    const k = rng.weighted([['toolChest', 3], ['tireStack', 3], ['oilDrum', 2], ['skip', 1]] as const);
    if (k === 'skip') return null;
    const [len, depth] = { toolChest: [12, 8], tireStack: [8, 8], oilDrum: [6, 6] }[k];
    return [k, len, depth, { v: rng.int(0, 9) }] as [string, number, number, Record<string, number>];
  };
  pl.alongWall('ne', wallPick);
  pl.alongWall('nw', wallPick, 30);
}

export function carwash(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['washBoard', 2], ['sign', 2], ['hoseReel', 2]], [10, 24]);
  pl.hang('nw', [['hoseReel', 2], ['sign', 1]], [10, 24]);
  for (const cj of [24, 64]) {
    if (!pl.add('car', 34, cj, 40, 18, { c: rng.pick(CARS) }, 0)) continue;
    pl.flat('foamFloor', 30, cj - 2, 48, 22, {});
    pl.items.push({ kind: 'foam', i: 34, j: cj, a: 40, b: 18, p: { v: rng.int(0, 99) } });
    pl.add('washBrush', 26, cj + 4, 6, 6, {}, 0);
    pl.add('washBrush', 78, cj + 4, 6, 6, {}, 0);
    pl.person(54, cj + 24, 'spray', 3, { shirt: '#f1c40f', hairStyle: 'cap' });
  }
  for (let n = 0; n < 3; n++) pl.spot('bucket', 5, 5, [16, FRONT, 16, FRONT], { v: rng.int(0, 3) });
}

export function school(pl: Plan) {
  const { rng } = pl;
  // the board on the back-right wall, the teacher in front of it facing the class
  pl.artAt('ne', rng.int(30, 40), 'chalkboard', {});
  pl.hang('ne', [['abcStrip', 2], ['clock', 1], ['poster', 1]], [4, 10]);
  pl.hang('nw', [['window', 3], ['abcStrip', 1], ['poster', 2]], [4, 10]);
  pl.person(rng.int(48, 60), 14, 'chat', 1, { glasses: rng.chance(0.5) });
  pl.alongWall('nw', () => (rng.chance(0.4) ? ['bookshelf', 20, 7, { v: rng.int(0, 999) }] : rng.chance(0.3) ? ['plant', 8, 8, { v: rng.int(0, 9) }] : null), 24);
  pl.spot('globe', 8, 8, [100, 116, 10, 24], {});
  // rows of pupils facing the board (backs to us)
  for (let rj = 32; rj + 16 <= FRONT; rj += 20)
    for (let ri = 26; ri + 14 <= FRONT - 4; ri += 18) {
      if (!pl.add('schoolDesk', ri, rj, 14, 8, { c: rng.pick(['#e17055', '#0984e3', '#00b894', '#fdcb6e']) }, 0)) continue;
      pl.add('chair', ri + 4, rj + 9, 6, 6, { c: '#8d6e63', wood: true }, 0);
      if (rng.chance(0.85)) pl.person(ri + 7, rj + 12, rng.chance(0.2) ? 'chat' : 'typeBack', 3, { kid: true });
    }
}

export function gallery(pl: Plan) {
  const { rng } = pl;
  for (const side of ['ne', 'nw'] as const) {
    let at = 10 + rng.int(0, 6);
    while (at < ROOM - 30) {
      const w = rng.pick([30, 40, 24]);
      if (pl.artAt(side, at, 'artFrame', { w, v: rng.int(0, 9999) }) && rng.chance(0.75)) {
        const mid = at + Math.floor(w / 4);
        pl.person(side === 'ne' ? mid : 22, side === 'ne' ? 22 : mid, rng.pick(['stand', 'stand', 'phone'] as const), side === 'ne' ? 3 : 2);
      }
      at += Math.ceil(w / 2) + rng.int(10, 18);
    }
  }
  for (let n = 0; n < 4; n++) pl.spot('sculpture', 8, 8, [36, FRONT - 6, 36, FRONT - 6], { v: rng.int(0, 2) });
  for (let n = 0; n < 2; n++) {
    const b = pl.spot('bench', 20, 7, [40, FRONT - 6, 50, FRONT], { c: '#2d3436', axis: 'x' });
    if (b && rng.chance(0.6)) pl.person(b.i + 10, b.j + 3, 'sit', 3);
  }
  pl.spot('velvetRope', 20, 3, [30, FRONT - 6, 30, 60], {});
}

export function home(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['curtainWindow', 4], ['painting', 2], ['clock', 1], ['photo', 2]], [4, 12]);
  pl.hang('nw', [['curtainWindow', 3], ['painting', 2], ['shelfWall', 2]], [4, 12]);
  // kitchen along the back-right wall
  pl.add('kitchenUnit', 52, 3, 44, 10, { c: rng.pick(['#f5f6fa', '#b7c9a8', '#74b9ff', '#e8d3a8']), axis: 'x' }, 0);
  if (rng.chance(0.7)) pl.person(72, 18, 'stand', 3);
  // dining table with the family
  if (pl.add('diningTable', 56, 36, 30, 16, { c: rng.pick(['#8b5e3c', '#c8a27a', '#f5f6fa']) }, 0)) {
    for (const k of [6, 18]) {
      if (rng.chance(0.8)) { pl.add('chair', 56 + k, 28, 6, 6, { c: '#8b5e3c', wood: true, facing: 1 }, 0); pl.person(59 + k, 32, rng.pick(['sit', 'chat'] as const), 1, { kid: rng.chance(0.4) }); }
      if (rng.chance(0.8)) { pl.add('chair', 56 + k, 54, 6, 6, { c: '#8b5e3c', wood: true }, 0); pl.person(59 + k, 57, 'sit', 3, { kid: rng.chance(0.4) }); }
    }
  }
  // living room: TV on the left wall, sofa facing it
  pl.add('tvStand', 4, 40, 9, 26, { g: rng.int(0, 2), axis: 'y' }, 0);
  pl.flat('rug', 16, 34, 30, 40, { c: rng.pick(['#b33939', '#227093', '#cc8e35', '#706fd3']) });
  if (pl.add('sofaY', 34, 40, 9, 26, { c: rng.pick(FABRIC) }, 0)) for (const k of [6, 16]) if (rng.chance(0.7)) pl.person(38, 40 + k, rng.pick(['sit', 'phone'] as const), 2, { kid: rng.chance(0.3) });
  pl.spot('floorLamp', 5, 5, [16, 30, 80, 100], {});
  pl.alongWall('nw', () => (rng.chance(0.5) ? ['bookshelf', 20, 7, { v: rng.int(0, 999) }] : null), 76);
  if (rng.chance(0.6)) pl.spot(rng.chance(0.5) ? 'dog' : 'cat', 10, 5, [20, FRONT, 70, FRONT], { c: rng.pick(['#d4a373', '#2d3436', '#f5f6fa', '#f39c12']) });
  if (rng.chance(0.5)) pl.spot('toyBlocks', 6, 6, [20, FRONT, 70, FRONT], {});
}
