/** Wall art of Chapter 8, Counterweight: windows over the clouds, boards and tools of the cable car station. */
import type { AssetDef } from '../../types';
import { drawText, drawTextCentered, tr } from '../font';
import { h2 } from '../pixel';
import { disc, wall, type Pen } from './kit';

/** Peaks above a sea of fog, w x h at (x, y). `night`: stars and a crescent. */
function peaks(S: Pen, x: number, y: number, w: number, h: number, seed: number, night = false) {
  const SKY = night ? ['#141b33', '#1b2644', '#263457', '#35456a', '#4a5b80'] : ['#6fa3c8', '#8bb8d4', '#a9cbdd', '#c9dde4', '#ead9c8'];
  const fog = Math.round(h * 0.68);
  for (let r = 0; r < h; r++) S(x, y + r, w, 1, SKY[Math.min(4, Math.floor((r / fog) * 5))]);
  if (night) for (let n = 0; n < (w * h) / 60; n++) S(x + (h2(n, seed, 1) % w), y + (h2(n, seed, 2) % Math.round(h * 0.5)), 1, 1, n % 3 ? '#8e9cc4' : '#f4f1dc');
  // two ranges: a far, pale one and a near one with snow on the sunny side
  for (const [k, base, amp, step, rock, lit] of [[0, 0.46, 0.2, 23, night ? '#4b5a7a' : '#9db4c4', night ? '#7787a8' : '#d5e2e9'], [1, 0.62, 0.44, 31, night ? '#2b3753' : '#5f7488', night ? '#a9b7d2' : '#f4f8fa']] as const)
    for (let c = 0; c < w; c++) {
      const cell = Math.floor((c + seed * 7) / step);
      const t = ((c + seed * 7) % step) / step;
      const peak = 0.55 + (h2(cell, seed, 5 + k) % 45) / 100;
      const up = (1 - Math.abs(t - 0.5) * 2) * peak;
      const top = Math.round(h * base - h * amp * up);
      const bottom = Math.round(h * 0.8);
      if (top >= bottom) continue;
      S(x + c, y + top, 1, bottom - top, rock);
      const s = Math.round((bottom - top) * (t < 0.5 ? 0.62 : 0.3) * up + (h2(c, seed, 9) % 3));
      if (s > 1) S(x + c, y + top, 1, s, lit);
    }
  // the fog
  for (let r = fog; r < h; r++) S(x, y + r, w, 1, night ? (r - fog < 3 ? '#8593b4' : '#6b7a9e') : r - fog < 3 ? '#f6f3ee' : '#e2e8ec');
  for (let n = 0; n < w / 6; n++) {
    const cx = h2(n, seed, 3) % w;
    const r = 2 + (h2(n, seed, 4) % 3);
    for (let d = -r; d <= 0; d++) {
      const half = Math.floor(Math.sqrt(r * r - d * d) * 1.8);
      const a = Math.max(0, cx - half);
      const b = Math.min(w, cx + half);
      if (b > a) S(x + a, y + fog + 1 + d, b - a, 1, night ? '#8593b4' : '#f6f3ee');
    }
  }
}

/** A window over the clouds. `v` 0: in timber; 1: in timber, iced at the corners; 2: steel, at night. */
const peakWindow = wall('peakWindow', 44, 36, (S, p) => {
  const v = Number(p.v ?? 0);
  const F = v === 2 ? '#28323b' : '#5b3d28';
  const L = v === 2 ? '#4d5a66' : '#8a6340';
  S(0, 0, 44, 36, F);
  S(0, 0, 44, 1, L);
  peaks(S, 3, 3, 38, 26, 3 + v * 4, v === 2);
  S(21, 3, 2, 26, F);
  S(3, 14, 38, 2, F);
  if (v === 1) for (let n = 0; n < 70; n++) {
    const [x, y] = [h2(n, 1) % 12, h2(n, 2) % 9];
    if (x + y * 1.3 > 11) continue;
    S(3 + x, 28 - y, 1, 1, '#ffffff');
    S(40 - x, 28 - y, 1, 1, '#ffffff');
    if (n % 2) S(40 - x, 3 + y, 1, 1, '#ffffff');
  }
  S(0, 29, 44, 7, L);
  S(0, 29, 44, 1, v === 2 ? '#7d8a92' : '#b08555');
  S(4, 27, 14, 3, 'rgba(255,255,255,0.85)');
  S(26, 28, 11, 2, 'rgba(255,255,255,0.85)');
});

