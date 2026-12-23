/** Props of Chapter 14, the Unprinted Issue: the type cabinets, the hand press with the last page, the newsroom and the paper store. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, noise, tyre, wood, type Hit, type Kit, type KitSprite, type Mat, type V3 } from '../scenery-kit';
import { BRASS, HOLE, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#6f4a2e';
const WALNUT = '#7d5636';
const IRON = '#4a535a';
const LEAD = '#a9b1b6';
const PAPER = '#ece4cd';
const PRINT = '#3c3833';

/** A front page seen from above, `a` steps wide and `b` deep: a heavy title, three columns, one picture. */
const news = (a: number, b: number, seed = 0) => (u: number, v: number) => {
  const m = Math.min(u, a - u, v, b - v);
  if (m < 0.35) return PAPER;
  if (v < b * 0.24) return v > b * 0.09 && u > a * 0.12 && u < a * 0.88 && h2(Math.floor(u * 1.8), seed) % 5 ? PRINT : PAPER;
  if (v < b * 0.3) return PRINT;
  const col = Math.floor((u / a) * 3);
  if (((u / a) * 3) % 1 < 0.12) return PAPER;
  if (col === (seed + 1) % 3 && v > b * 0.4 && v < b * 0.68) return noise(u * 2, v * 2, seed) > 0.5 ? '#8f8a7c' : '#6d695e';
  return (v * 2.2) % 1 < 0.45 && h2(Math.floor(u * 2), Math.floor(v * 2.2), seed) % 6 ? '#8a8474' : PAPER;
};
/** The edges of many sheets on top of each other. */
const sheets = (h: Hit) => (h2(Math.floor(h.v * 2.5), 5) % 3 === 0 ? '#d2c8ab' : (h.v * 2.5) % 1 < 0.3 ? '#c2b796' : PAPER);

/** Type in its compartments: small grey bodies, a few of them catching light. */
const sorts = (x: number, y: number, seed: number) => {
  const n = h2(Math.floor(x * 3), Math.floor(y * 3), seed) % 7;
  return n === 0 ? '#5b646a' : n === 1 ? '#d5dbde' : n < 4 ? LEAD : '#87919a';
};

/** Cabinet of thin type drawers with its front to the room; `open`: one drawer pulled out, on its letters the composing `stick`. */
function typeCabinet(it: IsoItem): KitSprite {
  const alongI = it.a > it.b;
  const w = Math.max(it.a, it.b);
  const d = Math.min(it.a, it.b);
  const open = !!it.p.open;
  const stick = !!it.p.stick;
  const face = alongI ? 2 : 1;
  const OUT = 24; // the height of the open drawer
  return prop(it.a, it.b, (k, f) => {
    const put = (u: number, s: number, z: number, wu: number, ws: number, h: number, m: Mat) => (alongI ? k.box(u, s, z, wu, ws, h, m, { soft: 0.15 }) : k.box(s, u, z, ws, wu, h, m, { soft: 0.15 }));
    put(0, 0, 0, w, d, 3, wood(shade(OAK, 0.7), alongI ? 'i' : 'j'));
    put(0, 0, 3, w, d - 0.5, 37, (h) => {
      if (h.f !== face) return wood(OAK, h.f === 0 ? (alongI ? 'i' : 'j') : 'z')(h);
      if (h.u < 0.8 || h.u > w - 0.8) return shade(OAK, 0.85);
      const r = h.v % 4;
      if (r < 0.5) return '#2a1b10';
      if (open && h.v > OUT - 3.4 && h.v < OUT + 1) return HOLE;
      const g = Math.abs(h.u - w / 2);
      if (g < 1.8 && r > 1.4 && r < 3.2) return r < 2.1 || g > 1.4 ? BRASS : '#efe6cc';
      return shade(wood(WALNUT, alongI ? 'i' : 'j')(h) ?? WALNUT, 0.95 + (h2(Math.floor(h.v / 4), w) % 3) * 0.05);
    });
    put(-0.4, 0, 40, w + 0.8, d + 0.2, 2, wood(shade(OAK, 1.15), alongI ? 'i' : 'j'));
    if (!open) return;
    // the drawer: six steps out into the room, open to the view from above
    put(0.9, d - 1, OUT, w - 1.8, 6.6, 3.6, (h) => {
      if (h.f === 0) {
        const [u, s] = alongI ? [h.u, h.v] : [h.v, h.u];
        if (u < 0.5 || u > w - 2.3 || s > 6.1) return shade(OAK, 1.2);
        if (u % 2.3 < 0.35 || s % 2 < 0.3) return '#5a3c24';
        return sorts(u, s, 3);
      }
      if (h.f === face && Math.abs(h.u - (w - 1.8) / 2) < 1.6 && h.v > 1 && h.v < 2.8) return BRASS;
      return wood(shade(WALNUT, 1.1), alongI ? 'i' : 'j')(h);
    });
    if (!stick) return;
    const c = w / 2;
    put(c - 4.4, d + 1, OUT + 3.6, 8.8, 0.8, 2.6, '#d9e0e4');
    put(c - 4.4, d + 1.8, OUT + 3.6, 8.8, 2, 0.7, '#aeb8be');
    put(c - 4.4, d + 1, OUT + 3.6, 0.8, 2.8, 2.6, '#d9e0e4');
    put(c + 1.6, d + 1, OUT + 3.6, 1.2, 2.8, 3, BRASS);
    if (f) glint(k, alongI ? c + 2.2 : d + 2.2, alongI ? d + 2.2 : c + 2.2, OUT + 8);
  }, open && stick ? 2 : 1, 1.5);
}

