/** Isometric props for going out: café, restaurant, cinema, club, pool, billiards, amusement park, concert. */
import type { IsoItem } from '../../shared/world/iso/types';
import { tr } from '../assets/procedural/font';
import { FINE, canvas, h2, px, shade, shearOnto, type C2 } from './raster';
import { drum3, paintX, paintY } from './fine';
import { B, P, ball, bottle, canopy, cushion, faceLabel, far, front, grain, lathe, mat, pick, rig, rod, top, wheelY, wide, type Draw, type Sprite } from './furniture-kit';

const prop = rig(170, 10);
const PARTY = ['#e84393', '#00cec9', '#fdcb6e', '#a29bfe', '#ff7675', '#55efc4'];

// ---------------------------------------------------------------- café / restaurant

/** Glass pastry case: croissants and cakes on two shelves behind a brass-trimmed front. */
const pastryCase = (): Sprite => prop(18, 9, (ctx, gx, gy) => {
  const wood = '#7d5236';
  B(ctx, gx, gy, 0.4, 0.4, 0, 17.2, 8.2, 1.5, '#23282c');
  B(ctx, gx, gy, 0, 0, 1.5, 18, 9, 6.5, mat(wood));
  paintY(ctx, gx, gy, 9, 0, 18, 1.5, 8, (u, z) => (u % 1.5 < 0.25 ? shade(wood, 0.5) : z > 7.2 ? '#d9ae52' : null)); // tongue and groove
  B(ctx, gx, gy, 0, 0, 8, 18, 1, 14, mat('#efe6d6'));
  const cake = (i: number, j: number, z: number, n: number) => {
    const q = P(gx, gy, i, j, z);
    if (n === 0) {
      // croissant
      for (let t = 0; t <= Math.PI; t += 0.1) px(ctx, q.x + Math.cos(t) * 2.6 - 0.75, q.y - 0.5 - Math.sin(t) * 1.3, 1.5, 1.5 + Math.sin(t) * 0.5, Math.floor(t * 4) % 2 ? '#d99a4a' : '#b8742e');
    } else if (n === 1) {
      // gateau with cream and cherries
      drum3(ctx, gx, gy, i, j, z, 1.4, 3, '#7a4428', (_, y) => (y > 2.2 || (y > 1 && y < 1.5) ? '#fff3e2' : null), undefined, '#fff7ea');
      for (const [x, y] of [[-1.5, -3.2], [1, -3.2], [-0.2, -2.4]]) px(ctx, q.x + x, q.y + y, 1, 1, '#d02a34');
    } else if (n === 2) {
      // macarons
      for (let k = 0; k < 4; k++) { const c = pick(['#f59ac0', '#b9e3b0', '#f2d489', '#c9b6ee'], k); px(ctx, q.x - 2.5 + (k % 2) * 2.6, q.y - 1.5 - Math.floor(k / 2) * 1.75, 2.25, 0.75, c); px(ctx, q.x - 2.25 + (k % 2) * 2.6, q.y - 0.9 - Math.floor(k / 2) * 1.75, 1.75, 0.5, '#fff7ea'); }
    } else if (n === 3) {
      // fruit tart
      drum3(ctx, gx, gy, i, j, z, 1.4, 1.25, '#d9a055', undefined, undefined, '#f7e2a8');
      for (let k = 0; k < 5; k++) px(ctx, q.x + Math.cos(k * 1.26) * 1.8 - 0.5, q.y - 1.5 + Math.sin(k * 1.26) * 0.8, 1, 0.75, k % 2 ? '#d02a34' : '#5fae4e');
    } else {
      // cupcake
      drum3(ctx, gx, gy, i, j, z, 0.8, 1.75, '#8a5a34');
      ball(ctx, q.x, q.y - 2.4, 1.7, 1.3, '#f7b6cd');
      px(ctx, q.x, q.y - 4, 0.5, 0.75, '#d02a34');
    }
  };
  top(ctx, gx, gy, 0.4, 1, 8, 17.2, 7.6, () => '#f7f1e4');
  for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) cake(2.1 + k * 3.45, 3.1 + r * 3.3, 8.5, h2(k, r) % 5);
  B(ctx, gx, gy, 0.4, 1, 15.5, 17.2, 4.4, 0.5, { top: '#dcebf0', left: '#a9c0ca', right: '#c3d6de' });
  for (let k = 0; k < 5; k++) cake(2.1 + k * 3.45, 3, 16, (h2(k, 7) + 1) % 5);
  const glass = (u: number, z: number) => { const g = (u + z * 0.35) % 8; return g < 0.9 ? 'rgba(255,255,255,0.45)' : g > 1.5 && g < 1.9 ? 'rgba(255,255,255,0.3)' : 'rgba(220,240,248,0.14)'; };
  paintY(ctx, gx, gy, 9, 0, 18, 8, 22, (u, z) => (u < 0.4 || u > 17.6 || z < 8.6 ? '#a87f36' : glass(u, z)));
  paintX(ctx, gx, gy, 18, 0, 9, 8, 22, (u, z) => (u < 0.4 || u > 8.6 || z < 8.6 ? '#d9ae52' : glass(u, z)));
  B(ctx, gx, gy, 0, 0, 22, 18, 9, 1.25, { top: '#e3eef2', left: '#a87f36', right: '#d9ae52' });
  // on top: a cake stand under a dome and a tip jar
  drum3(ctx, gx, gy, 4.5, 4.5, 23.25, 0.5, 2, '#dfe6e9');
  drum3(ctx, gx, gy, 4.5, 4.5, 25, 2, 0.5, '#dfe6e9', undefined, undefined, '#ffffff');
  cake(4.5, 4.5, 25.5, 1);
  drum3(ctx, gx, gy, 13.5, 5, 23.25, 0.9, 3, '#cfe7f1', (_, z) => (z < 1.4 ? '#d9ae52' : null), undefined, '#eef8fc');
});

/** Kitchen pass: steel counter, plated dishes, a rail of order slips and heat lamps on a gantry. */
function passCounter(it: IsoItem): Sprite {
  const a = it.a;
  const steel = '#a9b4ba';
  return prop(a, 8, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.4, 0.4, 0, a - 0.8, 7.2, 1.5, '#23282c');
    B(ctx, gx, gy, 0, 0, 1.5, a, 7.6, 11, mat(steel));
    paintY(ctx, gx, gy, 7.6, 0, a, 1.5, 12.5, (u, z) => {
      const x = u % 10.75;
      if (x < 0.3) return '#5d676d';
      if (Math.abs(x - 9) < 0.2 && z > 6 && z < 10) return '#eef2f4';
      return z > 11.6 ? '#5d676d' : Math.abs(((u + z * 0.3) % 10.75) - 4) < 0.5 ? '#97a3a9' : z % 1 < 0.5 && h2(Math.floor(u), Math.floor(z), 3) % 7 === 0 ? '#76828a' : null;
    });
    B(ctx, gx, gy, 0, 0, 12.5, a, 8, 1.5, mat('#cfd7db', 1.25));
    wide(ctx, gx, gy, 0.5, 0.5, 14, a - 1, 7, (u, w) => (h2(Math.floor(u / 2), Math.floor(w * 2), 2) % 6 === 0 ? '#c9d1d5' : null)); // brushed steel
    const post = (i: number) => B(ctx, gx, gy, i, 1, 14, 0.7, 0.7, 15, mat('#8b969d', 1.2));
    for (let i = 1; i < a; i += 21) post(Math.min(i, a - 2));
    // dishes waiting to go out
    for (let k = 4, n = 0; k < a - 6; k += 12, n++) {
      drum3(ctx, gx, gy, k + 2, 4.6, 14, 2.3, 0.5, '#d6dcdf', undefined, undefined, '#ffffff');
      const q = P(gx, gy, k + 2, 4.6, 14.5);
      const kind = n % 4;
      if (kind === 0) { ball(ctx, q.x - 1, q.y - 0.5, 2.4, 1.4, '#7a3f22', (nx) => (Math.abs((nx * 3) % 1) < 0.25 ? '#4a2414' : null)); ball(ctx, q.x + 2.2, q.y, 1.3, 1, '#5fae4e'); }
      else if (kind === 1) { ball(ctx, q.x, q.y - 0.4, 3, 1.6, '#eccb74', (nx, ny) => (Math.sin(nx * 9 + ny * 5) > 0.5 ? '#d9ac4a' : null)); ball(ctx, q.x, q.y - 1.4, 1.6, 1, '#c8402c'); }
      else if (kind === 2) for (let m = 0; m < 9; m++) ball(ctx, q.x + Math.cos(m * 2.4) * (m % 3), q.y - 0.4 + Math.sin(m * 2.4) * (m % 3) * 0.5, 1.2, 0.9, pick(['#5fae4e', '#8fcf5a', '#d8432e', '#f2d489'], m));
      else { ball(ctx, q.x - 0.5, q.y - 0.4, 3, 1.3, '#ef9a72'); ball(ctx, q.x + 2, q.y + 0.6, 1, 0.8, '#f7e27a'); px(ctx, q.x - 1, q.y - 1.5, 2, 0.5, '#5fae4e'); }
      if (n % 2) for (let m = 0; m < 5; m++) drum3(ctx, gx, gy, k + 7.6, 3, 14 + m * 0.5, 1.7, 0.5, m % 2 ? '#dfe4e6' : '#f5f7f8', undefined, undefined, '#ffffff');
      else { drum3(ctx, gx, gy, k + 7.6, 3, 14, 0.9, 0.75, '#5d676d'); const b = P(gx, gy, k + 7.6, 3, 14.75); ball(ctx, b.x, b.y - 0.3, 1.6, 1.2, '#d9ae52'); px(ctx, b.x - 0.25, b.y - 2, 0.75, 0.75, '#fff1c9'); } // bell
    }
    // gantry with order slips clipped along it and lamps hanging below
    B(ctx, gx, gy, 0.6, 0.9, 29, a - 1.2, 1, 1.5, mat('#c3ccd1', 1.25));
    for (let k = 6; k < a - 3; k += 12) {
      const q = P(gx, gy, k, 1.8, 27.5);
      rod(ctx, { x: q.x, y: q.y - 2 }, q, 0.5, '#23282c');
      for (let t = 0; t < 3; t += 0.5) px(ctx, q.x - 0.75 - t * 0.8, q.y + t, 1.5 + t * 1.6, 0.5, t < 1 ? '#e2574a' : '#c8322a');
      px(ctx, q.x - 2.5, q.y + 3, 5, 0.75, '#fff0b8');
    }
    paintY(ctx, gx, gy, 1.95, 1, a - 1, 26, 30, (u, z) => (u % 12 > 1.4 && u % 12 < 4.6 && u % 1.6 < 1.2 && z < 29.6 && z > 26.2 + (h2(Math.floor(u / 1.6), 3) % 3) * 0.6 ? (z % 1 < 0.4 && u % 1.6 > 0.25 && u % 1.6 < 1 ? '#a3adb3' : Math.floor(u / 1.6) % 3 ? '#fdfaf0' : '#ffe9a8') : null));
  });
}

