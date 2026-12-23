import { GRID } from './constants';
import { LANDMARKS } from './landmarks';
import { hash } from './rng';
import type { RoomKind } from './types';

export interface Concept {
  id: number; // 1..64 inside the seed grid, 65+ only appear outside it
  key: string; // i18n key / future template id
  group: 'office' | 'shop' | 'service' | 'production' | 'travel' | 'social' | 'fantasy' | 'special' | 'landmark';
  /** Room kinds this concept's cells are built from. Concepts without their own art yet borrow the office kit. */
  rooms: readonly (readonly [RoomKind, number])[];
  implemented: boolean;
}

const OFFICE_MIX = [['dev', 4], ['meeting', 2], ['lounge', 2], ['server', 1], ['corridor', 1]] as const;

/** The 8x8 seed grid, row by row (row y=0 is the top floor of the seed block). */
const KEYS: [string, Concept['group']][] = [
  // y=0 offices
  ['devOffice', 'office'], ['retroLab', 'office'], ['gameStudio', 'office'], ['hackerRoom', 'office'],
  ['startup', 'office'], ['meetingRoom', 'office'], ['ceoOffice', 'office'], ['callCenter', 'office'],
  // y=1 shops
  ['bazaar', 'shop'], ['greengrocer', 'shop'], ['supermarket', 'shop'], ['pharmacy', 'shop'],
  ['butcher', 'shop'], ['florist', 'shop'], ['cosmetics', 'shop'], ['barber', 'shop'],
  // y=2 street life and services
  ['waterSeller', 'service'], ['streetVendor', 'service'], ['fireStation', 'service'], ['carMechanic', 'service'],
  ['carWash', 'service'], ['school', 'service'], ['artGallery', 'service'], ['household', 'service'],
  // y=3 making things
  ['carFactory', 'production'], ['planeFactory', 'production'], ['textileFactory', 'production'], ['carpentry', 'production'],
  ['gardener', 'production'], ['robotFactory', 'production'], ['aiLab', 'production'], ['serverRoom', 'production'],
  // y=4 travel
  ['ship', 'travel'], ['planeCabin', 'travel'], ['yachtTour', 'travel'], ['balloonTour', 'travel'],
  ['metro', 'travel'], ['airport', 'travel'], ['harbor', 'travel'], ['spaceStation', 'travel'],
  // y=5 going out
  ['cafe', 'social'], ['restaurant', 'social'], ['cinema', 'social'], ['nightclub', 'social'],
  ['poolParty', 'social'], ['billiards', 'social'], ['lunapark', 'social'], ['concert', 'social'],
  // y=6 outdoors, sports and more
  ['zoo', 'fantasy'], ['lakeFishing', 'fantasy'], ['mountainClimb', 'fantasy'], ['footballMatch', 'fantasy'],
  ['basketballMatch', 'fantasy'], ['spyHQ', 'fantasy'], ['nursery', 'fantasy'], ['volleyballMatch', 'fantasy'],
  // y=7 everything else
  ['hospital', 'special'], ['beautySalon', 'special'], ['photoStudio', 'special'], ['musicStudio', 'special'],
  ['library', 'special'], ['dataCenter', 'special'], ['aquarium', 'special'], ['orbit', 'special'],
  // extra concepts beyond the seed grid: they only show up in the endless world around it
  ['prison', 'special'], ['fieldFarmer', 'production'], ['farm', 'production'], ['cityTraffic', 'service'],
  ['doctorOffice', 'special'],
];

