/** Isometric props for the services row: street, water seller, fire station, garage, car wash, school, gallery, home. */
import type { IsoItem } from '../../shared/world/iso/types';
import { FINE, h2, px, shade, type C2 } from './raster';
import { dome3, drum3, paintX, paintY } from './fine';
import { B, P, ball, cup, cushion, front, grain, lathe, mat, pick, rig, rod, steam, top, type Draw, type Sprite } from './furniture-kit';
import { bunch } from './furniture-goods';
import { vendorCart } from './furniture-street';
import { car, carLift, carTop, fireTruck } from './furniture-vehicles';

const prop = rig(120, 8);

// ---------------------------------------------------------------- street

function streetLamp(): Sprite {
  return prop(4, 4, (ctx, gx, gy, f) => {
    // cast iron: stepped foot, slim fluted post with collars, a glazed lantern under a small cap
    const iron = '#39434a';
    drum3(ctx, gx, gy, 2, 2, 0, 1.7, 2, iron);
    drum3(ctx, gx, gy, 2, 2, 2, 1.2, 5, iron);
    drum3(ctx, gx, gy, 2, 2, 7, 0.6, 45, iron, (az) => (Math.floor(az * 12) % 2 ? shade(iron, 1.18) : null));
    for (const z of [9, 30, 50]) drum3(ctx, gx, gy, 2, 2, z, 0.95, 1.5, shade(iron, 1.12));
    drum3(ctx, gx, gy, 2, 2, 52, 1.1, 1.5, iron);
    drum3(ctx, gx, gy, 2, 2, 53.5, 1.45, 7, f ? '#fff1c4' : '#ffe49a', (az, z) => (z > 6 || (az * 8) % 1 < 0.16 ? iron : z > 2 && z < 5 ? '#fffbe8' : null));
    dome3(ctx, gx, gy, 2, 2, 60.5, 1.9, 3.5, iron);
  }, { frames: 2, fps: 0.5 });
}

// ---------------------------------------------------------------- water seller

/** 19-litre bottle: ribbed blue body, sloping shoulder, neck with a sealed cap. */
function jug(ctx: C2, gx: number, gy: number, i: number, j: number, z: number, r = 2.2, h = 8) {
  const c = '#5fa9de';
  drum3(ctx, gx, gy, i, j, z, r, h, c, (az, y) => (y < 0.5 ? '#3f86bd' : Math.floor(y) % 3 === 2 && y % 1 < 0.5 ? '#458fc8' : y > h - 1 ? '#9fd2f3' : az > 0.9 && y > 1.5 ? '#c9e8fa' : null), undefined, '#8cc6ee');
  drum3(ctx, gx, gy, i, j, z + h, r * 0.72, 0.75, '#7dbcea', undefined, undefined, '#a5d5f4');
  drum3(ctx, gx, gy, i, j, z + h + 0.75, r * 0.36, 1.5, '#2466b0', undefined, undefined, '#4f8fd0');
}
function jugRack(it: IsoItem): Sprite {
  const { a, b } = it;
  const alongY = it.p.axis === 'y';
  const len = alongY ? b : a;
  const dep = alongY ? a : b;
  const steel = '#7d888f';
  return prop(a, b, (ctx, gx, gy) => {
    const post = (u: number, w: number) => (alongY ? B(ctx, gx, gy, w, u, 0, 0.8, 0.8, 33, mat(steel, 1.2)) : B(ctx, gx, gy, u, w, 0, 0.8, 0.8, 33, mat(steel, 1.2)));
    post(0, 0);
    post(len - 0.8, 0);
    const n = Math.floor((len - 1.6) / 5);
    for (const z of [1, 11.75, 22.5]) {
      B(ctx, gx, gy, 0, 0, z - 1, a, b, 1, { top: '#99a4aa', left: shade(steel, 0.74), right: shade(steel, 0.95) });
      for (let k = 0; k < n; k++) {
        const u = 0.8 + (k + 0.5) * ((len - 1.6) / n);
        const [i, j] = alongY ? [dep / 2 + 0.4, u] : [u, dep / 2 + 0.4];
        jug(ctx, gx, gy, i, j, z, 2.15, 7.75);
      }
      // retaining bar in front
      front(ctx, gx, gy, alongY, dep, 0, len, z + 2, z + 2.75, () => (alongY ? '#c3ccd1' : '#99a4aa'));
    }
    post(0, dep - 0.8);
    post(len - 0.8, dep - 0.8);
  });
}
const waterJug = (): Sprite => prop(6, 6, (ctx, gx, gy) => {
  jug(ctx, gx, gy, 3, 3, 0, 2.7, 10);
  paintY(ctx, gx, gy, 5.4, 1.8, 3.8, 3, 6.5, (_, z) => (z > 5.8 ? '#2466b0' : z % 1.5 < 0.5 ? '#a9c9e2' : '#f7fafb')); // label
});
/** Platform trolley with three bottles. */
const waterCart = (): Sprite => prop(16, 8, (ctx, gx, gy) => {
  for (const [i, j] of [[2, 1.2], [14, 1.2], [2, 7], [14, 7]]) {
    const q = P(gx, gy, i, j);
    ball(ctx, q.x, q.y - 1.5, 1.6, 1.6, '#23282c');
  }
  B(ctx, gx, gy, 0, 0, 3, 16, 8, 1.5, mat('#3f7fb0'));
  top(ctx, gx, gy, 0.5, 0.5, 4.5, 15, 7, (u, w) => ((Math.floor(u * 2) + Math.floor(w * 2)) % 2 ? '#5d676d' : '#4f585e'));
  for (const j of [1, 6.5]) B(ctx, gx, gy, 0.3, j, 4.5, 0.6, 0.6, 15, mat('#aab4ba'));
  B(ctx, gx, gy, 0.3, 1, 19, 0.6, 6.1, 0.8, mat('#aab4ba'));
  for (let k = 0; k < 3; k++) jug(ctx, gx, gy, 3.4 + k * 4.7, 4.2, 4.5, 2.1, 8);
});

