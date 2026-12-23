/**
 * Isometric cell generator: the one the server runs and caches. Deterministic per (x, y).
 */
import { ROOM_STYLE } from '../build';
import { GRID } from '../constants';
import { conceptAt } from '../concepts';
import { mapConceptAt, wrapCell, type WorldMode } from '../worldmap';
import { hash, Rng } from '../rng';
import type { RoomKind, Story } from '../types';
import * as fun from './kits/fun';
import * as last from './kits/last';
import * as prison from './kits/prison';
import { clinic } from './kits/clinic';
import * as farm from './kits/farm';
import * as lm from './kits/landmark';
import { landmarkByKey, type Landmark } from '../landmarks';
import * as nature from './kits/nature';
import * as office from './kits/office';
import * as production from './kits/production';
import * as services from './kits/services';
import * as shops from './kits/shops';
import * as travel from './kits/travel';
import { fitWalls } from './doors';
import { FRONT, Plan, neWall, nwWall } from './plan';
import { settle } from './seats';
import type { IsoCell, IsoFloorKind, IsoPerson } from './types';

type Kit = (pl: Plan) => void;

/** Room kinds that already have an isometric kit. Others temporarily borrow `dev`. */
const KITS: Partial<Record<RoomKind, Kit>> = {
  dev: office.dev,
  meeting: office.meeting,
  lounge: office.lounge,
  server: office.server,
  corridor: office.corridor,
  retro: office.retro,
  gamedev: office.gamedev,
  hacker: office.hacker,
  startup: office.startup,
  ceo: office.ceo,
  callcenter: office.callcenter,
  bazaar: shops.bazaar,
  greengrocer: shops.greengrocer,
  supermarket: shops.supermarket,
  pharmacy: shops.pharmacy,
  butcher: shops.butcher,
  florist: shops.florist,
  cosmetics: shops.cosmetics,
  barber: shops.barber,
  waterseller: services.waterseller,
  street: services.street,
  firestation: services.firestation,
  mechanic: services.mechanic,
  carwash: services.carwash,
  school: services.school,
  gallery: services.gallery,
  home: services.home,
  ship: travel.ship,
  plane: travel.plane,
  yacht: travel.yacht,
  balloon: travel.balloon,
  metro: travel.metro,
  airport: travel.airport,
  harbor: travel.harbor,
  space: travel.space,
  carfactory: production.carfactory,
  planefactory: production.planefactory,
  textile: production.textile,
  carpentry: production.carpentry,
  garden: production.garden,
  robotfactory: production.robotfactory,
  ailab: production.ailab,
  cafe: fun.cafe,
  restaurant: fun.restaurant,
  cinema: fun.cinema,
  club: fun.club,
  pool: fun.pool,
  billiards: fun.billiards,
  lunapark: fun.lunapark,
  concert: fun.concert,
  zoo: nature.zoo,
  lake: nature.lake,
  mountain: nature.mountain,
  football: nature.football,
  basketball: nature.basketball,
  volleyball: nature.volleyball,
  nursery: nature.nursery,
  hospital: last.hospital,
  beauty: last.beauty,
  photo: last.photo,
  music: last.music,
  library: last.library,
  aquarium: last.aquarium,
  orbit: last.orbit,
  prison: prison.prison,
  prisonYard: prison.prisonYard,
  clinic,
  field: farm.field,
  farmyard: farm.farmyard,
  traffic: lm.traffic,
  landmark: () => undefined, // built from the landmark table in generateIsoCell
};

const OUTDOOR: RoomKind[] = ['yacht', 'balloon', 'harbor', 'garden', 'pool', 'lunapark', 'zoo', 'lake', 'mountain', 'football', 'volleyball', 'orbit', 'prisonYard', 'field', 'farmyard', 'traffic', 'landmark'];

