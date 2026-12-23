/**
 * Isometric props for the shop row. Displays stand along X (against the back-right wall, goods on
 * their +Y face) or along Y (against the back-left wall, goods on their +X face); island displays
 * show goods on both visible faces.
 */
import type { IsoItem } from '../../shared/world/iso/types';
import { tr } from '../assets/procedural/font';
import { FINE, h2, px, shade, type BoxStyle } from './raster';
import { drum3, paintX, paintY } from './fine';
import { B, P, ball, faceLabel, front, grain, mat, pick, rig, rod, top, type Sprite } from './furniture-kit';
import { FLOWERS, bloom, bunch, lineUp, packAt, produceOf, producePile } from './furniture-goods';

const prop = rig(72, 6);
const PINE = '#b98a58';

/** Boarded face: horizontal planks `h` px high with nails near the ends. */
const planks = (c: string, f: number, len: number, z0: number, h: number, seed: number) => (u: number, z: number): string => {
  const y = (z - z0) % h;
  const row = Math.floor((z - z0) / h);
  if (y < 0.5) return shade(c, f * 0.45);
  if ((u > 0.6 && u < 0.9) || (u > len - 0.9 && u < len - 0.6)) return y > h / 2 - 0.3 && y < h / 2 + 0.3 ? '#4a4038' : shade(c, f * 0.96);
  return shade(c, f * (0.94 + (h2(row, seed) % 4) * 0.04) * (h2(Math.floor(u * 2 + row * 3), Math.floor(z * 2), seed) % 7 === 0 ? 0.88 : 1) * (y > h - 0.5 ? 1.12 : 1));
};

// ---------------------------------------------------------------- shelves of packaged goods

interface ShelfLook {
  h: number;
  /** Heights of the boards. */
  levels: number[];
  /** Goods on every board. */
  goods: string[];
  body: BoxStyle;
  /** Back of the shelf behind the goods, board edge, header band. */
  back: string;
  edge: string;
  band: string;
  bandH: number;
  label?: string;
  glass?: boolean;
  /** Sign painted on the header instead of a label, e.g. a pharmacy cross. */
  sign?: (u: number, z: number, len: number) => string | null;
}
function shelf(it: IsoItem, o: ShelfLook): Sprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const alongY = it.p.axis === 'y';
  const island = !!it.p.island;
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, a, b, o.h, o.body);
    const face = (y: boolean) => {
      const len = y ? b : a;
      const f = y ? 1 : 0.86;
      const rows = o.levels.map((z, k) => lineUp(o.goods, len - 1, v + z * 5 + k + (y ? 7 : 0)));
      front(ctx, gx, gy, y, y ? a : b, 0, len, 0, o.h, (u, z) => {
        if (z < o.levels[0] - 1) return z < 1.5 ? '#2b3035' : shade(o.band, f * 0.8);
        if (z > o.h - o.bandH) return o.sign?.(u, z - o.h + o.bandH, len) ?? shade(o.band, f * (z > o.h - 0.5 ? 1.2 : 1));
        if (u < 0.5 || u > len - 0.5) return shade(o.edge, f * 0.9);
        let k = o.levels.length - 1;
        while (k > 0 && z < o.levels[k] - 1) k--;
        const y0 = z - o.levels[k];
        const x = u - 0.5;
        const roof = (k + 1 < o.levels.length ? o.levels[k + 1] - 1 : o.h - o.bandH) - z;
        if (y0 < 0) return x % 2.5 > 0.4 && x % 2.5 < 1.5 && y0 > -0.75 ? (Math.floor(x / 2.5) % 3 ? '#ffffff' : '#ffe14d') : shade(o.edge, f); // price rail
        const c = packAt(rows[k], x, y0);
        if (c) return roof < 1 ? shade(c, 0.75 * f) : shade(c, f);
        return shade(o.back, f * (roof < 1.5 ? 0.6 : y0 < 1 ? 0.7 : 0.82));
      });
      if (o.glass) {
        // two sliding doors: frames, handles and a slanting reflection
        front(ctx, gx, gy, y, y ? a : b, 0, len, o.levels[0] - 1, o.h - o.bandH, (u, z) => {
          const x = u % (len / 2);
          const w = len / 2;
          if (x < 0.4 || x > w - 0.4 || z < o.levels[0] - 0.5 || z > o.h - o.bandH - 0.75) return y ? '#8b969d' : '#737e85';
          if (Math.abs(x - (u > w ? 1 : w - 1)) < 0.2 && z > 15 && z < 25) return '#f4f6f7';
          const g = (u + z * 0.3) % 9;
          return g < 0.75 ? 'rgba(255,255,255,0.42)' : g > 1.4 && g < 1.8 ? 'rgba(255,255,255,0.28)' : null;
        });
      }
      if (o.label) faceLabel(ctx, gx, gy, y ? 'x' : 'y', y ? a : 0, y ? 0 : b, o.h, len, o.label, '#ffffff', shade(o.band, y ? 1 : 0.88));
    };
    // sides against a wall or another shelf stay plain
    if (island || !alongY) face(false);
    if (island || alongY) face(true);
    top(ctx, gx, gy, 0.5, 0.5, o.h, a - 1, b - 1, (u, w) => (u < 0.3 || w < 0.3 || u > a - 1.3 || w > b - 1.3 ? shade(o.band, 0.8) : null));
  });
}

