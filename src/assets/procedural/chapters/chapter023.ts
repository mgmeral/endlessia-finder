/** Wall art of Chapter 23, the Canal That Went Uphill: the water door (shut and open), the map of the canal, the chart of the pools, spanners, oars, a life ring, the city at night. */
import type { AssetDef } from '../../types';
import { drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

const PAPER = '#f4ecd6';
const INK = '#2f2a26';
const OAK = '#7a4c2c';
const OAK_LIT = '#a06a40';
const OAK_DARK = '#4a2c18';
const BRASS = '#c9a14a';
const IRON = '#3a3f45';
const IRON_LIT = '#6a737b';
const RED = '#c5402f';
const WATER = '#3f93a4';
const WATER_LIT = '#9fd0d4';

const beam = (S: Pen, x: number, y: number, w: number, h: number) => {
  S(x, y, w, h, OAK_DARK);
  S(x + 1, y + 1, w - 2, h - 2, OAK_LIT);
};

/** One wing of the water door, `w` wide: planks, two iron bands and a crossbar. */
const wing = (S: Pen, x: number, y: number, w: number, h: number) => {
  for (let k = 0; k < w; k++) S(x + k, y, 1, h, k % 6 === 5 ? OAK_DARK : ['#8a5a36', '#9a6840', '#93613b'][Math.floor(k / 6) % 3]);
  for (const v of [6, h - 11]) {
    S(x, y + v, w, 4, IRON);
    S(x, y + v, w, 1, IRON_LIT);
    for (let k = 2; k < w; k += 6) S(x + k, y + v + 2, 1, 1, '#aab4ba');
  }
};

const waterDoor = wall('waterDoor', 60, 56, (S) => {
  beam(S, 0, 0, 60, 5);
  beam(S, 0, 5, 5, 51);
  beam(S, 55, 5, 5, 51);
  wing(S, 5, 5, 25, 49);
  wing(S, 30, 5, 25, 49);
  S(29, 5, 2, 49, '#2a1a10');
  // water comes through the gap and stands under the door
  for (const [y, n] of [[14, 3], [24, 5], [37, 4]]) for (let k = 0; k < n; k++) S(30 + k, y + Math.floor((k * k) / 3), 1, 2, k % 2 ? WATER_LIT : '#eaf6f4');
  S(29, 38, 2, 16, WATER_LIT);
  S(8, 54, 44, 2, WATER);
  S(16, 54, 12, 1, WATER_LIT);
  S(32, 54, 14, 1, '#eaf6f4');
  // the two pushing poles of the wings
  for (const x of [12, 44]) disc(S, x, 28, 2, IRON);
});

const openWaterDoor = wall('openWaterDoor', 60, 56, (S) => {
  beam(S, 0, 0, 60, 5);
  // the wings stand open at both sides
  wing(S, 0, 5, 10, 50);
  wing(S, 50, 5, 10, 50);
  S(9, 5, 1, 50, OAK_DARK);
  S(50, 5, 1, 50, OAK_DARK);
});

/** The canal leaves the river, climbs and ends at the top. "Why?" and "The view." */
const canalMap = wall('canalMap', 62, 46, (S) => {
  S(0, 0, 62, 46, OAK_DARK);
  S(1, 1, 60, 44, OAK);
  S(3, 3, 56, 40, '#e9dcb8');
  for (let n = 0; n < 5; n++) for (let x = 0; x < 52; x += 2) S(5 + x, 39 - n * 6 - Math.floor(x * (0.12 + n * 0.02)), 1, 1, '#c3ae7c');
  // the river
  for (let x = 0; x < 56; x++) S(3 + x, 38 + Math.round(Math.sin(x * 0.3)), 1, 3, '#5f9fb0');
  // the canal in four steps, each with its door
  for (let n = 0; n < 4; n++) {
    S(10 + n * 9, 33 - n * 6, 9, 2, '#2f7f92');
    S(18 + n * 9, 28 - n * 6, 2, 7, '#2f7f92');
    S(17 + n * 9, 32 - n * 6, 4, 1, OAK_DARK);
  }
  S(10, 33, 2, 5, '#2f7f92');
  for (const [r, c] of [[4, '#2f7f92'], [2, WATER_LIT]] as const) disc(S, 49, 10, r, c);
  drawTextCentered(S, 5, 30, 6, tr('NİYE?', 'WHY?'), RED);
  drawTextCentered(S, 30, 30, 20, tr('MANZARA', 'THE VIEW'), '#35506b');
  // a wet ring in the corner
  for (let k = 0; k < 20; k++) S(Math.round(10 + Math.cos(k * 0.314) * 4), Math.round(20 + Math.sin(k * 0.314) * 4), 1, 1, '#cdbb8e');
});

/** The chart: four pools like a stair, arrows that go down, a red line that is almost gone, a fish as the signature. */
const poolChart = wall('poolChart', 58, 50, (S) => {
  S(0, 0, 58, 50, IRON);
  S(1, 1, 56, 48, '#dfe6de');
  drawTextCentered(S, 2, 54, 4, tr('HAVUZLAR', 'THE POOLS'), INK);
  for (let n = 0; n < 4; n++) {
    const [x, y] = [5 + n * 12, 35 - n * 7];
    S(x, y, 1, 10, INK);
    S(x + 11, y, 1, 10, INK);
    S(x, y + 9, 12, 1, INK);
    S(x + 1, y + 4, 10, 5, WATER);
    S(x + 1, y + 4, 10, 1, WATER_LIT);
    for (let k = 0; k < 10; k += 3) S(x + 1 + k, y + 2, 1 + (k % 2), 1, '#dba79f');
  }
  // the arrows
  for (const [x, y] of [[49, 9], [38, 14], [26, 21], [14, 28]]) {
    S(x, y, 1, 5, RED);
    S(x - 1, y + 3, 3, 1, RED);
  }
  // small lines of writing and the fish
  for (let n = 0; n < 4; n++) S(5, 13 + n * 3, 16 - n * 3, 1, '#8b948e');
  S(43, 42, 7, 3, '#d9824a');
  S(44, 41, 5, 5, '#d9824a');
  S(41, 41, 2, 2, '#d9824a');
  S(41, 44, 2, 2, '#d9824a');
  S(48, 42, 1, 1, INK);
});

/** Six spanners from "clock" to "bridge". */
const spannerBoard = wall('spannerBoard', 56, 44, (S) => {
  S(0, 0, 56, 44, OAK_DARK);
  S(1, 1, 54, 42, '#c9b186');
  for (let y = 5; y < 42; y += 5) for (let x = 4; x < 54; x += 5) S(x, y, 1, 1, '#a08a60');
  const xs = [4, 9, 15, 22, 31, 43];
  xs.forEach((x, n) => {
    const w = 1 + Math.floor(n * 0.9);
    const h = 9 + n * 5;
    const c = ['#c9a14a', '#9aa7ad', '#c5402f', '#7f8b92', '#2f6f8c', '#5a646b'][n];
    S(x + w, 4, w, h, c);
    S(x, 3, w, 2 + w, c);
    S(x + 2 * w, 3, w, 2 + w, c);
    S(x, 4 + w, 3 * w, w, c);
    S(x + w, 4 + h, w + 1, 1, INK);
  });
  S(3, 17, 8, 4, PAPER);
  S(4, 18, 5, 1, INK);
  S(40, 38, 13, 4, PAPER);
  S(42, 39, 9, 1, INK);
});

/** Oars in pairs; the last one hangs alone. */
const oarRow = wall('oarRow', 62, 52, (S) => {
  beam(S, 0, 8, 62, 4);
  beam(S, 0, 40, 62, 4);
  const oar = (x: number, c: string) => {
    S(x + 2, 0, 2, 34, '#c79a62');
    S(x + 3, 0, 1, 34, '#a87c46');
    S(x, 32, 6, 17, c);
    S(x + 1, 49, 4, 2, c);
    S(x + 2, 32, 1, 18, '#ffffff');
    S(x, 9, 6, 2, IRON);
  };
  ['#3f7a5a', '#3f7a5a', '#2f6f8c', '#2f6f8c', '#d9a02b', '#d9a02b'].forEach((c, k) => oar(2 + k * 7 + Math.floor(k / 2) * 2, c));
  oar(54, RED);
  S(47, 20, 8, 5, PAPER);
  S(48, 22, 5, 1, INK);
});

const lifeRing = wall('lifeRing', 40, 40, (S) => {
  for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
    const r = Math.hypot(x - 19.5, y - 19.5);
    if (r > 19 || r < 9) continue;
    const part = Math.abs(((Math.atan2(y - 19.5, x - 19.5) / Math.PI) * 4 + 8.5) % 2);
    const c = part < 1 ? '#f3ead8' : RED;
    S(x, y, 1, 1, r > 18 || r < 10 ? OAK_DARK : r > 16.6 ? (part < 1 ? '#cfc4ac' : '#9a2f22') : c);
  }
  S(1, 16, 38, 8, OAK_DARK);
  S(2, 17, 36, 6, PAPER);
  drawTextCentered(S, 2, 36, 17, tr('BEKLEYEN', 'WAITING'), INK);
  S(19, 0, 2, 2, BRASS);
});