/** Compositor's frame: a sloping desk with the big case, its compartments as wide as their letters are common. */
function caseTable(): KitSprite {
  const A = 28;
  const B = 14;
  return prop(A, B, (k) => {
    k.box(1, 1, 0, A - 2, B - 2, 17, (h) => {
      if (h.f === 2) {
        if (h.u < 1.2 || h.u > A - 3.2 || Math.abs(h.u - A / 2 + 1) < 0.6) return OAK;
        return h.v % 4 < 0.5 ? '#2a1b10' : Math.abs((h.u % 13) - 6.5) < 1.2 && h.v % 4 > 1.6 && h.v % 4 < 2.8 ? BRASS : wood(WALNUT, 'i')(h);
      }
      return wood(shade(OAK, 0.9), 'z')(h);
    });
    k.box(0, 0, 17, A, B, 3, wood(OAK, 'i'), { soft: 0.2 });
    // the wedge under the case, then the case itself
    k.quad([A, 0, 19], [A, B, 19], [A, B, 21], [A, 0, 33], wood(shade(OAK, 0.95), 'j'));
    k.box(0, B - 0.8, 20, A, 0.8, 3, wood(shade(OAK, 1.1), 'i'));
    k.quad([0, 0, 33], [A, 0, 33], [A, B - 0.6, 21.5], [0, B - 0.6, 21.5], (h) => {
      const u = h.u * A;
      const v = h.v * 6;
      if (u < 0.6 || u > A - 0.6 || Math.abs(u - A / 2) < 0.5 || h.v < 0.03 || h.v > 0.97) return shade(OAK, 1.25);
      const row = Math.floor(v);
      const wide = 1.6 + (h2(row, u > A / 2 ? 1 : 0) % 3) * 0.7;
      if (v % 1 < 0.16 || (u % (A / 2)) % wide < 0.28) return '#5a3c24';
      return h2(Math.floor((u % (A / 2)) / wide), row, u > A / 2 ? 9 : 4) % 9 === 0 ? '#3a2616' : sorts(u, v, row);
    });
    k.box(0, 0, 20, A, 0.6, 14, wood(shade(OAK, 1.1), 'i'));
  });
}

