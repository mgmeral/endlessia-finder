/** Props of Chapter 6, the Language of Light: a lighthouse, its engine room, the shore below it and the cave in the rock. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { faceLabel } from '../furniture-kit';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const RED = '#a83a2e';
const IRON = '#4b565c';
const GLASS = '#a9d2c8';

/** The bulb of the lamp: thick glass with a wire in it on a brass base. */
function bulb(k: Kit, i: number, j: number, z: number, lit = false) {
  k.tube(i, j, z, 1.5, 5, BRASS, { gloss: true });
  k.ell(i, j, z + 11, 3.1, 3.1, 7, lit ? '!#fffbe0' : '#e6efe9', { gloss: true });
  if (!lit) k.path([[i + 1.6, j + 2, z + 8], [i + 1.2, j + 2.6, z + 13], [i + 2.4, j + 1.6, z + 13], [i + 2.4, j + 1.2, z + 8]], 0.24, '#c98a3a');
}

/** The great lamp: a barrel lens of glass rings in a brass cage on an iron pedestal. `bulb`: it has one; `lit`: it burns. */
function lensLamp(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b / 2;
  const lit = !!it.p.lit;
  // radius of the lens at a height: widest in the middle
  const Z0 = 19;
  const H = 50;
  const R = (v: number) => 9.4 + Math.sin(v * Math.PI) * 4;
  const paint = (f: number) => (h: Hit) => {
    const seam = (h.u * 8 + 0.5) % 1;
    if (seam < 0.07) return BRASS;
    const du = (seam - 0.535) * 8.6;
    const dv = (h.v - 0.5) * 20;
    const d = Math.hypot(du, dv);
    // a bull's eye in every panel, rings above and below it
    const ring = d < 4.2 ? d % 1.4 : Math.abs(dv) % 2;
    if (lit) return ring < 0.4 ? '!#ffd772' : d < 1.4 ? '!#ffffff' : f ? '!#fff1b4' : '!#ffeaa0';
    return ring < 0.4 ? '#6fa39b' : d < 1.4 ? '#e2f4ee' : shade(GLASS, 0.9 + 0.22 * noise(h.u * 26, h.v * 7, 4));
  };
  return prop(a, b, (k, f) => {
    k.tube(m, n, 0, 14.5, 3, grit('#5b666b', 0.08));
    k.tube(m, n, 3, 8.6, 10, (h) => (h.f && (h.u * 10) % 1 < 0.1 ? shade(RED, 0.7) : RED), { r2: 7.4 });
    k.tube(m, n, 13, 14, 2.4, (h) => (h.f && h.v < 0.6 ? shade(IRON, 0.7) : IRON), { gloss: true });
    k.tube(m, n, 15.4, 12.6, 2.4, BRASS, { gloss: true });
    if (it.p.bulb) bulb(k, m, n, Z0 + 14, lit);
    else {
      k.tube(m, n, Z0 + 6, 1.5, 6, BRASS, { gloss: true });
      for (const [x, y, h] of [[-0.9, 0.9, 5], [0.8, 0.9, 3], [0.9, -0.6, 4]]) k.rod([m + x, n + y, Z0 + 12], [m + x * 1.5, n + y * 1.5, Z0 + 12 + h], 0.4, '#dfeae4', 0.12);
    }
    k.skin(64, 26, (u, v) => {
      const t = u * Math.PI * 2;
      return [m + Math.cos(t) * R(v), n + Math.sin(t) * R(v), Z0 + v * H];
    }, paint(f), { alpha: lit ? 0.86 : 0.72 });
    // the brass cage
    for (let c = 0; c < 8; c++) {
      const t = ((c + 0.54) / 8) * Math.PI * 2;
      if (Math.cos(t) + Math.sin(t) < -0.3) continue;
      k.path(Array.from({ length: 11 }, (_, s): V3 => [m + Math.cos(t) * (R(s / 10) + 0.3), n + Math.sin(t) * (R(s / 10) + 0.3), Z0 + (s / 10) * H]), 0.42, BRASS, { gloss: true });
    }
    k.tube(m, n, Z0 + H - 1, 10.6, 2.6, BRASS, { gloss: true });
    k.tube(m, n, Z0 + H + 1.6, 9.8, 7, RED, { r2: 3.4 });
    k.ell(m, n, Z0 + H + 11, 2.4, 2.4, 5.4, BRASS, { gloss: true });
    // the shutter lever on the side of the visitor
    k.box(m + 3.2, b - 4.6, 0, 5, 3.6, 12, wood('#5b3d28', 'z'), { soft: 0.4 });
    k.rod([m + 5.7, b - 2.4, 11], [m + 8.6, b - 0.8, 24], 0.5, STEEL);
    k.ell(m + 8.7, b - 0.7, 25, 1.1, 1.1, 2.6, '#1d2226', { gloss: true });
  }, lit ? 2 : 1, 2);
}

