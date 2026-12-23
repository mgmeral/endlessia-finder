/** Wall art of Chapter 4, the Stopped Clock: what hangs on the walls of the old station. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, textWidth, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall } from './kit';

/** The great clock of the hall: walnut ring, cream dial, a square winding hole. `at`: the minute of the day its hands show. */
const stationClock = wall('stationClock', 35, 35, (S, p) => {
  const at = Number(p.at ?? 390);
  disc(S, 17, 17, 17, '#3b2618');
  disc(S, 17, 17, 16, '#6d4a2f');
  disc(S, 17, 17, 14, '#c9a14a');
  disc(S, 17, 17, 13, '#f3ead2');
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const [x, y] = [17 + Math.sin(a) * 11.4, 17 - Math.cos(a) * 11.4];
    S(Math.round(x) - (k % 3 ? 0 : 1), Math.round(y) - (k % 3 ? 0 : 1), k % 3 ? 1 : 2, k % 3 ? 1 : 2, '#2b2119');
  }
  S(16, 23, 3, 3, '#c9a14a');
  S(17, 24, 1, 1, '#0d0f14');
  const hand = (turn: number, len: number, w: number) => {
    const a = turn * Math.PI * 2;
    for (let t = -2; t <= len; t += 0.5) S(Math.round(17 + Math.sin(a) * t), Math.round(17 - Math.cos(a) * t), w, w, '#1f1a16');
  };
  hand((at % 720) / 720, 6, 2);
  hand((at % 60) / 60, 10, 1);
  disc(S, 17, 17, 1, '#c9a14a');
  S(8, 7, 3, 1, '#ffffff');
});

const ROWS: readonly (readonly [string, string, string])[] = [
  ['6:40', 'KARABURUN', 'BLACKCAPE'],
  ['7:15', 'TAŞKÖPRÜ', 'STONEGATE'],
  ['8:05', 'İNCİRLİ', 'FIGTREE'],
  ['9:30', 'SARNIÇBAŞI', 'WELLHEAD'],
  ['10:50', 'KUZEYDAĞ', 'NORTH PEAK'],
];

/** The timetable of the morning trains, in painted letters. */
const trainBoard = wall('trainBoard', 68, 45, (S) => {
  S(0, 0, 68, 45, '#3a2718');
  S(1, 1, 66, 43, '#6d4a2f');
  S(2, 2, 64, 41, '#1f2c28');
  S(2, 2, 64, 8, '#8c2f28');
  drawTextCentered(S, 2, 64, 4, tr('KALKIŞ', 'DEPARTURES'), '#f3ead2');
  ROWS.forEach(([time, t, e], k) => {
    const y = 12 + k * 6.4;
    if (k) S(4, Math.round(y) - 1, 60, 0.5, '#33463f');
    const when = tr(time.replace(':', '.'), time);
    drawText(S, 22 - textWidth(when), Math.round(y), when, '#f0d38a');
    drawText(S, 26, Math.round(y), tr(t, e), '#e9e2cc');
  });
});

/** Steel roller shutter, down: its box, the slats, and no handle anywhere. */
const rollerShutter = wall('rollerShutter', 32, 40, (S) => {
  S(0, 0, 32, 40, '#3b4246');
  S(1, 1, 30, 5, '#7c878c');
  S(1, 1, 30, 1, '#a4aeb2');
  for (let y = 7; y < 39; y += 3) {
    S(2, y, 28, 2, '#939da2');
    S(2, y, 28, 0.5, '#b9c2c6');
    S(2, y + 2, 28, 1, '#5b6569');
  }
  S(2, 38, 28, 2, '#4b5458');
  for (let k = 0; k < 9; k++) S(3 + (h2(k, 3) % 26), 9 + (h2(k, 5) % 27), 1, 2, '#8a6a4f');
  S(28, 2, 2, 2, '#c9a14a');
});

/** The wire from the shutter to the clock, held to the wall by staples. */
const wallWire = wall('wallWire', 80, 2, (S, p) => {
  const w = Number(p.w ?? 80);
  S(80 - w, 0.5, w, 1, '#a07c34');
  for (let x = 80 - w + 3; x < 80; x += 11) S(x, 0, 1, 1.5, '#4a4034');
});

