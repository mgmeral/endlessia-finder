/** Props of Chapter 11, the Ringing Line: the switchboard and its cords, the booths, the relay racks and the talking machine. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, prop, type PropSet } from './kit';

const WALNUT = '#5b3d26';
const PANEL = '#262b33';
const PAPER = '#efe6cc';
/** The sleeves of the five cords, as in the lock's panel. */
const SLEEVES = ['#c8463c', '#d9a23a', '#4f9a6a', '#4a86b8', '#a05aa8'];
const CLOTH = '#d8c7a0';

/** A manual switchboard: a key shelf and an upright panel of jacks. `gap`: the line whose cord is missing (-1: none), `on`: the five calls run, `cloth`: covered with a sheet. */
function switchboard(it: IsoItem): KitSprite {
  const { a, b } = it;
  const gap = Number(it.p.gap ?? -1);
  const on = !!it.p.on;
  if (it.p.cloth)
    return prop(a, b, (k) => {
      const fold = (h: Hit) => shade('#d9d6cb', 0.86 + noise(h.f === 1 ? h.j * 0.9 : h.i * 0.8, h.z * 0.12, 4) * 0.2);
      k.box(0, 0, 0, a, 6, 49, fold, { soft: 1.6 });
      k.box(0, 5, 0, a, b - 6, 20, fold, { soft: 1.6 });
      k.skin(24, 6, (u, v) => [u * a, 6 + v * (b - 6.6) + Math.sin(u * 19) * 0.35, 44 - 24 * Math.sin(v * 1.5) - 1], (h) => shade('#dedbd0', 0.88 + noise(h.u * 14, h.v * 3, 2) * 0.16));
      for (let i = 1; i < a - 1; i += 2) k.box(i, b - 1.2, 0, 1.2, 0.5, 2 + (h2(i, 3) % 3), '#c9c5b6');
    });
  const lamps = (f: number) => (on || (gap < 0 && !f) ? '!#ffe08a' : '#7d6a45');
  return prop(a, b, (k, f) => {
    // the cabinet: panelled front, a kick board
    k.box(0, 0, 0, a, b - 1.5, 17, (h) => {
      if (h.f !== 2) return wood(WALNUT, 'j', 3)(h);
      const x = h.u % (a / 3);
      return x > 1.4 && x < a / 3 - 1.4 && h.v > 4 && h.v < 14 ? shade(WALNUT, 0.78) : h.v < 2 ? '#2e2016' : WALNUT;
    }, { soft: 0.4 });
    k.box(-0.3, 0, 17, a + 0.6, b, 1.6, wood('#7a5534', 'i', 3), { soft: 0.4, gloss: true });
    // the upright panel with rows of jacks
    k.box(0, 0, 18, a, 5, 30, (h) => {
      if (h.f !== 2) return wood(WALNUT, 'z', 2.5)(h);
      if (h.u < 1.4 || h.u > a - 1.4 || h.v < 1.2 || h.v > 28) return WALNUT;
      if (h.v > 24) return Math.abs(h.v - 26) < 1.1 && Math.abs(((h.u - 1.4) % 6) - 3) < 2 ? PAPER : '#3a4048';
      const [x, y] = [(h.u - 1.4) % 2.4, (h.v - 1.2) % 5.2];
      const d = Math.hypot(x - 1.2, (y - 2.6) / ZS);
      return d < 0.42 ? HOLE : d < 0.78 ? BRASS : h.v > 11 && h.v < 12 ? '#4b535d' : PANEL;
    });
    k.box(-0.6, 0, 48, a + 1.2, 6, 2, wood('#7a5534', 'i', 3), { soft: 0.5, gloss: true });
    // the lamp of line 11, alone at the end of the panel
    k.ell(a - 3.4, 5.2, 41, 0.9, 0.6, 2, on ? '!#ffd24a' : '#8a4b3a', { gloss: true });
    for (let n = 0; n < 5; n++) {
      const i = 6 + n * ((a - 12) / 4);
      k.ell(i, b - 1.6, 19, 0.6, 0.5, 1.2, n === gap ? '#4a4032' : lamps(f), { gloss: true });
      k.tube(i, b - 4.4, 18.4, 0.95, 0.5, n === gap ? HOLE : '#3b2f24');
      if (n === gap) continue;
      if (!on) {
        // the plug at rest, its cord going down into the shelf
        k.tube(i, b - 4.4, 18.6, 0.75, 2.6, SLEEVES[n]);
        k.tube(i, b - 4.4, 21.2, 0.42, 2.8, BRASS, { gloss: true });
        continue;
      }
      const to = 6 + ((n * 2 + 1) % 5) * ((a - 12) / 4) + (n % 2 ? 1.2 : -1.2);
      const z = n % 2 ? 36.6 : 26.2;
      const path: V3[] = [];
      for (let t = 0; t <= 8; t++) path.push([i + (to - i) * (t / 8), b - 4.4 - (b - 9.8) * (t / 8) ** 2 + Math.sin((t / 8) * Math.PI) * 1.8, 18.6 + (z - 18.6) * Math.sin((t / 8) * 1.571)]);
      k.path(path, 0.42, CLOTH);
      k.wheel('j', to, 5.8, z, 0.7, 1.6, SLEEVES[n]);
    }
    // the dial of the supervisor and her pencil stay on the shelf
    k.box(a - 5, b - 6, 18.6, 3.4, 2.4, 0.4, PAPER);
  }, on || gap < 0 ? 2 : 1, 1.6);
}

