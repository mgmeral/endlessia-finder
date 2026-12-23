/** Props of Chapter 5, the Stage of Strings: the puppets, their stage and the rooms of a small puppet theatre. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite, type Mat } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const THREAD = '#d9d2c0';
const VELVET = '#8c2430';

/** The five characters: gown, face. Each one also has things of its own (crown, hat, crescent, ears, beak). */
const CAST: Record<string, readonly [gown: string, face: string]> = {
  king: ['#a83232', '#f0c8a0'],
  fisher: ['#2f6f8c', '#e2b48c'],
  moon: ['#3a4680', '#f4eeda'],
  fox: ['#4a6b3a', '#e0813a'],
  bird: ['#7a4a8c', '#7fc4d8'],
};

/** A marionette with its feet at height z, hanging from a control bar at height `top`. It looks out toward the viewer. */
function marionette(k: Kit, i: number, j: number, z: number, who: string, top: number) {
  const [gown, face] = CAST[who];
  const cloth: Mat = (h) => (h.f === 1 && (h.u * 11) % 1 < 0.16 ? shade(gown, 0.8) : h.v > 0 && h.z < z + 4.2 ? shade(gown, 1.3) : gown);
  // the point of the face at an angle (0 = straight out) and a height
  const at = (a: number, h: number, r = 2): [number, number, number] => [i + Math.sin(a + 0.7) * r, j + Math.cos(a + 0.7) * r, z + 20.5 + h];
  for (const s of [-1, 1]) {
    k.rod([i + s * 0.8, j - s * 0.5, z + 4], [i + s * 0.8, j - s * 0.5, z + 0.8], 0.4, '#c69a6a');
    k.ell(i + s * 0.8 + 0.3, j - s * 0.5 + 0.4, z + 0.7, 0.75, 0.75, 0.9, '#3b2618');
  }
  k.turn(i, j, [[z + 3, 2.7], [z + 8, 2.1], [z + 14.5, 1.35], [z + 16.4, 0.7]], cloth);
  const hand = (s: number): [number, number, number] => [i + s * 2.7 + 0.4, j - s * 1.4 + 0.6, z + 9.4];
  for (const s of [-1, 1]) {
    k.rod([i + s * 1.1, j - s * 0.6, z + 14.4], hand(s), 0.75, gown, 0.6);
    k.ell(...hand(s), 0.62, 0.62, 1.4, who === 'bird' ? '#7fc4d8' : who === 'fox' ? '#3b2618' : face);
  }
  k.ell(i, j, z + 20.5, 2.05, 2.05, 4.9, face);
  for (const s of [-1, 1]) k.dot(...at(s * 0.42, 0.9, 2.1), 2, 3, '#1b1410');
  if (who === 'king') {
    k.tube(i, j, z + 23.6, 1.75, 2.2, '#e0b354', { gloss: true });
    for (let n = 0; n < 7; n++) k.rod([i + Math.cos(n * 0.9) * 1.6, j + Math.sin(n * 0.9) * 1.6, z + 25.6], [i + Math.cos(n * 0.9) * 1.9, j + Math.sin(n * 0.9) * 1.9, z + 28.4], 0.36, '#e0b354', 0.14);
    k.ell(...at(0, -3.4, 1.7), 0.9, 0.9, 1.7, '#efe9dc');
    k.tube(i, j, z + 14.6, 1.7, 1.6, '#efe9dc', { r2: 1.2 });
  } else if (who === 'fisher') {
    k.tube(i, j, z + 23, 3.4, 0.7, '#d9b25a');
    k.tube(i, j, z + 23.7, 1.7, 3.2, (h) => (h.f && h.v < 1 ? '#7d3a2a' : '#d9b25a'), { r2: 1.1 });
    k.rod([i + 3, j - 0.8, z + 2], [i + 3.4, j - 1.2, z + 30], 0.24, '#8a5a32', 0.16);
    k.wire([i + 3.4, j - 1.2, z + 30], [i + 5, j - 1, z + 14], THREAD);
    k.ell(i + 5, j - 1, z + 12, 0.45, 0.45, 2, '#c4ccd2', { gloss: true });
  } else if (who === 'moon') {
    // a crescent stands behind its head
    for (let t = 0; t <= 26; t++) {
      const a = -0.75 + (t / 26) * (Math.PI + 1.5);
      const r = 0.3 + Math.sin((t / 26) * Math.PI) * 0.75;
      k.ell(i - 1.2 + Math.cos(a) * 2.7, j - 1.2 - Math.cos(a) * 2.7, z + 21.6 + Math.sin(a) * 7.6, r * 0.6, r * 0.6, r * 2.4, '#e8cf74');
    }
    for (const [u, h] of [[0.5, 6], [0.2, 11], [0.72, 9]]) k.dot(i + Math.cos(u * 6.3) * 0 + Math.sin(u * 2 - 0.3) * 2, j + 2, z + h, 2, 2, '#e8cf74');
  } else if (who === 'fox') {
    for (const s of [-1, 1]) k.tube(i + s * 1, j - s * 1, z + 23.4, 0.95, 5.4, (h) => (h.v > 3.6 ? '#3b2618' : face), { r2: 0.12 });
    k.ell(...at(0, -1.6, 2), 0.85, 0.85, 1.6, '#fff6e8');
    k.dot(...at(0, -0.8, 2.9), 3, 2, '#1b1410');
    k.ell(i - 2.4, j - 0.6, z + 5, 0.9, 0.9, 4.6, '#e0813a');
    k.ell(i - 2.7, j - 0.6, z + 9.4, 0.6, 0.6, 1.8, '#fff6e8');
  } else {
    k.rod(at(0, -0.6, 1.9), at(0, -2, 3.6), 0.62, '#e8b923', 0.1);
    k.rod([i, j, z + 24.6], [i - 0.8, j - 0.8, z + 30], 0.5, '#c8382c', 0.12);
    k.rod([i + 0.4, j - 0.4, z + 24.8], [i + 0.9, j - 0.9, z + 28.4], 0.4, '#c8382c', 0.12);
    for (const s of [-1, 1]) for (let n = 0; n < 3; n++) k.ell(i + s * (2.1 + n * 0.5), j - s * (1.1 + n * 0.3), z + 11.6 - n * 2.4, 0.9, 0.9, 2.2, n % 2 ? '#6ab0c6' : '#7fc4d8');
  }
  k.rod([i - 2.6, j + 0.2, top], [i + 2.6, j + 0.2, top], 0.34, '#8a5a32');
  const head: [number, number, number] = [i, j, z + 24];
  k.wire(head, [i, j + 0.2, top], THREAD);
  for (const s of [-1, 1]) k.wire(hand(s), [i + s * 2.4, j + 0.2, top], THREAD);
}

