/** Assets for the shop kits: bazaar, greengrocer, supermarket, pharmacy, butcher, florist, cosmetics, barber. */
import type { AssetDef, Params } from '../types';
import { floorAsset } from './furniture';
import { h2, pen, shade } from './pixel';
import { drawText, drawTextCentered, textWidth, tr } from './font';

type DrawFn = (S: ReturnType<typeof pen>, p: Params, f: number) => void;
const n = (p: Params, k: string, d = 0) => (typeof p[k] === 'number' ? (p[k] as number) : d);
const c = (p: Params, k: string, d: string) => (typeof p[k] === 'string' ? (p[k] as string) : d);

function wall(id: string, w: number, h: number, draw: DrawFn, frames = 1, fps = 1): AssetDef {
  return { id, origin: 'top', size: () => ({ w, h, padL: 0 }), frames: () => frames, fps, draw: (ctx, p, f, ax, ay) => draw(pen(ctx, ax, ay), p, f) };
}

/** Goods palettes: 0 fruit, 1 vegetables, 2 citrus, 3 spices, 4 mixed. */
const GOODS = [
  ['#e74c3c', '#c0392b', '#f39c12', '#e84393'],
  ['#27ae60', '#2ecc71', '#16a085', '#d35400'],
  ['#f1c40f', '#f39c12', '#e67e22', '#badc58'],
  ['#c0392b', '#e1b12c', '#8c5a3c', '#d35400'],
  ['#8e44ad', '#e74c3c', '#2ecc71', '#f1c40f'],
];

/** A heap of round produce, `w` wide, top at y. */
function pile(S: ReturnType<typeof pen>, x: number, y: number, w: number, goods: number, seed: number) {
  const pal = GOODS[goods % GOODS.length];
  for (let r = 0; r < 3; r++)
    for (let i = r; i < w - r; i += 2) S(x + i, y - r * 2, 2, 2, pal[h2(i, r, seed) % pal.length]);
}

// ---------------------------------------------------------------- bazaar / greengrocer

const stall = floorAsset('stall', () => ({ w: 44, h: 46 }), (S, p) => {
  const col = c(p, 'c', '#e74c3c');
  // awning stripes
  for (let i = 0; i < 44; i += 4) S(i, -46, 4, 8, i % 8 ? '#f5f6fa' : col);
  for (let i = 0; i < 44; i += 4) S(i, -38, 4, 2, i % 8 ? shade('#f5f6fa', 0.85) : shade(col, 0.8));
  S(1, -36, 2, 36, '#8b5e3c');
  S(41, -36, 2, 36, '#8b5e3c');
  // table with goods
  S(0, -12, 44, 2, '#a0704b');
  S(2, -10, 40, 10, shade('#a0704b', 0.75));
  for (let k = 0; k < 3; k++) pile(S, 3 + k * 13, -14, 12, (n(p, 'goods') + k) % 5, n(p, 'v') + k);
  S(30, -30, 10, 5, '#2d3436');
  S(31, -29, 8, 3, '#f5f6fa');
});

const produceStand = floorAsset('produceStand', () => ({ w: 30, h: 26 }), (S, p) => {
  const wood = '#a0704b';
  for (let t = 0; t < 3; t++) {
    const y = -6 - t * 7;
    const x0 = t * 3;
    S(x0, y, 30 - t * 6, 6, shade(wood, 0.8 + t * 0.08));
    S(x0, y, 30 - t * 6, 1, shade(wood, 1.1));
    pile(S, x0 + 1, y - 1, 28 - t * 6, (n(p, 'v') + t) % 5, n(p, 'v') + t);
  }
  S(10, -26, 10, 4, '#f5f6fa');
  S(11, -25, 6, 1, '#d63031');
});

const crate = floorAsset('crate', () => ({ w: 10, h: 9 }), (S, p) => {
  S(0, -6, 10, 6, '#b9864f');
  S(0, -4, 10, 1, '#8b5e3c');
  pile(S, 0, -7, 10, n(p, 'goods', n(p, 'v')), n(p, 'v'));
});