/** The clockwork that turned the lens: brass wheels in an iron frame, a crank and a drum of rope. */
function lensWinch(it: IsoItem): KitSprite {
  const { a, b } = it;
  const cog = (r: number) => (h: Hit) => {
    const d = Math.hypot(h.u, h.v);
    if (h.f === 1) return Math.floor(h.u * 14) % 2 ? BRASS : shade(BRASS, 0.7);
    return d < 0.6 ? '#5a4720' : d > r - 0.7 ? BRASS : Math.abs((Math.atan2(h.v, h.u) * 5) / Math.PI % 1) < 0.24 ? BRASS : '#4a3c20';
  };
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 5, RED, { soft: 0.4 });
    for (const i of [0.6, a - 1.8]) for (const j of [0.8, b - 2]) k.box(i, j, 5, 1.2, 1.2, 25, IRON);
    k.box(0.2, 0.4, 30, a - 0.4, b - 0.8, 2, IRON, { soft: 0.3 });
    k.wheel('j', a / 2, 4, 14, 3, 5, (h) => (h.f && Math.floor(h.v * 2.4) % 2 ? '#a08a5c' : '#c2ab7a'));
    k.wheel('j', 4.4, b - 2.8, 20, 3.4, 0.9, cog(3.4), { gloss: true });
    k.wheel('j', 8.2, b - 2, 13.4, 2.5, 0.9, cog(2.5), { gloss: true });
    k.wheel('j', 8.4, b - 3, 24, 1.7, 0.9, cog(1.7), { gloss: true });
    k.path([[a - 0.6, b / 2, 18], [a + 0.8, b / 2, 18], [a + 0.8, b / 2 + 2.6, 23]], 0.42, STEEL);
    k.rod([a + 0.8, b / 2 + 2.6, 23], [a + 2.6, b / 2 + 2.6, 23], 0.7, '#5b3d28');
  });
}

/** A pool among the rocks: clear water, a starfish, weed and one bright piece of glass. */
function tidePool(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    const c: V3 = [a / 2, b / 2, 1.2];
    k.skin(28, 8, (u, v) => {
      const t = u * Math.PI * 2;
      return [c[0] + Math.cos(t) * v * (a / 2 - 2.6), c[1] + Math.sin(t) * v * (b / 2 - 2.2), c[2]];
    }, (h) => {
      const w = noise(h.i * 0.7 + f * 0.5, h.j * 0.9, 6);
      return h.v > 0.9 ? '#cfe6e2' : w > 0.72 ? '#8ec8c9' : h.v < 0.5 ? '#2f7f8e' : '#4a9aa3';
    });
    // a starfish and the sea glass on the bottom
    for (let s = 0; s < 5; s++) {
      const t = (s / 5) * Math.PI * 2 + 0.4;
      k.rod([7, 8.6, 2.2], [7 + Math.cos(t) * 2.4, 8.6 + Math.sin(t) * 2.4, 1.6], 0.75, '#e0713a', 0.3);
    }
    k.ell(12.4, 8.6, 2.4, 1.2, 0.8, 1.7, '#59d0a0', { gloss: true });
    k.dot(12.6, 8.9, 3.8, 2, 2, '#e8fff4');
    // the rim of stones, with weed on some of them
    for (let s = 0; s < 22; s++) {
      const t = (s / 22) * Math.PI * 2;
      const r = 1.6 + (h2(s, 5) % 10) / 12;
      const tall = Math.cos(t) + Math.sin(t) < 0 ? 3.4 : 1.7;
      const stone = ['#7b7f80', '#6c7173', '#8a8b86'][h2(s, 3) % 3];
      k.ell(a / 2 + Math.cos(t) * (a / 2 - 1.8), b / 2 + Math.sin(t) * (b / 2 - 1.7), 0.8, r, r, r * tall, (h) => (h.z > r * tall * 0.6 && noise(h.i, h.j, s) > 0.62 ? '#5f7a3c' : grit(stone, 0.1)(h)));
    }
  }, 2, 1);
}

