/**
 * Isometric shop kits (seed grid row y=1). Most shops share one layout:
 *   sign on the back wall, displays along both back walls, island displays in the middle,
 *   a counter on the left with staff behind it, goods out front and customers browsing.
 * The bazaar and the barbershop have their own layouts.
 */
import type { LookHints } from '../../build';
import { FRONT, ROOM, type Plan } from '../plan';

type Pool = (readonly [string, number])[];
const APRON = '#f5f6fa';
const FABRIC = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#d35480', '#16a085'];

interface ShopCfg {
  icon: number; // pictogram on the shop sign
  sign: string; // sign colour
  wall: Pool; // displays against the back walls: [kind, weight]
  island?: { kind: string; a: number; b: number }; // middle displays
  counterItem: string; // what stands on the counter
  staff: LookHints;
  front: Pool; // small goods near the front
  art: Pool;
  customers: [number, number];
}

/** Footprint of each display: [length along the wall, depth]. */
const SIZE: Record<string, [number, number]> = {
  produceStand: [24, 12], groceryShelf: [24, 8], fridgeCase: [20, 9], medShelf: [22, 7], meatCase: [26, 10],
  flowerShelf: [22, 9], cosmeticShelf: [22, 7], vanity: [16, 8], plant: [8, 8], jugRack: [22, 8],
};

export function shopRoom(pl: Plan, cfg: ShopCfg) {
  const { rng } = pl;
  // the sign goes up first, in the middle of the back-right wall
  if (!pl.artAt('ne', rng.int(34, 50), 'shopSign', { icon: cfg.icon, c: cfg.sign })) pl.artAt('nw', rng.int(34, 50), 'shopSign', { icon: cfg.icon, c: cfg.sign });
  pl.hang('ne', cfg.art, [6, 14]);
  pl.hang('nw', cfg.art, [6, 14]);

  const wallPick = () => {
    const kind = rng.weighted(cfg.wall);
    const [len, depth] = SIZE[kind] ?? [16, 8];
    return [kind, len, depth, { v: rng.int(0, 999), c: rng.pick(FABRIC) }] as [string, number, number, Record<string, string | number>];
  };
  pl.alongWall('ne', wallPick, 8, ROOM - 12);
  pl.alongWall('nw', wallPick, 40, ROOM - 12);

  // counter on the left, staff behind it facing the shop, a customer in front
  const cj = rng.int(16, 24);
  if (pl.add('shopCounter', 22, cj, 12, 30, { item: cfg.counterItem, c: rng.pick(['#8b5e3c', '#dfe6e9', '#2d3436']), v: rng.int(0, 99), axis: 'y' }, 0)) {
    pl.take(12, cj, 10, 30);
    pl.person(17, cj + 14, rng.chance(0.5) ? 'stand' : 'chat', 0, cfg.staff);
    if (rng.chance(0.8)) pl.person(40, cj + 12, rng.pick(['stand', 'chat', 'phone'] as const), 2);
  }

  // island displays in the middle of the floor
  if (cfg.island) {
    const { kind, a, b } = cfg.island;
    for (let ii = 52; ii + a <= FRONT - 6; ii += a + 16)
      for (let jj = 44; jj + b <= FRONT - 10; jj += b + 18) if (rng.chance(0.85)) pl.add(kind, ii, jj, a, b, { v: rng.int(0, 999), island: true }, 2);
  }

  // goods out front
  for (let n = 0; n < 5; n++) {
    const kind = rng.weighted(cfg.front);
    const [a, b] = kind === 'cart' ? [8, 6] : kind === 'flowerBucket' ? [6, 6] : kind === 'waterCart' ? [16, 8] : [8, 8];
    pl.spot(kind, a, b, [40, FRONT + 6, 50, FRONT + 6], { v: rng.int(0, 999), c: rng.pick(FABRIC) });
  }

  // customers browsing: standing in the aisles, looking at shelves (backs to us)
  const n = rng.int(cfg.customers[0], cfg.customers[1]);
  for (let k = 0; k < n; k++) {
    const i = rng.int(44, FRONT - 4);
    const j = rng.int(30, FRONT - 4);
    if (pl.free(i - 2, j - 2, 4, 4)) pl.person(i, j, rng.pick(['stand', 'stand', 'phone', 'coffee'] as const), rng.pick([2, 3] as const));
  }
}

// ---------------------------------------------------------------- the eight shops

