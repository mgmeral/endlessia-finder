/** Street furniture that stands in front of nearly every landmark: the park bench and the vendor carts. */
import type { IsoItem } from '../../shared/world/iso/types';
import { tr } from '../assets/procedural/font';
import { h2, px, shade, type BoxStyle, type C2 } from './raster';
import { drum3, paintX, paintY } from './fine';
import { B, P, ball, canopy, cup, faceLabel, far, mat, rig, rod, steam, top, wheelY, type Draw, type Params, type Sprite } from './furniture-kit';

const officeRig = rig(72, 6);
const streetRig = rig(120, 8);

/** Park bench: bolted timber slats for seat and back on cast-iron frames with armrests. */
export function bench(p: Params, alongY: boolean): Sprite {
  const col = String(p.c ?? '#8b5e3c');
  const iron = '#3a4248';
  return officeRig(alongY ? 7 : 20, alongY ? 20 : 7, (ctx, gx, gy) => {
    // u runs along the bench, v from its back to its front
    const S = (u: number, v: number, z: number, len: number, dep: number, h: number, st: BoxStyle | string) =>
      alongY ? B(ctx, gx, gy, v, u, z, dep, len, h, st) : B(ctx, gx, gy, u, v, z, len, dep, h, st);
    const slat = (n: number): BoxStyle => {
      const c = shade(col, 0.94 + (h2(n, 4) % 4) * 0.05);
      return { top: shade(c, 1.16), left: shade(c, 0.78), right: shade(c, 0.98) };
    };
    const bolts = (v: number, z: number) => {
      for (const u of [1.4, 9.9, 18.4]) {
        const q = alongY ? P(gx, gy, v, u, z) : P(gx, gy, u, v, z);
        px(ctx, q.x - 0.5, q.y - 0.5, 1, 0.5, '#c3cbd0');
      }
    };
    const frames = [1, 9.5, 18];
    top(ctx, gx, gy, 0.5, 0.5, 0, alongY ? 6 : 19, alongY ? 19 : 6, () => 'rgba(20,16,20,0.28)');
    for (const u of frames) {
      S(u, 0.25, 0, 0.9, 1, 1, iron); // back foot and the post that carries the back
      S(u, 0.5, 1, 0.9, 0.6, 18, mat(iron, 1.3));
    }
    [10.5, 13.5, 16.5].forEach((z, n) => {
      S(0, 1.1 - n * 0.15, z, 20, 0.6, 2.2, slat(n + 5)); // back slats, leaning a little
      bolts(1.7 - n * 0.15, z + 1.4);
    });
    for (const u of frames) {
      S(u, 1.2, 5.5, 0.9, 5, 1, iron); // seat bearer and the splayed front leg
      S(u, 5.3, 1, 0.9, 0.7, 5, mat(iron, 1.3));
      S(u, 5.2, 0, 0.9, 1.3, 1, mat(iron, 1.3));
    }
    [1.7, 3.1, 4.5, 5.9].forEach((v, n) => {
      S(0, v, 6.5, 20, 1.1, 1.5, slat(n));
      bolts(v + 0.55, 8);
    });
    for (const u of [frames[0], frames[2]]) {
      S(u, 5.6, 8, 0.9, 0.6, 4, mat(iron, 1.3)); // armrest
      S(u - 0.1, 1, 12, 1.1, 5.4, 0.8, mat(iron, 1.22));
    }
  });
}

/** A sesame ring lying flat, about 5 px across. */
function simit(ctx: C2, x: number, y: number, seed: number) {
  const c = ['#b5702c', '#c07c34', '#a9652a'][seed % 3];
  for (let k = 0; k < 26; k++) {
    const a = (k / 26) * Math.PI * 2;
    const lit = Math.sin(a) < -0.2;
    px(ctx, x + Math.cos(a) * 2.2 - 0.5, y + Math.sin(a) * 1.1 - 0.5, 1, 1, lit ? shade(c, 1.25) : shade(c, 0.86));
    if (h2(k, seed) % 3 === 0) px(ctx, x + Math.cos(a) * 2.2, y + Math.sin(a) * 1.1 - 0.5, 0.5, 0.5, '#f6e7c0');
  }
}