/** Supermarket aisles: header sign and the goods on that shelf. */
const AISLES = (): { name: string; goods: string[] }[] => [
  { name: tr('SÜT', 'DAIRY'), goods: ['milk', 'yogurt', 'cheese'] },
  { name: tr('İÇECEK', 'DRINKS'), goods: ['water', 'cola', 'juice'] },
  { name: tr('KAHVALTI', 'BREAKFAST'), goods: ['cereal', 'eggs', 'cereal'] },
  { name: tr('MAKARNA', 'PASTA'), goods: ['pasta', 'tomatoCan'] },
  { name: tr('EKMEK', 'BAKERY'), goods: ['bread', 'baguette', 'bread'] },
  { name: tr('ATIŞTIRMA', 'SNACKS'), goods: ['chips', 'choco', 'chips'] },
];
function aisleShelf(it: IsoItem, cold: boolean): Sprite {
  const v = Number(it.p.v ?? 0);
  const all = AISLES();
  const aisle = cold ? all[v % 2] : all[v % all.length];
  return shelf(it, cold
    ? { h: 42, levels: [4, 12, 20, 28], goods: aisle.goods, body: { top: '#a3aeb4', left: '#9aa5ab', right: '#bcc6cb' }, back: '#d9eef8', edge: '#aab8c0', band: '#1e6fb8', bandH: 7, label: aisle.name, glass: true }
    : { h: 38, levels: [3, 10, 17, 24], goods: aisle.goods, body: { top: '#d9dee1', left: '#c3cbcf', right: '#dfe4e7' }, back: '#8f999f', edge: '#e6eaec', band: '#c0392b', bandH: 7, label: aisle.name });
}
const medShelf = (it: IsoItem) => shelf(it, {
  h: 32, levels: [3, 9, 15, 21], goods: ['pills', 'pillsTall', 'syrup', 'pills', 'tubeBox'],
  body: { top: '#dfe8e6', left: '#c5d3d0', right: '#e4eeec' }, back: '#c9dbd7', edge: '#eef4f3', band: '#15917c', bandH: 5,
  sign: (u, z, len) => {
    const x = Math.abs(u - len / 2) * 2.45;
    return (x < 0.8 && z > 0.7 && z < 4.6) || (x < 2 && z > 1.9 && z < 3.4) ? '#ffffff' : null;
  },
});
const cosmeticShelf = (it: IsoItem) => shelf(it, {
  h: 30, levels: [3, 9, 15, 21], goods: ['lipstick', 'perfume', 'cream', 'polish', 'palette', 'lipstick'],
  body: { top: '#f3e3ea', left: '#dcc4cf', right: '#f2e0e8' }, back: '#f7d9e5', edge: '#ffffff', band: '#d13f82', bandH: 3.5,
  sign: (u, z) => (z > 1 && z < 2.5 && u % 2 < 0.8 ? '#fff3c9' : null), // a row of bulbs
});

// ---------------------------------------------------------------- greengrocer and florist

/** Greengrocer stand: three stepped boxes lined with paper, each heaped with one kind, and price cards. */
function produceStand(it: IsoItem): Sprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const alongY = it.p.axis === 'y';
  const len = alongY ? b : a;
  const dep = (alongY ? a : b) / 3;
  return prop(a, b, (ctx, gx, gy) => {
    for (let t = 0; t < 3; t++) {
      const h = 18 - t * 6;
      const at = t * dep;
      const S = (u: number, w: number, z: number, l: number, d: number, hh: number, st: BoxStyle | string) => (alongY ? B(ctx, gx, gy, w, u, z, d, l, hh, st) : B(ctx, gx, gy, u, w, z, l, d, hh, st));
      S(0, at, 0, len, dep, h - 1, mat(PINE));
      front(ctx, gx, gy, alongY, at + dep, 0, len, 0, h - 1, planks(PINE, alongY ? 0.95 : 0.76, len, 0, 3, v + t));
      // paper lining and the rim that holds the heap
      top(ctx, gx, gy, alongY ? at : 0, alongY ? 0 : at, h - 1, alongY ? dep : a, alongY ? b : dep, () => '#3f7a4a');
      const box: [number, number, number, number] = alongY ? [at + 0.4, 0.4, dep - 0.8, b - 0.8] : [0.4, at + 0.4, a - 0.8, dep - 0.8];
      producePile(ctx, gx, gy, ...box, h - 0.5, v + t * 5, v + t);
      S(0, at + dep - 0.4, h - 1, len, 0.4, 1.75, mat(shade(PINE, 1.1)));
      if (t < 2) for (const u of [len * 0.28, len * 0.75]) {
        // small price flags on sticks
        const q = alongY ? P(gx, gy, at + dep, u, h) : P(gx, gy, u, at + dep, h);
        px(ctx, q.x, q.y - 4, 0.5, 4, '#8a6a4a');
        px(ctx, q.x - 2, q.y - 7, 4.5, 3, '#fdfaf0');
        px(ctx, q.x - 1, q.y - 6, 1, 1.5, '#c8322a');
        px(ctx, q.x + 0.5, q.y - 6, 1, 1.5, '#c8322a');
      }
    }
    // the front tier is named: slate-framed card with name and price, whatever fits
    const pr = produceOf(v + 10);
    faceLabel(ctx, gx, gy, alongY ? 'x' : 'y', alongY ? a : 1, alongY ? 1 : b, 6.5, len - 2, [`${pr.name} ${pr.price}`, pr.name], '#2d3436', alongY ? '#fbf8ee' : '#e6e2d6', '#8a6a4a');
  });
}