export const STORIES: Record<RoomKind, string[]> = {
  dev: ['deploy', 'bug', 'focus'], meeting: ['meeting', 'slides'], lounge: ['coffee', 'lunch'], server: ['server', 'blink'],
  corridor: ['corridor', 'echo'], retro: ['floppy', 'mainframe'], gamedev: ['playtest', 'crunch'], hacker: ['hackerNight', 'matrix'],
  startup: ['pivot', 'pingpong'], ceo: ['ceoCall', 'aquarium'], callcenter: ['hold', 'wallboard'],
  bazaar: ['haggle', 'bazaarShout'], greengrocer: ['tomato', 'fruitStack'], supermarket: ['queue', 'cartWheel'],
  pharmacy: ['pharmacist', 'vitamins'], butcher: ['butcherSecret', 'butcherKnife'], florist: ['bouquet', 'flowerSecret'],
  cosmetics: ['lipstick', 'mirror'], barber: ['haircut', 'barberGossip'], waterseller: ['waterDelivery', 'waterStairs'],
  street: ['simit', 'streetMusic'], firestation: ['fireAlarm', 'fireDog'], mechanic: ['carNoise', 'oilHands'],
  carwash: ['foamFight', 'shinyCar'], school: ['homework', 'recess'], gallery: ['abstractArt', 'galleryGuard'],
  home: ['familyDinner', 'remoteWar'], ship: ['seasick', 'captainStory'], plane: ['turbulence', 'windowSeat'],
  yacht: ['sunscreen', 'dolphins'], balloon: ['balloonView', 'balloonLanding'], metro: ['lastTrain', 'metroBusker'],
  airport: ['gateChange', 'lostSuitcase'], harbor: ['containerCount', 'fishMarket'], space: ['zeroG', 'earthView'],
  carfactory: ['assemblyLine', 'paintShop'], planefactory: ['rivets', 'firstFlight'], textile: ['sewing', 'fabricColor'],
  carpentry: ['sawdust', 'perfectChair'], garden: ['tomatoes', 'gnome'], robotfactory: ['firstStep', 'robotDance'],
  ailab: ['aiJoke', 'trainingRun'],
  cafe: ['cafeView', 'latteArt'], restaurant: ['chefShout', 'secretRecipe'], cinema: ['popcorn', 'plotTwist'],
  club: ['danceMove', 'djDrop'], pool: ['cannonball', 'poolFloat'], billiards: ['trickShot', 'pokerFace'],
  lunapark: ['ferrisTop', 'cottonCandy'], concert: ['encore', 'frontRow'],
  zoo: ['giraffeLunch', 'zooKeeper'], lake: ['bigFish', 'quietLake'], mountain: ['summit', 'campfire'],
  football: ['lastMinute', 'refWhistle'], basketball: ['buzzerBeater', 'dunk'], volleyball: ['spike', 'sunsetGame'],
  nursery: ['napTime', 'firstWord'],
  hospital: ['checkup', 'nightShift'], beauty: ['newLook', 'salonChat'], photo: ['flash', 'perfectShot'],
  music: ['oneMoreTake', 'hitSong'], library: ['shh', 'lostBook'], aquarium: ['shark', 'jellyfish'],
  orbit: ['earthrise', 'satelliteFix'],
  prison: ['spoonTunnel', 'visitDay'], clinic: ['sayAah', 'coldStethoscope'], prisonYard: ['yardGame', 'lastLap'],
  field: ['firstFurrow', 'rainCheck'], farmyard: ['eggCount', 'cowEscape'],
  traffic: ['rushHour', 'greenWave'], landmark: ['lmGuide', 'lmSelfie', 'lmPigeons', 'lmHistory'],
};

const FLOOR_KIND: Record<string, IsoFloorKind> = {
  wood: 'wood', tile: 'tile', carpet: 'carpet', checker: 'checker', concrete: 'concrete', grass: 'grass', metal: 'metal', space: 'space',
};

/** Ground look of landmark plazas. */
const LANDMARK_FLOOR: Record<Landmark['ground'], { kind: string; base: string; dark: string }> = {
  grass: { kind: 'grass', base: '#6ab04c', dark: '#58983e' },
  sand: { kind: 'concrete', base: '#d9bf8c', dark: '#c4a874' },
  plaza: { kind: 'tile', base: '#cfc6b4', dark: '#b8ae9a' },
  stone: { kind: 'concrete', base: '#a39e94', dark: '#8f8a80' },
  dark: { kind: 'concrete', base: '#3a3430', dark: '#2e2a26' },
  river: { kind: 'grass', base: '#6ab04c', dark: '#58983e' },
  sea: { kind: 'tile', base: '#c9c3b6', dark: '#aea796' },
  salt: { kind: 'tile', base: '#f1f3f4', dark: '#dfe3e6' },
  red: { kind: 'concrete', base: '#c97a4a', dark: '#b06a3e' },
};

function shadeHex(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, '0')).join('');
}

function pickStory(rng: Rng, room: RoomKind, people: IsoPerson[], kinds: Set<string>): Story {
  const humans = people.filter((p) => p.look.type === 'woman' || p.look.type === 'man');
  const a = humans.length ? rng.pick(humans).name : people[0]?.name ?? 'Rex';
  const others = humans.filter((h) => h.name !== a);
  const b = others.length ? rng.pick(others).name : undefined;
  if (kinds.has('portal')) return { id: 'portal', a };
  if (kinds.has('cake')) return { id: 'birthday', a, b };
  if (people.some((p) => p.look.type === 'dino')) return { id: 'dino', a: 'Rex', b: a };
  if (kinds.has('cat') && rng.chance(0.6)) return { id: 'cat', a };
  const robot = people.find((p) => p.look.type === 'robot');
  if (robot && rng.chance(0.4)) return { id: 'robot', a: robot.name, b: a };
  return { id: rng.pick(STORIES[room]), a, b };
}

