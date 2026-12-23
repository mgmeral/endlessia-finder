/**
 * Ottoman imperial mosques: a great dome carried down to the walls by half domes, corner domes and
 * weight turrets, pencil minarets, and an arcaded courtyard on the +Y side.
 * Minaret axes and heights carry the mahya wire (see landmarkProps.ts): (62, 6) and (6, 62), or
 * (58, 8) and (8, 58) when there are only two.
 */
import type { Params } from '../landmarkProps';
import { S as str } from '../landmarkProps';
import {
  Scene, arcade, ashlar, band, coneP, cypress, domeP, finial, flutes, hx, lawn, model, mul, ngonRing, over, paving, plain, ribs, seams, strips, tree, win, within, type Mat,
} from './sacred-kit';

const GLASS = 0x36424f;

interface MinaretOpts {
  h: number; // top of the shaft above the terrace
  r?: number;
  galleries: number[]; // px above the terrace
  cap?: number;
  capC: number;
  gold?: boolean;
}
export function minaret(s: Scene, i: number, j: number, z: number, c: number, o: MinaretOpts) {
  const r = o.r ?? 1.7;
  const foot = 18;
  const wall = ashlar(c, 7, 3, 2);
  s.box(i - r - 0.7, j - r - 0.7, z, 2 * r + 1.4, 2 * r + 1.4, foot, mul(c, 1.05), over(wall, band(foot + z - 2, foot + z, mul(c, 1.04)), band(z, z + 2, mul(c, 0.86))));
  s.rev(i, j, z + foot, [[r + 0.75, 0], [r, 6]], c);
  const body = flutes(c, 14);
  let at = foot + 6;
  let rr = r;
  for (const g of o.galleries) {
    s.rev(i, j, z, [[rr, at], [rr, g - 5]], body);
    // corbelled out in three steps under a pierced parapet
    s.rev(i, j, z, [[rr + 0.1, g - 5], [rr + 0.35, g - 3.4], [rr + 0.35, g - 3], [rr + 0.75, g - 1.4], [rr + 0.75, g - 1], [rr + 1.1, g]], (az, y) => mul(c, (Math.floor(az * 22) + Math.floor(y / 1.6)) & 1 ? 0.8 : 0.98));
    s.rev(i, j, z, [[rr + 1.1, g], [rr + 1.1, g + 3.6]], (az, y) => (y > g + 2.9 || y < g + 0.6 ? mul(c, 1.06) : Math.floor(az * 34) & 1 ? mul(c, 0.68) : c), undefined, mul(c, 0.62));
    at = g + 0.5;
    rr -= 0.18;
  }
  s.rev(i, j, z, [[rr, at], [rr, o.h - 2], [rr + 0.25, o.h - 1.5], [rr + 0.25, o.h]], body);
  const cap = o.cap ?? 20;
  s.rev(i, j, z + o.h, [[rr + 0.55, 0], [rr * 0.5, cap * 0.55], [0, cap]], ribs(o.capC, 10));
  finial(s, i, j, z + o.h + cap - 1, 7);
}