/** Florist's steps: zinc buckets on boards, each with its own bunch. */
function flowerShelf(it: IsoItem): Sprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const alongY = it.p.axis === 'y';
  const len = alongY ? b : a;
  const dep = (alongY ? a : b) / 3;
  const wood = '#94683f';
  return prop(a, b, (ctx, gx, gy) => {
    for (let t = 0; t < 3; t++) {
      const h = 18 - t * 6;
      const at = t * dep;
      if (alongY) B(ctx, gx, gy, at, 0, 0, dep, len, h, mat(wood, 1.16));
      else B(ctx, gx, gy, 0, at, 0, len, dep, h, mat(wood, 1.16));
      front(ctx, gx, gy, alongY, at + dep, 0, len, 0, h, planks(wood, alongY ? 0.95 : 0.76, len, 0, 3, v + t));
      const n = Math.floor(len / 4.4);
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * (len / n);
        const [i, j] = alongY ? [at + dep / 2, u] : [u, at + dep / 2];
        const zinc = k % 3 === 2 ? '#c0703a' : '#9aa5ab';
        drum3(ctx, gx, gy, i, j, h, 1.35, 4.5, zinc, (_, z) => (z > 3.8 || (z > 1.6 && z < 2.2) ? shade(zinc, 1.2) : null), undefined, '#2f4a34');
        const q = P(gx, gy, i, j, h + 4.5);
        bunch(ctx, q.x, q.y, h2(k, t, v) % 997, 6.5, 3.8, 10);
      }
    }
  });
}
function flowerBucket(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0);
  const zinc = '#9aa5ab';
  return prop(6, 6, (ctx, gx, gy) => {
    drum3(ctx, gx, gy, 3, 3, 0, 2.2, 1, shade(zinc, 0.8));
    drum3(ctx, gx, gy, 3, 3, 1, 2.4, 7, zinc, (_, z) => (z > 6 ? shade(zinc, 1.25) : (z > 2 && z < 2.6) || (z > 4.2 && z < 4.8) ? shade(zinc, 0.8) : null), undefined, '#2f4a34');
    const q = P(gx, gy, 3, 3, 8);
    for (const s of [-1, 1]) px(ctx, q.x + s * 6.5 - 0.5, q.y - 0.5, 1, 2.5, '#6b767d');
    bunch(ctx, q.x, q.y, v, 11, 6, 17);
  });
}

// ---------------------------------------------------------------- market

/** Market stall: turned posts, a sloping striped awning with a scalloped hem, sorted heaps on the bench. */
function stall(it: IsoItem): Sprite {
  const { a, b } = it;
  const col = String(it.p.c ?? '#e74c3c');
  const goods = Number(it.p.goods ?? 0);
  const v = Number(it.p.v ?? 0);
  const cream = '#f8f2e4';
  return prop(a, b, (ctx, gx, gy) => {
    const post = (i: number, j: number) => B(ctx, gx, gy, i, j, 0, 1.2, 1.2, 36, mat('#8b5e3c', 1.2));
    top(ctx, gx, gy, 0.5, 0.5, 0, a - 1, b - 1, () => 'rgba(20,16,20,0.3)');
    post(0, 0);
    post(a - 1.2, 0);
    // bench: board front, then a cloth skirt in the awning's colour
    B(ctx, gx, gy, 0.6, 0.6, 0, a - 1.2, b - 1.2, 11, mat('#93663f'));
    paintY(ctx, gx, gy, b - 0.6, 0.6, a - 0.6, 0, 11, planks('#93663f', 0.76, a - 1.2, 0, 2.75, v));
    paintX(ctx, gx, gy, a - 0.6, 0.6, b - 0.6, 0, 11, planks('#93663f', 0.95, b - 1.2, 0, 2.75, v + 1));
    B(ctx, gx, gy, 0, 0, 11, a, b, 1, mat('#a87a4c'));
    const cloth = (f: number) => (u: number, z: number) => (z > 6.6 + Math.abs(((u / 2) % 1) - 0.5) * 2.4 ? shade(Math.floor(u / 2) % 2 ? col : cream, f * (z > 11 ? 1.1 : (u * 1.5) % 1 < 0.3 ? 0.9 : 1)) : null);
    paintY(ctx, gx, gy, b, 0, a, 6, 12, cloth(0.82));
    paintX(ctx, gx, gy, a, 0, b, 6, 12, cloth(0.98));
    for (let k = 0; k < 3; k++) {
      const w = (a - 2) / 3;
      const i = 1 + k * w;
      B(ctx, gx, gy, i, 1, 12, w - 0.4, b - 2, 1.5, mat(PINE));
      top(ctx, gx, gy, i + 0.4, 1.4, 13.5, w - 1.2, b - 2.8, () => '#54402c');
      producePile(ctx, gx, gy, i + 0.3, 1.3, w - 1, b - 2.8, 13, goods * 3 + k + v, v + k, 3.5);
      // price card on a stick
      const q = P(gx, gy, i + w / 2 - 0.6, b - 1.6, 14);
      px(ctx, q.x, q.y - 5, 0.5, 5, '#6b4a2c');
      px(ctx, q.x - 2.5, q.y - 8.5, 5.5, 4, '#fdfaf0');
      px(ctx, q.x - 1.5, q.y - 7.5, 1, 2, '#c8322a');
      px(ctx, q.x, q.y - 7.5, 1, 2, '#c8322a');
      px(ctx, q.x + 1.5, q.y - 7, 0.5, 1.5, '#4a545a');
    }
    post(0, b - 1.2);
    post(a - 1.2, b - 1.2);
    // awning: ridge at the back, falling towards the customers
    const zt = (w: number) => 41 - ((w + 1) / (b + 2)) * 6.5;
    const stripe = (u: number) => Math.floor((u + 1) / 2.6) % 2 === 0;
    const d = FINE / 2;
    for (let w = -1; w < b + 1; w += d)
      for (let u = -1; u < a + 1; u += d) {
        const q = P(gx, gy, u, w, zt(w));
        const fold = ((u + 1) % 2.6) / 2.6;
        px(ctx, q.x - FINE, q.y, 2 * FINE, 1, shade(stripe(u) ? col : cream, (w < -0.5 ? 1.2 : 1.04) * (fold < 0.12 ? 0.9 : 1) * (w > b ? 0.92 : 1)));
      }
    const hem = (u: number, zz: number, zTop: number, f: number) => (zTop - zz < 2 + Math.sin((((u + 1) % 2.6) / 2.6) * Math.PI) * 2.2 ? shade(stripe(u) ? col : cream, zTop - zz < 0.5 ? f * 1.2 : f) : null);
    paintY(ctx, gx, gy, b + 1, -1, a + 1, 29, 34.6, (u, z) => hem(u, z, 34.6, 0.8));
    paintX(ctx, gx, gy, a + 1, -1, b + 1, 29, 41, (u, z) => (z < zt(u) ? hem(u, z, zt(u), 0.96) : null));
  });
}

