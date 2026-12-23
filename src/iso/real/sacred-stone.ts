/** Seljuk stone monuments (Erzurum's twin-minaret medrese, Divriği) and the Kaaba in the Great Mosque. */
import { prop, type LandmarkSprite, type Params } from '../landmarkProps';
import { h2, type C2 } from '../raster';
import {
  Scene, arcade, ashlar, band, brickwork, domeP, finial, iwan, model, mosaic, mul, over, paving, plain, tree, win, within,
  type Mat,
} from './sacred-kit';
import { minaret } from './sacred-ottoman';

const fr = (v: number) => v - Math.floor(v);

/** Deeply cut stone: interlaced stars, with a lit and a shaded edge. */
const lace = (c: number, p: number): Mat => (u, z) => {
  const x = fr(u / p) - 0.5;
  const y = fr(z / (p * 2.45)) - 0.5;
  const a = Math.abs(x) + Math.abs(y);
  const b = Math.max(Math.abs(x), Math.abs(y));
  return Math.abs(a - 0.5) < 0.09 || Math.abs(b - 0.32) < 0.07 ? mul(c, x + y > 0 ? 1.12 : 1) : a < 0.14 ? mul(c, 1.08) : mul(c, 0.68);
};
/** Swelling palmettes and discs, the wild carving of Divriği. */
const flora = (c: number, p: number): Mat => (u, z) => {
  const row = Math.floor(z / (p * 2.45));
  const x = fr(u / p + (row & 1) * 0.5) - 0.5;
  const y = fr(z / (p * 2.45)) - 0.5;
  const r = Math.hypot(x, y);
  const petal = 0.3 + 0.16 * Math.cos(Math.atan2(y, x) * (row & 1 ? 8 : 5));
  return r > petal ? mul(c, 0.62) : r > petal - 0.07 ? mul(c, x + y > 0 ? 1.16 : 0.96) : r < 0.09 ? mul(c, 0.7) : mul(c, x + y > 0 ? 1.05 : 0.88);
};
const cone = (s: Scene, i: number, j: number, z: number, r: number, h: number, n: number, c: number) => {
  // stone cone roof with a rib on every edge
  s.ngon(i, j, z, [[r, 0], [r, 1.6], [r * 0.94, 2], [0, h]], n, 0.5 / n, (u, y) => {
    const w = r * (1 - y / h) * Math.sin(Math.PI / n);
    return Math.abs(u) > w - 0.24 ? mul(c, 1.12) : fr(y / 3) * 3 < 0.5 ? mul(c, 0.84) : c;
  });
  finial(s, i, j, z + h, 4, 0x8a8f86);
};

