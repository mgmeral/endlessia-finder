/**
 * Stairs, walls, fields, windmills, fountains and three towns with their own shape (Aït Benhaddou,
 * the Amalfi coast, Valletta). Same scene helpers as urban-street.ts.
 */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { h2 } from '../raster';
import {
  turf,
  LEFT, RIGHT, ashlar, front, letters, masonry, noise, pick, plain, planks, plaster, rocky, rubble, scene, shade, strata, tiles,
  type Brush, type Paint, type V3,
} from './urban-kit';
import { asphalt, block, setts, terrace } from './urban-street';

const CLOTH = ['#b8443a', '#3a78a8', '#4a8a58', '#d99a3a', '#7d5a94', '#3a4048', '#e4e2dc', '#c06a34'];
const WHITE = '#f4f1e8';

// ---------------------------------------------------------------- stairs

const STAIRS: Record<string, () => LandmarkSprite> = {
  selaron: () =>
    scene(100, 80, 2, 2, (g) => {
      const zj = (j: number) => Math.max(0, 88 * (1 - (j - 2) / 72));
      const side = (i: number, w: number, s: number) => {
        for (let k = 0; k < 5; k++) block(g, { i, j: 1 + k * 15.2, w, d: 14.6, z: zj(16 + k * 15.2), h: 24 + (h2(k, s) % 9), wall: pick(['#d9b860', '#8fb0bc', '#cf8f80', '#b8c49c', '#d8a070', '#e4dcc8'], k * 2 + s), win: { h: 6.5, w: 0.55, pitch: 3, floor: 10, shutter: k % 2 ? '#4a7a64' : '#5a7a94' }, iron: '#3a3a3a', roof: k % 3 === 1 ? 'flat' : 'pitch', roofC: '#a5603f', seed: k * 5 + s });
      };
      side(6, 27, 1);
      const TILE = ['#c0342c', '#c0342c', '#d8a82c', '#2f8a5a', '#2f6ab0', '#f0ead8', '#c0342c', '#e0c040'];
      const mosaic = (k: number, s: number): Paint => (u, v) => {
        const a = Math.floor(u / 0.9);
        const b = Math.floor(v / 1.8);
        if (u / 0.9 - a < 0.16 || v / 1.8 - b < 0.18) return shade('#d8c8b0', k * 0.8);
        const n = h2(a, b, s);
        const c = pick(TILE, n % 8);
        return shade(Math.abs(u / 0.9 - a - 0.58) < 0.16 && n % 3 === 0 ? '#f4eeda' : c, k);
      };
      const N = 36;
      for (let k = 0; k < N; k++) {
        const j = 4 + k * 2;
        const h = 88 - k * 2.4;
        g.solid(36, j, 0, 5, 2, h + 7, { top: '#c0342c', left: mosaic(0.8, k), right: mosaic(1, k + 40) });
        g.solid(41, j, 0, 20, 2, h, { top: (u) => (k % 9 === 4 ? '#d8b040' : Math.abs(u - 51) < 0.6 ? '#d8a82c' : '#b83a30'), left: (u, v) => (v > h - 2.6 ? mosaic(0.92, k + 7)(u, v) : '#7a231c'), right: '#a8302a' });
        g.solid(61, j, 0, 5, 2, h + 7, { top: '#2f8a5a', left: mosaic(0.8, k + 90), right: mosaic(1, 91) });
        if (k % 9 === 6) for (let q = 0; q < 2; q++) g.person(44 + q * 9 + (k % 4), j + 1, h, pick(CLOTH, k + q));
      }
      side(68, 26, 3);
      for (let k = 0; k < 5; k++) for (const i of [38, 63]) g.tree(i, 10 + k * 14, zj(10 + k * 14) + 9, 3, k % 2 ? '#4f8a40' : '#6a9a4a');
      g.floor(0, 76, 0.2, 100, 4, setts('#8a8378'));
    }, (g, f) => g.crowd(34, 76, 34, 3, 7, 62, 0.2, f)),
  ghats: () =>
    scene(100, 80, 2, 2, (g) => {
      // palaces and shikharas above the steps
      g.solid(0, 0, 0, 100, 22, 38, { top: '#c0a078', left: rubble('#8f7452', 3), right: rubble('#b0906a', 4) });
      terrace(g, 0, 100, 13, 5, 77, (i, w, hv) => ({ i, j: 1, w, d: 16, z: 38, h: 23 + (hv % 24), wall: pick(['#d09a62', '#c07f58', '#dcb880', '#b87052', '#d8a890', '#e0cfa8'], hv), win: { arch: true, h: 7, w: 0.5, pitch: 2.6, floor: 11, glass: '#4a3024', frame: '#ecd8ac', sill: 2 }, cornice: '#ecd8ac', band: '#e0c490', roof: 'flat', bare: true, seed: hv % 97 }));
      for (const [i, j, h, c] of [[14, 15, 46, '#b0503a'], [52, 14, 56, '#c89a5a'], [84, 15, 42, '#d8c8a8']] as [number, number, number, string][]) {
        g.solid(i - 4, j - 2, 38, 9, 8, 14, { top: c, left: front({ wall: ashlar(shade(c, LEFT), 3, 3, 1.6), u0: i - 4, u1: i + 5, z0: 38, z1: 52, door: { u: i + 0.5, w: 1.2, h: 9, c: '#3a2418', arch: true, surround: shade(c, 1.2) }, pitch: 30 }), right: ashlar(shade(c, RIGHT), 4, 3, 1.6) });
        g.turn(i + 0.5, j + 2, 52, h, (v) => 3.6 * Math.cos((v / h) * 1.42) ** 0.75, c, (az, v) => ((az * 16) % 1 < 0.22 ? shade(c, 0.76) : v % 3 < 0.7 ? shade(c, 0.86) : null));
        g.turn(i + 0.5, j + 2, 52 + h * 0.96, 4, (v) => 1.7 * Math.sqrt(Math.max(0, 1 - ((v - 2) / 2) ** 2)), shade(c, 1.1));
        g.dot(i + 0.5, j + 2, 56 + h, 0, -5, 1, 6, '#d8aa3c');
        g.dot(i + 0.5, j + 2, 61 + h, 1, 0, 6, 3, '#e07a2c');
      }
      for (let k = 0; k < 19; k++) {
        const h = 38 - k * 1.95;
        g.solid(0, 22 + k * 1.9, 0, 100, 1.9, h, { top: (u) => (h2(Math.floor(u / 3), k, 3) % 5 ? '#c9ab80' : '#b8976c'), left: (u, v) => (v < 9 ? '#8a7a58' : k % 6 === 5 ? '#b04a34' : h2(Math.floor(u / 3), k, 5) % 4 ? '#96784f' : '#a38558'), right: ashlar('#b89a70', 3, 2, 1.5) });
      }
      // octagonal bastions between the flights
      for (const i of [26, 72]) {
        g.turn(i, 52, 0, 21, () => 5, '#bfa074', (_a, v) => (v % 3 < 0.5 ? '#a3855a' : null), '#cfb286');
        g.turn(i, 52, 21, 9, () => 1.6, '#b0503a', (az, v) => ((az * 6) % 1 < 0.35 && v < 7 ? '#3a2418' : null));
        g.turn(i, 52, 30, 9, (v) => 2.2 * (1 - v / 9), '#c07048');
      }
      for (let k = 0; k < 9; k++) {
        const i = 6 + ((k * 23) % 90);
        const j = 30 + (k % 4) * 6;
        const z = 38 - ((j - 22) / 1.9) * 1.95;
        g.rod([i, j, z], [i, j, z + 12], '#6a4e34', 0.5);
        for (let y = 0; y < 4; y += 0.5) g.dot(i, j, z + 14, -2.4 * y - 0.5, y, 4.8 * y + 1.5, 0.5, y > 3.4 ? '#8a7048' : pick(['#d8b878', '#c9a468', '#d99a4a'], k));
      }
      g.crowd(0, 34, 100, 6, 16, 71, 24, 0);
      g.crowd(0, 45, 100, 8, 24, 72, 10, 0);
    }, (g, f) => {
      g.water(0, 58, 100, 22, f, '#7a8e84');
      for (let k = 0; k < 7; k++) {
        const u = 8 + k * 14;
        g.person(u, 59, -3, pick(['#e0d8c4', '#d9803a', '#c0504a'], k));
      }
      for (let k = 0; k < 5; k++) {
        const i = (k * 21 + f * 1.5 + 4) % 86;
        const j = 63 + ((k * 7) % 13);
        g.hull(i, j, 12, 2.6, 2.2, pick(['#7a5236', '#3f6a8a', '#8a5a3a'], k), { stripe: k % 2 ? '#d8b040' : '#e4dcc8', bow: 0.38, deck: '#8a6a48' });
        for (let q = 0; q < 3; q++) g.person(i + 3 + q * 2.4, j, 1.8, pick(CLOTH, k * 2 + q));
        g.rod([i + 2, j + 1, 3.5], [i + 0.5, j + 4, 0], '#8a6a44', 0.5);
      }
      for (let k = 0; k < 16; k++) {
        // offerings drifting on leaves
        const n = h2(k, 83);
        const i = 3 + (n % 94);
        const j = 60 + ((n >>> 8) % 18);
        g.dot(i, j, 0, -1.5, 0, 3, 1, '#4f7a3a');
        g.dot(i, j, 0, 0, -1.5, 0.5, 1.5, (k + f) % 3 ? '#ffc44a' : '#ff9a3a');
      }
      for (const i of [18, 48, 80]) {
        // the evening fires on their brass stands
        g.rod([i, 56, 2], [i, 56, 9], '#b88a3a', 1);
        g.dot(i, 56, 9, -1.5, -0.5, 4, 1, '#d8aa4c');
        for (let y = 0; y < 5; y += 0.5) g.dot(i, 56, 9.5 + y, Math.sin(y * 1.3 + f * 2) * 0.6 - (2 - y * 0.3) / 2 + 0.5, 0, 2 - y * 0.3, 0.5, y < 2 ? '#ffe07a' : '#f0902c');
      }
    }),
  spanish: () =>
    scene(100, 80, 2, 2, (g) => {
      const tr = '#e4d6ba';
      // the terrace, then Trinità dei Monti with its two bell towers
      g.solid(0, 0, 0, 100, 30, 46, { top: setts('#b5aa96'), left: ashlar(shade(tr, LEFT), 3), right: ashlar(shade(tr, RIGHT), 4) });
      const ch = '#ecdfc6';
      g.solid(30, 3, 46, 40, 17, 38, { top: '#a5907a', left: front({ wall: plaster(shade(ch, 0.82), 3), u0: 30, u1: 70, z0: 46, z1: 84, h: 9, w: 0.8, arch: true, pitch: 7, floor: 17, sill: 5, frame: '#d8c8a8', glass: '#5a5248', cornice: '#d8c8a8', band: '#d8c8a8', door: { u: 50, w: 1.8, h: 14, c: '#5a4030', arch: true, surround: '#d8c8a8' } }), right: plaster(ch, 4) });
      g.gableX(30, 3, 84, 40, 17, 6, '#b0683f', { gable: plaster(ch, 4) });
      for (const i of [30, 61]) {
        const f = (u0: number, k: number): Paint => (u, v) => {
          const x = Math.abs(u - u0 - 4.5);
          if (v > 108.4 || Math.abs(v - 90) < 0.6 || x > 3.8) return shade('#f2e8d2', k);
          if (v > 93 && v < 105 - x * x * 0.8 && x < 1.6) return v < 95 ? shade('#d8c8a8', k) : '#4a4034';
          return plaster(shade(ch, k), 5)(u, v);
        };
        g.solid(i, 11, 84, 9, 9, 26, { top: ch, left: f(i, 0.84), right: f(11, 1) });
        g.solid(i - 0.4, 10.6, 110, 9.8, 9.8, 1.4, plain('#f2e8d2'));
        g.turn(i + 4.5, 15.5, 111.4, 6, () => 3, ch, (az, v) => ((az * 8) % 1 < 0.4 && v < 5 ? '#5a5248' : null));
        g.dome(i + 4.5, 15.5, 117.4, 3.4, 9, '#8f9490', { ribs: 8 });
        g.dot(i + 4.5, 15.5, 126, 0, -5, 0.5, 6, '#6a5a3a');
        g.dot(i + 4.5, 15.5, 126, -1, -3.5, 2.5, 0.5, '#6a5a3a');
        if (i === 30) g.clockOn('y', 20, 34.5, 87, 2.4);
      }
      // the Sallustian obelisk
      g.solid(47.6, 23, 46, 5, 5, 7, masonry('#d8ccb0', 3, 3, 1.6));
      g.spire(48.6, 24, 53, 3, 42, (u, v) => (h2(Math.floor(u * 3), Math.floor(v / 1.5), 4) % 4 === 0 ? '#8f6f5c' : '#a8846e'), (u, v) => (h2(Math.floor(u * 3), Math.floor(v / 1.5), 5) % 4 === 0 ? '#b8917a' : '#cfa88e'), 1.5);
      // balustrade
      g.wallY(30, 0, 100, 46, 50.5, (u, v) => (v > 49.4 || v < 46.8 || u % 0.9 < 0.4 ? '#cdbf9f' : null));
      block(g, { i: 0, j: 30, w: 13, d: 44, h: 48, wall: '#c98a5a', win: { h: 7, w: 0.6, pitch: 3.4, floor: 11, shutter: '#5a6a4a' }, cornice: '#ecdfc6', roof: 'pitch', roofC: '#b0683f', seed: 4, ground: 11 });
      // three flights that widen, split round a landing and gather again
      const half = (j: number) => (j < 40 ? 15 + (j - 30) * 1.1 : j < 52 ? 26 - (j - 40) * 0.6 : 19 + (j - 52) * 0.8);
      for (let k = 0; k < 24; k++) {
        const j = 30 + k * 1.85;
        const h = k < 8 ? 45 - k * 2 : k < 10 ? 29 : k < 17 ? 29 - (k - 9) * 2 : k < 18 ? 13 : 13 - (k - 17) * 1.9;
        const w = half(j);
        g.solid(50 - w - 3, j, 0, 3, 1.85, h + 4, { top: '#efe4ca', left: ashlar('#b8a98a', 3, 3, 1.6), right: '#d8caa8' });
        g.solid(50 - w, j, 0, 2 * w, 1.85, h, { top: (u) => (h2(Math.floor(u / 2), k, 3) % 6 ? '#e6dabd' : '#d8caa8'), left: '#a8987a', right: '#d0c19e' });
        g.solid(50 + w, j, 0, 3, 1.85, h + 4, { top: '#efe4ca', left: ashlar('#b8a98a', 3, 3, 1.6), right: ashlar('#dccfae', 4, 3, 1.6) });
        // spring azaleas banked down the flights
        if (k % 2 === 0 && k > 1) for (const s of [-0.62, 0.62]) for (let q = 0; q < 3; q++) g.tree(50 + s * w + q * 1.2 - 1.2, j + 1, h, 1.8, pick(['#d0588f', '#e08ab0', '#5f8a48', '#c9487f'], k + q));
        if (k % 3 === 0) for (let q = 0; q < 5; q++) if (h2(q, k) % 3) g.person(50 - w * 0.45 + q * w * 0.22, j + 1, h - 1.5, pick(CLOTH, q * 3 + k));
      }
      block(g, { i: 84, j: 32, w: 16, d: 42, h: 46, wall: '#d8a878', win: { h: 7, w: 0.6, pitch: 3.4, floor: 11, shutter: '#6a5a44' }, cornice: '#ecdfc6', roof: 'pitch', roofC: '#a8603c', seed: 5, ground: 11 });
      g.floor(13, 74.4, 0.2, 71, 5.6, setts('#7d776d', 1, 0.8));
    }, (g, f) => {
      // Bernini's half-sunken boat
      const at: V3 = [50, 77, 0];
      g.turn(50, 77, 0, 1.6, () => 5.4, '#d8ccb0', undefined, '#63b0c4');
      for (let x = -9; x <= 9; x += 0.5) g.dot(...at, x, -4.5 - (x / 9) ** 2 * 3 + x * 0.14, 0.5, 4.5 + (x / 9) ** 2 * 1.5, Math.abs(x) > 7 ? '#cabd9d' : x > 0 ? '#e4d8bc' : '#c4b696');
      for (let y = 0; y < 6; y += 0.5) g.dot(...at, 0, -5 - y, 1, 0.5, (y * 2 + f) % 3 < 1 ? '#a8dcec' : '#ffffff');
      for (const s of [-1, 1]) for (let q = 0; q < 1; q += 0.08) g.dot(...at, s * q * 7, -4 - Math.sin(q * Math.PI) * 3 + q * 3 + ((f + Math.round(q * 12)) % 2) * 0.5, 0.5, 1, '#e4f4fa');
      g.crowd(16, 75, 66, 4, 12, 82, 0.2, f);
    }),
};
export const stairs = (p: Params): LandmarkSprite => (STAIRS[String(p.style ?? '')] ?? STAIRS.spanish)();