// ---------------------------------------------------------------- cinema

/** Cinema screen between velvet curtains; v picks the film: a desert ride, a space chase or a night city. */
function cinemaScreen(it: IsoItem): Sprite {
  const a = it.a;
  const v = Number(it.p.v ?? 0) % 3;
  const W = (a - 12) * 2;
  const H = 46;
  const film = (f: number) => canvas(W, H, (c) => {
    const S = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    if (v === 0) {
      ['#38305e', '#5e3f72', '#96506f', '#cf6a5a', '#eb8f52', '#f7b95c'].forEach((k, n) => S(0, n * 5, W, 6, k));
      for (let y = -9; y <= 9; y++) { const w = Math.sqrt(81 - y * y); S(W * 0.66 - w, 21 + y, w * 2, 1, y < 0 ? '#fff1b8' : '#ffd98a'); }
      for (let x = 0; x < W; x++) { const m = 8 + Math.sin((x + 20) * 0.045) * 5 + (h2(x >> 3, 2) % 4); S(x, 32 - m, 1, m, '#6b3f4f'); }
      S(0, 30, W, 16, '#a85a3a');
      for (let x = 0; x < W; x++) S(x, 33 + Math.sin(x * 0.05 + 1) * 2, 1, 14, (x + f * 5) % 23 < 2 ? '#7a3c28' : '#8f4a30');
      for (const [cx, h] of [[24, 15], [132, 11]]) { const x = (cx - f * 6 + W) % W; S(x, 36 - h, 3, h, '#3f4a34'); S(x - 4, 36 - h + 4, 2, 5, '#3f4a34'); S(x - 4, 36 - h + 8, 5, 2, '#3f4a34'); S(x + 5, 36 - h + 2, 2, 5, '#3f4a34'); S(x + 2, 36 - h + 6, 5, 2, '#3f4a34'); }
      const x = W * 0.38, y = 27 + (f % 2);
      S(x, y, 13, 5, '#2b1a18'); S(x + 12, y - 4, 4, 6, '#2b1a18'); S(x + 14, y - 5, 5, 3, '#2b1a18'); S(x - 3, y, 3, 6, '#2b1a18');
      for (const [l, o] of [[1, f % 2 ? -3 : 1], [4, f % 2 ? 1 : -2], [9, f % 2 ? 3 : 0], [12, f % 2 ? 0 : 3]]) S(x + l + o, y + 5, 2, 6, '#2b1a18');
      S(x + 5, y - 8, 4, 8, '#4a2430'); S(x + 5, y - 11, 4, 3, '#d99a6a'); S(x + 3, y - 12, 8, 1, '#2b1a18'); S(x + 5, y - 14, 4, 2, '#2b1a18');
      for (let k = 0; k < 6; k++) S(x - 6 - k * 4, y + 9 - (h2(k, f) % 4), 4, 2, '#d99a6a');
    } else if (v === 1) {
      S(0, 0, W, H, '#0a0d22');
      for (let k = 0; k < 90; k++) S((h2(k, 1) % W + W - f * (1 + (k % 3)) * 2) % W, h2(k, 2) % H, 1 + (k % 3), 1, k % 4 ? '#8fa0d8' : '#ffffff');
      for (let y = -20; y <= 20; y++) { const w = Math.sqrt(400 - y * y); for (let x = -w; x < w; x++) S(W * 0.8 + x, 34 + y, 1, 1, x + y * 0.8 > 11 ? '#3a1e44' : Math.floor((y + Math.sin(x * 0.2) * 2) / 4) % 2 ? '#c8644a' : '#e08a5a'); }
      const x = W * 0.3 + f * 3, y = 19 + (f % 2);
      S(x - 14, y, 28, 5, '#cfd8dc'); S(x + 14, y + 1, 7, 3, '#eef2f4'); S(x - 8, y - 3, 14, 3, '#9aa5ab'); S(x + 2, y - 2, 5, 2, '#6fd3f2');
      S(x - 16, y - 7, 6, 17, '#7d888f'); S(x - 8, y + 5, 16, 3, '#6b767d'); S(x - 26 - (f % 2) * 4, y + 1, 11 + (f % 2) * 4, 3, '#5fc8ff'); S(x - 20, y + 2, 4, 1, '#ffffff');
      for (let k = 0; k < 3; k++) S(x + 30 + ((k * 22 + f * 9) % 66), y + 2, 9, 1, '#ff5b6a');
    } else {
      ['#141a3a', '#1c2450', '#2b2f66', '#48407c'].forEach((k, n) => S(0, n * 9, W, 12, k));
      for (let y = -6; y <= 6; y++) { const w = Math.sqrt(36 - y * y); S(W * 0.2 - w, 10 + y, w * 2, 1, '#f7efcf'); }
      for (let k = 0; k < 22; k++) {
        const h = 14 + (h2(k, 4) % 20), x = k * (W / 22);
        S(x, 40 - h, W / 22 + 1, h, k % 2 ? '#151831' : '#1d2142');
        for (let yy = 42 - h; yy < 38; yy += 3) for (let xx = 1; xx < 7; xx += 2) if (h2(k * 9 + xx, yy, 5 + (f >> 1)) % 3 === 0) S(x + xx, yy, 1, 1, '#ffd98a');
      }
      S(0, 38, W, 8, '#23263a');
      for (let x = 0; x < W; x += 12) S(x, 43, 6, 1, '#f2d489');
      for (const [o, d, col] of [[20, 1, '#d8432e'], [90, -1, '#f0b429']] as const) { const x = (o + d * f * 8 + W) % W; S(x, 38, 13, 3, col); S(x + 3, 36, 7, 2, '#9fd3e8'); S(x + 1, 41, 3, 2, '#0a0d14'); S(x + 9, 41, 3, 2, '#0a0d14'); S(d > 0 ? x + 13 : x - 5, 39, 5, 1, '#fff6d5'); }
      const x = W * 0.56;
      S(x, 26, 5, 12, '#7a2438'); S(x + 1, 21, 4, 5, '#e8b48e'); S(x, 20, 5, 2, '#3a2418'); S(x - 1, 21, 2, 7, '#3a2418');
      S(x + 7, 25, 6, 13, '#23283c'); S(x + 7, 19, 4, 5, '#d9a077'); S(x + 7, 18, 5, 2, '#14171a'); S(x + 4, 28, 4, 2, '#23283c');
    }
    S(0, 0, W, 2, '#05060a');
    S(0, H - 2, W, 2, '#05060a');
  });
  const red = '#8e2430';
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, a, 6, 8, mat('#3a2a26', 1.2));
    wide(ctx, gx, gy, 0.5, 0.5, 8, a - 1, 5, (_, w) => (w % 1.5 < 0.5 ? '#31231f' : null));
    paintY(ctx, gx, gy, 6, 0, a, 0, 8, (u, z) => (z > 7 ? '#c9954a' : u % 6 < 0.3 ? '#1c1412' : z < 1.5 && u % 3 < 0.5 ? '#ffd98a' : null)); // footlights
    paintY(ctx, gx, gy, 3, 0, a, 8, 64, (u, z) => {
      const fold = Math.sin(u * 2.6) + Math.sin(u * 5.3 + 1) * 0.4;
      const velvet = (f: number) => shade(red, f * (fold > 0.8 ? 1.25 : fold > 0.1 ? 1 : fold > -0.7 ? 0.78 : 0.56));
      const side = Math.min(u, a - u);
      const drop = 58.5 - Math.abs(Math.sin((u / a) * Math.PI * 7)) * 4.5;
      if (z > drop) return z < drop + 1.2 ? '#d9ae52' : velvet(1.05); // swagged valance
      if (side < 5.4 + Math.max(0, (z - 40) / 20)) return Math.abs(z - 24) < 0.8 ? '#d9ae52' : velvet(z < 12 ? 0.8 : 0.95);
      return side < 6 || z < 10.5 || z > 57.5 ? '#0b0c10' : '#14161c';
    });
  };
  return prop(a, 6, (ctx, gx, gy, f) => {
    const q = P(gx, gy, 6, 3, 57);
    shearOnto(ctx, film(f), q.x, q.y, 'x');
    paintY(ctx, gx, gy, 6, 3, a - 3, 8, 8.5, () => 'rgba(255,240,210,0.35)');
  }, { frames: 4, fps: 1.5, outlined: false, base });
}
/** Folding cinema seat seen from behind: plush shell, wooden arms with a cup in the holder. */
const cinemaSeat = (): Sprite => prop(8, 8, (ctx, gx, gy) => {
  const red = '#b3303a';
  for (const i of [0, 7]) {
    B(ctx, gx, gy, i, 1.5, 0, 1, 5.5, 1, '#23282c');
    B(ctx, gx, gy, i + 0.2, 3, 1, 0.6, 3, 9, mat('#3a4248'));
  }
  cushion(ctx, gx, gy, 1, 0.75, 4, 6, 5.5, 3.5, red);
  B(ctx, gx, gy, 0, 1, 10, 1, 6, 1, mat('#7a4e30', 1.25));
  cushion(ctx, gx, gy, 0.75, 6, 4, 6.5, 1.75, 14.5, red);
  paintY(ctx, gx, gy, 7.75, 0.75, 7.25, 4, 17.5, (u, z) => {
    const e = Math.min(u - 0.75, 7.25 - u, (z - 4) / 2, (17.5 - z) / 2);
    if (e < 0.3) return '#4a1820';
    if (z > 13.6 && z < 15.4 && u > 3.2 && u < 4.8) return u > 3.6 && u < 4.4 && z > 14 && z < 15 ? '#4a3416' : '#d9ae52'; // seat number
    return Math.abs(((u - 0.75) % 1.6) - 0.8) < 0.13 && z < 12.5 ? '#5e1f28' : null;
  });
  B(ctx, gx, gy, 7, 1, 10, 1, 6, 1, mat('#7a4e30', 1.25));
  drum3(ctx, gx, gy, 7.5, 1.8, 11, 0.6, 2.5, '#d8432e', (_, z) => (z > 1.8 ? '#ffffff' : null), undefined, '#4a2418');
});
/** Popcorn wagon: glazed cabinet with the kettle tipping over a heap of corn, striped roof, tubs in front. */
const popcornStand = (): Sprite => prop(12, 10, (ctx, gx, gy) => {
  const red = '#c22f2b';
  const cream = '#fbf3e0';
  const gold = '#d9ae52';
  B(ctx, gx, gy, 0.4, 0.4, 0, 11.2, 9.2, 2, '#23282c');
  B(ctx, gx, gy, 0, 0, 2, 12, 10, 12, mat(red));
  paintY(ctx, gx, gy, 10, 0, 12, 2, 14, (u, z) => (z > 13 || z < 3 ? shade(gold, 0.8) : u % 3 < 1.5 ? shade(red, 0.76) : shade(cream, 0.84)));
  paintX(ctx, gx, gy, 12, 0, 10, 2, 14, (u, z) => (z > 13 || z < 3 ? gold : (u + 0.75) % 3 < 1.5 ? shade(red, 0.96) : cream));
  wheelY(ctx, gx, gy, 2.8, 10.6, 4, 0.6, gold, 8);
  B(ctx, gx, gy, 0.6, 0.6, 14, 10.8, 8.8, 0.75, mat('#c3ccd1'));
  // kettle on its rod, then the heap
  const k = P(gx, gy, 6, 4, 25);
  rod(ctx, { x: k.x, y: k.y - 5 }, k, 0.75, '#8b969d');
  ball(ctx, k.x, k.y + 1, 4, 3, '#c9d2d6');
  px(ctx, k.x - 4, k.y - 0.5, 8, 0.75, '#8b969d');
  for (let n = 0; n < 150; n++) {
    const hv = h2(n, 1);
    const u = 1.4 + (hv % 92) / 10;
    const w = 1.4 + ((hv >>> 8) % 72) / 10;
    const q = P(gx, gy, u, w, 15 + ((hv >>> 16) % 10) / 10 * 5.5 * Math.sin(((u - 1) / 10) * Math.PI) * Math.sin(((w - 1) / 8) * Math.PI));
    px(ctx, q.x - 1, q.y - 1, 1.5, 1.5, n % 5 === 0 ? '#f2cf74' : n % 3 ? '#fff8e2' : '#f7e4ae');
    if (n % 2) px(ctx, q.x, q.y - 1.5, 1, 1, '#ffffff');
  }
  for (const [i, j] of [[0.5, 9], [11, 0.5], [11, 9]]) B(ctx, gx, gy, i, j, 14.5, 0.5, 0.5, 14, mat(gold));
  const glass = (u: number, z: number) => (Math.abs(((u + z * 0.35) % 8) - 3) < 0.4 ? 'rgba(255,255,255,0.5)' : z > 26 ? 'rgba(255,214,120,0.35)' : 'rgba(255,240,200,0.12)');
  paintY(ctx, gx, gy, 9.5, 0.9, 11, 15, 28.5, glass);
  paintX(ctx, gx, gy, 11.5, 0.9, 9, 15, 28.5, glass);
  B(ctx, gx, gy, 0, 0, 28.5, 12, 10, 5, mat(red));
  faceLabel(ctx, gx, gy, 'y', 0, 10, 34, 12, [tr('MISIR', 'CORN'), 'POP'], '#fff3c9', shade(red, 0.74));
  faceLabel(ctx, gx, gy, 'x', 12, 0, 34, 10, 'POP', '#fff3c9', red);
  B(ctx, gx, gy, -0.4, -0.4, 34, 12.8, 10.8, 0.75, mat(gold));
  B(ctx, gx, gy, 1, 1, 34.75, 10, 8, 2, mat(red, 1.2));
  // filled tubs on the ledge
  B(ctx, gx, gy, 3, 10, 13, 8, 2, 0.75, mat(gold));
  for (const i of [5, 7.4, 9.8]) {
    lathe(ctx, gx, gy, i, 10.9, 13.75, 4, (z) => 0.6 + z * 0.1, cream, (az) => ((az * 14) % 1 < 0.5 ? red : null));
    const q = P(gx, gy, i, 10.9, 18);
    for (let n = 0; n < 5; n++) px(ctx, q.x - 2 + n * 0.8, q.y - 1 - (n % 2) * 0.8, 1.25, 1.25, n % 2 ? '#fff8e2' : '#f2cf74');
  }
});