// ---------------------------------------------------------------- fire station / garage

/** Brass sliding pole with a padded landing mat and its ceiling ring. */
const firePole = (): Sprite => prop(4, 4, (ctx, gx, gy) => {
  drum3(ctx, gx, gy, 2, 2, 0, 2.4, 1.5, '#8e2d2d', undefined, undefined, '#b23a36');
  drum3(ctx, gx, gy, 2, 2, 1.5, 1, 1, '#8b969d', undefined, undefined, '#c3ccd1');
  drum3(ctx, gx, gy, 2, 2, 2.5, 0.6, 109, '#d9ae52', (_, z) => (z > 50 && z < 51 ? '#a87f36' : null), undefined, '#f3d58c');
  drum3(ctx, gx, gy, 2, 2, 108, 1.3, 2, '#a87f36', undefined, undefined, '#d9ae52');
});
/** Roller cabinet: drawers of growing depth with full-width pulls, tools left on top. */
const toolChest = (): Sprite => prop(12, 8, (ctx, gx, gy) => {
  const red = '#c8322a';
  for (const [i, j] of [[1.2, 7.2], [10.8, 7.2], [10.8, 1.4]]) { const q = P(gx, gy, i, j); ball(ctx, q.x, q.y - 1.2, 1.4, 1.4, '#23282c'); }
  B(ctx, gx, gy, 0, 0, 2, 12, 8, 19, mat(red));
  const rows = [2.5, 8, 12, 15, 17.5, 20.5];
  paintY(ctx, gx, gy, 8, 0, 12, 2, 21, (u, z) => {
    if (u < 0.5 || u > 11.5 || z > 20.5) return shade(red, 0.66);
    for (let k = 0; k < 5; k++) if (z >= rows[k] && z < rows[k + 1]) {
      const y = rows[k + 1] - z;
      return y < 0.5 ? shade(red, 0.42) : y < 1.25 ? '#d3dbdf' : y < 1.75 ? '#7d878d' : k === 4 && u > 9 && u < 10.6 ? '#f2c53d' : null;
    }
    return shade(red, 0.5);
  });
  paintX(ctx, gx, gy, 12, 1.5, 6.5, 15, 17, (u, z) => (z > 16.3 || u < 2 || u > 6 ? '#c3ccd1' : null)); // push handle
  top(ctx, gx, gy, 0.4, 0.4, 21, 11.2, 7.2, (u, w) => (u < 0.4 || w < 0.4 || u > 10.8 || w > 6.8 ? shade(red, 1.25) : (Math.floor(u * 4) + Math.floor(w * 4)) % 2 ? '#2b3035' : '#343a40'));
  // spanner, screwdriver, socket set, a rag
  rod(ctx, P(gx, gy, 2, 5.6, 21.5), P(gx, gy, 6, 4.4, 21.5), 0.75, '#dfe6e9');
  for (const [i, j] of [[2, 5.6], [6, 4.4]]) { const q = P(gx, gy, i, j, 21.5); px(ctx, q.x - 1, q.y - 0.5, 2, 1, '#dfe6e9'); }
  rod(ctx, P(gx, gy, 2, 3, 21.5), P(gx, gy, 3.6, 3, 21.5), 1.25, '#f2c53d');
  rod(ctx, P(gx, gy, 3.6, 3, 21.5), P(gx, gy, 5.6, 3, 21.5), 0.5, '#dfe6e9');
  B(ctx, gx, gy, 7.6, 1.6, 21, 3, 4, 1, mat('#2f6fb0'));
  for (let k = 0; k < 6; k++) { const q = P(gx, gy, 8.4 + (k % 2) * 1.3, 2.4 + Math.floor(k / 2) * 1.1, 22); px(ctx, q.x - 0.5, q.y - 0.5, 1, 0.75, '#dfe6e9'); }
});
/** Four tyres stacked: treaded walls, shoulder grooves, the well in the middle. */
const tireStack = (): Sprite => prop(8, 8, (ctx, gx, gy) => {
  const rub = '#33373d';
  for (let k = 0; k < 4; k++) {
    const di = ((h2(k, 5) % 3) - 1) * 0.2;
    lathe(ctx, gx, gy, 4 + di, 4 - di, k * 4, 4, (z) => 3.9 - (z < 0.75 || z > 3 ? 0.35 : 0), rub, (az, z) => (z > 0.6 && z < 3.2 ? ((az * 44 + (z > 1.9 ? 0.5 : 0)) % 1 < 0.35 || Math.abs(z - 1.9) < 0.3 ? '#17191d' : '#3f444b') : '#24272c'), '#3a3f46');
  }
  const c = 4 + ((h2(3, 5) % 3) - 1) * 0.2;
  top(ctx, gx, gy, 0, 0, 16, 8, 8, (u, w) => {
    const d = Math.hypot(u - c, w - (8 - c));
    return d > 3.4 ? null : d < 1.9 ? (w + u < 7 ? '#08090b' : '#15171a') : d < 2.2 ? '#5b626a' : Math.abs(d - 2.8) < 0.14 ? '#4f565e' : null;
  });
});
function oilDrum(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0);
  const col = pick(['#2a72a8', '#b8392e', '#2f8a50', '#3d464d'], v);
  return prop(6, 6, (ctx, gx, gy) => {
    lathe(ctx, gx, gy, 3, 3, 0, 14, (z) => (Math.abs(z - 4.75) < 0.6 || Math.abs(z - 9.25) < 0.6 || z < 0.6 || z > 13 ? 2.85 : 2.65), col, (az, z) => (Math.abs(z - 4) < 0.3 || Math.abs(z - 8.5) < 0.3 ? shade(col, 0.72) : az > 0.1 && az < 0.24 && z > 5.6 && z < 8 ? (z > 6.4 && z < 7.2 ? col : '#f2e8cf') : z < 3 && h2(Math.floor(az * 40), Math.floor(z * 2), v) % 5 === 0 ? '#7a4a2e' : null), shade(col, 0.8));
    top(ctx, gx, gy, 0, 0, 14, 6, 6, (u, w) => {
      const d = Math.hypot(u - 3, w - 3);
      return d > 2.85 ? null : d > 2.45 ? shade(col, 1.3) : Math.hypot(u - 1.8, w - 3.4) < 0.5 ? '#c3ccd1' : Math.hypot(u - 4.2, w - 2.6) < 0.35 ? '#8b969d' : null;
    });
  });
}