/** Slatted produce crate. */
function crate(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0);
  return prop(8, 8, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 8, 8, 6, { top: '#4a3726', left: '#4a3726', right: '#5a4430', edge: false });
    const slats = (f: number) => (u: number, z: number) => {
      if (u < 1 || u > 7) return shade(PINE, f * (u < 0.25 || u > 7.75 ? 1.15 : 0.92)); // corner posts
      return z % 2 < 0.5 ? null : shade(PINE, f * (h2(Math.floor(u * 2), Math.floor(z / 2), v) % 5 === 0 ? 0.9 : z % 2 > 1.4 ? 1.14 : 1.02));
    };
    paintY(ctx, gx, gy, 8, 0, 8, 0, 6.5, slats(0.78));
    paintX(ctx, gx, gy, 8, 0, 8, 0, 6.5, slats(0.98));
    for (const [i, j, x, y] of [[0, 0, 8, 0.5], [0, 0, 0.5, 8]]) B(ctx, gx, gy, i, j, 5, x, y, 1.5, mat(PINE));
    producePile(ctx, gx, gy, 0.6, 0.6, 6.8, 6.8, 5, Number(it.p.goods ?? v), v, 3);
    B(ctx, gx, gy, 0, 7.5, 5, 8, 0.5, 1.5, mat(PINE));
    B(ctx, gx, gy, 7.5, 0, 5, 0.5, 8, 1.5, mat(PINE));
  });
}
/** Round wicker basket with an arched handle. */
function basket(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0);
  const cane = '#b98a52';
  return prop(8, 8, (ctx, gx, gy) => {
    const c = P(gx, gy, 4, 4, 0);
    const arch = (back: boolean) => {
      for (let t = 0; t <= Math.PI; t += 0.02) {
        if (back !== t < Math.PI / 2) continue;
        px(ctx, c.x + Math.cos(t) * 8.4 - 0.5, c.y - 6 - Math.sin(t) * 10, 1.25, 1.25, Math.floor(t * 14) % 2 ? cane : shade(cane, 0.7));
      }
    };
    drum3(ctx, gx, gy, 4, 4, 0, 2.7, 1, shade(cane, 0.7));
    drum3(ctx, gx, gy, 4, 4, 1, 3, 5, cane, (az, z) => ((Math.floor(az * 44) + Math.floor(z / 1.25)) % 2 ? shade(cane, 0.72) : z % 1.25 < 0.5 ? shade(cane, 1.16) : null), undefined, '#4a3522');
    arch(true);
    producePile(ctx, gx, gy, 1.7, 1.7, 4.6, 4.6, 5, v + 3, v, 2);
    // braided rim in front of the fruit
    for (let t = -0.35; t < Math.PI + 0.35; t += 0.02) px(ctx, c.x + Math.cos(t) * 8.5 - 0.5, c.y - 6 + Math.sin(t) * 4.2, 1, 1.5, Math.floor(t * 16) % 2 ? shade(cane, 1.2) : shade(cane, 0.85));
    arch(false);
  });
}
/** Supermarket trolley: wire basket on a chassis with castors, a red push bar and the shopping. */
function cart(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0);
  const wire = '#d3dbdf';
  return prop(8, 6, (ctx, gx, gy) => {
    for (const [i, j] of [[1, 0.8], [7, 0.8], [1, 5.2], [7, 5.2]]) {
      const q = P(gx, gy, i, j, 0);
      ball(ctx, q.x, q.y - 1.2, 1.3, 1.3, '#23282c');
      px(ctx, q.x - 0.5, q.y - 4, 1, 2, '#8b969d');
    }
    for (const j of [0.6, 5]) B(ctx, gx, gy, 0.5, j, 3, 7, 0.5, 0.75, mat('#8b969d'));
    B(ctx, gx, gy, 0.4, 0.5, 6, 7.4, 5, 7, { top: '#5d676d', left: '#4a545a', right: '#59646b', edge: false });
    // shopping standing in the basket
    for (let k = 0; k < 5; k++) {
      const hv = h2(k, v);
      const c = pick(['#f0b429', '#d8432e', '#2f7fc4', '#f5f6fa', '#3f9e5a'], hv);
      B(ctx, gx, gy, 1 + (k % 3) * 2, 1 + Math.floor(k / 3) * 2.2, 11, 1.7, 1.8, 3 + (hv % 4), mat(c));
    }
    const mesh = (f: number) => (u: number, z: number) => (z > 12.3 || z < 6.5 ? shade(wire, f) : (u * 2) % 2 < 0.5 || (z - 6) % 2 < 0.5 ? shade(wire, f * 0.95) : null);
    paintY(ctx, gx, gy, 5.5, 0.4, 7.8, 6, 13, mesh(0.86));
    paintX(ctx, gx, gy, 7.8, 0.5, 5.5, 6, 13, mesh(1.05));
    for (const j of [0.7, 5]) rod(ctx, P(gx, gy, 0.6, j, 12), P(gx, gy, -0.6, j, 15.5), 0.75, '#aab4ba');
    B(ctx, gx, gy, -0.9, 0.2, 15, 0.8, 5.6, 1.2, mat('#d8432e', 1.2));
  });
}

