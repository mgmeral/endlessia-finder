/** Assets for row y=4: ship, plane, yacht, hot-air balloon, metro, airport, harbor, space station. */
import type { AssetDef, Params } from '../types';
import { floorAsset } from './furniture';
import { h2, pen, shade, skyNow } from './pixel';
import { drawText, tr } from './font';

type DrawFn = (S: ReturnType<typeof pen>, p: Params, f: number) => void;
const n = (p: Params, k: string, d = 0) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const c = (p: Params, k: string, d: string) => (typeof p[k] === 'string' ? (p[k] as string) : d);

function wall(id: string, w: number, h: number, draw: DrawFn, frames = 1, fps = 1): AssetDef {
  return { id, origin: 'top', size: () => ({ w, h, padL: 0 }), frames: () => frames, fps, draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f) };
}
/** Floor asset whose width comes from p.w. */
function wideFloor(id: string, h: number, draw: (S: ReturnType<typeof pen>, p: Params, f: number, w: number) => void, frames = 1, fps = 1): AssetDef {
  return {
    id, origin: 'bottom',
    size: (p) => ({ w: n(p, 'w', 60), h, padL: 0 }),
    frames: () => frames, fps,
    draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f, n(p, 'w', 60)),
  };
}

// ---------------------------------------------------------------- ship

const porthole = wall('porthole', 12, 12, (S, _p, f) => {
  S(2, 0, 8, 12, '#95a5a6');
  S(0, 2, 12, 8, '#95a5a6');
  S(2, 2, 8, 8, '#2e86de');
  S(2, 2, 8, 3, '#74b9ff');
  S(2, 6 + (f % 2), 8, 1, '#a5d8ff');
  S(3, 3, 2, 1, '#ffffff');
}, 2, 1.5);
const lifebuoy = wall('lifebuoy', 10, 10, (S) => {
  S(2, 0, 6, 10, '#e74c3c');
  S(0, 2, 10, 6, '#e74c3c');
  S(3, 3, 4, 4, 'rgba(0,0,0,0)');
  S(3, 3, 4, 4, '#9aa6ad');
  S(4, 0, 2, 2, '#f5f6fa');
  S(4, 8, 2, 2, '#f5f6fa');
  S(0, 4, 2, 2, '#f5f6fa');
  S(8, 4, 2, 2, '#f5f6fa');
});
const shipMap = wall('shipMap', 24, 16, (S) => {
  S(0, 0, 24, 16, '#e3c98d');
  S(1, 1, 22, 14, '#f3e1b1');
  S(3, 4, 6, 4, '#a3c47a');
  S(14, 8, 7, 5, '#a3c47a');
  for (let i = 0; i < 6; i++) S(8 + i * 2, 6 + (i % 3), 1, 1, '#c0392b');
});
const shipWheel = floorAsset('shipWheel', () => ({ w: 16, h: 26 }), (S) => {
  S(7, -12, 2, 12, '#6b4f3a');
  S(4, -24, 8, 2, '#8b5e3c');
  S(4, -16, 8, 2, '#8b5e3c');
  S(2, -22, 2, 6, '#8b5e3c');
  S(12, -22, 2, 6, '#8b5e3c');
  S(7, -26, 2, 12, '#c9a25b');
  S(0, -20, 16, 2, '#c9a25b');
  S(7, -20, 2, 2, '#f1c40f');
});
const barrel = floorAsset('barrel', () => ({ w: 10, h: 13 }), (S) => {
  S(1, -13, 8, 13, '#8b5e3c');
  S(0, -10, 10, 7, '#8b5e3c');
  S(0, -11, 10, 1, '#4a3426');
  S(0, -3, 10, 1, '#4a3426');
  S(2, -12, 2, 11, '#a0704b');
});
const ropeCoil = floorAsset('ropeCoil', () => ({ w: 10, h: 4 }), (S) => {
  S(0, -3, 10, 3, '#d4a373');
  S(2, -4, 6, 1, '#d4a373');
  S(3, -2, 4, 1, '#a0804f');
});

// ---------------------------------------------------------------- plane