// ---------------------------------------------------------------- car wash

/** Suds lying on the car below: lathered patches on roof, bonnet and flank, runs dripping down. */
function foam(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0);
  return prop(40, 18, (ctx, gx, gy, f) => {
    const blob = (x: number, y: number, r: number, hv: number) => {
      ball(ctx, x, y, r, r * 0.72, '#eaf4fa', (nx, ny) => ((Math.floor(nx * 5) * 3 + Math.floor(ny * 4) * 5 + hv) % 7 === 0 ? '#c5dfee' : null));
      if (hv % 3 === 0) px(ctx, x + r * 0.2, y - r * 0.4, 0.5, 0.5, '#ffffff');
    };
    for (let k = 0; k < 130; k++) {
      const hv = h2(k, v);
      const patch = h2(k >> 2, v, 5);
      const i = Math.max(1, Math.min(39, 3 + (patch % 35) + (hv % 70) / 10 - 3.5));
      const j = Math.max(1.5, Math.min(16.5, 2 + ((patch >>> 7) % 14) + ((hv >>> 8) % 50) / 10 - 2.5));
      const q = P(gx, gy, i, j, carTop(i, j) + 0.5 + ((hv >>> 14) % 2) * f * 0.5);
      blob(q.x, q.y, 1.6 + ((hv >>> 18) % 5) * 0.45, hv + f);
    }
    for (let k = 0; k < 20; k++) {
      // runs down the near side
      const hv = h2(k, v, 9);
      const i = 1.5 + (hv % 370) / 10;
      const q = P(gx, gy, i, 17.2, 13 - ((hv >>> 9) % 5));
      const n = 2 + ((hv >>> 12) % 5) + f;
      px(ctx, q.x, q.y, 1, n, 'rgba(240,249,255,0.85)');
      blob(q.x + 0.5, q.y, 1.4, hv);
      px(ctx, q.x, q.y + n, 1, 1, '#ffffff');
    }
  }, { frames: 2, fps: 3, outlined: false });
}
/** Upright washing roller: rows of bristles in two colours spinning round a steel shaft. */
const washBrush = (): Sprite => prop(6, 6, (ctx, gx, gy, f) => {
  drum3(ctx, gx, gy, 3, 3, 0, 1.6, 2, '#59636a', undefined, undefined, '#8b969d');
  lathe(ctx, gx, gy, 3, 3, 2, 32, (z) => 2.85 + Math.sin(z * 2.1 + f * 3) * 0.16, '#2f86d0', (az, z) => {
    const t = (((az * 9 + z * 0.13 + f * 0.5) % 1) + 1) % 1;
    const c = Math.floor(z / 5.4) % 2 ? '#d8468a' : '#2f86d0';
    return t < 0.16 ? shade(c, 0.6) : t < 0.5 ? c : t < 0.62 ? shade(c, 1.4) : shade(c, 0.86);
  }, '#59b0ea');
  drum3(ctx, gx, gy, 3, 3, 34, 1.2, 1.5, '#8b969d', undefined, undefined, '#c3ccd1');
  drum3(ctx, gx, gy, 3, 3, 35.5, 0.6, 5, '#aab4ba', undefined, undefined, '#dfe6e9');
}, { frames: 2, fps: 6 });
/** Bucket of suds with a sponge over the rim. */
function bucket(it: IsoItem): Sprite {
  const col = pick(['#e8b62a', '#d0402f', '#2f82c4'], Number(it.p.v ?? 0));
  return prop(5, 5, (ctx, gx, gy) => {
    const q = P(gx, gy, 2.5, 2.5, 6);
    for (let t = 0; t <= Math.PI; t += 0.03) px(ctx, q.x + Math.cos(t) * 6 - 0.25, q.y - Math.sin(t) * 5.5, 0.75, 0.75, '#aab4ba');
    lathe(ctx, gx, gy, 2.5, 2.5, 0, 6.5, (z) => 1.7 + z * 0.075 + (z > 5.5 ? 0.15 : 0), col, (_, z) => (z > 5.5 ? shade(col, 1.2) : null), shade(col, 0.7));
    for (let k = 0; k < 9; k++) ball(ctx, q.x + Math.cos(k * 2.4) * (k % 3) * 1.9, q.y - 0.5 + Math.sin(k * 2.4) * (k % 3) * 0.9, 1.6, 1.2, '#eef6fb');
    B(ctx, gx, gy, 3, 3.6, 6.5, 1.6, 1, 1.5, mat('#f2c53d'));
  });
}

// ---------------------------------------------------------------- school / gallery / home