/** One puppet standing on the stage, its strings going up to the beam (`who`, `lift`). */
const puppet = (it: IsoItem) => prop(it.a, it.b, (k) => marionette(k, it.a / 2, it.b / 2, lift(it), String(it.p.who), lift(it) + 40));

/** The rack the puppets rest on: a beam with five hooks and brass name plates; `who`: the ones that hang there. */
function puppetRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const who = String(it.p.who ?? '').split(',');
  return prop(a, b, (k) => {
    for (const i of [1, a - 1]) {
      k.box(i - 0.8, b / 2 - 0.8, 1.6, 1.6, 1.6, 41, wood('#6b4a32', 'z'), { soft: 0.2 });
      k.box(i - 0.9, 0, 0, 1.8, b, 1.8, wood('#5b3d28', 'j'), { soft: 0.2 });
    }
    k.box(0, b / 2 - 0.7, 40, a, 1.4, 2.6, wood('#7d5636', 'i'), { soft: 0.2 });
    k.box(0, b / 2 - 0.5, 4, a, 1, 1.6, wood('#6b4a32', 'i'));
    Object.keys(CAST).forEach((name, n) => {
      const i = 5 + n * ((a - 10) / 4);
      k.box(i - 1.7, b / 2 + 0.7, 40.4, 3.4, 0.2, 1.8, BRASS);
      k.path([[i, b / 2 + 0.6, 39.8], [i, b / 2 + 0.9, 38.4], [i, b / 2 + 0.4, 37.6]], 0.2, STEEL);
      if (who.includes(name)) marionette(k, i, b / 2 + 0.9, 6.5, name, 37.4);
    });
  });
}

