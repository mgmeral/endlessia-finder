/** Props of Chapter 9, The Paper World: a cartographer's house with its globes, its press and a city of paper. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, propMaker, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, lift, prop, type PropSet } from './kit';

const PAPER = '#efe6cc';
const INK = '#4a3a28';
const OAK = '#7d5636';
const SEA = '#a9c6c4';
const RED = '#b5352c';

const tall = propMaker(140, 20);

/** Old map paper by its local place (u, v): land, water, a few roads. */
const mapPaper = (seed = 0, sea = SEA) => (u: number, v: number) => {
  const n = noise(u * 0.32 + seed, v * 0.32, seed);
  if (n < 0.36) return sea;
  if (n < 0.4) return shade(sea, 0.72);
  return Math.abs(noise(u * 0.2, v * 0.2 + seed, seed + 3) - 0.5) < 0.025 ? '#b98a5a' : n > 0.7 ? '#dcd2a4' : PAPER;
};

/** The surface of a globe, by the direction (x, y, z) from its middle. The side the player sees is x + y > 0. */
const SURFACE: Record<string, (x: number, y: number, z: number) => string> = {
  moon: (x, y, z) => {
    for (const [cx, cy, cz, r] of [[0.8, 0.3, 0.5, 0.2], [0.35, 0.85, 0.35, 0.15], [0.7, 0.65, -0.3, 0.22], [0.2, 0.7, 0.7, 0.12], [0.95, 0.1, -0.1, 0.13], [0.5, 0.5, 0.75, 0.13]]) {
      const d = Math.hypot(x - cx, y - cy, z - cz) / r;
      if (d < 1) return d > 0.72 ? '#eceef0' : '#8f949c';
    }
    return noise(x * 2.4 + 4, y * 2.4 + z * 2.4, 6) < 0.42 ? '#a2a7ae' : '#cdd0d4';
  },
  stars: (x, y, z) => {
    const right = (x - y) / 1.414;
    // a figure of seven stars with its lines, and scattered ones round it
    const S7 = [[-0.62, 0.42], [-0.34, 0.5], [-0.12, 0.34], [0.1, 0.2], [0.2, -0.1], [0.55, -0.06], [0.5, 0.26]];
    let best = 9;
    S7.forEach(([a, b], n) => {
      const d = Math.hypot(right - a, z - b);
      if (d < 0.09) best = 0;
      if (!n) return;
      const [p, q] = S7[n - 1];
      const t = Math.max(0, Math.min(1, ((right - p) * (a - p) + (z - q) * (b - q)) / ((a - p) ** 2 + (b - q) ** 2)));
      if (Math.hypot(right - p - (a - p) * t, z - q - (b - q) * t) < 0.028) best = Math.min(best, 1);
    });
    if (best === 0) return '#ffe08a';
    if (best === 1) return '#9a8a4e';
    const [gu, gv] = [Math.floor(right * 7 + 40), Math.floor(z * 7 + 40)];
    return h2(gu, gv, 4) % 5 === 0 && Math.hypot(right * 7 + 40 - gu - 0.5, z * 7 + 40 - gv - 0.5) < 0.28 ? '#f3ecc8' : z > 0.2 ? '#24386e' : '#1c2c5a';
  },
  mars: (x, y, z) => {
    if (z > 0.86 + noise(x * 5, y * 5, 2) * 0.06) return '#f3ebe2';
    if (z < -0.93) return '#e9d9cc';
    if (Math.abs(z + 0.12 - (x - y) * 0.12) < 0.035 && Math.abs(x - y) < 0.8) return '#6d2b18';
    return noise(x * 2.6, y * 2.6 + z * 3, 11) < 0.4 ? '#8f3d23' : noise(x * 4, y * 4 - z * 4, 5) > 0.7 ? '#d07a4a' : '#b9552e';
  },
  monsters: (x, y, z) => {
    const right = (x - y) / 1.414;
    // the serpent: three humps and a head above the water
    const wave = -0.18 + 0.2 * Math.sin(right * 10.5 + 1.2);
    if (right > -0.72 && right < 0.5 && z > -0.2 && Math.abs(z - wave) < 0.085) return '#2f6b58';
    if (Math.hypot(right - 0.56, z - 0.1) < 0.12) return right > 0.57 && right < 0.63 && z > 0.1 ? '#f3ecc8' : '#2f6b58';
    if (z < -0.12 && z > -0.72) return Math.abs(((z * 9 + Math.sin(right * 16) * 0.4) % 1) + 0.5) < 0.12 ? '#b9a067' : '#dbc78f';
    return noise(x * 2.4 + 8, y * 2.4 + z * 2.6, 3) < 0.5 ? '#a5743f' : '#c99d5e';
  },
  slate: (x, y, z) => {
    const lat = (Math.asin(Math.max(-1, Math.min(1, z))) / Math.PI) * 6;
    const lon = (Math.atan2(y, x) / Math.PI) * 6 + 0.5;
    const near = (q: number) => Math.abs(q - Math.round(q));
    return (near(lat) < 0.05 || near(lon) * Math.sqrt(1 - z * z) < 0.05) && noise(x * 9, y * 9 + z * 9, 7) > 0.3 ? '#dfe5e2' : '#2a2f32';
  },
  daynight: (x, y, z) => {
    const right = (x - y) / 1.414 + z * 0.22;
    const land = noise(x * 2.3 + 1, y * 2.3 + z * 2.7, 9) > 0.5;
    if (right < 0) return land ? '#7fae5f' : '#5fa7cf';
    const [gu, gv] = [Math.floor(right * 9), Math.floor(z * 9 + 20)];
    if (land && h2(gu, gv, 8) % 3 === 0 && Math.hypot(right * 9 - gu - 0.5, z * 9 + 20 - gv - 0.5) < 0.3) return '!#ffd772';
    return land ? '#232a3f' : '#141b33';
  },
};