/** Box for broken letters: a heap of lead, on top of it a big one cracked through the middle. */
function hellBox(): KitSprite {
  return prop(10, 8, (k) => {
    k.box(0, 0, 0, 10, 8, 8, (h) => {
      if (h.f === 0) return h.u > 0.7 && h.u < 9.3 && h.v > 0.7 && h.v < 7.3 ? '#2b2f33' : shade(OAK, 1.2);
      return h.v % 4 < 0.4 ? '#2a1b10' : wood(OAK, h.f === 1 ? 'j' : 'i')(h);
    });
    k.ell(5, 4, 7, 4, 3, 4, (h) => sorts(h.i, h.j, 1));
    for (let n = 0; n < 16; n++) k.box(1.4 + (h2(n, 3) % 62) / 10, 1.4 + (h2(n, 4) % 42) / 10, 8 + (h2(n, 5) % 20) / 10, 1.1, 0.7, 1.8, n % 3 ? LEAD : '#737d84');
    k.box(2.6, 3, 10.6, 2.2, 2.6, 3, '#cfd6da', { soft: 0.2 });
    k.box(5.3, 3.5, 10, 2.2, 2.6, 3, '#c0c8cd', { soft: 0.2 });
    for (const [i, j] of [[3.1, 3.6], [3.1, 4.6], [5.9, 4.1], [5.9, 5.1]]) k.box(i, j, i < 5 ? 13.6 : 13, 1.2, 0.4, 0.5, '#6f7a81');
  });
}

/**
 * Columbian hand press: two pillars, a gilded beam with the eagle on it, the platen between them and the
 * bed run out on its rails with the last page in type. `stick`: the composing stick lies on the bed;
 * `printed`: the lever is pulled and the fresh sheet lies on the type.
 */
function handPress(it: IsoItem): KitSprite {
  const stick = !!it.p.stick;
  const printed = !!it.p.printed;
  const DARK = '#3b4347';
  const GILD = '#d9b04f';
  return prop(36, 20, (k) => {
    // feet and rails
    for (const j of [1, 15.6]) k.box(2, j, 0, 17, 3.4, 5, (h) => (h.f && h.v > 3.6 ? GILD : DARK), { soft: 0.8 });
    for (const j of [5.4, 13.2]) {
      k.box(3, j, 12, 33, 1.4, 2, STEEL);
      k.box(33, j, 0, 1.8, 1.4, 12, DARK, { soft: 0.3 });
    }
    k.box(33, 5.4, 4, 1.4, 9, 1.4, DARK);
    // pillars
    for (const j of [2.8, 17.2]) {
      k.tube(10.5, j, 5, 2, 42, DARK, { gloss: true });
      for (const z of [6, 24, 44]) k.tube(10.5, j, z, 2.35, 1.6, GILD, { gloss: true });
    }
    // platen on its spindle
    k.tube(10.5, 10, 30, 1.7, 18, IRON, { gloss: true });
    k.tube(10.5, 10, 36, 2.1, 2, GILD, { gloss: true });
    k.box(6, 4.8, 26.4, 9.4, 10.4, 3.6, (h) => (h.f && h.v < 0.8 ? GILD : '#59636a'), { soft: 0.4 });
    // beam with leaves in gold
    k.box(7.6, 0.4, 47, 6, 19.2, 7, (h) => {
      if (h.f === 1) {
        const d = Math.hypot((h.u - 9.6) * 0.8, (h.v - 3.5) * 0.9);
        if (d < 2.4) return d < 1 ? GILD : d < 1.6 ? DARK : GILD;
        if (h.v < 0.8 || h.v > 6.2) return GILD;
        if (Math.abs(h.v - 3.5 - Math.sin(h.u * 1.5) * 1.5) < 0.6) return GILD;
      }
      return DARK;
    }, { soft: 0.4 });
    // the eagle
    k.tube(10.5, 10, 54, 1.8, 2, GILD, { r2: 1 });
    k.ell(10.5, 10, 60.5, 1.5, 1.5, 5, GILD, { gloss: true });
    k.ell(11.2, 10, 67.4, 1, 1, 2.3, '#e8c977', { gloss: true });
    k.rod([12, 10, 67.2], [13.4, 10, 66], 0.35, '#a87c2c', 0.12);
    for (const s of [-1, 1])
      k.skin(10, 5, (u, v) => [10.2 - v * 0.6, 10 + s * (0.8 + u * 7.4), 62 + Math.sin(u * 2.3) * 7 - v * (7 - u * 3.4)], (h) => ((h.u * 6 + h.v) % 1 < 0.22 ? '#a87c2c' : h.v < 0.3 ? '#e8c977' : GILD), { gloss: true });
    // the bed with the page in type, its headline to the press
    k.box(16.4, 3.6, 14, 18.4, 12.8, 3, (h) => {
      if (h.f) return IRON;
      const x = h.u; // down the page
      const y = 12.8 - h.v; // along the lines
      if (Math.min(x, 18.4 - x, y, 12.8 - y) < 0.9) return '#2d3336';
      if (x < 3.6) return x > 1.5 && x < 3.2 && h2(Math.floor(y * 1.4), 2) % 5 ? '#d5dbde' : '#6b757c';
      // the headline: set up to the place where the name belongs
      if (x < 6.6) return y > 7.6 && !stick && !printed ? '#20262a' : h2(Math.floor(y * 1.8), Math.floor(x)) % 4 ? '#e6eaec' : '#6b757c';
      if (((y - 0.9) / 11) * 3 % 1 < 0.1) return '#2d3336';
      if (x > 9 && x < 13 && y > 4.6 && y < 8.2) return '#8d6a44';
      return (x * 1.7) % 1 < 0.4 ? '#59636a' : sorts(x, y, 6);
    });
    if (stick && !printed) {
      k.box(19.2, 0.6, 17, 1, 10, 2.6, '#d9e0e4');
      k.box(20.2, 0.6, 17, 2.4, 10, 0.8, '#aeb8be');
      k.box(19.2, 7.4, 17, 3.4, 1, 3, BRASS);
    }
    if (printed) {
      const page = news(12, 17);
      k.quad([17.2, 16, 18], [17.2, 4, 18], [34.4, 4, 17.6], [34.4, 16, 17.6], (h) => page(h.u * 12, h.v * 17));
    }
    // lever and crank
    const lever: V3 = printed ? [2.4, 19.4, 28] : [19, 19.4, 33];
    k.rod([10.5, 18.4, 31], lever, 0.45, STEEL, 0.4, { gloss: true });
    k.rod([(10.5 + lever[0] * 2) / 3, 19, (31 + lever[2] * 2) / 3], lever, 0.75, wood('#a4744a', 'i'));
    k.wheel('j', 25, 15.6, 9, 1.8, 1, IRON);
    k.rod([25, 16.2, 9], [27.6, 17.4, 5], 0.4, STEEL);
    k.rod([27.6, 17, 5], [27.6, 19, 5], 0.6, wood('#a4744a', 'j'));
  });
}