/** Nets hung to dry between two posts, with cork floats along the top. */
function fishingNets(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = b / 2;
  return prop(a, b, (k) => {
    for (const i of [1, a - 1]) {
      k.rod([i, m, 0], [i, m, 34], 0.8, wood('#7d6a52', 'z'));
      k.rod([i, 0.6, 0], [i, m, 14], 0.5, '#6b5a45');
      k.rod([i, b - 0.6, 0], [i, m, 14], 0.5, '#6b5a45');
    }
    const top = (u: number) => 32 - Math.sin(u * Math.PI) * 5;
    k.skin(56, 34, (u, v) => [1 + u * (a - 2), m + 0.4 + Math.sin(u * 14 + v * 3) * 0.7 + v * 0.8, top(u) - v * (24 + Math.sin(u * 9) * 3)], (h) => {
      const x = (h.u * 30 + h.v * 14) % 1;
      const y = (((h.u * 30 - h.v * 14) % 1) + 1) % 1;
      if (h.v > 0.97) return '#33554a';
      return x < 0.26 || y < 0.26 ? (h2(Math.floor(h.u * 9), Math.floor(h.v * 5)) % 4 ? '#47705f' : '#5b8a74') : null;
    });
    for (let n = 0; n <= 7; n++) k.ell(2.4 + (n * (a - 4.8)) / 7, m + 0.5, top((1.4 + (n * (a - 4.8)) / 7) / (a - 2)) + 0.6, 1, 0.8, 1.8, n % 3 === 1 ? RED : '#c79a62');
    k.path(Array.from({ length: 9 }, (_, n): V3 => [1 + (n * (a - 2)) / 8, m, top(n / 8) + 1]), 0.24, '#b7a67c');
  });
}

/** A bell buoy lying where the storm left it: a red float, a cage and a bell without a tongue. */
function bellBuoy(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const n = b / 2;
  return prop(a, b, (k) => {
    k.ell(m, n, 1, m, n, 3, grit('#b39a6c', 0.1));
    k.turn(m, n, [[2, 2.6], [5, 4.6], [11, 4.6], [14, 3]], (h) => (noise(h.i * 0.8, h.z * 0.4, 9) > 0.7 ? '#7a4a34' : h.z > 7 && h.z < 10 ? '#e8e2d2' : RED));
    for (let c = 0; c < 4; c++) {
      const t = (c / 4) * Math.PI * 2 + 0.3;
      k.rod([m + Math.cos(t) * 3, n + Math.sin(t) * 3, 13], [m + Math.cos(t) * 1, n + Math.sin(t) * 1, 34], 0.32, IRON);
    }
    k.turn(m, n, [[19, 2.3], [21, 1.8], [26, 1.4], [28, 0.4]], BRASS, { gloss: true });
    k.tube(m, n, 33, 1.5, 1.6, IRON);
    k.ell(m, n, 36.4, 1.3, 1.3, 3, RED, { gloss: true });
  });
}

/** The ship register, open: columns of ships, ports and calls, a ribbon between the pages. */
function shipRegister(it: IsoItem): KitSprite {
  const { a, b } = it;
  const z = lift(it);
  return prop(a, b, (k) => {
    k.box(0, 0, z, a, b, 1, '#1f3f5c', { soft: 0.2 });
    k.skin(18, 6, (u, v) => [0.4 + u * (a - 0.8), 0.4 + v * (b - 0.8), z + 1.2 + Math.abs(Math.sin(u * Math.PI * 2)) * 1.3], (h) => {
      if (Math.abs(h.u - 0.5) < 0.025) return '#b9ab8c';
      const side = (h.u * 2) % 1;
      const row = (h.v * 6) % 1;
      if (h.v < 0.12) return side > 0.15 && side < 0.8 ? '#7a2f35' : '#f3ecd8';
      return row > 0.35 && row < 0.7 && ((side > 0.1 && side < 0.36) || (side > 0.44 && side < 0.66) || (side > 0.76 && side < 0.9)) ? '#5d6470' : '#f3ecd8';
    });
    k.quad([a / 2 - 0.25, 0.3, z + 1.5], [a / 2 + 0.25, 0.3, z + 1.5], [a / 2 + 0.25, b + 0.3, z + 1.1], [a / 2 - 0.25, b + 0.3, z + 1.1], '#a83232');
  });
}