/** A globe on a turned pedestal. `who`: see SURFACE; `gap`: its two halves do not quite meet; `open`: the upper half is lifted. */
function deskGlobe(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const R = 4.5;
  const Z0 = 30;
  const face = SURFACE[String(it.p.who)] ?? SURFACE.moon;
  const gap = !!it.p.gap;
  const paint = (cz: number) => (h: Hit) => {
    const [x, y, z] = [(h.i - m) / R, (h.j - n) / R, (h.z - cz) / (R * ZS)];
    if (gap && Math.abs(z) < 0.055) return HOLE;
    return face(x, y, z);
  };
  const stand = '#6d4529';
  return prop(a, b, (k, f) => {
    k.turn(m, n, [[0, 4.4], [2, 4.4], [3, 3.6], [4.4, 1.6], [9, 1.1], [12, 1.7], [15, 1]], wood(stand, 'z'));
    // the brass half ring that holds the axle
    k.path(Array.from({ length: 11 }, (_, s): V3 => {
      const t = Math.PI * (0.02 + (s / 10) * 0.96);
      const d = -Math.sin(t) * (R + 0.8) * 0.7071;
      return [m + d, n + d, Z0 - Math.cos(t) * (R + 0.8) * ZS];
    }), 0.34, BRASS, { gloss: true });
    k.rod([m, n, 15], [m, n, Z0 - R * ZS], 0.5, BRASS);
    if (it.p.open) {
      k.ell(m, n, Z0, R, R, R * ZS, (h) => (h.ni + h.nj < 0 ? '#5a3f28' : paint(Z0)(h)), { keep: (_i, _j, z) => z <= Z0 });
      // the upper half, tipped back on its hinge
      k.ell(m - 1.6, n - 1.6, Z0 + 8, R, R, R * ZS, paint(Z0 + 8), { keep: (_i, _j, z) => z >= Z0 + 8 });
      k.rod([m - 3.4, n - 3.4, Z0], [m - 4.6, n - 4.6, Z0 + 8], 0.3, BRASS);
    } else {
      k.ell(m, n, Z0, R, R, R * ZS, paint(Z0), { gloss: true });
      if (!gap) k.path(Array.from({ length: 13 }, (_, s): V3 => [m + Math.cos(-0.8 + (s / 12) * 3.2) * (R + 0.1), n + Math.sin(-0.8 + (s / 12) * 3.2) * (R + 0.1), Z0]), 0.22, BRASS);
      k.ell(m, n, Z0 + R * ZS + 1, 0.7, 0.7, 1.7, BRASS, { gloss: true });
    }
    if (f) glint(k, m + 3.2, n + 3.2, Z0 + 1);
  }, gap ? 2 : 1, 1.4);
}

/** The great globe that turns in the window: twelve frames, then its pattern repeats. */
function greatGlobe(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const R = 12;
  const Z0 = 44;
  return tall(a, b, (k, f) => {
    // a round foot and four turned legs that carry the wooden horizon
    k.tube(m, n, 0, 10, 2.4, wood(OAK, 'i'));
    k.turn(m, n, [[2, 3.4], [5, 2.4], [8, 1.2], [13, 1.8], [15, 1]], BRASS, { gloss: true });
    for (const [di, dj] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const [x, y] = [m + di * 9.6, n + dj * 9.6];
      k.turn(x, y, [[0, 1.5], [4, 1.8], [7, 0.9], [18, 1.4], [30, 0.8], [36, 1.5], [41, 1.2]], wood('#6d4529', 'z'));
      k.rod([x, y, 7], [m, n, 7], 0.6, '#6d4529');
    }
    k.ell(m, n, Z0, R, R, R * ZS, (h) => {
      const [x, y, z] = [(h.i - m) / R, (h.j - n) / R, (h.z - Z0) / (R * ZS)];
      const lon = Math.atan2(y, x) * 3 + (f / 12) * 2 * Math.PI;
      const c = Math.sqrt(1 - Math.min(1, z * z));
      const v = noise(Math.cos(lon) * 1.15 * c + 5, Math.sin(lon) * 1.15 * c + z * 3.4, 21);
      if (Math.abs(z) > 0.93) return '#eef2ee';
      const grid = Math.abs(((lon / Math.PI) * 2) % 1) < 0.05 || Math.abs((z * 4) % 1) < 0.035;
      if (v > 0.52) return v > 0.7 ? '#c98f4e' : grid ? '#b9a067' : v > 0.6 ? '#d9bd7a' : '#a9b46c';
      return v > 0.48 ? '#5d8f97' : grid ? '#5d8f97' : '#7fb0b4';
    }, { gloss: true });
    // the horizon ring and the brass meridian
    const ring = (r: number, w: number, c: string, z: number) => k.path(Array.from({ length: 41 }, (_, s): V3 => [m + Math.cos((s / 40) * 2 * Math.PI) * r, n + Math.sin((s / 40) * 2 * Math.PI) * r, z]), w, c);
    ring(R + 1.5, 1.1, '#8a6340', Z0 - 1.6);
    ring(R + 0.9, 0.4, BRASS, Z0 + 0.6);
    k.path(Array.from({ length: 25 }, (_, s): V3 => {
      const t = (s / 24) * Math.PI;
      const d = Math.sin(t) * (R + 0.7) * 0.7071;
      return [m - d, n - d, Z0 - Math.cos(t) * (R + 0.7) * ZS];
    }), 0.45, BRASS, { gloss: true });
    k.turn(m, n, [[Z0 + R * ZS, 1.2], [Z0 + R * ZS + 2, 1.4], [Z0 + R * ZS + 5, 0.3]], BRASS, { gloss: true });
  }, 12, 3);
}