const basket = floorAsset('basket', () => ({ w: 8, h: 8 }), (S, p) => {
  S(0, -5, 8, 5, '#c8a27a');
  S(1, -3, 6, 1, '#a0704b');
  S(1, -8, 1, 3, '#a0704b');
  S(6, -8, 1, 3, '#a0704b');
  S(1, -8, 6, 1, '#a0704b');
  S(2, -6, 4, 1, GOODS[n(p, 'v') % 5][0]);
});

// ---------------------------------------------------------------- supermarket

const groceryShelf = floorAsset('groceryShelf', () => ({ w: 26, h: 38 }), (S, p) => {
  const v = n(p, 'v');
  S(0, -38, 26, 38, '#dfe6e9');
  S(0, -38, 26, 2, '#e74c3c');
  for (let r = 0; r < 4; r++) {
    const y = -34 + r * 8;
    S(1, y + 7, 24, 1, '#95a5a6');
    let x = 2;
    while (x < 23) {
      const w = 2 + (h2(x, r, v) % 3);
      const hgt = 4 + (h2(x, r, v + 1) % 3);
      S(x, y + 7 - hgt, w, hgt, ['#e17055', '#0984e3', '#00b894', '#fdcb6e', '#6c5ce7', '#d63031', '#f5f6fa'][h2(x, r, v + 2) % 7]);
      x += w + (h2(x, r) % 3 === 0 ? 1 : 0);
    }
  }
  S(0, -2, 26, 2, '#636e72');
});

const fridgeCase = floorAsset('fridgeCase', () => ({ w: 24, h: 36 }), (S, p) => {
  S(0, -36, 24, 36, '#b2bec3');
  S(1, -35, 22, 30, '#dff9fb');
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) S(2 + i * 3 + (r % 2), -33 + r * 7, 2, 5, ['#e84393', '#00cec9', '#fdcb6e', '#ff7675', '#55efc4'][h2(i, r, n(p, 'v')) % 5]);
  S(11, -35, 1, 30, '#b2bec3');
  S(1, -35, 22, 2, 'rgba(255,255,255,0.7)');
  S(0, -5, 24, 5, '#636e72');
});

const checkout = floorAsset('checkout', () => ({ w: 30, h: 22 }), (S) => {
  S(0, -12, 30, 12, '#dfe6e9');
  S(0, -13, 30, 2, '#2d3436');
  S(2, -14, 18, 1, '#636e72');
  S(22, -20, 7, 7, '#2d3436');
  S(23, -19, 5, 3, '#00b894');
  S(4, -16, 3, 2, '#e17055');
  S(9, -16, 2, 2, '#fdcb6e');
  S(13, -17, 3, 3, '#0984e3');
});

const cart = floorAsset('cart', () => ({ w: 10, h: 10 }), (S, p) => {
  S(1, -9, 8, 5, '#b2bec3');
  S(1, -9, 8, 1, '#dfe6e9');
  S(9, -10, 1, 3, '#636e72');
  S(2, -11, 3, 2, GOODS[n(p, 'v') % 5][0]);
  S(5, -11, 2, 2, '#fdcb6e');
  S(1, -4, 8, 1, '#636e72');
  S(1, -2, 2, 2, '#2d3436');
  S(7, -2, 2, 2, '#2d3436');
});

// ---------------------------------------------------------------- pharmacy / cosmetics

const medShelf = floorAsset('medShelf', () => ({ w: 24, h: 38 }), (S, p) => {
  const v = n(p, 'v');
  S(0, -38, 24, 38, '#f5f6fa');
  S(0, -38, 24, 1, '#16a085');
  for (let r = 0; r < 5; r++) {
    const y = -36 + r * 7;
    S(1, y + 6, 22, 1, '#dfe6e9');
    for (let x = 2; x < 22; x += 3) if (h2(x, r, v) % 5 !== 0) S(x, y + 2 + (h2(x, r) % 2), 2, 4 - (h2(x, r) % 2), ['#74b9ff', '#55efc4', '#fab1a0', '#ffeaa7', '#a29bfe', '#ffffff'][h2(x, r, v + 3) % 6]);
  }
});