/** Pupil's desk: beech top on a tube frame, a book box, an open exercise book and a pencil case. */
function schoolDesk(it: IsoItem): Sprite {
  const col = String(it.p.c ?? '#e17055');
  const tube = '#6b767d';
  const beech = '#d9ac74';
  return prop(14, 8, (ctx, gx, gy) => {
    for (const i of [1, 12.3]) {
      B(ctx, gx, gy, i, 0.8, 0, 0.7, 6.6, 0.75, tube);
      B(ctx, gx, gy, i, 1.4, 0.75, 0.7, 0.7, 8, mat(tube, 1.25));
      B(ctx, gx, gy, i, 6, 0.75, 0.7, 0.7, 8, mat(tube, 1.25));
    }
    B(ctx, gx, gy, 1.4, 0.6, 3, 11.2, 0.6, 5, mat(col));
    B(ctx, gx, gy, 1.7, 1.2, 6.2, 10.6, 5.6, 2.6, { top: tube, left: '#3d464c', right: '#4f595f' });
    paintY(ctx, gx, gy, 6.8, 2.2, 11.8, 6.7, 8.6, (u, z) => (z > 8 ? '#23282c' : u % 4 < 2.6 ? pick([col, '#f2e8cf', '#4f86c6'], Math.floor(u / 1.3)) : '#23282c'));
    B(ctx, gx, gy, 0, 0, 9, 14, 8, 1.75, mat(beech, 1.14));
    top(ctx, gx, gy, 0.4, 0.4, 10.75, 13.2, 7.2, grain(shade(beech, 1.12), 6, 9));
    paintY(ctx, gx, gy, 8, 0, 14, 9.6, 10, () => shade(beech, 0.52)); // ply edge
    // open book, pencil, case
    for (const s of [0, 1]) top(ctx, gx, gy, 3.2 + s * 2.8, 2.4, 11, 2.7, 3.8, (u, w) => (s === 0 && u > 2.45 ? '#c9ced1' : w > 0.5 && w % 0.75 < 0.25 && u > 0.4 && u < 2.2 ? '#7f9cc4' : '#fdfdfa'));
    rod(ctx, P(gx, gy, 9.2, 5.6, 11), P(gx, gy, 10.8, 3.4, 11), 0.5, '#f0b429');
    B(ctx, gx, gy, 10.2, 1, 10.75, 3, 1.4, 1.25, mat(col, 1.25));
    top(ctx, gx, gy, 10.4, 1.6, 12, 2.6, 0.3, () => '#f4f6f7');
  });
}
/** Gallery pieces on a moulded plinth: 0 marble bust, 1 bronze ring, 2 painted mobile. */
function sculpture(it: IsoItem): Sprite {
  const v = Number(it.p.v ?? 0) % 3;
  const white = '#e9ebec';
  return prop(8, 8, (ctx, gx, gy) => {
    B(ctx, gx, gy, 0, 0, 0, 8, 8, 1.5, mat(white));
    B(ctx, gx, gy, 0.6, 0.6, 1.5, 6.8, 6.8, 11, mat(white));
    B(ctx, gx, gy, 0.2, 0.2, 12.5, 7.6, 7.6, 1.5, mat(white, 1.3));
    paintY(ctx, gx, gy, 7.4, 2.6, 5.4, 7, 9.5, (_, z) => (z % 1 < 0.5 && z < 9 ? '#8b969d' : '#d2a955')); // title plate
    const c = P(gx, gy, 4, 4, 14);
    if (v === 0) {
      const m = '#dfe0de';
      const vein = (nx: number, ny: number) => (Math.abs(Math.sin(nx * 5 + ny * 7)) < 0.09 ? '#c2c5c6' : null);
      ball(ctx, c.x, c.y - 7.5, 7.5, 4.6, m, (nx, ny) => (ny > 0.5 ? shade(m, 0.9) : Math.abs(nx * 0.8 + ny - 0.1) < 0.09 || Math.abs(nx * 0.8 + ny - 0.45) < 0.07 ? '#b3b7b9' : vein(nx, ny))); // draped shoulders
      lathe(ctx, gx, gy, 4, 4, 14, 4.5, (z) => 2.3 - z * 0.28, '#cfd2d3'); // socle under the cut chest
      px(ctx, c.x - 1.5, c.y - 14, 3.5, 4.5, shade(m, 0.88));
      ball(ctx, c.x, c.y - 17.5, 3.6, 4.6, m, vein);
      for (let k = 0; k < 17; k++) ball(ctx, c.x - 0.6 + Math.cos(2.6 + k * 0.21) * 3.7, c.y - 19 + Math.sin(2.6 + k * 0.21) * 3.4, 1.4, 1.3, shade(m, k % 2 ? 0.92 : 1)); // curls
      px(ctx, c.x + 0.8, c.y - 18, 1.5, 0.5, '#9a9ea0');
      px(ctx, c.x + 3, c.y - 18, 0.75, 0.5, '#9a9ea0');
      px(ctx, c.x + 2, c.y - 18, 1, 2.5, '#f7f7f5');
      px(ctx, c.x + 1.3, c.y - 14.6, 1.75, 0.5, '#a5a9ab');
    } else if (v === 1) {
      // a standing ring, thick at the foot and thin at the crown, polished inside and green with age outside
      drum3(ctx, gx, gy, 4, 4, 14, 1.8, 1, '#5b3f22', undefined, undefined, '#7a5630');
      for (let y = -12; y < 12; y += FINE) for (let x = -12; x < 12; x += FINE) {
        const an = Math.atan2(y, x * 1.12 + y * 0.12);
        const r = 2.4 + Math.sin(an) * 1.1;
        const d = (Math.hypot(x * 1.12 + y * 0.12, y) - 7.4) / r;
        if (Math.abs(d) > 1) continue;
        const nz = Math.sqrt(1 - d * d);
        const l = 0.42 * d * Math.cos(an) - 0.55 * d * Math.sin(an) + 0.62 * nz;
        const c1 = d < -0.35 ? '#e0ad58' : h2(Math.floor(x * 1.5), Math.floor(y * 1.5), 4) % 9 === 0 ? '#5f8f7a' : '#a3713a';
        px(ctx, c.x + x, c.y - 11 + y, FINE, FINE, shade(c1, [0.5, 0.66, 0.82, 1, 1.18, 1.42][Math.max(0, Math.min(5, Math.floor((l + 0.45) * 4.6)))]));
      }
    } else {
      drum3(ctx, gx, gy, 4, 4, 14, 2, 1, '#2b3035', undefined, undefined, '#4a545a');
      rod(ctx, { x: c.x, y: c.y - 1 }, { x: c.x, y: c.y - 24 }, 0.75, '#2b3035');
      const arm = (x: number, y: number, l: number, r: number, d: number) => {
        for (let t = -l; t <= r; t += 0.5) px(ctx, x + t, y - Math.cos((t / Math.max(l, r)) * 1.3) * 2 + t * d, 0.5, 0.5, '#2b3035');
      };
      const leaf = (x: number, y: number, r: number, col: string) => ball(ctx, x, y, r, r * 0.7, col);
      arm(c.x, c.y - 24, 9, 7, 0.12);
      leaf(c.x - 9.5, c.y - 25, 3, '#d8382c');
      arm(c.x + 7, c.y - 20.5, 5, 5, -0.15);
      rod(ctx, { x: c.x + 7, y: c.y - 24 }, { x: c.x + 7, y: c.y - 22 }, 0.5, '#2b3035');
      leaf(c.x + 12, c.y - 21, 2.4, '#2a72b8');
      leaf(c.x + 2.6, c.y - 18, 2, '#f0b92e');
      rod(ctx, { x: c.x - 6, y: c.y - 25 }, { x: c.x - 6, y: c.y - 17 }, 0.5, '#2b3035');
      leaf(c.x - 6, c.y - 15.5, 2.4, '#23282c');
    }
  });
}
/** Two brass stanchions with a sagging velvet rope. */
const velvetRope = (): Sprite => prop(20, 3, (ctx, gx, gy) => {
  const brass = '#d2a24a';
  const post = (i: number) => {
    lathe(ctx, gx, gy, i, 1.5, 0, 2, (z) => 1.4 - z * 0.4, brass);
    drum3(ctx, gx, gy, i, 1.5, 2, 0.45, 13, brass, (_, z) => (z > 10.5 && z < 11.5 ? shade(brass, 0.72) : null));
    const q = P(gx, gy, i, 1.5, 16.5);
    ball(ctx, q.x, q.y, 1.6, 1.6, brass);
  };
  post(1.2);
  for (let t = 0; t <= 1; t += 0.008) {
    const q = P(gx, gy, 1.8 + t * 16.4, 1.5, 12.5 - Math.sin(t * Math.PI) * 6);
    const tw = Math.floor(t * 34) % 2;
    px(ctx, q.x - 0.5, q.y - 1, 1, 0.75, tw ? '#d04a50' : '#b8323a');
    px(ctx, q.x - 0.5, q.y - 0.25, 1, 1.25, tw ? '#8e2329' : '#761a20');
  }
  post(18.8);
});
/** Standard lamp: weighted foot, slim stem, a glowing pleated shade. */
const floorLamp = (): Sprite => prop(5, 5, (ctx, gx, gy) => {
  drum3(ctx, gx, gy, 2.5, 2.5, 0, 1.9, 1, '#a87f36', undefined, undefined, '#d9ae52');
  drum3(ctx, gx, gy, 2.5, 2.5, 1, 0.35, 34, '#c8993f');
  lathe(ctx, gx, gy, 2.5, 2.5, 33, 10, (z) => 2.7 - z * 0.105, '#ffe2a0', (az, z) => (z < 0.6 || z > 9.2 ? '#c9954a' : (az * 26) % 1 < 0.2 ? '#efc77c' : z < 6 && z > 2 ? '#fff3cc' : null), '#fffbe8');
});

