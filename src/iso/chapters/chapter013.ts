/** Props of Chapter 13, the Dark Room: the studio under its dust sheets, the magic lantern, the trays, the racks of glass. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, noise, wood, type Hit, type Kit, type KitSprite, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#6f4a2e';
const WALNUT = '#7d5636';
const IRON = '#4a535a';
const LINEN = '#e8e2d2';
const BLACK = '#17181d';
const GLASS = '#cfe6e2';
const TIN = '#20242b';

/** A sheet that hangs in folds: a profile of [z, radius] from the top down; `sq` pulls it toward a square. */
function draped(k: Kit, i: number, j: number, prof: readonly (readonly [number, number])[], c: string, seed: number, sq = 0) {
  k.skin(64, 30, (u, v) => {
    const s = v * (prof.length - 1);
    const n = Math.min(prof.length - 2, Math.floor(s));
    const [[z0, r0], [z1, r1]] = [prof[n], prof[n + 1]];
    const t = u * Math.PI * 2;
    const [cs, sn] = [Math.cos(t), Math.sin(t)];
    const fold = 1 + v * v * 0.13 * Math.sin(u * 44 + seed * 2 + Math.sin(u * 13 + seed) * 1.4);
    const r = (r0 + (r1 - r0) * (s - n)) * fold * (1 - sq + sq / Math.max(Math.abs(cs), Math.abs(sn)));
    return [i + cs * r, j + sn * r, z0 + (z1 - z0) * (s - n)];
  }, (q) => shade(c, 0.94 + noise(q.u * 30, q.v * 9, seed) * 0.12));
}

/** What the studio kept under dust sheets. `v`: which shape, `black`: the end of a black cloth sticks out, `off`: the sheet was pulled off a plaster column. */
function coveredProp(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const v = Number(it.p.v ?? 0);
  return prop(it.a, it.b, (k) => {
    if (it.p.off) {
      const plaster = '#d9d2c0';
      k.box(m - 3.2, n - 3.2, 0, 6.4, 6.4, 4, plaster, { soft: 0.4 });
      k.tube(m, n, 4, 2.4, 34, (q) => shade(plaster, (q.u * 14) % 1 < 0.3 ? 0.78 : 1), { r2: 2.1 });
      k.box(m - 3, n - 3, 38, 6, 6, 3, plaster, { soft: 0.5 });
      // the sheet lies round its foot
      k.skin(40, 10, (u, w) => {
        const t = u * Math.PI * 2;
        const r = 3.4 + w * 2.2 + Math.sin(u * 40) * 0.4 * w;
        return [m + Math.cos(t) * r, n + Math.sin(t) * r, 6 - w * 6 + Math.sin(u * 31 + w * 4) * 1.2 * (1 - w)];
      }, (q) => shade(LINEN, 0.88 + noise(q.u * 26, q.v * 5, 3) * 0.16));
      return;
    }
    if (v % 3 === 0) draped(k, m, n, [[50, 0], [49, 1.7], [45, 2.4], [40, 2.1], [37, 3.3], [30, 3.6], [15, 4], [0.4, 4.7]], LINEN, v + 2);
    else if (v % 3 === 1) draped(k, m, n, [[36, 0], [35.4, 2.6], [32, 3.6], [24, 3.8], [12, 4.1], [0.4, 4.7]], LINEN, v + 2, 0.25);
    else draped(k, m, n, [[28, 0], [27.4, 3.2], [24, 3.9], [12, 4.2], [0.4, 4.6]], LINEN, v + 2, 0.7);
    if (!it.p.black) return;
    // a black end, over the hem and out on the floor
    k.skin(14, 14, (u, w) => {
      const d = w < 0.45 ? 4.6 + w * 0.8 : 5 + (w - 0.45) * 5.4;
      const z = w < 0.45 ? 13 * (1 - w / 0.45) + 0.8 : 0.8 + Math.sin(u * 9 + w * 6) * 0.5;
      const s = (u - 0.5) * (4.4 + w * 2.6);
      return [m + d * 0.62 + s * 0.72, n + d * 0.82 - s * 0.72, z];
    }, (q) => shade(BLACK, 1 + noise(q.u * 9, q.v * 8, 5) * 0.2));
  });
}