// ---------------------------------------------------------------- walls

const WALLS: Record<string, () => LandmarkSprite> = {
  wailing: () =>
    scene(116, 24, 2, 2, (g) => {
      const c = '#d8c498';
      // the Dome of the Rock on its platform: tiled octagon, drum, gilded dome
      const ci = 66;
      const cj = -16;
      const oct = (az: number) => (az * 8 + 0.5) % 1;
      g.turn(ci, cj, 58, 24, () => 13, '#5f8fb8', (az, v) => {
        const s = oct(az);
        const x = Math.abs(((s * 5) % 1) - 0.5);
        if (v < 9) return x > 0.42 || v < 1 ? '#e8e2d4' : '#cfd4d4';
        if (v > 22) return '#e8dcb0';
        if (v > 18.5) return (Math.floor(az * 260) + Math.floor(v)) % 3 ? '#2a5a94' : '#e8e4d0';
        if (x < 0.24 && v > 10 && v < 17 - x * x * 30) return x < 0.16 ? '#24405e' : '#e4d8a8';
        return (Math.floor(az * 200) + Math.floor(v)) % 3 === 0 ? '#3a78ac' : (Math.floor(az * 200) + Math.floor(v)) % 3 === 1 ? '#68a49c' : '#4a86b4';
      }, '#8f938c');
      for (let k = 0; k < 8; k++) {
        const an = ((k + 0.5) / 8) * 2 * Math.PI;
        g.rod([ci + Math.cos(an) * 13, cj + Math.sin(an) * 13, 82], [ci + Math.cos(an) * 6.6, cj + Math.sin(an) * 6.6, 84], '#7a7e78', 0.5);
      }
      g.turn(ci, cj, 82, 10, () => 6.6, '#4a86b4', (az, v) => ((az * 16) % 1 < 0.4 && v > 2 && v < 8 ? '#24405e' : v > 8.6 ? '#e4c860' : (Math.floor(az * 120) + Math.floor(v)) % 3 === 0 ? '#8fc0c0' : null));
      g.dome(ci, cj, 92, 7, 19, '#dba92c', { ribs: 28 });
      g.dot(ci, cj, 111, 0, -5, 0.5, 6, '#e8c050');
      for (const [i, h] of [[34, 22], [92, 20]]) for (let k = 0; k < 5; k++) g.cypress(i + k * 3.4, -10 + (k % 2) * 3, 52, h + (k % 3) * 3, '#34603a');
      // Herodian blocks with drafted margins below, smaller Umayyad and Ottoman courses above
      const wall: Paint = (u, v) => {
        const big = v < 44;
        const ch = big ? 7.4 : v < 60 ? 4.6 : 2.6;
        const v0 = big ? v : v < 60 ? v - 44 : v - 60;
        const r = Math.floor(v0 / ch) + (big ? 0 : v < 60 ? 20 : 40);
        const zz = v0 % ch;
        const len = (big ? 7 : v < 60 ? 4 : 2.2) * (0.75 + (h2(r, 5) % 5) * 0.12);
        const s = u / len + (r % 2) * 0.5;
        const k = Math.floor(s);
        const x = (s - k) * len;
        const n = h2(k, r, 7);
        const base = shade(c, LEFT + 0.03);
        if (zz < 0.6 || x < 0.25) return shade(base, 0.66);
        if (big && (zz < 1.3 || zz > ch - 0.9 || x < 0.6 || x > len - 0.35)) return shade(base, 1.1);
        const m = noise(u / 2, v / 3, 4);
        return shade(base, [0.9, 0.97, 1.02, 1.07, 0.94][n % 5] * (m > 0.6 ? 0.92 : 1));
      };
      g.solid(0, 2, 0, 116, 8, 72, { top: shade(c, 1.05), left: wall, right: ashlar(shade(c, RIGHT), 6, 5, 2.4) });
      // caper bushes in the joints
      for (let k = 0; k < 15; k++) {
        const n = h2(k, 91);
        const u = 4 + (n % 108);
        const z = 24 + ((n >>> 8) % 40);
        for (let q = 0; q < 16; q++) g.dot(u, 10.1, z, -2.5 + (h2(q, k) % 11) * 0.5, -1.5 + (h2(q, k, 2) % 9) * 0.5, 1, 1, pick(['#5a7a42', '#6f8f50', '#48653a'], q));
      }
      g.floor(0, 10, 0.2, 116, 14, setts('#d0c2a2', 3, 2.4));
      // the partition, tables with books, notes in the lowest joints
      g.wallX(78, 11, 24, 0.2, 9, (u, v) => (v > 8 || (u * 2) % 1.5 < 0.5 ? '#8a7a5c' : '#c9b98c'));
      for (let k = 0; k < 60; k++) g.dot(2 + (h2(k, 7) % 112), 10.1, 7.6 + (k % 2) * 7.4, 0, 0, 1, 0.5, '#f4f0e4');
      for (const i of [20, 48, 92]) g.solid(i, 15, 0.2, 5, 2.4, 5, { top: (u) => (Math.floor(u * 1.5) % 2 ? '#7a2a24' : '#e8e0cc'), left: '#5a4634', right: '#7a6248' });
    }, (g, f) => {
      for (let k = 0; k < 30; k++) {
        const n = h2(k, 93);
        const i = 2 + ((k * 3.8) % 112);
        const near = k % 3 !== 0;
        const j = near ? 11.4 : 14 + (n % 8);
        const bow = (k + f) % 2 ? 0.5 : 0;
        const women = i > 78;
        const c = women ? pick(['#6a5a7a', '#8a5a5a', '#4a6a7a', '#b09a7a'], k) : k % 4 === 0 ? '#ece8dc' : '#1e2024';
        g.dot(i, j, 0.2, -1.5, -8, 3.5, 8, shade(c, 0.86));
        g.dot(i, j, 0.2, 0.5, -8, 1.5, 8, c);
        if (k % 4 === 0 && !women) for (const y of [-3, -2]) g.dot(i, j, 0.2, -1.5, y, 3.5, 0.5, '#3a4a6a');
        g.dot(i, j, 0.2, -1 - bow, -10.5, 2.5, 2.5, women ? pick(['#d8c8a8', '#7a8a9a', '#a86a6a'], k) : '#d8a880');
        if (!women) {
          if (k % 2) {
            g.dot(i, j, 0.2, -2.5 - bow, -11, 5, 0.5, '#141518');
            g.dot(i, j, 0.2, -1 - bow, -12.5, 2.5, 1.5, '#1c1d21');
          } else g.dot(i, j, 0.2, -1 - bow, -11, 2.5, 1, '#f0ece0');
        }
      }
    }),
  dmz: () =>
    scene(116, 24, 2, 2, (g) => {
      // Panmungak across the line: grey stone, tall columns, glazed upper floor
      const s = '#b9b4a8';
      for (let k = 0; k < 6; k++) g.solid(26, -8 + k * 1.2, 0, 64, 1.2, 7 - k * 1.2, plain('#c4beb0'));
      g.solid(24, -30, 0, 68, 22, 40, { top: '#a8a498', left: (u, v) => {
        const x = (u - 24) % 5.6;
        if (v > 34 || v < 7) return ashlar(shade(s, LEFT), 3, 3, 2)(u, v);
        if (x < 1.5) return x < 0.4 ? shade(s, 0.95) : x > 1.1 ? shade(s, 0.62) : shade(s, 0.82);
        return Math.abs(v - 21) < 1.2 ? shade(s, 0.7) : (x - 1.5) % 1.4 < 0.2 ? '#8a8a84' : v > 21 ? '#56666e' : '#434e56';
      }, right: front({ wall: ashlar(shade(s, RIGHT), 4, 3, 2), u0: -30, u1: -8, z0: 0, z1: 40, h: 9, w: 0.8, pitch: 4.4, floor: 14, glass: '#5a6a72', cornice: '#cfc9bc' }) });
      g.solid(22.6, -31, 40, 70.8, 24.4, 3, plain('#c9c3b5'));
      g.solid(36, -28, 43, 44, 18, 6, plain('#b5b0a4'));
      // gravel, the blue huts and the concrete line
      g.floor(0, 0, 0, 116, 24, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 4 ? '#b0aa9e' : h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 2 ? '#c4beb0' : '#968f83'));
      const hut = (i: number, c: string) => {
        const f = (u0: number, len: number, k: number): Paint => (u, v) => {
          const x = u - u0;
          const n = Math.max(1, Math.floor(len / 4.4));
          const t = (x / len) * n;
          if (v < 2) return shade('#8a8a86', k);
          if (Math.abs((t % 1) - 0.5) < 0.24 && v > 7 && v < 12.5) return Math.abs((t % 1) - 0.5) < 0.03 || Math.abs((t % 1) - 0.5) > 0.21 || v > 12 ? shade('#eef0ee', k) : '#4a5a66';
          return Math.floor(v / 1.5) % 2 ? shade(c, k) : shade(c, k * 0.94);
        };
        g.solid(i, 3, 0, 13, 18, 15, { top: c, left: (u, v) => (Math.abs(u - i - 9.8) < 1.1 && v < 9.5 ? (Math.abs(u - i - 9.8) < 0.9 && v < 9 ? shade(c, 0.5) : '#eef0ee') : f(i, 13, 0.78)(u, v)), right: f(3, 18, 1) });
        g.gableY(i, 3, 15, 13, 18, 5, shade(c, 1.02), { tile: 'metal', over: 0.8, gable: shade(c, 0.76), trim: '#e4e8e8' });
      };
      for (const [i0, i1] of [[0, 12], [25, 32], [45, 50], [63, 68], [81, 88], [101, 116]]) g.solid(i0, 11.5, 0, i1 - i0, 1.4, 1.4, plain('#d8d4c8'));
      hut(12, '#c4c6c0');
      hut(32, '#5a9cc8');
      hut(50, '#5a9cc8');
      hut(68, '#5a9cc8');
      hut(88, '#c4c6c0');
    }, (g, f) => {
      const soldier = (i: number, j: number, c: string, helm: string, turn: number) => {
        g.dot(i, j, 0, -1.5, -6, 1.5, 6, shade(c, 0.7));
        g.dot(i, j, 0, 0.5, -6, 1.5, 6, shade(c, 0.86));
        g.dot(i, j, 0, -2, -12, 4.5, 6.5, c);
        g.dot(i, j, 0, -2, -12, 1.5, 6.5, shade(c, 0.76));
        g.dot(i, j, 0, -2, -7.5, 4.5, 1, '#2a241c');
        g.dot(i, j, 0, -3, -11.5, 1, 4.5, shade(c, 0.7));
        g.dot(i, j, 0, 2.5, -11.5, 1, 4.5, shade(c, 1.1));
        g.dot(i, j, 0, -1 + turn * 0.5, -15, 2.5, 3, '#d8a880');
        g.dot(i, j, 0, -1.5 + turn * 0.5, -16.5, 3.5, 2, helm);
        g.dot(i, j, 0, -0.5 + turn, -14, 1.5, 0.5, '#1c1c1e');
      };
      for (const [i, j] of [[28.6, 21], [47.4, 21], [65.4, 21]]) soldier(i, j, '#5a6448', '#2f3a34', f);
      soldier(108, 8, '#6a6244', '#8a7a4a', -f);
    }),
  graffiti: () =>
    scene(116, 24, 2, 2, (g) => {
      g.floor(0, 0, 0, 116, 8, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#7a9a58' : '#6a8a4a'));
      // slabs 4.6 steps wide with the round pipe on top; murals run across several of them
      const pic = (n: number, s: number, t: number, u: number, v: number): string => {
        const q = Math.floor(u * 2) * 7 + Math.floor(v);
        switch (n) {
          case 0: { // two men kissing: profiles nose to nose on orange sky
            const l = Math.hypot((s - 0.34) * 1.7, t - 0.5);
            const r = Math.hypot((s - 0.66) * 1.7, t - 0.5);
            if (l < 0.33 && s < 0.5) return t > 0.72 - s * 0.2 ? '#8a8680' : Math.abs(t - 0.56) < 0.04 && s < 0.42 ? '#3a3230' : s < 0.24 ? '#a87058' : '#d8a080';
            if (r < 0.33 && s >= 0.5) return t > 0.66 ? '#3a302c' : Math.abs(t - 0.58) < 0.04 && s > 0.58 ? '#2a2422' : s > 0.76 ? '#a86a50' : '#cf9474';
            return t < 0.24 ? '#3a4a5a' : t > 0.8 ? '#d8743a' : '#c9583a';
          }
          case 1: // the Trabant bursting through
            return Math.hypot((s - 0.5) * 2, (t - 0.45) * 1.4) < 0.62 ? (t < 0.3 ? '#2a2c30' : t < 0.52 ? (Math.abs(Math.abs(s - 0.5) - 0.24) < 0.06 ? '#f6eec0' : '#cfe0d8') : t < 0.72 && Math.abs(s - 0.5) < 0.22 ? '#4a6a7a' : '#a8c8c0') : (Math.floor(Math.atan2(t - 0.45, s - 0.5) * 6) & 1) ? '#d8d4c8' : '#b0a89c';
          case 2: // long-headed cartoon faces
            { const k = (s * 4) % 1; const c = ['#e0b030', '#3a9a6a', '#d85a4a', '#4a7ac0'][Math.floor(s * 4) & 3]; return Math.hypot(k - 0.62, (t - 0.62) * 2) < 0.12 ? '#1c1c1e' : Math.hypot(k - 0.62, (t - 0.62) * 2) < 0.24 ? '#f4f0e4' : t < 0.4 && t > 0.33 && k > 0.4 ? '#c0342c' : t > 0.12 && t < 0.92 && k > 0.12 ? c : '#e8d8b0'; }
          case 3: // birds over a blue sea
            return Math.sin(s * 22 + t * 4) > 0.86 && t > 0.5 ? '#ffffff' : t < 0.3 + 0.05 * Math.sin(s * 14) ? '#1f5a94' : t < 0.36 + 0.05 * Math.sin(s * 14) ? '#e8f0f0' : '#6ab0d0';
          case 4: // flag stripes with a star
            return Math.abs(s - 0.5) * 1.2 + Math.abs(t - 0.5) < 0.22 ? '#4a78b8' : t > 0.66 ? '#26282c' : t > 0.33 ? '#c0342c' : '#e0b030';
          default: // tags
            return Math.sin(s * 17 + Math.sin(t * 9) * 2) > 0.3 ? ['#d85a9a', '#3aa0b8', '#e0b030'][q % 3 === 0 ? 1 : 0] : t > 0.75 ? '#e8e2d4' : Math.sin(s * 17 + Math.sin(t * 9) * 2) > 0.1 ? '#1e1e22' : '#cfd8d0';
        }
      };
      const cuts = [0, 27.6, 46, 69, 87.4, 101.2, 116];
      g.solid(0, 8, 0, 116, 2.6, 36, { top: '#c9c4b8', left: (u, v) => {
        if (v < 1.5) return '#7a756a';
        if (u % 4.6 < 0.25) return '#6a665e';
        if (v > 34 || v < 3) return '#b8b3a6';
        let n = 0;
        while (cuts[n + 1] <= u) n++;
        const s = (u - cuts[n]) / (cuts[n + 1] - cuts[n]);
        const t = (v - 3) / 31;
        const c = pic(n, s, t, u, v);
        const w = noise(u / 1.6, v / 5, 9);
        return w > 0.72 ? '#c4bfb2' : w > 0.45 ? shade(c, 0.9) : c;
      }, right: plaster('#c4bfb2', 3) });
      // asbestos-cement pipe along the crest
      for (let q = 0; q < 1.9; q += 0.15) {
        const h = Math.sqrt(Math.max(0, 1 - ((q - 0.95) / 0.95) ** 2)) * 2.4;
        g.rod([0, 8.4 + q, 36 + h], [116, 8.4 + q, 36 + h], q < 0.6 ? '#b5b0a4' : q < 1.3 ? '#d8d4c8' : '#a39e92', 0.5);
      }
      g.wallX(116.4, 8.2, 10.6, 35.6, 39, (u, v) => (Math.hypot((u - 9.4) * 2, v - 37.2) < 1.8 ? (Math.hypot((u - 9.4) * 2, v - 37.2) < 1 ? '#3a3a38' : '#c9c4b8') : null));
      g.floor(0, 10.6, 0.1, 116, 13.4, (u, v) => (v < 17 ? setts('#aaa498', 2, 1.6)(u, v) : h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#76985a' : '#688a4c'));
      for (const i of [18, 60, 98]) {
        g.solid(i, 18, 0.1, 6, 1.6, 2.4, { top: (_u, v) => (v % 0.6 < 0.2 ? '#6a4e38' : '#94704e'), left: '#5a4230', right: '#7a5a40' });
      }
      for (const i of [6, 40, 82, 110]) g.tree(i, 21, 0, 6.5, '#5f8f46');
    }, (g, f) => {
      g.crowd(1, 12, 114, 4, 22, 101, 0.1, f);
      // a cyclist
      const i = 30 + f * 6;
      for (const d of [0, 3]) for (let k = 0; k < 16; k++) g.dot(i + d, 16, 0, Math.cos(k * 0.39) * 2, -2 + Math.sin(k * 0.39) * 2, 0.5, 0.5, '#23262a');
      g.rod([i, 16, 2], [i + 1.6, 16, 5], '#b8443a', 0.5);
      g.rod([i + 1.6, 16, 5], [i + 3, 16, 2], '#b8443a', 0.5);
      g.person(i + 1.2, 16, 3.5, '#3a78a8');
    }),
};
export const wall = (p: Params): LandmarkSprite => (WALLS[String(p.style ?? '')] ?? WALLS.graffiti)();

// ---------------------------------------------------------------- windmills

/** Four (or more) sails turning in the plane of the cap's front; canvas half set over the lattice. */
function rotor(g: Brush, i: number, j: number, z: number, L: number, turn: number, o: { n?: number; cloth: string; wood?: string; jib?: boolean; red?: boolean }) {
  const n = o.n ?? 4;
  const wood = o.wood ?? '#4a382a';
  // the wheel stands across the view: x along the +Y wall direction, drawn as an oblique plane
  const at = (r: number, an: number): [number, number] => {
    const u = Math.cos(an) * r;
    const v = Math.sin(an) * r;
    return [u * 0.94, -v + u * 0.4];
  };
  for (let k = 0; k < n; k++) {
    const an = turn + (k * 2 * Math.PI) / n;
    const dir = at(1, an);
    const per = at(1, an - Math.PI / 2);
    if (o.jib) {
      // Aegean triangular canvas wrapped on radial poles
      const next = at(1, an + (2 * Math.PI) / n);
      for (let r = 0; r < L; r += 0.5) g.dot(i, j, z, dir[0] * r, dir[1] * r, 0.5, 0.5, wood);
      for (let r = L * 0.25; r < L * 0.96; r += 0.5) for (let q = 0; q < (r / L) * 0.52; q += 0.045) g.dot(i, j, z, dir[0] * r * (1 - q) + next[0] * r * q, dir[1] * r * (1 - q) + next[1] * r * q, 1, 1, q < 0.08 ? shade(o.cloth, 0.8) : k % 2 ? o.cloth : shade(o.cloth, 0.94));
      for (let q = 0; q < 1; q += 0.03) g.dot(i, j, z, (dir[0] * (1 - q) + next[0] * q) * L * 0.96, (dir[1] * (1 - q) + next[1] * q) * L * 0.96, 0.5, 0.5, '#8a7a64');
      continue;
    }
    for (let r = 3; r < L; r += 0.5) {
      g.dot(i, j, z, dir[0] * r - 0.5, dir[1] * r - 0.5, 1, 1, wood);
      if (r < L * 0.16) continue;
      for (let w = 0.5; w < 4.6; w += 0.5) {
        const bar = Math.floor(r) % 3 === 0 || w > 4 || Math.abs(w - 2.2) < 0.3;
        const cl = r > L * 0.18 && r < L * 0.94;
        g.dot(i, j, z, dir[0] * r + per[0] * w, dir[1] * r + per[1] * w, 0.5, 0.5, bar ? (cl ? shade(o.cloth, 0.72) : wood) : cl ? (k % 2 ? o.cloth : shade(o.cloth, 0.93)) : wood);
      }
    }
  }
  g.dot(i, j, z, -1.5, -1.5, 3, 3, '#2a2018');
  g.dot(i, j, z, -0.5, -1.5, 1.5, 1.5, '#7a624a');
}
/** Whitewashed tower mill with a conical cap: La Mancha (slate cap) or the Cyclades (thatch). */
function towerMill(g: Brush, i: number, j: number, z: number, cap: string, door: string, r = 5, h = 32) {
  g.floor(i - r, j - r + 1, z + 0.1, 2 * r + 2, 2 * r, (u, v) => (((u - i - 1) / (r + 1)) ** 2 + ((v - j - 0.6) / (r + 0.6)) ** 2 < 1 ? 'rgba(30,24,20,0.28)' : null));
  g.turn(i, j, z, h, (v) => r - (v / h) * 0.6, WHITE, (az, v) => {
    const a = (az - 0.25) * 2 * Math.PI * r;
    if (Math.abs(a - 1) < 1 && v < 9) return Math.abs(a - 1) < 0.8 && v < 8.4 ? door : '#d8d0c0';
    if (Math.abs(a - 1) < 0.5 && v > 17 && v < 21) return '#3a3a3c';
    if (v > h - 5 && v < h - 2 && (az * 12) % 1 < 0.22) return '#3a3a3c';
    if (v < 1.4) return '#cfc8b8';
    return h2(Math.floor(az * 60), Math.floor(v / 3), 3) % 9 === 0 ? '#e6e1d4' : null;
  });
  const t = tiles(cap, cap === '#a08a5c' ? 'thatch' : 'slate', 3);
  g.turn(i, j, z + h - 0.5, 13, (v) => (r + 0.6) * (1 - v / 13), cap, (az, v) => t(az * 40, 13 - v));
}
const MILLS: Record<string, (p: Params) => LandmarkSprite> = {
  moulinRouge: () =>
    scene(110, 70, 4, 3, (g) => {
      terrace(g, 0, 110, 13, 3, 121, (i, w, hv) => (i < 78 && i + w > 24 ? { i, j: 1, w, d: 16, h: 52 + (hv % 12), wall: '#d8cdb8', win: { pitch: 2.3 }, cornice: '#ece2cc', roof: 'mansard', iron: '#2c3034', seed: hv % 97 } : { i, j: 4, w, d: 24, h: 50 + (hv % 14), wall: pick(['#d8cdb8', '#cfc2a8', '#e0d6c2'], hv), mat: hv % 2 ? 'stone' : 'plaster', shop: pick(['#3a4a44', '#5a2a24', '#2f3f52'], hv), sign: ['#2a2a2c', pick(['BRASSERIE', 'TABAC', 'HOTEL', 'CAFE'], hv >> 2), '#f0e0b0'], cornice: '#ece2cc', roof: 'mansard', iron: '#2c3034', seed: hv % 97 }));
      const r = '#b0261f';
      g.solid(24, 18, 0, 56, 20, 27, { top: '#7a201a', left: (u, v) => {
        const s = (u - 24) % 7;
        if (v < 13) return Math.abs(s - 3.5) < 2.7 && v > 0.8 ? (Math.abs(s - 3.5) < 0.2 ? '#7a1a16' : v > 9 ? '#ffe9a8' : '#e8b45a') : '#7a1a16';
        if (v < 15) return '#d8a83c';
        return Math.abs(s - 3.5) < 1.2 && v > 17 && v < 24 - (s - 3.5) ** 2 ? '#f0c870' : plaster(shade(r, 0.82), 3)(u, v);
      }, right: plaster(r, 4) });
      g.solid(23.4, 17.4, 27, 57.2, 21.2, 1.6, { top: tiles('#7d8488', 'metal', 3), left: '#c0902c', right: '#e4b64a' });
      // the red mill on the roof
      g.solid(43, 21, 28.6, 14, 13, 8, { top: '#8a1e18', left: planks('#8a1e18', 3, true), right: planks('#b0261f', 4, true) });
      g.turn(50, 27.5, 36.6, 30, (v) => 5.2 - v * 0.055, r, (az, v) => (v % 5 < 0.6 ? '#7a1a16' : (az * 10) % 1 < 0.1 ? '#8a1e18' : (az * 5) % 1 > 0.4 && (az * 5) % 1 < 0.56 && v % 15 > 6 && v % 15 < 11 ? '#ffdf90' : null));
      g.dome(50, 27.5, 66.6, 4.2, 9, '#8a1e18', { ribs: 10 });
      g.floor(0, 38, 0.4, 110, 7, setts('#a8a193', 3, 2.4));
      g.floor(0, 45, 0.2, 110, 17, asphalt('#54565a', 8.5, '#e6e0cc', 45));
      g.floor(0, 62, 0.4, 110, 8, setts('#a8a193', 3, 2.4));
      for (let i = 8; i < 110; i += 21) {
        g.tree(i, 66, 0.4, 6.5, '#5f8c46');
        g.lampPost(i + 9, 41, 0.4, 24);
      }
    }, (g, f) => {
      g.signY(27, 38.4, 15.6, 50, 9.6, (u, v) => (u < 0.5 || u > 49.5 || v < 0.8 || v > 8.8 ? ((Math.floor(u * 1.5) + Math.floor(v) + f) % 2 ? '#fff0b0' : '#b8862c') : '#4a1210'), 'MOULIN ROUGE', f % 2 ? '#ff6a5a' : '#ffd8c0');
      rotor(g, 50, 33, 63, 33, (f / 4) * (Math.PI / 2) + 0.2, { cloth: '#c9362c', wood: '#5a1410' });
      for (let k = 0; k < 4; k++) for (let r = 6; r < 33; r += 3) {
        const an = (f / 4) * (Math.PI / 2) + 0.2 + (k * Math.PI) / 2;
        g.dot(50, 33, 63, Math.cos(an) * r * 0.94 - 0.5, -Math.sin(an) * r + Math.cos(an) * r * 0.4 - 0.5, 1, 1, (Math.round(r / 3) + f) % 2 ? '#fff0b0' : '#ffb84a');
      }
      for (let k = 0; k < 4; k++) g.car((k * 29 + f * 6) % 100, k % 2 ? 47 : 55, pick(['#e4e2dc', '#2f3338', '#3a5a7a', '#8a2a24'], k), 8, true, 0.2);
      g.crowd(0, 38, 110, 6, 26, 123, 0.4, f);
      g.crowd(0, 62, 110, 7, 14, 124, 0.4, f);
    }),
  dutch: (p) => {
    const zaan = p.k === 'zaanseSchans';
    return scene(110, 70, 4, 3, (g) => {
      g.floor(0, 0, 0, 110, 70, turf);
      g.floor(0, 25, 0.1, 110, 3, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 4) % 4 ? '#c4b490' : '#b0a07c'));
      if (zaan) for (let k = 0; k < 7; k++) {
        // green-painted timber houses with white trim along the dyke
        const i = 1 + k * 16;
        if (k === 1 || k === 4) continue;
        const c = pick(['#3f6a50', '#4a7a5c', '#35584a'], k);
        g.solid(i, 6, 0, 11, 14, 13, { top: c, left: front({ wall: planks(shade(c, LEFT), k, true), u0: i, u1: i + 11, z0: 0, z1: 13, h: 7, w: 0.8, pitch: 3.6, bars: true, frame: '#e4e6dc', glass: '#4a5860', door: { u: i + 5.5, w: 0.7, h: 9, c: '#e4e6dc' } }), right: front({ wall: planks(shade(c, RIGHT), k, true), u0: 6, u1: 20, z0: 0, z1: 13, h: 7, w: 0.7, pitch: 4.4, bars: true, frame: '#f4f4ea', glass: '#5a6a72' }) });
        g.gableY(i, 6, 13, 11, 14, 12, k % 2 ? '#a5583a' : '#8a4a34', { gable: planks(shade(c, LEFT), k + 3, true), trim: '#f0efe4', over: 0.4 });
      }
      for (const [i, j] of zaan ? [[6, 24], [58, 24], [100, 24]] : [[34, 6], [74, 7], [104, 5]]) g.tree(i, j, 0, 7, '#5a8a42');
    }, (g, f) => {
      const mill = (i: number, j: number, k: number) => {
        const brickBase = !zaan;
        const h0 = zaan ? 16 : 12;
        const body = zaan ? '#5a7a5c' : '#85704c';
        const th = tiles(body, 'thatch', k + 2);
        g.floor(i - 6, j - 4, 0.1, 15, 12, (u, v) => (((u - i - 1.5) / 7.5) ** 2 + ((v - j - 1.4) / 6) ** 2 < 1 ? 'rgba(24,30,16,0.3)' : null));
        if (brickBase) g.turn(i, j, 0, h0, (v) => 6.2 - v * 0.05, '#96583f', (az, v) => (Math.abs((az - 0.25) * 39 - 1) < 1.2 && v < 9 ? (Math.abs((az - 0.25) * 39 - 1) < 0.9 && v < 8.4 ? '#2f5a48' : '#ece6d4') : v % 1.5 < 0.5 ? '#7d4632' : h2(Math.floor(az * 50), Math.floor(v / 1.5), 3) % 4 === 0 ? '#aa6a50' : null));
        else g.solid(i - 6.5, j - 6.5, 0, 13, 13, h0, { top: '#6a5a44', left: planks('#3f6a50', k, true), right: planks('#5a8a6c', k + 1, true) });
        // the reefing stage with its railing
        if (zaan) {
          g.turn(i, j, h0, 1.2, () => 7.4, '#8a7250', undefined, '#a88e68');
          g.turn(i, j, h0 + 1.2, 3.6, () => 7.4, '#f0ece0', (az, v) => (v > 2.9 || (az * 30) % 1 < 0.2 ? null : ''));
        }
        // eight-sided thatched smock
        g.turn(i, j, h0, 38, (v) => 5.6 - (v / 38) * 2.5, body, (az, v) => {
          const s = (az * 8) % 1;
          return s < 0.08 ? shade(body, 0.72) : Math.abs(s - 0.5) < 0.09 && v % 15 > 6 && v % 15 < 10 ? '#ece6d4' : shade(th(az * 36, v) ?? body, s < 0.5 ? 1.06 : 0.94);
        });
        const cz = h0 + 38;
        g.turn(i, j, cz, 1.4, () => 3.6, '#ece6d4');
        g.turn(i, j, cz + 1.4, 8, (v) => 3.7 * Math.sqrt(Math.max(0, 1 - (v / 8) ** 2)), zaan ? '#4a5a4c' : '#6a583c', (az, v) => th(az * 30, v + 3));
        // tail pole and braces that turn the cap to the wind
        g.rod([i - 2.6, j - 2.6, cz + 3], [i - 9, j - 6, h0 > 14 ? h0 : 2], '#e4dfd0', 1);
        g.dot(i, j + 3.4, cz + 5, -3, -1.5, 5, 3, '#2f5a48');
        g.dot(i, j + 3.4, cz + 5, -2.5, -1, 4, 0.5, '#e8c04a');
        rotor(g, i + 0.6, j + 4.4, cz + 4, 31, (f / 4) * (Math.PI / 2) + k * 0.55 + 0.3, { cloth: k % 2 ? '#d8cbb0' : '#c4a88a' });
      };
      mill(16, 16, 0);
      mill(56, 16, 1);
      mill(94, 16, 2);
      // the canal with reeds, and two more mills on the near bank
      g.water(0, 32, 110, 13, f);
      g.wallY(32, 0, 110, -1.4, 0, () => '#5a4a34');
      for (let i = 0; i < 110; i += 0.9) {
        const n = h2(Math.round(i * 10), 5);
        for (const j of [32.4, 44.6]) if (n % 3) for (let z = 0; z < 4 + (n % 4); z += 0.5) g.dot(i, j, z, Math.sin(z / 3 + i + f * 0.3) * 0.6, 0, 0.5, 0.5, z > 5 ? '#a88a54' : n % 2 ? '#6f9048' : '#5a7a3a');
      }
      if (zaan) {
        g.hull(40 + f, 38, 16, 3.4, 2.6, '#3a4a44', { stripe: '#e8e2d0', deck: '#9a7a54' });
        g.sail(48 + f, 38, 2.4, 26, 14, '#b88a5c', 'lateen');
      } else {
        for (let k = 0; k < 3; k++) for (let y = 0; y < 2; y += 0.5) g.dot(24 + k * 34 + f, 39, y, -1.5 + y * 0.5, 0, 3 - y, 0.5, '#f4f2ea');
        g.hull(66 + f, 40, 10, 2.4, 1.8, '#6a4a34', {});
        g.person(70 + f, 40, 1.6, '#3a5a7a');
      }
      mill(36, 56, 3);
      if (zaan) {
        for (let k = 0; k < 5; k++) {
          // cows on the polder
          const at: V3 = [64 + k * 9, 52 + ((k * 7) % 13), 0];
          g.dot(...at, -4, -5, 8, 3.5, '#f0ede4');
          g.dot(...at, -2 + (k % 2) * 2, -5, 3, 2.5, '#26241f');
          for (const x of [-3.5, -2, 2, 3.5]) g.dot(...at, x, -1.5, 0.5, 1.5, '#3a342c');
          g.dot(...at, 4, -6 + (k % 2) * 3, 2, 2, '#26241f');
        }
      } else mill(80, 56, 4);
      g.crowd(0, 25, 110, 2, 10, 126, 0.1, f);
      for (let k = 0; k < 26; k++) {
        const n = h2(k, 31);
        const j = 47 + ((n >>> 8) % 22);
        g.dot(n % 110, j, 0, 0, -1, 0.5, 1, '#4f7a38');
        g.dot(n % 110, j, 0, -0.5, -2, 1.5, 1, pick(['#d85a4a', '#e8c040', '#f0ece0', '#d080a8'], k));
      }
    });
  },
  aegean: () =>
    scene(110, 70, 4, 3, (g) => {
      // Alaçatı: stone mills on the rise, stone houses with blue shutters and bougainvillea below
      const zf = (i: number, j: number) => 19 * Math.min(1, Math.max(0, (32 - j) / 14)) + noise(i / 9, j / 7, 3) * 1.2;
      g.terrain(0, 0, 110, 70, zf, (i, j, _z, s) => (j > 32 ? setts('#bfb298', 1.6, 1.2)(i, j) ?? '#bfb298' : s > 0.35 ? (h2(Math.floor(i), Math.floor(j), 3) % 3 ? '#a8946a' : '#96825a') : h2(Math.floor(i), Math.floor(j), 4) % 4 ? '#b5a472' : '#8f9458'));
      g.wallX(110, 0, 34, 0, 22, (u, v) => (v < zf(110, u) ? strata('#a8946a', 3, 5)(u, v) : null));
    }, (g, f) => {
      const mill = (i: number, k: number) => {
        const j = 10;
        g.turn(i, j, 18, 27, (v) => 4.6 - v * 0.02, '#cbb68c', (az, v) => {
          const r = Math.floor(v / 2.4);
          const s = az * 30 + (r % 2) * 0.5;
          const a = (az - 0.25) * 29;
          if (Math.abs(a - 1) < 1 && v < 9) return Math.abs(a - 1) < 0.75 && v < 8 ? '#3a6a94' : '#ece0c4';
          if (Math.abs(a - 1) < 0.5 && v > 16 && v < 20) return '#3a3228';
          return v - r * 2.4 < 0.5 || s % 1 < 0.1 ? '#a08c62' : [null, '#d8c49a', '#bfa87c'][h2(Math.floor(s), r, 3) % 3];
        });
        const t = tiles('#8f6a48', 'thatch', 3);
        g.turn(i, j, 45, 11, (v) => 5.1 * (1 - v / 11), '#8f6a48', (az, v) => t(az * 30, v));
        rotor(g, i, j + 5, 44, 23, (f / 4) * (Math.PI / 4) + k * 0.4, { n: 8, cloth: '#efe8d6', jib: true });
      };
      for (let k = 0; k < 4; k++) mill(12 + k * 27, k);
      const lane = (r: number) => {
        for (let k = r ? 0 : 1; k < 9; k += 2) {
          const i = 6 + k * 12.4;
          g.tree(i, r ? 66 : 48, 0, k % 3 ? 3.4 : 4.6, k % 3 ? '#c44a86' : '#8a9a68');
          if (r) continue;
          g.solid(i + 3, 48, 0, 2, 2, 3.4, plain('#3a78a8'));
          g.person(i + 6, 48.6, 0, pick(CLOTH, k));
        }
      };
      for (let r = 0; r < 2; r++) {
        terrace(g, 1, 109, 11, 3, 9 + r, (i, w, hv, k) => (r === 1 && k % 4 === 3 ? null : { i, j: 34 + r * 18, w: w - 1.4, d: 11, h: 17 + (hv % 7), wall: pick(['#d8c49a', '#e0d0aa', '#cbb68c'], hv), mat: 'stone', win: { h: 7, w: 0.55, pitch: 3.2, floor: 12, frame: '#efe6d0', shutter: pick(['#3a78a8', '#4a8a9a', '#5a8a7a'], hv >> 3) }, cornice: '#ece0c4', roof: hv % 3 ? 'pitch' : 'flat', bare: true, roofC: '#b8683f', seed: hv % 97 }));
        if (!r) g.crowd(0, 47, 110, 4, 12, 128, 0, f);
        lane(r);
      }
    }),
  white: (p) => {
    const sea = !!p.sea;
    const zr = sea ? 13 : 34;
    const zf = (i: number, j: number) => {
      if (sea) return zr * Math.min(1, Math.max(0, (29 - j) / 7)) + noise(i / 6, j / 5, 4) * 0.8;
      return zr * Math.min(1, Math.max(0, 1 - (j - 18) / 50)) ** 1.3 + noise(i / 9, j / 7, 4) * 2.4 + ridge2(i, j);
    };
    const ridge2 = (i: number, j: number) => (j > 22 ? 0 : 3 * Math.sin(i / 17));
    return scene(110, 70, 4, 3, (g) => {
      g.terrain(0, 0, 110, sea ? 46 : 70, zf, (i, j, _z, s) => {
        const n = h2(Math.floor(i * 1.5), Math.floor(j * 1.5), 3) % 9;
        if (sea) return s > 0.4 ? (n < 4 ? '#8f7a58' : '#a48e68') : j > 30 ? (n < 2 ? '#d8d0c0' : '#e4ddd0') : n < 3 ? '#a8a068' : '#c4b288';
        return s > 0.5 ? (n < 4 ? '#8a6a4a' : '#a07c56') : n < 2 ? '#7a8248' : n < 4 ? '#b89a5c' : '#c4a468';
      });
      g.wallX(110, 0, sea ? 46 : 70, 0, 44, (u, v) => (v < zf(110, u) ? strata(sea ? '#a48e68' : '#a5805a', 3, 6)(u, v) : null));
      if (!sea) {
        // the castle of Consuegra closes the ridge
        const c = '#c4a878';
        g.solid(86, 3, zr - 4, 22, 15, 22, masonry(c, 3, 3, 1.8));
        g.merlons(86, 3, zr + 18, 22, 15, c, 1.8, 3.5);
        g.solid(92, 5, zr + 18, 9, 9, 15, masonry(c, 5, 3, 1.8));
        g.merlons(92, 5, zr + 33, 9, 9, c, 1.6, 3.5);
        for (const [i, j] of [[86, 18], [108, 18]]) g.drum(i, j, zr - 5, 3, 27, c, (az, v) => (v % 3 < 0.5 || h2(Math.floor(az * 30), Math.floor(v / 3), 3) % 5 === 0 ? shade(c, 0.86) : null), undefined, shade(c, 1.05));
      }
    }, (g, f) => {
      const n = sea ? 5 : 4;
      for (let k = 0; k < n; k++) {
        const i = 9 + k * (sea ? 22 : 20);
        const j = sea ? 14 : 11 + (k % 2) * 3;
        const z = zf(i, j + 4) - 0.6;
        towerMill(g, i, j, z, sea ? '#a08a5c' : '#4a4c54', sea ? '#2f6cb0' : '#3a5a8a', 4.8, sea ? 25 : 28);
        if (sea) rotor(g, i, j + 5, z + 24, 21, (f / 4) * (Math.PI / 6) + k * 0.3, { n: 12, cloth: '#efe8d6', jib: true });
        else rotor(g, i, j + 5, z + 29, 27, (f / 4) * (Math.PI / 2) + k * 0.5 + 0.3, { cloth: '#d8cdb4' });
      }
      if (sea) {
        // Little Venice: white houses with painted balconies over the water
        for (let k = 0; k < 9; k++) {
          const i = 1 + k * 12.2;
          const v = h2(k, 7);
          const w = 9.6 + (v % 3) * 0.6;
          const h = 13 + (v % 8);
          const c = pick(['#2f6cb0', '#a83c34', '#3f8a6a', '#2f6cb0'], k);
          g.solid(i, 33, 0, w, 11, h, { top: '#f4f1e8', left: front({ wall: plaster('#d0d0cc', k), u0: i, u1: i + w, z0: 0, z1: h, h: 6, w: 0.55, pitch: 3.2, floor: 10, sill: 2, glass: '#46525c', shutter: shade(c, 0.86) }), right: front({ wall: plaster('#f2efe6', k), u0: 33, u1: 44, z0: 0, z1: h, h: 6, w: 0.55, pitch: 4, floor: 10, sill: 2, glass: '#56646c', shutter: c }) });
          if (k % 2 === 0) g.balconyY(i + 2, 44, h - 8, w - 4, c, 'box', 1.6);
          g.solid(i + 1.4, 36, h, 1.6, 1.6, 5, plain('#f4f1e8'));
        }
        g.solid(0, 44, 0, 110, 2, 2, { top: '#d8d2c4', left: rubble('#8f8878', 3), right: '#b5ae9e' });
        g.water(0, 46, 110, 24, f);
        for (let k = 0; k < 24; k++) g.dot((k * 4.7 + f) % 109, 46.4 + (h2(k, f) % 3) * 0.5, 0, 0, 0, 3, 0.5, '#e4f2f8');
        g.crowd(0, 43.6, 110, 1, 12, 129, 2, 0);
        for (let k = 0; k < 4; k++) {
          const i = (k * 28 + f + 6) % 98;
          g.hull(i, 53 + (k % 3) * 6, 7, 2.2, 2, pick(['#f0ece0', '#2f6cb0', '#c0503a'], k), { stripe: k % 2 ? '#c0503a' : '#2f6cb0' });
          if (k % 2) g.sail(i + 4, 53 + (k % 3) * 6, 2, 19, 10, '#f6f3ea', 'lateen');
        }
      } else {
        // saffron fields, olive trees and a rider with his squire below the ridge
        for (let k = 0; k < 16; k++) {
          const v = h2(k, 21);
          const i = 3 + (v % 104);
          const j = 38 + ((v >>> 8) % 30);
          if (k % 3 === 2) g.solid(i, j, zf(i, j) - 1, 2 + (v % 2), 1.6, 3, rocky('#a08060', k));
          else g.tree(i, j, zf(i, j), 3 + (v % 2), k % 2 ? '#8a9460' : '#7a8a54');
        }
        for (const [i, c, s] of [[48, '#cfc8bc', 1], [57, '#8a6a4a', 0.8]] as [number, string, number][]) {
          const at: V3 = [i + f * 0.5, 60, zf(i, 60)];
          g.dot(...at, -5 * s, -8 * s, 9 * s, 4 * s, c);
          for (const [x, q] of [[-4.5, 0], [-2.5, 1], [2, 1], [3.5, 0]]) g.dot(...at, x * s + ((q + f) % 2) * 0.5, -4.5 * s, 1, 4.5 * s, shade(c, 0.7));
          g.dot(...at, 3 * s, -12 * s, 2.5 * s, 6 * s, c);
          g.dot(...at, 4 * s, -12 * s, 4 * s, 2 * s, c);
          g.dot(...at, -2 * s, -14 * s, 3, 7 * s, s === 1 ? '#8f959a' : '#7a5a3a');
          g.dot(...at, -1.5 * s, -17 * s, 2, 3, '#d8a880');
          g.dot(...at, -2.5 * s, -18 * s, 4.5, 1, s === 1 ? '#c9a84a' : '#5a4230');
          if (s === 1) g.rod([i + 2.5, 60, zf(i, 60) + 4], [i + 2.5, 60, zf(i, 60) + 29], '#6a4e34', 0.5);
        }
      }
    });
  },
};
export const windmills = (p: Params): LandmarkSprite => (MILLS[String(p.style ?? '')] ?? MILLS.white)(p);