/** An open crate packed with straw. `bulb`: the spare bulb lies in it; `v`: what else does. */
function strawCrate(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  return prop(a, b, (k, f) => {
    const c = v % 2 ? '#a5804f' : '#96744a';
    const slat = (h: Hit) => (h.f && (h.v % 4 < 0.5 || h.u < 0.9 || h.u > a - 0.9) ? shade(c, h.v % 4 < 0.5 ? 0.55 : 0.86) : wood(c, 'i')(h));
    k.box(0, 0, 0, a, b, 11.5, slat, { soft: 0.2 });
    k.box(0.9, 0.9, 11.5, a - 1.8, b - 1.8, 0.2, '#8a6d35');
    for (let n = 0; n < 60; n++) {
      const i = 1.2 + (h2(n, v, 1) % 76) / 10;
      const j = 1.2 + (h2(n, v, 2) % 76) / 10;
      const t = (h2(n, v, 3) % 63) / 10;
      const z = 12 + (h2(n, v, 4) % 20) / 10;
      k.wire([i, j, z], [i + Math.cos(t) * 1.8, j + Math.sin(t) * 1.8, z + (h2(n, v, 5) % 14) / 10], ['#e2c878', '#cbaa58', '#f0dc98'][n % 3], 2);
    }
    if (it.p.bulb) {
      k.ell(5, 5.4, 14.4, 1.9, 1.9, 4, '#dcecea', { gloss: true });
      k.rod([6.4, 5.4, 14], [8.4, 5.4, 13.4], 1, BRASS);
      if (f) glint(k, 5.4, 5.8, 18);
    } else if (v % 3 === 0) k.rod([3, 6.6, 13.6], [6, 4.4, 14], 0.9, '#4d7a55', 0.5);
    for (const i of [0, a - 0.8]) k.box(i, 0, 11.5, 0.8, b, 1.4, wood(c, 'j'));
    for (const j of [0, b - 0.8]) k.box(0, j, 11.5, a, 0.8, 1.4, wood(c, 'i'));
  }, it.p.bulb ? 2 : 1, 1);
}

/** Two shelves of glass battery jars: lead plates in clear acid, joined by copper straps. */
function jarBatteries(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    for (const i of [0, a - 1.2]) for (const j of [0, b - 1.2]) k.box(i, j, 0, 1.2, 1.2, 33, wood('#5b4531', 'z'));
    for (const z of [3, 20]) {
      k.box(0, 0, z, a, b, 1.6, wood('#6e543b', 'i'), { soft: 0.2 });
      const jars = 6;
      for (let n = 0; n < jars; n++) {
        const i = 1.6 + n * ((a - 3.2) / jars);
        const j = b - 4.6;
        for (let p = 0; p < 3; p++) k.box(i + 0.5 + p * 1, j + 0.6, z + 2.6, 0.4, 2.4, 6.4, p % 2 ? '#6a4a3a' : '#5b6468');
        k.box(i, j, z + 1.6, 3.6, 3.8, 9.6, (h) => (h.f && h.v > 7.4 ? '#eef7f6' : '#9fcfd2'), { alpha: 0.42 });
        for (const s of [0.6, 2.6]) k.tube(i + s, j + 1.9, z + 11, 0.4, 1.8, s < 1 ? '#b9653a' : STEEL);
        if (n) k.wire([i - 2.2, j + 1.9, z + 12.8], [i + 0.6, j + 1.9, z + 12.8], '#c9713f', 3);
        // the last breath of the batteries
        if (z > 10 && n % 2 === 0) for (let p = 0; p < 3; p++) k.dot(i + 1 + p * 0.8, b - 0.6, z + 3.6 + ((p * 2.3 + f * 1.6 + n) % 5), 2, 2, '#ffffff');
      }
    }
    k.wire([a - 1, b - 2, 32], [a - 0.4, 0.4, 40], '#22282b', 2);
  }, 2, 2);
}