/** A chair to sit still on, with an iron fork for the neck; it faces +X. `v: 'new'`: nobody ever sat on it. */
function posingChair(it: IsoItem): KitSprite {
  const { a, b } = it;
  const velvet = it.p.v === 'new' ? '#b23a4c' : '#7a4048';
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.8, 1.4], [a - 1.4, 1.4], [1.8, b - 1.4], [a - 1.4, b - 1.4]]) k.turn(i, j, [[0, 0.4], [3, 0.75], [6, 0.45], [12, 0.8], [14, 0.6]], OAK);
    k.box(1, 0.8, 14, a - 1.6, b - 1.6, 2.4, wood(WALNUT, 'j', 3), { soft: 0.3 });
    k.box(1.4, 1.2, 16.4, a - 2.4, b - 2.4, 2.6, velvet, { soft: 0.8 });
    k.box(1, 1, 16, 1.2, b - 2, 22, (q) => (q.f === 1 && q.u > 0.9 && q.u < b - 2.9 && q.v > 4 && q.v < 19.6 ? ((q.u - 0.9) % 2.05 < 0.3 && q.v % 5 < 0.9 ? '#e0b45a' : velvet) : wood(WALNUT, 'z', 3)(q)), { soft: 0.4 });
    // the brace stands behind the chair
    k.tube(0, b / 2, 0, 1.8, 1.2, IRON);
    k.rod([0, b / 2, 1], [0, b / 2, 49], 0.34, STEEL);
    k.path([[1.9, b / 2 - 1.8, 48], [0.3, b / 2 - 1.4, 48], [0, b / 2, 48], [0.3, b / 2 + 1.4, 48], [1.9, b / 2 + 1.8, 48]], 0.3, STEEL);
  });
}

/** A lamp on three legs, its dish turned to the chair. */
function studioLamp(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  const c = String(it.p.c ?? IRON);
  return prop(it.a, it.b, (k) => {
    for (const t of [0.5, 2.6, 4.7]) k.rod([m, n, 16], [m + Math.cos(t) * 3.1, n + Math.sin(t) * 3.1, 0.4], 0.34, c);
    k.rod([m, n, 14], [m, n, 48], 0.4, STEEL);
    k.ell(m, n, 48, 0.9, 0.9, 2, c);
    k.wheel('i', m + 0.4, n, 52, 3.7, 1.4, (q) => {
      if (q.f) return shade(c, 1.1);
      const d = Math.hypot(q.u, q.v);
      return d > 3.3 ? shade(c, 0.8) : d < 1.1 ? '!#fff6da' : d < 2.1 ? '#f4e8c4' : '#d6cfb8';
    });
    k.path([[m, n, 14], [m + 1.8, n + 2, 7], [m + 0.6, n + 3.2, 1], [m - 1.6, n + 3.4, 0.6]], 0.22, '#2a2a2e');
  });
}

/** A garden painted on a cloth that runs down from its roller and out on the floor; it faces +X. */
function photoBackdrop(it: IsoItem): KitSprite {
  const { a, b } = it;
  const garden = (q: Hit) => {
    const [x, y] = [q.u, 1 - q.v];
    const dim = (c: string) => shade(c, 0.94 + noise(x * 40, y * 30, 6) * 0.1);
    // a balustrade in front, a small temple, round trees, a pale sky
    if (y < 0.16) return dim('#a59a80');
    if (y < 0.36) {
      const p = (x * 13) % 1;
      if (y > 0.32 || y < 0.19) return dim('#ddd4bc');
      if (Math.abs(p - 0.5) < 0.16 + 0.1 * Math.sin((y - 0.19) * 22)) return dim('#e6dec8');
      return dim('#7d9172');
    }
    const t = Math.hypot((x - 0.7) * 1.5, y - 0.56);
    if (Math.abs(x - 0.7) < 0.13 && y < 0.58) return dim((x * 40) % 2 < 1 ? '#e6dec8' : '#a9a892');
    if (t < 0.17 && y >= 0.58) return dim('#cfc6ac');
    for (const [cx, cy, r] of [[0.12, 0.56, 0.17], [0.32, 0.48, 0.13], [0.92, 0.5, 0.14]]) if (Math.hypot((x - cx) * 1.5, y - cy) < r) return dim(noise(x * 34, y * 26, 2) > 0.5 ? '#6f8a62' : '#5d7755');
    if (y < 0.44) return dim('#8ea07c');
    return dim(noise(x * 5, y * 9, 8) > 0.6 ? '#e9e4d2' : '#bccbd0');
  };
  return prop(a, b, (k) => {
    for (const j of [0.2, b - 1.6]) {
      k.box(0, j, 0, 5, 1.4, 2, wood(OAK, 'i', 3), { soft: 0.3 });
      k.box(1, j, 0, 1.4, 1.4, 70, wood(OAK, 'z', 3), { soft: 0.3 });
    }
    k.wheel('j', 1.8, b / 2, 69, 1.4, b - 0.8, wood(WALNUT, 'j'));
    k.skin(90, 90, (u, v) => [v < 0.86 ? 2.6 : 2.6 + (v - 0.86) * 24, 2 + u * (b - 4), v < 0.86 ? 68 - (v / 0.86) * 66 : 2 - (v - 0.86) * 9], garden);
  });
}