/** Low drum with a window between every buttress, then a leaded dome and its gilded finial. */
export function drumDome(s: Scene, i: number, j: number, z: number, r: number, dh: number, h: number, c: number, lead: number, n: number, fin = 6, keep?: (di: number, dj: number) => boolean) {
  s.rev(i, j, z, [[r + 0.4, 0], [r + 0.4, 1], [r, 1], [r, dh - 1.2], [r + 0.35, dh - 1], [r + 0.35, dh]], (az, y) => {
    const a = (((az * n) % 1) + 1) % 1;
    if (y < 1 || y > dh - 1.3) return mul(c, 1.06);
    if (a < 0.26) return mul(lead, 0.95);
    return a > 0.4 && a < 0.86 && y > 1.8 && (y < dh - 3 || Math.abs(a - 0.63) < 0.14) && y < dh - 1.8 ? GLASS : c;
  }, keep);
  s.rev(i, j, z + dh, domeP(r + 0.15, h), ribs(lead, n, h * 0.93), keep);
  if (fin) finial(s, i, j, z + dh + h - 0.5, fin);
}
export function smallDome(s: Scene, i: number, j: number, z: number, r: number, c: number, lead: number, dh = 2.5, h = r * 1.9) {
  s.rev(i, j, z, [[r, 0], [r, dh]], (az, y) => (r > 2.4 && y > 0.8 && y < dh - 0.8 && (az * 12) % 1 > 0.6 ? GLASS : mul(c, 1.02)));
  s.rev(i, j, z + dh, domeP(r + 0.12, h), ribs(lead, r > 3 ? 20 : 12, h * 0.9));
  if (r > 1.7) finial(s, i, j, z + dh + h - 0.5, r > 3 ? 4 : 2.2);
}

/** Three rows of windows over a plinth, string courses and a cornice. */
function wallMat(c: number, z0: number, z1: number, p: number, o: number, rows = 3, seed = 1): Mat {
  const h = (z1 - z0 - 6) / rows;
  const layers: Mat[] = [band(z0, z0 + 3, mul(c, 0.88)), band(z1 - 2, z1, mul(c, 1.06))];
  for (let k = 0; k < rows; k++) {
    const b = z0 + 4 + k * h;
    layers.push(win({ o, p, w: p * 0.17, z0: b + 1, zs: b + h * 0.5, g: GLASS, f: mul(c, 1.12), k: k === 0 ? 'q' : 'r' }));
    if (k) layers.push(band(b - 0.8, b, mul(c, 0.93)));
  }
  return over(ashlar(c, seed), ...layers);
}

/** Arcaded courtyard with a dome over every bay and an ablution fountain. */
function court(s: Scene, i: number, j: number, a: number, b: number, z: number, h: number, c: number, lead: number, pave: number, bays = 9) {
  const w = 5;
  const pa = a / bays;
  const nb = Math.max(2, Math.round(b / pa));
  const pb = b / nb;
  s.flat(i, j, a, b, z + 0.5, paving(pave, 3, 4));
  const outer = (o: number, p: number) => over(ashlar(c, 21), band(z, z + 2, mul(c, 0.86)), win({ o, p, w: 0.8, z0: z + 3.5, zs: z + 8, k: 'q', g: GLASS, f: mul(c, 1.1) }), win({ o, p, w: 0.55, z0: z + h - 5.5, zs: z + h - 4.3, g: GLASS, f: mul(c, 1.1) }), band(z + h - 2, z + h, mul(c, 1.07)));
  const inner = (o: number, p: number) => over(plain(c, 5), arcade({ o, p, w: p / 2 - 0.35, z0: z, zs: z + h * 0.52, c, f: mul(c, 0.94), fw: 0.3 }), band(z + h - 1.5, z + h, mul(c, 1.07)));
  const roof = seams(lead, 2);
  s.box(i, j, z, w, b, h, roof, inner(j + pb / 2, pb), outer(i + 2.5, 5));
  s.box(i + a - w, j, z, w, b, h, roof, outer(j + pb / 2, pb), outer(i + a - 2.5, 5));
  s.box(i, j + b - w, z, a, w, h, roof, outer(j + b - 2.5, 5), outer(i + pa / 2, pa));
  // the inner side of the arcade against the hall
  s.box(i, j, z, a, w, h, roof, inner(j + 2.5, 5), inner(i + pa / 2, pa));
  for (let k = 0; k < bays; k++) for (const q of [j + w / 2, j + b - w / 2]) smallDome(s, i + pa * (k + 0.5), q, z + h, 1.9, c, lead, 1.2);
  for (let k = 1; k < nb - 1; k++) for (const q of [i + w / 2, i + a - w / 2]) smallDome(s, q, j + pb * (k + 0.5), z + h, 1.9, c, lead, 1.2);
  // gate in the middle of the outer range
  const m = i + a / 2;
  s.box(m - 3.4, j + b - w, z, 6.8, w + 0.8, h + 6, roof, ashlar(c, 3), over(ashlar(c, 3), win({ o: m, w: 1.7, z0: z, zs: z + h * 0.6, k: 'p', g: 0x4a382a, f: mul(c, 1.15), fw: 0.7 }), band(z + h + 4, z + h + 6, mul(c, 1.08))));
  smallDome(s, m, j + b - w / 2, z + h + 6, 2.3, c, lead, 2);
  const fj = j + b / 2;
  ngonRing(s, m, fj, z, 2.6, 6, 6, c, lead);
}

