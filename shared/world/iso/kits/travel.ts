/**
 * Isometric travel kits (seed grid row y=4). Yacht, balloon field and harbor are open-air rooms.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const FABRIC = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#d35480', '#16a085'];
const SAILOR = { shirt: '#f5f6fa', hairStyle: 'cap' as const };

export function ship(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['porthole', 5], ['lifebuoy', 2], ['shipMap', 1]], [6, 12]);
  pl.hang('nw', [['porthole', 4], ['lifebuoy', 2]], [6, 12]);
  if (pl.add('shipWheel', 56, 30, 10, 10, {}, 1)) pl.person(61, 44, 'stand', 3, { shirt: '#1f2a44', hairStyle: 'cap' });
  pl.alongWall('ne', () => (rng.chance(0.5) ? ['barrel', 8, 8, {}] : rng.chance(0.4) ? ['crate', 8, 8, { goods: 3 }] : null), 10);
  pl.alongWall('nw', () => (rng.chance(0.5) ? ['barrel', 8, 8, {}] : rng.chance(0.4) ? ['ropeCoil', 8, 8, {}] : null), 24);
  for (let n = 0; n < 3; n++) pl.spot('ropeCoil', 8, 8, [20, FRONT, 50, FRONT], {});
  for (let n = 0; n < rng.int(2, 4); n++) pl.person(rng.int(24, FRONT), rng.int(50, FRONT), rng.pick(['chat', 'stand', 'coffee'] as const), rng.pick([0, 1, 2, 3] as const), SAILOR);
}

export function plane(pl: Plan) {
  const { rng } = pl;
  // a row of windows and overhead bins along the fuselage wall
  for (let at = 8; at < ROOM - 16; at += 12) pl.artAt('ne', at, 'planeWindow');
  for (let at = 6; at < ROOM - 34; at += 32) pl.artAt('nw', at, 'overheadBin');
  // seat rows facing forward (+X), with an aisle in the middle
  for (let si = 14; si + 8 <= FRONT; si += 12)
    for (const sj of [16, 26, 36, 70, 80, 90]) {
      if (!pl.add('planeSeat', si, sj, 8, 9, { c: rng.pick(['#2c3e50', '#2e86de', '#8e2d2d']) }, 0)) continue;
      if (rng.chance(0.75)) pl.person(si + 5, sj + 5, rng.pick(['sit', 'sit', 'phone', 'typeBack'] as const), rng.chance(0.85) ? 0 : 3);
    }
  // the trolley comes down the aisle, the attendant behind it
  pl.items.push({ kind: 'trolley', i: 30, j: 52, a: 8, b: 8, p: { from: 16, to: FRONT - 10, axis: 'i' } });
  pl.person(22, 56, 'walk', 0, { shirt: '#c0392b', type: 'woman', hairStyle: 'bun' }, { axis: 'i', from: 8, to: FRONT - 18, speed: 6 });
}

export function yacht(pl: Plan) {
  const { rng } = pl;
  if (pl.add('shipWheel', 12, 54, 10, 10, {}, 1)) pl.person(17, 68, 'stand', 3, { shirt: '#f5f6fa', hairStyle: 'cap' });
  for (let n = 0; n < 6; n++) {
    const l = pl.spot('lounger', 22, 9, [30, FRONT, 14, FRONT], { c: rng.pick(FABRIC) });
    if (l && rng.chance(0.75)) pl.person(l.i + 12, l.j + 4, rng.pick(['sit', 'phone', 'coffee'] as const), 1, { shirt: rng.pick(['#fd79a8', '#74b9ff', '#ffeaa7', '#f5f6fa']) });
  }
  for (let n = 0; n < 3; n++) pl.spot('parasol', 8, 8, [24, FRONT, 14, FRONT], { c: rng.pick(FABRIC) });
  pl.spot('iceBucket', 5, 5, [30, FRONT, 30, FRONT], {});
  pl.person(rng.int(30, 80), FRONT, 'chat', 0, { shirt: '#ffeaa7' });
  pl.person(rng.int(30, 80) + 8, FRONT, 'coffee', 2);
}

export function balloon(pl: Plan) {
  const { rng } = pl;
  // Ürgüp: fairy chimneys line the back of the valley
  for (let k = 4; k < ROOM - 16; k += rng.int(14, 22)) pl.add('fairyChimney', k, 2, 10, 10, { v: rng.int(0, 99) }, 0);
  for (let k = 22; k < ROOM - 16; k += rng.int(14, 22)) pl.add('fairyChimney', 2, k, 10, 10, { v: rng.int(0, 99) }, 0);
  for (let n = 0; n < 3; n++) {
    const flying = rng.chance(0.5);
    const b = pl.spot('hotAirBalloon', 16, 16, [14, FRONT - 6, 14, FRONT - 6], {
      c: rng.pick(['#e74c3c', '#f39c12', '#8e44ad', '#16a085', '#2e86de']), c2: rng.pick(['#f5f6fa', '#f1c40f', '#2d3436']), z: flying ? rng.int(30, 60) : 0,
    }, 20);
    if (!b) continue;
    if (!flying) {
      pl.person(b.i + 22, b.j + 10, 'chat', 2, { hairStyle: 'cap' });
      pl.person(b.i + 8, b.j + 8, rng.pick(['stand', 'phone'] as const), 0);
    }
  }
  for (let n = 0; n < 2; n++) pl.person(rng.int(20, FRONT), rng.int(20, FRONT), 'walk', 0, {}, { axis: rng.chance(0.5) ? 'i' : 'j', from: 12, to: FRONT + 6, speed: rng.int(8, 12) });
}

export function metro(pl: Plan) {
  const { rng } = pl;
  pl.hang('nw', [['metroMap', 3], ['poster', 2], ['clock', 1]], [8, 16]);
  // the train waits along the back-right wall; the platform edge runs in front of it
  pl.items.push({ kind: 'metroTrain', i: 6, j: 4, a: 112, b: 18, p: { c: rng.pick(['#c0392b', '#2980b9', '#27ae60', '#e67e22']), v: rng.int(0, 999) } });
  pl.take(6, 4, 112, 18);
  pl.flat('platformEdge', 6, 24, 112, 3, {});
  pl.alongWall('nw', () => (rng.chance(0.5) ? ['bench', 20, 7, { c: '#636e72' }] : null), 40);
  for (const it of pl.items.filter((i) => i.kind === 'bench')) if (rng.chance(0.7)) pl.person(it.i + it.a - 2, it.j + 8, 'phone', 0);
  for (let n = 0; n < rng.int(3, 6); n++) pl.person(rng.int(24, FRONT), rng.int(32, FRONT), rng.pick(['phone', 'stand', 'coffee'] as const), rng.pick([2, 3] as const));
}

export function airport(pl: Plan) {
  const { rng } = pl;
  pl.artAt('ne', rng.int(20, 40), 'departureBoard');
  pl.artAt('nw', rng.int(30, 50), 'runwayWindow');
  pl.hang('ne', [['sign', 2], ['clock', 1]], [10, 20]);
  for (let ci = 24; ci + 24 <= FRONT; ci += 32) {
    if (!pl.add('checkinDesk', ci, 22, 24, 10, {}, 1)) continue;
    pl.person(ci + 12, 18, 'stand', 1, { shirt: '#2e86de' });
    if (rng.chance(0.8)) { pl.person(ci + 10, 40, 'stand', 3); pl.add('suitcase', ci + 14, 38, 4, 5, { c: rng.pick(FABRIC) }, 0); }
  }
  for (let ri = 30; ri + 30 <= FRONT; ri += 40) {
    if (!pl.add('airportSeats', ri, 70, 30, 7, {}, 1)) continue;
    for (let k = 0; k < 3; k++) if (rng.chance(0.5)) pl.person(ri + 5 + k * 10, 74, rng.pick(['sit', 'phone'] as const), 1);
  }
  for (let n = 0; n < rng.int(2, 3); n++) pl.person(rng.int(20, FRONT), FRONT, 'walk', 0, {}, { axis: 'i', from: 12, to: FRONT + 8, speed: rng.int(9, 14) });
  for (let n = 0; n < 3; n++) pl.spot('suitcase', 4, 5, [20, FRONT, 50, FRONT], { c: rng.pick(FABRIC) });
  pl.alongWall('nw', () => (rng.chance(0.3) ? ['plant', 8, 8, { v: rng.int(0, 9) }] : null), 70);
}

export function harbor(pl: Plan) {
  const { rng } = pl;
  // water along the front of the dock with a boat moored in it
  pl.flat('waterFloor', 0, FRONT - 6, ROOM, ROOM - FRONT + 6, {});
  pl.flat('waterFloor', FRONT - 6, 0, ROOM - FRONT + 6, FRONT - 6, {});
  pl.items.push({ kind: 'boat', i: rng.int(20, 60), j: FRONT + 2, a: 36, b: 14, p: { c: rng.pick(['#c0392b', '#2980b9', '#f5f6fa']) } });
  pl.take(0, FRONT - 6, ROOM, ROOM);
  pl.take(FRONT - 6, 0, ROOM, ROOM);
  for (let n = 0; n < 4; n++) pl.spot('containerStack', 24, 12, [10, FRONT - 10, 10, FRONT - 30], { v: rng.int(0, 999) });
  pl.spot('crane', 18, 18, [40, FRONT - 10, 10, 50], {});
  for (let k = 12; k < FRONT - 10; k += 24) pl.add('bollard', k, FRONT - 12, 4, 4, {}, 0);
  for (let n = 0; n < 3; n++) pl.spot('fishCrate', 8, 8, [10, FRONT - 10, 60, FRONT - 14], {});
  for (let n = 0; n < rng.int(2, 3); n++) pl.person(rng.int(20, FRONT - 14), rng.int(50, FRONT - 16), rng.pick(['stand', 'chat', 'fix'] as const), rng.pick([0, 1, 2, 3] as const), { shirt: rng.pick(['#e67e22', '#f1c40f']), hairStyle: 'helmet' });
}

export function space(pl: Plan) {
  const { rng } = pl;
  pl.artAt('ne', rng.int(36, 50), 'spaceWindow');
  pl.hang('nw', [['spaceWindow', 1], ['bigscreen', 1], ['sign', 1]], [10, 20]);
  pl.alongWall('nw', () => (rng.chance(0.5) ? ['oxygenTank', 6, 6, {}] : rng.chance(0.4) ? ['rack', 10, 14, { v: rng.int(0, 999) }] : null), 10);
  for (const dj of [40, 72]) {
    const d = pl.spot('desk', 24, 12, [24, FRONT - 6, dj, dj + 12], { c: '#dfe6e9', monitors: 2, v: rng.int(0, 99) });
    if (d) pl.person(d.i + 12, d.j + 17, 'typeBack', 3, { shirt: '#f5f6fa', hairStyle: rng.chance(0.3) ? 'helmet' : undefined });
  }
  // someone always floats around in zero gravity
  pl.items.push({ kind: 'floatingAstronaut', i: rng.int(40, 80), j: rng.int(50, 90), a: 6, b: 6, p: { v: rng.int(0, 9) } });
  pl.person(FRONT, 40, 'walk', 1, 'robot', { axis: 'j', from: 14, to: FRONT, speed: 9 });
}