/** The bird every child had to look at. */
function birdStand(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k, f) => {
    k.turn(m, n, [[0, 2.2], [1.4, 1.9], [2.4, 0.5], [30, 0.36]], wood(OAK, 'z'));
    k.rod([m - 1.8, n, 30], [m + 1.8, n, 30], 0.3, BRASS);
    const z = f ? 1 : 0;
    k.ell(m, n, 34 + z, 1.3, 1.9, 3.4, '#e0b23f');
    k.ell(m, n + 1.4, 38.6 + z, 1.1, 1.1, 2.6, '#e0b23f');
    k.rod([m, n + 2.3, 38.4 + z], [m, n + 3.6, 37.8 + z], 0.36, '#c9b89a', 0.1);
    k.rod([m, n - 1.6, 34 + z], [m, n - 3.8, 31 + z], 0.7, '#a8432f', 0.3);
    k.ell(m + 1.1, n - 0.2, 34.4 + z, 0.5, 1.4, 2.4, '#a8432f');
    k.dot(m + 0.9, n + 1.9, 39.4 + z, 2, 2, HOLE);
  }, 2, 0.7);
}

/** The big wooden camera on its stand; it looks toward -X, so its ground glass shows the chair upside down. `cloth`: the black cloth is on it. */
function studioCamera(it: IsoItem): KitSprite {
  const { a, b } = it;
  const n = b / 2;
  const [body, metal] = it.p.grey ? ['#5d5852', '#b3aca0'] : ['#8a4f2c', BRASS];
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.6, 0.8], [1.6, b - 0.8], [a - 1.2, n]]) k.rod([a / 2, n, 31], [i, j, 0.4], 0.62, wood(it.p.grey ? '#4d4842' : OAK, 'z', 3));
    k.box(a / 2 - 5.4, n - 2.6, 30, 11.4, 5.2, 2.4, wood(body, 'i', 3), { soft: 0.3 });
    // front board with the lens, bellows, the box with the glass
    k.wheel('i', 1.9, n, 45, 1.7, 2.6, metal, { gloss: true });
    k.box(3.2, n - 3.8, 34, 1.4, 7.6, 21, wood(body, 'z', 4), { soft: 0.4 });
    for (let s = 0; s < 6; s++) {
      const w = 3.3 + s * 0.2;
      k.box(4.6 + s * 0.95, n - w + (s % 2) * 0.4, 35 + (s % 2) * 0.9, 0.95, 2 * w - (s % 2) * 0.8, 19 - (s % 2) * 1.8 + s * 0.3, s % 2 ? '#1c1b1e' : '#3a2c2a');
    }
    k.box(10.3, n - 5, 32.4, 3.4, 10, 25, (q) => {
      if (q.f === 1) {
        const [x, y] = [q.u / 10, q.v / 25];
        if (x > 0.14 && x < 0.86 && y > 0.12 && y < 0.88) {
          // what the lens sees, standing on its head
          if (y > 0.7) return '#8f8a78';
          if (Math.abs(x - 0.5) < 0.15 && y > 0.42) return '#6d4148';
          return '#c9cfc4';
        }
        if ((x < 0.09 || x > 0.91) && Math.abs(y - 0.5) < 0.05) return metal;
      }
      return wood(body, 'z', 4)(q);
    }, { soft: 0.4 });
    for (const j of [n - 4.6, n + 4.2]) k.box(13.7, j, 42, 0.3, 0.5, 6, metal);
    if (!it.p.cloth) return;
    k.skin(30, 26, (u, v) => {
      const s = (u - 0.5) * 2;
      const top = v < 0.34;
      const i = top ? 8.4 + (v / 0.34) * 6 : 14.4 + (v - 0.34) * 2;
      const edge = Math.abs(s) > 0.62 ? (Math.abs(s) - 0.62) * 62 : 0;
      return [i, n + Math.max(-1, Math.min(1, s / 0.62)) * (5.3 + Math.sin(v * 9 + u * 22) * 0.25), (top ? 58.4 : 58.4 - (v - 0.34) * 46) - edge * (0.7 + Math.sin(v * 12) * 0.06)];
    }, (q) => shade(BLACK, 1.02 + noise(q.u * 12, q.v * 9, 4) * 0.2));
  });
}