/** The table with the city map. `marks`: the squares of the landmarks in a row ("E1B2…"); `bare`: the rose can be seen; `pin`: the square with the pin. */
function mapTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 15;
  const Q = 4;
  const [X, Y] = [(a - 8 * Q) / 2, 2.4];
  const square = (name: string): [number, number] => [X + ('ABCDEFGH'.indexOf(name[0]) + 0.5) * Q, Y + (Number(name[1]) - 0.5) * Q];
  const marks = (String(it.p.marks ?? '').match(/../g) ?? []).map(square);
  const [ri, rj] = [X + 3.2, b - 2.9];
  const land = mapPaper(5);
  return prop(a, b, (k) => {
    for (const i of [2, a - 5]) for (const j of [2, b - 5]) k.box(i, j, 0, 3, 3, T - 2, wood(OAK, 'z'), { soft: 0.4 });
    k.box(2.6, 2.6, T - 6, a - 5.2, b - 5.2, 4, wood('#6d4529', 'i'));
    k.box(0, 0, T - 2, a, b, 2, wood(OAK, 'i', 6), { soft: 0.4 });
    k.box(1.6, 1, T, a - 3.2, b - 2, 0.4, (h) => {
      const [u, v] = [h.i - X, h.j - Y];
      if (h.f) return '#cfc29c';
      if (u < 0 || v < 0 || u > 8 * Q || v > 8 * Q) return Math.abs(h.i - 2.2) < 0.2 || Math.abs(h.i - a + 2.2) < 0.2 || Math.abs(h.j - b + 1.5) < 0.2 ? '#9a7a4a' : '#e3d3a6';
      if (Math.min(u % Q, v % Q) < 0.22) return '#a58d62';
      if (Math.abs(v - 21 - Math.sin(u * 0.28) * 2.4) < 0.9) return '#9cc3c6';
      return land(u, v) === SEA ? '#e6ddb8' : PAPER;
    });
    // the landmarks: small red roofs
    for (const [i, j] of marks) k.box(i - 1.1, j - 1.1, T + 0.4, 2.2, 2.2, 1.4, (h) => (h.f ? '#7a2f35' : RED));
    // the compass rose, or the paper on it
    if (it.p.bare)
      k.tube(ri, rj, T + 0.4, 2.3, 0.2, (h) => {
        const [u, v] = [Math.abs(h.u), Math.abs(h.v)];
        return u * v < 0.24 ? RED : Math.hypot(u, v) > 1.9 ? INK : '#f6efd8';
      });
    else k.box(ri - 2.6, rj - 2.4, T + 0.4, 5.2, 4.6, 0.9, (h) => (h.f ? '#b9b2a0' : (h.u + h.v) % 2.2 < 0.18 ? '#d9d2be' : '#fbf8ee'), { yaw: 0 });
    // a brass ruler and a pair of compasses at the edge
    k.box(a - 17, b - 2.7, T + 0.4, 13, 1.5, 0.5, (h) => (h.f === 0 && h.u % 1 < 0.2 ? '#7a5c22' : BRASS), { gloss: true });
    if (it.p.pin) {
      const [i, j] = square(String(it.p.pin));
      k.rod([i, j, T + 0.4], [i, j, T + 9], 0.26, STEEL);
      k.ell(i, j, T + 10.6, 1.2, 1.2, 2.9, RED, { gloss: true });
    } else {
      k.rod([a - 21, b - 2, T + 1.2], [a - 18.4, b - 2, T + 1.2], 0.2, STEEL);
      k.ell(a - 21.6, b - 2, T + 1.8, 0.8, 0.8, 1.9, RED, { gloss: true });
    }
  });
}