const planeWindow = wall('planeWindow', 8, 11, (S, p) => {
  const sky = skyNow();
  S(1, 0, 6, 11, '#b2bec3');
  S(0, 1, 8, 9, '#b2bec3');
  S(1, 1, 6, 9, sky === 'night' ? '#141b3d' : sky === 'dusk' ? '#d9777f' : '#a5d8ff');
  if (n(p, 'v') % 3 === 0) S(1, 6, 6, 4, '#f5f6fa');
  else if (n(p, 'v') % 3 === 1) S(1, 1, 6, 4, '#dfe6e9');
});
const overheadBin = wall('overheadBin', 30, 10, (S) => {
  S(0, 0, 30, 9, '#dfe6e9');
  S(0, 8, 30, 1, '#b2bec3');
  S(13, 5, 4, 1, '#95a5a6');
  S(2, 9, 2, 1, '#fdcb6e');
});
const planeSeat = floorAsset('planeSeat', () => ({ w: 13, h: 22 }), (S, p) => {
  const col = c(p, 'c', '#2c3e50');
  S(0, -21, 4, 14, col);
  S(0, -21, 4, 1, shade(col, 1.4));
  S(1, -22, 2, 2, '#f5f6fa');
  S(2, -9, 10, 3, col);
  S(9, -11, 3, 2, shade(col, 0.7));
  S(3, -6, 2, 6, '#636e72');
  S(9, -6, 2, 6, '#636e72');
});
const trolley = floorAsset('trolley', () => ({ w: 12, h: 18 }), (S) => {
  S(0, -17, 12, 15, '#b2bec3');
  S(0, -17, 12, 1, '#dfe6e9');
  S(1, -12, 10, 1, '#95a5a6');
  S(1, -7, 10, 1, '#95a5a6');
  S(2, -19, 2, 2, '#e74c3c');
  S(6, -19, 3, 2, '#f1c40f');
  S(1, -2, 2, 2, '#2d3436');
  S(9, -2, 2, 2, '#2d3436');
});

// ---------------------------------------------------------------- yacht

const deckRail = wideFloor('deckRail', 12, (S, _p, _f, w) => {
  S(0, -12, w, 1, '#f5f6fa');
  S(0, -7, w, 1, '#dfe6e9');
  for (let x = 0; x < w; x += 10) S(x, -12, 1, 12, '#f5f6fa');
});
const lounger = floorAsset('lounger', () => ({ w: 26, h: 12 }), (S, p) => {
  const col = c(p, 'c', '#74b9ff');
  S(0, -6, 18, 2, col);
  S(18, -11, 8, 2, col);
  S(17, -9, 2, 3, col);
  S(1, -4, 1, 4, '#f5f6fa');
  S(22, -4, 1, 4, '#f5f6fa');
  S(2, -7, 14, 1, '#f5f6fa');
});
const parasol = floorAsset('parasol', () => ({ w: 16, h: 38 }), (S, p) => {
  const col = c(p, 'c', '#e74c3c');
  S(7, -32, 2, 32, '#f5f6fa');
  for (let i = 0; i < 16; i += 4) S(i, -36, 4, 4, i % 8 ? '#f5f6fa' : col);
  S(2, -38, 12, 2, col);
  S(4, -2, 8, 2, '#dfe6e9');
});
const iceBucket = floorAsset('iceBucket', () => ({ w: 6, h: 14 }), (S) => {
  S(0, -6, 6, 6, '#bdc3c7');
  S(2, -13, 2, 7, '#27ae60');
  S(2, -14, 2, 1, '#f1c40f');
  S(1, -7, 4, 1, '#f5f6fa');
});
const seagull = wall('seagull', 10, 5, (S, _p, f) => {
  if (f === 0) {
    S(0, 0, 4, 1, '#f5f6fa');
    S(6, 0, 4, 1, '#f5f6fa');
    S(4, 1, 2, 2, '#f5f6fa');
  } else {
    S(0, 2, 4, 1, '#f5f6fa');
    S(6, 2, 4, 1, '#f5f6fa');
    S(4, 1, 2, 2, '#f5f6fa');
  }
  S(6, 2, 1, 1, '#f39c12');
}, 2, 3);

// ---------------------------------------------------------------- balloon