/** One glass plate standing up, seen from +Y: pale lines on dark glass, one corner cut off. */
const plate = (k: Kit, i: number, j: number, z: number, w: number, n: number, lit = false) =>
  k.box(i, j, z, w, 0.3, w * ZS, (q) => {
    if (q.f !== 2) return GLASS;
    const [x, y] = [q.u / w, q.v / (w * ZS)];
    if (x + (1 - y) < 0.26) return null;
    if (x < 0.07 || x > 0.93 || y < 0.07 || y > 0.93) return lit ? '#fff2c4' : GLASS;
    const line = [Math.abs(x - 0.3), Math.abs(x + y - 1), Math.abs(y - 0.7), Math.abs(x - y * 0.6 - 0.2), Math.abs(Math.hypot(x - 0.5, y - 0.5) - 0.25), Math.abs(x - 0.6)][n % 6];
    return line < 0.08 ? '#f0f7f2' : '#4b6166';
  });

/** The magic lantern on its table, its brass lens toward -Y, and the rack with the six plates in front. `on`: it burns. */
function magicLantern(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  const T = 17;
  return prop(a, b, (k, f) => {
    for (const [i, j] of [[0.6, 0.6], [a - 1.8, 0.6], [0.6, b - 1.8], [a - 1.8, b - 1.8]]) k.box(i, j, 0, 1.2, 1.2, T - 2, OAK);
    k.box(0, 0, T - 2, a, b, 2, (q) => (q.f ? '#5f4028' : wood(WALNUT, 'j', 4)(q)), { soft: 0.4, gloss: true });
    // lens, slot, lamp house and its chimney
    k.wheel('j', m, 1.6, T + 11, 2.1, 4, BRASS, { gloss: true });
    k.wheel('j', m, 3, T + 11, 2.8, 1.6, shade(BRASS, 0.8), { gloss: true });
    k.box(m - 3.6, 4.4, T + 1, 7.2, 1.8, 20, (q) => (q.f === 0 && q.v > 0.5 && q.v < 1.3 && q.u > 0.8 && q.u < 6.4 ? (it.p.on ? '!#ffe9a8' : HOLE) : BRASS), { soft: 0.2 });
    if (it.p.on) for (const [n, d] of [0, 0.5, 1].entries()) k.box(m - 2.6 + d, 4.9 + d * 0.4, T + 20, 4.2, 0.2, 5 - n, GLASS);
    k.box(m - 4, 6.2, T + 1, 8, 8.6, 20, (q) => {
      if (q.f === 2) {
        const [x, y] = [q.u - 4, (q.v - 10) / ZS];
        const d = Math.hypot(x, y);
        if (d < 1.5) return it.p.on ? (f ? '!#ffd98a' : '!#ffe6a6') : '#5a2424';
        if (d < 2) return BRASS;
      }
      if (q.f === 1 && q.v < 5 && (q.u * 1.2) % 1 < 0.4) return it.p.on ? '!#e8a24a' : HOLE;
      return shade(TIN, q.v > 18.6 || q.v < 1.2 ? 1.6 : 1.15);
    }, { soft: 0.5, gloss: true });
    k.box(m - 4.4, 5.8, T + 21, 8.8, 9.4, 1.4, shade(TIN, 1.5), { soft: 0.4 });
    k.tube(m, 10.4, T + 22, 1.9, 9, TIN, { gloss: true });
    k.tube(m, 10.4, T + 31, 2.5, 1.6, shade(TIN, 1.4), { r2: 1.6 });
    if (it.p.on) k.ell(m, 10.4, T + 35 + f * 2, 1, 1, 3, '#d8cfc4', { alpha: 0.3 });
    // the rack: two steps with three plates each
    k.box(0.6, b - 6.4, T, a - 1.2, 5.6, 1.6, wood(OAK, 'i', 3), { soft: 0.2 });
    k.box(0.6, b - 6.4, T + 1.6, a - 1.2, 2.6, 4.4, wood(OAK, 'i', 3), { soft: 0.2 });
    for (let n = 0; n < 6; n++) {
      if (it.p.on && n % 2) continue;
      const back = n < 3;
      plate(k, 1.1 + (n % 3) * 4.1, back ? b - 5.2 : b - 2.2, back ? T + 6 : T + 1.6, 3.6, n);
    }
  }, it.p.on ? 2 : 1, 3);
}