/** A sloping desk with a drawing that has only just begun. */
function drawingDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [Zf, Zb] = [17, 29];
  const at = (u: number, v: number, up = 0): V3 => [u * a, 1 + v * (b - 2), Zb + (Zf - Zb) * v + up];
  return prop(a, b, (k) => {
    for (const i of [2.4, a - 2.4]) {
      k.rod([i, 2, 0], [i, 3, Zb - 3], 0.9, OAK);
      k.rod([i, b - 1.6, 0], [i, b - 3, Zf], 0.9, OAK);
      k.rod([i, 2, 6], [i, b - 2, 6], 0.7, shade(OAK, 0.85));
    }
    k.rod([2.4, 2, 6], [a - 2.4, 2, 6], 0.7, shade(OAK, 0.85));
    k.skin(6, 6, (u, v) => at(u, v), (h) => (h.u < 0.02 || h.u > 0.98 || h.v > 0.96 ? '#5b3d26' : wood('#a57c50', 'i', 5)(h)));
    k.quad(at(0, 1), at(1, 1), at(1, 1, -2.4), at(0, 1, -2.4), '#5b3d26');
    k.quad(at(1, 1), at(1, 0), at(1, 0, -2.4), at(1, 1, -2.4), '#6d4a2e');
    // the sheet: a coast in ink, finished on the left only
    k.skin(6, 6, (u, v) => at(0.12 + u * 0.72, 0.1 + v * 0.76, 0.6), (h) => {
      if (Math.min(h.u, h.v, 1 - h.u, 1 - h.v) < 0.03) return '#cfc29c';
      const coast = 0.45 + Math.sin(h.u * 11) * 0.12 + Math.sin(h.u * 27) * 0.05;
      if (h.u < 0.6 && Math.abs(h.v - coast) < 0.035) return INK;
      if (h.u < 0.55 && h.v > coast && (h.v * 9) % 1 < 0.16) return '#8fb3b8';
      return h.u >= 0.6 && Math.abs(h.v - coast) < 0.018 && (h.u * 22) % 1 < 0.5 ? '#b0a68c' : '#f7f1df';
    });
    // ruler, pen and ink
    k.box(3, b - 3.4, Zf + 1.6, a - 8, 1, 0.8, BRASS, { gloss: true });
    const pen = at(0.62, 0.5, 1.4);
    k.rod(pen, [pen[0] + 4.6, pen[1] - 2.6, pen[2] + 4.4], 0.3, '#f3ecd8', 0.5);
    k.tube(a - 2.6, 3, Zb - 2, 1.4, 4, '#1e2a44', { gloss: true });
  });
}

/** The copper press: two rollers, a bed with a plate on it and a star wheel to turn. */
function mapPress(it: IsoItem): KitSprite {
  const { a, b } = it;
  const IRON = '#3f5a52';
  const m = a / 2;
  return prop(a, b, (k) => {
    for (const i of [m - 8, m + 5]) for (const j of [1, b - 5]) k.box(i, j, 0, 3, 3, 14, wood(OAK, 'z'), { soft: 0.4 });
    k.box(m - 8, 1, 4, 16, b - 3, 2.4, wood('#6d4529', 'i'));
    // the side plates with their screws
    for (const j of [1, b - 4.4]) {
      k.loft('i', j + 1, [[m - 6, 1, 12, 18, 1], [m - 4, 1, 12, 32, 1], [m, 1, 12, 40, 1], [m + 4, 1, 12, 32, 1], [m + 6, 1, 12, 18, 1]], IRON, { nu: 10, nv: 8 });
      k.tube(m, j + 1, 40, 0.8, 5, STEEL);
      k.rod([m - 2.2, j + 1, 45], [m + 2.2, j + 1, 45], 0.5, STEEL);
    }
    k.wheel('j', m, b / 2 - 0.6, 15, 3, b - 6, STEEL, { gloss: true });
    k.wheel('j', m, b / 2 - 0.6, 29, 3.4, b - 6, STEEL, { gloss: true });
    // the bed: the blanket, the copper plate, and a sheet that has just come through
    k.box(0, 2.6, 22, a, b - 7.4, 1.6, wood('#a57c50', 'i'));
    k.box(1, 3.4, 23.6, 11, b - 9, 0.5, (h) => (h.f === 0 && noise(h.u * 1.3, h.v * 1.3, 4) > 0.6 ? '#8f4f2c' : '#c7774a'), { gloss: true });
    const sheet = mapPaper(9);
    k.box(a - 12.4, 3, 23.6, 12, b - 8.2, 0.5, (h) => (h.f ? '#cfc29c' : Math.min(h.u, h.v, 12 - h.u, b - 8.2 - h.v) < 0.8 ? '#f7f1df' : sheet(h.u, h.v)));
    // the star wheel
    k.wheel('j', m, b - 1.6, 29, 1.7, 2.4, shade(IRON, 0.8));
    for (let s = 0; s < 6; s++) {
      const t = (s / 6) * 2 * Math.PI + 0.3;
      const end: V3 = [m + Math.cos(t) * 8.4, b - 0.8, 29 + Math.sin(t) * 8.4 * ZS];
      k.rod([m, b - 0.8, 29], end, 0.5, '#8a6340', 0.75);
      k.ell(...end, 0.95, 0.95, 2.3, '#a57c50');
    }
    k.ell(m, b - 0.2, 29, 1, 1, 2.4, BRASS, { gloss: true });
  });
}