const cosmeticShelf = floorAsset('cosmeticShelf', () => ({ w: 24, h: 36 }), (S, p) => {
  const v = n(p, 'v');
  S(0, -36, 24, 36, '#fff5f8');
  S(0, -36, 24, 2, '#e84393');
  for (let r = 0; r < 4; r++) {
    const y = -33 + r * 8;
    S(0, y + 7, 24, 1, '#f8c4d8');
    for (let x = 2; x < 22; x += 3) {
      const k = h2(x, r, v) % 4;
      const col = ['#e84393', '#fd79a8', '#a29bfe', '#fdcb6e', '#2d3436', '#c0392b'][h2(x, r, v + 1) % 6];
      if (k === 0) { S(x, y + 2, 2, 5, col); S(x, y + 1, 2, 1, '#2d3436'); }
      else if (k === 1) { S(x, y + 4, 2, 3, col); S(x, y + 3, 2, 1, '#c9a25b'); }
      else if (k === 2) S(x, y + 5, 2, 2, col);
    }
  }
});

const vanity = floorAsset('vanity', () => ({ w: 20, h: 36 }), (S) => {
  S(1, -34, 18, 20, '#c9a25b');
  S(2, -33, 16, 18, '#cfe9f6');
  S(3, -32, 2, 8, 'rgba(255,255,255,0.8)');
  for (let i = 0; i < 4; i++) S(2 + i * 5, -35, 2, 2, '#fff6d5');
  S(0, -14, 20, 3, '#f5f6fa');
  S(2, -11, 2, 11, '#dfe6e9');
  S(16, -11, 2, 11, '#dfe6e9');
  S(5, -16, 2, 2, '#e84393');
  S(9, -17, 2, 3, '#a29bfe');
  S(13, -16, 3, 2, '#fdcb6e');
});

// ---------------------------------------------------------------- counters

const shopCounter = floorAsset('shopCounter', () => ({ w: 32, h: 26 }), (S, p) => {
  const col = c(p, 'c', '#8b5e3c');
  S(0, -14, 32, 14, shade(col, 0.85));
  S(0, -15, 32, 2, shade(col, 1.1));
  S(3, -12, 26, 1, shade(col, 0.65));
  const item = c(p, 'item', 'register');
  if (item === 'scale') {
    S(4, -17, 10, 2, '#b2bec3');
    S(8, -22, 2, 5, '#636e72');
    S(5, -24, 8, 2, '#dfe6e9');
    S(6, -26, 3, 2, '#e74c3c');
  } else if (item === 'block') {
    S(4, -18, 14, 3, '#c49a6c');
    S(6, -20, 6, 2, '#e17055');
    S(14, -23, 1, 5, '#b2bec3');
    S(13, -24, 3, 2, '#2d3436');
  } else if (item === 'bouquet') {
    S(6, -17, 6, 2, '#ffeaa7');
    for (let i = 0; i < 5; i++) S(5 + i * 2, -22 + (i % 2), 2, 2, ['#e84393', '#fd79a8', '#fdcb6e', '#ff7675', '#a29bfe'][i]);
    S(16, -18, 8, 3, '#f5f6fa');
  }
  S(23, -21, 7, 6, '#2d3436');
  S(24, -20, 5, 2, '#00b894');
  S(24, -16, 5, 1, '#636e72');
});

const meatCase = floorAsset('meatCase', () => ({ w: 30, h: 22 }), (S, p) => {
  S(0, -10, 30, 10, '#dfe6e9');
  S(0, -10, 30, 1, '#b2bec3');
  S(1, -20, 28, 10, 'rgba(210,235,245,0.6)');
  S(1, -20, 28, 1, '#b2bec3');
  for (let i = 0; i < 5; i++) {
    const col = ['#c0392b', '#e17055', '#d35454', '#f8a5a5', '#a93226'][h2(i, n(p, 'v')) % 5];
    S(2 + i * 5, -13, 4, 3, col);
    S(3 + i * 5, -13, 2, 1, '#f5d6d6');
    S(2 + i * 5, -15, 3, 1, '#2ecc71');
  }
  S(2, -19, 5, 2, '#f5f6fa');
});

// ---------------------------------------------------------------- florist