/** The line from the valley to the summit. `up`: the little red cabin has arrived. */
const liftLine = wall('liftLine', 68, 36, (S, p) => {
  S(0, 0, 68, 36, '#5b3d28');
  S(1, 1, 66, 34, '#e9e1c8');
  S(1, 1, 66, 7, '#2e4a5c');
  drawTextCentered(S, 1, 66, 2, tr('VADİ - ZİRVE', 'VALLEY - SUMMIT'), '#f3ecd8');
  // the slope
  for (let x = 2; x < 66; x++) {
    const y = Math.round(33 - Math.max(0, x - 8) * 0.24 - (x > 44 ? (x - 44) * 0.2 : 0));
    S(x, y, 1, 34 - y, x > 40 ? '#b9c9d2' : '#a9b58c');
    S(x, y, 1, 1, x > 40 ? '#ffffff' : '#7f8f66');
  }
  // masts and rope
  const at = (x: number) => 26 - (x - 6) * 0.29;
  for (const x of [20, 35, 50]) S(x, Math.round(at(x)), 1, 10, '#4b565c');
  for (let x = 6; x < 62; x++) S(x, Math.round(at(x)), 1, 1, '#22282b');
  // the two stations
  S(3, 25, 6, 7, '#8c6a44');
  S(2, 24, 8, 2, '#a83232');
  S(58, 10, 7, 10, '#8c6a44');
  S(57, 8, 9, 2, '#f4f8fa');
  const c = p.up ? 54 : 30;
  const y = Math.round(at(c)) + 1;
  S(c, y, 1, 2, '#22282b');
  S(c - 2, y + 2, 5, 4, '#c2352c');
  S(c - 1, y + 3, 3, 1, '#bfe3ea');
  if (!p.up) for (const [fx, fw, fy] of [[16, 11, 5], [22, 16, 7], [36, 10, 6]]) S(fx, y + fy - 1, fw, 2, 'rgba(255,255,255,0.75)');
});

/** The freight bill: four lines, four weights, a stamp. */
const freightBill = wall('freightBill', 28, 34, (S) => {
  S(0, 0, 28, 34, '#d9cfae');
  S(1, 1, 26, 32, '#f3ecd8');
  drawTextCentered(S, 0, 28, 3, tr('FATURA', 'FREIGHT'), '#22282b');
  S(3, 10, 22, 1, '#a89a74');
  for (let n = 0; n < 4; n++) {
    S(3, 13 + n * 4, 11 - (n % 2) * 2, 2, '#5d6470');
    S(19, 13 + n * 4, 4, 2, '#7a2f35');
    S(3, 16 + n * 4, 22, 1, '#e0d6b8');
  }
  disc(S, 20, 30, 2, '#8c2f2a');
  S(19, 29, 1, 1, '#d98a7a');
  S(13, 0, 3, 2, '#c2352c');
});

/** The rule board: a pulley, the cabin on one side and discs on the other. */
const balanceBoard = wall('balanceBoard', 42, 40, (S) => {
  S(0, 0, 42, 40, '#2a3338');
  S(1, 1, 40, 38, '#f1eee2');
  S(1, 1, 40, 8, '#a83232');
  drawTextCentered(S, 1, 40, 3, tr('DENGE', 'BALANCE'), '#ffffff');
  disc(S, 20, 15, 4, '#2a3338');
  disc(S, 20, 15, 2, '#c9a14a');
  S(9, 14, 8, 1, '#2a3338');
  S(24, 14, 8, 1, '#2a3338');
  S(9, 14, 1, 10, '#2a3338');
  S(31, 14, 1, 14, '#2a3338');
  // the cabin with a crate in it
  S(4, 24, 11, 10, '#c2352c');
  S(5, 25, 9, 4, '#bfe3ea');
  S(8, 27, 4, 5, '#a98254');
  // the discs
  for (const [w, y] of [[5, 24], [7, 27], [11, 30]]) S(31 - (w - 1) / 2, y, w, 2, '#56616b');
  S(25, 33, 13, 1, '#c9a14a');
  // the same height
  S(18, 28, 6, 2, '#2a3338');
  S(18, 32, 6, 2, '#2a3338');
});

/** A brass bell with a cord, and what its rings mean under it. */
const signalBell = wall('signalBell', 22, 30, (S) => {
  S(3, 0, 16, 3, '#5b4a34');
  S(10, 3, 2, 3, '#8b949a');
  for (const [y, w] of [[6, 4], [7, 6], [8, 8], [9, 8], [10, 10], [11, 10], [12, 12], [13, 14]]) {
    S(11 - w / 2, y, w, 1, '#c9a14a');
    S(11 - w / 2 + 1, y, 1, 1, '#f0dc9a');
  }
  S(4, 14, 14, 1, '#8f6c2a');
  S(10, 15, 2, 2, '#5a4720');
  S(1, 19, 20, 11, '#22282b');
  S(2, 20, 18, 9, '#f1eee2');
  disc(S, 5, 22, 1, '#a83232');
  S(9, 22, 8, 1, '#5d6470');
  disc(S, 5, 26, 1, '#a83232');
  disc(S, 9, 26, 1, '#a83232');
  S(12, 26, 6, 1, '#5d6470');
});