/** Three wet maps of the same city on a line. */
function paperLine(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  const top = (i: number) => 43 - Math.sin((i / a) * Math.PI) * 3;
  return prop(a, b, (k) => {
    for (const i of [1, a - 1]) {
      k.tube(i, n, 0, 1.6, 2, '#5b3d26');
      k.rod([i, n, 1], [i, n, 45], 0.55, OAK);
      k.ell(i, n, 46, 0.9, 0.9, 2, BRASS);
    }
    for (let s = 0; s < 24; s++) k.rod([(s / 24) * a, n, top((s / 24) * a)], [((s + 1) / 24) * a, n, top(((s + 1) / 24) * a)], 0.16, '#d9cfae');
    for (let s = 0; s < 3; s++) {
      const i0 = 4 + s * 14;
      const sheet = mapPaper(5);
      k.skin(8, 8, (u, v) => [i0 + u * 11.6, n + Math.sin(u * 5 + s) * 0.35 * (0.3 + v) + v * 0.4, top(i0 + u * 11.6) - v * (27 - (s % 2) * 2)], (h) => {
        const [u, v] = [h.u * 11.6, h.v * 11];
        if (Math.min(h.u, h.v, 1 - h.u, 1 - h.v) < 0.05) return '#f7f1df';
        if (Math.abs(v - 6.6 - Math.sin(u * 0.8) * 0.8) < 0.45) return '#7fb0b4';
        return Math.min(u % 1.6, v % 1.6) < 0.16 ? '#c9b88a' : sheet(u * 3, v * 3) === SEA ? '#e3d9b2' : PAPER;
      });
      for (const d of [1.4, 10.2]) k.box(i0 + d - 0.4, n - 0.6, top(i0 + d) - 2, 0.8, 1.2, 3.6, '#c79a62');
    }
  });
}

/** A chest of wide flat drawers; one is open with a plan in it. */
function mapCabinet(it: IsoItem): KitSprite {
  const { a, b } = it;
  const D = b - 4;
  const front = wood('#8a5a36', 'i', 5);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, D, 2, '#4a2f1c');
    k.box(0.4, 0, 2, a - 0.8, D, 17, (h) => {
      if (h.f !== 2) return wood('#7a4e2e', 'j')(h);
      const row = h.v % 3.4;
      if (row < 0.4 || h.u < 1 || h.u > a - 1.8) return '#4a2f1c';
      for (const u of [9, a - 9.8]) {
        if (Math.abs(h.u - u) < 1.7 && row > 1 && row < 2.8) return row < 1.6 ? '#7a5c22' : BRASS;
      }
      return Math.abs(h.u - a / 2 + 0.4) < 2.6 && row > 1 && row < 2.8 ? PAPER : front(h);
    });
    k.box(0, 0, 19, a, D + 0.4, 1.4, wood('#9a6a42', 'i', 5), { soft: 0.3 });
    // the open drawer
    k.box(1.6, D, 9, a - 3.2, 4, 3.4, (h) => {
      if (h.f === 2) return Math.abs(h.u - 7.4) < 1.6 || Math.abs(h.u - a + 11) < 1.6 ? (h.v > 1 && h.v < 2.4 ? BRASS : front(h)) : front(h);
      if (h.f === 1 || h.v > 3.5 || h.u < 0.6 || h.u > a - 3.8) return '#7a4e2e';
      return h.u % 6 < 0.3 || h.v % 1.6 < 0.24 ? '#a58d62' : PAPER;
    });
    // rolls and a small weight on top
    for (const [i, j, l, c] of [[4, 3, 17, '#efe6cc'], [6, 5.6, 15, '#e2d4a8'], [5, 4.3, 14, '#f3ecd8']] as const) k.wheel('i', i + l / 2, j, 22.6 + (j === 4.3 ? 4 : 0), 1.2, l, (h) => (h.f ? (Math.abs(h.v - l / 2) < 0.8 ? RED : c) : Math.hypot(h.u, h.v) < 0.6 ? '#8a7a56' : c));
    k.ell(a - 7, 5, 22.4, 1.8, 1.8, 3, '#5d6470', { gloss: true });
  });
}

/** Rolled maps in pigeonholes; one hole is empty. */
function rollRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = Math.round((a - 2) / 4.6);
  const w = (a - 2) / n;
  const H = 9;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 2 * H + 3, (h) => {
      if (h.f !== 2) return wood('#7a4e2e', h.f ? 'z' : 'i')(h);
      const [u, v] = [h.u - 1, h.v - 1.5];
      if (u < 0 || v < 0 || u > a - 2 || v > 2 * H) return wood('#8a5a36', 'i')(h);
      if (u % w < 0.5 || v % H < 1) return '#6d4529';
      const s = Math.floor(u / w) + Math.floor(v / H) * n;
      const [du, dv] = [(u % w) - w / 2 - 0.25, ((v % H) - H / 2 - 0.4) / ZS];
      const d = Math.hypot(du, dv);
      if (s === n + 2) return '#1d130b';
      const c = ['#efe6cc', '#e2d4a8', '#f3ecd8', '#d9c69a'][h2(s, 3) % 4];
      return d < 0.5 ? '#6d5a3a' : d < 1.6 ? (Math.abs(d - 1.1) < 0.16 ? shade(c, 0.78) : c) : '#1d130b';
    });
    // the ends of a few longer rolls
    for (const [s, r] of [[0, 0], [3, 0], [4, 1], [1, 1], [5, 0]] as const) {
      if (s >= n) continue;
      k.wheel('j', 1.25 + (s + 0.5) * w, b + 0.7, 2.6 + r * H + H / 2 - 0.4, 1.7, 1.6, (h) => (h.f ? '#d9c69a' : Math.hypot(h.u, h.v) < 0.6 ? '#6d5a3a' : '#f3ecd8'));
    }
  });
}

