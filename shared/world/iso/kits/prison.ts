/**
 * Isometric kits for the prison concept: the cell block (barred cells, bunks, mess tables,
 * a guard post) and the exercise yard (razor-wire fence, watchtower, hoop, weights).
 */
import { DOOR_W, FRONT, ROOM, type Plan } from '../plan';

const INMATE = '#e67e22';
const GUARD = '#2c3e50';
const inmate = (pl: Plan) => ({ shirt: INMATE, hairStyle: pl.rng.pick(['short', 'bald', 'bald', 'afro', 'mohawk'] as const) });

export function prison(pl: Plan) {
  const { rng, ne } = pl;
  // a row of barred cells along the back wall, skipping the doorway
  const W = 26;
  const D = 30;
  const opened = rng.int(0, 3);
  let n = 0;
  for (let ci = 10; ci + W <= ROOM - 12; ci += W) {
    if (ne.kind === 'door' && ci < ne.door + DOOR_W + 2 && ci + W > ne.door - 2) continue;
    pl.take(ci, 0, W + 2, D + 4);
    pl.items.push({ kind: 'cellWall', i: ci, j: 3, a: 2, b: D - 2, p: {} });
    pl.items.push({ kind: 'cellWall', i: ci + W, j: 3, a: 2, b: D - 2, p: {} });
    pl.items.push({ kind: 'bunkBed', i: ci + 4, j: 5, a: 8, b: 18, p: { c: rng.pick(['#7f8c8d', '#95a5a6', '#576574']) } });
    pl.items.push({ kind: 'toilet', i: ci + 19, j: 5, a: 5, b: 6, p: {} });
    pl.items.push({ kind: 'cellBars', i: ci + 2, j: D, a: W - 2, b: 2, p: { open: n === opened } });
    const who = rng.int(0, 2);
    if (who >= 1) pl.person(ci + 10, 18, rng.pick(['sit', 'phone'] as const), 0, inmate(pl));
    if (who === 2) pl.person(ci + 18, 20, rng.pick(['stand', 'chat'] as const), 2, inmate(pl));
    n++;
  }
  pl.hang('nw', [['clock', 1], ['board', 2], ['window', 1]], [10, 18], 40);
  // mess hall in front: inmates eating, playing cards
  for (const ti of [20, 54, 88]) {
    if (!pl.add('diningTable', ti, 58, 22, 12, { c: '#95a5a6' }, 2)) continue;
    for (const k of [4, 14]) if (rng.chance(0.75)) pl.person(ti + k, 73, 'sit', 3, inmate(pl));
    for (const k of [6, 16]) if (rng.chance(0.6)) pl.person(ti + k, 55, 'sit', 1, inmate(pl));
  }
  // guard post with CCTV screens
  if (pl.add('desk', 86, 88, 24, 12, { c: '#2d3436', monitors: 2, v: rng.int(0, 99) }, 0)) {
    pl.add('chair', 95, 102, 7, 7, { c: '#2d3436' }, 0);
    pl.person(98, 105, 'typeBack', 3, { shirt: GUARD, hairStyle: 'cap' });
  }
  // a guard patrolling the corridor in front of the cells
  pl.person(rng.int(20, 100), 40, 'walk', 0, { shirt: GUARD, hairStyle: 'cap' }, { axis: 'i', from: 12, to: ROOM - 16, speed: 6 });
}

export function prisonYard(pl: Plan) {
  const { rng } = pl;
  pl.take(0, 0, ROOM, 10);
  pl.take(0, 0, 10, ROOM);
  pl.items.push({ kind: 'chainFence', i: 4, j: 2, a: ROOM - 8, b: 2, p: { axis: 'x' } });
  pl.items.push({ kind: 'chainFence', i: 2, j: 4, a: 2, b: ROOM - 8, p: { axis: 'y' } });
  // watchtower in the back corner, a guard up top with binoculars' worth of patience
  pl.take(8, 8, 18, 18);
  pl.items.push({ kind: 'watchtower', i: 10, j: 10, a: 14, b: 14, p: {} });
  pl.person(17, 18, 'stand', 2, { shirt: GUARD, hairStyle: 'cap' }).z = 59;
  // half court: one hoop, a ball and a few players
  pl.take(96, 50, 30, 30);
  pl.items.push({ kind: 'hoop', i: 106, j: 60, a: 6, b: 8, p: { side: 1 } });
  pl.items.push({ kind: 'ball', i: 80, j: 64, a: 2, b: 2, p: { from: 70, to: 100, axis: 'i', sport: 'basketball' } });
  for (let k = 0; k < 3; k++) pl.person(rng.int(66, 98), rng.int(52, 76), rng.pick(['stand', 'chat'] as const), rng.pick([0, 1, 2, 3] as const), inmate(pl));
  // weights corner
  for (const [wi, wj] of [[24, 84], [48, 92]]) {
    if (!pl.add('weightBench', wi, wj, 16, 8, {}, 2)) continue;
    if (rng.chance(0.8)) pl.person(wi + 8, wj + 4, 'sit', rng.pick([1, 3] as const), inmate(pl));
    if (rng.chance(0.5)) pl.person(wi + 6, wj + 12, 'chat', 1, inmate(pl));
  }
  pl.spot('bench', 20, 7, [30, 80, 34, 50], { c: '#7f8c8d', axis: 'x' });
  // inmates walking laps
  for (let k = 0; k < 3; k++) {
    const j = rng.int(30, FRONT);
    pl.person(rng.int(30, 90), j, 'walk', 0, inmate(pl), { axis: 'i', from: 30, to: FRONT, speed: 4 + k });
  }
  pl.person(rng.int(40, 90), FRONT + 4, 'walk', 0, { shirt: GUARD, hairStyle: 'cap' }, { axis: 'i', from: 20, to: FRONT + 6, speed: 5 });
}
