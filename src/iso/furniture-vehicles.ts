/** Cars, the garage lift and the fire engine: real side profiles, sloping glass, round wheels in their arches. */
import type { IsoItem } from '../../shared/world/iso/types';
import { tr } from '../assets/procedural/font';
import { FINE, h2, px, shade, type C2 } from './raster';
import { drum3, paintX, paintY } from './fine';
import { B, P, faceLabel, far, hull, mat, rig, rod, top, wheelY, type Draw, type Sprite } from './furniture-kit';

const carRig = rig(120, 8);
const lerp = (u: number, pts: [number, number][]) => {
  for (let k = 1; k < pts.length; k++) if (u <= pts[k][0]) {
    const [u0, z0] = pts[k - 1];
    const [u1, z1] = pts[k];
    return z0 + ((z1 - z0) * (u - u0)) / (u1 - u0);
  }
  return pts[pts.length - 1][1];
};
/** Top line of the lower body and of the glasshouse, along the car from tail to nose. */
const BODY: [number, number][] = [[0, 12.4], [0.8, 13.6], [7, 14.2], [29, 14.2], [37, 12.8], [39.2, 11.6], [40, 9.8]];
const CABIN: [number, number][] = [[5.5, 14], [10, 21], [12, 22], [21, 22], [23, 21.4], [29.5, 14]];

/** Height of the car's upper surface over a point of its footprint (suds settle on it). */
export const carTop = (i: number, j: number) => (i > 5.5 && i < 29.5 && j > 2.5 && j < 15.5 ? lerp(i, CABIN) : lerp(i, BODY));