/** Stone on iron legs, black with ink, and the leather roller. */
function rollerTable(): KitSprite {
  return prop(20, 10, (k) => {
    for (const i of [1.2, 17.2]) for (const j of [1, 7.4]) k.box(i, j, 0, 1.6, 1.6, 14, IRON);
    k.box(1.6, 1.6, 4, 16.8, 6.8, 1, IRON);
    k.box(0, 0, 14, 20, 10, 3, (h) => {
      if (h.f) return h2(Math.floor(h.u), Math.floor(h.v), 2) % 7 === 0 ? '#b9bdb6' : '#c9ccc4';
      const e = Math.min(h.u - 1.4, 13.6 - h.u, h.v - 1, 9 - h.v) + noise(h.u, h.v, 8) * 1.4;
      return e > 0.8 ? '#1a1c20' : e > 0.5 ? '#5d6063' : '#cfd2ca';
    });
    k.wheel('i', 9.6, 5, 21, 1.6, 8, (h) => (h.f ? (noise(h.u * 3, h.v, 1) > 0.62 ? '#33363c' : '#17191d') : '#6d4c33'), { gloss: true });
    for (const i of [4.8, 14.4]) k.rod([i - 0.8, 5, 21], [i + 0.8, 5, 21], 0.7, wood('#a4744a', 'i'));
    k.tube(17, 3, 17, 1.5, 3.4, '#8d3b33');
    k.tube(17, 3, 20.4, 1.2, 0.2, '#17191d');
    k.rod([17, 3.4, 20], [18.6, 5.4, 25], 0.22, STEEL);
  });
}