// ---------------------------------------------------------------- club

/** DJ desk: two media players round a mixer, a laptop, headphones and an LED-panel front. */
const djBooth = (): Sprite => {
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 30, 10, 15, mat('#2b3035', 1.2));
    B(ctx, gx, gy, -0.3, -0.3, 15, 30.6, 10.6, 1, mat('#4a545a', 1.2));
    paintX(ctx, gx, gy, 30, 1, 9, 2, 13, (u, z) => ((Math.floor(u * 4) + Math.floor(z * 2)) % 2 ? '#1c2024' : null));
    for (const i of [2.5, 19.5]) {
      B(ctx, gx, gy, i, 1.4, 16, 8, 7.4, 1.5, mat('#3a4248', 1.15));
      drum3(ctx, gx, gy, i + 3.4, 5.4, 17.5, 2.6, 0.75, '#1a1e22', undefined, undefined, '#2b3136');
      top(ctx, gx, gy, i + 0.6, 2.8, 18.25, 5.6, 5.4, (u, w) => { const d = Math.hypot(u - 2.8, w - 2.6); return d < 0.9 ? '#cfd8dc' : Math.abs(d - 1.7) < 0.12 ? '#4a545a' : null; });
      top(ctx, gx, gy, i + 0.8, 1.7, 17.5, 4, 1, (u) => (u % 0.6 < 0.4 ? '#58b0e8' : '#14181c'));
      for (let k = 0; k < 4; k++) top(ctx, gx, gy, i + 6.8, 3 + k * 1.3, 17.75, 0.7, 0.7, () => pick(['#44d07a', '#f0b429', '#e2574a', '#58b0e8'], k));
    }
    B(ctx, gx, gy, 11, 1.4, 16, 8, 7.4, 2, mat('#23282c', 1.3));
    top(ctx, gx, gy, 11.4, 1.8, 18, 7.2, 6.6, (u, w) => {
      const x = u % 1.8;
      if (w < 3.6) return Math.hypot(x - 0.9, (w % 1.2) - 0.6) < 0.38 ? ((Math.floor(u / 1.8) + Math.floor(w / 1.2)) % 3 ? '#9aa5ab' : '#e2574a') : null;
      return Math.abs(x - 0.9) < 0.12 ? '#0f1214' : Math.abs(w - 4.6 - (Math.floor(u / 1.8) % 3) * 0.5) < 0.22 && x > 0.4 && x < 1.4 ? '#eef2f4' : null;
    });
    // headphones left on the edge
    const q = P(gx, gy, 28.6, 8, 16);
    for (let t = 0; t <= Math.PI; t += 0.1) px(ctx, q.x + Math.cos(t) * 2.5, q.y - 1 - Math.sin(t) * 3, 0.75, 0.75, '#cfd8dc');
    for (const s of [-2.5, 2.5]) ball(ctx, q.x + s, q.y - 0.5, 1.2, 1.5, '#e2574a');
  };
  return prop(30, 10, (ctx, gx, gy, f) => {
    // LED wall: bars that jump with the music
    paintY(ctx, gx, gy, 10, 1, 29, 2, 14, (u, z) => {
      const cu = Math.floor((u - 1) * 1.5);
      const cz = Math.floor((z - 2) / 1.2);
      if (((u - 1) * 1.5) % 1 > 0.72 || (z - 2) % 1.2 > 0.85) return '#0d0f13';
      const lit = 2 + (h2(cu, f, 3) % 8);
      return cz < lit ? pick(PARTY, (cu >> 2) + (cz > 6 ? 2 : 0)) : '#1c2129';
    });
    for (const i of [2.5, 19.5]) {
      const c = P(gx, gy, i + 3.4, 5.4, 18.25);
      const an = (f / 4) * Math.PI * 2;
      rod(ctx, { x: c.x + Math.cos(an) * 2, y: c.y + Math.sin(an) }, { x: c.x + Math.cos(an) * 4.4, y: c.y + Math.sin(an) * 2.2 }, 0.75, '#ffffff');
    }
    top(ctx, gx, gy, 11.6, 7.2, 18.2, 6.8, 0.8, (u) => (u % 0.7 < 0.45 && u < 2 + (h2(f, 7) % 5) ? (u > 5 ? '#ff5b45' : '#6dffa0') : null));
  }, { frames: 4, fps: 4, base });
};
/** Glass dance floor: panels lit from below, brightest in the middle, steel joints between them. */
function danceFloor(it: IsoItem): Sprite {
  const { a, b } = it;
  return prop(a, b, (ctx, gx, gy, f) => {
    B(ctx, gx, gy, 0, 0, 0, a, b, 1, { top: '#14171c', left: '#4a545a', right: '#6b767d', edge: false });
    const tone = new Map<number, string | null>();
    for (let x = 0; x < a / 8; x++) for (let y = 0; y < b / 8; y++) tone.set(x * 99 + y, h2(x, y, f) % 3 === 0 ? pick(PARTY, x + y + f) : null);
    wide(ctx, gx, gy, 0, 0, 1, a, b, (u, w) => {
      const x = u % 8;
      const y = w % 8;
      if (x < 0.5 || y < 0.5) return x < 0.5 && y < 0.5 ? '#8b969d' : '#39424a';
      const c = tone.get(Math.floor(u / 8) * 99 + Math.floor(w / 8));
      const d = Math.max(Math.abs(x - 4.25), Math.abs(y - 4.25));
      const shine = Math.abs(x + y - 5.5) < 0.6 || Math.abs(x + y - 7.2) < 0.3;
      if (!c) return shine ? '#343c46' : d > 3.2 ? '#1c2129' : '#252c35';
      return d < 1.3 ? shade(c, 1.75) : d < 2.3 ? shade(c, 1.4) : d < 3.2 ? (shine ? shade(c, 1.35) : c) : shade(c, 0.78);
    });
  }, { frames: 4, fps: 3, outlined: false });
}
/** Mirror ball on its cable, facets glittering, throwing spots of light. */
const discoBall = (): Sprite => prop(4, 4, (ctx, gx, gy, f) => {
  const c = P(gx, gy, 2, 2, 70);
  px(ctx, c.x - 0.25, c.y - 45, 0.5, 38, '#8b969d');
  px(ctx, c.x - 1.5, c.y - 9.5, 3, 2, '#59636a');
  for (let k = 0; k < 8; k++) {
    // beams fading out towards their spot on the floor
    const an = (k / 8) * Math.PI * 2 + f * 0.196;
    const e = { x: c.x + Math.cos(an) * 14, y: c.y + 40 + Math.sin(an) * 7 };
    for (let t = 0.2; t < 1; t += 0.012) px(ctx, c.x + (e.x - c.x) * t, c.y + (e.y - c.y) * t, 1, 1, pick(PARTY, k) + (t < 0.6 ? '38' : '1c'));
    for (let y = -1.5; y < 1.5; y += FINE) { const w = 3 * Math.sqrt(1 - (y / 1.5) ** 2); px(ctx, e.x - w, e.y + y, w * 2, FINE, pick(PARTY, k) + 'b0'); }
  }
  const R = 7;
  for (let y = -R; y < R; y += FINE) for (let x = -R; x < R; x += FINE) {
    const n = (x + 0.25) ** 2 + (y + 0.25) ** 2;
    if (n > R * R) continue;
    const lat = Math.asin((y + 0.25) / R) * 5.2;
    const w = Math.sqrt(Math.max(0.01, R * R - y * y));
    const lon = Math.asin(Math.max(-1, Math.min(1, (x + 0.25) / w))) * 5.2 + f * 0.5;
    if (((lat % 1) + 1) % 1 < 0.14 || ((lon % 1) + 1) % 1 < 0.14) { px(ctx, c.x + x, c.y + y, FINE, FINE, '#4f5a63'); continue; }
    const hv = h2(Math.floor(lat), Math.floor(lon) + 40, f);
    const l = (x - y) / R;
    px(ctx, c.x + x, c.y + y, FINE, FINE, hv % 9 === 0 ? '#ffffff' : hv % 7 === 0 ? pick(PARTY, hv >> 4) : shade('#b9c6d0', l > 0.7 ? 1.4 : l > 0 ? 1.1 : l > -0.7 ? 0.8 : 0.58));
  }
  for (const [x, y] of [[-3, -4], [4, -1]]) if ((x + f) % 2) { px(ctx, c.x + x - 1.5, c.y + y, 3.5, 0.5, '#ffffff'); px(ctx, c.x + x, c.y + y - 1.5, 0.5, 3.5, '#ffffff'); }
}, { frames: 4, fps: 4, outlined: false });