/** A wicker basket with rolled maps standing in it. */
function rollBasket(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    k.tube(m, n, 0, 3.2, 12, (h) => (h.f ? ((Math.floor(h.v / 1.4) + Math.floor(h.u * 26)) % 2 ? '#b98d55' : '#96693a') : '#2b1d10'), { r2: 3.8 });
    for (const [di, dj, z, c] of [[-1.6, -1.2, 27, '#efe6cc'], [1.3, -1.7, 24, '#e2d4a8'], [-0.4, 1.6, 22, '#f3ecd8'], [1.9, 0.8, 29, '#efe6cc']] as const)
      k.rod([m + di, n + dj, 8], [m + di * 1.7, n + dj * 1.7, z], 1, (h) => (h.nz > 0.9 ? '#8a7a56' : Math.abs(h.z - z + 6) < 1 ? RED : c));
  });
}

/** A surveyor's theodolite on its three legs. */
function theodolite(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  return prop(a, b, (k) => {
    for (const t of [0.8, 2.9, 5]) k.rod([m + Math.cos(t) * 4.6, n + Math.sin(t) * 4.6, 0], [m + Math.cos(t), n + Math.sin(t), 27], 0.5, wood('#a57c50', 'z'), 0.7);
    k.tube(m, n, 26, 2.3, 2, BRASS, { gloss: true });
    k.tube(m, n, 28, 1.2, 3, '#7a5c22');
    k.tube(m, n, 31, 2.8, 1.2, (h) => (h.f ? BRASS : Math.hypot(h.u, h.v) > 1.9 && (Math.atan2(h.v, h.u) * 5 + 20) % 1 < 0.3 ? '#4a3a1c' : '#e2c67c'), { gloss: true });
    for (const d of [-1.4, 1.4]) k.rod([m + d * 0.7, n - d * 0.7, 32], [m + d * 0.7, n - d * 0.7, 40], 0.36, '#7a5c22');
    // the tube looks out, a little upward
    k.rod([m - 3, n - 3, 38], [m + 3.6, n + 3.6, 41], 0.9, BRASS, 1.2, { gloss: true });
    k.ell(m + 3.9, n + 3.9, 41.2, 1, 1, 2.4, '#bfe3ea', { gloss: true });
    k.wheel('i', m + 0.4, n - 0.4, 39.6, 1.9, 0.6, '#e2c67c', { gloss: true });
  });
}

/** Engraved copper plates in a wooden rack. */
function copperPlates(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 3, wood(OAK, 'i'), { soft: 0.3 });
    for (let s = 0; s < 4; s++) {
      const j = 1 + s * 2.1;
      const top = 22 - s * 2.6;
      k.quad([1.4, j, top + 2], [a - 1.4, j, top + 2], [a - 1.4, j + 1.6, 3], [1.4, j + 1.6, 3], (h) => (noise(h.i * 1.1 + s * 9, h.z * 0.5, 4 + s) > 0.62 ? '#8f4f2c' : s % 2 ? '#c7774a' : '#d68a58'));
      k.rod([1.4, j, top + 2], [a - 1.4, j, top + 2], 0.3, '#e8a878');
    }
    k.box(0, b - 1.4, 3, a, 1.4, 4, wood('#8a6340', 'i'));
  });
}

/** Two tulip glasses on a brass tray: one empty, one full and steaming. */
function teaTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const T = 14;
  return prop(a, b, (k, f) => {
    k.turn(m, n, [[0, 4.6], [1.6, 4], [3, 1.6], [8, 1], [11, 1.5], [12, 3]], wood('#6d4529', 'z'));
    k.tube(m, n, T - 1.8, 6.8, 1.8, wood(OAK, 'i', 5));
    k.tube(m, n, T, 5.6, 0.6, (h) => (h.f || Math.hypot(h.u, h.v) > 4.9 ? '#e2c67c' : BRASS), { gloss: true });
    for (const [di, dj, full] of [[-2.9, 1.6, 0], [2.4, -1.6, 1]] as const) {
      const [x, y] = [m + di, n + dj];
      k.tube(x, y, T + 0.6, 2.2, 0.7, (h) => (!h.f && Math.hypot(h.u, h.v) > 1.5 ? RED : '#f7f4ea'));
      if (full) k.turn(x, y, [[T + 1.6, 1], [T + 3.4, 1.15], [T + 5.6, 0.8], [T + 8.4, 1.15]], '#a63a16', { gloss: true });
      else k.tube(x, y, T + 1.4, 1, 0.6, '#7a3214');
      k.turn(x, y, [[T + 1.3, 1.15], [T + 3.4, 1.35], [T + 5.8, 0.95], [T + 10, 1.4]], '#dff0ee', { alpha: full ? 0.22 : 0.5, gloss: true });
      if (full) for (const d of [0, 1]) k.path(Array.from({ length: 6 }, (_, s): V3 => [x + Math.sin(s * 1.3 + f * 3.1 + d * 2) * 0.7 + d - 0.5, y - Math.sin(s * 1.3 + f * 3.1 + d * 2) * 0.7, T + 11 + s * 2.6]), 0.3, '#ffffff', { alpha: 0.35 });
    }
    k.box(m - 1.2, n + 2.4, T + 0.6, 1.4, 1.4, 1.3, '#ffffff');
    k.box(m + 0.7, n + 3, T + 0.6, 1.4, 1.4, 1.3, '#f7f4ea');
  }, 2, 1.6);
}