// ---------------------------------------------------------------- counters

/** Shop counter: panelled front, a worktop, the till at the near end and the trade's own things. */
function shopCounter(it: IsoItem): Sprite {
  const { a, b } = it;
  const col = String(it.p.c ?? '#8b5e3c');
  const v = Number(it.p.v ?? 0);
  const item = String(it.p.item ?? 'register');
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.5, 0.5, 0, a - 1, b - 1, 1.5, '#23282c');
    B(ctx, gx, gy, 0.3, 0.3, 1.5, a - 0.6, b - 0.6, 11, mat(col));
    const panel = (len: number, n: number, f: number) => (u: number, z: number) => {
      const w = len / n;
      const x = u % w;
      const e = Math.min(x, w - x, z - 1.5, 12.5 - z);
      if (e < 0.2) return shade(col, f * 0.55);
      if (e > 1 && e < 1.4) return shade(col, f * (x < w / 2 && z > 3 ? 0.7 : 1.2));
      return h2(Math.floor(u * 3), Math.floor(z / 3), v) % 7 === 0 ? shade(col, f * 0.94) : null;
    };
    paintX(ctx, gx, gy, a - 0.3, 0.3, b - 0.3, 1.5, 12.5, (u, z) => panel(b - 0.6, 4, 0.94)(u - 0.3, z));
    paintY(ctx, gx, gy, b - 0.3, 0.3, a - 0.3, 1.5, 12.5, (u, z) => panel(a - 0.6, 2, 0.76)(u - 0.3, z));
    const slab = '#e2e4e2';
    B(ctx, gx, gy, 0, 0, 12.5, a, b, 1.5, mat(slab, 1.25));
    top(ctx, gx, gy, 0.5, 0.5, 14, a - 1, b - 1, (u, w) => (Math.abs(Math.sin(u * 0.5 + Math.sin(w * 0.4) * 1.6 + w * 0.22)) < 0.035 ? '#ccd1d1' : null));
    // the trade's things at the far end
    if (item === 'scale') {
      B(ctx, gx, gy, 3, 6, 14, 5.5, 5.5, 2.5, mat('#c3ccd1'));
      paintX(ctx, gx, gy, 8.5, 6.6, 10.8, 14.6, 16, (u) => ((u * 2) % 1.2 < 0.8 ? '#9dffb0' : '#1c2125'));
      drum3(ctx, gx, gy, 5.7, 8.7, 16.5, 2.8, 0.75, '#dfe6e9', undefined, undefined, '#f7f9fa');
      producePile(ctx, gx, gy, 3.9, 6.9, 3.6, 3.6, 17, v, 3, 1.5);
      for (let k = 0; k < 4; k++) B(ctx, gx, gy, 3 + k * 0.2, 2, 14 + k * 0.5, 4, 2.6, 0.5, { top: '#d9b487', left: '#a8845a', right: '#c09a6c', edge: false }); // paper bags
    } else if (item === 'block') {
      const w = '#c69a66';
      B(ctx, gx, gy, 2, 4, 14, 8, 10, 3, mat(w, 1.14));
      top(ctx, gx, gy, 2, 4, 17, 8, 10, grain(shade(w, 1.12), 4, 1.6));
      for (const [i, j, r] of [[4, 6.5, 1.8], [6.6, 8.6, 1.6], [4.4, 11, 1.5]]) {
        // steaks: marbled, with a rim of fat
        drum3(ctx, gx, gy, i, j, 17, r, 1, '#e8b9a4', undefined, undefined, '#efd0bd');
        top(ctx, gx, gy, i - r, j - r, 18, r * 2, r * 2, (u, t) => (Math.hypot(u - r, t - r) < r * 0.82 ? (h2(Math.floor(u * 3), Math.floor(t * 3), 2) % 5 === 0 ? '#e58f80' : '#b8302c') : null));
      }
      for (let t = 0; t < 4; t += FINE) for (let k = 0; k < 2.5; k += FINE) { const q = P(gx, gy, 7.6, 11 + t * 0.55, 17.5); px(ctx, q.x, q.y - k, FINE, FINE, k > 2 ? '#ffffff' : '#c3ccd1'); }
      B(ctx, gx, gy, 7.4, 9.4, 17, 0.7, 1.8, 0.8, '#5b3a22');
    } else if (item === 'bouquet') {
      for (const [i, j, s] of [[4.5, 4.5, 3], [4, 9.5, 8], [7.5, 7, 13]]) {
        drum3(ctx, gx, gy, i, j, 14, 1.4, 5, pick(['#7fb7a8', '#e9e4d8', '#c0703a'], s), undefined, undefined, '#2f4a34');
        const q = P(gx, gy, i, j, 19);
        bunch(ctx, q.x, q.y, v + s, 7, 4.2, 11);
      }
      // a wrapped bunch lying down, ribbon and paper roll
      top(ctx, gx, gy, 2.6, 13.4, 14, 6.6, 3.4, (u, w) => (Math.abs(w - 1.7) < 0.35 + u * 0.24 ? (u < 2 && u > 1.5 ? '#d13f82' : w % 0.7 < 0.2 ? '#cbb48c' : '#e4d0a8') : null));
      for (let k = 0; k < 5; k++) { const q = P(gx, gy, 9.4, 13.6 + k * 0.75, 15); bloom(ctx, q.x, q.y, pick(FLOWERS, v + k), k % 4); }
    } else {
      // paperwork, a pen pot and a small display of leaflets
      B(ctx, gx, gy, 3, 3, 14, 4.4, 5, 0.75, { top: '#ffffff', left: '#c9ced1', right: '#dfe3e5' });
      top(ctx, gx, gy, 3, 3, 14.75, 4.4, 5, (u, w) => (w > 0.8 && w % 0.9 < 0.3 && u > 0.5 && u < 3.8 ? '#a3adb3' : null));
      drum3(ctx, gx, gy, 8.6, 4, 14, 0.8, 3, '#3b75a8', undefined, undefined, '#14171a');
      for (const k of [-0.5, 0.4]) rod(ctx, P(gx, gy, 8.6, 4, 16.5), P(gx, gy, 8.6 + k, 4 - k, 20), 0.5, k > 0 ? '#d8432e' : '#f0b429');
      for (let k = 0; k < 3; k++) B(ctx, gx, gy, 8 - k * 0.8, 10, 14 + k * 1.6, 1, 4, 3.4, mat(pick(['#36a884', '#e4568a', '#4f86c6'], k + v)));
    }
    // till: cash drawer, raked screen for the cashier, customer display and a card reader
    const j0 = b - 10;
    B(ctx, gx, gy, 2, j0, 14, 6, 7, 2.5, mat('#4a545a', 1.2));
    paintX(ctx, gx, gy, 8, j0 + 0.6, j0 + 6.4, 14.4, 16, (u, z) => (z > 15 && z < 15.6 && Math.abs(u - j0 - 3.5) < 0.8 ? '#c3ccd1' : null));
    top(ctx, gx, gy, 3, j0 + 0.8, 16.5, 2.4, 5.4, (u, w) => (u % 0.8 < 0.5 && w % 0.9 < 0.6 ? (w > 4.4 ? '#e2705f' : '#eef2f4') : '#39424a'));
    B(ctx, gx, gy, 6, j0 + 2.8, 16.5, 0.8, 1.2, 3, '#2b3035');
    B(ctx, gx, gy, 5.6, j0 + 0.5, 19, 1, 6, 6.5, { top: '#59636a', left: '#39424a', right: '#23282c' });
    paintX(ctx, gx, gy, 6.6, j0 + 1.2, j0 + 5.8, 20.5, 24.5, (u, z) => (z > 21.6 && z < 23.4 && (u * 2) % 1.4 < 0.9 && u < j0 + 5 ? '#d9fff0' : '#127a5e'));
    B(ctx, gx, gy, 8.8, j0 + 7.4, 14, 1.6, 2, 1.5, mat('#39424a', 1.3));
    top(ctx, gx, gy, 9, j0 + 7.6, 15.5, 1.2, 1.6, (u, w) => (w < 0.6 ? '#9dd8f5' : (u * 2) % 0.9 < 0.5 ? '#eef2f4' : null));
  });
}