/** A high swivel chair, its back to the viewer; a headset hangs from it. */
function operatorChair(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k) => {
    for (const t of [0.5, 2.07, 3.64, 5.21]) k.rod([m, n, 3], [m + Math.cos(t) * 3.2, n + Math.sin(t) * 3.2, 0.8], 0.4, '#3a4249');
    k.tube(m, n, 2, 0.6, 14, STEEL, { gloss: true });
    k.tube(m, n, 8, 2.4, 0.6, '#3a4249', { keep: (i, j) => Math.hypot(i - m, j - n) > 1.9 });
    k.tube(m, n, 16, 3.1, 1.8, '#6d3b34', { gloss: true });
    for (const s of [-1.7, 1.7]) k.rod([m + s, n + 2.4, 17], [m + s, n + 3.2, 27], 0.35, '#3a4249');
    k.box(m - 2.7, n + 2.8, 25, 5.4, 0.9, 7, (h) => (h.f === 2 && (h.v < 0.8 || h.v > 6.2) ? '#4a2822' : '#7a443c'), { soft: 0.4 });
    // the headset over the back
    k.path([[m - 1.8, n + 3.9, 28], [m - 1.5, n + 3.5, 33.4], [m, n + 3.3, 35], [m + 1.5, n + 3.5, 33.4], [m + 1.8, n + 3.9, 28]], 0.25, STEEL);
    for (const s of [-1.8, 1.8]) k.ell(m + s, n + 4, 27.6, 0.8, 0.5, 2, '#1f242b', { gloss: true });
  });
}

