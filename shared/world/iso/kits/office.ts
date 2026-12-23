/**
 * Isometric kits for the office row (seed grid y=0) and the helper rooms other concepts borrow.
 * Each kit only decides WHAT goes where; the client prop library draws it.
 */
import type { LookHints } from '../../build';
import { FRONT, ROOM, type Plan } from '../plan';

const FABRIC = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#34495e', '#d35480', '#16a085'];
const DESKS = ['#d9c3a1', '#efe9df', '#7a828c', '#9a6b45'];
const LAB = '#f5f6fa';

interface DeskOpts {
  kind?: string; // desk-like prop
  rows?: number[]; // j of each desk row
  p?: Record<string, string | number | boolean>;
  pose?: 'typeBack' | 'call' | 'standType';
  hints?: () => LookHints;
  occupied?: number;
  chair?: boolean;
  w?: number;
  gap?: [number, number];
}

/** Rows of desks; people sit on the near side with their back to the viewer, screens face us. */
function deskRows(pl: Plan, o: DeskOpts = {}) {
  const { rng } = pl;
  const kind = o.kind ?? 'desk';
  const w = o.w ?? 24;
  const rows = o.rows ?? (rng.chance(0.5) ? [24, 56] : [30, 62]);
  for (const rj of rows) {
    for (let di = 20 + rng.int(0, 6); di + w <= FRONT - 4; di += w + rng.int(o.gap?.[0] ?? 4, o.gap?.[1] ?? 10)) {
      if (rng.chance(0.1)) continue;
      if (!pl.free(di, rj, w, 24)) continue;
      pl.add(kind, di, rj, w, 12, { c: rng.pick(DESKS), v: rng.int(0, 999), ...o.p }, 0);
      if (o.chair !== false && o.pose !== 'standType') pl.add('chair', di + Math.floor(w / 2) - 3, rj + 14, 7, 7, { c: rng.pick(['#2d3436', '#636e72', '#0984e3', '#c0392b']) }, 0);
      else pl.take(di, rj + 12, w, 10);
      if (rng.chance(o.occupied ?? 0.85)) pl.person(di + Math.floor(w / 2), rj + (o.pose === 'standType' ? 15 : 17), o.pose ?? 'typeBack', 3, o.hints?.() ?? {});
    }
  }
}

/** A rug + sofa + coffee table corner, someone on a break. */
function loungeCorner(pl: Plan, zone: [number, number] = [60, 86]) {
  const { rng } = pl;
  const si = rng.int(zone[0], zone[1]);
  if (!pl.free(si, 80, 30, 24)) return;
  pl.flat('rug', si - 4, 78, 36, 24, { c: rng.pick(['#b33939', '#227093', '#cc8e35', '#706fd3']) });
  pl.add('sofa', si, 80, 26, 9, { c: rng.pick(FABRIC) }, 0);
  pl.add('coffeeTable', si + 6, 93, 14, 7, {}, 0);
  if (rng.chance(0.75)) pl.person(si + 8, 86, 'sit', 1);
  if (rng.chance(0.4)) pl.person(si + 18, 86, 'phone', 1);
}

const officeWall = (pl: Plan) => () => {
  const k = pl.rng.weighted([['bookshelf', 3], ['plant', 3], ['cabinet', 2], ['printer', 1], ['cooler', 1], ['skip', 2]] as const);
  if (k === 'skip') return null;
  const [len, depth] = { bookshelf: [20, 7], plant: [8, 8], cabinet: [12, 8], printer: [12, 9], cooler: [6, 6] }[k];
  return [k, len, depth, { v: pl.rng.int(0, 999) }] as [string, number, number, Record<string, number>];
};

// ---------------------------------------------------------------- office row

export function dev(pl: Plan) {
  pl.hang('ne', [['window', 4], ['whiteboard', 2], ['poster', 2], ['clock', 1], ['board', 2]]);
  pl.hang('nw', [['window', 3], ['poster', 3], ['painting', 2], ['board', 1]]);
  pl.alongWall('ne', officeWall(pl));
  pl.alongWall('nw', officeWall(pl));
  deskRows(pl, { p: { monitors: pl.rng.weighted([[1, 3], [2, 2]] as const), mug: pl.rng.chance(0.5), plant: pl.rng.chance(0.3) } });
  if (pl.rng.chance(0.6)) loungeCorner(pl);
}

export function meeting(pl: Plan) {
  const { rng } = pl;
  pl.hang('nw', [['bigscreen', 3], ['whiteboard', 2]], [8, 16]);
  pl.hang('ne', [['window', 4], ['painting', 2], ['clock', 1]]);
  pl.alongWall('ne', () => (rng.chance(0.5) ? ['plant', 8, 8, { v: rng.int(0, 99) }] : null));
  const ti = rng.int(26, 36);
  const tj = rng.int(40, 46);
  const len = rng.int(48, 64);
  pl.add('meetingTable', ti, tj, len, 18, { c: rng.pick(['#7a5130', '#efe9df', '#2d3436']), v: rng.int(0, 99) }, 0);
  for (let k = 6; k < len - 4; k += 12) {
    if (rng.chance(0.8)) {
      pl.add('chair', ti + k, tj - 9, 7, 7, { c: '#3d4452', facing: 1 }, 0);
      pl.person(ti + k + 3, tj - 4, rng.chance(0.3) ? 'chat' : 'sit', 1);
    }
    if (rng.chance(0.8)) {
      pl.add('chair', ti + k, tj + 20, 7, 7, { c: '#3d4452' }, 0);
      pl.person(ti + k + 3, tj + 23, 'sit', 3);
    }
  }
  pl.person(14, tj + 8, 'chat', 0);
  pl.add('plant', ROOM - 28, 12, 8, 8, { v: rng.int(0, 99) });
}