/** The stage: a raised deck of boards with a carved front and a row of footlights. */
function puppetStage(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 9, (h) => {
      if (h.f === 0) return h.v % 4 < 0.16 || (h.u + Math.floor(h.v / 4) * 13) % 26 < 0.16 ? '#4a3222' : wood(noise(h.u * 0.1, h.v * 0.1, 3) > 0.5 ? '#9a7049' : '#92693f', 'i')(h);
      const u = (h.f === 1 ? h.u : h.u) % 12.6;
      if (h.v > 7.8) return '#c9a14a';
      if (h.v < 1) return '#33191b';
      return u > 1 && u < 11.6 && h.v > 1.9 && h.v < 7 ? (u < 1.3 || u > 11.3 || h.v < 2.3 || h.v > 6.6 ? '#c9a14a' : '#5b2228') : '#7a2f35';
    });
    for (let n = 0; n < 9; n++) {
      const i = 5 + n * ((a - 10) / 8);
      k.box(i - 1.3, b - 1.6, 9, 2.6, 1.2, 1.4, '#3a3f3c', { soft: 0.2 });
      k.ell(i, b - 1.9, 10.6, 0.9, 0.5, 1.2, '!#ffe6a0');
    }
  });
}

/** The arch over the middle of the stage, behind the puppets: gilded posts, tied-back velvet, a scalloped valance and the beam the puppets hang from. */
function stageFrame(it: IsoItem): KitSprite {
  const { a, b } = it;
  const fold = (u: number) => 0.86 + 0.26 * Math.abs(Math.sin(u * 2.1));
  return prop(a, b, (k) => {
    for (const s of [0, 1]) {
      const i = s ? a - 2 : 0;
      k.box(i, 0, 9, 2, b, 44, (h) => (h.f && (h.v % 11 < 0.8 || Math.abs(h.u - 1) < 0.28) ? '#e8cf86' : BRASS), { soft: 0.3 });
      // the curtain: full at the top, gathered at a cord, falling loose below it
      k.skin(12, 14, (u, v) => {
        const z = 9.2 + v * 38;
        const w = v < 0.36 ? 3.4 + (0.36 - v) * 3 : 3.4 + (v - 0.36) * 11;
        const x = 1.6 + u * w;
        return [s ? a - x : x, 0.5 + Math.sin(u * 15) * 0.28, z];
      }, (h) => (Math.abs(h.v - 0.36) < 0.025 ? '#e0b354' : h.v < 0.05 ? '#e0b354' : shade(VELVET, fold(h.u * 7))));
    }
    k.skin(76, 5, (u, v) => {
      const drop = 7.5 + Math.abs(Math.sin(u * Math.PI * 7)) * -3;
      return [1.4 + u * (a - 2.8), b * 0.6 + Math.sin(u * 90) * 0.2, 54 - v * drop - v * 2];
    }, (h) => (h.v > 0.84 ? '#e0b354' : shade(VELVET, 1.06 * fold(h.u * 44))));
    k.box(0, 0, 52.6, a, b, 3.2, (h) => (h.f === 2 && (h.v < 0.5 || h.v > 2.7) ? '#e8cf86' : h.f === 2 && h.u % 4 < 0.3 ? '#a37f34' : BRASS), { soft: 0.2 });
  });
}

/** A row of folding velvet seats, their backs to us: they look at the stage. */
function velvetSeats(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = Math.round(a / 7.5);
  const w = a / n;
  return prop(a, b, (k) => {
    for (let s = 0; s <= n; s++) k.box(Math.min(a - 0.9, s * w - (s ? 0.45 : 0)), 1.6, 0, 0.9, b - 3, 12.5, (h) => (h.f === 0 ? '#8a5f3a' : '#3a2a22'), { soft: 0.2 });
    for (let s = 0; s < n; s++) {
      const i = s * w + 0.95;
      const c = shade(VELVET, 0.94 + (h2(s, a, it.i) % 3) * 0.06);
      const worn = (h: Hit) => (noise(h.i * 0.9 + s * 3, h.z * 0.3 + h.j, 8) > 0.8 ? shade(c, 1.1) : grit(c, 0.05)(h));
      k.box(i, 1.8, 6.4, w - 1.9, b - 4, 2.6, worn, { soft: 0.6 });
      k.skin(6, 6, (u, v) => [i + u * (w - 1.9), b - 2.4 + v * 1.1 + 0.5, 6 + v * 14 + Math.sin(u * Math.PI) * 1.6 * v], (h) => (h.u < 0.09 || h.u > 0.91 || h.v > 0.93 ? '#4a2f20' : (Math.abs(((h.u * 3) % 1) - 0.5) < 0.09 && Math.abs(((h.v * 3) % 1) - 0.5) < 0.09 ? shade(c, 0.7) : worn(h))));
      k.box(i, b - 2.9, 6, w - 1.9, 1, 13.4, worn, { soft: 0.4 });
    }
  });
}