/** Bar: panelled front with a brass foot rail and a light strip, polished top, taps, bottles, drinks.
 *  u runs along the bar, w from the barman's side to the guests; the rooms lay it along X. */
function barCounter(it: IsoItem): Sprite {
  const { a, b } = it;
  const wood = '#5d3a2a';
  const alongY = b > a;
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  const f = alongY ? 0.95 : 0.8;
  return prop(a, b, (ctx, gx, gy) => {
    const S = (u: number, w: number, z: number, l: number, d: number, h: number, st: Parameters<typeof B>[9]) => (alongY ? B(ctx, gx, gy, w, u, z, d, l, h, st) : B(ctx, gx, gy, u, w, z, l, d, h, st));
    const at = (u: number, w: number, z: number) => (alongY ? P(gx, gy, w, u, z) : P(gx, gy, u, w, z));
    const D = (u: number, w: number, z: number, r: number, h: number, c: string, fn: Parameters<typeof drum3>[9], lid: string) => drum3(ctx, gx, gy, alongY ? w : u, alongY ? u : w, z, r, h, c, fn, undefined, lid);
    S(0.3, 0.3, 0, len - 0.6, dep - 0.8, 1.5, '#1a1210');
    S(0.3, 0.3, 1.5, len - 0.6, dep - 1, 13, mat(wood));
    const panels = (L: number, n: number, k: number, strip: boolean) => (u: number, z: number) => {
      const pw = L / n;
      const x = (u - 0.3) % pw;
      const e = Math.min(x, pw - x, (z - 1.5) / 1.6, (12.2 - z) / 1.6);
      if (z > 13.2) return strip ? '#5df2ea' : shade(wood, k * 1.2);
      if (z > 12.2) return shade(wood, 1.4 * k);
      return e < 0.3 ? shade(wood, 0.5 * k) : e > 0.9 && e < 1.25 ? shade(wood, (x < pw / 2 ? 0.62 : 1.3) * k) : h2(Math.floor(u * 3), Math.floor(z / 4), 2) % 6 === 0 ? shade(wood, 0.86 * k) : null;
    };
    front(ctx, gx, gy, alongY, dep - 0.7, 0.3, len - 0.3, 1.5, 14.5, panels(len - 0.6, 5, f, true));
    front(ctx, gx, gy, !alongY, len - 0.3, 0.3, dep - 0.7, 1.5, 14.5, panels(dep - 1, 1, alongY ? 0.8 : 0.95, false));
    for (let u = 2; u < len; u += 6.5) S(u, dep - 0.7, 3, 0.5, 1, 0.75, '#a87f36');
    S(0.4, dep + 0.1, 3, len - 0.8, 0.6, 0.8, mat('#c99a44', 1.3));
    S(0, 0, 14.5, len, dep, 1.5, mat('#74492f', 1.2));
    const g = grain('#7f5236', 5, 3.2);
    wide(ctx, gx, gy, 0.4, 0.4, 16, a - 0.8, b - 0.8, (x, y) => {
      const [u, w] = alongY ? [y, x] : [x, y];
      return Math.abs(w - dep * 0.66) < 0.4 ? shade(g(u, w), 1.25) : g(u, w);
    });
    // bottles along the barman's side, beer tower, glasses, a bowl of nuts
    const LIQ = ['#2f7a4a', '#8a3a1e', '#d9a23a', '#6a2f80', '#dfeaf0', '#2f5f9a', '#a8322a'];
    for (let k = 0, u = 2; u < len - 12; k++, u += 1.9) {
      const w = 1.8 + (k % 2) * 0.5;
      bottle(ctx, gx, gy, alongY ? w : u, alongY ? u : w, 16, 9 + (h2(k, 5) % 3), pick(LIQ, h2(k, 7)), pick(['#f2ead8', '#23282c', '#d9ae52'], k));
    }
    const t = len - 8;
    D(t, 3.4, 16, 0.8, 8, '#cdd6da', (_, z) => (z > 5 && z < 6 ? '#8b969d' : null), '#f4f6f7');
    S(t - 2.4, 2.8, 23, 4.8, 1.2, 1.75, mat('#cdd6da', 1.2));
    for (let k = 0; k < 3; k++) {
      S(t - 2 + k * 1.7, 4, 22.6, 0.4, 1.2, 0.6, '#8b969d');
      S(t - 2.1 + k * 1.7, 3.2, 24.75, 0.6, 0.6, 3, mat(pick(['#c22f2b', '#2f7a4a', '#d9ae52'], k)));
    }
    const W = dep - 2.2;
    const beer = (u: number, w: number) => D(u, w, 16, 0.75, 4.5, '#e8a52e', (_, z) => (z > 3.4 ? '#fff8e6' : null), '#ffffff');
    beer(9, W);
    beer(t + 0.6, W - 0.4);
    for (const [u, c] of [[4, '#e2574a'], [14, '#58c8b0']] as const) {
      // cocktail glass: foot, stem, cone, lime
      const q = at(u, W, 16);
      px(ctx, q.x - 1.5, q.y - 0.5, 3, 0.75, '#dfeaf0');
      px(ctx, q.x - 0.25, q.y - 3.5, 0.5, 3, '#dfeaf0');
      for (let k = 0; k < 3; k += 0.5) px(ctx, q.x - 0.5 - k * 0.9, q.y - 4 - k, 1 + k * 1.8, 0.5, k > 2 ? '#eef6fa' : c);
      ball(ctx, q.x + 2.6, q.y - 6.6, 1, 1, '#8fcf5a');
    }
    D(len - 3, W, 16, 1.2, 1.25, '#3a4248', undefined, '#c98a45');
  });
}

// ---------------------------------------------------------------- pool