const flowerBucket = floorAsset('flowerBucket', () => ({ w: 8, h: 18 }), (S, p) => {
  const pal = ['#e84393', '#fd79a8', '#fdcb6e', '#ff7675', '#a29bfe', '#f5f6fa'];
  S(1, -6, 6, 6, '#636e72');
  S(1, -6, 6, 1, '#95a5a6');
  for (let i = 0; i < 4; i++) {
    S(1 + i * 2, -14 + (i % 2), 1, 8, '#27ae60');
    S(i * 2, -17 + (i % 2) * 2, 3, 3, pal[(n(p, 'v') + i) % pal.length]);
  }
});

const flowerShelf = floorAsset('flowerShelf', () => ({ w: 24, h: 32 }), (S, p) => {
  const pal = ['#e84393', '#fd79a8', '#fdcb6e', '#ff7675', '#a29bfe', '#f5f6fa', '#e17055'];
  for (let t = 0; t < 3; t++) {
    const y = -8 - t * 9;
    S(t * 2, y, 24 - t * 4, 2, '#8b5e3c');
    for (let x = t * 2 + 1; x < 22 - t * 2; x += 5) {
      S(x, y - 3, 3, 3, '#d35400');
      S(x - 1, y - 7, 5, 4, '#27ae60');
      S(x, y - 8, 3, 2, pal[h2(x, t, n(p, 'v')) % pal.length]);
    }
  }
  S(2, -6, 2, 6, '#8b5e3c');
  S(20, -6, 2, 6, '#8b5e3c');
});

// ---------------------------------------------------------------- barber

const barberChair = floorAsset('barberChair', () => ({ w: 16, h: 18 }), (S, p) => {
  const col = c(p, 'c', '#c0392b');
  S(3, -9, 10, 3, col);
  S(3, -9, 10, 1, shade(col, 1.3));
  S(2, -18, 3, 10, col);
  S(11, -11, 4, 2, '#dfe6e9');
  S(7, -6, 2, 4, '#b2bec3');
  S(4, -2, 8, 2, '#636e72');
  S(12, -5, 4, 1, '#636e72');
});

// ---------------------------------------------------------------- wall

const SIGN_ICONS: DrawFn[] = [
  (S) => { S(4, 3, 6, 6, '#e74c3c'); S(6, 1, 2, 2, '#27ae60'); }, // apple
  (S) => { S(3, 4, 8, 4, '#f5f6fa'); S(4, 8, 2, 2, '#2d3436'); S(9, 8, 2, 2, '#2d3436'); S(10, 2, 2, 2, '#f5f6fa'); }, // cart
  (S) => { S(6, 2, 3, 9, '#f5f6fa'); S(3, 5, 9, 3, '#f5f6fa'); }, // cross
  (S) => { S(3, 3, 8, 5, '#f8a5a5'); S(5, 4, 4, 3, '#c0392b'); S(10, 7, 2, 3, '#f5f6fa'); }, // steak
  (S) => { S(6, 6, 1, 5, '#27ae60'); S(4, 2, 5, 4, '#fd79a8'); S(5, 3, 3, 2, '#fdcb6e'); }, // flower
  (S) => { S(6, 3, 3, 7, '#fd79a8'); S(6, 1, 3, 2, '#2d3436'); S(6, 9, 3, 2, '#c9a25b'); }, // lipstick
  (S) => { S(6, 2, 2, 2, '#a5d8ff'); S(5, 4, 4, 3, '#a5d8ff'); S(4, 7, 6, 3, '#a5d8ff'); S(5, 7, 1, 2, '#ffffff'); }, // water drop
];
/** Shop names in the order of SIGN_ICONS. */
const SHOP_NAMES = (): string[] => [tr('MANAV', 'GROCER'), 'MARKET', tr('ECZANE', 'PHARMACY'), tr('KASAP', 'BUTCHER'), tr('ÇİÇEKÇİ', 'FLOWERS'), tr('KOZMETİK', 'BEAUTY'), tr('SUCU', 'WATER')];
const shopSign = wall('shopSign', 52, 14, (S, p) => {
  const col = c(p, 'c', '#27ae60');
  const icon = n(p, 'icon') % SIGN_ICONS.length;
  S(0, 0, 52, 14, shade(col, 0.6));
  S(1, 1, 50, 12, col);
  SIGN_ICONS[icon]((lx, ly, w, h, cc) => S(2 + lx, ly + 1, w, h, cc), p, 0);
  // the shop's name in big friendly letters, with a drop shadow
  const name = SHOP_NAMES()[icon];
  drawTextCentered(S, 17, 34, 5, name, shade(col, 0.45));
  drawTextCentered(S, 16, 34, 4, name, '#f5f6fa');
});
const bunting = wall('bunting', 40, 8, (S, p) => {
  const pal = ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#e84393'];
  for (let x = 0; x < 40; x++) S(x, Math.round(1 + 3 * Math.sin((x / 40) * Math.PI)), 1, 1, '#636e72');
  for (let i = 0; i < 8; i++) {
    const x = 2 + i * 5;
    const y = Math.round(2 + 3 * Math.sin((x / 40) * Math.PI));
    const col = pal[(i + n(p, 'v')) % pal.length];
    S(x, y, 3, 2, col);
    S(x + 1, y + 2, 1, 2, col);
  }
});