interface Imperial {
  c: number;
  lead: number;
  pave: number;
  hall: [number, number, number, number]; // i, j, a, b
  wall: number; // height of the hall walls
  R: number; // radius of the great dome
  halves: string; // sides with a half dome: x X y Y
  drum: number;
  dome?: number;
  bays?: number;
  court?: [number, number, number, number, number];
  corner?: number;
  exedra?: boolean;
  octagon?: boolean;
  gate?: boolean;
}
function imperial(s: Scene, o: Imperial) {
  const { c, lead, R } = o;
  const [hi, hj, ha, hb] = o.hall;
  const z0 = 4;
  const z1 = z0 + o.wall;
  const roof = seams(lead, 1.8);
  s.box(0, 0, 0, 68, 68, z0, paving(o.pave, 4, 2), ashlar(mul(o.pave, 0.86), 2, 2, 4));
  const p = ha / (o.bays ?? 9);
  const pj = hb / Math.round(hb / p);
  const ci = hi + ha / 2;
  const cj = hj + hb / 2;
  // the hall: on the +X side a two-storey gallery stands between the buttresses
  const side = over(
    wallMat(c, z0, z1, pj, hj + pj / 2, 3, 3),
    within(cj - hb * 0.3, cj + hb * 0.3, over(-1, arcade({ o: cj, p: pj, w: pj * 0.36, z0: z0 + 3, zs: z0 + o.wall * 0.26, c, f: mul(c, 1.06), fw: 0.3 }), arcade({ o: cj, p: pj / 2, w: pj * 0.16, z0: z0 + o.wall * 0.46, zs: z0 + o.wall * 0.6, c, f: mul(c, 1.06), fw: 0.2 }))),
  );
  s.box(hi, hj, z0, ha, hb, o.wall, roof, side, wallMat(c, z0, z1, p, hi + p / 2, 3, 5));
  for (const f of [-0.3, 0.3]) {
    s.box(hi + ha - 1, cj + f * hb - 1, z0, 2.6, 2, o.wall + 3, roof, ashlar(c, 9), ashlar(c, 9));
    s.box(ci + f * ha - 1, hj + hb - 1, z0, 2, 2.2, o.wall + 3, roof, ashlar(c, 9), ashlar(c, 9));
  }
  if (o.gate) {
    // tall portal niche on the front
    s.box(ci - 4, hj + hb, z0, 8, 1.4, o.wall + 5, roof, ashlar(c, 4), over(ashlar(c, 4), win({ o: ci, w: 2.4, z0, zs: z0 + 15, k: 'p', g: 0x6a5a48, f: mul(c, 1.14), fw: 0.7 }), win({ o: ci, w: 1, z0, zs: z0 + 8, k: 'q', g: 0x3a2a1e }), band(z1 + 3, z1 + 5, mul(c, 1.1))));
  }
  // half domes lean on the square under the great dome
  const zh = z1;
  const hd = R * 1.42;
  const zq = zh + 4 + hd * 0.8;
  const q = R + 1;
  const sides: Record<string, [number, number]> = { x: [-1, 0], X: [1, 0], y: [0, -1], Y: [0, 1] };
  const bays = R * 0.94;
  for (const k of o.halves) {
    const [di, dj] = sides[k];
    const keep = (u: number, v: number) => u * di + v * dj >= -0.1;
    const x = ci + di * q;
    const y = cj + dj * q;
    if (o.exedra)
      for (const t of [-1, 1]) {
        const ei = x + di * bays * 0.62 + (dj ? t * bays * 0.74 : 0);
        const ej = y + dj * bays * 0.62 + (di ? t * bays * 0.74 : 0);
        s.rev(ei, ej, zh, [[R * 0.4, 0], [R * 0.4, 3]], (az, z) => (z > 0.8 && z < 2.4 && (az * 16) % 1 > 0.5 ? GLASS : c));
        s.rev(ei, ej, zh + 3, domeP(R * 0.42, R * 0.75), ribs(lead, 18));
      }
    drumDome(s, x, y, zh, bays, 5, hd, c, lead, 26, 0, keep);
  }
  const arch = (u0: number, on: boolean): Mat => over(
    ashlar(c, 13),
    on ? () => -1 : over(-1, win({ o: u0, w: R * 0.86, z0: zh, zs: zh + 3, g: mul(c, 0.9), f: mul(c, 1.1), fw: 0.7 }), win({ o: u0, p: 2.6, a: u0 - R * 0.7, b: u0 + R * 0.7, w: 0.6, z0: zh + 5, zs: zh + 8, g: GLASS, f: mul(c, 1.12), fw: 0.25 }), win({ o: u0, p: 2.6, a: u0 - R * 0.55, b: u0 + R * 0.55, w: 0.6, z0: zh + 12, zs: zh + 15, g: GLASS, f: mul(c, 1.12), fw: 0.25 })),
    band(zq - 1.6, zq, mul(c, 1.08)),
  );
  s.box(ci - q, cj - q, zh, 2 * q, 2 * q, zq - zh, roof, arch(cj, o.halves.includes('X')), arch(ci, o.halves.includes('Y')));
  // weight turrets on the corners of the square, small domes over the corners of the hall
  for (const di of [-1, 1])
    for (const dj of [-1, 1]) {
      if (o.octagon) continue;
      const r = R * 0.17 + 0.3;
      s.ngon(ci + di * q, cj + dj * q, zh, [[r + 0.3, 0], [r + 0.3, zq - zh + 4], [r + 0.6, zq - zh + 5]], 8, 1 / 16, c);
      s.rev(ci + di * q, cj + dj * q, zq + 5, domeP(r + 0.5, r * 2.2, 0.4), ribs(lead, 8));
      const cr = o.corner ?? R * 0.42;
      if (cr) smallDome(s, ci + di * (ha / 2 - cr - 1.6), cj + dj * (hb / 2 - cr - 1.6), z1, cr, c, lead, 4);
    }
  drumDome(s, ci, cj, zq, R, o.drum, o.dome ?? R * 1.75, c, lead, R > 11 ? 40 : 32, 9);
  if (o.court) court(s, o.court[0], o.court[1], o.court[2], o.court[3], z0, o.court[4], c, lead, mul(o.pave, 1.04));
}