/** Swimming pool: stone coping, mosaic at the waterline, lane lines wavering under rippling water. */
function pool(it: IsoItem): Sprite {
  const { a, b } = it;
  const rim = 3;
  return prop(a, b, (ctx, gx, gy, f) => {
    const ph = (f / 4) * Math.PI * 2;
    wide(ctx, gx, gy, rim, rim, 0, a - 2 * rim, b - 2 * rim, (u, w) => {
      const x = u + Math.sin(w * 0.55 + ph) * 0.7;
      const y = w + Math.sin(u * 0.5 - ph) * 0.7;
      const deep = u / a; // it deepens towards the ladder end
      const net = Math.abs(Math.sin(x * 0.42 + Math.sin(y * 0.31 + ph) * 1.3)) + Math.abs(Math.sin(y * 0.47 + Math.sin(x * 0.27 - ph) * 1.4));
      if (net < 0.2) return '#c9f4fb';
      if (net < 0.36) return shade('#6fd3ec', 1.05 - deep * 0.1);
      const lane = Math.abs(((y + 4) % 15) - 7.5) < 0.9 && u > 4 && u < a - 11;
      const c = lane ? '#1d6f9f' : Math.floor(x * 0.5) + Math.floor(y * 0.5) & 1 ? '#35add8' : '#3bb4de';
      const edge = Math.min(u, w);
      return shade(c, edge < 1 ? 0.62 : edge < 2.4 ? 0.8 : 1.02 - deep * 0.24);
    });
  }, { frames: 4, fps: 3, outlined: false, base: (ctx, gx, gy) => {
    wide(ctx, gx, gy, 0, 0, 1, a, b, (u, w) => {
      const e = Math.min(u, w, a - 0.5 - u, b - 0.5 - w);
      if (e >= rim) return null;
      const along = Math.min(w, b - 0.5 - w) < Math.min(u, a - 0.5 - u) ? u : w;
      if (e >= rim - 0.5) return '#ffffff';
      if (along % 6 < 0.5 || e < 0.5) return '#c3c0b6';
      return h2(Math.floor(along / 6), Math.floor(e * 2 + along * 2), 3) % 7 === 0 ? '#ddd9ce' : shade('#ebe7dc', 0.97 + (h2(Math.floor(along / 6), 4) % 4) * 0.012);
    });
    paintY(ctx, gx, gy, b, 0, a, 0, 1, () => '#a9a598');
    paintX(ctx, gx, gy, a, 0, b, 0, 1, () => '#c9c5b9');
    // blue mosaic on the two far walls, just above the water
    paintY(ctx, gx, gy, rim, rim, a - rim, 0, 1, (u) => ((u * 2) % 2 < 1 ? '#1f5fa0' : '#5fb0de'));
    paintX(ctx, gx, gy, rim, rim, b - rim, 0, 1, (u) => ((u * 2) % 2 < 1 ? '#2a6fb0' : '#7cc4ea'));
    // ladder: two chrome hoops over the edge
    for (const i of [a - 9, a - 5]) for (let t = 0; t <= Math.PI; t += 0.04) {
      const q = P(gx, gy, i, 2.6 - Math.cos(t) * 1.9, 1 + Math.sin(t) * 11);
      px(ctx, q.x - 0.5, q.y, 1.25, 1.25, t > 1.2 && t < 2 ? '#ffffff' : t > 2.6 ? '#8b969d' : '#c3ccd1');
    }
    for (const z of [2.5, 5.5]) rod(ctx, P(gx, gy, a - 9, 4.4, z), P(gx, gy, a - 5, 4.4, z), 1, '#aab4ba');
  } });
}
/** Inflatable ring bobbing on the water. */
function poolFloat(it: IsoItem): Sprite {
  const col = String(it.p.c ?? '#fd79a8');
  return prop(8, 8, (ctx, gx, gy, f) => {
    const c = P(gx, gy, 4, 4, 1 + (f % 2));
    for (let y = -6; y < 5; y += FINE) for (let x = -9; x < 9; x += FINE) {
      const Y = y * 2;
      const d = (Math.hypot(x, Y) - 5.9) / 2.8;
      if (Math.abs(d) > 1) continue;
      const an = Math.atan2(Y, x);
      const l = Math.sqrt(1 - d * d) * 0.7 - (d * Y) / 14 + (d * x) / 22;
      const c1 = ((an / (2 * Math.PI)) * 8 + 8) % 2 < 1 ? col : '#fbfbfa';
      px(ctx, c.x + x, c.y + y - Math.sqrt(1 - d * d) * 1.4, FINE, 1, shade(c1, l > 0.78 ? 1.35 : l > 0.52 ? 1.08 : l > 0.25 ? 0.92 : 0.72));
    }
    px(ctx, c.x + 3, c.y - 5, 2, 0.5, '#ffffff');
  }, { frames: 2, fps: 1.5 });
}

// ---------------------------------------------------------------- billiards / poker

/** Billiard table: turned legs, rails with sights, six pockets, a racked triangle, cue, lamp above. */
function poolTable(it: IsoItem): Sprite {
  const felt = String(it.p.c ?? '#1e7a4a');
  const wood = '#5f3a22';
  return prop(30, 16, (ctx, gx, gy) => {
    top(ctx, gx, gy, 1, 1, 0, 28, 14, () => 'rgba(20,16,20,0.35)');
    for (const [i, j] of [[3, 3], [27, 3], [3, 13], [27, 13]]) lathe(ctx, gx, gy, i, j, 0, 10, (z) => (z < 1.5 ? 1.2 : z < 3 ? 0.8 : z < 8 ? 0.9 + Math.sin((z - 3) * 0.63) * 0.5 : 1.3), wood);
    B(ctx, gx, gy, 0.8, 0.8, 9, 28.4, 14.4, 3, mat(shade(wood, 0.8)));
    B(ctx, gx, gy, 0, 0, 12, 30, 16, 3, mat(wood, 1.2));
    paintY(ctx, gx, gy, 16, 0, 30, 12, 15, (u, z) => (z < 12.6 || z > 14.5 ? shade(wood, 0.95) : h2(Math.floor(u / 3), Math.floor(z * 2), 4) % 4 === 0 ? shade(wood, 0.62) : null));
    const pockets = [[1.7, 1.7], [15, 1.3], [28.3, 1.7], [1.7, 14.3], [15, 14.7], [28.3, 14.3]];
    top(ctx, gx, gy, 0, 0, 15, 30, 16, (u, w) => {
      for (const [i, j] of pockets) { const d = Math.hypot(u - i, w - j); if (d < 1.35) return d < 1 ? '#0b0d0f' : '#8b7340'; }
      const e = Math.min(u, w, 30 - u, 16 - w);
      if (e < 1.7) {
        // sights inlaid in the rail
        const along = Math.min(w, 16 - w) < 1.7 ? u : w;
        return Math.abs(e - 0.9) < 0.18 && Math.abs(((along + 0.05) % 3.3) - 1.6) < 0.2 ? '#f2e8cf' : h2(Math.floor(along / 2), Math.floor(e * 3), 6) % 5 === 0 ? shade(wood, 1.1) : shade(wood, 1.22);
      }
      if (e < 2.4) return shade(felt, w < 3 || u < 3 ? 0.68 : 1.22); // cushions: far ones in shade, near ones lit
      if (Math.abs(u - 8) < 0.13) return shade(felt, 1.3);
      return shade(felt, Math.hypot((u - 15) / 1.7, w - 8) < 5.4 ? 1.08 : h2(Math.floor(u * 4), Math.floor(w * 4), 7) % 9 === 0 ? 0.95 : 1);
    });
    const orb = (i: number, j: number, c: string, stripe = false) => {
      const q = P(gx, gy, i, j, 15);
      px(ctx, q.x - 1, q.y, 2.5, 0.5, shade(felt, 0.6));
      ball(ctx, q.x, q.y - 1.1, 1.25, 1.25, c, (_, ny) => (stripe && Math.abs(ny) > 0.55 ? '#fbf8ee' : null));
    };
    const C = ['#f0b92e', '#2a62b0', '#c8322a', '#5e2f7a', '#e2762a', '#2f7a4a', '#7a2a24', '#1c2024'];
    let n = 0;
    for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++, n++) orb(19.5 + r * 0.95, 8 + (k - r / 2) * 1.1, C[(n * 3) % 8], n % 2 === 1);
    orb(8, 7, '#fbf8ee');
    orb(12.6, 4.4, C[2]);
    orb(15.4, 12, C[5], true);
    rod(ctx, P(gx, gy, 5, 12.4, 16), P(gx, gy, 14, 9.6, 15.6), 0.75, '#dcb27a');
    rod(ctx, P(gx, gy, 2, 13.3, 16.2), P(gx, gy, 5, 12.4, 16), 1, '#3a2418');
    top(ctx, gx, gy, 24.4, 0.6, 15.5, 0.8, 0.8, () => '#3f8fd8'); // chalk
    // bar lamp with three glass shades
    rod(ctx, P(gx, gy, 9, 8, 52), P(gx, gy, 21, 8, 52), 1, '#d9ae52');
    for (const i of [9, 21]) { const q = P(gx, gy, i, 8, 52); px(ctx, q.x - 0.25, q.y - 24, 0.5, 24, '#8b7340'); }
    for (const i of [9.5, 15, 20.5]) {
      lathe(ctx, gx, gy, i, 8, 45, 6, (z) => 2.3 - z * 0.3, '#1f8a58', (_, z) => (z < 0.6 ? '#d9ae52' : null), '#d9ae52');
      const q = P(gx, gy, i, 8, 45);
      px(ctx, q.x - 4, q.y + 1.5, 8, 0.75, '#fff3c0');
    }
  });
}
/** Round poker table: padded rail, betting line, dealt hands, stacks of chips, the board in the middle. */
const pokerTable = (): Sprite => prop(24, 24, (ctx, gx, gy) => {
  const felt = '#1f7550';
  lathe(ctx, gx, gy, 12, 12, 0, 10, (z) => (z < 1.5 ? 5 : z < 3 ? 3.4 : 2.2 + (z > 7 ? (z - 7) * 0.8 : 0)), '#4a2c1c');
  drum3(ctx, gx, gy, 12, 12, 9.5, 11.6, 3, '#5f3a22', (_, z) => (z < 0.6 ? '#3a2214' : null), undefined, '#5f3a22');
  drum3(ctx, gx, gy, 12, 12, 12.5, 11.9, 1.5, '#33231c', undefined, undefined, '#4a3228');
  top(ctx, gx, gy, 0, 0, 14, 24, 24, (u, w) => {
    const d = Math.hypot(u - 12, w - 12);
    if (d > 11.7) return null;
    if (d > 9.6) return d > 11 ? '#3a271f' : d > 10.4 ? '#5d4032' : '#33231c'; // leather rail, lit along its crown
    const an = (Math.atan2(w - 12, u - 12) / (2 * Math.PI) + 1) % 1;
    if (d > 9.2) return shade(felt, 0.7);
    if (d > 8.2 && (an * 8 + 0.5) % 1 < 0.04) return '#d9ae52';
    if (Math.abs(d - 5.6) < 0.12) return '#e9d79a';
    return shade(felt, d < 5 ? 1.06 : h2(Math.floor(u * 4), Math.floor(w * 4), 8) % 9 === 0 ? 0.95 : 1);
  });
  // five cards on the board
  for (let k = 0; k < 5; k++) top(ctx, gx, gy, 7.8 + k * 1.75, 11, 14.5, 1.4, 2.1, (u, w) => (u > 0.4 && u < 1 && w > 0.6 && w < 1.4 ? (k % 2 ? '#1c2024' : '#c8322a') : '#fdfcf6'));
  const chips = (i: number, j: number, n: number, c: string) => {
    for (let k = 0; k < n; k++) drum3(ctx, gx, gy, i, j, 14 + k * 0.75, 0.75, 0.75, c, (az) => ((az * 8) % 1 < 0.35 ? '#f5f1e6' : null), undefined, shade(c, 1.2));
  };
  const C = ['#c8322a', '#2a62b0', '#23282c', '#2f8a50', '#e8b62a'];
  for (const [x, y, n] of [[12, 4.2, 0], [4.2, 12, 1], [19.8, 12, 2], [12, 19.8, 3]] as const) {
    const vert = n === 1 || n === 2;
    for (const s of [0, 1]) top(ctx, gx, gy, x - (vert ? 1 : 1.5) + (vert ? 0 : s * 1.6), y - (vert ? 1.5 : 1) + (vert ? s * 1.6 : 0), 14.5, vert ? 2 : 1.4, vert ? 1.4 : 2, (u, w) => (u < 0.2 || w < 0.2 || u > (vert ? 1.75 : 1.15) || w > (vert ? 1.15 : 1.75) ? '#fdfcf6' : (Math.floor(u * 4) + Math.floor(w * 4)) % 2 ? '#a82a34' : '#d8646a'));
    chips(x + (vert ? 0.2 : 3.2), y + (vert ? 3.2 : 0), 4 + n, C[n]);
    chips(x + (vert ? 0.2 : 4.9), y + (vert ? 4.8 : 0.1), 2 + (n % 3), C[(n + 2) % 5]);
  }
  chips(10.6, 15, 4, C[0]);
  chips(12.4, 15, 2, C[4]);
  chips(11.6, 16.2, 3, C[1]);
});