/** The prompter's stand: a slim lectern with the open play on it and a small lamp. */
function promptStand(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.turn(a / 2, b / 2, [[0, 2.6], [1.2, 2.4], [2.6, 0.8], [6, 0.55], [18, 0.55], [20, 0.9]], '#5b3d28');
    k.skin(8, 6, (u, v) => [u * a, 0.4 + v * (b - 0.8), 26 - v * 6.4], wood('#7d5636', 'i'));
    k.box(0, b - 0.9, 18.6, a, 0.7, 2.2, wood('#6b4a32', 'i'));
    k.skin(12, 8, (u, v) => [0.7 + u * (a - 1.4), 0.9 + v * (b - 2), 26.4 - v * 5.6 + Math.sin(Math.min(u, 1 - u) * 3) * 1.1], (h) => {
      if (Math.abs(h.u - 0.5) < 0.022) return '#b9ab8c';
      const side = h.u < 0.5 ? h.u : h.u - 0.5;
      return side > 0.08 && side < 0.42 - (Math.floor(h.v * 12) % 3) * 0.06 && h.v > 0.1 && h.v < 0.92 && (h.v * 12) % 1 < 0.4 ? '#7d7362' : '#f5eeda';
    });
    k.path([[a - 0.6, 0.8, 25], [a - 0.4, 0.6, 33], [a - 2, 1.2, 35]], 0.2, BRASS);
    k.tube(a - 2.4, 1.6, 31.6, 1.3, 2.6, '#35523f', { r2: 0.6 });
    k.ell(a - 2.4, 1.6, 31.4, 0.8, 0.8, 0.9, '!#ffe6a0');
  });
}

/** A round hat box, sometimes with a smaller one on it (`two`). `strings`: puppet strings hang out from under the lid; `open`: empty, the lid leaning on it. */
function hatBox(it: IsoItem): KitSprite {
  const c = String(it.p.c ?? '#5a6f8c');
  const m = it.a / 2;
  const stripes = (col: string) => (h: Hit) => (h.f === 0 ? shade(col, 1.12) : (h.u * 16) % 1 < 0.42 ? shade(col, 1.18) : col);
  return prop(it.a, it.b, (k, f) => {
    if (it.p.open) {
      k.tube(m, m, 0, 4, 11, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) > 3.7 ? shade(c, 1.2) : shade('#efe6cf', 0.62 + Math.hypot(h.u, h.v) * 0.08)) : stripes(c)(h)));
      k.skin(18, 3, (u, v) => [m + 4.8 + Math.cos(u * 6.283) * 0.4 * v, m - 0.4 + Math.cos(u * 6.283) * 4.3 * v, 10.6 + Math.sin(u * 6.283) * 10.4 * v], (h) => (h.v > 0.9 ? shade(c, 0.8) : '#e9dfc6'));
      k.path([[m - 1, m + 3.6, 11.4], [m - 1.4, m + 4.4, 7], [m - 0.6, m + 4.4, 3]], 0.12, THREAD);
      return;
    }
    k.tube(m, m, 0, 4, 11, stripes(c));
    k.tube(m, m, it.p.strings ? 11.8 : 10.4, 4.35, 3.2, (h) => (h.f && h.v < 0.6 ? '#e0b354' : h.f ? shade(c, 0.8) : shade(c, 1.14)));
    const top = it.p.strings ? 15 : 13.6;
    if (!it.p.two) {
      k.path([[m - 1.6, m, top], [m - 0.9, m - 0.6, top + 2], [m, m, top + 0.6], [m + 0.9, m + 0.6, top + 2], [m + 1.6, m, top]], 0.3, '#e0b354');
    } else {
      const d = shade(c, 1.25);
      k.tube(m - 0.3, m - 0.2, top, 2.9, 7, stripes(d));
      k.tube(m - 0.3, m - 0.2, top + 6.6, 3.15, 2.2, (h) => (h.f && h.v < 0.5 ? '#efe6cf' : shade(d, 0.85)));
    }
    if (it.p.strings) {
      // four strings and the end of a control bar
      for (const [n, u] of [0.1, 0.55, 1, 1.45].entries()) {
        const [ci, cj] = [m + Math.sin(u) * 4.3, m + Math.cos(u) * 4.3];
        k.path([[ci, cj, 12], [ci + 0.2, cj + 0.3, 8 - n], [ci - 0.2, cj + 0.4, 3.4 - (n % 2) * 2]], 0.17, '#f4eeda');
      }
      k.rod([m + 1.8, m + 2.6, 11.6], [m + 3, m + 6, 9.6], 0.42, '#8a5a32');
      if (f === 1) glint(k, m + 3, m + 6, 11);
    }
  }, it.p.strings ? 2 : 1, 1);
}