/** Three small barrels of printing ink, one of them open. */
function inkTubs(): KitSprite {
  return prop(18, 10, (k) => {
    const tub = (i: number, j: number, h: number, lid: boolean, label: string) => {
      k.tube(i, j, 0, 3.6, h, (q) => {
        if (q.f === 0) return Math.hypot(q.u, q.v) > 3.1 ? shade(OAK, 1.2) : lid ? wood('#9a7048', 'i', 1.4)(q) : HOLE;
        if (Math.abs(q.v - 2.4) < 0.7 || Math.abs(q.v - h + 2.4) < 0.7) return '#39424a';
        if (q.v > h * 0.34 && q.v < h * 0.66 && q.u > 0.04 && q.u < 0.2) return label;
        return (q.u * 14) % 1 < 0.1 ? '#4a301c' : '#8a6240';
      });
    };
    tub(4, 4, 14, true, '#efe6cc');
    tub(13.6, 4.2, 14, false, '#efe6cc');
    k.tube(13.6, 4.2, 12.6, 3.1, 1.7, '#15171b', { gloss: true });
    k.rod([13, 4.6, 14], [16.6, 3, 24], 0.4, wood('#a4744a', 'z'));
    tub(8.4, 7, 9, true, '#c98a3c');
    // where it ran over
    k.skin(4, 4, (u, v) => [15 + u * 1.6, 7 - v * 0.6 + u, 13 - v * 9], '#15171b', { gloss: true });
  });
}

/** Sheets of paper on a pallet, waiting for the press; `v` 1: printed already. */
function sheetPile(it: IsoItem): KitSprite {
  const done = !!it.p.v;
  const page = news(17, 13, 2);
  return prop(18, 14, (k) => {
    for (const j of [0.5, 6.2, 12]) k.box(0, j, 0, 18, 1.5, 2, wood('#a98457', 'i'));
    k.box(0, 0, 2, 18, 14, 1, wood('#b99262', 'i', 2.4));
    const h0 = done ? 7 : 15;
    k.box(0.5, 0.5, 3, 17, 13, h0, (h) => (h.f ? sheets(h) : done ? page(h.u, h.v) : '#f4eedd'));
    if (!done) k.quad([1.4, 0.2, 18.3], [18, 1.2, 18.3], [16.8, 13.9, 18.3], [0.3, 13, 18.3], '#fbf7ea');
    else k.box(14, 10, 10, 3, 2, 3.4, '#5b646a', { soft: 0.3 }); // a weight
  });
}

/** A few folded newspapers. */
function newsPile(): KitSprite {
  const page = news(8, 6, 1);
  return prop(8, 6, (k) => {
    k.box(0.3, 0, 0, 7.4, 6, 1.3, (h) => (h.f ? sheets(h) : PAPER));
    k.box(0, 0.3, 1.3, 7.8, 5.6, 1.3, (h) => (h.f ? sheets(h) : page(h.u, h.v)));
  });
}

/** Pneumatic post: the brass pipe out of the wall, its mouth, a glass length with a capsule stuck in it. */
function tubePost(): KitSprite {
  return prop(8, 8, (k) => {
    k.box(1, 1, 0, 6, 6, 9, (h) => (h.f === 2 && h.v > 2 && h.v < 7 && h.u > 1 && h.u < 5 ? '#24211c' : wood(OAK, 'z')(h)), { soft: 0.3 });
    k.tube(4, 4, 9, 2.6, 2.4, BRASS, { r2: 2, gloss: true });
    k.tube(4, 4, 11.4, 1.8, 8, BRASS, { gloss: true });
    k.tube(4, 4, 23, 1.35, 6, (h) => (h.v < 1 || h.v > 5 ? '#c9a14a' : '#7a3a2e'));
    k.tube(4, 4, 19.4, 1.8, 14, '#bfe0dc', { alpha: 0.34 });
    for (const z of [19, 33]) k.tube(4, 4, z, 2.3, 1.6, BRASS, { gloss: true });
    k.tube(4, 4, 34.6, 1.8, 14, BRASS, { gloss: true });
    k.path([[4, 4, 48], [4, 3.4, 51.5], [4, 2, 53], [4, 0.2, 53]], 1.8, BRASS, { gloss: true });
    // the flap where the capsule falls out
    k.box(2.4, 6, 12, 3.2, 1.4, 5, (h) => (h.f === 2 && h.u > 0.6 && h.u < 2.6 && h.v > 1 && h.v < 4 ? '#3a3024' : BRASS), { soft: 0.3 });
  });
}