const lawns = (s: Scene, ...r: [number, number, number, number][]) => {
  for (const [i, j, a, b] of r) s.box(i, j, 4, a, b, 0.7, lawn(), 0x6b8a48);
};

export function ottoman(p: Params) {
  const c = hx(str(p.c, '#c8c3b8'));
  const lead = hx(str(p.dome, '#7f93a8'));
  const cap = mul(lead, 0.82);
  const pave = 0xc9c0ae;
  const base = { c, lead, pave };
  return model(68, 68, (s) => {
    switch (p.k) {
      case 'suleymaniye':
        // half domes only on the long axis, tympana full of windows on the sides
        imperial(s, { ...base, hall: [11, 5, 46, 39], wall: 29, R: 11, halves: 'yY', drum: 7, dome: 21, court: [11, 44, 46, 20, 14], corner: 3.6, exedra: true });
        for (const [i, j] of [[6, 6], [62, 6]]) minaret(s, i, j, 4, c, { h: 140, galleries: [70, 92, 113], capC: cap });
        for (const [i, j] of [[62, 62], [6, 62]]) minaret(s, i, j, 4, c, { h: 124, galleries: [84, 106], capC: cap });
        lawns(s, [58.5, 12, 7, 42]);
        for (const [i, j, r] of [[62, 18, 2.6], [62, 30, 3], [62, 41, 2.4]]) tree(s, i, j, 4.7, r, 0x5f8f3e, i + j);
        break;
      case 'selimiye':
        // one vast dome on eight piers, a slim minaret at each corner of the hall
        imperial(s, { ...base, hall: [9, 9, 50, 50], wall: 31, R: 15.5, halves: '', drum: 9, dome: 28, corner: 0, octagon: true, gate: true });
        selimiyeTop(s, c, lead);
        for (const [i, j] of [[6, 6], [62, 6], [6, 62], [62, 62]]) minaret(s, i, j, 4, c, { h: 140, r: 1.5, galleries: [66, 90, 114], capC: cap, cap: 24 });
        break;
      case 'camlica':
        imperial(s, { ...base, pave: 0xd6d1c6, hall: [11, 5, 46, 37], wall: 30, R: 9.8, halves: 'xXyY', drum: 9, dome: 21, court: [11, 42, 46, 22, 14], exedra: true });
        for (const [i, j] of [[6, 6], [62, 6], [6, 40], [62, 40]]) minaret(s, i, j, 4, c, { h: 140, galleries: [68, 91, 114], capC: cap });
        for (const [i, j] of [[6, 62], [62, 62]]) minaret(s, i, j, 4, c, { h: 124, galleries: [80, 104], capC: cap });
        break;
      case 'kocatepe':
        // high on a podium with wide stairs; four needle minarets at the corners
        s.box(5, 5, 4, 58, 58, 6, paving(0xd6d0c2, 3, 6), over(ashlar(mul(c, 0.94), 4), strips(8, 6, 0.5, 4, 10, mul(c, 1.02))));
        for (let k = 0; k < 6; k++) s.box(22, 63, 4, 24, 5 - k * 0.8, 1 + k, mul(c, 1.02), mul(c, 0.96));
        imperial(s, { ...base, hall: [12, 12, 44, 44], wall: 34, R: 10.8, halves: 'xXyY', drum: 8, dome: 22, exedra: true, gate: true });
        for (const [i, j] of [[6, 6], [62, 6], [6, 62], [62, 62]]) minaret(s, i, j, 4, c, { h: 140, r: 1.5, galleries: [72, 93, 114], capC: cap, cap: 25 });
        break;
      case 'eyupSultan':
        // smaller and pale, eight-pier dome, tomb and plane trees in the forecourt
        imperial(s, { ...base, hall: [14, 6, 40, 34], wall: 24, R: 9, halves: 'xXyY', drum: 6, dome: 16, court: [14, 40, 40, 22, 12], corner: 3.6 });
        for (const [i, j] of [[58, 8], [8, 58]]) minaret(s, i, j, 4, c, { h: 118, r: 1.6, galleries: [70, 92], capC: cap });
        lawns(s, [57, 14, 9, 48]);
        s.ngon(61.5, 44, 4.7, [[4, 0], [4, 14]], 8, 1 / 16, over(plain(c, 3), win({ o: 0, w: 0.7, z0: 3, zs: 7, g: GLASS, f: mul(c, 1.1) }), band(12, 14, mul(c, 1.06))));
        smallDome(s, 61.5, 44, 18.7, 3.6, c, lead, 2);
        for (const [i, j, r] of [[61, 20, 3.4], [61, 31, 3], [61.5, 57, 3]]) tree(s, i, j, 4.7, r, 0x5f8f3e, i + j);
        break;
      default:
        // Sultanahmet: four half domes, six minarets, courtyard as big as the hall
        imperial(s, { ...base, hall: [11, 5, 46, 37], wall: 27, R: 9.6, halves: 'xXyY', drum: 7, dome: 18, court: [11, 42, 46, 22, 13], exedra: true });
        for (const [i, j] of [[6, 6], [62, 6], [6, 40], [62, 40]]) minaret(s, i, j, 4, c, { h: 118, galleries: [58, 77, 96], capC: cap });
        for (const [i, j] of [[6, 62], [62, 62]]) minaret(s, i, j, 4, c, { h: 108, galleries: [72, 92], capC: cap });
        lawns(s, [58.5, 11, 7, 24]);
        for (const [i, j, r] of [[62, 17, 2.6], [62, 27, 3]]) tree(s, i, j, 4.7, r, 0x5f8f3e, i + j);
    }
  });
}