/** The light of the lantern on its way to the wall: from the lens at +Y to the door at -Y. */
function lightBeam(it: IsoItem): KitSprite {
  const { a, b } = it;
  const m = a / 2;
  return prop(a, b, (k) => {
    const lens = (di: number, z: number): V3 => [m + di * 1.6, b, 28 + z * 4];
    const wall = (di: number, z: number): V3 => [m + di * m, 0, 21 + z * 20];
    k.quad(lens(1, -1), lens(1, 1), wall(1, 1), wall(1, -1), '!#ffe6a6', { alpha: 0.2 });
    k.quad(lens(-1, 1), lens(1, 1), wall(1, 1), wall(-1, 1), '!#fff0c4', { alpha: 0.14 });
  });
}

/** Daylight from the cracked shutter lies across the floor. */
function lightStreak(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.quad([0, b * 0.36, 0.2], [0, b * 0.52, 0.2], [a, b, 0.2], [a, b * 0.62, 0.2], '!#fff2c8', { alpha: 0.42 });
    k.quad([0, b * 0.2, 0.2], [0, b * 0.26, 0.2], [a * 0.8, b * 0.3, 0.2], [a * 0.8, b * 0.12, 0.2], '!#fff2c8', { alpha: 0.26 });
  });
}

/** A bench along the wall with three enamel trays: developer, stop bath, fixer. A sheet lies in the first one. */
function developTrays(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 16;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.6, 0.8], [a - 2, 0.8], [0.6, b - 2.2], [a - 2, b - 2.2]]) k.box(i, j, 0, 1.4, 1.4, T - 2, OAK);
    k.box(0.8, 1, 4, a - 1.6, b - 2, 1.4, wood(OAK, 'j', 4));
    k.box(0, 0, T - 2, a, b, 2, (q) => (q.f ? '#54412f' : wood('#6d5540', 'j', 4)(q)), { soft: 0.3 });
    ['#c98a4a', '#cfdcd6', '#9ab8c4'].forEach((bath, n) => {
      const j = 1.4 + n * 9.6;
      k.box(1.2, j, T, a - 2.4, 8, 3.4, (q) => (q.f === 0 && q.u > 0.6 && q.u < a - 3 && q.v > 0.6 && q.v < 7.4 ? null : q.f === 0 ? '#3c4a5c' : '#e6e3d8'), { soft: 0.3 });
      k.box(1.8, j + 0.6, T + 0.6, a - 3.6, 6.8, 1.6, (q) => {
        if (n || q.u < 1.4 || q.u > 6 || q.v < 1.2 || q.v > 5.8) return bath;
        return q.v < 1.7 || q.v > 5.3 || q.u < 1.8 || q.u > 5.6 ? '#f4efe2' : Math.hypot(q.u - 3.6, q.v - 3.5) < 1 ? '#8a7f72' : '#c4b8a4';
      }, { gloss: true });
      k.rod([a - 1, j + 1.4, T + 4], [a + 0.4, j + 6.6, T + 4.6], 0.3, '#d8c08a');
    });
    // bottles under the bench
    for (let n = 0; n < 6; n++) k.turn(3 + (n % 2) * 4, 4.5 + n * 4.2, [[5.4, 1.4], [10, 1.4], [11.4, 0.5], [13, 0.5]], ['#6b3f1f', '#4a5a3a', '#7a4a26'][n % 3], { gloss: true });
  });
}

/** Shelves of brown bottles with paper labels. */
function chemShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 1, 50, wood('#5b3f2b', 'i', 4));
    for (const i of [0, a - 1]) k.box(i, 0, 0, 1, b, 50, wood(OAK, 'z', 3), { soft: 0.2 });
    for (const z of [2, 18, 34, 48.6]) k.box(1, 0, z, a - 2, b, 1.4, wood(OAK, 'i', 4), { soft: 0.2 });
    [3.4, 19.4, 35.4].forEach((z, r) => {
      for (let n = 0; n < 5; n++) {
        const h = 6 + (h2(r, n, 4) % 4);
        const c = ['#6b3f1f', '#7a4a26', '#4f6048', '#8a96a0'][h2(n, r, 7) % 4];
        k.turn(3.2 + n * 3.9, b - 3, [[z, 1.4], [z + h, 1.4], [z + h + 1.6, 0.5], [z + h + 3.2, 0.6]], (q) => (q.v > 0.2 && q.v < 0.5 && q.u > 0.08 && q.u < 0.36 ? '#ece2c6' : c), { gloss: true, nu: 26 });
      }
    });
  });
}