/** Costumes no longer than a hand on a low brass rail, tiny boots in a row under them. */
function costumeRail(it: IsoItem): KitSprite {
  const { a, b } = it;
  const j = b / 2;
  const CLOTH = ['#a83232', '#2f6f8c', '#3a4680', '#4a6b3a', '#7a4a8c', '#c9a14a', '#8c5a3a', '#d8cdb4'];
  return prop(a, b, (k) => {
    for (const i of [1, a - 1]) {
      k.rod([i, j, 1], [i, j, 38], 0.42, BRASS);
      k.rod([i, 0.6, 0.8], [i, b - 0.6, 0.8], 0.5, BRASS);
      k.ell(i, j, 39, 0.7, 0.7, 1.7, BRASS, { gloss: true });
    }
    k.rod([1, j, 37], [a - 1, j, 37], 0.42, BRASS);
    k.box(1, 0.8, 8, a - 2, b - 1.6, 1, wood('#6b4a32', 'i'));
    const n = 10;
    for (let s = 0; s < n; s++) {
      const i = 3.6 + s * ((a - 7.2) / (n - 1));
      const c = CLOTH[(s * 3 + 1) % CLOTH.length];
      k.path([[i, j, 37], [i, j, 34.6], [i - 1.3, j, 33], [i + 1.3, j, 33], [i, j, 34.6]], 0.14, STEEL);
      const L = 13 + (h2(s, 4) % 5);
      k.loft('j', i, [[j - 2.2, 0.5, 33 - L, 31.4], [j - 1.4, 0.75, 32.4 - L, 33.6], [j + 1.4, 0.75, 32.4 - L, 33.6], [j + 2.2, 0.5, 33 - L, 31.4]], (h) => (h.z < 34 - L + 0.8 ? '#e0b354' : h.z > 32 ? shade(c, 1.2) : (h.j * 2.3 + 0.2) % 1 < 0.2 ? shade(c, 0.82) : c), { nu: 10, nv: 8 });
      if (s % 2 === 0) for (const d of [-1, 1]) {
        k.box(i - 0.6, j + d - 0.5, 9, 1.2, 1, 3, '#3b2618', { soft: 0.4 });
        k.box(i - 0.6, j + d - 0.2, 9, 1.2, 1.7, 1.2, '#3b2618', { soft: 0.4 });
      }
    }
  });
}

/** Shelves of unpainted heads: round bare wood, no faces yet. */
function headShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 0.5, 44, wood('#5b4330', 'i'));
    for (const i of [0, a - 0.8]) k.box(i, 0, 0, 0.8, b, 44, wood('#7d5a3c', 'z'));
    for (const z of [1, 15, 29, 43]) k.box(0.4, 0, z, a - 0.8, b, 1.2, wood('#84603f', 'i'));
    for (const [r, z] of [2.2, 16.2, 30.2].entries())
      for (let s = 0; s < 5; s++) {
        const i = 3.6 + s * ((a - 7.2) / 4);
        if (h2(s, r, 6) % 7 === 0) continue;
        const c = ['#d9b384', '#cda371', '#e2c096'][h2(s, r) % 3];
        k.tube(i, b - 2.2, z, 0.8, 2.2, '#7d5a3c');
        k.ell(i, b - 2.2, z + 5.4, 1.65, 1.65, 3.8, (h) => (Math.abs((h.z + h.i * 0.6) % 1.5) < 0.2 ? shade(c, 0.93) : c));
        // the last one of each shelf already has a nose
        if (s === 4 - r) k.rod([i + 1, b - 1.2, z + 5.4], [i + 1.6, b - 0.5, z + 5], 0.34, c, 0.2);
      }
  });
}