/** Chalk price lists: produce by default, or the kind the kit asks for. */
const PRICE_LISTS = (): Record<string, [string, number][]> => ({
  produce: [[tr('DOMATES', 'TOMATO'), 25], [tr('ELMA', 'APPLE'), 30], [tr('MUZ', 'BANANA'), 45], [tr('BİBER', 'PEPPER'), 35], [tr('PATATES', 'POTATO'), 15], [tr('ÇİLEK', 'BERRY'), 60]],
  meat: [[tr('KIYMA', 'MINCE'), 480], [tr('PİRZOLA', 'CHOPS'), 650], [tr('TAVUK', 'CHICKEN'), 160], [tr('SUCUK', 'SALAMI'), 520]],
  water: [['19 L', 90], ['5 L', 35], ['SODA', 15], ['AYRAN', 20]],
  wash: [[tr('YIKAMA', 'WASH'), 250], [tr('CİLA', 'WAX'), 400], [tr('İÇ+DIŞ', 'IN+OUT'), 550], [tr('KÖPÜK', 'FOAM'), 150]],
  deals: [[tr('SÜT', 'MILK'), 38], [tr('EKMEK', 'BREAD'), 12], [tr('YUMURTA', 'EGGS'), 95], [tr('ÇAY', 'TEA'), 140]],
});
/** Board width: room for a 7-letter name, a gap and a 3-digit price on one chalk line. */
const BOARD_W = 42;
const priceBoardDraw: DrawFn = (S, p) => {
  S(0, 0, BOARD_W, 22, '#6b4f3a');
  S(1, 1, BOARD_W - 2, 20, '#2d3436');
  const lists = PRICE_LISTS();
  const list = lists[c(p, 'kind', 'produce')] ?? lists.produce;
  const v = n(p, 'v');
  for (let r = 0; r < 3; r++) {
    const [name, price] = list[(v + r) % list.length];
    const pr = String(price);
    const prX = BOARD_W - 1 - textWidth(pr) - 1;
    // the name never runs into the price: cut it to the letters that fit before a 3 px gap
    const fit = Math.max(1, Math.floor((prX - 3 - 2 + 1) / 4));
    drawText(S, 2, 3 + r * 6, name.slice(0, fit), '#f5f6fa');
    drawText(S, prX, 3 + r * 6, pr, '#fdcb6e');
    if (r < 2) for (let x = 3; x < BOARD_W - 3; x += 2) S(x, 8 + r * 6, 1, 1, '#4b5357'); // dotted chalk rule
  }
};
const priceBoard = wall('priceBoard', BOARD_W, 22, priceBoardDraw);
const meatBoard = wall('meatBoard', BOARD_W, 22, (S, p, f) => priceBoardDraw(S, { ...p, kind: 'meat' }, f));
const waterBoard = wall('waterBoard', BOARD_W, 22, (S, p, f) => priceBoardDraw(S, { ...p, kind: 'water' }, f));
const washBoard = wall('washBoard', BOARD_W, 22, (S, p, f) => priceBoardDraw(S, { ...p, kind: 'wash' }, f));
const dealBoard = wall('dealBoard', BOARD_W, 22, (S, p, f) => priceBoardDraw(S, { ...p, kind: 'deals' }, f));
const crossSign = wall('crossSign', 12, 12, (S, _p, f) => {
  const col = f % 2 ? '#2ecc71' : '#27ae60';
  S(4, 0, 4, 12, col);
  S(0, 4, 12, 4, col);
  S(5, 1, 2, 10, shade(col, 1.25));
}, 2, 1);