export function lounge(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['window', 3], ['painting', 2], ['sign', 1], ['shelfWall', 2]]);
  pl.hang('nw', [['painting', 2], ['window', 2], ['plantHang', 2], ['clock', 1]]);
  pl.alongWall('ne', () => {
    const k = rng.weighted([['counter', 3], ['fridge', 2], ['vending', 2], ['plant', 2], ['skip', 1]] as const);
    if (k === 'skip') return null;
    const [len, depth] = { counter: [32, 10], fridge: [12, 10], vending: [14, 10], plant: [8, 8] }[k];
    return [k, len, depth, { v: rng.int(0, 999), c: rng.pick(FABRIC) }];
  });
  for (let n = 0; n < 4; n++) {
    const t = pl.cafeTable([24, FRONT - 14, 26, 76], { c: rng.pick(['#f5f6fa', '#8d6e63', '#2d3436']) });
    if (t) {
      if (rng.chance(0.8)) pl.person(t.i - 3, t.j + 5, rng.pick(['sit', 'coffee'] as const), 0);
      if (rng.chance(0.6)) pl.person(t.i + 13, t.j + 5, rng.pick(['sit', 'chat'] as const), 2);
    }
  }
  pl.person(rng.int(20, 60), 18, 'coffee', 1);
  loungeCorner(pl, [56, 80]);
}

export function server(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['ac', 3], ['sign', 1], ['cables', 2]]);
  pl.hang('nw', [['ac', 2], ['board', 1], ['cables', 2]]);
  for (let ri = 22; ri < FRONT - 12; ri += 18) {
    for (let rj = 18; rj < FRONT - 14; rj += 20) if (rng.chance(0.85)) pl.add('rack', ri, rj, 10, 16, { v: rng.int(0, 999) }, 0);
  }
  if (rng.chance(0.7)) {
    const d = pl.spot('desk', 24, 12, [16, FRONT - 10, FRONT - 30, FRONT - 14], { c: '#3a3f4b', monitors: 2, v: rng.int(0, 99), dark: true });
    if (d) pl.person(d.i + 12, d.j + 17, 'typeBack', 3, rng.chance(0.3) ? 'robot' : {});
  }
  pl.person(FRONT, 40, 'walk', 1, 'robot', { axis: 'j', from: 14, to: FRONT, speed: 9 });
}

export function corridor(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['painting', 3], ['sign', 2], ['window', 2], ['board', 2]], [8, 18]);
  pl.hang('nw', [['painting', 3], ['poster', 2], ['clock', 1]], [8, 18]);
  const wallPick = () => {
    const k = rng.weighted([['bench', 2], ['plant', 3], ['vending', 1], ['locker', 2], ['cooler', 1], ['skip', 2]] as const);
    if (k === 'skip') return null;
    const [len, depth] = { bench: [20, 7], plant: [8, 8], vending: [14, 10], locker: [10, 8], cooler: [6, 6] }[k];
    return [k, len, depth, { v: rng.int(0, 999), c: rng.pick(FABRIC) }] as [string, number, number, Record<string, string | number>];
  };
  pl.alongWall('ne', wallPick);
  pl.alongWall('nw', wallPick);
  for (let n = 0; n < 3; n++) pl.person(rng.int(30, 90), rng.int(30, 90), 'walk', rng.chance(0.5) ? 0 : 1, {}, rng.chance(0.5) ? { axis: 'i', from: 16, to: FRONT, speed: rng.int(9, 15) } : { axis: 'j', from: 16, to: FRONT, speed: rng.int(9, 15) });
}

export function retro(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['clock', 2], ['board', 2], ['diploma', 2], ['window', 2]]);
  pl.hang('nw', [['board', 2], ['poster', 1], ['diploma', 2]]);
  pl.alongWall('ne', () => {
    const k = rng.weighted([['mainframe', 2], ['tapeDrive', 3], ['cabinet', 2], ['skip', 1]] as const);
    if (k === 'skip') return null;
    const [len, depth] = { mainframe: [26, 10], tapeDrive: [12, 9], cabinet: [12, 8] }[k];
    return [k, len, depth, { v: rng.int(0, 999) }];
  });
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['cabinet', 12, 8, { v: rng.int(0, 99) }] : null));
  deskRows(pl, { kind: 'retroDesk', p: { amber: rng.chance(0.35) }, hints: () => ({ shirt: rng.chance(0.6) ? LAB : undefined, glasses: rng.chance(0.5) }) });
}