/** Reels of thread on pegs, thick cord at the bottom and silk at the top. */
function spoolRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const C = ['#efe6cf', '#c9a14a', '#8c3f4a', '#3f5a7a', '#5b7a52', '#d9d2c0', '#2f3b52'];
  return prop(a, b, (k) => {
    for (const i of [0, a - 0.9]) k.box(i, 0.6, 0, 0.9, 2.2, 40, wood('#6b4a32', 'z'));
    for (const [r, z] of [4, 13, 22, 31].entries()) {
      k.box(0.4, 1.2, z, a - 0.8, 1, 1.4, wood('#7d5a3c', 'i'));
      for (let s = 0; s < 4; s++) {
        const i = 2.9 + s * ((a - 5.8) / 3);
        const c = C[h2(s, r, 2) % C.length];
        const R = 1.75 - r * 0.12;
        k.wheel('j', i, 4.2, z + 4, R * 0.5, 4, '#8a5a32');
        k.wheel('j', i, 3.9, z + 4, R, 2.4, (h) => (h.f ? (h.v % 0.5 < 0.2 ? shade(c, 0.82) : c) : c));
        for (const y of [2.6, 5.2]) k.wheel('j', i, y, z + 4, R + 0.3, 0.4, '#b98652');
      }
    }
    k.path([[4, 5.6, 6], [4.6, 6.6, 2], [6, b, 0.4], [8.4, b + 0.4, 0.4]], 0.16, '#efe6cf');
  });
}

/** The puppet maker's bench: limbs in rows, a half-painted face in the vice, pots of paint and shavings. */
function puppetBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.8, 0.8], [a - 3, 0.8], [0.8, b - 3], [a - 3, b - 3]]) k.box(i, j, 0, 2.2, 2.2, 14, wood('#6b4a32', 'z'), { soft: 0.2 });
    k.box(1.4, 1.4, 4, a - 2.8, b - 2.8, 1.2, wood('#6b4a32', 'i'));
    k.box(5, 3, 5.2, 9, 7, 5, wood('#94703f', 'i'), { soft: 0.2 });
    k.box(0, 0, 14, a, b, 2.4, (h) => (h.f === 0 && noise(h.u * 0.4, h.v * 0.5, 4) > 0.72 ? '#b98f5c' : wood('#a07a4c', 'i')(h)), { soft: 0.3 });
    const Z = 16.4;
    // arms and legs laid out
    for (let s = 0; s < 6; s++) {
      const i = 3 + s * 2;
      k.rod([i, 2, Z + 0.7], [i, 5, Z + 0.7], 0.42, '#d9b384');
      k.ell(i, 5.5, Z + 0.8, 0.55, 0.55, 1.1, s % 2 ? '#d9b384' : '#3b2618');
      k.dot(i, 3.5, Z + 1.7, 1, 1, '#8a5a32');
    }
    // the vice with a head whose one side is painted
    k.box(a / 2 - 2, b - 4.4, Z, 4, 3, 2.4, STEEL, { soft: 0.3 });
    k.tube(a / 2, b - 3, Z + 2.4, 0.7, 1.6, '#59636a');
    k.ell(a / 2, b - 3, Z + 8.4, 2, 2, 4.8, (h) => (h.i - h.j > a / 2 - b + 3 ? '#f0c8a0' : '#d9b384'));
    k.dot(a / 2 + 1.7, b - 2.2, Z + 9.4, 2, 3, '#1b1410');
    k.dot(a / 2 + 1.9, b - 2, Z + 6.2, 4, 1, '#a83232');
    for (const [n, c] of ['#a83232', '#2f6f8c', '#e0b354', '#4a6b3a'].entries()) {
      k.tube(a - 11 + n * 2.6, 2.6 + (n % 2), Z, 1, 3, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 0.75 ? c : '#d8d2c4') : h.v > 2.2 ? c : '#d8d2c4'));
    }
    k.tube(a - 4, 6, Z, 1.1, 4, '#8a9aa0');
    for (let n = 0; n < 4; n++) k.rod([a - 4 + (n - 1.5) * 0.3, 6, Z + 3], [a - 4 + (n - 1.5) * 0.9, 6 + (n % 2) * 0.6, Z + 9], 0.16, '#b98652');
    k.rod([a - 9, b - 3, Z + 0.4], [a - 5, b - 4, Z + 0.4], 0.3, '#b98652');
    k.rod([a - 5, b - 4, Z + 0.4], [a - 3.4, b - 4.4, Z + 0.4], 0.24, '#c4ccd2');
    for (let n = 0; n < 26; n++) k.dot(3 + ((h2(n, 3) % 100) / 100) * 11, 6.8 + ((h2(n, 5) % 100) / 100) * 4.6, Z + 0.4, 3, 1, h2(n, 7) % 2 ? '#ecd2a0' : '#d9b67c');
    // the glass eye among them
    k.ell(9, 9, Z + 0.8, 0.55, 0.55, 1.2, '#eef4f6', { gloss: true });
    k.dot(9.3, 9.3, Z + 1.2, 2, 2, '#2f6f8c');
  });
}