/** Wire basket that has overflowed: crumpled papers in it and round it. */
function paperBasket(): KitSprite {
  return prop(7, 7, (k) => {
    const ball = (i: number, j: number, z: number, r: number, n: number) => k.ell(i, j, z, r, r, r * ZS * 0.85, (h) => (noise(h.i * 2.4, h.j * 2.4 + h.z, n) > 0.55 ? '#d8cfb8' : noise(h.i * 3, h.z, n + 1) < 0.3 ? '#bdb39a' : '#f6f0df'));
    k.tube(3.5, 3.5, 0, 2.3, 0.8, '#5d666d');
    ball(3.2, 3.6, 6, 1.9, 1);
    k.tube(3.5, 3.5, 0.8, 2.3, 10, (h) => (h.f && ((h.u * 20) % 1 < 0.24 || h.v % 3 < 0.5) ? '#6b757c' : null), { r2: 3 });
    ball(2.6, 3.9, 11.6, 1.5, 2);
    ball(4.4, 3, 11.8, 1.5, 3);
    ball(3.7, 4.5, 14, 1.4, 4);
    ball(6.2, 6.3, 1.8, 0.95, 5);
    ball(0.9, 6.4, 1.8, 0.9, 6);
  });
}

/** A reel of newsprint as tall as a person; `lay`: rolled onto its side. */
function paperReel(it: IsoItem): KitSprite {
  const end = (u: number, v: number) => {
    const r = Math.hypot(u, v);
    if (r < 1.1) return HOLE;
    if (r < 1.7) return '#8a6240';
    return (r * 1.6) % 1 < 0.2 ? '#cdc3a6' : '#efe7d1';
  };
  const wrap = (u: number, v: number) => (v < 3 || v > 29 ? '#b08a5a' : Math.abs(v - 16) < 1.2 ? '#7d8c94' : noise(u * 30, v / 4, 2) > 0.7 ? '#dfd6be' : '#e8dfc8');
  return prop(14, 14, (k) => {
    if (it.p.lay) {
      k.wheel('i', 7, 7, 6.4 * ZS, 6.4, 13, (h) => (h.f ? wrap(h.u / 6, h.v * 2.45) : end(h.u, h.v)));
      k.box(3, 12.6, 0, 8, 1.4, 3, wood('#a98457', 'i')); // the wedge that holds it
      return;
    }
    k.tube(7, 7, 0, 6.8, 32, (h) => (h.f ? wrap(h.u, h.v) : end(h.u, h.v)));
    // the loose end
    k.quad([12.2, 11.4, 32], [13.9, 7.6, 32], [14, 7.8, 2], [12.4, 11.6, 2], (h) => (h.u < 0.07 ? '#b9ae90' : '#f1ead6'));
  });
}

/** `n` bundles of yesterday's paper on top of each other, each tied with string. */
function newsBundle(it: IsoItem): KitSprite {
  const n = Number(it.p.n ?? 2);
  const page = news(12, 9, 4);
  return prop(12, 9, (k) => {
    for (let q = 0; q < n; q++) {
      const di = ((h2(q, it.i) % 5) - 2) * 0.2;
      const z = q * 7;
      k.box(0.4 + di, 0.4, z, 11, 8.2, 6.8, (h) => {
        if (h.f === 0) return Math.abs(h.u - 5.5) < 0.28 || Math.abs(h.v - 4.1) < 0.28 ? '#a4703c' : page(h.u, h.v);
        return Math.abs(h.u - (h.f === 1 ? 4.1 : 5.5)) < 0.28 ? '#a4703c' : sheets(h);
      }, { soft: 0.3 });
    }
    const top = n * 7;
    k.ell(5.2, 4.1, top + 0.4, 1, 0.5, 1, '#8c5c2e', { yaw: 0.7 });
    k.ell(6.6, 4.9, top + 0.4, 1, 0.5, 1, '#8c5c2e', { yaw: -0.7 });
  });
}

