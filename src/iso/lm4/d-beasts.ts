/** Small animals of part D: pixel creatures a few px tall, feet at (x, y). */
import { ell, line } from '../landmarkProps';
import { px, shade, type C2 } from '../raster';

/** Tiny pixel animals facing right (d = 1) or left (d = -1), feet at (x, y). */
export function beast(ctx: C2, x: number, y: number, kind: string, d = 1) {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => {
    const x0 = d > 0 ? x + dx : x - dx - w;
    px(ctx, x0, y + dy, w, h, c);
    if (w < 3 || h < 2) return;
    // back catches the light, belly falls into shade
    px(ctx, x0 + 0.5, y + dy, w - 1, 0.5, shade(c, 1.22));
    px(ctx, x0, y + dy + h - 0.5, w, 0.5, shade(c, 0.72));
  };
  if (!['bird', 'macaw', 'toucan', 'dolphin', 'gator'].includes(kind)) ell(ctx, x - 1, y, 5, 1, 'rgba(20,22,20,0.25)');
  switch (kind) {
    case 'cow':
      for (const lx of [-3, 2]) r(lx, -3, 1, 3, '#5a4030');
      r(-3, -6, 6, 3, '#8a5a3a');
      r(-1, -6, 2, 2, '#f5f6fa');
      r(3, -7, 2, 2, '#8a5a3a');
      return;
    case 'llama':
      for (const lx of [-2, 2]) r(lx, -3, 1, 3, '#d8c8b0');
      r(-2, -6, 5, 3, '#f0e6d6');
      r(2, -10, 2, 4, '#f0e6d6');
      r(3, -11, 2, 1, '#e6d8c0');
      r(3, -12, 1, 1, '#a08060');
      return;
    case 'horse':
      for (const lx of [-3, 2]) r(lx, -4, 1, 4, '#5a3a28');
      r(-3, -7, 7, 3, '#7a4a30');
      r(3, -10, 2, 4, '#7a4a30');
      r(4, -10, 2, 2, '#6a3a24');
      r(-4, -7, 1, 4, '#3a2418');
      return;
    case 'ox':
      for (const lx of [-3, 2]) r(lx, -3, 1, 3, '#6a5a4a');
      r(-3, -7, 7, 4, '#a89a88');
      r(4, -7, 2, 3, '#a89a88');
      r(4, -8, 3, 1, '#e8e0d0');
      return;
    case 'bear':
    case 'polar':
      for (const lx of [-3, 2]) r(lx, -2, 2, 2, kind === 'polar' ? '#d8dcd0' : '#4a3020');
      r(-4, -6, 8, 4, kind === 'polar' ? '#f5f3e8' : '#6d4c33');
      r(4, -6, 3, 3, kind === 'polar' ? '#f5f3e8' : '#6d4c33');
      r(6, -5, 1, 1, '#2d3436');
      return;
    case 'moose':
      for (const lx of [-3, 2]) r(lx, -5, 1, 5, '#3a2818');
      r(-3, -8, 7, 3, '#5a3a24');
      r(4, -9, 3, 3, '#5a3a24');
      r(3, -11, 5, 1, '#c8b090');
      r(3, -12, 1, 1, '#c8b090');
      r(7, -12, 1, 1, '#c8b090');
      return;
    case 'bison':
      for (const lx of [-3, 2]) r(lx, -3, 1, 3, '#2d1e14');
      r(-3, -6, 7, 3, '#5a4030');
      r(2, -8, 4, 5, '#3a2a1e');
      r(5, -5, 2, 2, '#2d1e14');
      return;
    case 'gator':
      r(-7, -2, 12, 2, '#3e5a30');
      r(5, -2, 4, 1, '#4a6a38');
      r(-11, -1, 4, 1, '#34502a');
      for (let k = 0; k < 5; k++) r(-6 + k * 2, -3, 1, 1, '#2e4424');
      return;
    case 'kangaroo':
      r(-2, -1, 3, 1, '#8a5a3a');
      r(-1, -7, 3, 6, '#b07a50');
      r(1, -9, 2, 2, '#b07a50');
      r(1, -10, 1, 1, '#8a5a3a');
      r(-4, -2, 3, 1, '#9a6a44');
      return;
    case 'wombat':
      r(-3, -3, 6, 3, '#7a6250');
      r(3, -3, 2, 2, '#6a5240');
      return;
    case 'dog':
      for (const lx of [-2, 2]) r(lx, -2, 1, 2, '#6a5a4a');
      r(-2, -4, 5, 2, '#c8b8a0');
      r(3, -5, 2, 2, '#c8b8a0');
      r(-3, -5, 1, 2, '#c8b8a0');
      return;
    case 'chicken':
      r(-1, -3, 3, 2, '#c0392b');
      r(1, -4, 1, 1, '#e74c3c');
      r(2, -3, 1, 1, '#f39c12');
      r(-2, -4, 1, 2, '#2d6a2a');
      r(0, -1, 1, 1, '#f39c12');
      return;
    case 'iguana':
      r(-4, -1, 7, 1, '#6a8a3a');
      r(3, -2, 2, 1, '#7a9a4a');
      r(-7, 0, 3, 1, '#5a7a2a');
      return;
    case 'jaguar':
      for (const lx of [-3, 2]) r(lx, -2, 1, 2, '#c8902a');
      r(-3, -4, 7, 2, '#e0a83a');
      r(-2, -4, 1, 1, '#3a2a1a');
      r(1, -3, 1, 1, '#3a2a1a');
      r(4, -5, 2, 2, '#e0a83a');
      r(-6, -4, 3, 1, '#c8902a');
      return;
    case 'stork':
      // long legs, full white body, dark wing tips, neck and heavy bill
      for (const dx of [-0.5, 1]) px(ctx, x + dx, y - 5, 0.5, 5, '#3a3230');
      ell(ctx, x, y - 6.5, 3, 1.7, '#cfd3d6');
      ell(ctx, x + d * 0.3, y - 7, 2.6, 1.4, '#f6f6f2');
      line(ctx, x - d * 1.2, y - 6, x - d * 4, y - 5, '#2f3236', 1);
      line(ctx, x + d * 2, y - 7.5, x + d * 3, y - 11, '#f6f6f2', 1);
      px(ctx, x + d * 2.2, y - 9.5, 1, 1, '#c0392b');
      px(ctx, x + d * 3 - 0.5, y - 12, 1.5, 1.5, '#2f3236');
      line(ctx, x + d * 3.5, y - 11, x + d * 6, y - 9.8, '#2f3236', 0.75);
      return;
    case 'prairiedog':
      r(0, -3, 2, 3, '#b08a5a');
      r(0, -4, 1, 1, '#9a7448');
      return;
    case 'cat':
      r(-2, -2, 4, 2, '#3d3d3d');
      r(2, -3, 2, 2, '#3d3d3d');
      r(2, -4, 1, 1, '#3d3d3d');
      r(-3, -4, 1, 2, '#3d3d3d');
      return;
    case 'bird':
      px(ctx, x - 2, y, 2, 1, '#2d3436');
      px(ctx, x + 1, y, 2, 1, '#2d3436');
      px(ctx, x, y + 1, 1, 1, '#2d3436');
      return;
    case 'macaw':
      r(0, -4, 2, 3, '#e74c3c');
      r(-1, -3, 1, 2, '#2e86de');
      r(1, -1, 1, 3, '#f1c40f');
      r(2, -4, 1, 1, '#f5f6fa');
      return;
    case 'toucan':
      r(0, -4, 2, 4, '#1e272e');
      r(1, -4, 1, 1, '#f5f6fa');
      r(2, -4, 3, 1, '#f39c12');
      r(2, -3, 2, 1, '#e74c3c');
      return;
    case 'dolphin':
      // leaping: arched back, pale belly, beak and flukes
      for (let k = -14; k <= 14; k++) {
        const u = k / 14;
        const y = -6 + u * u * 5;
        const w = 2.6 * Math.sqrt(1 - Math.abs(u) ** 1.6) + 0.5;
        r(u * 7, y - w / 2, 0.75, w, '#7d98ad');
        r(u * 7, y - w / 2, 0.75, w * 0.35, '#56728a');
        r(u * 7, y + w * 0.22, 0.75, w * 0.3, '#dbe6ec');
      }
      r(-1.5, -9.5, 1.5, 1, '#4f6a82');
      r(-1, -8.5, 2.5, 1.25, '#4f6a82');
      r(6.5, -1.5, 2, 1, '#7d98ad');
      r(-9, -2, 2.5, 1, '#4f6a82');
      r(-8.5, 0, 1.25, 1.5, '#4f6a82');
      r(4.5, -4, 0.5, 0.5, '#1c2830');
      return;
    case 'turtle':
      ell(ctx, x, y - 1, 3, 1.5, '#5a7a4a');
      r(3, -1, 2, 1, '#8a9a6a');
      return;
  }
}