/** A little ticket booth with a striped awning, a dark window and a counter. */
function puppetBooth(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(1, 1, 0, a - 2, b - 2, 40, (h) => {
      if (h.f === 0) return '#4a2a26';
      const w = h.f === 1 ? b - 2 : a - 2;
      if (h.v < 2) return '#33191b';
      if (h.v > 17 && h.v < 34 && h.u > 2.4 && h.u < w - 2.4) return h.f === 2 && h.v < 20 ? '#e0b354' : h.u % 5.2 < 0.35 || h.v > 33.2 ? '#c9a14a' : '#1d1a22';
      const u = h.u % 5;
      return u > 0.7 && u < 4.3 && h.v > 3.4 && h.v < 14 ? '#8c3a3f' : '#7a2f35';
    });
    k.box(0, 0.4, 15, a, b, 1.6, wood('#8a5f3a', 'i'), { soft: 0.3 });
    // awning over the two open sides
    const strip = (n: number) => (Math.floor(n) % 2 ? '#efe6cf' : '#a83232');
    k.skin(20, 4, (u, v) => [u * a, b - 1 + v * 3.6, 43 - v * 6], (h) => strip(h.u * 9));
    k.skin(14, 4, (u, v) => [a - 1 + v * 3.6, u * b, 43 - v * 6], (h) => strip(h.u * 6));
    k.skin(20, 2, (u, v) => [u * a, b + 2.6, 37 - v * (2 + 1.2 * Math.abs(Math.sin(u * 28.3)))], (h) => strip(h.u * 9));
    k.skin(14, 2, (u, v) => [a + 2.6, u * b, 37 - v * (2 + 1.2 * Math.abs(Math.sin(u * 18.85)))], (h) => strip(h.u * 6));
    k.box(0.4, 0.4, 40, a - 0.8, b - 0.8, 3.4, '#c9a14a', { soft: 0.3 });
    k.box(a / 2 - 1.4, b - 2, 16.6, 3, 1.6, 1, '#efe6cf');
  });
}

/** A folded programme with a printed crescent and eye. */
function playbill(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.box(0, 0, z, 6, 4, 0.7, (h) => {
      if (h.f) return '#d4c7a6';
      const d = Math.hypot(h.u - 3, h.v - 1.5);
      if (d < 1.05) return d < 0.35 ? '#2b2119' : Math.hypot(h.u - 3.5, h.v - 1.3) < 0.7 ? '#f4ecd8' : '#a83232';
      return h.v > 2.8 && h.v < 3.2 && h.u > 1 && h.u < 5 ? '#a83232' : h.v > 3.4 && h.v < 3.6 && h.u > 1.6 && h.u < 4.4 ? '#7d7362' : '#f4ecd8';
    }, { soft: 0.2 });
  });
}