/** Selimiye: eight fluted turrets ring the dome, quarter domes fill the corners. */
function selimiyeTop(s: Scene, c: number, lead: number) {
  const z = 35;
  for (const di of [-1, 1])
    for (const dj of [-1, 1]) {
      s.rev(34 + di * 16, 34 + dj * 16, z, [[6.4, 0], [6.4, 6]], (az, y) => (y > 1.5 && y < 4.6 && (az * 20) % 1 > 0.5 ? GLASS : c));
      s.rev(34 + di * 16, 34 + dj * 16, z + 6, domeP(6.6, 11), ribs(lead, 22));
    }
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) / 8) * Math.PI * 2;
    const i = 34 + Math.cos(a) * 18.2;
    const j = 34 + Math.sin(a) * 18.2;
    s.ngon(i, j, z, [[1.7, 0], [1.7, 32], [2.1, 33]], 8, 1 / 16, ashlar(c, 3));
    s.rev(i, j, z + 33, coneP(2.1, 8), ribs(lead, 8));
  }
}

/** Ortaköy: a tall neo-baroque cube on the quay, bow windows all over, two Corinthian minarets. */
export function ortakoy(p: Params) {
  const c = hx(str(p.c, '#f1ece2'));
  const lead = hx(str(p.dome, '#8395a7'));
  return model(68, 68, (s) => {
    s.box(0, 0, 0, 68, 68, 4, paving(0xc9c3b6, 4, 2), ashlar(0xa8a196, 2, 2, 4));
    // the sultan's lodge, two storeys, behind and beside the prayer hall
    const lodge = (o: number) => over(plain(c, 4), win({ o, p: 4.4, w: 0.9, z0: 8, zs: 14, g: GLASS, f: mul(c, 0.9), bars: true }), win({ o, p: 4.4, w: 0.9, z0: 21, zs: 27, g: GLASS, f: mul(c, 0.9), bars: true }), strips(o + 2.2, 4.4, 0.35, 5, 34, mul(c, 1.05)), band(17, 18.5, mul(c, 0.93)), band(34, 36, mul(c, 1.06)));
    s.box(8, 14, 4, 16, 40, 32, seams(lead, 2), lodge(16.2), lodge(10.2));
    s.box(14, 8, 4, 40, 16, 32, seams(lead, 2), lodge(10.2), lodge(16.2));
    // the prayer hall: every wall is a great arch of glass between corner piers
    const z1 = 56;
    const wall = (u: number): Mat => over(
      plain(c, 9),
      win({ o: u, w: 10, z0: 8, zs: 36, g: mul(c, 0.93), f: mul(c, 1.05), fw: 1.2 }),
      win({ o: u, p: 6, a: u - 9.5, b: u + 9.5, w: 1.9, z0: 9, zs: 21, g: GLASS, f: mul(c, 1.06), bars: true, fw: 0.45 }),
      win({ o: u, p: 6, a: u - 9.5, b: u + 9.5, w: 1.9, z0: 31, zs: 40, g: GLASS, f: mul(c, 1.06), bars: true, fw: 0.45 }),
      strips(u, 24.6, 1.2, 6, z1 - 3, mul(c, 1.04)),
      band(26.5, 28.5, mul(c, 1.05)), band(z1 - 3.5, z1, mul(c, 1.07)), band(4, 7, mul(c, 0.86)),
    );
    s.box(21, 21, 4, 28, 28, z1 - 4, seams(lead, 2), wall(35), wall(35));
    // curved bow of windows on two fronts
    for (const [i, j] of [[49, 35], [35, 49]]) {
      s.rev(i, j, 4, [[7, 0], [7, 40], [7.4, 40.5], [7.4, 43]], (az, z) => {
        const a = (az * 14) % 1;
        if (z > 40 || z < 3 || (z > 21 && z < 23)) return mul(c, 1.06);
        if (a < 0.24) return mul(c, a < 0.1 ? 1.08 : 0.97);
        return a > 0.36 && a < 0.88 && ((z > 5 && z < 17) || (z > 26 && z < 37)) ? (Math.abs(a - 0.62) < 0.05 ? mul(GLASS, 1.5) : GLASS) : mul(c, 0.95);
      }, undefined, lead);
    }
    for (const [i, j] of [[21, 21], [49, 21], [21, 49], [49, 49]]) {
      s.ngon(i, j, 4, [[2, 0], [2, z1 + 4], [2.5, z1 + 5], [2.5, z1 + 7]], 8, 1 / 16, plain(c, 3));
      s.rev(i, j, z1 + 11, domeP(2.3, 6, 0.6), ribs(lead, 8));
    }
    drumDome(s, 35, 35, z1, 12.4, 9, 23, c, lead, 28, 8);
    for (const [i, j] of [[58, 8], [8, 58]]) minaret(s, i, j, 4, c, { h: 118, r: 1.35, galleries: [95], capC: mul(lead, 0.8), cap: 22 });
    // quay: bollards and a couple of plane trees
    for (let k = 4; k < 66; k += 8) s.rev(66.5, k, 4, [[0.45, 0], [0.45, 2], [0.7, 2.6]], 0x4a4d52, undefined, 0x5a5d62);
    tree(s, 60, 58, 4, 3.4, 0x5f8f3e, 5);
    tree(s, 58, 22, 4, 2.8, 0x6b9a45, 8);
  });
}