/** Delivery bicycle with a wicker basket in front and a bell that still rings. */
function deliveryBike(): KitSprite {
  return prop(34, 10, (k) => {
    const RED = '#9c3a2f';
    const R = 5;
    const zc = R * ZS;
    for (const i of [6, 25]) k.wheel('j', i, 5, zc, R, 0.9, (h) => {
      if (h.f) return '#2a2e32';
      const d = Math.hypot(h.u, h.v) / R;
      if (d > 0.86) return '#23272b';
      if (d > 0.78) return '#b9c2c7';
      if (d < 0.12) return STEEL;
      return ((Math.atan2(h.v, h.u) / (2 * Math.PI)) * 14 + 14) % 1 < 0.16 ? '#aab4ba' : null;
    });
    const seat: V3 = [11.5, 5, 25];
    const head: V3 = [21.8, 5, 26];
    const crank: V3 = [14, 5, 10];
    k.path([[6, 5, zc], seat, head, crank, [6, 5, zc]], 0.5, RED, { gloss: true });
    k.path([seat, crank], 0.5, RED, { gloss: true });
    k.path([head, [25, 5, zc]], 0.5, RED, { gloss: true });
    k.wheel('j', 14, 5.8, 10, 1.6, 0.5, (h) => (Math.hypot(h.u, h.v) > 1.1 || Math.hypot(h.u, h.v) < 0.5 ? STEEL : '#3b4248'));
    k.rod([14, 6.4, 10], [15.6, 6.8, 6.4], 0.3, STEEL);
    k.box(14.6, 6.6, 5.6, 2.2, 1.6, 1, '#23272b');
    k.rod(seat, [11, 5, 29], 0.4, STEEL);
    k.ell(10.6, 5, 30, 2.4, 1.4, 1.8, '#5a3a24', { gloss: true });
    k.rod(head, [21, 5, 32], 0.4, STEEL);
    k.path([[18.4, 1.6, 32], [20.6, 2.2, 33], [21, 5, 32.6], [20.6, 7.8, 33], [18.4, 8.4, 32]], 0.4, STEEL, { gloss: true });
    for (const j of [1.6, 8.4]) k.rod([18.8, j, 32], [17, j, 31.6], 0.6, '#3a2a20');
    k.ell(20.4, 7, 35, 0.9, 0.9, 1.5, '#e6c56e', { gloss: true });
    // basket on its carrier
    const weave = (h: Hit) => ((Math.floor(h.u * 1.5) + Math.floor(h.v * 0.7)) % 2 ? '#b98a4e' : '#94692f');
    k.box(24, 1, 24.6, 9, 8, 1, STEEL);
    k.box(24, 1, 25.6, 9, 8, 8, (h) => (h.f ? (h.v > 7 ? '#d0a468' : weave(h)) : h.u > 0.7 && h.u < 8.3 && h.v > 0.7 && h.v < 7.3 ? '#3a2814' : '#d0a468'), { soft: 0.2 });
    for (let q = 0; q < 4; q++) k.rod([25.6 + q * 1.9, 3.2, 33], [25.6 + q * 1.9, 7.2, 34.4], 0.75, (h) => ((h.j * 2.2) % 1 < 0.3 ? '#8a8474' : PAPER));
    // stand
    k.rod([7, 5.6, 9], [8.6, 8.8, 0.6], 0.3, STEEL);
  });
}

/** The printer's hat, folded from a newspaper. */
function paperHat(it: IsoItem): KitSprite {
  const z = lift(it);
  const page = news(6, 9, 3);
  return prop(6, 5, (k) => {
    k.quad([5.8, 4.4, z], [5.8, 0.8, z], [3, 2.4, z + 10], [3, 2.8, z + 10], '#d8cfb6');
    k.quad([0, 4.8, z + 1.4], [6, 4.8, z + 1.4], [3.15, 2.7, z + 10.4], [2.85, 2.7, z + 10.4], (h) => page(h.u * 6, 9 - h.v * 9));
    // the brim, turned up all round
    k.quad([-0.3, 5.1, z], [6.3, 5.1, z], [6.2, 5, z + 3.4], [-0.2, 5, z + 3.4], (h) => (h.v > 0.88 ? '#cfc5aa' : (h.v * 4) % 1 < 0.4 && h2(Math.floor(h.u * 14), Math.floor(h.v * 4)) % 4 ? '#8a8474' : '#f3ecd8'));
    k.quad([6.3, 5.1, z], [6.3, 0.4, z], [6.2, 0.5, z + 3.4], [6.2, 5, z + 3.4], (h) => (h.v > 0.88 ? '#cfc5aa' : '#e2d9c0'));
  });
}