const hotAirBalloon = floorAsset('hotAirBalloon', () => ({ w: 40, h: 104 }), (S, p, f) => {
  const col = c(p, 'c', '#e74c3c');
  const c2 = c(p, 'c2', '#f5f6fa');
  const bob = p.flying ? f % 2 : 0;
  // envelope
  const rows = [10, 18, 24, 28, 30, 30, 30, 28, 26, 22, 18, 14, 10, 8];
  rows.forEach((w, i) => {
    const y = -104 + i * 5 + bob;
    for (let x = 0; x < w; x += 4) S(20 - w / 2 + x, y, Math.min(4, w - x), 5, Math.floor(x / 4) % 2 ? c2 : col);
  });
  S(12, -104 + bob, 4, 70, 'rgba(255,255,255,0.12)');
  // ropes, burner flame, basket
  S(15, -34 + bob, 1, 20, '#636e72');
  S(24, -34 + bob, 1, 20, '#636e72');
  S(18, -30 + bob, 4, 3, f % 2 ? '#f39c12' : '#f1c40f');
  S(19, -32 + bob, 2, 2, '#ffffff');
  S(13, -14 + bob, 14, 10, '#a0704b');
  S(13, -14 + bob, 14, 2, '#6b4f3a');
  for (let x = 14; x < 27; x += 3) S(x, -11 + bob, 1, 7, '#8b5e3c');
}, { frames: () => 2, fps: 1.5 });
const cloud = wall('cloud', 30, 10, (S, p) => {
  const v = n(p, 'v');
  S(4, 4, 22, 6, '#ffffff');
  S(8 + (v % 4), 1, 10, 5, '#ffffff');
  S(16, 2, 8, 4, '#ffffff');
  S(4, 8, 22, 2, '#e3f1fb');
});

// ---------------------------------------------------------------- metro

const metroTrain = wideFloor('metroTrain', 44, (S, p, f, w) => {
  const col = c(p, 'c', '#c0392b');
  const v = n(p, 'v');
  S(0, -44, w, 40, '#dfe6e9');
  S(0, -44, w, 3, '#b2bec3');
  S(0, -18, w, 3, col);
  for (let x = 6; x < w - 14; x += 22) {
    const door = Math.floor(x / 22) % 3 === 1;
    if (door) {
      S(x, -38, 12, 34, '#b2bec3');
      S(x + 6, -38, 1, 34, '#95a5a6');
      S(x + 1, -34, 4, 10, '#a5d8ff');
      S(x + 7, -34, 4, 10, '#a5d8ff');
    } else {
      S(x, -36, 16, 12, '#a5d8ff');
      for (let k = 0; k < 2; k++) if (h2(x, k, v) % 3) S(x + 3 + k * 7, -33, 4, 6, ['#2d3436', '#8d5524', '#e17055', '#6c5ce7'][h2(x, k) % 4]);
    }
  }
  S(w - 6, -40, 4, 3, f ? '#fdcb6e' : '#f5f6fa');
  S(0, -4, w, 4, '#2d3436');
  for (let x = 8; x < w; x += 30) S(x, -4, 8, 4, '#1e1e24');
}, 2, 1);
const metroMap = wall('metroMap', 36, 22, (S) => {
  S(0, 0, 36, 22, '#f5f6fa');
  S(0, 0, 36, 1, '#2d3436');
  for (let x = 3; x < 33; x++) S(x, 7, 1, 2, '#e74c3c');
  for (let y = 3; y < 20; y++) S(18, y, 2, 1, '#2980b9');
  for (let x = 6; x < 30; x++) S(x, 15 - Math.floor((x - 6) / 6), 1, 1, '#27ae60');
  for (const [x, y] of [[6, 7], [18, 7], [30, 7], [18, 15], [18, 3]]) S(x, y, 2, 2, '#2d3436');
});
const platformEdge = wideFloor('platformEdge', 2, (S, _p, _f, w) => {
  S(0, -2, w, 2, '#f1c40f');
  for (let x = 0; x < w; x += 4) S(x, -2, 2, 1, '#2d3436');
});

// ---------------------------------------------------------------- airport