/** A saloon car along X (nose towards +X) at height z. */
function drawCar(ctx: C2, gx: number, gy: number, i0: number, j0: number, z0: number, col: string, hood = false) {
  const X = gx + 2 * (i0 - j0);
  const Y = gy + i0 + j0 - z0;
  const cabin = (u: number) => lerp(u, CABIN);
  const body = (u: number) => lerp(u, BODY);
  top(ctx, X, Y, 1, 1.5, 1, 38, 15, () => '#15171a');
  for (const u of [7.5, 32]) wheelY(ctx, X, Y, u, 3, 5, 1.6);
  // bonnet, shoulders and boot lid with their shut lines
  hull(ctx, X, Y, 0, 40, 1, 17, body, (u, v, slope) => {
    const c = v < 1.5 ? 0.98 : v > 16.5 ? 1.02 : slope > 1 ? 1 : 1.1;
    if (hood && u > 30 && u < 38.5 && v > 2.5 && v < 15.5) {
      // engine bay: ribbed cylinder head, battery, washer bottle, radiator at the front
      if (u > 32 && u < 36.6 && v > 5.5 && v < 11.5) return v % 1.5 < 0.4 ? '#7d888f' : '#a9b4ba';
      if (u > 31.6 && u < 34 && v > 12.6 && v < 14.8) return u < 32.2 ? '#e74c3c' : '#3f8f5f';
      if (u > 32 && u < 34.5 && v < 4.8) return '#dfe8ec';
      return u > 37.4 ? ((v * 2) % 1 < 0.5 ? '#4a545a' : '#2b3035') : h2(Math.floor(u * 2), Math.floor(v), 7) % 5 === 0 ? '#3f474d' : '#23272b';
    }
    if (Math.abs(u - 30) < 0.15 || Math.abs(u - 5) < 0.15 || ((Math.abs(v - 2.5) < 0.15 || Math.abs(v - 15.5) < 0.15) && (u > 30 || u < 5))) return shade(col, 0.66);
    if (u > 31 && Math.abs(v - 5.5 - (u - 31) * 0.1) < 0.3) return shade(col, 1.3); // crease in the bonnet
    return shade(col, u > 30 && v < 9 ? c * 1.06 : c);
  });
  // glasshouse: rear glass, roof, windscreen with wipers
  hull(ctx, X, Y, 5.5, 29.5, 2.5, 15.5, cabin, (u, v) => {
    const frame = v < 3.2 || v > 14.8;
    if (u < 9.6) return frame ? shade(col, 0.95) : '#33475a';
    if (u < 22.6) return shade(col, v > 14.9 ? 1.02 : v < 3 ? 1.3 : v < 7 && u > 12 ? 1.22 : 1.16);
    if (frame) return shade(col, 0.95);
    if (u > 28.8) return '#1b2126';
    if (Math.abs(u - 27.6 + Math.abs(v - 9) * 0.12) < 0.15 && v > 4.5) return '#1b2126';
    const g = v + (u - 22) * 0.6;
    return g > 6 && g < 8.4 ? '#c4e0ec' : g > 9 && g < 9.8 ? '#a4cadb' : u < 24 ? '#6f97ad' : '#7fa8bd';
  });
  // side glass and pillars
  paintY(ctx, X, Y, 15.5, 5.5, 29.5, 13.8, 22, (u, z) => {
    const t = cabin(u);
    if (z > t) return null;
    if (z > t - 1.3 || z < 14.4 || Math.abs(u - 18.6) < 0.45 || u < 8.2 || u > 28) return shade(col, 0.86);
    if (Math.abs(u - 11.5) < 0.2) return '#161b20';
    const g = (u + (22 - z) * 0.45) % 8.5;
    return g > 2 && g < 3.6 ? '#8fb2c4' : z < 16 ? '#2b3a47' : '#3c5262';
  });
  // the flank: arches, doors, handles, sill, rub strip and lamps
  paintY(ctx, X, Y, 17, 0, 40, 2.8, 14.4, (u, z) => {
    if (z > body(u)) return null;
    if (far(u, z, 7.5, 5) < 6 || far(u, z, 32, 5) < 6) return '#14161a';
    if (z < 4) return u < 1 || u > 39.4 ? null : '#2a2e33';
    if (u < 1.4 && z > 9 && z < 12) return u < 1 ? '#e23b2e' : '#ff8a5c';
    if (u > 38.2 && z > 8.2 && z < 10.6) return '#f7f1d2';
    if (u > 37.4 && u <= 38.2 && z > 8.6 && z < 10.2) return '#f39c34';
    if ((Math.abs(u - 11.5) < 0.14 && z > 8) || Math.abs(u - 18.8) < 0.14 || (Math.abs(u - 27.8) < 0.14 && z > 5)) return shade(col, 0.5);
    if (z > 11 && z < 12 && ((u > 13 && u < 15) || (u > 20 && u < 22))) return '#dfe6e9';
    if (z > 7.4 && z < 8.1 && u > 11 && u < 28) return shade(col, 0.56);
    return shade(col, z > 12.6 ? 0.96 : z > 9.4 ? 0.84 : z > 6 ? 0.74 : 0.66);
  });
  // the nose: grille between the lamps, number plate, bumper
  paintX(ctx, X, Y, 40, 1, 17, 3, 9.9, (u, z) => {
    const m = Math.abs(u - 9);
    if (z < 4) return m > 7.4 ? null : '#24282c';
    if (z < 6.4) return m < 2 && z > 4.4 ? (z > 4.9 && z < 5.8 && (u * 2) % 1 < 0.6 && m < 1.6 ? '#39424a' : '#f4f6f7') : m > 5.6 && z > 4.6 && z < 5.8 ? '#cfd8dc' : shade(col, 0.78);
    if (m > 5 && m < 7.6 && z > 6.9 && z < 9.4) return far(u, z, u > 9 ? 15.2 : 2.8, 8.1) < 1 ? '#ffffff' : '#efe6b8';
    if (m < 4.6 && z > 6.8 && z < 9.2) return m < 0.5 && z > 7.4 && z < 8.6 ? '#dfe6e9' : z % 1 < 0.5 ? '#1c2024' : '#5b666d';
    return shade(col, z > 9.3 ? 1.12 : 0.98);
  });
  for (const u of [7.5, 32]) wheelY(ctx, X, Y, u, 17, 5, 0.5);
  // door mirror
  B(ctx, X, Y, 26.4, 16.4, 14.6, 1, 1.4, 1.8, mat(col));
  if (hood) {
    // bonnet propped open: its padded underside faces us
    for (let t = 0; t < 1; t += 0.03)
      for (let v = 2.5; v < 15.5; v += FINE / 2) {
        const q = P(X, Y, 30 + t * 4.5, v, 14.2 + t * 13);
        const rim = v < 3.3 || v > 14.7 || t > 0.93 || t < 0.06;
        px(ctx, q.x - 0.5, q.y - 0.5, 1, 1, rim ? shade(col, 0.86) : Math.floor(v * 1.2) % 3 === 0 || Math.floor(t * 9) % 3 === 0 ? '#3b4046' : '#4b5259');
      }
    rod(ctx, P(X, Y, 37, 14.5, 12.5), P(X, Y, 34, 14.5, 25), 0.5, '#cfd8dc');
  }
}