/** Fitted kitchen: panelled units, oven and hob with a pan on, sink and tap, wall cupboards, hood, fridge. */
function kitchenUnit(it: IsoItem): Sprite {
  const col = String(it.p.c ?? '#f5f6fa');
  const steelK = col === '#dfe6e9';
  const f = 0.8;
  const worktop = steelK ? '#cbd3d7' : '#b98f62';
  const base: Draw = (ctx, gx, gy) => {
    B(ctx, gx, gy, 0.3, 0, 0, 33.7, 9, 1.5, '#23282c');
    B(ctx, gx, gy, 0, 0, 1.5, 34, 9.5, 11, mat(col));
    paintY(ctx, gx, gy, 9.5, 0, 34, 1.5, 12.5, (u, z) => {
      if (u > 3 && u < 13) {
        // oven: knobs, bar handle, dark window with a glow
        if (u < 3.3 || u > 12.7) return '#5d676d';
        if (z > 10.4) return (u - 3) % 2 < 0.8 && z > 11 && z < 12 ? '#f4f6f7' : '#3a4248';
        if (z > 9 && z < 9.8 && u > 4 && u < 12) return '#eef2f4';
        return u > 4.2 && u < 11.8 && z > 3.5 && z < 8.2 ? (z < 5 ? '#d9822b' : '#5a3a24') : '#4a545a';
      }
      const x = u < 3 ? u * 2.33 : (u - 13) % 7;
      const e = Math.min(x, 7 - x, z - 1.5, 12.5 - z);
      if (e < 0.25) return shade(col, f * 0.5);
      if (u > 13 && Math.abs(x - (Math.floor((u - 13) / 7) % 2 ? 1.2 : 5.8)) < 0.22 && z > 8 && z < 11) return '#6b767d';
      return u > 13 && e > 1.1 && e < 1.5 ? shade(col, f * 0.74) : null;
    });
    B(ctx, gx, gy, 0, 0, 12.5, 34, 10, 1.5, mat(worktop, 1.18));
    if (!steelK) top(ctx, gx, gy, 0.3, 0.3, 14, 33.5, 9.5, grain(shade(worktop, 1.16), 5, 3.2));
    // hob with rings, a pot and a frying pan
    top(ctx, gx, gy, 3, 2, 14.25, 10, 6.6, (u, w) => {
      for (const [i, j] of [[2.6, 1.9], [7.4, 1.9], [2.6, 4.9], [7.4, 4.9]]) {
        const d = Math.hypot(u - i, w - j);
        if (d < 1.4) return d > 1.05 ? '#8b969d' : d < 0.8 && i > 5 && j > 3 ? '#e2572b' : '#2b3035';
      }
      return u < 0.3 || w < 0.3 ? '#8b969d' : '#1c2125';
    });
    drum3(ctx, gx, gy, 5.6, 4.6, 14.5, 1.9, 5, '#a9b4ba', (_, z) => (z > 4.2 ? '#dfe6e9' : null), undefined, '#c8642e');
    rod(ctx, P(gx, gy, 3.4, 4.6, 18.5), P(gx, gy, 2.6, 4.6, 18.5), 1, '#2b3035');
    drum3(ctx, gx, gy, 10.4, 6.6, 14.5, 1.7, 1.25, '#3a4248', undefined, undefined, '#23282c');
    ball(ctx, P(gx, gy, 10.4, 6.6, 15.75).x, P(gx, gy, 10.4, 6.6, 15.75).y, 2, 1, '#fdfdf6', (nx, ny) => (nx * nx + ny * ny < 0.2 ? '#f6b92e' : null));
    rod(ctx, P(gx, gy, 11.6, 7.6, 15.5), P(gx, gy, 12.6, 9.6, 15.5), 1, '#2b3035');
    // inset sink, drainer grooves, swan-neck tap, dish rack
    top(ctx, gx, gy, 16, 2.2, 14, 11, 6, (u, w) => {
      if (u > 6.4) return w % 0.9 < 0.3 ? '#aab4ba' : '#d5dce0';
      if (u < 0.5 || u > 5.9 || w < 0.5 || w > 5.5) return '#e6ebee';
      return u < 1.2 || w < 1.8 ? '#8b969d' : Math.hypot(u - 3.4, w - 3.4) < 0.4 ? '#4a545a' : '#b3bdc2';
    });
    rod(ctx, P(gx, gy, 19, 1.6, 14), P(gx, gy, 19, 1.6, 21), 0.75, '#c3ccd1');
    for (let t = 0; t <= Math.PI; t += 0.15) { const q = P(gx, gy, 19, 2.9 - Math.cos(t) * 1.3, 21 + Math.sin(t) * 2); px(ctx, q.x - 0.25, q.y, 0.75, 0.75, '#dfe6e9'); }
    for (let k = 0; k < 4; k++) for (let t = 0; t < 1; t += 0.03) { const q = P(gx, gy, 23.6 + k * 0.9, 4.8 - Math.cos(t * Math.PI) * 1.6, 14.5 + Math.sin(t * Math.PI) * 4); px(ctx, q.x, q.y, 1, Math.sin(t * Math.PI) * 4 + 0.5, k % 2 ? '#e3e8ea' : '#fbfcfc'); }
    // chopping board with a loaf, storage jars
    B(ctx, gx, gy, 28.4, 5, 14, 4.6, 3.6, 0.75, mat('#c8965a'));
    ball(ctx, P(gx, gy, 30.4, 6.8, 15).x, P(gx, gy, 30.4, 6.8, 15).y - 1, 3, 1.9, '#c98a45', (nx) => (Math.abs((nx * 3) % 1) < 0.2 ? '#efcf96' : null));
    for (const [i, c] of [[29, '#d8432e'], [31, '#e9dcc0'], [33, '#7fb7a8']] as const) drum3(ctx, gx, gy, i, 2, 14, 0.8, 4, c, (_, z) => (z > 3.2 ? '#6b767d' : null), undefined, '#8b969d');
    // wall cupboards with the hood between them
    B(ctx, gx, gy, 13, 0, 28, 21, 5, 12, mat(col));
    paintY(ctx, gx, gy, 5, 13, 34, 28, 40, (u, z) => {
      const x = (u - 13) % 7;
      const e = Math.min(x, 7 - x, z - 28, 40 - z);
      return e < 0.25 ? shade(col, f * 0.5) : Math.abs(x - 1.2) < 0.22 && z > 29.5 && z < 32.5 ? '#6b767d' : e > 1.1 && e < 1.5 ? shade(col, f * 0.74) : null;
    });
    B(ctx, gx, gy, 0, 0, 28, 3, 5, 12, mat(col));
    B(ctx, gx, gy, 5.5, 0, 31, 5, 3.6, 12, mat('#c3ccd1'));
    B(ctx, gx, gy, 3, 0, 28, 10, 6, 3, mat('#cfd8dc'));
    paintY(ctx, gx, gy, 6, 3, 13, 28, 31, (u, z) => (z < 28.6 ? '#fff3cf' : Math.abs(z - 29.8) < 0.3 && u > 10 && u < 12 && (u * 2) % 1 < 0.6 ? '#2b3035' : null));
    // tall fridge at the end
    B(ctx, gx, gy, 34, 0, 0, 10, 10, 39, mat(shade(col, 0.96)));
    paintY(ctx, gx, gy, 10, 34, 44, 0, 39, (u, z) => {
      const x = u - 34;
      if (z < 1.5) return '#23282c';
      if (x < 0.3 || x > 9.7 || Math.abs(z - 25) < 0.3) return shade(col, f * 0.5);
      if (x > 1 && x < 1.7 && ((z > 14 && z < 23) || (z > 27 && z < 33))) return x < 1.4 ? '#8b969d' : '#59636a';
      if (x > 5 && x < 7.4 && z > 28.5 && z < 32 && !steelK) return z > 31.4 ? '#d8432e' : z % 1 < 0.4 ? '#9aa5ab' : '#fff7c9';
      return null;
    });
  };
  return prop(44, 10, (ctx, gx, gy, k) => {
    const q = P(gx, gy, 5.6, 4.6, 19.5);
    steam(ctx, q.x, q.y, k, 3);
  }, { frames: 3, fps: 3, base });
}