export function generateIsoCell(x: number, y: number, mode: WorldMode = 'endless'): IsoCell {
  const map = mode === 'map';
  // the world map repeats every lap round the Earth, so a room looks the same on every lap
  const sx = map ? wrapCell(x, y) : { x, y };
  const seed = hash(map ? 0x151 : 0x150, sx.x, sx.y);
  const rng = new Rng(seed);
  const concept = map ? mapConceptAt(x, y) : conceptAt(x, y);
  const inGrid = !map && x >= 0 && x < GRID && y >= 0 && y < GRID;
  const wanted: RoomKind = inGrid ? concept.rooms[0][0] : rng.weighted(concept.rooms);
  const room: RoomKind = KITS[wanted] ? wanted : 'dev';
  const outdoor = OUTDOOR.includes(room);
  const style = ROOM_STYLE[room];
  const wall = rng.pick(style.walls);
  const landmark = room === 'landmark' ? landmarkByKey(concept.key) : undefined;
  const fl = landmark ? LANDMARK_FLOOR[landmark.ground] : rng.pick(style.floors);

  const ne = neWall(x, y);
  const nw = nwWall(x, y);
  if (outdoor) {
    // open air: a low railing (deck, dock) or nothing at all (balloon field)
    const open = room === 'balloon' || room === 'mountain' || room === 'lake' || room === 'orbit' || room === 'landmark' || room === 'traffic';
    ne.kind = open ? 'none' : 'low';
    nw.kind = open ? 'none' : 'low';
  }
  fitWalls(room, ne, nw);
  const pl = new Plan(rng, ne, nw);
  if (landmark) lm.landmark(pl, landmark);
  else KITS[room]!(pl);

  settle(pl, room);

  // ---- people passing through the front aisles
  // landmarks get their crowd on the client (random for every visitor); traffic places its own
  const quiet = room === 'orbit' || room === 'landmark' || room === 'traffic';
  const aisles = quiet ? 0 : rng.weighted([[1, 3], [2, 4], [3, 2]] as const);
  for (let n = 0; n < aisles; n++) {
    if (rng.chance(0.5)) pl.person(rng.int(20, FRONT), FRONT + 8, 'walk', 0, {}, { axis: 'i', from: 14, to: FRONT + 10, speed: rng.int(9, 16) });
    else pl.person(FRONT + 8, rng.int(20, FRONT), 'walk', 1, {}, { axis: 'j', from: 14, to: FRONT + 10, speed: rng.int(9, 16) });
  }
  if (!quiet && rng.chance(0.5)) {
    const ci = rng.int(24, FRONT - 20);
    pl.person(ci, FRONT + 2, 'chat', 0);
    pl.person(ci + 7, FRONT + 2, rng.pick(['coffee', 'phone', 'chat'] as const), 2);
  }

  // ---- surprises: the reason to keep exploring
  if (!quiet && rng.chance(0.14)) {
    const kind = rng.weighted([['cat', 4], ['cake', 3], ['dino', 2], ['portal', 1]] as const);
    if (kind === 'dino') pl.person(rng.int(20, FRONT), FRONT + 10, 'walk', 0, 'dino', { axis: 'i', from: 14, to: FRONT + 8, speed: 7 });
    else if (kind === 'cat') pl.spot('cat', 6, 4, [16, FRONT, 16, FRONT], { c: rng.pick(['#f39c12', '#2d3436', '#ecf0f1', '#95a5a6']) });
    else if (kind === 'cake') pl.spot('cakeTable', 10, 10, [20, FRONT - 10, 20, FRONT - 10], {});
    else pl.spot('portal', 10, 6, [20, FRONT - 10, 20, FRONT - 10], {});
  }

  // ---- small wall details in the low band (sockets, switches, extinguisher)
  if (!outdoor) {
    pl.hang('ne', [['outlet', 4], ['lightSwitch', 2], ['extinguisher', 1], ['thermostat', 1]], [14, 40]);
    pl.hang('nw', [['outlet', 4], ['lightSwitch', 2], ['extinguisher', 1]], [14, 40]);
  }

  return {
    x, y, seed,
    conceptId: concept.id,
    templateId: concept.implemented ? concept.key : 'officeKit',
    room, outdoor, ne, nw,
    wall: { base: wall.base, trim: wall.trim },
    floor: { kind: FLOOR_KIND[fl.kind] ?? 'wood', base: fl.base, alt: shadeHex(fl.base, 0.93), seam: fl.dark },
    items: pl.items,
    people: pl.people,
    art: pl.art,
    story: landmark ? { id: rng.pick(STORIES.landmark), a: '' } : pickStory(rng, room, pl.people, new Set(pl.items.map((i) => i.kind))),
    ...(landmark ? { landmark: landmark.key } : {}),
  };
}