export const car = (it: IsoItem): Sprite => carRig(40, 18, (ctx, gx, gy) => drawCar(ctx, gx, gy, 0, 0, 0, String(it.p.c ?? '#c0392b'), !!it.p.hood));

/** Four-post garage lift with the car standing on its runways. */
export function carLift(it: IsoItem): Sprite {
  const yellow = '#e3b023';
  return carRig(44, 22, (ctx, gx, gy) => {
    const post = (i: number, j: number) => {
      B(ctx, gx, gy, i - 0.8, j - 0.4, 0, 4.6, 3.8, 1, '#4a545a');
      B(ctx, gx, gy, i, j, 1, 3, 3, 41, { top: '#f5cd55', left: shade(yellow, 0.74), right: yellow });
      paintY(ctx, gx, gy, j + 3, i + 1, i + 2, 3, 40, (_, z) => (Math.floor(z) % 3 === 0 ? '#2a2f34' : '#5b6166')); // latch rack
      paintY(ctx, gx, gy, j + 3, i, i + 3, 1, 7, (u, z) => (Math.floor(u * 1.4 + z / 2.4) % 2 ? '#24282c' : null));
      paintX(ctx, gx, gy, i + 3, j, j + 3, 1, 7, (u, z) => (Math.floor(u * 1.4 + z / 2.4) % 2 ? '#2e3338' : null));
    };
    post(0, 0);
    post(41, 0);
    for (const i of [0.5, 41.5]) B(ctx, gx, gy, i, 2, 16, 2, 18, 2.5, mat('#6b767d'));
    for (const j of [2.4, 15.6]) {
      B(ctx, gx, gy, 0, j, 18, 44, 4, 2, mat('#7d888f'));
      top(ctx, gx, gy, 0, j, 20, 44, 4, (u, w) => ((Math.floor(u * 2) + Math.floor(w * 2)) % 4 === 0 ? '#a3aeb4' : null));
    }
    drawCar(ctx, gx, gy, 2, 2, 20, String(it.p.c ?? '#2980b9'));
    post(0, 19);
    // hydraulic pack and the control box on the near post
    post(41, 19);
    B(ctx, gx, gy, 41.4, 22, 14, 2.2, 0.8, 6, mat('#d7dde0'));
    paintY(ctx, gx, gy, 22.8, 41.4, 43.6, 14, 20, (u, z) => (far(u, z, 42.5, 18) < 0.9 ? '#2ecc71' : far(u, z, 42.5, 15.8) < 0.9 ? '#e74c3c' : null));
  });
}