// ---------------------------------------------------------------- fields

const FIELDS: Record<string, () => LandmarkSprite> = {
  tannery: () =>
    scene(128, 84, 1, 1, (g) => {
      const EARTH = ['#d0b88c', '#c4a878', '#dcc8a0', '#b89a6c'];
      terrace(g, 0, 128, 11, 4, 111, (i, w, hv) => ({ i, j: 0, w, d: 13, h: 34 + (hv % 20), wall: pick(EARTH, hv), win: { h: 5, w: 0.5, pitch: 3.2, floor: 11, glass: '#4a3a2a', frame: undefined }, roof: 'flat', bare: true, seed: hv % 97 }));
      // hides drying on the roofs and terraces
      for (let k = 0; k < 15; k++) {
        const i = 3 + k * 8.2;
        const c = pick(['#d8a24a', '#e0c890', '#b0603c', '#d8b060'], h2(k, 5));
        g.wallY(13.1, i, i + 5, 23, 33, (u, v) => (v > 24 + (h2(Math.floor(u * 3), k) % 3) && Math.floor((u - i) / 1.7) * 1.7 + 0.2 < u - i ? shade(c, 0.84 + (Math.floor((u - i) / 1.7) % 2) * 0.12) : null));
        g.rod([i - 0.4, 13.2, 33.4], [i + 5.4, 13.2, 33.4], '#5a4630', 0.5);
      }
      // honeycomb of stone vats: white lime and pigeon-dung pits at the back, dyes in front
      const tan = '#cdbd9c';
      const dyes = ['#8f4a2c', '#7a3a24', '#b0642c', '#c98a34', '#a83028', '#5a3a28', '#3f6a8a', '#5f7a3a', '#d0a040'];
      const cells: [number, number, number][] = [];
      let n = 0;
      for (let r = 0; r < 9; r++) for (let q = 0; q < 17; q++) cells.push([3.4 + q * 7.5 + (r % 2) * 2.6, 18.5 + r * 7.5, n++]);
      g.solid(0, 14, 0, 128, 70, 4.5, { top: (u, v) => (h2(Math.floor(u), Math.floor(v), 3) % 6 ? tan : shade(tan, 0.92)), left: rubble(shade(tan, LEFT), 3), right: rubble(shade(tan, RIGHT), 4) });
      const vats = new Map<number, string>();
      cells.forEach(([i, j, k]) => vats.set(k, j < 40 ? pick(['#ece6d4', '#e4dcc6', '#d8d4c4', '#c9c2ac'], h2(k, 7)) : pick(dyes, Math.floor(noise(i / 17, j / 13, 5) * 5 + 5) + (h2(k, 3) % 2))));
      g.floor(0, 14, 4.6, 128, 70, (u, v) => {
        const r = Math.round((v - 18.5) / 7.5);
        const q = Math.round((u - 3.4 - (r % 2) * 2.6) / 7.5);
        if (r < 0 || r > 8 || q < 0 || q > 16) return null;
        const di = u - 3.4 - (r % 2) * 2.6 - q * 7.5;
        const dj = v - 18.5 - r * 7.5;
        const d = r < 3 ? Math.max(Math.abs(di), Math.abs(dj)) : Math.hypot(di, dj);
        if (d > 3.3) return null;
        if (d > 2.75) return di + dj < 0 ? shade(tan, 1.12) : shade(tan, 0.86);
        // inner wall in shade toward the light, then the liquor with a sheen
        const c = vats.get(r * 17 + q) ?? tan;
        if (dj - di < -2.1 || di + dj < -2.5) return shade(tan, 0.6);
        return Math.abs(di - dj * 0.4 - 0.9) < 0.3 && d < 2 ? shade(c, 1.35) : h2(Math.floor(u * 2), Math.floor(v * 2), 5) % 9 === 0 ? shade(c, 0.86) : c;
      });
      for (const [i, j, k] of cells) {
        if (h2(k, 9) % 9 === 0) {
          // tanner standing thigh-deep in the vat
          g.dot(i, j, 3, -1.5, -7, 3.5, 5, pick(['#e4dcc8', '#7a8a94', '#b8a070'], k));
          g.dot(i, j, 3, -1.5, -7, 1, 5, 'rgba(30,20,12,0.3)');
          g.dot(i, j, 3, -1, -9.5, 2.5, 2.5, '#9a6a48');
          g.dot(i, j, 3, -1, -10, 2.5, 1, '#e8e0cc');
          g.dot(i, j, 3, 2, -6, 2.5, 1, '#9a6a48');
          g.dot(i, j, 3, 4, -6, 2, 3.5, '#c8843c');
        } else if (h2(k, 11) % 13 === 0) for (let q = 0; q < 4; q++) g.solid(i - 1.6, j + 2.8, 4.6 + q, 3.4, 1.6, 1, plain(pick(['#d8a24a', '#c4843c', '#e0c890'], q)));
      }
    }),
  tulip: () =>
    scene(128, 84, 4, 3, (g) => {
      const cols = ['#c9302f', '#e8c03a', '#d8689a', '#efeae0', '#7a4a92', '#e07a34', '#b8284a', '#f0d880'];
      g.floor(0, 0, 0, 128, 84, turf);
      // beech wood behind the garden
      for (let k = 0; k < 44; k++) g.tree(1 + ((k * 29) % 126), 1 + (k % 5), 0, 7.5 + (k % 4), pick(['#5f8c42', '#7a9f4c', '#4d7a3a', '#8aaa58'], h2(k, 3)));
      g.water(4, 13, 68, 7, 0, '#5a8494');
      // beds curving with the path: rows of flowers over leaves
      for (let r = 0; r < 46; r++) {
        const j0 = 24 + r * 1.3;
        const band = Math.floor(r / 5);
        const path = r % 23 > 19;
        for (let i = 0; i < 128; i += 0.75) {
          const j = j0 + 1.6 * Math.sin(i / 21 + 0.5);
          if (j > 83.6 || path || r % 5 === 4) continue;
          const n = h2(Math.round(i * 4), r, 7);
          const c = cols[(band * 3 + (i > 64 + band * 4 ? 1 : 0)) % 8];
          g.dot(i, j, 0, 0, -1.5, 1, 1.5, n % 3 ? '#4f7f3c' : '#3f6a34');
          g.dot(i, j, 0, (n % 2) * 0.5 - 0.5, -3.5 - (n % 2) * 0.5, 1.5, 2, n % 5 === 0 ? shade(c, 1.2) : n % 5 === 1 ? shade(c, 0.8) : c);
          if (n % 4 === 0) g.dot(i, j, 0, 0, -4, 0.5, 0.5, shade(c, 1.35));
        }
        if (path) g.plane([0, j0, 0.1], [128, 0, 0], [0, 1.3, 0], 128, 1.3, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2) + r * 3, 3) % 4 ? '#cdbf9e' : '#bba984'));
      }
    }, (g, f) => {
      // the Groningen mill of Keukenhof with its gallery
      const i = 96;
      const j = 13;
      g.turn(i, j, 0, 17, (v) => 6.4 - v * 0.04, '#8f5a42', (az, v) => (v % 1.5 < 0.5 ? '#7a4a36' : Math.abs((az - 0.25) * 40 - 1) < 1 && v < 9 ? '#2f5a48' : null));
      g.turn(i, j, 17, 1.4, () => 9, '#d8d0c0', undefined, '#a88e68');
      g.turn(i, j, 18.4, 4, () => 9, '#f0ece0', (az, v) => (v > 3.2 || (az * 34) % 1 < 0.2 ? null : ''));
      const th = tiles('#7d6846', 'thatch', 3);
      g.turn(i, j, 18.4, 34, (v) => 5.8 - v * 0.075, '#7d6846', (az, v) => ((az * 8) % 1 < 0.08 ? '#5a4a32' : th(az * 36, v)));
      g.turn(i, j, 52, 9, (v) => 3.9 * Math.sqrt(Math.max(0, 1 - (v / 9) ** 2)), '#4a5a4c', (az, v) => th(az * 30, v + 2) && null);
      rotor(g, i + 0.6, j + 4.6, 56, 34, (f / 4) * (Math.PI / 2) + 0.3, { cloth: '#d8cbb0' });
      g.water(4, 13, 68, 7, f, '#5a8494');
      g.crowd(0, 49.6, 128, 3, 16, 131, 0.1, f);
      g.crowd(0, 79, 128, 3, 9, 132, 0.1, f);
    }),
  lavender: () =>
    scene(128, 84, 2, 3, (g) => {
      g.backdrop(24, 440, (x) => 44 + 20 * Math.sin(x / 47 + 0.6) + 7 * Math.sin(x / 13), (t, r) => (r > 0.86 && t > 0.6 ? '#b0a88c' : r > 0.66 ? '#64874a' : r > 0.5 ? '#4f7340' : '#426338'), { seed: 7, scale: 17 });
      g.floor(0, 0, 0, 128, 24, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 4 ? '#97a162' : '#84904f'));
      for (let k = 0; k < 26; k++) g.tree(1 + ((k * 37) % 126), 1 + (k % 3) * 1.4, 0, 5.5 + (k % 3), pick(['#4f7340', '#64874a', '#426338'], k));
      // Sénanque: pale limestone, stone-slab roofs, plain round-headed windows
      const L = '#d8c5a0';
      const lauze = '#a09886';
      const wall = (k: number, s: number) => ashlar(shade(L, k), s, 2.6, 1.6);
      const part = (i: number, j: number, a: number, b: number, h: number, rh: number, along: 'x' | 'y', w = 4.4, sill = 6) => {
        g.solid(i, j, 0, a, b, h, { top: L, left: front({ wall: wall(LEFT, i), u0: i, u1: i + a, z0: 0, z1: h, h: 5.5, w: 0.42, arch: true, pitch: w, floor: 30, sill, glass: '#4a3e30' }), right: front({ wall: wall(RIGHT, j), u0: j, u1: j + b, z0: 0, z1: h, h: 5.5, w: 0.42, arch: true, pitch: w, floor: 30, sill, glass: '#5a4c3a' }) });
        if (along === 'x') g.gableX(i, j, h, a, b, rh, lauze, { tile: 'slate', gable: wall(RIGHT, 9), over: 0.4 });
        else g.gableY(i, j, h, a, b, rh, lauze, { tile: 'slate', gable: (u, v) => (Math.hypot((u - i - a / 2) * 2, v - h - rh * 0.35) < 2 ? '#4a3e30' : wall(LEFT, 8)(u, v)), over: 0.4 });
      };
      part(22, 3, 36, 13, 21, 7, 'x');
      part(33, 0, 12, 19, 23, 8, 'y', 3.4, 9);
      g.solid(35, 5, 28, 8, 8, 11, { top: L, left: wall(LEFT, 3), right: wall(RIGHT, 4) });
      const bell = (u0: number, k: number): Paint => (u, v) => (Math.abs(u - u0 - 3) < 1 && v > 41 && v < 47 - (u - u0 - 3) ** 2 * 1.4 ? '#3a3026' : wall(k, 5)(u, v));
      g.solid(36, 6, 39, 6, 6, 9, { top: L, left: bell(36, LEFT), right: bell(6, RIGHT) });
      g.spire(35.6, 5.6, 48, 6.8, 9, tiles(shade(lauze, 0.8), 'slate'), tiles(lauze, 'slate'));
      g.dot(39, 9, 57, 0, -4, 0.5, 5, '#5a5248');
      g.dot(39, 9, 57, -1, -3, 2.5, 0.5, '#5a5248');
      // apse with its half-cone roof, and the monks' wing round the cloister
      g.turn(39, 19, 0, 15, () => 4.2, L, (az, v) => (v % 2.6 < 0.4 ? shade(L, 0.88) : v > 6 && v < 11 && (az * 9) % 1 < 0.14 ? '#4a3e30' : null));
      g.turn(39, 19, 15, 6, (v) => 4.6 * (1 - v / 6), lauze);
      part(59, 4, 44, 12, 16, 6, 'x', 3.6, 5);
      part(92, 3, 12, 17, 18, 7, 'y', 4, 6);
      for (let k = 0; k < 5; k++) g.cypress(6 + k * 3.6, 14 + (k % 2) * 3, 0, 28 + (k % 3) * 4, '#34583a');
      for (const i of [110, 119]) g.tree(i, 14, 0, 8, '#6f8f4a');
      g.solid(56, 20, 0, 70, 2, 4, { top: rubble('#d0c09c', 3), left: rubble('#96866a', 3), right: rubble('#b8a683', 4) });
      // clipped cushions of lavender: stems below, spikes on top, soil between the rows
      g.floor(0, 24, 0, 128, 60, (u, v) => (h2(Math.floor(u * 2), Math.floor(v), 3) % 5 ? '#b5976a' : '#a3865a'));
      const T = ['#54407e', '#6b52a0', '#8468bc', '#9d82d2', '#bba6e4'];
      for (let s = 0; s < 24; s++) {
        const i0 = 1.6 + s * 5.4;
        g.plane([i0 - 1.9, 24, 0.1], [4.4, 0, 0], [0, 60, 0], 4.4, 60, () => 'rgba(46,30,40,0.42)');
        for (let j = 24.4; j < 83.6; j += 0.5) {
          const r = 1.75 + 0.16 * Math.sin(j * 2.1 + s);
          for (let q = -r; q <= r; q += 0.25) {
            const t = q / r;
            const h = 6 * Math.sqrt(Math.max(0, 1 - t * t));
            const n = h2(Math.round((q + 9) * 4), Math.round(j * 2), s) % 10;
            const l = Math.max(0, Math.min(4, Math.round(1.7 + t * 1.3 + (n < 2 ? 1 : n > 7 ? -1 : 0))));
            if (j > 83) g.dot(i0 + q, j, h, 0, 0, 0.5, h + 0.5, h < 2.5 ? '#5f7448' : T[Math.max(0, l - 1)]);
            else g.dot(i0 + q, j, h, 0, n === 5 ? -1.5 : 0, 0.5, n === 5 ? 2 : 1, n === 9 && l < 3 ? '#6a7c50' : T[l]);
          }
        }
      }
    }, (g, f) => {
      for (let k = 0; k < 14; k++) {
        const n = h2(k, 41);
        const c = k % 4 === 0 ? '#f4efe0' : '#e8b83a';
        g.dot(4 + (n % 120), 26 + ((n >>> 8) % 54), 10 + ((n >>> 16) % 5), f ? 2 : 0, f ? -1 : 0, k % 4 === 0 ? 1.5 : 1, 1, c);
      }
    }),
};
export const fields = (p: Params): LandmarkSprite => (FIELDS[String(p.style ?? '')] ?? FIELDS.lavender)();