/** Faded travel posters: a train in the hills, or the sea with a lighthouse (`v`). */
const oldPoster = wall('oldPoster', 20, 28, (S, p) => {
  S(0, 0, 20, 28, '#d9cba6');
  S(1, 1, 18, 26, '#efe4c4');
  if (p.v) {
    S(2, 2, 16, 11, '#8fb3b0');
    S(2, 13, 16, 7, '#3f6f7c');
    for (let k = 0; k < 5; k++) S(3 + (h2(k, 1) % 12), 14 + k, 3, 0.5, '#a9cdcb');
    S(12, 5, 3, 9, '#f3ead2');
    S(12, 7, 3, 2, '#a8322a');
    S(12, 4, 3, 1, '#f5d76e');
    S(10, 13, 8, 2, '#5b5344');
  } else {
    S(2, 2, 16, 9, '#e2b876');
    disc(S, 6, 6, 2, '#f7ecc0');
    for (let x = 0; x < 16; x++) S(2 + x, 11 - Math.round(3 * Math.sin(x * 0.45)), 1, 9 + Math.round(3 * Math.sin(x * 0.45)), '#6b7f58');
    S(4, 13, 9, 4, '#7d2f28');
    S(4, 12, 3, 1, '#2b2119');
    S(12, 11, 1, 2, '#2b2119');
    S(5, 17, 2, 1, '#1b1714');
    S(10, 17, 2, 1, '#1b1714');
    S(2, 18, 16, 1, '#4b3f33');
  }
  S(3, 22, 14, 1.5, '#7d2f28');
  S(5, 25, 10, 1, '#a08a6a');
  S(18, 0, 2, 2, '#b8a87f');
});

/** A framed print of the observatory on its hill, a gift from 1911. */
const hillPrint = wall('hillPrint', 24, 19, (S) => {
  S(0, 0, 24, 19, '#5a3f28');
  S(1, 1, 22, 17, '#c9a14a');
  S(2, 2, 20, 15, '#efe4c4');
  S(3, 3, 18, 10, '#c9c2a4');
  disc(S, 18, 5, 1, '#f7ecc0');
  for (let x = 0; x < 18; x++) S(3 + x, 13 - Math.round(4 * Math.sin((x / 17) * Math.PI)), 1, Math.round(4 * Math.sin((x / 17) * Math.PI)), '#7f8663');
  disc(S, 11, 7, 3, '#6b5a45');
  S(8, 7, 7, 3, '#8a7657');
  S(12, 4, 1, 3, '#2b2119');
  S(5, 15, 14, 1, '#a08a6a');
});

/** The rack of ticket slots, one for each station and all of them empty. */
const ticketRack = wall('ticketRack', 38, 26, (S) => {
  S(0, 0, 38, 26, '#4a3322');
  S(1, 1, 36, 24, '#7d5a3c');
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      S(2 + c * 6, 2 + r * 6, 5, 5, '#2b1d14');
      S(2 + c * 6, 5 + r * 6, 5, 2, '#9b7650');
      S(3 + c * 6, 5.5 + r * 6, 3, 1, '#efe6cf');
    }
});

/** The enamel sign with the station's name. */
const stationSign = wall('stationSign', 70, 12, (S) => {
  S(0, 0, 70, 12, '#c9b98f');
  S(1, 1, 68, 10, '#243f5c');
  S(2, 2, 66, 0.5, '#e9e2cc');
  S(2, 9.5, 66, 0.5, '#e9e2cc');
  drawTextCentered(S, 1, 68, 4, tr('MERİDYEN GARI', 'MERIDIAN STATION'), '#f3ead2');
  for (let k = 0; k < 12; k++) S(2 + (h2(k, 4) % 65), 2 + (h2(k, 6) % 8), 1 + (h2(k, 7) % 2), 1, k % 2 ? '#8a5a3b' : '#365675');
});

export const chapter004Assets: AssetDef[] = [stationClock, trainBoard, rollerShutter, wallWire, oldPoster, hillPrint, ticketRack, stationSign];
