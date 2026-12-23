/**
 * Isometric kits for going out (seed grid row y=5): scenic café, restaurant, cinema, club,
 * pool party, billiards & poker, amusement park, concert.
 */
import { FRONT, ROOM, type Plan } from '../plan';

const FABRIC = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#d35480', '#16a085'];
const PARTY = ['#e84393', '#00cec9', '#fdcb6e', '#a29bfe', '#ff7675', '#55efc4', '#f5f6fa'];

export function cafe(pl: Plan) {
  const { rng } = pl;
  // big windows on both walls: the view is the point of this place
  for (const side of ['ne', 'nw'] as const) for (let at = 8; at < ROOM - 36; at += 34) pl.artAt(side, at, 'bigWindow');
  pl.hang('ne', [['plantHang', 2], ['clock', 1]], [10, 20]);
  if (pl.add('counter', 90, 4, 32, 10, { c: '#8b5e3c', axis: 'x' }, 0)) pl.person(104, 18, 'chat', 1, { shirt: '#2d3436' });
  pl.add('pastryCase', 70, 4, 18, 9, { axis: 'x' }, 0);
  for (let n = 0; n < 6; n++) {
    const t = pl.cafeTable([16, FRONT - 6, 22, FRONT - 6], { c: rng.pick(['#f5f6fa', '#8d6e63', '#2d3436']) });
    if (!t) continue;
    if (rng.chance(0.85)) pl.person(t.i - 3, t.j + 5, rng.pick(['sit', 'coffee', 'phone'] as const), 0);
    if (rng.chance(0.6)) pl.person(t.i + 13, t.j + 5, rng.pick(['sit', 'chat'] as const), 2);
  }
  for (let n = 0; n < 3; n++) pl.spot('plant', 8, 8, [10, FRONT, 10, FRONT], { v: rng.int(0, 99) });
}

export function restaurant(pl: Plan) {
  const { rng } = pl;
  pl.hang('nw', [['painting', 3], ['window', 2], ['plantHang', 1]], [8, 16]);
  // open kitchen along the back-right wall with chefs at work
  pl.add('kitchenUnit', 8, 3, 44, 10, { c: '#dfe6e9', axis: 'x' }, 0);
  pl.add('kitchenUnit', 56, 3, 44, 10, { c: '#dfe6e9', axis: 'x' }, 0);
  pl.add('passCounter', 10, 22, 86, 8, {}, 0);
  for (const ci of [20, 44, 70]) if (rng.chance(0.85)) pl.person(ci, 16, rng.pick(['cut', 'fix', 'standType'] as const), 3, { shirt: '#f5f6fa', hairStyle: 'chef' });
  // dining tables with guests
  for (const [ti, tj] of [[32, 46], [72, 46], [32, 80], [72, 80]]) {
    if (!pl.add('diningTable', ti, tj, 22, 12, { c: rng.pick(['#f5f6fa', '#8b5e3c']), cloth: true }, 2)) continue;
    for (const k of [4, 14]) {
      if (rng.chance(0.75)) { pl.add('chair', ti + k, tj - 8, 6, 6, { c: '#6b4a32', wood: true, facing: 1 }, 0); pl.person(ti + k + 3, tj - 4, rng.pick(['sit', 'chat'] as const), 1); }
      if (rng.chance(0.75)) { pl.add('chair', ti + k, tj + 14, 6, 6, { c: '#6b4a32', wood: true }, 0); pl.person(ti + k + 3, tj + 17, 'sit', 3); }
    }
  }
  pl.person(50, FRONT, 'coffee', 0, { shirt: '#2d3436' }, { axis: 'i', from: 16, to: FRONT, speed: 9 });
}

export function cinema(pl: Plan) {
  const { rng } = pl;
  pl.add('cinemaScreen', 14, 3, 96, 6, { v: rng.int(0, 9) }, 0);
  for (let rj = 34; rj + 8 <= FRONT; rj += 14) {
    for (let si = 14; si + 8 <= ROOM - 14; si += 10) {
      if (!pl.add('cinemaSeat', si, rj, 8, 8, {}, 0)) continue;
      if (rng.chance(0.7)) pl.person(si + 4, rj + 5, 'sit', 3, { hairStyle: rng.pick(['short', 'long', 'bun', 'afro'] as const) });
    }
  }
  pl.add('popcornStand', ROOM - 22, FRONT, 12, 10, {}, 0);
}

export function club(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['neonSign', 4], ['bigscreen', 1]], [6, 14]);
  pl.hang('nw', [['neonSign', 3]], [6, 14]);
  pl.add('djBooth', 46, 6, 30, 10, {}, 0);
  pl.person(61, 4, 'dance', 1, { headphones: true, shirt: '#2d3436' });
  pl.add('danceFloor', 32, 32, 64, 48, { under: true }, 0);
  pl.items.push({ kind: 'discoBall', i: 60, j: 50, a: 4, b: 4, p: { over: true } });
  for (let n = 0; n < 14; n++) pl.person(rng.int(34, 94), rng.int(34, 78), 'dance', rng.pick([0, 1, 2, 3] as const), { shirt: rng.pick(PARTY) });
  pl.alongWall('nw', () => (rng.chance(0.7) ? ['barCounter', 30, 10, {}] : null), 70, ROOM - 8);
  for (const it of pl.items.filter((i) => i.kind === 'barCounter')) pl.person(it.i + it.a + 4, it.j + 10, rng.pick(['coffee', 'chat'] as const), 2);
}