/** Çifte Minareli Medrese: carved portal between fluted brick minarets, ruined at the top, and the great kümbet. */
function erzurum(): LandmarkSprite {
  const c = 0xa89684;
  return model(76, 56, (s) => {
    s.box(0, 0, 0, 76, 56, 2, paving(0xb9b2a6, 3, 2), 0x857e72);
    const cj = 27;
    const wall = ashlar(c, 4, 3, 2.6, 0.11);
    const side = over(wall, win({ o: 20, p: 8, w: 0.4, z0: 18, zs: 25, g: 0x3a322a, f: mul(c, 1.1), fw: 0.25 }), band(2, 5, mul(c, 0.82)), band(32, 34, mul(c, 1.08)));
    // ranges around the open court with its arcades
    const roof = paving(0xa59b8c, 4, 3);
    s.box(14, cj - 20, 2, 54, 8, 32, roof, side);
    s.box(14, cj + 12, 2, 54, 8, 32, roof, side);
    s.box(14, cj - 12, 2, 8, 24, 32, roof, over(wall, iwan(cj, 4.2, 2, 18, mul(c, 0.66), 0x3a322a, mul(c, 1.1))));
    s.box(58, cj - 12, 2, 10, 24, 32, roof, wall);
    s.flat(22, cj - 12, 36, 24, 2.4, paving(0xc4b9a6, 2.4, 6));
    s.wy(cj - 11.9, 22, 58, 2, 34, over(wall, win({ o: 25, p: 5, w: 1.7, z0: 2, zs: 12, k: 'p', g: 0x5a4e42, f: mul(c, 1.1) }), win({ o: 25, p: 5, w: 1.7, z0: 21, zs: 25, k: 'p', g: 0x5a4e42, f: mul(c, 1.1) }), band(18, 19.4, mul(c, 1.1))));
    // kümbet at the far end: twelve-sided drum with blind arches under a stone cone
    s.ngon(9.6, cj, 2, [[9, 0], [9, 52]], 12, 1 / 24, over(wall, win({ o: 0, w: 1.4, z0: 12, zs: 36, g: mul(c, 0.84), f: mul(c, 1.12), fw: 0.3 }), win({ o: 0, w: 0.35, z0: 20, zs: 28, k: 'q', g: 0x3a322a }), (u, z) => (z > 44 && z < 49 ? lace(c, 1)(u, z) : -1), band(49, 52, mul(c, 1.1))));
    cone(s, 9.6, cj, 54, 9.6, 36, 12, mul(c, 0.86));
    // façade: rounded corner towers, the projecting portal framed by bands of carving
    s.box(68, cj - 20, 2, 2, 40, 34, roof, over(wall, win({ o: cj - 13.4, w: 1.1, z0: 12, zs: 20, g: 0x3a322a, f: mul(c, 1.12), fw: 0.4 }), win({ o: cj + 13.4, w: 1.1, z0: 12, zs: 20, g: 0x3a322a, f: mul(c, 1.12), fw: 0.4 }), band(34, 36, mul(c, 1.1))));
    for (const j of [cj - 20, cj + 20]) {
      s.rev(69, j, 2, [[2.8, 0], [2.8, 34], [3.1, 35], [3.1, 36.6]], (az, z) => wall(az * 17, z), undefined, mul(c, 1.05));
    }
    const pw = 7.4;
    const portal: Mat = over(wall, (u, z) => {
      const e = Math.min(pw - Math.abs(u - cj), (54 - z) / 2.45);
      return e < 0.5 ? mul(c, 1.12) : e < 1.6 ? lace(c, 1.1)(u, z) : e < 1.9 ? mul(c, 0.7) : e < 2.6 ? mul(c, fr((u + z) * 0.7) < 0.5 ? 1.08 : 0.82) : -1;
    }, iwan(cj, 3.4, 2, 27, mul(c, 0.7), 0x33291f, mul(c, 1.14)), (u, z) => {
      const x = Math.abs(u - cj);
      return z > 28 && x < 3.2 * (1 - (z - 27) / 16) ? ((Math.floor(z / 2) + Math.floor(u * 1.6)) & 1 ? mul(c, 0.6) : mul(c, 1.04)) : -1; // muqarnas hood
    });
    s.box(68, cj - pw, 2, 5, 2 * pw, 52, mul(c, 0.95), portal, wall);
    // fluted brick minarets on carved bases, turquoise glaze woven in, crowns lost
    const br = 0xb06a48;
    for (const j of [cj - pw - 0.4, cj + pw + 0.4]) {
      const relief = (o: number): Mat => over(wall, (u, z) => {
        const x = Math.abs(u - o);
        const y = (z - 24) / 2.45;
        if (x > 1.7 || Math.abs(y) > 4) return -1;
        if (x > 1.45 || Math.abs(y) > 3.7) return mul(c, 1.14);
        // tree of life with the double-headed eagle
        return x < 0.2 || (y < 2 && Math.abs(fr(y * 0.8 + x * 0.6) - 0.5) < 0.2 && x < 1.1) || (y > 2 && Math.hypot(x - 0.4, y - 2.8) < 0.6) ? mul(c, 1.1) : mul(c, 0.66);
      }, band(50, 53, mul(c, 1.1)));
      s.box(66.4, j - 2.7, 2, 5.6, 5.4, 52, mul(c, 1.05), relief(j), relief(69.2));
      s.ngon(69.2, j, 54, [[2.7, 0], [2.4, 6]], 8, 1 / 16, brickwork(br, 3));
      const flute = (az: number, z: number) => {
        const a = fr(az * 16);
        const bump = Math.abs(a - 0.5) * 2;
        const k = bump > 0.78 ? 0.64 : a < 0.5 ? 1.08 : 0.92;
        if (z > 60) return mul(br, k);
        if (bump > 0.8) return fr(z / 2) < 0.5 ? 0x2f9a9a : mul(br, 0.7);
        return fr(z / 5 + (a < 0.5 ? a : 1 - a)) < 0.14 ? 0x3fb0ac : mul(br, k * (fr(z) < 0.35 ? 0.92 : 1));
      };
      s.rev(69.2, j, 60, [[2.3, 0], [2.3, 58], [2.7, 60], [2.7, 62]], (az, z) => (z > 57 ? (Math.floor(az * 28 + z) & 1 ? 0x2f9a9a : mul(br, 0.9)) : flute(az, z)), undefined, 0x8a5a40);
      // stump of the missing upper stage
      s.rev(69.2, j, 122, [[1.7, 0], [1.7, 9]], (az, z) => (z > 4 + (h2(Math.floor(az * 14), j | 0) % 5) ? -1 : brickwork(br, 5)(az * 10, z)), undefined, -1);
      s.flat(68.2, j - 1, 2, 2, 126, 0x6a4632);
    }
    for (const [i, j] of [[30, 53], [44, 53.4], [58, 53]]) tree(s, i, j, 2, 2.2, 0x5f8f3e, i);
  });
}