/** A wooden telephone booth: a glazed door, the telephone behind it. `v` changes the poster and the light. */
function phoneBooth(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const OAK = '#7a4c2c';
  const pane = (u: number, z: number, w: number) => {
    if (u < 1.6 || u > w - 1.6 || z < 4 || z > 46) return z > 46 || z < 2 ? shade(OAK, 0.8) : OAK;
    if (z < 17) return u > 3 && u < w - 3 && z > 6 && z < 15 ? shade(OAK, 0.78) : OAK;
    if (Math.abs(u - w / 2) < 0.35 || Math.abs(z - 31) < 0.7) return OAK;
    return null;
  };
  return prop(a, b, (k) => {
    // inside: a back wall and the telephone on it
    k.box(1, 1, 2, a - 2, 1, 48, (h) => shade('#9a7650', 0.72 + (h.v / 48) * 0.35));
    k.box(1, 1, 2, 1, b - 2, 48, '#6f5236');
    k.box(4.2, 2, 24, 4.6, 1.4, 12, '#2b2119', { soft: 0.3 });
    k.ell(5.4, 3.6, 33, 0.7, 0.5, 1.6, BRASS, { gloss: true });
    k.ell(7.6, 3.6, 33, 0.7, 0.5, 1.6, BRASS, { gloss: true });
    k.rod([6.5, 3.4, 28], [6.5, 5, 28.6], 0.4, '#15110d', 0.8);
    k.rod([9.6, 3, 34], [9.6, 3, 28], 0.42, '#15110d', 0.7);
    k.box(0, 0, 0, a, b, 2, '#3b2616');
    k.box(0, 0, 0, a, b, 50, (h) => {
      if (h.f === 0) return null;
      return pane(h.u, h.v, h.f === 2 ? a : b);
    });
    // the glass, and the light of the lamp in one of them
    k.box(0, 0, 17, a, b - 0.1, 29, (h) => (h.f ? (h.v > 2 && Math.abs((h.u + h.v * 0.4) % 9) < 1.1 ? '#e6f2f0' : v === 1 ? '#ffe9b0' : '#9fc0bc') : null), { alpha: 0.3 });
    k.box(-0.6, -0, 50, a + 1.2, b + 0.8, 4, (h) => (h.f && h.v > 0.8 && h.v < 3.2 && h.u > 2 && h.u < a - 1 ? '#efe2b8' : shade(OAK, 0.86)), { soft: 0.5 });
    k.after((ctx) => {
      // a handset on the white plate: no word needed
      const q = k.at(a / 2, b + 0.8, 52.4);
      ctx.fillStyle = '#4a3a28';
      ctx.fillRect(q.x - 4, q.y - 0.5, 8, 1);
      ctx.fillRect(q.x - 5, q.y - 1.5, 2.5, 2.5);
      ctx.fillRect(q.x + 2.5, q.y + 1, 2.5, 2.5);
    });
    k.rod([a - 2.6, b + 0.5, 22], [a - 2.6, b + 0.5, 28], 0.35, BRASS, 0.35, { gloss: true });
  });
}

/** The long counter of the office with its brass grille. */
function phoneCounter(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(1, 1, 0, a - 2, b - 2, 15, (h) => {
      const w = h.f === 2 ? (a - 2) / 5 : b - 2;
      const x = h.u % w;
      return h.f && h.v < 2 ? '#2e2016' : h.f && x > 1.2 && x < w - 1.2 && h.v > 4 && h.v < 12.5 ? '#6b4a2d' : WALNUT;
    }, { soft: 0.4 });
    k.box(0, 0, 15, a, b, 2, (h) => (h.f ? '#86603b' : wood('#a07a4e', 'i', 4)(h)), { soft: 0.6, gloss: true });
    // the grille over the right half, with a window to pay through
    const [x0, x1] = [a * 0.52, a - 1.6];
    for (let i = x0; i <= x1 + 0.01; i += (x1 - x0) / 10) {
      const low = i > x0 + (x1 - x0) * 0.35 && i < x0 + (x1 - x0) * 0.65 ? 25 : 17;
      k.rod([i, b - 3, low], [i, b - 3, 34], 0.22, BRASS, 0.22, { gloss: true });
    }
    for (const z of [17.6, 25, 34]) k.rod([x0, b - 3, z], [x1, b - 3, z], z === 25 ? 0.22 : 0.4, BRASS, z === 25 ? 0.22 : 0.4, { gloss: true });
    for (const i of [x0, x1]) k.turn(i, b - 3, [[17, 0.7], [34, 0.6], [35, 1], [37, 0.2]], BRASS, { gloss: true });
    // a bell and a pot of pens
    k.turn(4, b - 4, [[17, 1.8], [18, 1.7], [20, 1.1], [21, 0.3], [22.4, 0.3]], BRASS, { gloss: true });
    k.tube(a * 0.42, 3, 17, 1, 4, '#33405e');
    k.rod([a * 0.42, 3, 19], [a * 0.42 + 1, 2.6, 25], 0.18, '#d8c7a0');
  });
}

const WOOL = [['#c8463c', '#4a86b8'], ['#d9a23a', '#7a4a8c'], ['#4f9a6a', '#d8d2c0'], ['#a05aa8', '#d9a23a'], ['#4a86b8', '#c97a4e'], ['#d8d2c0', '#4f9a6a']];