/** Dining table, laid: plates with food, cutlery, glasses, a dish and flowers; with a cloth in restaurants. */
function diningTable(it: IsoItem): Sprite {
  const { a, b } = it;
  const col = String(it.p.c ?? '#8b5e3c');
  const cloth = !!it.p.cloth;
  return prop(a, b, (ctx, gx, gy) => {
    top(ctx, gx, gy, 1, 1, 0, a - 2, b - 2, () => 'rgba(20,16,20,0.3)');
    for (const [i, j] of [[1, 1], [a - 2.4, 1], [1, b - 2.4], [a - 2.4, b - 2.4]]) B(ctx, gx, gy, i, j, 0, 1.4, 1.4, 11, mat(shade(col, 0.72), 1.2));
    B(ctx, gx, gy, 0.8, 0.8, 9, a - 1.6, b - 1.6, 2, mat(shade(col, 0.8)));
    B(ctx, gx, gy, 0, 0, 11, a, b, 1.75, mat(col, 1.14));
    const z = 12.75;
    if (cloth) {
      const linen = '#f4f1ea';
      top(ctx, gx, gy, 0, 0, z, a, b, (u, w) => (Math.abs(w - b / 2) < 1.6 ? (Math.abs(Math.abs(w - b / 2) - 1.3) < 0.15 ? '#d9b36a' : '#a83a34') : (Math.floor(u / 5.5) === u / 5.5 ? '#e6e1d6' : linen)));
      const hang = (f: number, along: number) => (u: number, y: number) => {
        const fold = Math.sin(u * 1.7) * 0.7;
        if (y < 6.6 + fold) return null;
        if (along === b && Math.abs(u - b / 2) < 1.6) return shade('#a83a34', f);
        return shade(linen, f * (y < 7.4 + fold ? 0.86 : Math.sin(u * 1.7) > 0.5 ? 0.9 : 1));
      };
      paintY(ctx, gx, gy, b, 0, a, 5.5, z, hang(0.82, a));
      paintX(ctx, gx, gy, a, 0, b, 5.5, z, hang(0.95, b));
    } else top(ctx, gx, gy, 0.3, 0.3, z, a - 0.6, b - 0.6, grain(shade(col, 1.12), a, 4));
    const FOOD: ((x: number, y: number) => void)[] = [
      (x, y) => { ball(ctx, x - 1, y, 1.8, 1, '#8a4a2a'); ball(ctx, x + 1.4, y - 0.3, 1.2, 0.9, '#5fae4e'); ball(ctx, x + 0.6, y + 0.7, 1, 0.6, '#f2c53d'); },
      (x, y) => { ball(ctx, x, y, 2.4, 1.3, '#eccb74'); ball(ctx, x, y - 0.5, 1.3, 0.8, '#c8402c'); },
      (x, y) => { for (let k = 0; k < 6; k++) ball(ctx, x + Math.cos(k) * 1.5, y + Math.sin(k) * 0.7, 1.1, 0.8, k % 3 ? '#5fae4e' : '#d8432e'); },
      (x, y) => { ball(ctx, x - 0.4, y - 0.2, 2.2, 1.1, '#ef9a72'); ball(ctx, x + 1.4, y + 0.6, 0.9, 0.7, '#f7e27a'); },
    ];
    const place = (i: number, j: number, n: number, glass: number) => {
      drum3(ctx, gx, gy, i, j, z, 1.75, 0.5, '#d6dcdf', undefined, undefined, '#ffffff');
      const q = P(gx, gy, i, j, z + 0.5);
      top(ctx, gx, gy, i - 1.3, j - 1.3, z + 0.5, 2.6, 2.6, (u, w) => (Math.abs(Math.hypot(u - 1.3, w - 1.3) - 1.15) < 0.14 ? '#dfe4e6' : null));
      FOOD[n % 4](q.x, q.y - 0.3);
      for (const [di, c] of [[-2.3, '#c3ccd1'], [2.1, '#c3ccd1']] as const) top(ctx, gx, gy, i + di, j - 1.2, z, 0.3, 2.4, () => c);
      drum3(ctx, gx, gy, i + 2.5, j + glass, z, 0.5, 2.5, n % 2 ? '#b8323a' : '#cfe7f1', (_, y) => (y > 1.8 ? '#e6f3f8' : null), undefined, '#eef8fc');
    };
    const seats = Math.max(1, Math.floor((a - 4) / 9));
    for (let k = 0; k < seats; k++) place(((k + 0.5) * a) / seats, 2.6, k + a, 1.6);
    // centrepiece
    const m = a / 2;
    if (cloth) {
      drum3(ctx, gx, gy, m - 2.4, b / 2, z, 0.55, 5, '#f7f2e2', undefined, undefined, '#fffbe8');
      const q = P(gx, gy, m - 2.4, b / 2, z + 5);
      px(ctx, q.x - 0.25, q.y - 2.5, 1, 2, '#ffd257');
      px(ctx, q.x - 0.25, q.y - 1, 1, 0.75, '#ff8a3a');
      drum3(ctx, gx, gy, m + 1.4, b / 2, z, 0.8, 3, '#7fb7a8', undefined, undefined, '#2f4a34');
      const r = P(gx, gy, m + 1.4, b / 2, z + 3);
      bunch(ctx, r.x, r.y, a + 3, 4.5, 3, 8);
    } else {
      drum3(ctx, gx, gy, m, b / 2, z, 2.4, 2.5, '#c8553d', (_, y) => (y > 1.8 ? '#e2806a' : null), undefined, '#7a3a22');
      const q = P(gx, gy, m, b / 2, z + 2.5);
      for (let k = 0; k < 8; k++) ball(ctx, q.x + Math.cos(k * 2.4) * (1 + (k % 3)), q.y - 0.4 + Math.sin(k * 2.4) * (0.5 + (k % 3) * 0.4), 1.3, 0.9, pick(['#e8a23a', '#5fae4e', '#d8432e', '#f2d489'], k));
      cup(ctx, gx, gy, m + 5, b / 2, z, '#4f86c6');
    }
    for (let k = 0; k < seats; k++) place(((k + 0.5) * a) / seats, b - 2.8, k + 1 + b, -1.6);
  });
}