const FLIGHTS = [['IST', '14:05', 'A12'], ['LHR', '14:20', 'B03'], ['JFK', '14:45', 'C21'], ['NRT', '15:10', 'D07'], ['DXB', '15:35', 'A04'], ['CDG', '16:00', 'B15'], ['FCO', '16:25', 'C09'], ['GRU', '16:50', 'D02']];
const departureBoard = wall('departureBoard', 60, 26, (S, p, f) => {
  S(0, 0, 60, 26, '#111418');
  S(1, 1, 58, 7, '#f1c40f');
  drawText(S, 3, 2, tr('KALKIŞ', 'DEPARTURES'), '#111418');
  const v = n(p, 'v');
  for (let r = 0; r < 3; r++) {
    const [city, time, gate] = FLIGHTS[(v + r + (f >> 1)) % FLIGHTS.length];
    const y = 10 + r * 6;
    drawText(S, 2, y, city, '#f5f6fa');
    drawText(S, 16, y, time, '#dfe6e9');
    drawText(S, 37, y, gate, '#f1c40f');
    const st = h2(r, v, f >> 1) % 3;
    S(51, y, 7, 5, st === 0 ? '#2ecc71' : st === 1 ? '#e74c3c' : '#f39c12');
  }
}, 4, 0.7);

const runwayWindow = wall('runwayWindow', 60, 30, (S, _p, f) => {
  const sky = skyNow();
  S(0, 0, 60, 30, '#2d3436');
  S(2, 2, 56, 26, sky === 'night' ? '#141b3d' : sky === 'dusk' ? '#d9777f' : '#a5d8ff');
  S(2, 22, 56, 6, '#7f8c8d');
  for (let x = 4; x < 58; x += 8) S(x, 25, 4, 1, '#f5f6fa');
  const px = 6 + f * 6;
  const py = 18 - f * 2;
  S(px, py, 14, 3, '#f5f6fa');
  S(px + 4, py - 3, 3, 3, '#f5f6fa');
  S(px + 4, py + 3, 4, 2, '#dfe6e9');
  S(px + 12, py, 2, 1, '#2980b9');
  S(20, 2, 1, 26, '#2d3436');
  S(40, 2, 1, 26, '#2d3436');
}, 6, 1.2);
const checkinDesk = floorAsset('checkinDesk', () => ({ w: 36, h: 22 }), (S) => {
  S(0, -16, 24, 16, '#dfe6e9');
  S(0, -17, 24, 2, '#2e86de');
  S(16, -24, 7, 7, '#2d3436');
  S(17, -23, 5, 4, '#74b9ff');
  S(24, -6, 12, 4, '#2d3436');
  S(25, -7, 10, 1, '#636e72');
  S(27, -12, 7, 5, '#c0392b');
  S(29, -13, 3, 1, '#2d3436');
});
const airportSeats = floorAsset('airportSeats', () => ({ w: 30, h: 14 }), (S) => {
  for (let i = 0; i < 3; i++) {
    S(i * 10, -14, 2, 8, '#2e86de');
    S(i * 10 + 1, -8, 8, 2, '#2e86de');
  }
  S(0, -6, 30, 1, '#95a5a6');
  S(3, -5, 1, 5, '#95a5a6');
  S(26, -5, 1, 5, '#95a5a6');
});
const suitcase = floorAsset('suitcase', () => ({ w: 7, h: 14 }), (S, p) => {
  const col = c(p, 'c', '#2e86de');
  S(0, -10, 7, 9, col);
  S(0, -10, 7, 1, shade(col, 1.3));
  S(3, -14, 1, 4, '#636e72');
  S(2, -14, 3, 1, '#636e72');
  S(1, -1, 1, 1, '#2d3436');
  S(5, -1, 1, 1, '#2d3436');
});

// ---------------------------------------------------------------- harbor