export function bazaar(pl: Plan) {
  const { rng } = pl;
  for (const side of ['ne', 'nw'] as const) for (let at = 6; at < ROOM - 30; at += 22) pl.artAt(side, at, 'bunting');
  pl.hang('ne', [['priceBoard', 3], ['sign', 1]], [10, 24]);
  pl.hang('nw', [['priceBoard', 2], ['shutter', 2]], [10, 24]);
  // two rows of market stalls with awnings; vendors behind, customers in front
  for (const sj of [36, 72]) {
    for (let si = 12 + rng.int(0, 4); si + 26 <= FRONT + 4; si += 28 + rng.int(0, 4)) {
      if (!pl.add('stall', si, sj, 26, 14, { c: rng.pick(['#e74c3c', '#2e86de', '#27ae60', '#e67e22', '#8e44ad']), goods: rng.int(0, 4), v: rng.int(0, 999) }, 0)) continue;
      pl.take(si, sj - 8, 26, 8);
      pl.person(si + 13, sj - 4, rng.chance(0.5) ? 'chat' : 'stand', 1, { shirt: rng.pick([APRON, '#e67e22', '#2d3436']), hairStyle: rng.chance(0.4) ? 'cap' : undefined });
      if (rng.chance(0.85)) pl.person(si + rng.int(4, 22), sj + 20, rng.pick(['stand', 'chat', 'phone'] as const), 3);
    }
  }
  for (let k = 0; k < 6; k++) pl.spot('crate', 8, 8, [10, FRONT + 8, 40, FRONT + 8], { goods: rng.int(0, 4), v: rng.int(0, 99) });
}

export function greengrocer(pl: Plan) {
  shopRoom(pl, {
    icon: 0, sign: '#27ae60',
    wall: [['produceStand', 5], ['plant', 1]], island: { kind: 'produceStand', a: 24, b: 12 },
    counterItem: 'scale', staff: { shirt: APRON },
    front: [['crate', 4], ['basket', 2]], art: [['priceBoard', 3], ['plantHang', 1], ['window', 1]], customers: [1, 3],
  });
}

export function supermarket(pl: Plan) {
  shopRoom(pl, {
    icon: 1, sign: '#e74c3c',
    wall: [['groceryShelf', 4], ['fridgeCase', 3]], island: { kind: 'groceryShelf', a: 24, b: 8 },
    counterItem: 'register', staff: { shirt: '#e74c3c' },
    front: [['cart', 3], ['basket', 1]], art: [['dealBoard', 2], ['sign', 2], ['poster', 1], ['clock', 1]], customers: [2, 5],
  });
}

export function pharmacy(pl: Plan) {
  shopRoom(pl, {
    icon: 2, sign: '#16a085',
    wall: [['medShelf', 6], ['fridgeCase', 1]], island: { kind: 'medShelf', a: 22, b: 7 },
    counterItem: 'register', staff: { shirt: APRON, glasses: true },
    front: [['basket', 2], ['plant', 1]], art: [['crossSign', 3], ['poster', 1], ['clock', 1]], customers: [1, 2],
  });
}

export function butcher(pl: Plan) {
  shopRoom(pl, {
    icon: 3, sign: '#c0392b',
    wall: [['meatCase', 5], ['fridgeCase', 1]],
    counterItem: 'block', staff: { shirt: APRON, hairStyle: 'cap' },
    front: [['crate', 1], ['basket', 1]], art: [['meatHooks', 4], ['meatBoard', 2], ['clock', 1]], customers: [1, 3],
  });
}

export function florist(pl: Plan) {
  shopRoom(pl, {
    icon: 4, sign: '#e84393',
    wall: [['flowerShelf', 4], ['plant', 2]], island: { kind: 'flowerShelf', a: 22, b: 9 },
    counterItem: 'bouquet', staff: { shirt: '#55efc4' },
    front: [['flowerBucket', 5], ['plant', 2]], art: [['plantHang', 4], ['window', 1], ['painting', 1]], customers: [1, 2],
  });
}

export function cosmetics(pl: Plan) {
  shopRoom(pl, {
    icon: 5, sign: '#a29bfe',
    wall: [['cosmeticShelf', 5], ['vanity', 2]], island: { kind: 'cosmeticShelf', a: 22, b: 7 },
    counterItem: 'register', staff: { shirt: '#2d3436', type: 'woman' },
    front: [['basket', 1], ['plant', 1]], art: [['poster', 3], ['neonSign', 1], ['painting', 1]], customers: [1, 3],
  });
}

export function barber(pl: Plan) {
  const { rng } = pl;
  // a row of barber chairs facing mirrors on the back-right wall
  for (let at = 16 + rng.int(0, 6); at + 18 <= ROOM - 14; at += 26) {
    if (!pl.artAt('ne', at, 'barberMirror')) continue;
    if (!pl.add('barberChair', at + 2, 16, 9, 9, { c: rng.pick(['#c0392b', '#2d3436', '#8e44ad']) }, 0)) continue;
    if (rng.chance(0.85)) {
      pl.person(at + 6, 20, 'sit', 3, { headphones: false });
      pl.person(at + 14, 22, 'cut', 3, { shirt: rng.pick(['#2d3436', APRON]) });
    }
  }
  pl.artAt('nw', 8, 'barberPole');
  pl.hang('nw', [['poster', 2], ['clock', 1], ['diploma', 1]], [8, 16], 20);
  // waiting bench along the left wall
  pl.alongWall('nw', () => (rng.chance(0.6) ? ['bench', 20, 7, { c: '#8b5e3c' }] : rng.chance(0.4) ? ['plant', 8, 8, { v: rng.int(0, 9) }] : null), 30);
  for (const it of pl.items.filter((i) => i.kind === 'bench'))
    for (let k = 0; k < 2; k++) if (rng.chance(0.6)) pl.person(it.i + it.a - 2, it.j + 5 + k * 10, rng.pick(['sit', 'phone'] as const), 0);
}