/** A small boat folded from a sea chart. */
function paperBoat(it: IsoItem): KitSprite {
  const { a, b } = it;
  const z = lift(it);
  const n = b / 2;
  const chart = (h: Hit) => (noise(h.i * 1.2, h.z * 0.6, 3) > 0.62 ? '#dcd2a4' : (h.z - z) % 2.6 < 0.4 ? '#9fc2cc' : '#cfe2e4');
  return prop(a, b, (k, f) => {
    k.quad([0.4, n, z + 5], [a - 0.4, n, z + 5], [a - 1.6, n - 1, z], [1.6, n - 1, z], '#a9c6c4');
    k.quad([a / 2 - 1.5, n, z + 1.5], [a / 2 + 1.5, n, z + 1.5], [a / 2, n, z + 9.4], [a / 2, n, z + 9.4], '#f3ecd8');
    k.quad([0.2, n + 0.2, z + 5.4], [a - 0.2, n + 0.2, z + 5.4], [a - 1.6, n + 1.2, z], [1.6, n + 1.2, z], chart);
    k.wire([0.2, n + 0.2, z + 5.4], [a - 0.2, n + 0.2, z + 5.4], '#ffffff', 2);
    if (f) glint(k, a / 2, n + 1, z + 8);
  }, 2, 1.4);
}

/** The great atlas, open on its stand. */
function atlasStand(it: IsoItem): KitSprite {
  const { a, b } = it;
  const at = (u: number, v: number, up = 0): V3 => [u * a, 0.6 + v * (b - 1.2), 31 - v * 7 + up - Math.abs(u - 0.5) * 1.6];
  return prop(a, b, (k) => {
    k.box(1.4, 1.6, 0, a - 2.8, b - 3.2, 2.4, wood('#5b3d26', 'i'), { soft: 0.4 });
    k.turn(a / 2, b / 2, [[2, 2.4], [5, 1.2], [14, 1.7], [22, 1]], wood('#6d4529', 'z'));
    k.skin(4, 4, (u, v) => at(u, v, -3), '#5b3d26');
    k.quad(at(0, 1, -3), at(1, 1, -3), at(1, 1, -5), at(0, 1, -5), '#5b3d26');
    const page = mapPaper(13);
    // the pages stand up from the spine
    k.skin(12, 6, (u, v) => at(u, v, Math.sin(Math.min(1, Math.abs(u - 0.5) * 5) * 1.57) * 1.8), (h) => {
      if (Math.abs(h.u - 0.5) < 0.02) return '#a89a74';
      const [u, v] = [h.u < 0.5 ? h.u * 2 : h.u * 2 - 1, h.v];
      if (Math.min(u, v, 1 - u, 1 - v) < 0.08) return '#f3ecd8';
      return h.u < 0.5 ? (((v * 8) % 1 < 0.4 && u < 0.86 && !(u > 0.24 && u < 0.32)) ? '#6b5a44' : '#f3ecd8') : page(u * 9, v * 10);
    });
    k.quad(at(0, 1, 1.6), at(1, 1, 1.6), at(1, 1, -2.6), at(0, 1, -2.6), (h) => (h.z % 0.8 < 0.3 ? '#cfc29c' : PAPER));
    // coloured ribbons, one for every record
    for (let s = 0; s < 4; s++) k.quad(at(0.14 + s * 0.22, 1, 1), at(0.18 + s * 0.22, 1, 1), at(0.18 + s * 0.22, 1.04, -6), at(0.14 + s * 0.22, 1.04, -6), [RED, '#2e4a7d', '#3f7a58', '#c9a14a'][s]);
  });
}