// ---------------------------------------------------------------- amusement park

/** Big wheel standing in the X-Z plane: twin rims, tension spokes, A-frames, closed cabins, bulbs. */
const ferrisWheel = (): Sprite => {
  const R = 41;
  const hub = 63;
  /** Point on the wheel: angle, radius (px of height), depth. */
  const on = (gx: number, gy: number, an: number, r: number, j: number) => P(gx, gy, 20 + (Math.cos(an) * r) / 2.45, j, hub + Math.sin(an) * r);
  const steel = '#d9e0e4';
  return prop(40, 14, (ctx, gx, gy, f) => {
    const turn = f * (Math.PI / 32);
    B(ctx, gx, gy, 0, 0, 0, 40, 14, 3, mat('#8b8478', 1.12));
    top(ctx, gx, gy, 0.5, 0.5, 3, 39, 13, (u, w) => (u % 4 < 0.25 || w % 4 < 0.25 ? '#857e72' : null));
    const frame = (j: number) => {
      const h = P(gx, gy, 20, j, hub);
      for (const i of [5, 35]) {
        rod(ctx, P(gx, gy, i, j, 3), h, 2, '#5f7f9c');
        rod(ctx, { x: P(gx, gy, i, j, 3).x + 0.75, y: P(gx, gy, i, j, 3).y }, { x: h.x + 0.75, y: h.y }, 0.5, '#a9c4da');
        B(ctx, gx, gy, i - 1.6, j - 1, 3, 3.2, 2, 2, mat('#59636a'));
      }
      rod(ctx, P(gx, gy, 11.5, j, 32), P(gx, gy, 28.5, j, 32), 1.25, '#5f7f9c');
    };
    const rim = (j: number, front: boolean) => {
      for (let k = 0; k < 16; k++) rod(ctx, on(gx, gy, (k / 16) * Math.PI * 2 + turn, 3, j), on(gx, gy, (k / 16) * Math.PI * 2 + turn, R, j), 0.5, front ? steel : '#9fabb3');
      for (const r of [R, R - 5]) for (let an = 0; an < Math.PI * 2; an += 0.006) {
        const q = on(gx, gy, an, r, j);
        px(ctx, q.x - 0.5, q.y - 0.5, r === R ? 1.5 : 1, r === R ? 1.5 : 1, front ? (r === R ? '#d8437f' : '#f2a7c4') : r === R ? '#8e2f58' : '#a8708a');
      }
      for (let k = 0; k < 48; k++) {
        const an = (k / 48) * Math.PI * 2 + turn;
        const s = Math.PI / 48;
        rod(ctx, on(gx, gy, an, k % 2 ? R : R - 5, j), on(gx, gy, an + s * 2, k % 2 ? R - 5 : R, j), 0.5, front ? '#f2a7c4' : '#a8708a');
        if (!front) continue;
        const q = on(gx, gy, an, R, j);
        px(ctx, q.x - 1, q.y - 1, 2, 2, (k + f) % 2 ? '#fff3b0' : '#ffc53d');
      }
    };
    frame(1.5);
    rim(4, false);
    for (let k = 0; k < 8; k++) {
      // cabins hang level whatever the wheel does
      const an = (k / 8) * Math.PI * 2 + turn;
      const c = PARTY[k % PARTY.length];
      const i = 20 + (Math.cos(an) * R) / 2.45;
      const z = hub + Math.sin(an) * R;
      rod(ctx, P(gx, gy, i, 4, z), P(gx, gy, i, 10, z), 1, '#8b969d');
      B(ctx, gx, gy, i - 2, 5, z - 12.5, 4, 4, 4.5, mat(shade(c, 0.95)));
      B(ctx, gx, gy, i - 1.8, 5.2, z - 8, 3.6, 3.6, 4.5, { top: '#cfe9f6', left: '#3f5a6e', right: '#8fc0d8', edge: false });
      for (const [di, dj] of [[-2, 8.6], [1.6, 8.6], [1.6, 5]]) B(ctx, gx, gy, i + di, dj, z - 8, 0.4, 0.4, 4.5, shade(c, 0.9));
      B(ctx, gx, gy, i - 2.3, 4.7, z - 3.5, 4.6, 4.6, 1, mat(c, 1.2));
      B(ctx, gx, gy, i - 1.2, 5.8, z - 2.5, 2.4, 2.4, 1.25, mat(c, 1.3));
    }
    rim(10, true);
    frame(12.5);
    const h = P(gx, gy, 20, 12.5, hub);
    ball(ctx, h.x, h.y, 4.5, 4.5, '#e8b62a', (nx, ny) => (nx * nx + ny * ny < 0.14 ? '#fff3c0' : Math.abs(((Math.atan2(ny, nx) / (2 * Math.PI)) * 8 + 8) % 1) < 0.16 ? '#c8322a' : null));
    // boarding deck with a fence and the ticket hut
    B(ctx, gx, gy, 15, 11, 3, 11, 3, 3, mat('#a8764a', 1.15));
    for (let i = 1; i < 14; i += 1.8) B(ctx, gx, gy, i, 13.4, 3, 0.4, 0.4, 6, '#f5f1e6');
    B(ctx, gx, gy, 1, 13.4, 8, 13.2, 0.4, 0.9, mat('#f5f1e6'));
  }, { frames: 8, fps: 1.5 });
};