/** Butcher's chilled case: steel trays of cuts under a sloping glass front, parsley between, lamp strip. */
function meatCase(it: IsoItem): Sprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const v = Number(it.p.v ?? 0);
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  return prop(a, b, (ctx, gx, gy) => {
    const S = (u: number, w: number, z: number, l: number, d: number, h: number, st: BoxStyle | string) => (alongY ? B(ctx, gx, gy, w, u, z, d, l, h, st) : B(ctx, gx, gy, u, w, z, l, d, h, st));
    S(0.4, 0.4, 0, len - 0.8, dep - 0.8, 2, '#23282c');
    S(0, 0, 2, len, dep, 9, mat('#e6eaec'));
    front(ctx, gx, gy, alongY, dep, 0, len, 2, 11, (u, z) => (z > 9 ? '#c3ccd1' : z > 8.4 ? '#8b969d' : z > 4 && z < 7 && u > 2 && u < len - 2 ? (z > 6.4 || z < 4.6 ? '#a82a22' : '#c8322a') : null));
    S(0, 0, 11, len, 1.6, 11, mat('#dfe5e8')); // back wall with the lamp canopy
    // trays of meat on ice
    const kinds = Math.floor((len - 1) / 4.2);
    const tw = (len - 1) / kinds;
    const TL = (u: number, w: number, z: number, l: number, d: number, fn: (x: number, y: number) => string | null) => (alongY ? top(ctx, gx, gy, w, u, z, d, l, (x, y) => fn(y, x)) : top(ctx, gx, gy, u, w, z, l, d, fn));
    TL(0.4, 1.6, 11, len - 0.8, dep - 2, () => '#dcebf2');
    const at = (u: number, w: number, z: number) => (alongY ? P(gx, gy, w, u, z) : P(gx, gy, u, w, z));
    for (let k = 0; k < kinds; k++) {
      const u0 = 0.5 + k * tw;
      const kind = h2(k, v) % 5;
      S(u0 + 0.2, 1.9, 11, tw - 0.7, dep - 2.8, 1, mat('#aeb9bf', 1.2));
      const w = tw - 1.1;
      const d = dep - 3.2;
      if (kind === 0 || kind === 3) {
        // steaks or chops, overlapping
        const red = kind === 0 ? '#b52c28' : '#e39a8c';
        for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
          const q = at(u0 + 1.1 + c * (w / 2), 2.9 + r * (d / 4.2), 12.6);
          ball(ctx, q.x, q.y, 2.6, 1.6, '#f0d6c4');
          ball(ctx, q.x + 0.3, q.y, 2, 1.2, red, (nx, ny) => (Math.abs(nx + ny * 0.6) < 0.14 ? '#f0c4b4' : null));
        }
      } else if (kind === 1) {
        for (let r = 0; r < 6; r++) for (let t = 0; t < w; t += 0.25) {
          // sausages in links
          const q = at(u0 + 0.5 + t, 2.7 + r * (d / 6.2), 12.6);
          px(ctx, q.x - 0.5, q.y - 1, 1, 1.75, (t + (r % 2) * 0.8) % 1.7 < 0.25 ? '#6b241a' : t % 0.75 < 0.5 ? '#b4553a' : '#c96a4a');
        }
      } else if (kind === 2) {
        for (let n = 0; n < 60; n++) {
          // mince, heaped
          const hv = h2(n, k, v);
          const x = (hv % 97) / 97;
          const y = ((hv >>> 8) % 89) / 89;
          const q = at(u0 + 0.6 + x * (w - 0.2), 2.5 + y * d, 12.3 + Math.sin(x * Math.PI) * Math.sin(y * Math.PI) * 2.5);
          px(ctx, q.x - 1, q.y - 0.5, 2, 1, pick(['#c43c36', '#d9635a', '#a82a28', '#eba79a'], hv >>> 16));
        }
      } else for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
        // chicken legs
        const q = at(u0 + 1.1 + c * (w / 2), 3 + r * (d / 3.2), 12.8);
        ball(ctx, q.x, q.y, 2.3, 1.7, '#f0c89a');
        px(ctx, q.x + 2, q.y + 0.3, 2, 1, '#f6e6cf');
      }
      // parsley hedge and a price tag
      for (let y = 0; y < d; y += 0.7) {
        const q = at(u0 + tw - 0.3, 2.4 + y, 12);
        ball(ctx, q.x, q.y - 0.5, 1.2, 1, h2(k, Math.floor(y * 3)) % 2 ? '#3f8f3e' : '#5fae4e');
      }
      const q = at(u0 + tw / 2, dep - 1.2, 12);
      px(ctx, q.x - 2, q.y - 3, 4, 2.5, '#fffdf4');
      px(ctx, q.x - 1, q.y - 2.5, 2, 1, '#c8322a');
    }
    // glass: a raked pane from the front lip to the canopy, with streaks
    for (let u = 0; u < len; u += FINE / 2) for (let t = 0; t < 1; t += 0.035) {
      const q = at(u, dep - 0.2 - t * (dep * 0.42), 11.5 + t * 10);
      const g = (u + t * 3) % 8;
      px(ctx, q.x, q.y, FINE, FINE, u < 0.3 || u > len - 0.4 || t > 0.95 ? '#c3ccd1' : g < 1 ? 'rgba(255,255,255,0.5)' : g > 1.6 && g < 2 ? 'rgba(255,255,255,0.38)' : 'rgba(220,240,248,0.13)');
    }
    S(0, 0, 21, len, dep * 0.55, 1.25, { top: '#cfd8dc', left: '#fff3cf', right: '#fff8e0' });
  });
}