/** Muhammad Ali, Cairo citadel: alabaster below, silver domes, two needle minarets, a clock court. */
export function muhammadAli(p: Params) {
  const c = hx(str(p.c, '#d8cfc0'));
  const lead = mul(hx(str(p.dome, '#7f8fa6')), 1.12);
  return model(68, 68, (s) => {
    imperial(s, { c, lead, pave: 0xcdbb98, hall: [12, 5, 44, 37], wall: 32, R: 10, halves: 'xXyY', drum: 8, dome: 22, court: [12, 42, 44, 22, 14], corner: 4 });
    for (const [i, j] of [[58, 8], [8, 58]]) minaret(s, i, j, 4, c, { h: 140, r: 1.5, galleries: [74, 110], capC: mul(lead, 0.85), cap: 24 });
    // the French clock tower on the court wall
    s.box(8, 46, 4, 5, 5, 24, 0xb58a4a, plain(0xc9b489, 3));
    s.box(8.8, 46.8, 28, 3.4, 3.4, 10, 0xb58a4a, over(0x9a7a45, win({ o: 48.5, w: 1.1, z0: 31, zs: 33, g: 0xf3efe4 })), over(0x9a7a45, win({ o: 10.5, w: 1.1, z0: 31, zs: 33, g: 0xf3efe4 })));
    s.rev(10.5, 48.5, 38, domeP(1.9, 6, 0.8), 0x9a7a45);
    for (const [i, j] of [[62, 24], [62, 34], [62, 46]]) cypress(s, i, j, 4, 1.6, 26, i + j);
  });
}