/** A sofa of velvet along the wall, its buttoned back at -X. */
function velvetSofa(it: IsoItem): KitSprite {
  const { a, b } = it;
  const c = '#7b2f45';
  const nap = (q: Hit) => shade(c, 0.94 + noise(q.i * 2, q.z * 0.5 + q.j * 2, 4) * 0.14);
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.4, 1.6], [a - 1.2, 1.6], [1.4, b - 1.6], [a - 1.2, b - 1.6]]) k.turn(i, j, [[0, 0.5], [2, 0.9], [4.4, 0.6]], OAK);
    k.box(0.4, 0.6, 4, a - 0.8, b - 1.2, 3.4, wood(WALNUT, 'j', 3), { soft: 0.4 });
    k.box(1, 1, 7.4, a - 1.4, b - 2, 7, nap, { soft: 1 });
    k.box(0.4, 1, 12, 3.4, b - 2, 20, (q) => (q.f === 1 && (q.u + (Math.floor(q.v / 6) % 2) * 2.4) % 4.8 < 0.7 && q.v % 6 < 1.4 && q.v > 4 ? shade(c, 0.55) : nap(q)), { soft: 1.2 });
    k.wheel('j', 1.8, b / 2, 32.4, 1, b - 1.6, wood(WALNUT, 'j'));
    for (const j of [0.6, b - 3.6]) {
      k.box(1.6, j, 9, a - 2.4, 3, 9, nap, { soft: 0.6 });
      k.wheel('i', a / 2 + 0.4, j + 1.5, 19, 1.9, a - 2.4, (q) => (q.f ? nap(q) : Math.hypot(q.u, q.v) < 0.7 ? BRASS : shade(c, 0.8)));
    }
  });
}

/** A hand mirror and a comb on a table. */
function mirrorSet(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.tube(2.6, 2.4, z, 2, 0.7, BRASS);
    k.tube(2.6, 2.4, z + 0.7, 1.6, 0.2, '#d6ecf0', { gloss: true });
    k.rod([4.2, 3.6, z + 0.5], [6.4, 5.2, z + 0.5], 0.4, BRASS);
    k.box(5.4, 0.6, z, 1.2, 3.4, 0.6, (q) => (q.f === 0 && q.u < 0.7 && (q.v * 3) % 1 < 0.45 ? null : '#3a2418'));
  });
}

/** The counter of the shop: under its glass the cameras of forty years, each smaller than the one before. */
function cameraCase(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 7, (q) => (q.f === 2 && q.v > 1.2 && q.v < 5.8 && (q.u % 9 < 0.5 || q.v < 1.7 || q.v > 5.3) ? '#4a2c18' : wood(WALNUT, 'i', 4)(q)), { soft: 0.4 });
    k.box(0.8, 0.8, 7, a - 1.6, b - 1.6, 0.6, '#5c2f3a');
    let i = 1.8;
    [[7, 6.4, 11], [6, 5.6, 9], [5, 4.6, 7.4], [4.2, 3.8, 6], [3.2, 3, 4.6], [2.4, 2.2, 3.4]].forEach(([w, d, h], n) => {
      const c = ['#8a4f2c', '#7a4327', '#2a2a2e', '#33363c', '#5a2f34', '#26282c'][n];
      k.box(i, b - 2.6 - d, 7.6, w, d, h, (q) => (q.f && (q.v < 0.5 || q.v > h - 0.5) ? shade(c, 1.5) : c), { soft: 0.3 });
      k.wheel('j', i + w / 2, b - 2.6, 7.6 + h / 2, w * 0.27, 1 + w * 0.1, (q) => (q.f ? BRASS : Math.hypot(q.u, q.v) < w * 0.15 ? '#2b3f55' : BRASS), { gloss: true });
      i += w + 1.2;
    });
    for (const [x, y] of [[0.3, 0.3], [a - 0.3, 0.3], [0.3, b - 0.3], [a - 0.3, b - 0.3]]) k.rod([x, y, 7], [x, y, 20], 0.34, BRASS);
    k.box(0, b - 0.3, 7, a, 0.3, 13, (q) => (Math.abs((q.u + q.v * 0.5) % 13) < 1 ? '#ffffff' : GLASS), { alpha: 0.18 });
    k.box(a - 0.3, 0, 7, 0.3, b, 13, GLASS, { alpha: 0.18 });
    k.box(0, 0, 20, a, b, 1, (q) => (q.f || q.u < 0.7 || q.v < 0.7 || q.u > a - 0.7 || q.v > b - 0.7 ? BRASS : '#b9cfca'), { soft: 0.2, gloss: true });
  });
}