/** Dressing table with a bulb-lit mirror, drawers and make-up. */
function vanity(it: IsoItem): Sprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  const gold = '#d2a955';
  return prop(a, b, (ctx, gx, gy) => {
    const S = (u: number, w: number, z: number, l: number, d: number, h: number, st: BoxStyle | string) => (alongY ? B(ctx, gx, gy, w, u, z, d, l, h, st) : B(ctx, gx, gy, u, w, z, l, d, h, st));
    const at = (u: number, w: number, z: number) => (alongY ? P(gx, gy, w, u, z) : P(gx, gy, u, w, z));
    for (const u of [0.4, len - 1.2]) for (const w of [0.4, dep - 1.2]) S(u, w, 0, 0.8, 0.8, 2, gold);
    S(0, 0, 2, len, dep, 9, mat('#f1edf0'));
    front(ctx, gx, gy, alongY, dep, 0, len, 2, 11, (u, z) => {
      const x = u % (len / 2);
      const y = (z - 2) % 4.5;
      if (x < 0.3 || x > len / 2 - 0.3 || y < 0.5) return alongY ? '#c9c0c6' : '#aaa0a7';
      return Math.abs(x - len / 4) < 0.5 && y > 2 && y < 3 ? gold : null;
    });
    S(-0.2, 0, 11, len + 0.4, dep + 0.2, 1, mat('#faf7f9', 1.4));
    // mirror
    S(1, 0.3, 12, len - 2, 0.8, 22, mat(gold));
    front(ctx, gx, gy, alongY, 1.1, 1, len - 1, 12, 34, (u, z) => {
      const e = Math.min(u - 1, len - 1 - u, (z - 12) / 2.2, (34 - z) / 2.2);
      if (e < 0.35) return gold;
      if (e < 1.05) return ((u + z / 2.4) % 1.7 < 0.8) ? '#fffbe2' : '#f3e2b8'; // bulbs
      const g = u + z * 0.32;
      return g % 7 < 0.9 ? '#f4fbfe' : g % 7 > 1.5 && g % 7 < 2 ? '#e3f2f9' : z < 20 ? '#a9c9d6' : '#c2dde8';
    });
    // bottles, a brush pot, a palette, powder
    const Z = 12;
    const D = (u: number, w: number, r: number, h: number, c: string, t: string) => drum3(ctx, gx, gy, alongY ? w : u, alongY ? u : w, Z, r, h, c, undefined, undefined, t);
    D(2.2, 3, 0.7, 4, '#f3b7cc', '#d9ae52');
    D(4, 2.6, 0.6, 5.5, '#c9b6ee', '#d9ae52');
    D(len - 2.4, 3, 0.9, 3, '#e9e4d8', '#4a3a34');
    for (const k of [-1, 0, 1]) { const q = at(len - 2.4, 3, Z + 3); rod(ctx, q, { x: q.x + k * 1.4, y: q.y - 4 }, 0.5, '#8a5a3a'); ball(ctx, q.x + k * 1.5, q.y - 4.8, 0.9, 1.1, '#e4a0a0'); }
    S(len / 2 - 1.6, dep - 3, Z, 3.4, 2, 0.75, '#23262b');
    for (let k = 0; k < 6; k++) { const q = at(len / 2 - 1 + (k % 3), dep - 2.5 + Math.floor(k / 3) * 0.8, Z + 0.75); px(ctx, q.x - 0.5, q.y, 1.5, 0.5, pick(['#e8b0a0', '#d8568a', '#a78be0'], k)); }
    D(len - 3.4, dep - 2, 0.9, 1, '#f0d8c0', '#f7e8d8');
  });
}