const containerStack = floorAsset('containerStack', () => ({ w: 28, h: 36 }), (S, p) => {
  const pal = ['#c0392b', '#2980b9', '#27ae60', '#e67e22', '#8e44ad', '#f1c40f'];
  for (let r = 0; r < 3; r++) {
    if (r === 2 && n(p, 'v') % 2) break;
    const col = pal[h2(r, n(p, 'v')) % pal.length];
    const y = -12 - r * 12;
    S(0, y, 28, 12, col);
    for (let x = 2; x < 28; x += 3) S(x, y + 1, 1, 10, shade(col, 0.8));
    S(0, y, 28, 1, shade(col, 1.3));
  }
});
const crane = floorAsset('crane', () => ({ w: 30, h: 118 }), (S, _p, f) => {
  const y = '#f1c40f';
  S(2, -110, 3, 110, y);
  S(14, -110, 3, 110, y);
  for (let i = -108; i < 0; i += 10) S(2, i, 15, 1, '#c9a20f');
  S(0, -116, 30, 6, y);
  S(22, -110, 1, 40 + f * 4, '#2d3436');
  S(19, -70 + f * 4, 7, 3, '#2d3436');
  S(5, -116, 6, 4, '#2d3436');
}, { frames: () => 2, fps: 0.5 });
const bollard = floorAsset('bollard', () => ({ w: 6, h: 7 }), (S) => {
  S(1, -6, 4, 6, '#2d3436');
  S(0, -7, 6, 2, '#2d3436');
  S(2, -5, 2, 1, '#636e72');
});
const fishCrate = floorAsset('fishCrate', () => ({ w: 10, h: 7 }), (S) => {
  S(0, -5, 10, 5, '#74b9ff');
  S(0, -5, 10, 1, '#a5d8ff');
  for (let i = 0; i < 3; i++) {
    S(1 + i * 3, -7, 3, 2, '#b2bec3');
    S(1 + i * 3, -7, 1, 1, '#636e72');
  }
});
const boat = wall('boat', 40, 14, (S, p, f) => {
  const col = c(p, 'c', '#c0392b');
  const b = f % 2;
  S(2, 6 + b, 36, 6, col);
  S(0, 5 + b, 40, 2, shade(col, 1.2));
  S(6, 12 + b, 28, 2, shade(col, 0.6));
  S(14, 0 + b, 14, 6, '#f5f6fa');
  S(16, 2 + b, 4, 2, '#74b9ff');
  S(22, 2 + b, 4, 2, '#74b9ff');
}, 2, 1);

// ---------------------------------------------------------------- space station

const spaceWindow = wall('spaceWindow', 44, 44, (S, p, f) => {
  for (let y = 0; y < 44; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 22 * 22 - (y - 22) * (y - 22))));
    S(22 - half, y, half * 2, 1, '#b2bec3');
    if (half > 2) S(22 - half + 2, y, half * 2 - 4, 1, '#05070f');
  }
  for (let i = 0; i < 12; i++) S(8 + (h2(i, n(p, 'v')) % 28), 6 + (h2(i, 9) % 28), 1, 1, '#f5f6fa');
  // planet, rotating continents
  for (let y = 0; y < 16; y++) {
    const half = Math.round(Math.sqrt(Math.max(0, 64 - (y - 8) * (y - 8))));
    S(22 - half, 20 + y, half * 2, 1, '#2e86de');
  }
  S(16 + (f % 6), 23, 5, 3, '#27ae60');
  S(22 - (f % 4), 29, 4, 3, '#27ae60');
  S(18, 21, 6, 1, 'rgba(255,255,255,0.6)');
}, 6, 0.6);
const oxygenTank = floorAsset('oxygenTank', () => ({ w: 8, h: 22 }), (S) => {
  S(1, -20, 6, 20, '#dfe6e9');
  S(1, -20, 1, 20, '#ffffff');
  S(2, -22, 4, 2, '#636e72');
  S(1, -14, 6, 2, '#2e86de');
});
const floatingAstronaut = wall('floatingAstronaut', 22, 22, (S, _p, f) => {
  const dy = [0, 1, 2, 1][f];
  const x = 4;
  S(x + 4, 4 + dy, 8, 8, '#f5f6fa');
  S(x + 6, 6 + dy, 5, 4, '#f39c12');
  S(x + 7, 6 + dy, 2, 1, '#ffffff');
  S(x + 3, 12 + dy, 10, 7, '#f5f6fa');
  S(x + 1, 14 + dy, 3, 2, '#f5f6fa');
  S(x + 12, 11 + dy, 4, 2, '#f5f6fa');
  S(x + 5, 19 + dy, 2, 3, '#dfe6e9');
  S(x + 10, 18 + dy, 3, 2, '#dfe6e9');
  S(x + 4, 13 + dy, 2, 3, '#2e86de');
  S(x + 8, 14 + dy, 3, 2, '#c0392b');
}, 4, 1.2);

export const travelAssets: AssetDef[] = [
  porthole, lifebuoy, shipMap, shipWheel, barrel, ropeCoil, planeWindow, overheadBin, planeSeat, trolley,
  deckRail, lounger, parasol, iceBucket, seagull, hotAirBalloon, cloud, metroTrain, metroMap, platformEdge,
  departureBoard, runwayWindow, checkinDesk, airportSeats, suitcase, containerStack, crane, bollard, fishCrate, boat,
  spaceWindow, oxygenTank, floatingAstronaut,
];