/** Small envelopes in a box; a passport photo sticks out of the first one. */
function envelopeBox(it: IsoItem): KitSprite {
  const z = lift(it);
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, z, a, b, 4.4, (q) => (q.f === 0 && q.u > 0.5 && q.u < a - 0.5 && q.v > 0.5 && q.v < b - 0.5 ? null : '#4c6377'), { soft: 0.2 });
    for (let n = 0; n < 6; n++) k.box(0.8, 0.8 + n * 0.8, z + 0.6, a - 1.6, 0.3, 6.6 + (h2(n, 3) % 3) * 0.6, n % 2 ? '#e6dcc2' : '#d8ccab');
    k.box(2.6, b - 0.9, z + 2, 2.8, 0.3, 9, (q) => {
      if (q.f !== 2) return '#efe6cf';
      const [x, y] = [q.u - 1.4, q.v - 5.6];
      if (Math.abs(x) > 1.05 || q.v > 8.4) return '#f4eeda';
      return Math.hypot(x, y / ZS) < 0.62 ? '#e0b98f' : y < -1.4 && Math.abs(x) < 0.95 ? '#3f4a5a' : '#a9b7bd';
    });
  });
}

/** Racks of glass negatives on edge, shelf over shelf. */
function plateRack(it: IsoItem): KitSprite {
  const { a, b } = it;
  const seed = Number(it.p.v ?? 0);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, 0.8, 56, '#33404a');
    for (const i of [0, a / 2 - 0.5, a - 1]) k.box(i, 0, 0, 1, b, 56, IRON, { soft: 0.2 });
    [2, 15, 28, 41, 54.4].forEach((z) => k.box(0, 0, z, a, b, 1.4, shade(IRON, 1.15), { soft: 0.2 }));
    [3.4, 16.4, 29.4, 42.4].forEach((z, r) => {
      for (const s of [0, 1]) {
        const i0 = 1.2 + s * (a / 2);
        const w = a / 2 - 2.2;
        const full = w - (h2(r, s, seed) % 4);
        k.box(i0, 1, z, full, b - 2.4, 9.4, (q) => {
          const n = Math.floor(q.u * 3.2);
          if (q.f === 0 || q.f === 2) return (q.u * 3.2) % 1 < 0.28 ? '#1d272d' : ['#a9cfcb', '#8fb6b5', '#c6e2dc', '#7ea3a6'][h2(n, r, s + seed) % 4];
          return '#8fb6b5';
        });
        // now and then a paper slip with a year
        for (let n = 0; n < 2; n++) k.box(i0 + 1.4 + n * 5 + (h2(r, n, s) % 3), b - 1.4, z + 6, 1.8, 0.2, 5, '#efe6cc');
      }
    });
  });
}

/** A desk to retouch at: a sloping sheet of frosted glass lit from below, brushes in a jar, and room for a book. */
function retouchDesk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const T = 16;
  return prop(a, b, (k) => {
    for (const [i, j] of [[0.6, 0.6], [a - 2, 0.6], [0.6, b - 2], [a - 2, b - 2]]) k.box(i, j, 0, 1.4, 1.4, T - 2, OAK);
    k.box(0, 0, T - 2, a, b, 2, (q) => (q.f ? '#5f4028' : wood('#8a6440', 'i', 4)(q)), { soft: 0.4 });
    // the lit slope
    const [w, y0, y1] = [14, 1.6, b - 1.6];
    for (const i of [1.4, 1.4 + w]) k.quad([i, y0, T], [i, y1, T], [i, y1, T + 2], [i, y0, T + 15], wood(OAK, 'j', 3));
    k.quad([1.4, y1, T], [1.4 + w, y1, T], [1.4 + w, y1, T + 2], [1.4, y1, T + 2], OAK);
    k.quad([1.4, y0, T + 15], [1.4 + w, y0, T + 15], [1.4 + w, y1, T + 2], [1.4, y1, T + 2], (q) => {
      const [x, y] = [q.u, q.v];
      if (x < 0.07 || x > 0.93 || y < 0.07 || y > 0.93) return OAK;
      if (x > 0.3 && x < 0.7 && y > 0.18 && y < 0.8) {
        // a negative: a dark face, white eyes
        const [p, r] = [(x - 0.5) / 0.2, (y - 0.42) / 0.26];
        if (Math.hypot(p, r) < 0.62) return Math.hypot(Math.abs(p) - 0.24, r + 0.04) < 0.13 ? '#ffffff' : '#33393c';
        return y > 0.66 && Math.abs(p) < 0.86 ? '#dfe8e2' : '#77878a';
      }
      return '!#f6edcf';
    });
    // brushes in a jar
    k.tube(a - 4, 3, T, 1.3, 4.4, '#8fb0b4', { gloss: true });
    for (const [d, e] of [[-0.6, 0.3], [0.2, -0.4], [0.7, 0.5]]) {
      k.rod([a - 4 + d * 0.4, 3 + e * 0.4, T + 3], [a - 4 + d * 2, 3 + e * 2, T + 11], 0.18, '#d8b06a');
      k.dot(a - 4 + d * 2, 3 + e * 2, T + 11.6, 1, 2, '#2a1f18');
    }
  });
}