// ---------------------------------------------------------------- fountains

const FOUNTAINS: Record<string, () => LandmarkSprite> = {
  jet: () =>
    scene(90, 70, 3, 3, (g) => {
      // the Salève and the lakefront of Geneva
      g.backdrop(24, 344, (x) => Math.max(8, 74 - Math.abs(x - 235) * 0.36, 40 - Math.abs(x - 80) * 0.4), (t, r) => (t > 0.55 && r > 0.72 ? '#b0ac9c' : r > 0.6 ? '#7a9a80' : '#64866c'), { seed: 8, scale: 20 });
      terrace(g, 0, 90, 9, 3, 15, (i, w, hv) => ({ i, j: 0, w, d: 9, h: 20 + (hv % 9), wall: pick(['#e0d6c0', '#d0c4aa', '#e8e0d0', '#c9b89c'], hv), win: { pitch: 2, h: 5, w: 0.4, floor: 7.5 }, cornice: '#efe8d8', roof: 'mansard', roofC: '#5a636b', seed: hv % 97 }));
      g.solid(0, 9, 0, 90, 4, 3, { top: setts('#b5ad9d', 2, 1.6), left: ashlar('#8f8878', 3), right: '#aaa292' });
      for (let i = 4; i < 90; i += 8) g.tree(i, 11.5, 3, 4.2, i % 3 ? '#5f8f48' : '#7aa050');
    }, (g, f) => {
      g.water(0, 13, 90, 57, f);
      // jetty and the little lighthouse
      g.solid(20, 47, 0, 46, 3.4, 2.6, { top: setts('#c0b8a6', 2, 1.6), left: ashlar('#8a8374', 4, 2.6, 2), right: '#aaa292' });
      g.turn(23, 48.6, 2.6, 17, (v) => 1.7 - v * 0.02, WHITE, (_a, v) => (v < 2 ? '#c9c2b2' : null));
      g.turn(23, 48.6, 19.6, 4, () => 1.3, '#3f8a5a', (az, v) => (v > 1 && v < 3 ? ((az * 6) % 1 < 0.3 ? '#2f6a44' : '#f8e6a0') : null));
      g.turn(23, 48.6, 23.6, 3, (v) => 1.6 * (1 - v / 3), '#3f8a5a');
      for (let k = 0; k < 6; k++) g.person(32 + k * 5, 48.6, 2.6, pick(CLOTH, k));
      // the jet: a hard white column feathering at the top, the plume drifting away
      const at: V3 = [62, 44, 0];
      for (let k = 0; k < 2600; k++) {
        const n = h2(k, f, 5);
        const t = (n % 1000) / 1000;
        const s = ((n >>> 10) % 1000) / 1000;
        const x = 6 + (1 - (1 - t) ** 2) * 11 + s * (3 + t * 34);
        const y = 188 - t * 170 - s * s * 34;
        if (y > 0) g.dot(...at, x, -y, 1, 1.5 + t * 3, `rgba(240,248,255,${(0.6 - t * 0.4) * (1 - s * 0.6)})`);
      }
      for (let y = 0; y < 191; y += 0.5) {
        const t = y / 191;
        const x = t * t * 11;
        const w = 1.6 + t * t * 7;
        for (let q = -w; q < w; q += 0.5) {
          const n = h2(Math.round(q * 2 + 40), Math.floor((y + f * 5) / 2), 3) % 10;
          if (t > 0.6 && n < (t - 0.6) * 16) continue;
          g.dot(...at, x + q, -y, 0.5, 0.5, q < -w * 0.35 ? '#c4dcea' : n === 0 ? '#d8eaf4' : '#ffffff');
        }
      }
      for (let k = 0; k < 40; k++) {
        const n = h2(k, f + 7);
        g.dot(...at, -7 + (n % 17), -((n >>> 8) % 5), 1.5, 0.5, '#f4faff');
      }
      // a paddle steamer and swans
      const b = 10 + f * 1.2;
      g.hull(b, 60, 24, 4.4, 3.4, WHITE, { stripe: '#b8483a', deck: '#b8946a' });
      g.solid(b + 5, 58.6, 3, 12, 2.8, 3.4, { top: '#e8e2d2', left: (u) => ((u - b) % 1.4 < 0.8 ? '#5a6a74' : '#e8e2d2'), right: '#f4efe2' });
      g.turn(b + 11, 60, 6, 8, () => 0.9, '#e0b040', (_a, v) => (v > 6 ? '#26282a' : null));
      g.dot(b + 1.5, 60, 4, 0, -8, 0.5, 8, '#8a6a44');
      g.dot(b + 1.5, 60, 12, 0.5, 0, 5, 3.5, '#c9302c');
      g.dot(b + 1.5, 60, 12, 2.5, 1, 1, 1.5, '#ffffff');
      for (const [i, j] of [[50, 62], [56, 65], [78, 36]]) {
        g.dot(i, j, 0, -2, -1.5, 4.5, 1.5, '#fbfaf4');
        g.dot(i, j, 0, 2, -4, 0.5, 3, '#fbfaf4');
        g.dot(i, j, 0, 2.5, -4, 1, 0.5, '#e08a34');
      }
    }, true),
  peterhof: () =>
    scene(90, 70, 2, 3, (g) => {
      const terr = '#d0c4a8';
      g.floor(0, 21, 0, 90, 49, (u, v) => (Math.abs(u - 45) < 27 && Math.max(Math.abs(u - 45) - 5, v - 57) > 0 ? (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 4 ? '#d8caa6' : '#c9ba94') : h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#7fa654' : '#6d9446'));
      g.solid(0, 0, 0, 90, 21, 28, { top: setts('#c4b898', 2, 1.6), left: ashlar(shade(terr, LEFT), 3), right: ashlar(shade(terr, RIGHT), 4) });
      // the palace: yellow stucco, white pilasters, green-grey roof, gilded pavilion domes
      const y = '#e0b43c';
      const pal = (i: number, w: number, h: number, d = 14) => {
        const f = (u0: number, u1: number, k: number): Paint => {
          const base = front({ wall: plaster(shade(y, k), 3), u0, u1, z0: 28, z1: 28 + h, h: 8, w: 0.55, pitch: 2.7, floor: 12.5, sill: 2.4, frame: shade('#f8f4e8', k + 0.06), bars: true, glass: '#4a5864', cornice: shade('#f8f4e8', k + 0.04), band: shade('#f8f4e8', k), arch: h > 26 });
          return (u, v) => ((u - u0 + 0.2) % 2.7 < 0.4 ? shade('#f8f4e8', k + 0.04) : base(u, v));
        };
        g.solid(i, 3, 28, w, d, h, { top: '#7d8a84', left: f(i, i + w, 0.84), right: f(3, 3 + d, 1) });
      };
      pal(16, 58, 26);
      g.gableX(16, 3, 54, 58, 14, 7, '#7d8f8a', { tile: 'metal', gable: plaster(y, 4), over: 0.4 });
      pal(37, 16, 31);
      g.spire(36.4, 2.4, 59, 17, 9, tiles('#6a7a76', 'metal'), tiles('#8a9c96', 'metal'), 6);
      g.solid(42, 8, 68, 6, 6, 2, plain('#d8aa3c'));
      for (const i of [4, 74]) {
        pal(i, 12, 24, 13);
        g.turn(i + 6, 9.5, 52, 16, (v) => (v < 9 ? 5.8 * Math.cos((v / 9) * 0.95) : 3.4 * Math.sqrt(Math.max(0, 1 - ((v - 9) / 7) ** 2))), '#d8a62c', (az, v) => ((az * 16) % 1 < 0.16 ? '#b08420' : v < 1 ? '#f8f4e8' : null));
        g.dot(i + 6, 9.5, 68, 0, -5, 0.5, 6, '#e8c050');
      }
      g.wallY(21, 0, 90, 28, 31.6, (u, v) => (v > 30.8 || u % 1.2 < 0.5 ? '#f0ead8' : null));
      // twin stairways of the Grand Cascade with its grotto
      g.wallY(21.1, 34, 56, 0, 26, (u, v) => {
        const x = Math.abs(((u - 34) % 4.4) - 2.2);
        return v < 13 + Math.sqrt(Math.max(0, 2.9 - x * x)) * 2.2 && v > 5 && x < 1.7 ? '#3a3a34' : null;
      });
      for (const s of [0, 1]) for (let k = 0; k < 7; k++) {
        const i = s ? 60 : 22;
        g.solid(i, 21 + k * 2.7, 0, 8, 2.7, 26 - k * 3.6, { top: '#5fa8c4', left: '#a8d8e8', right: ashlar(shade(terr, RIGHT), 5, 3, 1.6) });
        g.solid(i - 2.2, 21 + k * 2.7, 0, 2.2, 2.7, 27.4 - k * 3.6, masonry('#d8ccb0', k, 3, 1.6));
        g.solid(i + 8, 21 + k * 2.7, 0, 2.2, 2.7, 27.4 - k * 3.6, masonry('#d8ccb0', k, 3, 1.6));
      }
      g.solid(18, 40, 0, 54, 17, 3, { top: '#d8ccb0', left: ashlar('#a89c80', 3, 3, 2), right: ashlar('#c9bd9e', 4, 3, 2) });
      for (const i of [4, 11, 78, 85]) for (const j of [30, 42, 54]) g.pine(i, j, 0, 24, '#3f6a42');
      for (const [i, w] of [[0, 17], [73, 17]]) g.floor(i, 58, 0.1, w, 12, (u, v) => (Math.sin(u * 1.4) * Math.sin(v * 1.4) > 0.35 ? '#c0504a' : h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#7fa654' : '#6d9446'));
    }, (g, f) => {
      const gold = (i: number, j: number, z: number, h: number) => {
        g.solid(i - 0.7, j - 0.7, z, 1.4, 1.4, 2, plain('#e8dfc8'));
        g.statue(i, j, z + 2, h + 1.5, '#dca82e', pick(['up', 'staff', 'out', 'none'] as const, Math.round(i + j)));
      };
      for (const s of [0, 1]) for (let k = 0; k < 7; k++) {
        const i = s ? 60 : 22;
        const z = 26 - k * 3.6;
        g.wallY(21 + k * 2.7 + 2.75, i, i + 8, Math.max(0, z - 3.6), z, (u, v) => ((h2(Math.floor(u * 3), 3) + Math.floor(v + f * 2)) % 4 === 0 ? '#7cc0d8' : '#eef8fc'));
        if (k % 2 === 0) for (const e of [i - 1.1, i + 9.1]) gold(e, 22.3 + k * 2.7, z + 1.4, 9);
      }
      g.water(20, 42, 50, 13, f, '#3f8cac', 3.1);
      g.water(40, 57, 10, 13, f, '#3f8cac', 0.2);
      for (const e of [38.6, 50]) g.solid(e, 57, 0, 1.4, 13, 2.4, masonry('#d8ccb0', 5, 2.4, 1.6));
      const jet = (i: number, j: number, z: number, h: number, w: number) => {
        for (let y = 0; y < h; y += 0.5) {
          const q = w * (1 + (y / h) ** 3 * 2.4);
          g.dot(i, j, z + y, -q / 2 + (y / h) ** 2 * 2, 0, q, 0.5, (Math.floor(y) + f * 3) % 6 === 0 ? '#c4e2f0' : y > h * 0.8 ? 'rgba(255,255,255,0.78)' : '#ffffff');
        }
      };
      for (const i of [26, 32, 58, 64]) for (const j of [45, 52]) {
        jet(i, j, 3, 12 + (i % 3) * 2, 1);
        gold(i + 1.8, j, 3, 7);
      }
      // Samson tearing open the lion's jaws
      g.turn(45, 48.5, 3, 7, (v) => 3.4 - v * 0.2 + (h2(Math.floor(v), 3) % 3) * 0.2, '#b0a48c', (az, v) => (h2(Math.floor(az * 20), Math.floor(v), 2) % 3 === 0 ? '#968a72' : null));
      g.statue(45, 48.5, 10, 18, '#e0ae34', 'none');
      for (let y = 0; y < 9; y += 0.5) g.dot(45, 48.5, 10 + y, -7 + y * 0.35, 0, 5 + Math.sin(y * 0.7), 0.5, y > 5 ? '#b5821f' : y % 2 < 1 ? '#c9962a' : '#d8a62c');
      g.dot(45, 48.5, 19, -7, 0, 3.5, 1.5, '#e4b840');
      g.dot(45, 48.5, 17, -7, -0.5, 2, 1, '#6a4a14');
      jet(43.4, 48.5, 19, 54, 1.6);
      g.crowd(20, 60, 18, 9, 9, 134, 0.1, f);
      g.crowd(52, 60, 18, 9, 9, 135, 0.1, f);
    }),
  trevi: () =>
    scene(90, 70, 2, 3, (g) => {
      const T = '#e4d9be';
      // Palazzo Poli: giant Corinthian order, windows with pediments, attic with the papal arms
      const W = 90;
      const z1 = 92;
      const wall = plaster(shade(T, 0.84), 3);
      const pil = [2, 14, 26.4, 34.2, 53.4, 61.2, 73.6, 85.6];
      const P1 = shade('#f2ead6', 0.9);
      const face: Paint = (u, v) => {
        if (v > 88) return v > 91 ? P1 : v > 89.6 ? shade(T, 0.62) : P1;
        if (v > 80) return v < 81.4 || v > 86.6 ? P1 : u > 30 && u < 60 && v > 82.4 && v < 86 && letters('CLEMENS XII PONT MAX', 28, 3.6, () => null, '#6a5e48')(u - 31, v - 82.4) ? '#6a5e48' : shade(T, 0.88);
        if (v < 20) return ashlar(shade(T, 0.78), 5, 5, 3)(u, v);
        if (v < 21.6) return P1;
        for (const p of pil) {
          const x = u - p;
          if (x > -0.4 && x < 2.8) {
            if (v > 73) return v > 78.6 || h2(Math.floor(x * 4), Math.floor(v), 3) % 3 ? P1 : shade(T, 0.6);
            if (v < 24) return P1;
            if (x > 0 && x < 2.4) return x < 0.4 ? shade(T, 0.62) : Math.floor(x * 4) % 2 ? P1 : shade(T, 0.8);
          }
        }
        for (const c of [9.6, 21.8, 69, 81.2]) {
          const x = Math.abs(u - c);
          for (const [b, h, k] of [[28, 15, 0], [54, 12, 1]] as const) {
            const y = v - b;
            if (x < 1.9 && y > 0 && y < h) return x < 0.16 || Math.abs(y - h * 0.62) < 0.4 ? P1 : x > 1.7 ? shade(T, 0.6) : u > c ? '#5a6468' : '#444e54';
            if (x < 2.5 && y > -1.4 && y < h + 1) return P1;
            if (k ? x < 3 - Math.max(0, y - h - 1) * 0.7 && y >= h + 1 && y < h + 4.6 : x * x * 0.36 + (y - h - 1) ** 2 * 0.3 < 3.4 && y >= h + 1) return y < h + 1.8 ? P1 : shade(T, 0.76);
            if (k === 0 && x < 2.6 && y < -1.4 && y > -5) return (u * 2) % 1 < 0.5 ? P1 : shade(T, 0.6);
          }
        }
        // the triumphal arch: deep coffered niche between columns, reliefs at the sides
        const x = Math.abs(u - 44.9);
        const top = 60 + Math.sqrt(Math.max(0, 1 - (x / 6.4) ** 2)) * 13;
        if (x < 6.4 && v < top) {
          const e = Math.min(6.4 - x, (top - v) / 2.2);
          if (e < 0.5) return P1;
          if (v > 60) return Math.floor(Math.atan2(v - 60, (u - 44.9) * 2.2) * 5) % 2 && Math.floor(Math.hypot((u - 44.9) * 2.2, v - 60) / 2.4) % 2 ? shade(T, 0.5) : shade(T, 0.7);
          return u < 44.9 - 2 ? shade(T, 0.72) : u < 47 ? shade(T, 0.58) : shade(T, 0.5);
        }
        if (x < 7.4 && v < 60 + Math.sqrt(Math.max(0, 1 - (x / 7.4) ** 2)) * 15.4 && v > 22) return P1;
        for (const c of [31.3, 58.6]) {
          const q = Math.abs(u - c);
          if (q < 2 && v > 26 && v < 46 - q * q * 0.6) return shade(T, 0.55);
          if (q < 2.2 && v > 53 && v < 68) return v < 54 || v > 67 || q > 1.9 ? P1 : h2(Math.floor(u * 2), Math.floor(v / 1.5), 5) % 3 ? shade(T, 0.72) : P1;
        }
        return wall(u, v);
      };
      g.solid(0, 0, 0, W, 14, z1, { top: '#b5a88c', left: face, right: front({ wall: plaster(shade(T, 0.98), 4), u0: 0, u1: 14, z0: 0, z1, h: 10, w: 0.8, pitch: 4.4, floor: 22, sill: 8, glass: '#5a6468', frame: '#f6efde', cornice: '#f6efde', band: '#f2ead6' }) });
      // projecting centre: columns, entablature, attic, statues and shield
      for (const u of [29.4, 37.2, 52, 59.8]) g.turn(u, 15.2, 21, 58, (v) => (v < 2 || v > 56 ? 1.15 : v > 50 ? 1 : 0.86), '#efe6d0', (az, v) => (v > 50 && v < 56 ? (h2(Math.floor(az * 30), Math.floor(v), 3) % 3 ? null : '#b8ab8c') : (az * 18) % 1 < 0.25 ? '#d8cdb2' : null));
      g.solid(27, 14, 79, 35.6, 2.6, 8, { top: '#efe6d0', left: (u, v) => (v > 85.6 || v < 80.4 ? P1 : letters('CLEMENS XII PONT MAX', 33, 5, shade(T, 0.84), '#6a5e48')(u - 28.3, v - 80.6)), right: '#f2ead6' });
      g.solid(27, 6, 92, 35.6, 9.6, 14, { top: '#cdbf9e', left: (u, v) => (v > 104.4 || v < 93.4 ? P1 : Math.abs(u - 44.8) < 11 && v > 95 && v < 103 ? (Math.floor(v) % 2 && h2(Math.floor(u * 3), Math.floor(v), 3) % 4 ? shade(T, 0.62) : '#d0c4a6') : shade(T, 0.86)), right: '#ece2ca' });
      for (const u of [29.4, 37.2, 52, 59.8]) g.statue(u, 15.6, 87, 13, '#ece4d0', pick(['staff', 'out', 'none', 'up'] as const, Math.round(u)));
      g.wallY(14.1, 0, 27, 92, 96, (u, v) => (v > 95 || u % 1.1 < 0.5 ? P1 : null));
      g.wallY(14.1, 62.6, 90, 92, 96, (u, v) => (v > 95 || u % 1.1 < 0.5 ? P1 : null));
      // the papal arms: shield under the tiara, trumpeting Fames either side
      for (let y = 0; y < 15; y += 0.5) {
        const w = y < 9 ? 4.2 * Math.sqrt(Math.max(0.05, Math.sin(((y + 1.5) / 11) * Math.PI))) : 2.4 * Math.sqrt(1 - ((y - 9) / 6.2) ** 2);
        for (let q = -w; q < w; q += 0.5) g.dot(44.8, 15.6, 105 + y, q, 0, 0.5, 0.5, y > 9 ? (Math.floor(y) % 2 ? '#d8b85a' : '#f0e8d4') : Math.abs(q) > w - 1 || y < 1 ? '#f2ead6' : Math.abs(q + y * 0.4 - 1.6) < 0.8 ? '#b8a87e' : q < 0 ? '#c4b692' : '#d8ccae');
      }
      for (const u of [39.6, 50]) g.statue(u, 15.6, 105, 11, '#ece4d0', 'out');
      // Oceanus on his shell chariot in the niche, Abundance and Health at the sides
      g.statue(44.9, 15.4, 33, 26, '#f6f0e2', 'out');
      for (let x = -8; x <= 8; x += 0.5) g.dot(44.9, 15.6, 33, x, -1 - Math.abs(Math.sin(x * 0.9)) * 0.8 - (x / 8) ** 2 * 3, 0.5, 4, Math.floor(x * 1.2) % 2 ? '#d0c5aa' : '#efe7d4');
      for (const u of [31.3, 58.6]) g.statue(u, 14.8, 27, 16, '#ece4d0', u < 40 ? 'staff' : 'none');
      g.floor(0, 14, 0, 90, 56, setts('#8f887a', 1.1, 0.9));
      // the scogliera: tumbled travertine spilling into the basin
      const rocks: [number, number, number, number, number][] = [];
      for (let k = 0; k < 74; k++) {
        const n = h2(k, 131);
        const u = 5 + (n % 780) / 10;
        const v = ((n >>> 10) % 100) / 100;
        const mid = 1 - Math.abs(u - 44.9) / 42;
        rocks.push([u, 14.4 + v * (7 + mid * 8), 3 + (n >>> 17) % 4, 2 + (n >>> 20) % 2, (1 - v) * (8 + mid * 23) + 2 + (n >>> 23) % 4]);
      }
      rocks.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const [i, j, a, b, h] of rocks) g.solid(i, j, 0, a, b, h, rocky('#d0c4a8', Math.round(i * 7), '#e4dac0'));
      const horse = (i: number, j: number, z: number, s: number) => {
        const c = '#f4efe2';
        g.dot(i, j, z, -5, -7, 9, 5, c);
        g.dot(i, j, z, -5, -4, 9, 2, '#cfc5ac');
        for (let q = 0; q < 6; q += 0.5) g.dot(i, j, z, s * (3 + q * 0.6) - 1, -8 - q, 3.5, 0.5, q > 4 ? '#e4dcc6' : c);
        g.dot(i, j, z, s * 7 - 1.5, -14, 4, 2.5, c);
        g.dot(i, j, z, s * 4 - 2.5 * s, -13, 1.5, 5, '#d8ceb4');
        for (let q = 0; q < 6; q += 0.5) g.dot(i, j, z, s * (4 + q * 0.7), -4 - q * 0.6 + (q > 3 ? (q - 3) * 2 : 0), 1, 1, '#dcd3bc');
        for (let q = 0; q < 5; q += 0.5) g.dot(i, j, z, -s * (4 + q), -6 - Math.sin(q) * 2, 2, 1.5, '#e8e0ca');
      };
      horse(35, 25, 11, -1);
      horse(57, 25, 11, 1);
      g.statue(30, 24, 12, 15, '#f2ecdc', 'up');
      g.statue(61.6, 24, 12, 15, '#f2ecdc', 'out');
    }, (g, f) => {
      const J = (u: number) => 30 + 25 * Math.sqrt(Math.max(0, 1 - ((u - 45) / 43) ** 2)) ** 0.5;
      const pool = (z: number, grow: number, fn: Paint) => g.floor(1, 27, z, 88, 32, (u, v) => (v < J(u) + grow && v > 29 && u > 2 - grow && u < 88 + grow ? fn(u, v) : null));
      for (let z = 0; z < 4; z += 0.5) pool(z, 1.6, (u, v) => (v > J(u) ? (z > 3 ? '#efe6d0' : '#b0a488') : null));
      pool(2.4, 0, (u, v) => {
        const w = Math.floor(u + v);
        const n = h2(Math.floor((u - v + f * 1.5 + (h2(w, 5) % 9)) / 3.4), w, 3) % 11;
        return n === 0 ? '#d8f2f4' : n < 3 ? '#7cd0d8' : v - 29 < 1.4 ? '#b8ecee' : noise(u / 6, v / 5, 3) > 0.1 ? '#48b0c0' : '#3a9cb0';
      });
      // three falls stepping down the rocks
      const fall = (i: number, j: number, z0: number, z2: number, w: number) => g.wallY(j, i - w / 2, i + w / 2, z0, z2, (u, v) => ((h2(Math.floor(u * 3), 7) + Math.floor(v + f * 2.5)) % 5 === 0 ? '#9cd4e0' : (u * 2) % 1 < 0.5 ? '#ffffff' : '#e0f2f8'));
      fall(45, 21, 21, 32, 9);
      g.floor(39, 21, 21, 12, 3.4, '#7cc8d8');
      fall(45, 24.4, 11.5, 21, 13);
      g.floor(36, 24.4, 11.5, 18, 4, '#8fd2de');
      fall(45, 28.4, 2.6, 11.5, 19);
      for (const [i, z] of [[22, 13], [68, 13], [12, 8], [78, 8]]) fall(i, 27, 2.6, z, 2.4);
      for (let k = 0; k < 26; k++) {
        const n = h2(k, f + 3);
        g.dot(36 + (n % 18), 29 + ((n >>> 8) % 3), 2.6, 0, -((n >>> 12) % 4), 1.5, 0.5, '#ffffff');
      }
      for (let k = 0; k < 24; k++) {
        // coins glinting on the bottom
        const n = h2(k, 61);
        if ((k + f) % 3) g.dot(14 + (n % 62), 36 + ((n >>> 8) % 12), 2.4, 0, 0, 0.5, 0.5, '#f0d880');
      }
      for (let k = 0; k < 13; k++) {
        const u = 6 + k * 6.4;
        g.person(u, Math.min(68, J(u) + 2.6), 0.2, pick(CLOTH, k), undefined, 0);
      }
      g.crowd(1, 62, 88, 8, 20, 133, 0.2, f);
    }),
};
export const fountain = (p: Params): LandmarkSprite => (FOUNTAINS[String(p.style ?? '')] ?? FOUNTAINS.trevi)();

// ---------------------------------------------------------------- Aït Benhaddou

export function kasbah(): LandmarkSprite {
  const EARTH = ['#b8764a', '#a9693f', '#c48858', '#b07048', '#9f623c'];
  const zf = (i: number, j: number) => {
    const d = Math.hypot((i - 66) / 62, (j - 2) / 44);
    return Math.max(0, 74 * Math.max(0, 1 - d) ** 0.85 + noise(i / 9, j / 7, 5) * 3 * Math.min(1, Math.max(0, 1.05 - d) * 3));
  };
  return scene(128, 70, 2, 2, (g) => {
    g.terrain(0, 0, 128, 50, zf, (i, j, _z, s) => {
      const n = h2(Math.floor(i * 1.4), Math.floor(j * 1.4), 3) % 9;
      return s > 0.5 ? (n < 4 ? '#a87c58' : '#bd9068') : n < 2 ? '#b08a62' : n < 3 ? '#d8b48c' : '#c9a27a';
    });
    g.wallX(128, 0, 50, 0, 20, (u, v) => (v < zf(128, u) ? strata('#b08a62', 3, 5)(u, v) : null));
    const mud = (c: string, k: number, s: number): Paint => {
      const p = plaster(shade(c, k), s);
      return (u, v) => (h2(Math.floor(u * 3), Math.floor(v * 1.5), s) % 13 === 0 ? shade(c, k * 0.86) : p(u, v));
    };
    /** Tapering corner tower, its upper third carved with blind arches and lozenges. */
    const tower = (i: number, j: number, z: number, w: number, h: number, c: string, s: number) => {
      const carve = (k: number): Paint => (u, v) => {
        const t = (v - z) / h;
        const x = u % 1.25;
        if (t > 0.97) return shade(c, k * 1.12);
        if (t > 0.86) return Math.abs(x - 0.62) < 0.32 ? '#4a2a18' : shade(c, k * 1.06);
        if (t > 0.72) return (Math.floor(u * 2.4) + Math.floor(v / 1.5)) % 2 ? shade(c, k * 0.68) : shade(c, k * 1.06);
        if (t > 0.6) return Math.abs(x - 0.62) < 0.26 && t < 0.69 ? '#4a2a18' : shade(c, k);
        if (Math.abs((v - z) % 12 - 6) < 1.4 && Math.abs((u % 2.8) - 1.4) < 0.26) return '#3a2012';
        return mud(c, k, s)(u, v);
      };
      g.spire(i, j, z, w, h, carve(LEFT), carve(RIGHT), w * 0.8);
      const o = w * 0.1;
      for (const [a, b] of [[0, 0], [w * 0.62, 0], [0, w * 0.62], [w * 0.62, w * 0.62]]) g.solid(i + o + a, j + o + b, z + h, w * 0.18, w * 0.18, 4, plain(shade(c, 1.04)));
    };
    // houses climb the hill row by row, gaps and terraces between them
    for (let r = 0; r < 6; r++) {
      const j = 7 + r * 6;
      const half = 14 + r * 9;
      let i = 66 - half;
      let k = 0;
      while (i < 66 + half - 4) {
        const n = h2(k++, r, 17);
        const w = 5.5 + (n % 5);
        const z = Math.min(zf(i, j + 5.5), zf(i + w, j + 5.5)) - 1;
        const c = pick(EARTH, n >> 5);
        if (n % 7 === 0) {
          i += w * 0.7;
          continue;
        }
        if (n % 4 === 1 && r > 0) {
          tower(i, j, z, 5.4, 25 + (n >> 9) % 13, c, k);
          i += 6;
          continue;
        }
        const h = 9 + ((n >> 8) % 9);
        const f = (u0: number, q: number, len: number): Paint => (u, v) => {
          const x = u - u0;
          if (v > z + h - 1) return shade(c, q * 1.1);
          if (Math.abs((x % 2.8) - 1.4) < 0.3 && Math.abs(v - z - h * 0.62) < 1.2 && x < len - 0.6) return '#3a2012';
          if (q < 0.9 && Math.abs(x - 1.8) < 0.7 && v < z + 5.6) return '#4a2a18';
          return mud(c, q, k)(u, v);
        };
        g.solid(i, j, z, w, 5.4, h, { top: shade(c, 1.14), left: f(i, LEFT, w), right: f(j, RIGHT, 5.4) });
        g.solid(i, j + 5, z + h, w, 0.4, 1.4, plain(shade(c, 1.04)));
        g.solid(i + w - 0.4, j, z + h, 0.4, 5.4, 1.4, plain(shade(c, 1.04)));
        if (n % 5 === 2) g.solid(i + 0.6, j + 0.8, z + h, w * 0.5, 2.6, 5, plain(shade(c, 1.02)));
        i += w + (n % 3 === 0 ? 1.4 : 0.1);
      }
    }
    // the ruined granary on the summit
    const zt = zf(66, 4);
    g.solid(58, 1, zt - 6, 16, 6, 14, { top: '#c49a70', left: rubble('#96683f', 3), right: rubble('#b98a5a', 4) });
    for (let k = 0; k < 7; k++) g.solid(58 + k * 2.3, 5.4, zt + 8, 1.4, 1.4, 2 + (h2(k, 7) % 6), plain('#b58658'));
    g.solid(63, 2, zt + 8, 6, 4, 9, { top: '#c49a70', left: rubble('#96683f', 5), right: rubble('#b98a5a', 6) });
    // outer wall and gate towers
    g.solid(8, 44, 0, 112, 2.6, 12, { top: '#c08a58', left: mud('#b0744a', LEFT, 5), right: mud('#b0744a', RIGHT, 6) });
    g.merlons(8, 44, 12, 112, 2.6, '#b0744a', 2.4, 3);
    for (const i of [52, 66]) tower(i, 42, 0, 6.6, 30, '#b8764a', i);
    g.solid(58.6, 43.6, 0, 7.4, 3.6, 17, { top: '#c08a58', left: (u, v) => (Math.abs(u - 62.3) < 2 && v < 8 + Math.sqrt(Math.max(0, 4 - (u - 62.3) ** 2)) * 2 ? '#2a160c' : Math.abs(u - 62.3) < 2.6 && v < 9 + Math.sqrt(Math.max(0, 6.8 - (u - 62.3) ** 2)) * 2 ? '#d09a68' : mud('#b8764a', LEFT, 7)(u, v)), right: mud('#b8764a', RIGHT, 7) });
    // palms and almond trees on the bank, then the gravel bed of the Ounila
    g.floor(0, 46.6, 0.1, 128, 4.4, (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 3 ? '#8a9455' : '#768246'));
    g.bushes(0, 47, 128, 3.6, 0, 40, '#6f8a44', 5);
    for (let k = 0; k < 9; k++) g.palm(4 + k * 14.6, 48.4 + (k % 2) * 1.5, 0, 21 + (k % 4) * 3);
    g.floor(0, 51, 0, 128, 19, (u, v) => {
      const n = h2(Math.floor(u * 2), Math.floor(v * 2), 3) % 12;
      return n === 0 ? '#a88c6a' : n < 3 ? '#e4d2b0' : noise(u / 9, v / 4, 3) > 0.3 ? '#c4aa84' : '#d4bd98';
    });
  }, (g, f) => {
    g.floor(0, 53, 0.1, 128, 12, (u, v) => {
      const c = 58.6 + 2 * Math.sin(u / 15);
      const d = Math.abs(v - c);
      if (d > 2.3) return null;
      if (d > 1.9) return '#b0a080';
      const w = Math.floor(u + v);
      return h2(Math.floor((u - v + f * 1.5) / 3), w, 3) % 8 === 0 ? '#cfe4e8' : d > 1.2 ? '#8ab0b4' : '#6a98a4';
    });
    for (let k = 0; k < 7; k++) g.solid(61 + (k % 2), 53.6 + k * 1.6, 0, 1.6, 1, 1.8, plain('#c9b490'));
    for (let k = 0; k < 3; k++) {
      // a string of camels
      const at: V3 = [82 + k * 10 + f * 0.7, 65, 0];
      const c = pick(['#b08a5c', '#a07a4e', '#c09a6a'], k);
      g.dot(...at, -4.5, -10, 9, 4, c);
      g.dot(...at, -2, -12.5, 4, 3, shade(c, 1.1));
      g.dot(...at, -4.5, -7, 9, 1, shade(c, 0.7));
      for (const [x, q] of [[-4, 0], [-2.5, 1], [2, 0], [3.5, 1]]) g.dot(...at, x + ((q + f) % 2) * 0.5, -6, 1, 6, shade(c, 0.8));
      for (let q = 0; q < 6; q += 0.5) g.dot(...at, 4 + q * 0.7, -9 - Math.max(0, q - 1.5) * 1.3, 1.5, 1.5, c);
      g.dot(...at, 7, -16, 3.5, 2, c);
      g.dot(...at, -2.5, -11, 5, 3, pick(['#a83c30', '#3a5a7a', '#c98a34'], k));
      if (k < 2) g.person(82 + k * 10 + f * 0.7, 65, 9, pick(['#2f4f7a', '#d8d2c4'], k), '#8d5524');
    }
    g.crowd(54, 47, 18, 4, 6, 71, 0, f);
  });
}

// ---------------------------------------------------------------- Positano and the Amalfi coast

export function amalfi(): LandmarkSprite {
  const shore = (j: number) => 80 + 6 * Math.sin(j / 11 + 0.4) + j * 0.18;
  const cove = (j: number) => Math.max(0, 1 - Math.abs(j - 44) / 17);
  const zf = (i: number, j: number) => {
    const d = shore(j) - i;
    if (d <= 0) return -2;
    const beach = cove(j);
    const cliff = 15 * (1 - beach) * Math.min(1, d / 3);
    const up = 86 * Math.min(1, d / 86) ** 0.92 * (0.72 + 0.28 * (1 - j / 70)) * Math.min(1, Math.max(0, d - beach * 9) / 14 + 0.05);
    return Math.max(1, cliff + up * (1 - cliff / 60) + noise(i / 9, j / 9, 5) * Math.min(4, d * 0.2));
  };
  const roadZ = (i: number, j: number) => Math.abs(zf(i, j) - 42) < 2.2 && j < 66;
  return scene(128, 70, 2, 2, (g) => {
    // the Lattari ridge above, dropping seaward
    g.backdrop(24, 420, (x) => {
      const i = x >= g.gx ? (x - g.gx) / 2 : 0;
      const j = x < g.gx ? (g.gx - x) / 2 : 0;
      return Math.max(0, zf(Math.max(0, i), j)) + Math.max(0, 54 - Math.max(0, x - 200) * 0.32 + 16 * Math.sin(x / 23) + 7 * Math.sin(x / 9));
    }, (t, r) => (r > 0.78 ? '#a9a690' : r > 0.62 ? '#7d8f66' : t > 0.8 ? '#7a8468' : '#5f7a4e'), { seed: 12, scale: 22 });
    g.water(74, 0, 54, 70, 0);
    g.terrain(0, 0, 100, 70, (i, j) => Math.max(0, zf(i, j)), (i, j, z, s) => {
      const n = h2(Math.floor(i * 1.5), Math.floor(j * 1.5), 3) % 9;
      if (roadZ(i, j)) return '#8a8a86';
      if (z < 2.4) return n < 3 ? '#9a958a' : '#b0aa9c';
      if (s > 0.62) return n < 4 ? '#a59c86' : '#bdb49a';
      if (Math.floor(z / 5) % 2 && z > 24) return n < 2 ? '#a89f86' : '#7d9450';
      return n < 3 ? '#5f8040' : n < 6 ? '#76964a' : '#88a558';
    });
    g.wallY(70, 0, 88, 0, 80, (u, v) => (v < zf(u, 69.9) ? (v > zf(u, 69.9) - 1.5 ? '#6f8a48' : strata('#968c74', 3, 6)(u, v)) : null));
    // the sea hides what the relief paints beyond the shore
    g.floor(74, 0, 0, 54, 70, (u, v) => (u > shore(v) ? '#275a78' : null));
  }, (g, f) => {
    g.floor(74, 0, 0, 54, 70, (u, v) => {
      const d = u - shore(v);
      if (d < 0) return null;
      const w = Math.floor(u + v);
      const n = h2(Math.floor((u - v + f * 1.5 + (h2(w, 5) % 9)) / 4.5), w, 3) % 17;
      if (d < 0.6 + (n % 3) * 0.3) return '#e8f4f6';
      if (n === 0) return '#8fbccb';
      return d < 4 ? '#5fa6ab' : d < 9 ? '#43889f' : n < 3 ? '#3f7d97' : noise(u / 9, v / 9, 2) > 0.1 ? '#2f6b86' : '#275a78';
    });
    // houses stacked on the slope from back to front, lemon terraces between
    const P: [number, number, number][] = [];
    for (let r = 0; r < 15; r++) for (let k = 0; k < 20; k++) {
      const n = h2(k, r, 613);
      P.push([1 + k * 4.7 + (r % 2) * 2.2 + (n % 10) / 9, 1 + r * 4.6 + ((n >>> 5) % 10) / 9, n]);
    }
    P.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    const WALL = ['#f2e8d6', '#ecd8b0', '#e4b894', '#d99a7c', '#f0dcc4', '#e8c878', '#d8887a', '#f6f1e6'];
    for (const [i, j, n] of P) {
      const w = 4.4 + (n % 3) * 0.5;
      const d = shore(j + 3) - i - w;
      if (d < 2.5 || j > 65 || i + j > 122) continue;
      const z = zf(i + w / 2, j + 2);
      const town = cove(j) > 0.02 && d < 58;
      if (z < 2.5 && town) {
        // parasols in ranks on the pebbles
        for (let q = 0; q < 2; q++) {
          const u = i + 1 + q * 2.4;
          g.rod([u, j + 1, 1], [u, j + 1, 5], '#efe8d8', 0.5);
          for (let y = 0; y < 2; y += 0.5) g.dot(u, j + 1, 6.5, -1.6 * y - 0.5, y, 3.2 * y + 1, 0.5, q % 2 ? '#e08a34' : '#3a78b0');
        }
        continue;
      }
      if (roadZ(i + w / 2, j + 2)) continue;
      if (town ? n % 11 < 10 : n % 11 < 3) {
        const c = pick(WALL, n >>> 9);
        const h = 7 + ((n >>> 13) % 6) + (town ? 3 : 0);
        const z0 = Math.min(z, zf(i + w, j + 4.4), zf(i, j + 4.4)) - 1;
        const top = z + h;
        const fr = (u0: number, k: number): Paint => (u, v) => {
          if (v > top - 0.9) return shade(c, k * 1.1);
          const x = ((u - u0) % 2.2) - 1.1;
          const y = (top - v) % 5.6;
          if (Math.abs(x) < 0.4 && y > 1.8 && y < 4.8 && top - v < h) return Math.abs(x) > 0.3 ? shade('#5f8a6a', k) : '#4a5458';
          return h2(Math.floor(u * 2), Math.floor(v / 2), n) % 11 === 0 ? shade(c, k * 0.94) : shade(c, k);
        };
        g.wallY(j + 4.4, i, i + w, z0, top, fr(i, 0.8));
        g.wallX(i + w, j, j + 4.4, z0, top, fr(j, 0.99));
        g.floor(i, j, top, w, 4.4, shade(c, 1.06));
        const m = (n >>> 17) % 5;
        if (m === 0) g.gableX(i, j, top, w, 4.4, 2.8, '#b8704a', { over: 0.25, gable: shade(c, 0.98) });
        else if (m === 1) g.dome(i + w / 2, j + 2.2, top, 1.7, 3.2, c);
        else if (m === 2) g.tree(i + 1.6, j + 4.8, top - 4, 1.6, '#c4508c');
        if (n % 4 === 0) g.balconyY(i + 0.6, j + 4.4, top - 5.4, w - 1.2, '#4a4e50', 'iron', 0.8);
      } else if (n % 3) {
        g.tree(i + 2, j + 2, z, 2 + (n % 3) * 0.4, n % 5 === 0 ? '#4a6f3a' : '#6a9244');
        if (n % 2) for (let q = 0; q < 4; q++) g.dot(i + 2, j + 2, z + 3.4, -1.5 + (h2(q, n) % 7) * 0.5, (h2(q, n, 2) % 5) * 0.5 - 1, 0.5, 0.5, '#f0d040');
      } else if (d > 40) g.cypress(i + 2, j + 2, z, 11 + (n % 4), '#3f6238');
    }
    // Santa Maria Assunta with its majolica dome, over the beach
    const ci = shore(42) - 22;
    const cz = zf(ci + 5, 44) - 1;
    const c = '#f0e2c0';
    g.solid(ci, 38, cz - 6, 13, 9, 17, { top: c, left: front({ wall: plaster(shade(c, 0.8), 3), u0: ci, u1: ci + 13, z0: cz, z1: cz + 11, h: 5, w: 0.5, arch: true, pitch: 4, sill: 4, floor: 30, cornice: '#fbf6e8', glass: '#5a5248' }), right: plaster(c, 4) });
    g.drum(ci + 7, 42.4, cz + 11, 3.8, 4, '#f6eed8', (az, v) => (v > 0.8 && v < 3 && (az * 10) % 1 < 0.3 ? '#5a5248' : null));
    g.turn(ci + 7, 42.4, cz + 15, 10, (v) => 4.1 * Math.sqrt(Math.max(0, 1 - (v / 10) ** 2)), '#d8b040', (az, v) => ['#3f8a5a', '#d8b040', '#3a6ea8', '#e4c860'][(Math.floor(az * 26) + Math.floor(v / 1.4)) % 4]);
    g.dot(ci + 7, 42.4, cz + 25, 0, -4, 0.5, 5, '#8a7a4a');
    g.solid(ci + 11, 34, cz - 4, 3.4, 3.4, 27, { top: c, left: (u, v) => (Math.abs(u - ci - 12.7) < 0.7 && v > cz + 14 && v < cz + 20 ? '#4a4238' : Math.abs(v - cz - 12) < 0.6 ? '#fbf6e8' : shade(c, 0.8)), right: (u, v) => (Math.abs(u - 35.7) < 0.7 && v > cz + 14 && v < cz + 20 ? '#5a5044' : Math.abs(v - cz - 12) < 0.6 ? '#fbf6e8' : c) });
    g.spire(ci + 10.8, 33.8, cz + 23, 3.8, 5, () => '#3f8a5a', () => '#5aa874');
    // boats at the moorings, a hydrofoil leaving a wake
    for (let k = 0; k < 9; k++) {
      const n = h2(k, 77);
      const j = 26 + (n % 38);
      g.hull(shore(j) + 3 + (k % 3) * 4 + f * 0.3, j, 4.4, 1.6, 1.4, pick(['#f0ece0', '#3a78b0', '#c0503a'], k), { stripe: '#e8e2d2', deck: '#b08a5c' });
    }
    const b = 100 + f * 2;
    for (let k = 0; k < 30; k++) g.dot(b - k * 0.4, 16, 0, -k * 0.2, (k % 2 ? 1 : -1) * k * 0.12, 1.5, 0.5, 'rgba(255,255,255,0.75)');
    g.hull(b, 16, 13, 3, 2.6, WHITE, { stripe: '#2f6cb0', deck: '#e8e4d8' });
    g.solid(b + 3, 15, 2.4, 6, 2, 2.4, { top: '#f4f1e8', left: '#4a5a66', right: '#a9c0c8' });
    g.sail(96, 60, 0, 22, 12, '#f8f5ec', 'lateen');
    g.hull(92, 60, 9, 2.2, 1.8, WHITE, { stripe: '#c0503a' });
  });
}

// ---------------------------------------------------------------- Valletta

export function valletta(): LandmarkSprite {
  const LIME = ['#dcc08a', '#e4cd9c', '#d4b67e', '#ead8ae'];
  const GAL = ['#3f7a54', '#35688f', '#a8443a', '#3f7a54', '#c9a03a', '#6a8a94'];
  return scene(128, 70, 2, 2, (g) => {
    const zb = [40, 37, 33, 29];
    const roofD = '#8fa0aa';
    zb.forEach((z, r) => {
      const j = 1 + r * 9;
      g.solid(0, j, 0, 128, 9.4, z, { top: setts('#c9b68c', 2, 1.6), left: ashlar(shade('#cbb07a', LEFT), r, 4, 2.4), right: ashlar(shade('#cbb07a', RIGHT), r + 5, 4, 2.4) });
      const gap: [number, number][] = r === 1 ? [[58, 94]] : r === 2 ? [[24, 50]] : [];
      terrace(g, 0, 128, 8, 3, 17 + r, (i, w, hv) => {
        for (const [a, b] of gap) if (i + w > a && i < b) return null;
        const h = 19 + (hv % 11);
        return { i, j, w, d: 7.6, z, h, wall: pick(LIME, hv), mat: 'stone', win: { h: 6, w: 0.45, pitch: 2.6, floor: 9, frame: '#efe0ba', glass: '#4a4238', shutter: hv % 3 ? undefined : '#4a6a5a' }, cornice: '#efe0ba', roof: 'flat', bare: true, seed: hv % 97 };
      }).forEach((o) => {
        // gallariji: closed timber balconies stacked down the front
        const c = pick(GAL, o.seed);
        for (let q = z + 9.5; q + 8 < z + o.h; q += 9) if (h2(o.seed, Math.round(q)) % 4) g.balconyY(o.i + o.w * 0.24, j + 7.6, q, o.w * 0.5, c, 'box', 1.1);
      });
      if (r === 1) {
        // the Carmelite dome, and the spire of St Paul's beside it
        const c = '#e4cd9c';
        g.solid(59, j, z, 24, 8, 25, { top: c, left: front({ wall: ashlar(shade(c, LEFT), 3, 3, 1.8), u0: 59, u1: 83, z0: z, z1: z + 25, h: 10, w: 0.7, arch: true, pitch: 4.8, sill: 7, floor: 30, glass: '#4a4238', frame: '#f2e6c6', cornice: '#f2e6c6' }), right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
        g.drum(71, j + 4, z + 25, 6.6, 14, c, (az, v) => {
          const s = (az * 16) % 1;
          return v < 1.4 || v > 12.4 ? '#f2e6c6' : s < 0.24 ? '#f2e6c6' : s > 0.42 && s < 0.82 && v > 3 && v < 10.6 ? '#4a4238' : null;
        });
        g.dome(71, j + 4, z + 39, 7, 27, c, { ribs: 16 });
        g.drum(71, j + 4, z + 65, 1.5, 7, '#efe0ba', (az, v) => ((az * 6) % 1 < 0.4 && v < 6 ? '#4a4238' : null));
        g.dome(71, j + 4, z + 72, 1.6, 4, c);
        g.dot(71, j + 4, z + 76, 0, -4, 0.5, 5, '#6a5a3a');
        const t = (u0: number, k: number): Paint => (u, v) => (Math.abs(u - u0 - 3) < 1 && v % 13 > 4 && v % 13 < 10 ? '#4a4238' : v % 13 < 1 ? '#f2e6c6' : ashlar(shade(c, k), 5, 3, 1.8)(u, v));
        g.solid(86, j, z, 6, 6, 40, { top: c, left: t(86, LEFT), right: t(j, RIGHT) });
        g.turn(89, j + 3, z + 40, 52, (v) => 3.1 * (1 - v / 52) ** 1.05, roofD, (az, v) => ((az * 6) % 1 < 0.1 ? shade(roofD, 0.75) : v % 5 < 0.5 ? shade(roofD, 0.9) : null));
        g.dot(89, j + 3, z + 92, 0, -4, 0.5, 5, '#8a7a4a');
      }
      if (r === 2) {
        // St John's: a plain front between two square bell towers
        const c = '#e4cd9c';
        g.solid(28, j, z, 18, 7.6, 24, { top: c, left: (u, v) => (Math.abs(u - 37) < 1.5 && v < z + 9 ? '#5a4632' : Math.abs(u - 37) < 3 && v > z + 10.4 && v < z + 11.4 ? '#f2e6c6' : Math.abs(u - 37) < 1.2 && v > z + 13 && v < z + 19 ? '#4a4238' : ashlar(shade(c, LEFT), 3, 3, 1.8)(u, v)), right: ashlar(shade(c, RIGHT), 4, 3, 1.8) });
        for (const i of [24, 45]) {
          const f = (u0: number, k: number): Paint => (u, v) => (Math.abs(u - u0 - 2.5) < 0.9 && v > z + 26 && v < z + 34 ? '#4a4238' : Math.abs(v - z - 24) < 0.7 || v > z + 36.6 ? shade('#f2e6c6', k + 0.04) : ashlar(shade(c, k), 6, 3, 1.8)(u, v));
          g.solid(i, j + 1, z, 5, 5, 38, { top: c, left: f(i, LEFT), right: f(j + 1, RIGHT) });
          g.spire(i - 0.2, j + 0.8, z + 38, 5.4, 11, () => '#a8906a', () => '#cdb488');
        }
        g.clockOn('y', j + 6, 26.5, z + 20, 2);
      }
    });
    // the bastions: battered curtain, cordon, embrasures, a gardjola on the point
    const c = '#d4b980';
    for (let q = 0; q < 22; q += 1) g.wallY(37 + (22 - q) * 0.28, 0, 128, q, q + 1.1, ashlar(shade(c, LEFT - (q < 3 ? 0.14 : 0)), 7, 4, 2.6));
    g.solid(0, 36, 22, 128, 1.6, 1.4, plain('#ead8ae'));
    g.solid(0, 36, 23.4, 128, 1.2, 6, { top: '#e4cd9c', left: ashlar(shade(c, LEFT), 8, 3, 2), right: ashlar(c, 9, 3, 2) });
    for (let i = 6; i < 128; i += 11) g.wallY(37.3, i, i + 2, 25, 29.6, () => '#4a4030');
    g.spire(94, 34, 0, 20, 25, ashlar(shade(c, LEFT), 10, 4, 2.6), ashlar(shade(c, RIGHT), 11, 4, 2.6), 17);
    g.merlons(95.5, 35.5, 25, 17, 17, c, 3.4, 4);
    g.turn(111, 51, 23, 11, (v) => (v < 3 ? 1.2 + v * 0.36 : 2.3), '#e4cd9c', (az, v) => (v > 5 && v < 8 && (az * 6) % 1 < 0.3 ? '#4a4030' : null));
    g.dome(111, 51, 34, 2.5, 5, '#dcc08a');
    for (let k = 0; k < 9; k++) g.tree(8 + k * 9, 36.4, 23, 3, k % 2 ? '#5f8a48' : '#4f7a40');
    g.solid(0, 43, 0, 128, 3.4, 2, { top: setts('#d0bd92', 2, 1.6), left: '#8f7f5a', right: '#b5a47a' });
  }, (g, f) => {
    g.floor(0, 46.4, 0, 128, 23.6, (u, v) => (u > 93 && u < 115 && v < 54.4 ? null : '#275a78'));
    g.water(0, 46.4, 93, 23.6, f);
    g.water(93, 54.6, 35, 15.4, f);
    g.water(114.4, 46.4, 13.6, 8.4, f);
    g.crowd(0, 43.4, 92, 2, 10, 141, 2, f);
    for (let k = 0; k < 5; k++) {
      // luzzu: bright bands and the eye of Osiris at the bow
      const i = (k * 24 + f + 4) % 112;
      const j = 57 + ((k * 5) % 11);
      g.hull(i, j, 9, 2.6, 2.6, pick(['#2f6cb0', '#d8a834', '#3f8a5a'], k), { stripe: pick(['#e0b83a', '#b8443a', '#f0e6cc'], k), bow: 0.4, deck: '#c08a4a' });
      g.dot(i + 7.8, j + 1, 2.6, 0, 0, 1.5, 1, '#ffffff');
      g.dot(i + 7.8, j + 1, 2.6, 0.5, 0, 0.5, 1, '#1c1c1e');
      if (k % 2) g.person(i + 3, j, 2, pick(CLOTH, k));
    }
    const b = 60 - f * 1.5;
    g.hull(b, 66, 26, 5, 4, WHITE, { stripe: '#2f5a8a', deck: '#c9c2b2' });
    g.solid(b + 3, 64.4, 4, 17, 3.4, 4.4, { top: '#efeade', left: (u, v) => (v > 5.4 && v < 7.4 && (u - b) % 1.8 > 0.5 ? '#3a4a56' : '#d8d4c8'), right: '#f6f3ea' });
    g.solid(b + 13, 65, 8.4, 5, 2.4, 3, { top: '#efeade', left: '#4a5a66', right: '#a9c0c8' });
    g.turn(b + 8, 66, 8.4, 7, () => 1.1, '#c0443a', (_a, v) => (v > 5 ? '#26282a' : null));
  });
}