/** The engine that made the light: one lying cylinder, a tall flywheel and a belt to the dynamo. */
function lightEngine(it: IsoItem): KitSprite {
  const { a, b } = it;
  const green = '#3f6b55';
  const disc = (r: number, c: string) => (h: Hit) => {
    if (h.f === 1) return shade(c, 0.86);
    const d = Math.hypot(h.u, h.v);
    if (d < 1.4) return BRASS;
    if (d > r - 1.5) return c;
    return Math.abs(Math.sin(Math.atan2(h.v, h.u) * 3)) < 0.24 ? c : null;
  };
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 4, grit('#6f706b', 0.08), { soft: 0.4 });
    k.box(2, 3, 4, 27, 11, 6, green, { soft: 0.5 });
    // the cylinder with its cooling fins, the valve gear and the exhaust
    k.wheel('i', 9.5, 8.4, 17, 4, 13, (h) => (h.f ? (h.v % 1.6 < 0.7 ? shade(green, 0.68) : green) : STEEL));
    k.wheel('i', 17.4, 8.4, 17, 3, 3, STEEL, { gloss: true });
    k.rod([18.8, 8.4, 17], [24.4, 10, 20], 0.9, STEEL);
    k.path([[5, 7, 26], [5, 7, 36], [5, 1.4, 38]], 1, '#3a4145');
    k.tube(9.8, 8, 26, 1.7, 5, BRASS, { gloss: true });
    k.ell(9.8, 8, 32, 1.9, 1.9, 3.4, BRASS, { gloss: true });
    k.box(23, 4, 10, 5, 8, 8, green, { soft: 0.5 });
    k.rod([25.4, 3, 20], [25.4, 17, 20], 0.8, STEEL);
    k.wheel('j', 25.4, 15.6, 22, 7.4, 2, disc(7.4, RED), { gloss: true });
    // the dynamo and the belt between them
    k.box(33, 4, 4, 8, 11, 3, IRON, { soft: 0.3 });
    k.wheel('j', 37, 9, 12.6, 3.4, 8, (h) => (h.f ? (h.v % 2 < 0.4 ? '#8c5a35' : '#2f4a5c') : BRASS));
    k.wheel('j', 37, 15.6, 12.6, 2, 1.6, disc(2, STEEL));
    for (const s of [-1, 1]) k.rod([25.4 + (s < 0 ? 0 : 2), 16, 22 + s * 17], [37, 16, 12.6 + s * 4.6], 0.4, '#4a3324');
    k.path([[41, 6, 10], [41.4, 6, 4], [41.6, 2, 2]], 0.34, '#22282b');
  });
}

/** Four hand lanterns on a ledge, each with the year of its keeper; every one is a lantern of its time. */
function lanternRow(it: IsoItem): KitSprite {
  const { a, b } = it;
  const YEARS = ['1911', '1934', '1958', '1987'];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 13, (h) => shade('#7a7f80', 0.84 + 0.3 * noise(h.i * 0.5 + h.j * 0.3, h.z * 0.16 + h.j * 0.4, 12)), { soft: 1 });
    YEARS.forEach((year, n) => {
      const i = 5.6 + n * 11;
      const j = b / 2 + 0.6;
      const c = ['#8a6a2c', '#5a4a3a', '#a83a2e', '#c8a83a'][n];
      const flame = (n + f) % 2 ? '!#ffdf90' : '!#ffd070';
      k.tube(i, j, 13, 2.5, 3, c, { r2: 2.1, gloss: true });
      if (n === 0) {
        // brass, with a tall chimney
        k.turn(i, j, [[16, 1.4], [19, 1.9], [25, 1], [28, 0.9]], (h) => (h.z < 21 ? flame : '#f4e2b0'));
        k.tube(i, j, 28, 1.3, 1.2, c);
      } else if (n === 1) {
        // four panes in a black frame
        k.box(i - 1.8, j - 1.8, 16, 3.6, 3.6, 9, (h) => (h.f && (h.u < 0.45 || h.u > 3.1) ? c : flame));
        k.turn(i, j, [[25, 2.8], [28, 1.4], [30, 0.5]], c);
      } else if (n === 2) {
        k.turn(i, j, [[16, 1.2], [19, 2.1], [23, 1.9], [25, 1]], (h) => ((h.u * 4) % 1 < 0.08 ? c : flame));
        k.tube(i, j, 25, 1.7, 2.6, c, { r2: 1 });
      } else {
        // a round lamp with a handle on top
        k.wheel('j', i, j, 20, 2.6, 3, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 2 ? flame : '#e8e2d2') : c), { gloss: true });
      }
      k.path([[i - 1.8, j, 24], [i - 1.4, j, n === 3 ? 30 : 33], [i + 1.4, j, n === 3 ? 30 : 33], [i + 1.8, j, 24]], 0.2, '#3a3f3c');
    });
    k.after((ctx) => YEARS.forEach((year, n) => faceLabel(ctx, k.gx, k.gy, 'y', 5.6 + n * 11 - 4.5, b, 9, 9, year, '#22282b', '#cfc7ae')));
  }, 2, 2);
}

export const CHAPTER_006_PROPS: PropSet = {
  lensLamp, lensWinch, tidePool, fishingNets, bellBuoy, shipRegister, strawCrate, jarBatteries, lightEngine, lanternRow,
};