/** Great Mosque and Hospital of Divriği: plain walls, explosive portals, one pyramid roof and a stout minaret. */
function divrigi(): LandmarkSprite {
  const c = 0xd0ab74;
  return model(76, 56, (s) => {
    s.box(0, 0, 0, 76, 56, 2, (i, j) => (h2(Math.floor(i / 1.5), Math.floor(j / 1.5), 4) % 5 ? 0xb5a88a : 0xa0946f), 0x85795f);
    const cj = 25;
    const wall = ashlar(c, 6, 3.4, 3, 0.1);
    const f = over(wall, win({ o: 15, p: 12, w: 0.6, z0: 18, zs: 25, g: 0x3f3324, f: mul(c, 1.14), fw: 0.3 }), band(2, 5.4, mul(c, 0.8)), band(35, 36, mul(c, 0.8)), band(36, 38, mul(c, 1.1)));
    s.box(6, cj - 19, 2, 62, 38, 36, paving(0xb89c70, 3, 3), f);
    s.hip(8, cj - 17, 38, 58, 34, 3, 10, plain(0xb0946a, 2), 0xb59a70);
    // buttress towers at the corners
    for (const [i, j] of [[68, cj - 19], [68, cj + 19], [6, cj + 19]]) s.rev(i, j, 2, [[3, 0], [3, 34], [0, 44]], (az, z) => wall(az * 18, z));
    // tall octagonal pyramid over the mihrab, domes of mosque and hospital
    s.ngon(18, cj - 6, 40, [[7, 0], [7, 14]], 8, 1 / 16, over(wall, (u, z) => (z > 7 && z < 11.4 ? lace(c, 1.2)(u, z) : -1), band(12, 14, mul(c, 1.1))));
    cone(s, 18, cj - 6, 54, 7.6, 34, 8, mul(c, 0.84));
    s.ngon(40, cj, 40, [[4.6, 0], [4.6, 8]], 8, 1 / 16, over(wall, win({ o: 0, w: 0.7, z0: 1.6, zs: 4.6, g: 0x3f3324, f: mul(c, 1.12) })));
    cone(s, 40, cj, 48, 5, 15, 8, mul(c, 0.84));
    s.rev(56, cj + 7, 39, domeP(5, 9), (az, z) => mul(0xb0946a, fr(z / 2.4) < 0.24 ? 0.84 : fr(az * 14) < 0.08 ? 0.9 : 1));
    /** Portal: rings of giant leaves and discs around a deep niche, thick rolls on the frame. */
    const portal = (o: number, w: number, z1: number, style: number): Mat => (u, z) => {
      const x = Math.abs(u - o);
      const e = Math.min(w - x, (z1 - z) / 2.45);
      if (e < 0.5) return mul(c, u > o ? 1.02 : 1.14);
      if (e < 1.8) return flora(c, 1.2)(u, z);
      if (e < 2.2) return mul(c, 0.66);
      if (e < 2.8) return mul(c, fr(z / 3 + u * 0.4) < 0.5 ? 1.12 : 0.84);
      const zs = z1 * 0.46;
      const r = w - 3;
      const a = z < zs ? r : r * Math.sqrt(Math.max(0, 1 - ((z - zs) / (r * 3.1)) ** 1.8));
      if (x > a) return flora(c, style ? 2.2 : 1.8)(u, z);
      if (x > a - 0.6) return mul(c, 1.14);
      if (x > a - 1.5) return flora(c, 0.9)(u, z);
      if (x > a - 1.8) return mul(c, 0.55);
      if (x < 1.25 && z < 16) return x > 0.95 || z > 14.6 ? mul(c, 1.08) : 0x3a2a1c;
      if (z > 17 && z < 20) return lace(c, 0.9)(u, z);
      if (z > 23 && z < 30 && x < 1) return x < 0.7 && z > 24 && z < 29 ? 0x3a2a1c : mul(c, 1.1);
      return mul(c, u > o ? 0.66 : 0.8);
    };
    s.box(66, cj - 8, 2, 5, 16, 52, mul(c, 1.04), portal(cj, 8, 54, 0), wall);
    s.box(28, cj + 17, 2, 18, 5, 58, mul(c, 1.04), wall, portal(37, 9, 60, 1));
    // cylindrical minaret on the corner, one balcony
    minaret(s, 12, cj + 15, 38, c, { h: 58, r: 2.5, galleries: [40], cap: 16, capC: mul(c, 0.84) });
    for (const [i, j] of [[58, 51], [68, 52], [18, 52]]) tree(s, i, j, 2, 2.3, 0x6f8f45, i);
  });
}