/** Packing table: a thick top, a shelf with wrapping paper, a ball of string and a knife. */
function packBench(): KitSprite {
  return prop(28, 12, (k) => {
    for (const i of [0.6, 25]) for (const j of [0.6, 9.2]) k.box(i, j, 0, 2.4, 2.2, 14, wood(OAK, 'z'));
    k.box(1.6, 1.6, 4, 24.8, 8.8, 1.2, wood(WALNUT, 'i', 2.2));
    k.box(4, 3, 5.2, 9, 6, 5, (h) => (h.f ? sheets(h) : '#b08a5a'));
    k.wheel('i', 19.4, 6.4, 5.2 + 2 * ZS, 2, 9, (h) => (h.f ? '#b9925f' : Math.hypot(h.u, h.v) < 0.6 ? HOLE : (Math.hypot(h.u, h.v) * 3) % 1 < 0.3 ? '#8e6c42' : '#c9a271'));
    k.box(0, 0, 14, 28, 12, 3, (h) => (h.f === 0 && noise(h.u * 0.8, h.v * 0.8, 6) > 0.78 ? '#4b4236' : wood('#b08a5e', 'i', 3)(h)), { soft: 0.2 });
    k.ell(25, 8, 19, 1.5, 1.5, 3, (h) => (Math.sin(h.u * 6 + h.v * 9) > 0.4 ? '#8c5c2e' : '#c08a4e'));
    k.path([[24, 9.2, 17.4], [21.4, 10.4, 17.3], [18.6, 9.6, 17.3]], 0.16, '#a4703c');
    k.quad([9.4, 9.2, 17.2], [12.6, 10.4, 17.2], [12.4, 10.9, 17.2], [9.4, 9.9, 17.2], '#dfe5e8');
    k.rod([12.5, 10.6, 17.5], [14.8, 11.3, 17.5], 0.35, '#3a2a20');
  });
}

/** A fountain pen under a glass dome on a small round table. */
function penDome(): KitSprite {
  return prop(7, 7, (k, f) => {
    k.turn(3.5, 3.5, [[0, 2.8], [1.4, 2.6], [2.4, 0.9], [14, 0.8], [16.4, 1.6], [18, 3]], wood(OAK, 'z'));
    k.tube(3.5, 3.5, 18, 3.4, 1.6, wood(WALNUT, 'i'));
    k.tube(3.5, 3.5, 19.6, 2.7, 1, '#7a2430');
    k.rod([3.5, 3.5, 20.6], [3.5, 3.5, 23.4], 0.22, BRASS);
    k.rod([4.9, 2.4, 33.4], [3.4, 3.6, 26.4], 0.48, '#1d2126', 0.42, { gloss: true });
    k.rod([4.2, 2.96, 30], [4.05, 3.08, 29.2], 0.56, BRASS);
    k.rod([3.4, 3.6, 26.4], [2.9, 4, 23.6], 0.36, '#f0cf6e', 0.06, { gloss: true });
    k.box(2.6, 6.2, 18.2, 2, 0.4, 1.3, '#f4ecd8');
    const glass = { alpha: 0.2 };
    k.tube(3.5, 3.5, 20, 2.9, 10, '#d8eef0', glass);
    k.ell(3.5, 3.5, 30, 2.9, 2.9, 7, '#d8eef0', { ...glass, keep: (_i, _j, z) => z >= 30 });
    k.ell(3.5, 3.5, 37.4, 0.5, 0.5, 1.2, '#e8f6f7');
    k.wire([2, 5.4, 21], [2, 5.4, 30], '#f4fcfc', 2);
    if (f) glint(k, 5, 2.3, 34);
  }, 2, 1.2);
}

export const CHAPTER_014_PROPS: PropSet = {
  typeCabinet, caseTable, hellBox, handPress, rollerTable, inkTubs, sheetPile, newsPile, tubePost, paperBasket, paperReel, newsBundle, deliveryBike, paperHat, packBench, penDome,
};