/** The sliding gate of the bay, black and yellow at the edges. `open`: both leaves stand aside. */
const bayGate = wall('bayGate', 56, 43, (S, p) => {
  const leaf = (x: number, w: number, edge: number) => {
    S(x, 4, w, 39, '#7b8890');
    for (let c = 0; c < w; c += 4) S(x + c, 4, 1, 39, '#5f6b72');
    S(x, 14, w, 2, '#9aa7ae');
    S(x, 30, w, 2, '#5f6b72');
    for (let y = 4; y < 43; y++) S(edge, y, 3, 1, Math.floor(y / 4) % 2 ? '#e0b93a' : '#22282b');
  };
  if (p.open) {
    leaf(1, 11, 9);
    leaf(44, 11, 44);
  } else {
    leaf(12, 16, 25);
    leaf(28, 16, 28);
    S(9, 4, 3, 39, '#3f4a50');
    S(44, 4, 3, 39, '#3f4a50');
    // frost at the foot of the closed gate
    for (let n = 0; n < 44; n++) S(12 + (h2(n, 3) % 32), 42 - (h2(n, 4) % 7), 1, 1, '#eaf3f7');
  }
  S(0, 0, 56, 4, '#3f4a50');
  S(0, 0, 56, 1, '#7d8a92');
  for (const x of p.open ? [5, 50] : [19, 35]) disc(S, x, 3, 1, '#c9a14a');
});

/** The log wall of the station from outside: a lit window, snow on every ledge. `v` 1: the height of the summit on a sign. */
const lodgeWall = wall('lodgeWall', 104, 54, (S, p) => {
  const v = Number(p.v ?? 0);
  for (let r = 0; r < 9; r++) {
    const y = r * 6;
    S(0, y, 104, 6, r % 2 ? '#8a6340' : '#7f5a39');
    S(0, y, 104, 1, '#a57a50');
    S(0, y + 5, 104, 1, '#4b3321');
    for (let n = 0; n < 5; n++) S(h2(n, r, v) % 92, y + 2 + (h2(n, r, 7) % 2), 10, 1, 'rgba(60,38,22,0.35)');
  }
  const x = v ? 66 : 12;
  S(x, 13, 30, 24, '#4b3321');
  S(x + 2, 15, 26, 20, '#f3c86a');
  S(x + 3, 16, 24, 8, '#ffe19a');
  S(x + 14, 15, 2, 20, '#4b3321');
  S(x + 2, 24, 26, 2, '#4b3321');
  for (let n = 0; n < 26; n++) S(x + 2 + (h2(n, 5, v) % 7), 34 - (h2(n, 6, v) % 5), 1, 1, '#ffffff');
  S(x - 2, 36, 34, 3, '#f4f8fb');
  S(x, 39, 30, 1, '#c4d5e0');
  if (v) {
    S(14, 12, 38, 20, '#3b2a1c');
    S(15, 13, 36, 18, '#c29a66');
    drawTextCentered(S, 15, 36, 15, tr('ZİRVE', 'SUMMIT'), '#3b2a1c');
    drawTextCentered(S, 15, 36, 23, '1911 M', '#7a2f35');
    S(13, 10, 40, 3, '#f4f8fb');
  }
  // the eaves
  S(0, 0, 104, 4, '#f4f8fb');
  S(0, 4, 104, 1, '#c4d5e0');
  for (let n = 0; n < 24; n++) S(2 + n * 4 + (h2(n, 8, v) % 3), 5, 1, 2 + (h2(n, 9, v) % 6), '#cfe8f2');
  // snow blown against the foot of the wall
  for (let c = 0; c < 104; c++) {
    const d = Math.round(3 + 2.4 * Math.sin(c / 9 + v) + 1.4 * Math.sin(c / 4));
    if (d > 0) S(c, 54 - d, 1, d, '#eef4f8');
  }
});