export function pool(pl: Plan) {
  const { rng } = pl;
  pl.add('pool', 28, 26, 70, 52, { under: true }, 0);
  for (let n = 0; n < 6; n++) pl.person(rng.int(34, 92), rng.int(32, 72), 'swim', rng.pick([0, 1, 2, 3] as const), { shirt: rng.pick(PARTY) });
  for (let n = 0; n < 2; n++) pl.items.push({ kind: 'poolFloat', i: rng.int(34, 84), j: rng.int(32, 66), a: 8, b: 8, p: { c: rng.pick(['#fd79a8', '#fdcb6e', '#55efc4']) } });
  for (let n = 0; n < 5; n++) {
    const l = pl.spot('lounger', 22, 9, [8, FRONT, 84, FRONT + 4], { c: rng.pick(FABRIC) });
    if (l && rng.chance(0.7)) pl.person(l.i + 12, l.j + 4, rng.pick(['sit', 'phone', 'coffee'] as const), 1);
  }
  for (let n = 0; n < 3; n++) pl.spot('parasol', 8, 8, [8, 24, 10, FRONT], { c: rng.pick(FABRIC) });
  pl.person(rng.int(30, 90), 18, 'dance', 1, { shirt: rng.pick(PARTY) });
}

export function billiards(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['neonSign', 2], ['painting', 2], ['clock', 1]], [8, 16]);
  pl.hang('nw', [['neonSign', 1], ['painting', 2]], [8, 16]);
  for (const [ti, tj] of [[32, 32], [74, 32]]) {
    if (!pl.add('poolTable', ti, tj, 30, 16, { c: rng.pick(['#1e7a4a', '#1f6fb8', '#8e2d2d']) }, 4)) continue;
    pl.person(ti + 34, tj + 8, 'standType', 2);
    if (rng.chance(0.7)) pl.person(ti + 10, tj + 22, rng.pick(['stand', 'coffee'] as const), 3);
  }
  if (pl.add('pokerTable', 48, 72, 24, 24, {}, 2)) {
    pl.person(60, 69, 'sit', 1);
    pl.person(60, 99, 'sit', 3);
    pl.person(45, 84, 'sit', 0);
    pl.person(75, 84, 'sit', 2);
  }
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['barCounter', 30, 10, {}] : null), 70, ROOM - 8);
}

export function lunapark(pl: Plan) {
  const { rng } = pl;
  pl.add('ferrisWheel', 14, 14, 40, 14, {}, 2);
  pl.add('carousel', 66, 40, 34, 34, {}, 2);
  pl.add('vendorCart', 22, 66, 20, 10, { kind: 2, c: '#e84393' }, 1);
  pl.person(32, 62, 'chat', 1);
  pl.add('vendorCart', 30, 92, 20, 10, { kind: 0, c: '#f39c12' }, 1);
  pl.items.push({ kind: 'balloonSeller', i: 96, j: 16, a: 6, b: 6, p: {} });
  for (let n = 0; n < 5; n++) pl.person(rng.int(20, FRONT), rng.int(30, FRONT), 'walk', 0, { kid: rng.chance(0.4) }, rng.chance(0.5) ? { axis: 'i', from: 12, to: FRONT + 6, speed: rng.int(8, 13) } : { axis: 'j', from: 12, to: FRONT + 6, speed: rng.int(8, 13) });
  for (let n = 0; n < 3; n++) pl.spot('streetLamp', 4, 4, [14, FRONT, 14, FRONT], {});
}

export function concert(pl: Plan) {
  const { rng } = pl;
  pl.add('stage', 20, 4, 84, 26, { under: true }, 0);
  pl.items.push({ kind: 'lightTruss', i: 20, j: 4, a: 84, b: 4, p: { over: true } });
  pl.add('speaker', 8, 6, 10, 10, {}, 0);
  pl.add('speaker', 108, 6, 10, 10, {}, 0);
  pl.items.push({ kind: 'drumKit', i: 58, j: 8, a: 12, b: 8, p: { z: 10 } });
  // the band stands on the stage (10 px up)
  pl.person(40, 18, 'guitar', 1, { shirt: '#2d3436', hairStyle: 'long' }).z = 10;
  pl.person(62, 22, 'chat', 1, { shirt: rng.pick(PARTY) }).z = 10; // singer
  pl.person(84, 18, 'guitar', 1, { shirt: '#c0392b' }).z = 10;
  for (let n = 0; n < 20; n++) pl.person(rng.int(20, ROOM - 20), rng.int(40, FRONT + 6), 'dance', rng.pick([2, 3] as const), { shirt: rng.pick(PARTY) });
}