/** The city, cut and folded from paper; light comes up through the hole in its middle. */
function paperCity(it: IsoItem): KitSprite {
  const { a, b } = it;
  const [m, n] = [a / 2, b / 2];
  const T = 13;
  const R = 6.4;
  const sheets = ['#f3ecd8', '#e9dfc0', '#f7f1df', '#dfe3d2', '#efe0c8'];
  /** One paper house: folded walls with ink windows and a roof. */
  const house = (k: Kit, i: number, j: number, w: number, d: number, h: number, s: number) => {
    const c = sheets[s % 5];
    k.box(i, j, T, w, d, h, (p) => (p.f && p.v > 2 && p.v % 4.4 > 2.4 && p.u % 1.7 > 0.9 && p.u < (p.f === 1 ? d : w) - 0.5 ? '#9a8a6a' : c));
    k.loft('i', j + d / 2, [[i - 0.3, d / 2 + 0.3, T + h, T + h + 0.5, 1], [i + w + 0.3, d / 2 + 0.3, T + h, T + h + 0.5, 1]], shade(c, 0.9));
    k.quad([i - 0.3, j + d + 0.3, T + h], [i + w + 0.3, j + d + 0.3, T + h], [i + w + 0.3, j + d / 2, T + h + 3.6], [i - 0.3, j + d / 2, T + h + 3.6], s % 3 ? '#d9cba4' : '#d3a58a');
    k.quad([i + w + 0.3, j - 0.3, T + h], [i + w + 0.3, j + d + 0.3, T + h], [i + w + 0.3, j + d / 2, T + h + 3.6], [i + w + 0.3, j + d / 2, T + h + 3.6], shade(c, 0.94));
  };
  return tall(a, b, (k) => {
    for (const i of [2, a - 5]) for (const j of [2, b - 5]) k.box(i, j, 0, 3, 3, T - 3, wood(OAK, 'z'), { soft: 0.4 });
    k.box(0, 0, T - 3, a, b, 3, (h) => {
      if (h.f) return wood('#8a6340', 'i')(h);
      const [u, v] = [h.i - m, h.j - n];
      const d = Math.hypot(u, v);
      if (d < R) return d > R - 0.7 ? '#fff3c4' : '!#ffdf8a';
      if (d < R + 2.6) return '#fbf6e6';
      // eight roads from the middle, and two rings
      const t = ((Math.atan2(v, u) / Math.PI) * 4 + 8) % 1;
      if (Math.min(t, 1 - t) * d * 0.785 < 0.8 || Math.abs(d - 15) < 0.7) return '#fbf6e6';
      return noise(h.i * 0.4, h.j * 0.4, 5) > 0.55 ? '#e3d9b2' : '#dccfa4';
    });
    // the houses, back to front, off the roads and away from the hole
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 11; x++) {
        const s = h2(x, y, 7);
        const [i, j] = [1.6 + x * 4.9, 1.4 + y * 4.7];
        const [u, v] = [i + 1.7 - m, j + 1.6 - n];
        const d = Math.hypot(u, v);
        const t = ((Math.atan2(v, u) / Math.PI) * 4 + 8) % 1;
        if (d < R + 4.6 || Math.min(t, 1 - t) * d * 0.785 < 1.5 || Math.abs(d - 15) < 1.4) continue;
        // lower in front of the hole, so that the light stays in view
        const front = u + v > 0 && Math.abs(u - v) < 14;
        house(k, i, j, 3.4, 3.2, front ? 4 + (s % 3) : 6 + (s % 5) * 2.2, s);
      }
    // three of the landmarks: the observatory, the clock tower, the lighthouse
    k.tube(9, 6, T, 3.6, 12, '#f7f1df');
    k.ell(9, 6, T + 12, 3.6, 3.6, 8.4, '#e3d9b2');
    k.box(8.2, 9, T + 14, 1.4, 1, 5, '#6b5a44');
    k.box(a - 11, 4, T, 4.4, 4.4, 26, '#f3ecd8');
    k.turn(a - 8.8, 6.2, [[T + 26, 3.2], [T + 33, 0.2]], '#d3a58a');
    k.wheel('j', a - 8.8, 8.6, T + 21, 1.4, 0.5, (h) => (h.f ? INK : Math.hypot(h.u, h.v) > 1.1 || (Math.abs(h.u) < 0.25 && h.v > 0) ? INK : '#ffffff'));
    k.tube(6, b - 8, T, 2.4, 22, (h) => (h.f && Math.floor(h.v / 5) % 2 ? '#d3a58a' : '#f7f1df'), { r2: 1.6 });
    k.tube(6, b - 8, T + 22, 1.3, 3.4, '!#ffe9a0');
    k.turn(6, b - 8, [[T + 25.4, 1.9], [T + 28.6, 0.2]], '#d3a58a');
    // the light from below
    k.tube(m, n, T, R - 0.6, 30, '!#fff0b8', { r2: R + 3.4, alpha: 0.16 });
    k.tube(m, n, T, R - 3, 26, '!#fff6d6', { r2: R, alpha: 0.16 });
  });
}

/** A ladder of maps piled on the floor: flat sheets, a book and a folded plan. */
function paperPile(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (let s = 0; s < 6; s++) {
      const sheet = mapPaper(s + 2);
      const d = (h2(s, 5) % 10) / 10;
      k.box(d, 0.8 - d * 0.6, s * 1.7, a - 1.2, b - 1.2, 1.7, (h) => (h.f ? (h.v % 0.8 < 0.3 ? '#cfc29c' : PAPER) : sheet(h.u * 2, h.v * 2)));
    }
    k.box(a / 2 - 2.6, b / 2 - 2, 10.2, 5.4, 4, 2.4, (h) => (h.f && h.v > 0.5 && h.v < 1.9 ? PAPER : '#7a2f35'), { soft: 0.2 });
    k.box(a / 2 - 1.8, b / 2 - 1.4, 12.6, 3.6, 2.8, 0.5, grit('#e2c67c', 0.08));
  });
}

export const CHAPTER_009_PROPS: PropSet = { deskGlobe, greatGlobe, mapTable, drawingDesk, mapPress, paperLine, mapCabinet, rollRack, rollBasket, theodolite, copperPlates, teaTable, paperBoat, atlasStand, paperCity, paperPile };