/** Bursa Ulu Cami: a broad cut-stone hall under twenty equal domes, brick minarets. */
export function bursaUlu(p: Params) {
  const c = hx(str(p.c, '#d8cfc0'));
  const lead = hx(str(p.dome, '#8395a7'));
  const brick = 0xb9765a;
  return model(68, 68, (s) => {
    s.box(0, 0, 0, 68, 68, 4, paving(0xc9c0ae, 4, 2), ashlar(0xa79e8c, 2, 2, 4));
    const z1 = 36;
    const wall = (o: number, pp: number) => over(
      ashlar(c, 5, 3.4, 2.8, 0.1),
      win({ o, p: pp, w: pp * 0.4, z0: 6, zs: 25, k: 'p', g: mul(c, 0.86), f: mul(c, 0.95), fw: 0.4 }),
      win({ o: o - pp * 0.18, p: pp, w: 0.8, z0: 9, zs: 14, k: 'q', g: GLASS, f: mul(c, 1.08) }), win({ o: o + pp * 0.18, p: pp, w: 0.8, z0: 9, zs: 14, k: 'q', g: GLASS, f: mul(c, 1.08) }),
      win({ o: o - pp * 0.18, p: pp, w: 0.7, z0: 20, zs: 24, g: GLASS, f: mul(c, 1.08) }), win({ o: o + pp * 0.18, p: pp, w: 0.7, z0: 20, zs: 24, g: GLASS, f: mul(c, 1.08) }),
      band(z1 - 2, z1, mul(c, 1.06)), band(4, 6.5, mul(c, 0.88)),
    );
    s.box(8, 13, 4, 52, 42, z1 - 4, seams(lead, 2), wall(18.25, 10.5), wall(13.2, 10.4));
    for (let k = 0; k < 5; k++)
      for (let l = 0; l < 4; l++) {
        const i = 13.2 + k * 10.4;
        const j = 18.25 + l * 10.5;
        const open = k === 2 && l === 1; // the glazed dome over the fountain
        s.ngon(i, j, z1, [[4.7, 0], [4.7, 5]], 8, 1 / 16, over(ashlar(c, 3), win({ o: 0, w: 0.6, z0: 1, zs: 2.6, g: GLASS })));
        s.rev(i, j, z1 + 5, domeP(4.5, 9), ribs(open ? 0xb9d9e6 : lead, 20, 8.3));
        finial(s, i, j, z1 + 13.5, 3.5);
      }
    // marble portal on the front
    s.box(29, 54, 4, 10.4, 2.6, 38, lead, ashlar(mul(c, 1.1), 3), over(ashlar(mul(c, 1.1), 3), win({ o: 34.2, w: 3, z0: 4, zs: 23, k: 'p', g: mul(c, 0.72), f: mul(c, 1.2), fw: 0.6 }), win({ o: 34.2, w: 1.5, z0: 4, zs: 13, g: 0x4a3626, f: mul(c, 1.1) }), band(39, 42, mul(c, 1.2))));
    for (const [i, j] of [[58, 8], [8, 58]]) minaret(s, i, j, 4, brick, { h: 118, r: 2, galleries: [92], capC: mul(lead, 0.82), cap: 17 });
    for (const [i, j, r] of [[20, 62, 3.2], [48, 62, 3.4], [64, 40, 2.8]]) tree(s, i, j, 4, r, 0x5f8f3e, i + j);
    s.rev(34, 63, 4, [[2.6, 0], [2.6, 2.4], [3, 2.6], [3, 3]], mul(c, 0.95), undefined, 0x63b4d6);
  });
}