/** Vendor cart: 0 simit case, 1 grilled corn, 2 ice cream, 3 roast chestnuts. */
export function vendorCart(it: IsoItem): Sprite {
  const kind = Number(it.p.kind ?? 0) % 4;
  const v = Number(it.p.v ?? 0);
  const col = String(it.p.c ?? '#c0392b');
  const cream = '#f6ecd6';
  const gold = '#d9ae52';
  const steel = '#b4bec4';
  const name = [[tr('SİMİT', 'SIMIT')], [tr('MISIR', 'CORN')], [tr('DONDURMA', 'ICE CREAM'), 'GELATO'], [tr('KESTANE', 'CHESTNUT'), 'ROAST']][kind];
  const Z = 17; // the worktop

  const base: Draw = (ctx, gx, gy) => {
    top(ctx, gx, gy, 0.5, 0.5, 0, 19, 9.5, () => 'rgba(20,16,20,0.3)');
    // push bar at the back end, far wheel, prop leg, axle
    for (const j of [1, 8.5]) rod(ctx, P(gx, gy, 0, j, 13), P(gx, gy, -2, j, 16), 1, steel);
    wheelY(ctx, gx, gy, 3.2, 1.2, 5, 0.8, gold, 8);
    B(ctx, gx, gy, 16.5, 1, 0, 0.8, 0.8, 5, '#4a545a');
    B(ctx, gx, gy, 16.5, 8, 0, 0.8, 0.8, 5, '#4a545a');
    // body: painted boards in a cream frame, brass corners
    B(ctx, gx, gy, 0, 0, 5, 20, 10, 11, mat(col));
    const panel = (len: number, light: number) => (u: number, z: number): string | null => {
      if (z < 6 || z > 15.2) return shade(gold, light);
      const edge = Math.min(u, len - u);
      if (edge < 0.5) return shade(gold, light);
      if (edge < 1 || z < 6.8 || z > 14.4) return shade(cream, light);
      return (u * 2) % 3 < 0.25 ? shade(col, light * 0.8) : null;
    };
    paintY(ctx, gx, gy, 10, 0, 20, 5, 16, panel(20, 0.85));
    paintX(ctx, gx, gy, 20, 0, 10, 5, 16, panel(10, 1.02));
    faceLabel(ctx, gx, gy, 'y', 5.4, 10, 14.5, 13.6, name, '#fff8e4', shade(col, 0.68));
    // a painted flower on the short end
    paintX(ctx, gx, gy, 20, 2.5, 7.5, 7.5, 14, (u, z) => {
      const d = far(u, z, 5, 10.7);
      const a = ((Math.atan2(z - 10.7, (u - 5) * 2.45) / (2 * Math.PI) + 1) * 6) % 1;
      return d < 1 ? gold : d < 3 - Math.abs(a - 0.5) * 2 ? cream : null;
    });
    wheelY(ctx, gx, gy, 3.2, 10.8, 5, 0.9, gold, 8);
    // worktop with a lit front edge
    B(ctx, gx, gy, -0.4, -0.4, 16, 20.8, 10.8, 1, { top: '#d3dadd', left: '#98a4aa', right: '#b9c3c8' });

    if (kind === 0) {
      // rings heaped on two trays inside a brass-framed glass case, under a small painted roof
      B(ctx, gx, gy, 1.5, 1, Z, 17, 0.4, 11, { top: gold, left: '#8a6a4a', right: gold });
      for (let row = 0; row < 3; row++)
        for (let n = 0; n < 5; n++) {
          const high = 2 + (h2(n, row, v) % 3) + (row === 0 ? 2 : 0);
          for (let k = 0; k < high; k++) {
            const q = P(gx, gy, 3.3 + n * 3.2, 2.6 + row * 2.4, Z + 0.8 + k * 1.3);
            simit(ctx, q.x + (h2(n, k, row) % 2) * 0.5, q.y, h2(n, k, v));
          }
        }
      paintY(ctx, gx, gy, 9, 1.5, 18.5, Z, Z + 11, (u, z) => (Math.abs(((u + z * 0.35) % 9) - 3) < 0.4 ? 'rgba(255,255,255,0.55)' : 'rgba(214,236,244,0.16)'));
      paintX(ctx, gx, gy, 18.5, 1, 9, Z, Z + 11, (u, z) => (Math.abs(((u + z * 0.35) % 7) - 3) < 0.4 ? 'rgba(255,255,255,0.6)' : 'rgba(228,244,250,0.3)'));
      for (const [i, j] of [[1.2, 8.6], [9.7, 8.6], [18.2, 0.8], [18.2, 8.6]]) B(ctx, gx, gy, i, j, Z, 0.5, 0.5, 11, mat(gold));
      B(ctx, gx, gy, 0.5, 0, Z + 11, 19, 10, 1, mat(gold));
      B(ctx, gx, gy, 0, -0.5, Z + 12, 20, 11, 2.5, mat(col, 1.12));
      B(ctx, gx, gy, 1.5, 1, Z + 14.5, 17, 8, 1.5, mat(col, 1.2));
      const hem = (u: number, z: number) => (z - Z - 12 > Math.abs(((u + 0.5) % 2) - 1) * 1.4 ? null : cream);
      paintY(ctx, gx, gy, 10.5, 0, 20, Z + 11.5, Z + 13.5, hem);
      paintX(ctx, gx, gy, 20, -0.5, 10.5, Z + 11.5, Z + 13.5, hem);
    } else if (kind === 1) {
      // a cauldron of boiling cobs at one end, a charcoal grill at the other
      drum3(ctx, gx, gy, 4.2, 5, Z, 2.9, 7, '#a9b4ba', (_, z) => (z > 6 ? '#dbe2e5' : null), undefined, '#e8d28a');
      for (let k = 0; k < 6; k++) {
        const q = P(gx, gy, 2.8 + (k % 3) * 1.4, 4 + Math.floor(k / 3) * 1.8, Z + 7.5);
        ball(ctx, q.x, q.y, 2, 1, '#f0c22e');
      }
      B(ctx, gx, gy, 8.5, 1, Z, 10.5, 8, 3, { top: '#2b2624', left: '#3c4348', right: '#525b61' });
      top(ctx, gx, gy, 9, 1.5, Z + 3, 9.5, 7, (u, w) => {
        const n = h2(Math.floor(u * 2), Math.floor(w * 2), v) % 9;
        return n < 2 ? '#ff7a2e' : n === 2 ? '#ffc04d' : n < 5 ? '#5a2a1e' : '#2b2624';
      });
      for (let n = 0; n < 5; n++) {
        for (let t = 0; t < 5.5; t += 0.25) {
          // cob lying across the coals: rows of kernels, charred here and there, husk at the end
          const q = P(gx, gy, 10 + n * 1.9, 2 + t, Z + 5);
          const husk = t > 4.2;
          const w = husk ? 1 : 1.5;
          const c = husk ? (t > 5 ? '#9cbf62' : '#6f9a3e') : h2(n, Math.floor(t * 4), v) % 7 === 0 ? '#8a5a1e' : Math.floor(t * 4) % 2 ? '#f3c630' : '#dca51f';
          px(ctx, q.x - w, q.y - 1, w * 2, 1.5, c);
          if (!husk) px(ctx, q.x, q.y - 1, 1, 0.5, '#ffe58a');
        }
      }
      for (let k = 0; k < 9; k++) {
        const a = P(gx, gy, 9.3 + k * 1.15, 8.6, Z + 3.5);
        px(ctx, a.x, a.y, 0.5, 1.5, '#8b969d');
      }
    } else if (kind === 2) {
      // steel tubs with a scoop heap each, cones in a rack, a jar of sprinkles
      const F = ['#f7a8c4', '#fbf0cf', '#8d5a3c', '#b9e3b0', '#c9b6ee', '#f6c667'];
      B(ctx, gx, gy, 1, 1, Z, 13, 8, 1.5, mat(steel, 1.15));
      for (let n = 0; n < 6; n++) {
        const i = 3 + (n % 3) * 4.2;
        const j = 3 + Math.floor(n / 3) * 4;
        drum3(ctx, gx, gy, i, j, Z + 1.5, 1.7, 1, '#cdd5d9', undefined, undefined, '#7c878d');
        const q = P(gx, gy, i, j, Z + 2.5);
        ball(ctx, q.x, q.y - 0.5, 3.6, 2.4, F[(n + v) % 6], (nx, ny) => (Math.sin(nx * 6 + ny * 4) > 0.75 ? shade(F[(n + v) % 6], 0.9) : null));
      }
      for (let n = 0; n < 3; n++) {
        const q = P(gx, gy, 16.8, 2.5 + n * 2.6, Z);
        for (let k = 0; k < 9; k++) px(ctx, q.x - (k < 5 ? 1 : 1.5), q.y - 1 - k, k < 5 ? 2 : 3, 1, k > 6 ? '#e8b878' : k % 2 ? '#c98a45' : '#dda257');
      }
    } else {
      // round iron pan of chestnuts over the coals, scoop, paper cones and a pan scale
      drum3(ctx, gx, gy, 6.5, 5, Z, 4, 3, '#3b4146', (az, z) => (z > 0.5 && z < 2 && (az * 20) % 1 < 0.45 ? '#ff8a3a' : null), undefined, '#2a2523');
      drum3(ctx, gx, gy, 6.5, 5, Z + 3, 4.4, 1, '#565f65', undefined, undefined, '#322c29');
      for (let k = 0; k < 46; k++) {
        const a = k * 2.4;
        const r = Math.sqrt(k / 46) * 3.7;
        const q = P(gx, gy, 6.5 + Math.cos(a) * r, 5 + Math.sin(a) * r, Z + 4.3 + (1 - r / 3.7) * 1.4);
        ball(ctx, q.x, q.y, 1.2, 0.9, h2(k, v) % 4 ? '#6d3a22' : '#82492b');
        if (h2(k, 9) % 3 === 0) px(ctx, q.x - 0.5, q.y - 0.5, 1, 0.5, '#f0cf96');
      }
      B(ctx, gx, gy, 12, 1.5, Z, 6.5, 7, 1, mat('#a8764a'));
      for (let n = 0; n < 5; n++) {
        const q = P(gx, gy, 13 + (n % 3) * 2, 3 + Math.floor(n / 3) * 2.6, Z + 1);
        for (let k = 0; k < 6; k++) px(ctx, q.x - 0.5 - k * 0.2, q.y - 1 - k, 1 + k * 0.4, 1, k % 3 === 1 ? '#cfc8b8' : '#f3ecdc');
        ball(ctx, q.x, q.y - 6.5, 1.6, 1, '#6d3a22');
      }
      cup(ctx, gx, gy, 17, 7.2, Z + 1, '#c0392b', '#8a3a1a');
    }
  };
  return streetRig(20, 10, (ctx, gx, gy, f) => {
    if (kind === 1) {
      const a = P(gx, gy, 4, 5, Z + 9);
      steam(ctx, a.x, a.y, f, 3);
      const b = P(gx, gy, 14, 5, Z + 6);
      steam(ctx, b.x, b.y, f + 1, 2);
    } else if (kind === 3) {
      const a = P(gx, gy, 6.5, 5, Z + 6);
      steam(ctx, a.x, a.y, f, 3);
    }
    if (kind === 1 || kind === 2) {
      const at = kind === 1 ? 8 : 15.2;
      const j = kind === 1 ? 0.8 : 5;
      B(ctx, gx, gy, at - 0.35, j - 0.35, Z, 0.7, 0.7, 34, '#dfe5e8');
      canopy(ctx, gx, gy, at, j, Z + 31, 8.5, 9, kind === 1 ? '#e9b52c' : col, '#fbf7ee', 10);
      const q = P(gx, gy, at, j, Z + 41);
      ball(ctx, q.x, q.y - 0.5, 1, 1, gold);
    }
  }, { frames: 3, fps: 3, base });
}