/** The city from above at night; exactly 23 windows are lit, one for every room the player went through. */
export const LIT_WINDOWS = 23;
const cityView = wall('cityView', 78, 54, (S) => {
  beam(S, 0, 0, 78, 50);
  S(4, 4, 70, 42, '#17213f');
  S(4, 4, 70, 14, '#101832');
  for (let k = 0; k < 16; k++) S(5 + (h2(k, 3) % 68), 5 + (h2(k, 8) % 15), 1, 1, '#c9d4e8');
  disc(S, 62, 12, 4, '#f3ead0');
  disc(S, 64, 11, 3, '#101832');
  // three rows of roofs; the lit windows are dealt out one by one
  const spots: [number, number][] = [];
  [['#24304f', 22, 9], ['#1c2742', 28, 11], ['#141d33', 35, 13]].forEach(([c, y, w], row) => {
    for (let n = 0, x = 4; x < 74; n++) {
      const wide = Math.min((w as number) - 3 + (h2(n, row) % 5), 74 - x);
      const top = (y as number) + (h2(n, row, 4) % 6) - 2;
      S(x, top, wide, 46 - top, c as string);
      if (h2(n, row, 6) % 3 === 0 && wide > 6) S(x + 2, top - 3, 2, 3, c as string);
      for (let v = top + 3; v < 44 && v < top + 9; v += 5) for (let u = x + 2; u < x + wide - 2; u += 4) spots.push([u, v]);
      x += wide;
    }
  });
  const step = spots.length / LIT_WINDOWS;
  for (const [u, v] of spots) S(u, v, 2, 2, '#0c1326');
  for (let n = 0; n < LIT_WINDOWS; n++) {
    const [u, v] = spots[Math.floor(n * step)];
    S(u, v, 2, 2, n === 20 ? '#ff9a5c' : n === 21 ? '#fff0b8' : '#ffd873');
  }
  // the bars and the sill
  S(38, 4, 2, 42, OAK_LIT);
  S(0, 50, 78, 3, OAK_LIT);
  S(0, 53, 78, 1, OAK_DARK);
});

export const chapter023Assets: AssetDef[] = [waterDoor, openWaterDoor, canalMap, poolChart, spannerBoard, oarRow, lifeRing, cityView];