export function seljuk(p: Params): LandmarkSprite {
  return p.k === 'divrigi' ? divrigi() : erzurum();
}

// ---------------------------------------------------------------- the Kaaba

/** The Haram: marble court, arcades on the far sides, the black-draped Kaaba and pilgrims circling it. */
export function kaaba(): LandmarkSprite {
  const a = 76;
  const c = 0xf0ebe0;
  const C = 40; // centre of the court
  const K = 6; // half side of the Kaaba
  const KH = 32;
  let still: ImageData | null = null;
  const stage = (s: Scene) => {
    // polished marble with the rings the prayer rows follow
    s.box(0, 0, 0, a, a, 2, (i, j) => {
      const r = Math.hypot(i - C, j - C);
      const t = fr(r / 3.2);
      return t < 0.09 ? 0xb9ad99 : h2(Math.floor(i / 1.6), Math.floor(j / 1.6), 3) % 6 ? 0xeeebe4 : 0xe4e0d7;
    }, 0xc9c2b4);
    // two storeys of arcades, roof terrace with parapet and small domes
    const stone = plain(c, 3, 0.03);
    const f = (o: number): Mat => over(stone, arcade({ o, p: 4, w: 1.45, z0: 2, zs: 11, k: 'p', c, f: 0xb9b0a0, fw: 0.3 }), arcade({ o, p: 4, w: 1.45, z0: 21, zs: 28, k: 'p', c, f: 0xb9b0a0, fw: 0.3 }), band(17, 18.4, 0xc9a24a), band(34, 35, 0xc9a24a), (u, z) => (z > 37.4 && fr(u * 1.2) < 0.45 ? 0xb9b0a0 : -1), band(35, 37, mul(c, 1.05)));
    s.box(0, 0, 2, a, 9, 38, paving(0xe4ded2, 3, 2), f(11), f(11));
    s.box(0, 9, 2, 9, a - 9, 38, paving(0xe4ded2, 3, 2), f(11), f(4.5));
    for (let k = 15; k < 70; k += 9) {
      s.rev(k, 4.6, 40, [[2.8, 0], [2.8, 2.4]], c);
      s.rev(k, 4.6, 42.4, domeP(2.8, 7.5, 0.5), 0xe2dccf);
      s.rev(4.6, k, 40, [[2.8, 0], [2.8, 2.4]], c);
      s.rev(4.6, k, 42.4, domeP(2.8, 7.5, 0.5), 0xe2dccf);
    }
    // gates
    s.box(34, 1, 2, 13, 9.6, 50, c, stone, over(stone, iwan(40.5, 4, 2, 26, 0xcdbf9f, 0x7a5a34, 0xc9a24a), mosaicBand(34, 47), band(50, 52, mul(c, 1.05))));
    s.box(1, 34, 2, 9.6, 13, 50, c, over(stone, iwan(40.5, 4, 2, 26, 0xcdbf9f, 0x7a5a34, 0xc9a24a), mosaicBand(34, 47), band(50, 52, mul(c, 1.05))), stone);
    for (const [i, j] of [[32, 5.5], [49, 5.5], [5.5, 32], [5.5, 49], [4.6, 4.6], [71, 5]]) minaret(s, i, j, 2, c, { h: 104, r: 1.9, galleries: [56, 84], cap: 15, capC: 0x5f9a78, gold: true });
    // the Kaaba on its marble footing
    s.box(C - K - 0.7, C - K - 0.7, 2, 2 * K + 1.4, 2 * K + 1.4, 1.6, 0xd9cfbd, 0xc9bca6);
    const kiswa = (o: number, door: boolean): Mat => (u, z) => {
      const y = z - 3.6;
      const x = u - o;
      if (y > 21.4 && y < 25.6) return y > 25 || y < 22 ? 0xe9c04a : h2(Math.floor(u * 3.4), Math.floor(y * 1.2), 5) % 3 ? 0xdcae3c : 0x5a4418;
      if (y > 17.4 && y < 20 && Math.abs(fr(x / 3) - 0.5) < 0.2) return 0xcf9f34;
      if (door && x > -4.4 && x < -1.4 && y > 4 && y < 16.6) return x < -4 || x > -1.8 || y > 15.8 || y < 4.6 ? 0xf0cc5a : Math.floor(u * 3) + Math.floor(y / 1.5) & 1 ? 0xd8a93a : 0xe6bd4c;
      if (y < 1.4) return 0xd9cfbd;
      // folds of black silk with the woven chevrons just showing
      const w = fr((y + Math.abs(fr(u / 1.5) - 0.5) * 5) / 4);
      return fr(u / 2.4) < 0.1 ? 0x101012 : w < 0.2 ? 0x34333a : 0x1f1e23;
    };
    s.box(C - K, C - K, 3.6, 2 * K, 2 * K, KH - 1.6, (i, j) => (Math.max(Math.abs(i - C), Math.abs(j - C)) > K - 0.6 ? 0x2a2a2e : 0xd6d0c4), kiswa(C, true), kiswa(C, false));
    // Hijr Ismail: low curved wall of white marble; the golden Maqam Ibrahim
    s.rev(C - K - 1, C, 2, [[5.6, 0], [5.6, 4.6]], c, (di) => di < -0.4, -1);
    s.ngon(C + 11.5, C - 2, 2, [[1, 0], [1, 2]], 8, 1 / 16, 0xd9cfbd, c);
    s.ngon(C + 11.5, C - 2, 4, [[0.85, 0], [0.85, 5]], 8, 1 / 16, (u) => (Math.abs(u) > 0.22 ? 0xe0b040 : 0x9fc0c4));
    s.rev(C + 11.5, C - 2, 9, domeP(1, 4, 1), 0xe8bd48);
  };
  const dot = (ctx: C2, x: number, y: number, w: number, h: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h);
  };
  return prop(a, a, (ctx, gx, gy, frame) => {
    if (!still) {
      const s = new Scene(ctx.canvas.width, ctx.canvas.height, gx, gy, a, a);
      stage(s);
      s.flush(ctx);
      still = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
    } else ctx.putImageData(still, 0, 0);
    // Tawaf runs anticlockwise. Each ring moves on by exactly one pair of pilgrims in four frames, so the loop is seamless.
    const crowd: [number, number, number][] = [];
    for (let r = 9.6, ring = 0; r < 27; r += r < 17 ? 0.95 : 1.5, ring++) {
      const pairs = Math.round((Math.PI * 2 * r) / (r < 17 ? 2.2 : 3.6));
      for (let k = 0; k < pairs * 2; k++) {
        const t = -((k / 2 + frame / 4 + (h2(ring, 7) % 9) / 9) / pairs) * Math.PI * 2;
        const q = r + (k & 1 ? 0.45 : 0);
        crowd.push([C + Math.cos(t) * q, C + Math.sin(t) * q, (k & 1) && ring % 3 !== 0 ? 1 + (ring % 2) : 0]);
      }
    }
    crowd.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
    for (const [i, j, kind] of crowd) {
      if (i < 11 || j < 11) continue;
      if (Math.hypot(i - C - 11.5, j - C + 2) < 1.9) continue;
      if (i < C - K && Math.hypot(i - C + K + 1, j - C) < 6.4) continue;
      // hidden behind the Kaaba?
      const near = Math.max(C - K - i, C - K - j, 0);
      if (near < Math.min(C + K - i, C + K - j, KH / 2)) continue;
      const x = gx + 2 * (i - j);
      const y = gy + i + j - 2;
      dot(ctx, x - 1.5, y, 2.5, 0.5, 'rgba(70,60,50,.35)');
      dot(ctx, x - 0.5, y - 2.5, 1.5, 3, ['#fdfcf8', '#26262c', '#e6ddcb'][kind]);
      dot(ctx, x - 0.5, y - 2.5, 0.5, 3, ['#cfcac0', '#17171b', '#bfb39c'][kind]);
      dot(ctx, x, y - 3.5, 1, 1, kind === 1 ? '#26262c' : '#8a5f44');
    }
  }, 4, 2);
}
const mosaicBand = (a: number, b: number): Mat => within(a + 0.6, b - 0.6, mosaic(0xe9e2d2, 0xc9a24a, 0x5f9a88, 1.6), 41, 48);