/** The sofa seen from behind: it faces the TV on the left wall. */
function sofaY(it: IsoItem): Sprite {
  const col = String(it.p.c ?? '#40739e');
  return prop(9, 26, (ctx, gx, gy) => {
    for (const [i, j] of [[7.5, 1], [1, 24], [7.5, 24]]) B(ctx, gx, gy, i, j, 0, 1, 1, 1.5, '#5c3a21');
    B(ctx, gx, gy, 0.25, 0.25, 1.5, 8.5, 25.5, 3.5, mat(shade(col, 0.88)));
    cushion(ctx, gx, gy, 0.5, 0, 1.5, 8.5, 3, 9.5, col);
    cushion(ctx, gx, gy, 0, 3, 5, 6, 10, 3.5, shade(col, 1.1));
    cushion(ctx, gx, gy, 0, 13, 5, 6, 10, 3.5, shade(col, 1.1));
    cushion(ctx, gx, gy, 4.75, 3, 8, 1.75, 10, 7, shade(col, 1.06));
    cushion(ctx, gx, gy, 4.75, 13, 8, 1.75, 10, 7, shade(col, 1.06));
    cushion(ctx, gx, gy, 6.5, 0, 1.5, 2.5, 26, 14.5, shade(col, 0.95));
    paintX(ctx, gx, gy, 9, 0, 26, 2, 15, (u, z) => (z < 2.6 || Math.abs(u - 13) < 0.13 ? shade(col, 0.6) : h2(Math.floor(u * 4), Math.floor(z * 2), 3) % 9 === 0 ? shade(col, 0.8) : null));
    // a throw hanging over the back
    paintX(ctx, gx, gy, 9.05, 4, 9.5, 5.5, 15.5, (u, z) => (z < 6.5 ? ((u * 4) % 2 < 1 ? '#efe4cc' : null) : Math.floor((z - 6) / 1.5) % 3 === 0 ? '#c8553d' : '#efe4cc'));
    top(ctx, gx, gy, 6.7, 4, 16, 2.3, 5.5, (u) => (Math.floor(u * 2) % 3 === 0 ? '#d8694f' : '#fbf3e0'));
    cushion(ctx, gx, gy, 0.5, 23, 1.5, 8.5, 3, 9.5, col);
  });
}
/** Alphabet blocks: painted frames, a letter-like mark on every face. */
const toyBlocks = (): Sprite => prop(6, 6, (ctx, gx, gy) => {
  const block = (i: number, j: number, z: number, c: string, n: number) => {
    const w = '#f0d9ae';
    B(ctx, gx, gy, i, j, z, 2.8, 2.8, 6, { top: shade(w, 1.2), left: shade(w, 0.8), right: w });
    const face = (f: number, m: number) => (u: number, zz: number) => {
      const x = Math.floor(u * 4 - 0.01);
      const y = Math.floor((zz - z) * 2);
      if (x < 1 || x > 9 || y < 1 || y > 10) return shade(c, f);
      return x > 3 && x < 8 && y > 2 && y < 9 && [(x === 4 || x === 7 || y === 8 || y === 5), (x === 4 || y === 3 || y === 8 || (x === 7 && y !== 5)), (x === 4 || y === 3 || y === 8)][m % 3] ? shade(c, f * 0.8) : null;
    };
    paintY(ctx, gx, gy, j + 2.8, i, i + 2.8, z, z + 6, (u, zz) => face(0.82, n)(u - i, zz));
    paintX(ctx, gx, gy, i + 2.8, j, j + 2.8, z, z + 6, (u, zz) => face(1, n + 1)(u - j, zz));
    top(ctx, gx, gy, i, j, z + 6, 2.8, 2.8, (u, v) => (u < 0.3 || v < 0.3 || u > 2.5 || v > 2.5 ? shade(c, 1.15) : null));
  };
  block(0, 0.2, 0, '#d8432e', 0);
  block(3.1, 0, 0, '#2f7fc4', 1);
  block(0.2, 3.2, 0, '#3f9e5a', 2);
  block(1.6, 0.8, 6, '#f0b429', 4);
  ball(ctx, P(gx, gy, 4.8, 4.8).x, P(gx, gy, 4.8, 4.8).y - 1.8, 2.2, 2, '#8a5fc0', (nx) => (Math.abs(nx) < 0.25 ? '#f5f6fa' : null));
});

export function serviceSprite(it: IsoItem): Sprite | null {
  switch (it.kind) {
    case 'car': return car(it);
    case 'carLift': return carLift(it);
    case 'fireTruck': return fireTruck(it);
    case 'vendorCart': return vendorCart(it);
    case 'streetLamp': return streetLamp();
    case 'jugRack': return jugRack(it);
    case 'waterJug': return waterJug();
    case 'waterCart': return waterCart();
    case 'firePole': return firePole();
    case 'toolChest': return toolChest();
    case 'tireStack': return tireStack();
    case 'oilDrum': return oilDrum(it);
    case 'foam': return foam(it);
    case 'washBrush': return washBrush();
    case 'bucket': return bucket(it);
    case 'schoolDesk': return schoolDesk(it);
    case 'sculpture': return sculpture(it);
    case 'velvetRope': return velvetRope();
    case 'floorLamp': return floorLamp();
    case 'kitchenUnit': return kitchenUnit(it);
    case 'diningTable': return diningTable(it);
    case 'sofaY': return sofaY(it);
    case 'toyBlocks': return toyBlocks();
    default: return null;
  }
}