/** Barber's chair: chrome pedestal and footrest, padded leather with white piping, headrest. */
function barberChair(it: IsoItem): Sprite {
  const col = String(it.p.c ?? '#c0392b');
  const chrome = '#c9d2d6';
  return prop(9, 9, (ctx, gx, gy) => {
    drum3(ctx, gx, gy, 4.5, 4.5, 0, 3, 1, '#8b969d', undefined, undefined, '#dfe6e9');
    drum3(ctx, gx, gy, 4.5, 4.5, 1, 1.9, 1, '#8b969d', undefined, undefined, '#cfd8dc');
    drum3(ctx, gx, gy, 4.5, 4.5, 2, 0.9, 4.5, chrome);
    // footrest reaching towards the mirror
    for (const i of [2.4, 6]) rod(ctx, P(gx, gy, i, 1, 6.5), P(gx, gy, i, -2, 3), 0.75, chrome);
    B(ctx, gx, gy, 2, -3, 2.5, 5, 1.6, 0.75, mat(chrome, 1.2));
    B(ctx, gx, gy, 0.8, 0.6, 6, 7.4, 7.6, 1, mat(chrome));
    B(ctx, gx, gy, 0.8, 0.4, 7, 7.4, 7.6, 2.5, mat(col, 1.15));
    paintX(ctx, gx, gy, 8.2, 0.4, 8, 9, 9.5, () => '#f5f0e6');
    paintY(ctx, gx, gy, 8, 0.8, 8.2, 9, 9.5, () => '#e0d9cc');
    for (const i of [0, 7.8]) {
      B(ctx, gx, gy, i + 0.2, 1.2, 9.5, 0.7, 0.8, 3, chrome);
      B(ctx, gx, gy, i + 0.2, 6, 9.5, 0.7, 0.8, 3, chrome);
      B(ctx, gx, gy, i, 0.8, 12.5, 1.2, 6.6, 1.5, mat(col, 1.2));
    }
    // back, seen from behind: chrome shell, buttoned pad edge, headrest on its bar
    B(ctx, gx, gy, 1, 7.4, 9.5, 7, 1.5, 15, mat(col, 1.18));
    paintY(ctx, gx, gy, 8.9, 1, 8, 9.5, 24.5, (u, z) => {
      const e = Math.min(u - 1, 8 - u, (z - 9.5) / 2.2, (24.5 - z) / 2.2);
      if (e < 0.3) return '#e0d9cc';
      if (e > 0.9 && e < 1.2) return shade(col, 0.55);
      return (Math.abs(u - 3.3) < 0.18 || Math.abs(u - 5.7) < 0.18) && z > 13 && z < 21 ? shade(col, 0.58) : null;
    });
    B(ctx, gx, gy, 4.1, 7.8, 24.5, 0.8, 0.8, 2, chrome);
    B(ctx, gx, gy, 2.6, 7.2, 26.5, 3.8, 1.6, 3.5, mat(col, 1.2));
    // pump lever
    rod(ctx, P(gx, gy, 6, 5, 3.5), P(gx, gy, 9, 6.4, 4.5), 0.75, chrome);
    ball(ctx, P(gx, gy, 9, 6.4, 4.5).x, P(gx, gy, 9, 6.4, 4.5).y, 1, 1, '#23282c');
  });
}

export function shopSprite(it: IsoItem): Sprite | null {
  switch (it.kind) {
    case 'stall': return stall(it);
    case 'produceStand': return produceStand(it);
    case 'flowerShelf': return flowerShelf(it);
    case 'crate': return crate(it);
    case 'basket': return basket(it);
    case 'cart': return cart(it);
    case 'flowerBucket': return flowerBucket(it);
    case 'shopCounter': return shopCounter(it);
    case 'meatCase': return meatCase(it);
    case 'vanity': return vanity(it);
    case 'barberChair': return barberChair(it);
    case 'groceryShelf': return aisleShelf(it, false);
    case 'fridgeCase': return aisleShelf(it, true);
    case 'medShelf': return medShelf(it);
    case 'cosmeticShelf': return cosmeticShelf(it);
    default: return null;
  }
}