/** Concepts that already have a dedicated room mix in the current asset kit. */
const OWN_MIX: Record<string, readonly (readonly [RoomKind, number])[]> = {
  // y=0 offices
  devOffice: [['dev', 6], ['corridor', 1], ['lounge', 1]],
  retroLab: [['retro', 7], ['corridor', 1]],
  gameStudio: [['gamedev', 6], ['lounge', 1]],
  hackerRoom: [['hacker', 6], ['server', 1]],
  startup: [['startup', 5], ['lounge', 2]],
  meetingRoom: [['meeting', 6], ['corridor', 1]],
  ceoOffice: [['ceo', 5], ['meeting', 1]],
  callCenter: [['callcenter', 6], ['lounge', 1]],
  // y=1 shops
  bazaar: [['bazaar', 7]],
  greengrocer: [['greengrocer', 6], ['bazaar', 1]],
  supermarket: [['supermarket', 7]],
  pharmacy: [['pharmacy', 6], ['corridor', 1]],
  butcher: [['butcher', 6], ['greengrocer', 1]],
  florist: [['florist', 6], ['greengrocer', 1]],
  cosmetics: [['cosmetics', 6], ['pharmacy', 1]],
  barber: [['barber', 6], ['corridor', 1]],
  // y=2 street life and services
  waterSeller: [['waterseller', 6], ['street', 1]],
  streetVendor: [['street', 7]],
  fireStation: [['firestation', 7]],
  carMechanic: [['mechanic', 6], ['carwash', 1]],
  carWash: [['carwash', 6], ['mechanic', 1]],
  school: [['school', 6], ['corridor', 1]],
  artGallery: [['gallery', 7]],
  household: [['home', 7]],
  // y=4 travel
  ship: [['ship', 7]],
  planeCabin: [['plane', 7]],
  yachtTour: [['yacht', 7]],
  balloonTour: [['balloon', 7]],
  metro: [['metro', 7]],
  airport: [['airport', 7]],
  harbor: [['harbor', 7]],
  spaceStation: [['space', 7]],
  // y=3 making things
  carFactory: [['carfactory', 7]],
  planeFactory: [['planefactory', 7]],
  textileFactory: [['textile', 7]],
  carpentry: [['carpentry', 7]],
  gardener: [['garden', 7]],
  robotFactory: [['robotfactory', 7]],
  aiLab: [['ailab', 7]],
  // y=5 going out
  cafe: [['cafe', 7]],
  restaurant: [['restaurant', 7]],
  cinema: [['cinema', 7]],
  nightclub: [['club', 7]],
  poolParty: [['pool', 7]],
  billiards: [['billiards', 7]],
  lunapark: [['lunapark', 7]],
  concert: [['concert', 7]],
  // y=6 nature, sports and more
  zoo: [['zoo', 7]],
  lakeFishing: [['lake', 7]],
  mountainClimb: [['mountain', 7]],
  footballMatch: [['football', 7]],
  basketballMatch: [['basketball', 7]],
  nursery: [['nursery', 7]],
  volleyballMatch: [['volleyball', 7]],
  // y=7 everything else
  hospital: [['hospital', 7]],
  beautySalon: [['beauty', 7]],
  photoStudio: [['photo', 7]],
  musicStudio: [['music', 7]],
  library: [['library', 7]],
  aquarium: [['aquarium', 7]],
  orbit: [['orbit', 7]],
  // extras
  prison: [['prison', 5], ['prisonYard', 2]],
  fieldFarmer: [['field', 7]],
  farm: [['farmyard', 6], ['field', 1]],
  cityTraffic: [['traffic', 7]],
  doctorOffice: [['clinic', 6], ['hospital', 1]],
  // other concepts that reuse existing kits until they get their own
  serverRoom: [['server', 6], ['corridor', 1]],
  dataCenter: [['server', 7], ['dev', 1]],
  retroArcade: [['gamedev', 2], ['lounge', 3]],
  spyHQ: [['hacker', 4], ['meeting', 2]],
};

const REGULAR: Concept[] = KEYS.map(([key, group], i) => ({
  id: i + 1,
  key,
  group,
  rooms: OWN_MIX[key] ?? OFFICE_MIX,
  implemented: key in OWN_MIX,
}));

/** Real-world landmarks come after the regular concepts; their key is the landmark key. */
export const CONCEPTS: Concept[] = [
  ...REGULAR,
  ...LANDMARKS.map((l, i): Concept => ({ id: REGULAR.length + i + 1, key: l.key, group: 'landmark', rooms: [['landmark', 1]], implemented: true })),
];

const inSeed = (x: number, y: number) => x >= 0 && x < GRID && y >= 0 && y < GRID;

/** Concept id drawn for (x, y) with a given salt: every concept, regular or landmark, is equally likely. */
function draw(x: number, y: number, salt: number): number {
  return (hash(0xc0 + salt, x, y) % CONCEPTS.length) + 1;
}

function baseConcept(x: number, y: number): number {
  if (inSeed(x, y)) return y * GRID + x + 1;
  return draw(x, y, 0);
}

/**
 * Inside the 8x8 seed grid every cell is a distinct concept. Outside it, concepts are drawn
 * deterministically from the pool, re-rolled (bounded) to avoid repeating a direct neighbour.
 * Every concept (the 64 of the grid, the extras and each landmark) is equally likely there.
 */
export function conceptAt(x: number, y: number): Concept {
  let id = baseConcept(x, y);
  if (!inSeed(x, y)) {
    const near = [baseConcept(x - 1, y), baseConcept(x, y - 1), baseConcept(x + 1, y), baseConcept(x, y + 1)];
    for (let salt = 1; salt < 6 && near.includes(id); salt++) id = draw(x, y, salt);
  }
  return CONCEPTS[id - 1];
}