/** A wicker basket with balls of wool and a pair of needles. `plug`: one ball is a wound-up cord with a brass plug. */
function knitBasket(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const [c1, c2] = WOOL[Number(it.p.v ?? 0) % WOOL.length];
  const ball = (k: Kit, i: number, j: number, z: number, r: number, c: string) => k.ell(i, j, z, r, r, r * ZS, (h) => shade(c, Math.sin((h.i - i) * 5 + (h.z - z) * 1.3 + Math.sin((h.j - j) * 2) * 2) > 0.35 ? 0.78 : 1.04));
  return prop(it.a, it.b, (k, f) => {
    const weave = (h: Hit) => shade('#b98a52', (Math.floor(h.u * 26) + Math.floor(h.z / 1.6)) % 2 ? 0.8 : 1.05);
    k.turn(m, n, [[0, 3], [1, 3.4], [5, 4], [9, 4.1]], weave, { nu: 36 });
    k.tube(m, n, 8.6, 4.3, 1.2, (h) => shade('#a37540', (Math.floor(h.u * 40) % 2 ? 0.85 : 1.08)), { keep: (i, j) => Math.hypot(i - m, j - n) > 3.4 });
    k.tube(m, n, 7, 3.5, 0.5, '#4a3420');
    ball(k, m - 1.3, n - 0.9, 10.4, 1.9, c1);
    if (it.p.plug) {
      ball(k, m + 1.2, n + 0.9, 11, 2.1, CLOTH);
      // the end of the cord: a sleeve and a bright plug
      k.path([[m + 1.4, n + 1.6, 14], [m + 2.2, n + 1.4, 18], [m + 1.2, n + 0.6, 20]], 0.36, CLOTH);
      k.rod([m + 1.2, n + 0.6, 18.6], [m + 0.9, n + 0.4, 22], 0.85, '#3b2f24');
      k.rod([m + 0.9, n + 0.4, 22], [m + 0.4, n + 0.1, 29], 0.62, '#f0cf6e', 0.5, { gloss: true });
      if (f) glint(k, m + 0.4, n + 0.1, 28.6);
    } else {
      ball(k, m + 1.2, n + 0.9, 10.8, 2, c2);
      k.path([[m + 2, n + 2.6, 10], [m + 2.8, n + 3.8, 9], [m + 3, n + 4.2, 3], [m + 3.4, n + 4, 0.6]], 0.2, c2);
    }
    for (const [d, e] of [[-1.6, 1.6], [0.4, 1.9]]) {
      k.rod([m - 1.2, n - 0.8, 10], [m + d, n - e, 24], 0.2, '#d8dde1', 0.2, { gloss: true });
      k.ell(m + d, n - e, 24.6, 0.5, 0.5, 1.2, '#8a5a32');
    }
  }, it.p.plug ? 2 : 1, 1.4);
}

/** A tall steel rack of relays along a wall. `tags`: two of its places carry a red cloth, their wires cross; `on`: the lamps run. */
function relayRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const COLOURS = ['#c8463c', '#d9a23a', '#4f9a6a', '#4a86b8', '#d8d2c0'];
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 3, '#2b3136', { soft: 0.4 });
    k.box(0, 0, 3, a - 3, b, 47, '#3d464d');
    for (let row = 0; row < 5; row++) {
      const z = 5 + row * 9;
      for (let c = 0; c < 6; c++) {
        const j = 1.6 + c * ((b - 3.2) / 6);
        const lamp = !!it.p.on && h2(row, c, v + f * 3) % 3 === 0;
        k.box(a - 3, j, z, 1.6, (b - 3.2) / 6 - 0.8, 6.6, (h) => {
          if (h.f !== 1) return '#5a656d';
          if (h.v > 5) return lamp && Math.abs(h.u - 2.4) < 0.9 ? '!#ffe08a' : '#46505a';
          return h.u % 1.5 < 0.5 ? '#1f252a' : (row + c) % 3 ? '#b87a48' : '#c9a14a';
        });
      }
      // the wires that run along under each row
      for (let w = 0; w < 3; w++) {
        const c = COLOURS[(row + w + v) % 5];
        const pts: V3[] = [];
        for (let t = 0; t <= 6; t++) pts.push([a - 1.4 + w * 0.16, 1.4 + (t * (b - 2.8)) / 6, z - 1 + w * 0.7 + Math.sin(t * 2.1 + row + w) * 0.8]);
        for (let t = 1; t < pts.length; t++) k.wire(pts[t - 1], pts[t], c, 1);
      }
    }
    for (const j of [0, b - 1.4]) k.box(a - 2.4, j, 3, 2, 1.4, 48, '#59646c', { soft: 0.3 });
    k.box(0, 0, 50, a, b, 2, '#4a555d', { soft: 0.4 });
    if (it.p.tags) {
      const spots: [number, number][] = [[9.5, 34], [27, 25]];
      spots.forEach(([j, z], n) => {
        const [oj, oz] = spots[1 - n];
        k.path([[a - 0.6, j, z - 2], [a + 0.4, (j + oj) / 2, (z + oz) / 2 - 4 + n * 3], [a - 0.6, oj, oz - 8]], 0.24, COLOURS[n * 3]);
        k.box(a - 1.2, j - 1.4, z - 2, 0.9, 2.8, 3, '#d8382c', { soft: 0.4 });
        k.skin(3, 3, (u, w) => [a - 0.2 + w * 0.8, j - 1 + u * 1.6 + w * (n ? 1.4 : -1), z - 1 - w * 7], '#c22f26');
      });
    }
  }, it.p.on ? 2 : 1, 3);
}