/** Snellen eye chart: rows of letters getting smaller. */
const eyeChart = wall('eyeChart', 14, 22, (S) => {
  S(0, 0, 14, 22, '#f5f6fa');
  S(0, 0, 14, 1, '#b2bec3');
  S(0, 21, 14, 1, '#b2bec3');
  S(5, 2, 4, 4, '#2d3436'); // big E
  S(6, 3, 3, 1, '#f5f6fa');
  S(6, 5, 3, 0, '#f5f6fa');
  let y = 8;
  for (const [n, w] of [[2, 2], [3, 2], [4, 1], [5, 1], [6, 1]] as const) {
    const gap = Math.floor((12 - n * w) / (n + 1));
    for (let k = 0; k < n; k++) S(1 + gap + k * (w + gap), y, w, w, '#2d3436');
    y += w + 1;
  }
  S(1, 19, 12, 1, '#e74c3c');
});
/** X-ray light box: a glowing panel with a chest X-ray. */
const xrayBox = wall('xrayBox', 22, 16, (S, _p, f) => {
  S(0, 0, 22, 16, '#636e72');
  S(1, 1, 20, 14, f ? '#dfe9f3' : '#d2dfec');
  S(3, 2, 16, 12, '#1e272e');
  S(10, 3, 2, 10, '#b2bec3'); // spine
  for (let k = 0; k < 4; k++) {
    S(5, 4 + k * 2, 4, 1, '#95a5a6'); // ribs
    S(13, 4 + k * 2, 4, 1, '#95a5a6');
  }
  S(6, 3, 10, 1, '#b2bec3'); // collarbones
}, 2, 1);

const meatHooks = wall('meatHooks', 30, 24, (S, p) => {
  S(0, 0, 30, 2, '#95a5a6');
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 7;
    S(x + 1, 2, 1, 3, '#636e72');
    if (h2(i, n(p, 'v')) % 4 !== 0) {
      S(x, 5, 4, 12, '#c0392b');
      S(x, 5, 4, 2, '#f5d6d6');
      S(x + 1, 9, 2, 6, '#e17055');
      S(x + 1, 17, 2, 2, '#f5f6fa');
    }
  }
});

const barberMirror = wall('barberMirror', 18, 26, (S) => {
  S(0, 0, 18, 26, '#c9a25b');
  S(1, 1, 16, 24, '#cfe9f6');
  S(3, 3, 2, 10, 'rgba(255,255,255,0.8)');
  S(4, 22, 10, 2, '#95a5a6');
});

const barberPole = wall('barberPole', 4, 22, (S, _p, f) => {
  S(0, 0, 4, 2, '#c9a25b');
  S(0, 20, 4, 2, '#c9a25b');
  for (let y = 2; y < 20; y++) {
    const k = (y + f) % 6;
    S(0, y, 4, 1, k < 2 ? '#d63031' : k < 4 ? '#f5f6fa' : '#0984e3');
  }
  S(0, 2, 1, 18, 'rgba(255,255,255,0.35)');
}, 6, 6);

export const shopAssets: AssetDef[] = [
  stall, produceStand, crate, basket, groceryShelf, fridgeCase, checkout, cart, medShelf, cosmeticShelf, vanity,
  shopCounter, meatCase, flowerBucket, flowerShelf, barberChair,
  shopSign, bunting, priceBoard, meatBoard, waterBoard, washBoard, dealBoard, crossSign, eyeChart, xrayBox, meatHooks, barberMirror, barberPole,
];