/** Merry-go-round: panelled drum, galloping horses on brass poles, mirrors, a striped top full of bulbs. */
const carousel = (): Sprite => {
  const gold = '#d9ae52';
  const N = 6;
  const base: Draw = (ctx, gx, gy) => {
    drum3(ctx, gx, gy, 17, 17, 0, 16.4, 1.5, '#5a4a48');
    drum3(ctx, gx, gy, 17, 17, 1.5, 15.8, 4, '#b8323a', (az, z) => (z > 3.2 || z < 0.6 ? gold : (az * 32) % 1 < 0.08 ? gold : Math.abs(((az * 32) % 1) - 0.54) * 5 + Math.abs(z - 2) < 1.1 ? '#fff3d6' : null), undefined, '#d9b98a');
    wide(ctx, gx, gy, 1, 1, 5.5, 32, 32, (u, w) => {
      const d = Math.hypot(u - 16, w - 16);
      return d > 15.6 ? null : d > 15 ? gold : d % 2.5 < 0.4 ? '#a8794a' : (Math.atan2(w - 16, u - 16) * 9 + 60) % 1 < 0.05 ? '#a8794a' : '#c8965f';
    });
  };
  const horse = (ctx: C2, x: number, y: number, dir: number, stride: number) => {
    const w = '#f7f2e8';
    const s = (dx: number, dy: number, ww: number, hh: number, c: string) => px(ctx, dir > 0 ? x + dx : x - dx - ww, y + dy, ww, hh, c);
    for (const [lx, k] of [[-4, 1], [-2.5, -1], [2.5, -1], [4, 1]]) {
      const o = k * stride;
      s(lx, 1, 1.25, 3, k > 0 ? '#e3dccd' : '#c9c0ae');
      s(lx + o, 3.5, 1.25, 2.5, k > 0 ? '#e3dccd' : '#c9c0ae');
      s(lx + o, 5.5, 1.5, 1, '#4a3428');
    }
    ball(ctx, x, y - 0.5, 5.6, 2.9, w);
    for (let t = 0; t < 5; t += 0.5) s(3 + t * 0.55, -2 - t, 3 - t * 0.2, 1, t % 1 ? '#efe8da' : w); // neck
    s(5, -8.5, 3, 3, w);
    s(7, -7.5, 2.5, 2, w);
    s(7, -8, 0.5, 0.5, '#23282c');
    s(5, -9.5, 0.75, 1.25, w);
    for (let t = 0; t < 6; t++) s(2.6 + t * 0.4, -2.5 - t, 1.25, 1.25, t % 2 ? '#d9a03a' : '#b87a24'); // mane
    s(-7, -2, 2, 1.5, '#d9a03a');
    s(-8, -1, 1.5, 4, '#b87a24');
    s(-2, -3.5, 4, 1.25, '#c22f2b');
    s(-2, -2.5, 3.5, 2.5, '#c22f2b');
    s(-2, -0.25, 3.5, 0.5, gold);
    s(6.5, -6.5, 0.5, 1.5, '#c22f2b');
  };
  return prop(34, 34, (ctx, gx, gy, f) => {
    const riders = Array.from({ length: N }, (_, k) => (k / N) * Math.PI * 2 + (f / 6) * ((Math.PI * 2) / N)).map((an) => ({ an, s: Math.sin(an) + Math.cos(an) }));
    const put = (an: number) => {
      const q = P(gx, gy, 17 + Math.cos(an) * 11.6, 17 + Math.sin(an) * 11.6, 5.5);
      const lift = 8 + Math.sin(an * 3) * 2.5;
      const dir = -Math.sin(an) - Math.cos(an) >= 0 ? 1 : -1;
      px(ctx, q.x - 0.5, q.y - 36, 1.25, 36, gold);
      px(ctx, q.x, q.y - 36, 0.5, 36, '#f7e2a8');
      horse(ctx, q.x, q.y - lift - 1, dir, Math.sin(an * 3) * 1.2);
      px(ctx, q.x - 0.5, q.y - lift - 14, 1.25, 10, gold);
    };
    riders.filter((r) => r.s < 0).sort((p, q) => p.s - q.s).forEach((r) => put(r.an));
    // centre column: mirrors in gilt frames
    drum3(ctx, gx, gy, 17, 17, 5.5, 4.6, 34, '#f3e6cc', (az, z) => {
      const x = (az * 12 + f / 6) % 1;
      if (x < 0.1 || z < 2 || z > 32) return gold;
      if (z > 9 && z < 25) return Math.abs(x - 0.55) * 14 + Math.abs(z - 17) * 0.5 < 6.5 ? (Math.abs(x * 9 - z * 0.3) % 3 < 0.6 ? '#eefaff' : '#a9d3e4') : '#c22f2b';
      return Math.abs(x - 0.55) < 0.14 ? '#c22f2b' : null;
    });
    riders.filter((r) => r.s >= 0).sort((p, q) => p.s - q.s).forEach((r) => put(r.an));
    // rounding board: painted panels between bulbs, then the tent top
    drum3(ctx, gx, gy, 17, 17, 40, 16.2, 6.5, '#fbf3e0', (az, z) => {
      const x = (az * 24 + f / 3) % 1;
      if (z < 0.8 || z > 5.6) return gold;
      return Math.abs(x - 0.5) * 6 + Math.abs(z - 3.2) * 0.8 < 2 ? (Math.floor(az * 24 + f / 3) % 2 ? '#2f7fc4' : '#c22f2b') : null;
    }, (di, dj) => di + dj > -4);
    canopy(ctx, gx, gy, 17, 17, 46.5, 16.8, 15, '#c22f2b', '#fbf3e0', 12, 1 - f / 36);
    for (let k = 0; k < 30; k++) {
      const an = -0.78 + (k / 29) * Math.PI;
      const q = P(gx, gy, 17 + Math.cos(an) * 16.4, 17 + Math.sin(an) * 16.4, 40);
      px(ctx, q.x - 1, q.y - 0.5, 2, 2, (k + f) % 2 ? '#fff6c9' : '#ffc53d');
    }
    const q = P(gx, gy, 17, 17, 61.5);
    ball(ctx, q.x, q.y - 1, 2.4, 2.4, gold);
    rod(ctx, { x: q.x, y: q.y - 3 }, { x: q.x, y: q.y - 10 }, 0.75, gold);
    for (let t = 0; t < 6; t += 0.5) px(ctx, q.x + 0.5 + t, q.y - 10 + Math.sin(t + f * 1.05) * 0.5 + t * 0.25, 0.5, 3.5 - t * 0.5, '#c22f2b');
  }, { frames: 6, fps: 3, base });
};

/** Balloon seller holding a big bunch, strings gathered in the raised hand. */
const balloonSeller = (): Sprite => prop(6, 6, (ctx, gx, gy, f) => {
  const c = P(gx, gy, 3, 3, 0);
  const S = (x: number, y: number, w: number, h: number, k: string) => px(ctx, c.x + x, c.y + y, w, h, k);
  S(-3, -11, 3, 10, '#23303c'); S(1, -11, 3, 10, '#2f4152');
  S(-3, -1, 3, 1, '#1c1412'); S(1, -1, 4, 1, '#1c1412');
  S(-4, -23, 9, 12, '#17907a'); S(-4, -23, 2, 12, '#0f6b5a'); S(3, -22, 2, 10, '#37b59c');
  for (let k = 0; k < 4; k++) S(-1, -21 + k * 2.5, 3, 1, k % 2 ? '#f5f1e6' : '#c22f2b'); // striped waistcoat
  S(-6, -22, 2, 9, '#0f6b5a'); S(-6, -13, 2, 2, '#d9ab88');
  S(5, -26, 2, 6, '#37b59c'); S(5, -28, 2, 2, '#f0c8a4');
  S(-3, -31, 8, 8, '#f0c8a4'); S(-3, -31, 2, 8, '#d9ab88');
  S(1, -28, 1, 2, '#1d1d24'); S(4, -28, 1, 2, '#1d1d24'); S(1, -25.5, 3, 0.75, '#a85a4a');
  S(-3.5, -33, 9, 3, '#c22f2b'); S(4, -31, 3, 1, '#8e2329'); S(-3.5, -31, 9, 0.75, '#fbf3e0');
  const hand = { x: c.x + 6, y: c.y - 27 };
  const spots = [[-5, -56], [3, -62], [12, -58], [-9, -48], [0, -51], [9, -49], [17, -50], [4, -43]];
  const sway = f ? 0.75 : -0.25;
  for (const [x, y] of spots) {
    const e = { x: c.x + x + sway, y: c.y + y + 5 };
    for (let t = 0; t <= 1; t += 0.02) px(ctx, hand.x + (e.x - hand.x) * t + Math.sin(t * Math.PI) * 1.2, hand.y + (e.y - hand.y) * t, 0.5, 0.5, '#c9c4ba');
  }
  spots.forEach(([x, y], k) => {
    const X = c.x + x + sway;
    const Y = c.y + y + ((k + f) % 2) * 0.5;
    const col = PARTY[k % PARTY.length];
    ball(ctx, X, Y, 4, 4.8, col);
    px(ctx, X - 0.75, Y + 4.6, 1.5, 1, shade(col, 0.7));
    px(ctx, X + 1.4, Y - 3, 1, 1.5, '#ffffff');
  });
}, { frames: 2, fps: 1 });

// ---------------------------------------------------------------- concert