/** A small table with a talking machine on it: a wax cylinder, a horn; the receiver of line 11 lies beside it. */
function voiceTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[1, 1], [a - 2.2, 1], [1, b - 2.2], [a - 2.2, b - 2.2]]) k.box(i, j, 0, 1.2, 1.2, 13, WALNUT);
    k.box(0, 0, 13, a, b, 2, (h) => (h.f ? '#6d4a2d' : wood('#8a6440', 'i', 4)(h)), { soft: 0.5, gloss: true });
    // the case, the cylinder over it, the crank
    k.box(2, 2.6, 15, 9, 6, 6, (h) => (h.f && h.v > 2 && h.v < 4 ? BRASS : wood('#6b3f25', 'i', 3)(h)), { soft: 0.5, gloss: true });
    k.wheel('i', 6.4, 5.4, 24, 1.3, 6.4, (h) => (h.f ? shade('#b9884e', (h.v * 3 + f * 0.5) % 1 < 0.5 ? 0.82 : 1.06) : '#8a6234'));
    k.rod([2.4, 5.4, 24], [10.6, 5.4, 24], 0.3, STEEL);
    k.path([[11, 5.6, 18], [12.4, 5.6, 18], [12.4, 5.6, f ? 21 : 15.6], [13.2, 5.6, f ? 21 : 15.6]], 0.3, STEEL);
    // the horn opens toward the room
    const horn = (t: number): V3 => [6.4 + t * 3.4, 6 + t * 3.2, 27 + t * 12];
    k.skin(28, 10, (u, t) => {
      const [i, j, z] = horn(t);
      const r = 0.5 + 4.6 * t ** 2.2;
      const [c, s] = [Math.cos(u * Math.PI * 2) * r, Math.sin(u * Math.PI * 2) * r];
      return [i + c * 0.71 + s * 0.25, j - c * 0.71 + s * 0.25, z + s * 1.9];
    }, (h) => (Math.floor(h.u * 14) % 2 ? '#d8b257' : '#bd9440'), { gloss: true });
    k.ell(horn(0.96)[0], horn(0.96)[1], horn(0.96)[2], 1.6, 1.6, 4, '#4a3414');
    // the receiver lies next to it, off the hook
    k.rod([13, 9.4, 16.2], [16.4, 8, 16.2], 0.5, '#1f1a16');
    k.rod([13, 9.4, 16.4], [12.6, 10, 16.4], 0.95, '#1f1a16');
    k.rod([16.4, 8, 16.4], [17, 8.2, 16.4], 0.85, '#1f1a16');
    k.path([[16.8, 7.4, 16], [17, 4, 15.4], [16, 1.6, 15.4]], 0.2, '#3b2f24');
  }, 2, 2.4);
}

export const CHAPTER_011_PROPS: PropSet = { switchboard, operatorChair, phoneBooth, phoneCounter, knitBasket, relayRack, voiceTable };