export function gamedev(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['figureShelf', 3], ['poster', 4], ['neonSign', 2]]);
  pl.hang('nw', [['poster', 3], ['neonSign', 1], ['whiteboard', 1]]);
  pl.alongWall('ne', () => (rng.chance(0.5) ? ['arcade', 10, 9, { v: rng.int(0, 99), c: rng.pick(FABRIC) }] : rng.chance(0.4) ? ['plant', 8, 8, { v: rng.int(0, 9) }] : null));
  // playtest corner on the left wall: TV, beanbags, players
  if (pl.add('tvStand', 4, 60, 9, 26, { g: rng.int(0, 2), axis: 'y' }, 0)) {
    for (const bj of [62, 76]) {
      if (!rng.chance(0.8)) continue;
      pl.add('beanbag', 26, bj, 10, 10, { c: rng.pick(FABRIC) }, 0);
      pl.person(30, bj + 5, 'play', 2);
    }
  }
  deskRows(pl, { rows: [22, 92], p: { monitors: 2, figurine: true, v: rng.int(0, 99) }, hints: () => ({ headphones: rng.chance(0.5) }) });
}

export function hacker(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['neonSign', 3], ['cables', 3], ['poster', 2]]);
  pl.hang('nw', [['bigscreen', 1], ['cables', 2], ['neonSign', 1]]);
  pl.alongWall('ne', () => (rng.chance(0.55) ? ['rack', 10, 14, { v: rng.int(0, 999) }] : null));
  deskRows(pl, { rows: [40, 72], w: 32, gap: [10, 20], p: { monitors: 3, dark: true, cans: rng.int(1, 4) }, hints: () => ({ hairStyle: 'hood', shirt: rng.pick(['#2d3436', '#1e272e', '#4b2c5e', '#14532d']) }), occupied: 0.8 });
  for (let n = 0; n < 3; n++) pl.spot('pizzaBox', 8, 8, [16, FRONT, 16, FRONT], { n: rng.int(1, 4) });
}

export function startup(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['neonSign', 2], ['whiteboard', 2], ['window', 3], ['board', 1]]);
  pl.hang('nw', [['whiteboard', 2], ['plantHang', 2], ['poster', 2]]);
  pl.alongWall('ne', () => (rng.chance(0.6) ? ['plant', 8, 8, { v: rng.int(0, 99) }] : null));
  deskRows(pl, { kind: 'standDesk', rows: [24], pose: 'standType', chair: false });
  if (pl.add('pingpong', 34, 54, 36, 20, {}, 0)) {
    pl.person(28, 64, 'stand', 0);
    pl.person(76, 64, 'stand', 2);
  }
  for (let n = 0; n < 3; n++) {
    const b = pl.spot('beanbag', 10, 10, [16, FRONT - 6, 70, FRONT - 4], { c: rng.pick(FABRIC) });
    if (b && rng.chance(0.7)) pl.person(b.i + 5, b.j + 5, rng.pick(['phone', 'sit'] as const), rng.pick([0, 1] as const));
  }
}

export function ceo(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['bigWindow', 4], ['painting', 2]], [6, 12]);
  pl.hang('nw', [['painting', 2], ['diploma', 3], ['clock', 1]]);
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['bookshelf', 20, 7, { v: rng.int(0, 999), dark: true }] : null));
  pl.alongWall('ne', () => (rng.chance(0.4) ? ['plant', 8, 8, { v: rng.int(0, 99) }] : null));
  pl.flat('rug', 30, 34, 56, 40, { c: '#6b1f2a' });
  const di = rng.int(40, 50);
  pl.add('ceoChair', di + 14, 24, 9, 8, {}, 0);
  pl.person(di + 18, 30, rng.chance(0.5) ? 'sit' : 'phone', 1, { shirt: rng.pick(['#2d3436', '#1f2a44', '#3d3d3d']) });
  pl.add('ceoDesk', di, 36, 36, 14, { v: rng.int(0, 99) }, 0);
  for (const k of [6, 22]) if (rng.chance(0.6)) {
    pl.add('chair', di + k, 58, 7, 7, { c: '#5a2e1f' }, 0);
    pl.person(di + k + 3, 61, 'sit', 3);
  }
  pl.spot('aquarium', 24, 8, [16, 70, FRONT - 20, FRONT - 6], {});
  pl.spot('globe', 8, 8, [70, FRONT, 20, 60], {});
}

export function callcenter(pl: Plan) {
  const { rng } = pl;
  pl.hang('ne', [['wallboard', 3], ['clock', 2], ['board', 1]], [10, 20]);
  pl.hang('nw', [['wallboard', 1], ['poster', 2], ['clock', 1]]);
  deskRows(pl, {
    kind: 'cubicle', rows: [20, 46, 72], w: 22, gap: [0, 2],
    p: { panel: rng.pick(['#5d7a9b', '#7a8b5d', '#8b6a8f']) }, pose: 'call', hints: () => ({ headphones: true }), occupied: 0.9,
  });
}