/** Stage: black deck boards on a braced front with a light strip, edge monitors, cable runs. */
function stage(it: IsoItem): Sprite {
  const { a, b } = it;
  return prop(a, b, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, a, b, 10, { top: '#34343c', left: '#1b1c22', right: '#26272e' });
    wide(ctx, gx, gy, 0, 0, 10, a, b, (u, w) => {
      if (u < 0.5 || w < 0.5) return '#4a4b55';
      if (u % 12 < 0.5 || w % 8.5 < 0.5) return '#1d1e24';
      const pool = Math.hypot((u - a / 2) / 2.6, w - b / 2); // light falling on the middle of the deck
      const n = h2(Math.floor(u / 3), Math.floor(w * 2), 5) % 6;
      return shade(n === 0 ? '#2f3037' : n === 1 ? '#3d3e47' : '#373840', pool < 6 ? 1.12 : pool < 10 ? 1.05 : 0.95);
    });
    const fascia = (f: number) => (u: number, z: number) => {
      if (z > 9) return Math.floor(u * 2) % 3 === 2 ? '#0b0c10' : '#ffd257';
      if (z > 8.4) return '#0b0c10';
      const x = u % 12;
      if (x < 0.6) return shade('#8b969d', f);
      const y = z / 8.4;
      return Math.abs(y - x / 12) < 0.07 || Math.abs(y - 1 + x / 12) < 0.07 ? shade('#59636a', f) : z < 0.8 ? shade('#59636a', f) : (Math.floor(u * 4) + Math.floor(z * 2)) % 2 ? '#101116' : '#17181e';
    };
    paintY(ctx, gx, gy, b, 0, a, 0, 10, fascia(0.8));
    paintX(ctx, gx, gy, a, 0, b, 0, 10, fascia(1));
    // wedge monitors along the front edge, cables back to them
    for (let k = 0; k < 4; k++) {
      const i = a * (0.14 + k * 0.23);
      for (let t = 0; t < 14; t += 0.25) { const q = P(gx, gy, i + 3 + Math.sin(t * 0.7 + k) * 0.9, b - 4 - t, 10); px(ctx, q.x, q.y, 1, 0.5, '#121318'); }
      B(ctx, gx, gy, i, b - 3.4, 10, 6, 2.8, 3.5, mat('#2b2c34', 1.3));
      top(ctx, gx, gy, i + 0.4, b - 3.1, 13.5, 5.2, 2.2, (u, w) => ((Math.floor(u * 4) + Math.floor(w * 4)) % 2 ? '#15161b' : '#4a4b55'));
    }
  });
}
/** Lighting rig: lattice towers and a box truss with moving heads throwing coloured beams. */
function lightTruss(it: IsoItem): Sprite {
  const a = it.a;
  const alu = '#aeb9bf';
  const base: Draw = (ctx, gx, gy) => {
    for (const i of [0, a - 3]) {
      B(ctx, gx, gy, i - 0.5, -0.5, 0, 4, 4, 1.5, '#4a545a');
      paintY(ctx, gx, gy, 3, i, i + 3, 1.5, 80, (u, z) => {
        const x = u - i;
        const y = ((z - 1.5) % 7.3) / 7.3;
        return x < 0.5 ? shade(alu, 0.8) : x > 2.5 ? shade(alu, 0.95) : Math.abs(y - x / 3) < 0.09 || y > 0.93 ? shade(alu, 0.7) : '#1b1d24';
      });
      paintX(ctx, gx, gy, i + 3, 0, 3, 1.5, 80, (u, z) => {
        const y = ((z - 1.5) % 7.3) / 7.3;
        return u < 0.5 || u > 2.5 ? shade(alu, 1.1) : Math.abs(1 - y - u / 3) < 0.09 || y > 0.93 ? shade(alu, 0.9) : '#22252d';
      });
    }
    B(ctx, gx, gy, 0, 0, 78, a, 3, 6, { top: '#2a2d36', left: '#1b1d24', right: '#22252d', edge: false });
    paintY(ctx, gx, gy, 3, 0, a, 78, 84, (u, z) => {
      const x = (u % 4) / 4;
      const y = (z - 78) / 6;
      return y < 0.16 || y > 0.84 ? shade(alu, y > 0.84 ? 1.1 : 0.85) : Math.abs(y - (Math.floor(u / 4) % 2 ? x : 1 - x)) < 0.12 ? shade(alu, 0.8) : null;
    });
    wide(ctx, gx, gy, 0, 0, 84, a, 3, (u, w) => (w < 0.5 || w > 2 ? shade(alu, 1.25) : Math.abs((u % 4) / 4 - w / 3) < 0.14 ? alu : null));
  };
  return prop(a, 4, (ctx, gx, gy, f) => {
    for (let k = 4, n = 0; k < a - 4; k += 8, n++) {
      const c = PARTY[(n + f) % PARTY.length];
      const p = P(gx, gy, k, 3, 76);
      const lean = ((n % 3) - 1) * 0.5 + (f % 2 ? 0.12 : -0.12);
      for (let s = 0; s < 46; s += 0.5) {
        const w = 1.5 + s * 0.13;
        const al = Math.round(110 * (1 - s / 46)).toString(16).padStart(2, '0');
        px(ctx, p.x + lean * s - w, p.y + 5 + s, w * 2, 0.5, c + al);
        if (s < 26) px(ctx, p.x + lean * s - w * 0.4, p.y + 5 + s, w * 0.8, 0.5, '#ffffff' + al);
      }
      px(ctx, p.x - 2, p.y - 1.5, 4, 1.5, '#59636a');
      px(ctx, p.x - 2.5, p.y, 0.75, 3, '#59636a');
      px(ctx, p.x + 1.75, p.y, 0.75, 3, '#59636a');
      ball(ctx, p.x + lean, p.y + 2.5, 2.4, 2.8, '#2b3035');
      ball(ctx, p.x + lean * 3, p.y + 4.4, 1.7, 1.2, shade(c, 1.5));
    }
  }, { frames: 4, fps: 3, outlined: false, base });
}
/** Speaker stack: a sub with two drivers under a mid-high box with a horn, steel grilles and corners. */
const speaker = (): Sprite => prop(10, 10, (ctx, gx, gy, f) => {
  const box = '#2a2c33';
  B(ctx, gx, gy, 0, 0, 1, 10, 10, 18, mat(box, 1.3));
  B(ctx, gx, gy, 0.4, 0.4, 19, 9.2, 9.2, 15, mat(box, 1.4));
  for (const [i, j] of [[0.6, 9], [9, 9], [9, 0.6]]) B(ctx, gx, gy, i, j, 0, 0.8, 0.8, 1, '#0f1012');
  const cone = (u: number, z: number, cu: number, cz: number, R: number): string | null => {
    const d = far(u, z, cu, cz) / R;
    if (d > 1) return null;
    if (d > 0.86) return '#8b969d';
    if (d > 0.7) return '#15161a';
    const cap = f ? 0.34 : 0.27;
    if (d < cap) return (u - cu) * 2.45 + (z - cz) > R * 0.12 ? '#7d888f' : '#4a545a';
    return z - cz > 0 ? '#33363e' : '#454953';
  };
  paintY(ctx, gx, gy, 10, 0, 10, 1, 19, (u, z) => {
    if (u < 0.5 || u > 9.5 || z < 2 || z > 18) return (u < 1.2 || u > 8.8) && (z < 2.6 || z > 17.4) ? '#8b969d' : '#3a3d46';
    return cone(u, z, 5, 10, 7.2) ?? ((Math.floor(u * 4) + Math.floor(z * 2)) % 2 ? '#17181d' : '#24262c');
  });
  paintY(ctx, gx, gy, 9.6, 0.4, 9.6, 19, 34, (u, z) => {
    if (u < 0.9 || u > 9.1 || z < 20 || z > 33) return '#3a3d46';
    if (z > 28.4) return u > 1.8 && u < 8.2 && z > 29.2 && z < 32.4 ? (Math.abs(u - 5) < 0.6 ? '#0b0c0e' : Math.abs(u - 5) * 0.42 + 0.5 > Math.abs(z - 30.8) ? '#4a4e58' : '#17181d') : '#24262c'; // horn
    return cone(u, z, 5, 24.2, 3.9) ?? ((Math.floor(u * 4) + Math.floor(z * 2)) % 2 ? '#17181d' : '#24262c');
  });
  paintX(ctx, gx, gy, 10, 2.5, 7.5, 9, 12, (u, z) => (z > 11.3 || u < 3 || u > 7 ? '#0f1012' : '#1c1e23')); // carrying handle
  if (f) paintY(ctx, gx, gy, 9.65, 8, 8.8, 20.6, 21.6, () => '#6dffa0');
}, { frames: 2, fps: 6 });

/** Drum kit facing the crowd: bass drum with a painted head, toms, snare, floor tom, cymbals, stool. */
function drumKit(it: IsoItem): Sprite {
  const z = Number(it.p.z ?? 0);
  const red = '#b8282c';
  const chrome = '#cdd6da';
  return prop(12, 8, (ctx, gx, gy, f) => {
    wide(ctx, gx, gy, -0.5, -0.5, z, 13, 9, (u, w) => (u < 0.5 || w < 0.5 || u > 12 || w > 8 ? '#7a5a2c' : (Math.floor(u / 1.5) + Math.floor(w / 1.5)) % 2 ? '#5a2430' : '#6b2c38')); // rug
    const shell = (i: number, j: number, h: number, r: number, H: number) => {
      drum3(ctx, gx, gy, i, j, z + h, r, H, red, (az, y) => (y < 0.6 || y > H - 0.8 ? chrome : (az * 12) % 1 < 0.1 ? '#e9eef0' : null), undefined, '#f7f5ee');
      const q = P(gx, gy, i, j, z + h + H);
      px(ctx, q.x - 0.5, q.y - 0.5, 1.5, 0.5, '#d9d4c6');
    };
    const cymbal = (i: number, j: number, h: number, r: number, tilt: number) => {
      const q = P(gx, gy, i, j, z);
      rod(ctx, q, { x: q.x, y: q.y - h }, 0.5, '#8b969d');
      for (const s of [-2, 0, 2]) rod(ctx, { x: q.x, y: q.y - 3 }, { x: q.x + s, y: q.y + (s ? 0 : 1) }, 0.5, '#8b969d');
      for (let x = -r; x < r; x += FINE) { const hh = r * 0.34 * Math.sqrt(1 - (x / r) ** 2); px(ctx, q.x + x, q.y - h - hh + x * tilt, FINE, hh * 2, x > r * 0.3 ? '#fbe08a' : x > -r * 0.3 ? '#e8bc48' : '#c2902c'); }
      px(ctx, q.x - 0.75, q.y - h - 1, 1.5, 1, '#fff3c0');
    };
    drum3(ctx, gx, gy, 5.6, 0.8, z, 0.3, 6, chrome);
    drum3(ctx, gx, gy, 5.6, 0.8, z + 6, 1.3, 1.5, '#23262b', undefined, undefined, '#3a3e45');
    cymbal(1.2, 1, 19, 5, f ? 0.12 : -0.05);
    shell(1.8, 3.4, 5, 1.5, 2.5); // snare
    // bass drum lying on its side, its head towards the crowd
    for (let j = 2; j <= 6; j += 0.25) paintY(ctx, gx, gy, j, 3, 9, z, z + 13, (u, y) => { const d = far(u, y, 6, z + 6.4); return d > 6.4 ? null : j < 2.6 || j > 5.4 ? chrome : (Math.atan2(y - z - 6.4, (u - 6) * 2.45) * 2.4 + 20) % 1 < 0.12 ? '#e9eef0' : shade(red, u > 6 ? 1.1 : 0.86); });
    paintY(ctx, gx, gy, 6.1, 3, 9, z, z + 13, (u, y) => {
      const d = far(u, y, 6, z + 6.4);
      if (d > 6.4) return null;
      if (d > 5.6) return d > 6 ? '#8b969d' : '#dfe6e9';
      const an = ((Math.atan2(y - z - 6.4, (u - 6) * 2.45) / (2 * Math.PI)) * 5 + 5.25) % 1;
      return d < 4.2 * (0.45 + Math.abs(an - 0.5) * 1.1) ? '#f0b92e' : d > 4.6 ? '#2a2c33' : '#1c1e23'; // star on black
    });
    shell(4.3, 2.8, 14, 1.35, 3.5);
    shell(7.7, 2.8, 14, 1.35, 3.5);
    shell(10.3, 4.8, 1.5, 1.7, 7);
    cymbal(11, 2, 21, 5.5, f ? -0.12 : 0.08);
  }, { frames: 2, fps: 6 });
}

export function funSprite(it: IsoItem): Sprite | null {
  switch (it.kind) {
    case 'pastryCase': return pastryCase();
    case 'passCounter': return passCounter(it);
    case 'cinemaScreen': return cinemaScreen(it);
    case 'cinemaSeat': return cinemaSeat();
    case 'popcornStand': return popcornStand();
    case 'djBooth': return djBooth();
    case 'danceFloor': return danceFloor(it);
    case 'discoBall': return discoBall();
    case 'barCounter': return barCounter(it);
    case 'pool': return pool(it);
    case 'poolFloat': return poolFloat(it);
    case 'poolTable': return poolTable(it);
    case 'pokerTable': return pokerTable();
    case 'ferrisWheel': return ferrisWheel();
    case 'carousel': return carousel();
    case 'balloonSeller': return balloonSeller();
    case 'stage': return stage(it);
    case 'lightTruss': return lightTruss(it);
    case 'speaker': return speaker();
    case 'drumKit': return drumKit(it);
    default: return null;
  }
}
