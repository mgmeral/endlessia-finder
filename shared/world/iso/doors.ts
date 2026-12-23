/**
 * Doors keep a walkway free in front of them, so a door in the wrong place would push a room's main
 * piece (stage, screen, counter) out of the plan. Each room kind says where its doors fit.
 */
import type { RoomKind } from '../types';
import type { WallSpec } from './types';

/** Where a door may start along the wall (steps), or 'wall' when that side is fully furnished. */
type Fit = readonly [number, number] | 'wall';

const SHOP: { ne?: Fit; nw?: Fit } = { ne: [38, 91], nw: [58, 91] };
const FIT: Partial<Record<RoomKind, { ne?: Fit; nw?: Fit }>> = {
  greengrocer: SHOP, supermarket: SHOP, pharmacy: SHOP, butcher: SHOP, florist: SHOP, cosmetics: SHOP, waterseller: SHOP,
  meeting: { ne: [20, 74], nw: [66, 91] },
  gamedev: { nw: [20, 38] },
  ceo: { ne: [78, 91] },
  bazaar: { nw: [90, 91] },
  carwash: { ne: [88, 91], nw: [44, 48] },
  home: { ne: [20, 32], nw: [70, 91] },
  carfactory: { nw: [54, 91] },
  planefactory: { nw: [56, 91] },
  robotfactory: { nw: [50, 91] },
  ailab: { ne: [46, 64], nw: [44, 50] },
  airport: { ne: [82, 91], nw: [36, 91] },
  cafe: { ne: [20, 50] },
  restaurant: { ne: [106, 106], nw: [34, 91] },
  cinema: { ne: 'wall' },
  club: { ne: [82, 91], nw: [20, 48] },
  billiards: { nw: [52, 54] },
  concert: { ne: 'wall', nw: [36, 91] },
  hospital: { nw: [32, 42] },
  photo: { ne: [106, 106], nw: [36, 64] },
  music: { ne: [80, 91], nw: [68, 91] },
  aquarium: { ne: 'wall', nw: [76, 91] },
  prison: { nw: [78, 91] },
  clinic: { ne: [38, 46], nw: [78, 91] },
};

/** Rooms whose back wall carries mirrors, boards or a kitchen: never just a low railing there. */
const HIGH = new Set<RoomKind>(['beauty', 'barber', 'school', 'restaurant', 'photo', 'cafe', 'gallery']);

function fit(w: WallSpec, f?: Fit) {
  if (!f) return;
  if (f === 'wall') w.kind = 'wall';
  else if (w.kind === 'door') w.door = f[0] + (w.door % (f[1] - f[0] + 1));
}

export function fitWalls(room: RoomKind, ne: WallSpec, nw: WallSpec) {
  if (HIGH.has(room) && ne.kind === 'low') ne.kind = 'wall';
  const f = FIT[room];
  fit(ne, f?.ne);
  fit(nw, f?.nw);
}