/** Fire engine: crew cab in front, roller-shuttered lockers behind, ladder on the roof, blue lights. */
export function fireTruck(it: IsoItem): Sprite {
  const red = '#c4281d';
  const alu = '#c3ccd1';
  const unit = String(1 + (Number(it.p.v ?? 0) % 9));
  const base: Draw = (ctx, gx, gy) => {
    top(ctx, gx, gy, 1, 2, 1, 56, 18, () => '#15171a');
    for (const u of [9, 47]) wheelY(ctx, gx, gy, u, 3, 6.5, 2);
    // body
    B(ctx, gx, gy, 0, 1, 5, 41, 20, 27, mat(red, 1.1));
    paintY(ctx, gx, gy, 21, 0, 41, 4, 32, (u, z) => {
      if (far(u, z, 9, 6.5) < 7.8) return '#14161a';
      if (z < 6) return '#33383d';
      if (z > 13 && z < 15.6) return Math.floor(u + z * 0.4) % 4 < 2 ? '#f4d03f' : '#f7f7f2'; // reflective band
      if (z < 13) return u > 18 && u < 39 && z > 7 && z < 12.4 ? (Math.abs(((u - 18) % 7) - 3.5) > 3.2 ? shade(red, 0.5) : z > 10.4 && z < 11 && Math.abs(((u - 18) % 7) - 3.5) < 0.8 ? alu : shade(red, 0.8)) : null;
      if (z > 29.5) return z > 31 ? '#e6eaec' : null;
      if (u > 30.5 && u < 39.5) {
        // pump panel: gauges, valves and outlets
        if (u < 31 || u > 39 || z < 16.5 || z > 29) return '#4a545a';
        for (const [cu, cz] of [[32.8, 26.5], [35, 26.5], [37.2, 26.5]]) {
          const d = far(u, z, cu, cz);
          if (d < 2) return d > 1.4 ? '#2d3338' : z > cz && Math.abs(u - cu) < 0.15 ? '#e74c3c' : '#ffffff';
        }
        for (const cu of [33, 36.6]) {
          const d = far(u, z, cu, 19.8);
          if (d < 2.4) return d > 1.7 ? '#e3b34a' : '#23272b';
        }
        return z > 22.6 && z < 23.4 && (u * 2) % 2 < 1 ? '#e74c3c' : '#9aa5ab';
      }
      const s = (u - 0.8) % 9.9;
      if (u < 0.8 || s > 9 || z < 16.5 || z > 29) return null;
      if (z < 17.4) return s > 3.5 && s < 5.5 ? '#2d3338' : shade(alu, 0.9);
      return shade(alu, z % 1.5 < 0.5 ? 0.66 : s < 0.4 ? 0.7 : 0.9); // roller shutter slats
    });
    // roof deck, hose bed and the ladder on its rests
    top(ctx, gx, gy, 1, 2, 32, 39, 18, (u, w) => ((Math.floor(u * 2) + Math.floor(w * 2)) % 5 === 0 ? '#a9b3b9' : '#8f9aa0'));
    B(ctx, gx, gy, 3, 14.5, 32, 30, 4.5, 2, mat('#d8c89a'));
    // flaked hose: flat canvas folds side by side with the brass couplings at one end
    top(ctx, gx, gy, 3, 14.5, 34, 30, 4.5, (u, w) => (w % 1.1 < 0.25 ? '#9c8450' : u > 28.6 && u < 29.6 ? '#e3b34a' : Math.floor(u / 7 + Math.floor(w / 1.1) * 0.37) % 3 === 0 ? '#cbb884' : null));
    paintY(ctx, gx, gy, 19, 3, 33, 32, 34, (_, z) => (z % 1 < 0.5 ? '#a89260' : null));
    for (const i of [5, 30]) B(ctx, gx, gy, i, 4, 32, 1, 8.5, 2, '#5d676d');
    for (const j of [4.5, 11]) B(ctx, gx, gy, 1, j, 34, 44, 0.9, 2.2, mat('#d5dce0', 1.25));
    for (let k = 2; k < 44; k += 2.6) B(ctx, gx, gy, k, 5.4, 35, 0.6, 5.6, 0.6, mat('#d5dce0', 1.25));
    // cab: tall, with a raked windscreen, a crew window and a step below the doors
    const roof = (u: number) => (u < 55 ? 33 : 33 - (u - 55) * 4.2);
    hull(ctx, gx, gy, 42, 58, 1, 21, roof, (u, w) => (u < 55 ? shade(red, w < 2 ? 1.25 : 1.12) : w < 2.2 || w > 19.8 || Math.abs(w - 11) < 0.25 ? shade(red, 1) : w + u > 62 && w + u < 65 ? '#d2e8f1' : '#8fb6c9'));
    paintY(ctx, gx, gy, 21, 42, 58, 4, 33, (u, z) => {
      if (z > roof(u)) return null;
      if (far(u, z, 47, 6.5) < 7.8) return '#14161a';
      if (z < 6) return '#33383d';
      if (z > 13 && z < 15.6) return Math.floor(u + z * 0.4) % 4 < 2 ? '#f4d03f' : '#f7f7f2';
      if (Math.abs(u - 42.2) < 0.2 || Math.abs(u - 49.6) < 0.16) return shade(red, 0.48);
      if (z > 19 && z < 29.5 && ((u > 43.2 && u < 48.8) || (u > 50.4 && u < Math.min(56.4, 58 - (z - 22) * 0.18)))) {
        if (z < 19.7 || z > 28.8) return '#1e2429';
        return (u + z * 0.5) % 6 < 1.4 ? '#a9cbda' : '#4b6678';
      }
      if (z > 16.6 && z < 17.6 && ((u > 43.6 && u < 45.2) || (u > 50.6 && u < 52.2))) return '#e8edef';
      return shade(red, z > 31 ? 0.9 : z > 16 ? 0.78 : 0.7);
    });
    paintX(ctx, gx, gy, 58, 1, 21, 4, 20.5, (u, z) => {
      const m = Math.abs(u - 11);
      if (z < 9) return z > 8.2 ? '#ffffff' : m < 2.4 && z > 5 && z < 7.6 ? '#fdfdfb' : '#d9dfe2'; // white bumper with the plate
      if (m > 5.8 && m < 9 && z > 9.8 && z < 13) return far(u, z, u > 11 ? 18.4 : 3.6, 11.4) < 1.3 ? '#ffffff' : '#f1e3a4';
      if (m > 9) return shade(red, 0.9);
      if (m < 5.2 && z > 10 && z < 15) return z % 1.5 < 0.75 ? '#1d2125' : '#6a757b';
      return z > 15.6 && z < 17.4 && m < 7 ? null : shade(red, 0.98);
    });
    faceLabel(ctx, gx, gy, 'x', 58, 3, 20.8, 16, [tr('İTFAİYE', 'FIRE'), 'FIRE'], '#fff6d8', shade(red, 0.8));
    for (const u of [9, 47]) wheelY(ctx, gx, gy, u, 21, 6.5, 0.6, '#d7dde0', 8);
    B(ctx, gx, gy, 54.6, 21, 22, 0.8, 1.8, 5, '#23282c');
    B(ctx, gx, gy, 46.4, 4.4, 33, 5.2, 13.2, 1, '#e4e8ea'); // light bar base
    const q = P(gx, gy, 52.5, 11, 33);
    faceLabel(ctx, q.x, q.y, 'x', 0, -1.5, 0, 3, unit, '#ffffff', null);
    drum3(ctx, gx, gy, 44, 17.5, 33, 0.7, 6, '#d9ae52', undefined, undefined, '#f2d489'); // siren
  };
  return carRig(58, 22, (ctx, gx, gy, f) => {
    const lamp = (j: number, on: boolean, c: string) => {
      B(ctx, gx, gy, 47, j, 34, 4, 5.2, 3, { top: on ? shade(c, 1.5) : shade(c, 0.9), left: shade(c, on ? 1.1 : 0.62), right: shade(c, on ? 1.35 : 0.75) });
      if (on) paintX(ctx, gx, gy, 51, j + 1, j + 4.2, 35, 36.2, () => '#ffffff');
    };
    lamp(5, f === 0, '#2f86e8');
    B(ctx, gx, gy, 47, 10.2, 34, 4, 1.6, 2.5, '#dfe5e8');
    lamp(11.8, f === 1, '#2f86e8');
    for (const j of [2.4, 17.4]) paintX(ctx, gx, gy, 58, j, j + 2.2, 13.6, 14.8, () => (f ? '#ffcf5a' : '#c77f1e'));
  }, { frames: 2, fps: 3, base });
}