/** Painted flats leaning on their props: a tree, a hill and a cloud (`v` 1: a house and a cloud, half finished). */
function sceneryFlats(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    const flat = (i: number, j: number, w: number, h: number, paint: (u: number, v: number) => string | null) => {
      k.quad([i, j, 0.4], [i + w, j, 0.4], [i + w, j - 1.4, h], [i, j - 1.4, h], (p) => paint(p.u, p.v));
      k.rod([i + w / 2, j - 2.4, 0.4], [i + w / 2, j - 1.4, h * 0.6], 0.3, '#8a5a32');
    };
    if (it.p.v) {
      flat(2, 3.4, 16, 32, (u, v) => {
        if (v > 0.66) return Math.abs(u - 0.5) < (1 - v) * 1.5 ? ((v * 24) % 1 < 0.2 ? '#7d3a2a' : '#a8553a') : null;
        if (u < 0.06 || u > 0.94) return null;
        return Math.abs(u - 0.5) < 0.13 && v < 0.36 ? '#4a2f20' : Math.abs(Math.abs(u - 0.5) - 0.28) < 0.09 && v > 0.34 && v < 0.54 ? '#f0d38a' : v > 0.6 - u * 0.3 && u > 0.55 ? '#d9c9a4' : '#c9ab78';
      });
      flat(20, b - 1, 12, 17, (u, v) => ([[0.25, 0.4, 0.24], [0.5, 0.58, 0.32], [0.75, 0.42, 0.24]].some(([x, y, r]) => Math.hypot(u - x, (v - y) * 0.8) < r) || (v < 0.45 && v > 0.2 && u > 0.1 && u < 0.9) ? (v < 0.36 ? '#b9c7d2' : '#e6edf0') : null));
      return;
    }
    flat(1, 3, 14, 40, (u, v) => {
      if (v < 0.42) return Math.abs(u - 0.5) < 0.09 + (v < 0.08 ? 0.08 : 0) ? ((u * 22) % 1 < 0.3 ? '#5b3d28' : '#7a5338') : null;
      return [[0.5, 0.78, 0.36], [0.28, 0.6, 0.27], [0.72, 0.6, 0.27]].some(([x, y, r]) => Math.hypot(u - x, (v - y) * 1.7) < r) ? (noise(u * 9, v * 14, 2) > 0.55 ? '#5f8a4a' : '#4a733c') : null;
    });
    flat(13, 5, 20, 22, (u, v) => (v < 0.2 + 0.7 * Math.sin(u * Math.PI) ? (v > 0.1 + 0.7 * Math.sin(u * Math.PI) ? '#8fa06a' : noise(u * 8, v * 6, 5) > 0.6 ? '#6b7f50' : '#74895a') : null));
    flat(22, b - 0.6, 11, 13, (u, v) => ([[0.25, 0.45, 0.24], [0.52, 0.6, 0.32], [0.78, 0.45, 0.22]].some(([x, y, r]) => Math.hypot(u - x, (v - y) * 0.8) < r) ? '#dfe6ea' : null));
  });
}

/** A small chair with a puppet sitting on it that has no face; two letters are sewn on its collar. */
function puppetChair(it: IsoItem): KitSprite {
  const m = it.a / 2;
  return prop(it.a, it.b, (k) => {
    const oak = '#6b4a32';
    for (const [i, j] of [[1.4, 1.4], [8.6, 1.4], [1.4, 8.2], [8.6, 8.2]]) k.rod([i, j, 0], [i, j, 12], 0.5, oak);
    k.box(0.8, 0.8, 11.4, 8.4, 8, 1.6, '#7a2f35', { soft: 0.4 });
    for (const i of [1.4, 8.6]) k.rod([i, 1.2, 12], [i, 0.6, 33], 0.5, oak);
    k.box(1.2, 0.5, 27, 7.6, 0.7, 6, wood(oak, 'i'), { soft: 0.3 });
    k.box(1.2, 0.7, 19, 7.6, 0.6, 2.4, wood(oak, 'i'), { soft: 0.3 });
    const g = '#4a4f5c';
    for (const s of [-1, 1]) {
      k.path([[m + s * 1, m - 0.4, 14], [m + s * 1.3, m + 3.8, 14], [m + s * 1.3, m + 4.2, 6.4]], 0.7, g);
      k.ell(m + s * 1.3, m + 4.6, 5.4, 0.8, 1, 1.2, '#2b1d14');
      k.path([[m + s * 1.6, m - 0.6, 23], [m + s * 2.6, m + 0.8, 18], [m + s * 1.2, m + 2.4, 15.6]], 0.6, g);
      k.ell(m + s * 1.2, m + 2.6, 15.6, 0.6, 0.6, 1.4, '#d9b384');
    }
    k.turn(m, m - 0.8, [[13, 2.1], [18, 1.9], [24, 1.4], [25.4, 0.6]], g);
    k.tube(m, m - 0.8, 23.4, 1.6, 1.4, '#efe6cf', { r2: 1.2 });
    k.dot(m + 0.7, m + 0.7, 23.8, 3, 1, '#7a2f35');
    k.ell(m, m - 0.6, 30, 2.1, 2.1, 5, (h) => (Math.abs((h.z + h.i * 0.5) % 1.7) < 0.2 ? '#d2ab7c' : '#dcb98c'));
    k.path([[m + 2.4, m - 1, 21], [m + 3.8, m - 2.6, 30]], 0.1, THREAD);
  });
}

export const CHAPTER_005_PROPS: PropSet = {
  puppet, puppetRack, puppetStage, stageFrame, velvetSeats, promptStand, hatBox, costumeRail, headShelf,
  spoolRack, puppetBench, puppetBooth, playbill, sceneryFlats, puppetChair,
};