/** A round stool. */
function roundStool(it: IsoItem): KitSprite {
  const [m, n] = [it.a / 2, it.b / 2];
  return prop(it.a, it.b, (k) => {
    for (const t of [0.8, 2.4, 4, 5.6]) k.rod([m + Math.cos(t) * 1.4, n + Math.sin(t) * 1.4, 12], [m + Math.cos(t) * 2.5, n + Math.sin(t) * 2.5, 0.4], 0.36, OAK);
    k.tube(m, n, 12, 2.6, 2, wood('#8a6440', 'i', 3));
  });
}

/** A crate of broken plates; half a smile is left on the biggest piece. */
function glassCrate(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k, f) => {
    k.box(0, 0, 0, a, b, 11, (q) => (q.f === 0 && q.u > 0.8 && q.u < a - 0.8 && q.v > 0.8 && q.v < b - 0.8 ? null : (q.v % 3.7) < 0.4 && q.f ? '#4d3422' : wood('#8f6a42', q.f === 1 ? 'j' : 'i', 3.7)(q)), { soft: 0.2 });
    k.box(0.8, 0.8, 6, a - 1.6, b - 1.6, 1, (q) => (h2(Math.floor(q.i * 2), Math.floor(q.j * 2), 3) % 3 ? '#86aaaa' : '#d3ebe6'));
    for (let n = 0; n < 9; n++) {
      const [i, j] = [1.6 + (h2(n, 1) % 60) / 10, 1.6 + (h2(n, 2) % 55) / 10];
      const h = 9 + (h2(n, 3) % 6);
      k.skin(3, 6, (u, v) => [i + (u - 0.5) * 3.2 * (1 - v * 0.8), j + v * 1.2 + u * 0.6, 7 + v * h], n % 2 ? '#a9cfcb' : '#d3ebe6', { gloss: true });
    }
    k.skin(18, 18, (u, v) => [2 + u * 7 * (1 - v * 0.3), b - 2 + v * 0.6, 7 + v * (15 - u * 6)], (q) => {
      const [x, y] = [q.u, q.v];
      const arc = Math.abs(y - (0.34 + (x - 0.75) * (x - 0.75) * 0.7));
      if (arc < 0.07 && x > 0.18) return '#ffffff';
      if (Math.hypot(x - 0.45, y - 0.72) < 0.08) return '#ffffff';
      return '#4d5f64';
    }, { gloss: true });
    if (f) glint(k, 4, b - 1.6, 20);
  }, 2, 0.8);
}

/** A tin of flash powder and the pan it burned in, on a trunk. */
function flashPan(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 11, (q) => (q.f && (q.u < 1 || q.v > 10 || q.v < 1 || Math.abs(q.u - (q.f === 1 ? b : a) / 2) < 0.5) ? '#3d2a1c' : q.f ? '#7a5a3c' : wood('#80603f', 'i', 4)(q)), { soft: 0.4 });
    k.tube(3.4, 3.8, 11, 2, 7, (q) => (q.f && q.v > 1.6 && q.v < 5.4 ? '#c9473a' : '#c2c8ca'), { gloss: true });
    k.tube(3.4, 3.8, 18, 2.1, 1.2, '#9aa3a7', { gloss: true });
    // the pan leans on the trunk, still black from its last flash
    k.rod([a - 1.4, b - 1, 0.6], [a - 4, 3, 40], 0.4, wood(OAK, 'z'));
    k.box(a - 8, 1.4, 40, 8, 3, 1.4, (q) => (q.f === 0 && q.u > 0.5 && q.u < 7.5 ? '#141518' : STEEL), { soft: 0.2 });
    k.box(a - 8, 1.2, 40, 8, 0.4, 5, '#2a2c30');
  });
}

export const CHAPTER_013_PROPS: PropSet = {
  coveredProp,
  posingChair,
  studioLamp,
  photoBackdrop,
  birdStand,
  studioCamera,
  magicLantern,
  lightBeam,
  lightStreak,
  developTrays,
  chemShelf,
  velvetSofa,
  mirrorSet,
  cameraCase,
  envelopeBox,
  plateRack,
  retouchDesk,
  roundStool,
  glassCrate,
  flashPan,
};