/** Tools on their outlines: spanners, a hammer, a shovel and, until somebody takes it, the ice scraper. */
const iceTools = wall('iceTools', 60, 36, (S, p) => {
  S(0, 0, 60, 36, '#4b3b28');
  S(1, 1, 58, 34, '#c4b18c');
  for (let y = 4; y < 34; y += 4) for (let x = 4; x < 58; x += 4) S(x, y, 1, 1, '#a08e6a');
  const hook = (x: number, y: number) => S(x, y, 2, 2, '#4b565c');
  // three spanners
  [[5, 20], [11, 17], [17, 14]].forEach(([x, h]) => {
    hook(x + 1, 4);
    S(x, 6, 4, 4, '#8b949a');
    S(x + 1, 6, 2, 2, '#c4b18c');
    S(x + 1, 10, 2, h - 6, '#8b949a');
    S(x, h + 3, 4, 3, '#6b777e');
  });
  // the hammer
  hook(27, 4);
  S(23, 6, 10, 5, '#56616b');
  S(23, 6, 10, 1, '#8b949a');
  S(27, 11, 2, 17, '#a8703a');
  // the snow shovel
  hook(38, 3);
  S(38, 5, 2, 16, '#a8703a');
  S(34, 20, 10, 12, '#2e6f8a');
  S(35, 21, 1, 10, '#5fa3bd');
  S(34, 31, 10, 1, '#cfd8dc');
  // the ice scraper
  hook(51, 3);
  if (p.scraper) {
    S(50, 5, 4, 14, '#c2352c');
    S(50, 5, 1, 14, '#e8705f');
    S(51, 19, 2, 5, '#56616b');
    S(46, 24, 12, 6, '#cfd8dc');
    S(46, 24, 12, 1, '#ffffff');
    S(46, 29, 12, 1, '#7d8a92');
  } else {
    S(50, 5, 4, 14, '#efe2c0');
    S(51, 6, 2, 13, '#c4b18c');
    S(46, 24, 12, 6, '#efe2c0');
    S(47, 25, 10, 4, '#c4b18c');
    S(51, 19, 2, 5, '#efe2c0');
  }
});

/** Five tickets on a board: four punched and dated, the fifth neither. */
const ticketBoard = wall('ticketBoard', 76, 34, (S) => {
  S(0, 0, 76, 34, '#3b2a1c');
  S(1, 1, 74, 32, '#6b4a2f');
  S(2, 2, 72, 8, '#c9a14a');
  drawTextCentered(S, 2, 72, 3, tr('YALNIZ GİDİŞ', 'ONE WAY'), '#3b2a1c');
  const YEARS = ['1911', '1934', '1958', '1987'];
  for (let n = 0; n < 5; n++) {
    const x = 3 + n * 14;
    const last = n === 4;
    S(x, 12, 14 - 1, 18, last ? '#fffbe8' : ['#d8c69c', '#dccba4', '#e2d3b0', '#e8dbbc'][n]);
    S(x, 12, 13, 3, last ? '#a83232' : '#8c5a4a');
    if (last) {
      S(x + 3, 21, 7, 1, '#c9bf9e');
      S(x, 11, 13, 1, '#fff2c0');
    } else {
      // 4 digits are 15 px wide: two lines
      drawText(S, x + 3, 16, YEARS[n].slice(0, 2), '#22282b');
      drawText(S, x + 3, 22, YEARS[n].slice(2), '#22282b');
      S(x + 10, 26, 2, 2, '#3b2a1c');
    }
  }
});

/** The mouth of the bay: a steel frame, and beyond it the night, the peaks and the rope running down into the fog. */
const bayMouth = wall('bayMouth', 244, 55, (S) => {
  S(0, 0, 244, 55, '#28323b');
  peaks(S, 5, 5, 234, 50, 11, true);
  // a crescent moon
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) < 6 && Math.hypot(x - 3, y + 1) > 5) S(188 + x, 14 + y, 1, 1, '#f7f0cf');
  // the rope to a far mast and down
  for (let x = 60; x < 239; x++) {
    const y = Math.round(6 + (x - 60) * 0.13 + Math.sin(((x - 60) / 179) * Math.PI) * 6);
    if (y < 44) S(x, y, 1, 1, '#b7c0cc');
    if (y + 4 < 44) S(x, y + 4, 1, 1, '#59647c');
  }
  S(172, 25, 2, 17, '#1b2333');
  S(168, 25, 10, 2, '#1b2333');
  // one lit window in the fog
  S(222, 43, 3, 3, '#ffd772');
  S(221, 42, 5, 5, 'rgba(255,215,114,0.3)');
  // the frame
  for (const x of [0, 120, 239]) {
    S(x, 0, 5, 55, '#3b4751');
    S(x, 0, 1, 55, '#5d6b76');
  }
  S(0, 0, 244, 5, '#3b4751');
  S(0, 4, 244, 1, '#1b2229');
  for (let n = 0; n < 40; n++) S(4 + n * 6 + (h2(n, 2) % 3), 5, 1, 2 + (h2(n, 5) % 6), '#cfe8f2');
});

export const chapter008Assets: AssetDef[] = [peakWindow, liftLine, freightBill, balanceBoard, signalBell, bayGate, lodgeWall, iceTools, ticketBoard, bayMouth];
