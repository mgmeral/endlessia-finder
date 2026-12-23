/** Part B, the Levant and the Maghreb: Ur, Masada, the Baháʼí gardens, Bethlehem, Jerusalem,
 *  Damascus, the great citadels, Essaouira, Majorelle and Matmata. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { strata, SEA, SHOAL, len,
  along, bands, battlement, block, boat, bush, bx, camel, car, cast, clamp, cobble, columns, course, crag, cross, crowd, curtain, cypress, dome, drum, ell, faceI, faceJ, fbm, finial, flag, floor, free,
  gable, grass, h2, hillside, house, lamp, layer, line, minaret, over, palm, paving, person, pilasters, pine, poly, px, relief, ribbon, rock, roof, sand, scene, sea, shade, smooth, statue, steps, tower, tree, turn, village, vn, wins,
  type Sc, type Wall,
} from './b-kit';

/** Mud-brick or ashlar courses on a relief face. */
const brickFace = (c: string, seed: number, ch = 1.5) => {
  const t = [0.8, 0.88, 0.95, 1, 1.06].map((k) => shade(c, k));
  const j = shade(c, 0.7);
  return (u: number, z: number) => { const r = Math.floor(z / ch); const x = u / (ch * 1.5) + (r & 1) * 0.5; return z - r * ch < 0.4 ? j : x - Math.floor(x) < 0.16 ? t[0] : t[clamp(Math.floor(fbm(u / 6, z / 9, seed) * 4 + (h2(Math.floor(x), r, seed) % 3) * 0.5), 0, 4)]; };
};

/** Great Ziggurat of Ur: the battered mud-brick first stage with its buttressed face, the three
 *  converging stairways and the gatehouse, the ruined upper stage, excavations and palms. */
export function ziggurat(): LandmarkSprite {
  const A = { i0: 8, i1: 78, j0: 10, j1: 66 };
  const H = 44;
  const CJ = 38;
  const main = (i: number, j: number) => {
    const d = Math.min(i - A.i0, A.i1 - i, j - A.j0, A.j1 - j);
    if (d < 0) return -1;
    const groove = Math.abs(((Math.min(i - A.i0, A.i1 - i) < Math.min(j - A.j0, A.j1 - j) ? j - A.j0 : i - A.i0) % 7) - 3.5) < 1.1 ? 0.9 : 0;
    return Math.min(H, Math.max(0.5, ((d - groove) / 8) * H));
  };
  const upper = (i: number, j: number) => { const d = Math.min(i - 24, 62 - i, j - 23, 53 - j) - fbm(i / 4, j / 4, 7) * 2.4; return d < 0 ? -1 : H + Math.min(17 - fbm(i / 7, j / 7, 3) * 7, d * 6); };
  const hz = (i: number, j: number) => Math.max(main(i, j), upper(i, j), 1.5 + fbm(i / 12, j / 12, 5) * 3 - (i > 88 && i < 118 && j < 16 && ((i % 10) > 1.6 && (j % 8) > 1.4) ? 3 : 0));
  return scene('zigguratB', (s) => {
    const MB = '#c08f5c';
    const br = brickFace(MB, 4);
    const old = rock('#b48658', 6, 5);
    const dust = sand('#dcc194', 4);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.4, col: (i, j, z, g) => (g.slope === 9 ? '#b9986a' : g.top > H + 1 ? (g.slope > 0.8 ? old(i, j, z) : '#c79c6c') : g.slope > 0.8 && main(i, j) > 1 ? (z % 9 < 0.5 ? '#8a6238' : br(along(i, j, g), z)) : main(i, j) >= H - 1 ? (vn(i, j, 4) > 0.6 ? '#c79c6c' : '#bd9060') : dust(i, j)!) });
    const s0 = '#cda06c';
    // side stairs climbing along the face to the gatehouse
    const side = brickFace(shade(MB, 1.02), 8);
    const flight = (sd: number) => {
      for (let n = 0; n < 40; n++) {
        const t = (sd < 0 ? n : 39 - n) / 40; // painted back to front
        const j = sd < 0 ? 11 + t * 21 : 65 - t * 21;
        bx(s, 70, sd < 0 ? j : j - 0.6, 0, 11, 0.6, 1 + t * H, s0, shade(s0, Math.round(t * 40) % 2 ? 1.14 : 0.98));
      }
      faceI(s, 81, sd < 0 ? 11 : 44, sd < 0 ? 32 : 65, 0, H, (u, z) => { const h = ((sd < 0 ? u - 11 : 65 - u) / 21) * H; return z > h ? null : z > h - 1.6 ? shade(s0, 1.1) : side(u, z); });
    };
    flight(-1);
    // the central stair runs out from the face, between parapets
    const outer = (j: number, w: number, lift: number) => {
      for (let k = 0; k < 54; k++) bx(s, 80 + k * 0.62, j, 0, 0.62, w, Math.max(1, (1 - k / 54) * H) + lift, s0, shade(s0, lift ? 1.12 : k % 2 ? 1.14 : 0.98));
      faceJ(s, j + w, 80, 113.5, 0, H + lift, (u, z) => { const h = Math.max(1, (1 - (u - 80) / 33.5) * H) + lift; return z > h ? null : z > h - 1.4 ? shade(s0, 0.86) : shade(side(u, z), 0.8); });
    };
    outer(CJ - 5.4, 1.2, 2.6); outer(CJ - 4.2, 8.4, 0);
    for (let k = 0; k < 7; k++) { const i = 84 + k * 3.6; const q = s.q(i, CJ - 2 + (h2(k, 4) % 5), Math.max(1, (1 - (i - 80) / 33.5) * H) + 1); person(s.ctx, q.x, q.y, k); }
    outer(CJ + 4.2, 1.2, 2.6);
    flight(1);
    // the gatehouse where the three flights meet
    const gw: Wall = { c: '#c99a66', tex: 'brick', o: wins({ w: 1.9, z: 0, h: 9.5, sp: 100, at: 6.5, arch: true, glass: '#4a3320', trim: '#dcb27e' }) };
    block(s, 70, CJ - 6.5, H, 11, 13, 15, gw); battlement(s, 70, CJ - 6.5, H + 15, 11, 13, '#c99a66', { h: 2, step: 2.6 });
    for (const [i, j, z] of [[104, 58, 22], [113, 66, 25], [98, 74, 23], [120, 50, 21], [16, 76, 23], [28, 79, 20]] as const) palm(s, i, j, hz(i, j), z);
    for (let k = 0; k < 24; k++) { const h = h2(k, 6); const i = 84 + (h % 42); const j = 66 + ((h >>> 8) % 16); bush(s, i, j, hz(i, j) - 0.5, 1.4, '#9a9a5c'); }
    crowd(s, 96, 40, 28, 14, 9, 4, (i, j) => hz(i, j));
    crowd(s, 86, 3, 34, 14, 7, 8, (i, j) => Math.max(1, hz(i, j)), ['#e6d6b4', '#3f6a8a', '#b8653a']);
    car(s, 108, 76, hz(110, 78), '#f0f0ec', 'i', true);
  });
}

/** Masada: the flat-topped rock with sheer cliffs above the Dead Sea, Herod's palace terraces on its
 *  northern prow, the zigzag Snake Path, a cable car climbing from the visitor centre, salt crusts. */
export function masada(): LandmarkSprite {
  const CI = 50, CJ = 32;
  const TOP = 104;
  const rad = (i: number, j: number) => len((i - CI) / 39, (j - CJ) / 24) + (fbm(i / 8, j / 8, 5) - 0.5) * 0.2 + (fbm(i / 2.4, j / 2.4, 8) - 0.5) * 0.05;
  const shore = (j: number) => 107 + Math.sin(j * 0.1) * 3;
  const hz = (i: number, j: number) => {
    const d = rad(i, j);
    // cliff over a banked talus fan
    const tal = 48 * smooth(1.62, 0.95, d) * (0.8 + 0.34 * fbm(i / 5, j / 5, 4));
    const low = 1 + fbm(i / 9, j / 9, 6) * 7 * smooth(shore(j), 84, i);
    if (d < 0.8) return TOP + fbm(i / 9, j / 9, 3) * 2;
    if (d < 0.98) return Math.max(tal, TOP - ((d - 0.8) / 0.18) ** 0.8 * 58);
    return Math.max(low, tal);
  };
  return scene('masadaB', (s) => {
    s.still((s, ctx) => {
      const lime = rock('#c08a62', 9, 7);
      const scree = rock('#bf8d66', 4, 40);
      const dust = sand('#d8b088', 5);
      floor(s, 100, 0, 28, 84, (i, j) => { const e = i - shore(j); return e < 0 ? null : e < 1.6 + vn(j / 2, 3, 4) * 3 ? '#f6f3ea' : (e < 13 && vn(i / 3, j / 3, 8) > 0.72) ? '#e6f0ea' : vn((i - j) / 6, i + j, 3) > 0.7 ? '#8fd0cc' : e < 9 ? '#7cc4c0' : '#5cb0b4'; });
      relief(s, { i0: 0, j0: 0, a: 112, b: 84, hz: (i, j) => (i > shore(j) ? -1 : hz(i, j)), sun: 2.8, col: (i, j, z, g) => { if (g.slope === 9) return '#a87650'; const d = rad(i, j); if (z >= TOP - 1.5 && d < 0.83) return vn(i / 2, j / 2, 4) > 0.55 ? '#d9b88e' : '#cfab80'; if (d < 1) return z % 23 < 1.6 ? '#94664a' : lime(i, j, z); return g.slope > 0.45 ? scree(i, j, z * 0.3) : dust(i, j)!; } });
      // casemate wall and ruins on the summit
      const Z = TOP + 1;
      const R = '#dcbd92';
      const wl = (i: number, j: number, a: number, b: number, h: number) => block(s, i, j, Z, a, b, h, { c: R, tex: 'rubble' });
      for (let a = 0; a < 6.283; a += 0.035) { const i = CI + Math.cos(a) * 29.4, j = CJ + Math.sin(a) * 17.6; if (Math.cos(a) + Math.sin(a) < 0 && h2(Math.floor(a * 9), 3) % 5) bx(s, i, j, Z - 1, 1.2, 1.2, 4, R); }
      for (let k = 0; k < 7; k++) { wl(28 + k * 3.4, 20, 2.2, 9, 3.4); }
      wl(55, 18, 14, 1, 5); wl(55, 18, 1, 10, 5); wl(55, 27, 14, 1, 4); wl(68, 18, 1, 10, 3.5); wl(61, 19, 1, 8, 3.5);
      wl(34, 38, 13, 1, 4); wl(34, 38, 1, 7, 4); wl(34, 44.4, 13, 1, 3);
      block(s, 54, 34, Z, 9, 7, 7, { c: '#e2c69c', tex: 'ashlar', o: wins({ w: 0.7, z: 0, h: 5, sp: 9, at: 4, arch: true, glass: '#5f4028' }) });
      flag(s, 70, 30, Z, 14, ['#f4f4f0', '#4a7ab8', '#f4f4f0'], true, 7, 5);
      crowd(s, 40, 28, 30, 16, 12, 5, Z);
      for (let a = 0; a < 6.283; a += 0.035) { const i = CI + Math.cos(a) * 29.4, j = CJ + Math.sin(a) * 17.6; if (Math.cos(a) + Math.sin(a) >= 0 && h2(Math.floor(a * 9), 3) % 3) bx(s, i, j, Z - 1, 1.2, 1.2, 3, R); }
      // Herod's hanging palace: three terraces stepping down the prow on the left
      const pal: [number, number, number, number][] = [[20, 46, TOP - 14, 6.6], [18, 51, TOP - 36, 5.8], [17, 55.4, TOP - 56, 5.4]];
      for (const [i, j, z, r] of pal) {
        turn(s, i, j, z - 16, [[0, r + 2], [16, r + 1]], '#c99a70', { tex: course('#c99a70', r + 2, 4, 2, 1.6), top: '#dcc198' });
        const cs: [number, number, number?][] = [];
        for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283; cs.push([i + Math.cos(a) * r * 0.86, j + Math.sin(a) * r * 0.86, h2(k, Math.round(z)) % 3 ? 9 : 4]); }
        cs.sort((u, v) => u[0] + u[1] - v[0] - v[1]).forEach(([u, v, h]) => { const q = s.q(u, v, z); const n = h ?? 9; px(ctx, q.x - 1, q.y - n, 1, n, '#c4a67c'); px(ctx, q.x, q.y - n, 1, n, '#f0dcb6'); px(ctx, q.x - 1.5, q.y - n - 0.5, 3, 1, '#f6e6c6'); });
      }
      // the Snake Path
      const path: [number, number][] = [];
      let prev: { x: number; y: number } | null = null;
      for (let t = 0; t <= 1; t += 0.003) { const i = 104 - t * 26; const j = 42 + Math.asin(Math.sin(t * 40)) * 5 * (1 - t * 0.6); path.push([i, j]); const q = s.q(i, j, hz(i, j) + 0.6); if (prev && Math.abs(q.y - prev.y) < 6) { line(ctx, prev.x, prev.y + 0.5, q.x, q.y + 0.5, '#8f6244', 0.5); line(ctx, prev.x, prev.y, q.x, q.y, '#f2d8b0', 0.5); } prev = q; }
      for (let k = 0; k < 9; k++) { const [i, j] = path[20 + k * 24]; const q = s.q(i, j, hz(i, j)); person(ctx, q.x, q.y, k); }
      // cable-car stations
      block(s, 84, 62, hz(88, 66), 15, 12, 9, { c: '#e6cda4', tex: 'ashlar', o: wins({ w: 1.4, z: 1, h: 5, sp: 4, trim: '#f4e2c0', glass: '#5a7a88' }), top: '#d9bd92' });
      block(s, 73, 44, TOP - 24, 6, 5, 9, { c: '#e6cda4', tex: 'ashlar', J: wins({ w: 1.7, z: 1, h: 6, sp: 6, glass: '#4a3a2c' }), top: '#cfae82' });
      for (const j of [58, 70, 78]) palm(s, 101, j, hz(101, j), 17);
      car(s, 72, 77, hz(74, 78), '#f0f0ec', 'i', true); car(s, 82, 78, hz(84, 79), '#c23a2e');
      for (let k = 0; k < 24; k++) { const h = h2(k, 5); const i = 2 + (h % 96); const j = 68 + ((h >>> 8) % 15); bush(s, i, j, hz(i, j) - 0.5, 1.5, '#9a955c'); }
    });
    // cables and the two cars
    const { ctx } = s;
    const a = s.q(79, 47, TOP - 18), b = s.q(90, 64, hz(88, 66) + 10);
    line(ctx, a.x, a.y, b.x, b.y, '#33302e', 0.5); line(ctx, a.x + 3, a.y, b.x + 3, b.y, '#33302e', 0.5);
    for (const [t0, d, o] of [[0.2, 1, 0], [0.62, -1, 3]] as const) { const t = t0 + d * s.sway * 0.05; const x = a.x + (b.x - a.x) * t + o, y = a.y + (b.y - a.y) * t; px(ctx, x, y, 0.5, 3, '#33302e'); px(ctx, x - 3, y + 3, 6.5, 5, '#c8372c'); px(ctx, x - 2.5, y + 3.5, 5.5, 2, '#bfe0ea'); px(ctx, x - 3, y + 7.5, 6.5, 0.5, '#7a2018'); }
  }, 4, 2);
}

/** Bahá'í Gardens (Haifa): nineteen terraces of clipped lawns, flower beds and red-gravel paths on
 *  one axis, the golden-domed Shrine of the Báb on its colonnaded base, and the port below. */
export function bahai(): LandmarkSprite {
  const CJ = 40;
  const T = 5.4;
  const terr = (i: number) => { const n = Math.floor(i / T); const u = i - n * T; return Math.max(2, 122 - (n + smooth(3.6, T, u)) * 6.6); };
  const wild = (i: number, j: number) => smooth(28, 38, Math.abs(j - CJ) + (fbm(i / 7, j / 7, 4) - 0.5) * 9);
  // the wooded flank toward the viewer falls away to a broken edge
  const fall = (i: number, j: number) => (j < 64 ? 1 : 1 - 0.68 * smooth(66, 85, j + (fbm(i / 6, j / 6, 12) - 0.5) * 9) - (j > 80 ? smooth(80, 84, j) * 0.13 * vn(i / 2.6, 4, 5) : 0));
  const hz = (i: number, j: number) => { const w = wild(i, j); return w === 0 ? terr(i) : terr(i) * (1 - w) + (126 - (i / 102) * 122 + fbm(i / 9, j / 9, 6) * 8 - 2) * fall(i, j) * w; };
  return scene('bahaiB', (s) => {
    sea(s, 112, 0, 16, 84, SEA, { foam: false });
    s.still((s, ctx) => {
      const lawn = grass('#5f9f3e', 4);
      const wood = hillside({ grass: '#5a8a3c', rock: '#a08a68', steep: 1.4, seed: 5 });
      const flank = hillside({ grass: '#5a8a3c', rock: '#a08a68', steep: 2.1, seed: 5 });
      const pv = paving('#dcd2bc', 2, 2, 4);
      const cut = strata('#b09a74', 7, '#6f8a44');
      relief(s, {
        i0: 0, j0: 0, a: 103, b: 84, hz, sun: 3.4,
        col: (i, j, z, g) => {
          if (g.slope === 9) return cut(i, j, z, g);
          const d = Math.abs(j - CJ);
          if (wild(i, j) > 0.4) return (j > CJ ? flank : wood)(i, j, z, g);
          const u = i % T;
          if (d < 2.6) return (i * 1.6) % 1 < 0.35 ? '#c9c2b2' : '#f2ede0'; // the central stair
          if (d < 3.4) return '#fbf8ef';
          if (u > 3.5) return d < 16 ? (z % 2 < 0.6 ? '#d3cab6' : '#ece5d4') : lawn(i, j)!; // stone retaining walls
          if (d < 5) return '#c0603e';
          if (u < 0.9) return d < 26 ? (vn(i * 2, j * 2, 5) > 0.55 ? ['#e0483a', '#f0c23c', '#e87aa0'][Math.floor(d / 7) % 3] : '#3f7a30') : lawn(i, j)!;
          if (u < 1.7) return '#c0603e';
          return u > 3 && d < 27 ? '#3a7a30' : lawn(i, j)!;
        },
      });
      const L = layer();
      for (let n = 0; n < 18; n++) for (const sd of [-1, 1]) for (const d of [6.4, 11, 17, 24]) { const i = n * T + 2.5; const j = CJ + sd * d; if (n > 7 && n < 13 && d < 14) continue; L.add(i + j, () => (d === 11 || d === 24 ? cypress(s, i, j, hz(i, j), 12 + (n % 3)) : d === 6.4 ? (() => { const q = s.q(i, j, hz(i, j)); px(ctx, q.x - 1, q.y - 3, 2, 3, '#efe8d8'); ell(ctx, q.x, q.y - 4, 1.8, 1.4, '#4a8a3a'); px(ctx, q.x, q.y - 5, 0.5, 0.5, '#e0483a'); })() : bush(s, i, j, hz(i, j), 2, '#4f8f38'))); }
      for (let k = 0; k < 74; k++) { const h = h2(k, 15); const i = 2 + (h % 98); const j = k % 2 ? 1 + ((h >>> 8) % 9) : 73 + ((h >>> 8) % 10); L.add(i + j, () => (k % 3 ? tree(s, i, j, hz(i, j) - 0.5, 5 + (h % 3), '#4f8a3a') : pine(s, i, j, hz(i, j) - 0.5, 17, '#3f7040'))); }
      // houses of the German colony peeping from the trees
      for (let k = 0; k < 9; k++) { const i = 8 + k * 10; const j = k % 2 ? 76 : 4; L.add(i + j + 3, () => house(s, i, j, hz(i + 3, j + 2) - 5, 6, 5, 11, 4, { c: '#e6d6b6', tex: 'ashlar', o: wins({ w: 0.6, z: 6, h: 3, sp: 2.4 }) }, { c: '#c0603a', cover: 'tile' })); }
      // the Shrine: arcade, octagon, clerestory drum, gilded dome
      L.add(56 + CJ, () => {
        const Z = 62;
        const W = '#f2ecdc';
        block(s, 42, CJ - 16, Z - 26, 34, 32, 26, { c: '#e6dcc4', tex: 'ashlar', o: over(wins({ w: 1.2, z: 4, h: 13, sp: 5, arch: true, trim: '#f6efdf', glass: '#a89878' }), bands([23, 1.4, '#fbf6ea'])), top: null });
        floor(s, 42, CJ - 16, 34, 32, (i, j) => (i < 43 || i > 75 || Math.abs(j - CJ) > 15 ? '#fbf6ea' : Math.abs(j - CJ) > 13.6 || i < 44.4 || i > 73.6 ? '#4a8a34' : '#c0603e'), Z);
        for (const [i, j] of [[45, CJ - 13], [73, CJ - 13], [45, CJ + 13]] as const) cypress(s, i, j, Z, 14);
        block(s, 49, CJ - 11, Z, 21, 22, 18, { c: W, tex: 'ashlar', o: over(wins({ w: 1.15, z: 1, h: 12, sp: 3, at: 1.5, arch: 'point', trim: '#fffaf0', glass: '#8a806c' }), pilasters(3, 0.7, 0, 13, '#fffaf0', 0), bands([15, 1.4, '#fffaf0'])) });
        for (let k = 0; k <= 7; k++) { bx(s, 49 + k * 2.9, CJ + 10, Z + 18, 0.8, 0.8, 3, '#fffaf0'); bx(s, 69, CJ - 11 + k * 3, Z + 18, 0.8, 0.8, 3, '#fffaf0'); }
        turn(s, 59.5, CJ, Z + 18, [[0, 8.6], [10, 8.6]], W, { sides: 8, tex: (az, z) => { const m = ((az * 16) % 1) - 0.5; return z > 8.6 ? '#fffaf0' : Math.abs(m) < 0.24 && z > 1.6 && z < 6 + Math.sqrt(Math.max(0, 1 - (m / 0.24) ** 2)) * 1.8 ? '#5f7f9a' : null; }, top: W });
        for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + 0.39; const q = s.q(59.5 + Math.cos(a) * 8, CJ + Math.sin(a) * 8, Z + 28); px(ctx, q.x - 0.5, q.y - 7, 1, 7, '#fffaf0'); }
        drum(s, 59.5, CJ, Z + 28, 6, 13, '#f4eee0', 18, '#6d8aa0');
        turn(s, 59.5, CJ, Z + 41, [[0, 6.9], [1.4, 6.9]], '#e0b03c');
        dome(s, 59.5, CJ, Z + 42, 6.2, 17, '#e6b23a', { ribs: 14, bulb: 0.08, tex: (az, z) => ((Math.floor(z * 1.1) + Math.floor(az * 42)) % 5 === 0 ? '#f8dc7c' : null) });
        turn(s, 59.5, CJ, Z + 58.6, [[0, 1.4], [4, 1.2], [5, 1.6], [7, 0.2]], '#f0c850'); finial(s, 59.5, CJ, Z + 65, 5);
        crowd(s, 71, CJ - 10, 3, 22, 7, 4, Z);
        cypress(s, 73, CJ + 13, Z, 14);
      });
      L.run();
      crowd(s, 78, CJ - 2, 22, 4, 7, 4, (i, j) => hz(i, j));
      // the avenue and port at the foot
      floor(s, 102, 0, 11, 84, (i, j) => (i > 111 ? '#b9b0a0' : pv(i, j)));
      faceI(s, 113, 0, 84, -4, 0, (u) => (u % 4 < 0.4 ? '#7a7264' : '#9c9484'));
      const P = layer();
      for (let k = 0; k < 7; k++) { const j = 1 + k * 12; if (Math.abs(j + 4 - CJ) < 7) continue; P.add(j, () => house(s, 103, j, 0, 6, 9.6, 10 + (k % 3) * 2, 3.6, { c: ['#efe4cc', '#e2d2b0', '#f4ede0'][k % 3], tex: 'ashlar', o: wins({ w: 0.6, z: [1, 6], h: 3.4, sp: 2.4, arch: true }) }, { c: '#c0603a', cover: 'tile' })); }
      P.run();
      for (let j = 4; j < 84; j += 11) palm(s, 111, j, 0, 15);
      crowd(s, 109, CJ - 8, 3, 18, 7, 9);
    });
    boat(s, 121, 16 + s.sway * 0.3, 'cruise', '#f4f4f0', 'j');
    boat(s, 120, 50, 'sail', '#f4f4f0', 'j');
    boat(s, 122, 72, 'fishing', '#c23a2e', 'j');
  }, 4, 3);
}

/** Church of the Nativity (Bethlehem): the fortress-like basilica with its low blocked arch round
 *  the Door of Humility, the bell towers of the convents beside it, Manger Square and a minaret. */
export function nativity(): LandmarkSprite {
  return scene('nativityB', (s) => {
    const { ctx } = s;
    const C = '#dcc69c';
    const W: Wall = { c: C, tex: 'ashlar' };
    floor(s, 0, 0, 112, 78, paving('#d8cbb0', 3, 3, 5));
    const op = (...z: number[]) => wins({ w: 0.55, z, h: 4.4, sp: 3.6, arch: true, trim: '#eedcb8' });
    // St Catherine's, the Franciscan church, behind
    cast(s, 4, 4, 66, 14, 8);
    house(s, 4, 3, 0, 62, 13, 28, 8, { ...W, o: op(16) }, { c: '#b8583c', cover: 'tile' });
    block(s, 66, 5, 0, 8, 9, 36, { c: '#e4d0a8', tex: 'ashlar', I: over(wins({ w: 1.2, z: 0, h: 10, sp: 9, arch: 'point', trim: '#f4e6c6' }), bands([13, 1, '#f4e6c6'], [34, 2, '#f4e6c6'])) });
    block(s, 55, 14, 0, 8, 8, 62, { c: '#e4d0a8', tex: 'ashlar', o: over(wins({ w: 0.9, z: [30, 47], h: 9, sp: 4, at: 2, arch: true, trim: '#f4e6c6', glass: '#4a3a2c' }), bands([27, 1.2, '#f4e6c6'], [44, 1.2, '#f4e6c6'], [60, 2, '#f4e6c6'])) });
    turn(s, 59, 18, 62, [[0, 4.4], [2, 4]], '#e4d0a8', { sides: 8 }); dome(s, 59, 18, 64, 3.6, 9, '#8d9498', { ribs: 8 }); { const q = s.q(59, 18, 73); cross(ctx, q.x, q.y, 7); }
    // basilica: aisle, clerestory, lead roof, transept
    block(s, 4, 26, 0, 76, 27, 20, { ...W, o: op(11), top: null });
    roof(s, 4, 46, 20, 76, 7.6, 5, { c: '#8f979a', cover: 'metal' });
    house(s, 4, 32.5, 20, 77, 14, 13, 9, { ...W, o: wins({ w: 0.7, z: 4, h: 6, sp: 4.6, arch: true, trim: '#eedcb8' }) }, { c: '#8a9397', cover: 'metal' });
    house(s, 16, 26, 20, 13, 28, 13, 9, { ...W, o: wins({ w: 1, z: 3, h: 7, sp: 7, arch: true, trim: '#eedcb8' }) }, { c: '#8a9397', cover: 'metal' });
    // narthex front: patched masonry, the buttress, three ages of one door
    const J0 = 25;
    block(s, 80, J0, 0, 9, 30, 27, {
      ...W,
      I: over(free((u0, z, l) => {
        const u = u0;
        const x = u - 15;
        const ax = Math.abs(x);
        if (ax < 0.95 && z < 5) return shade('#241a14', l);
        if (ax < 1.7 && z < 6) return shade('#efdcb4', l);
        const pt = 13 - (ax / 3.4) ** 1.8 * 4; // the Crusader pointed arch
        if (ax < 3.4 && z < pt) return z > pt - 1.1 || ax > 2.7 ? shade('#efdcb4', l) : z % 1.8 < 0.4 ? shade('#a88f66', l) : shade('#c4ab7e', l);
        if (z > 16.4 && z < 19 && ax < 7) return z > 18 ? shade('#f2e2be', l) : (u * 1.4) % 1 < 0.4 ? shade('#a88f66', l) : shade('#e2cda2', l); // the first lintel cornice
        if (ax < 6 && z < 16.4) return z % 2 < 0.4 ? shade('#ae966c', l) : h2(Math.floor(u / 1.6), Math.floor(z / 2), 4) % 4 ? shade('#cdb486', l) : shade('#bfa678', l);
        return null;
      }), bands([25.4, 1.6, '#eedcb8'])),
    });
    battlement(s, 80, J0, 27, 9, 30, C, { solid: 1.6, h: 1.6 });
    for (let k = 0; k < 18; k++) bx(s, 89, J0 + 3, k, 5.4 - k * 0.29, 5, 1, k % 2 ? '#d2bc90' : '#c8b184', '#e6d4aa');
    gable(s, 'I', 85, J0 + 9, 12, 28, 6, W); { const q = s.q(85, J0 + 15, 33); cross(ctx, q.x, q.y, 6, '#efe4c8'); }
    // the Armenian convent projecting along the square, its belfry behind
    block(s, 62, 54, 0, 30, 11, 25, { c: '#d6bf94', tex: 'ashlar', seed: 5, o: over(wins({ w: 0.75, z: [4, 14], h: 5.4, sp: 4, trim: '#eedcb8', shut: undefined }), bands([12, 0.8, '#eedcb8'], [23.6, 1.4, '#eedcb8'])), top: '#cbb68c' });
    battlement(s, 62, 54, 25, 30, 11, '#d6bf94', { solid: 1.4, h: 1.4 });
    block(s, 30, 54, 0, 32, 11, 19, { c: '#dfca9f', tex: 'ashlar', seed: 7, o: wins({ w: 0.75, z: [3, 11], h: 5, sp: 4, arch: true, trim: '#eedcb8' }), top: '#cbb68c' });
    block(s, 62, 55, 25, 7.4, 7.4, 25, { c: '#e0cca2', tex: 'ashlar', o: over(wins({ w: 0.9, z: 11, h: 9, sp: 3.7, at: 1.85, arch: true, trim: '#f4e6c6', glass: '#4a3a2c' }), bands([8, 1, '#f4e6c6'], [23, 2, '#f4e6c6'])) });
    roof(s, 62, 55, 50, 7.4, 7.4, 7, { c: '#8a9397', cover: 'metal', hip: true }); { const q = s.q(65.7, 58.7, 57); cross(ctx, q.x, q.y, 6); }
    // the walled forecourt and the square
    for (let k = 0; k < 5; k++) block(s, 8 + k * 5, 68, 0, 5, 4, 3, { c: '#d2bc90', tex: 'ashlar' });
    for (const [i, j] of [[12, 64], [24, 62], [100, 12], [102, 24]] as const) { bx(s, i - 2, j - 2, 0, 4, 4, 1.4, '#cbb68c'); tree(s, i, j, 1, 7, '#7a9a58'); }
    cypress(s, 78, 20, 0, 22); cypress(s, 84, 17, 0, 24);
    minaret(s, 100, 70, 0, 58, '#ecdfc0', { r: 1.7, gal: [0.6], cap: '#8a9397', capH: 9, foot: 9 });
    for (let j = 16; j < 70; j += 17) lamp(s, 107, j, 0, 15);
    crowd(s, 91, 26, 19, 40, 34, 5);
    crowd(s, 70, 67, 26, 9, 10, 9);
  });
}

/** Church of the Holy Sepulchre (Jerusalem): the Crusader double portal (one side walled up, the
 *  Immovable Ladder under the window), the great grey rotunda dome, the smaller Catholicon dome and
 *  the truncated bell tower round the little parvis full of pilgrims. */
export function sepulchre(): LandmarkSprite {
  return scene('sepulchreB', (s) => {
    const { ctx } = s;
    const C = '#dbc59c';
    const HI = '#f0dfba';
    floor(s, 0, 0, 112, 78, paving('#cfc0a2', 3, 3, 4, 0.5));
    const mass = (i: number, j: number, a: number, b: number, h: number, seed: number, z = 0) => { block(s, i, j, z, a, b, h, { c: seed % 2 ? C : '#d3bc92', tex: 'ashlar', seed, o: over(wins({ w: 0.6, z: h > 20 ? [6, h - 10] : h * 0.4, h: 5, sp: 4.6, arch: true, trim: HI }), bands([h - 1.4, 1.4, HI])), top: '#cdb88e' }); };
    // the old city behind, small domed roofs
    mass(88, 2, 20, 14, 22, 3); dome(s, 95, 9, 22, 3.6, 5, '#e2d0a8'); dome(s, 103, 9, 22, 3.6, 5, '#e2d0a8');
    mass(60, 1, 26, 11, 30, 4); dome(s, 68, 6, 30, 3, 4, '#e2d0a8');
    mass(92, 18, 17, 16, 17, 5); dome(s, 100, 26, 17, 4, 6, '#e2d0a8');
    // rotunda block and its dome
    block(s, 4, 4, 0, 46, 38, 33, { c: C, tex: 'ashlar', o: over(wins({ w: 0.8, z: 20, h: 7, sp: 6, arch: true, trim: HI }), bands([31, 2, HI])), top: '#cdb88e' });
    { const q = s.q(22, 27, 33); ell(ctx, q.x - 5, q.y, 35, 16, 'rgba(60,46,30,0.24)'); }
    drum(s, 27, 23, 33, 14.6, 16, C, 26, '#5a6470');
    turn(s, 27, 23, 49, [[0, 15.6], [2, 15.6]], HI);
    dome(s, 27, 23, 51, 14.8, 28, '#8f999f', { ribs: 22, tex: (az, z) => (z % 4 < 0.4 ? '#7d878d' : (az * 22) % 1 > 0.44 && (az * 22) % 1 < 0.58 && z > 5 && z < 19 && Math.floor(z / 4) % 2 ? '#a9b4ba' : null) });
    turn(s, 27, 23, 78, [[0, 3], [5, 2.8], [6, 3.2], [9, 1.4], [10, 0]], '#d8dde0', { tex: (az, z) => (z < 5 && (az * 12) % 1 < 0.45 ? '#4a5661' : null) });
    { const q = s.q(27, 23, 87); cross(ctx, q.x, q.y, 11); }
    // the Catholicon, its white dome with a lantern
    block(s, 50, 12, 0, 38, 30, 30, { c: '#d6c096', tex: 'ashlar', seed: 6, o: over(wins({ w: 0.8, z: 17, h: 7, sp: 6, arch: 'point', trim: HI }), bands([28, 2, HI])), top: '#cdb88e' });
    drum(s, 66, 27, 30, 8, 10, '#e2d0a8', 12, '#5a6470');
    dome(s, 66, 27, 40, 8.4, 13, '#e6dcc4', { ribs: 12, tex: (az, z) => (z % 3 < 0.4 ? '#cfc4aa' : null) });
    turn(s, 66, 27, 53, [[0, 1.6], [4, 1.5], [6, 0]], '#e6dcc4'); { const q = s.q(66, 27, 59); cross(ctx, q.x, q.y, 9); }
    // bell tower: cut short, tall Gothic openings
    block(s, 24, 42, 0, 13, 13, 58, {
      c: '#d0b98e', tex: 'ashlar', seed: 8,
      o: over(free((u, z, l) => { const x = Math.abs(u - 6.5); const y = z - 33; const t = 18 - (x / 4.2) ** 1.7 * 6; if (z < 33 || x > 5) return null; if (x < 0.4 && y < 13) return shade(HI, l); if (x < 3.4 && y < t) return shade('#4a3a2c', 0.8 + l * 0.2); if (x < 4.4 && y < t + 2) return shade(HI, l); return null; }), wins({ w: 1.3, z: 12, h: 13, sp: 13, at: 6.5, arch: 'point', trim: HI }), bands([30, 1.4, HI], [54, 1.2, HI])),
    });
    battlement(s, 24, 42, 58, 13, 13, C, { solid: 1.2, h: 1.2 });
    // the façade: two storeys of paired pointed arches with goose-neck voussoirs
    const F0 = 37;
    block(s, F0, 42, 0, 30, 10, 38, {
      c: '#dcc69c', tex: 'ashlar', seed: 9,
      J: over(free((u, z, l) => {
        const n = u < 15 ? 0 : 1;
        const x = Math.abs(u - (n ? 22 : 8));
        const bay = (y: number, w: number, h: number, up: boolean) => {
          const t = h - (x / w) ** 1.8 * h * 0.3;
          if (x < w && y < t) {
            if (up) return y < h * 0.62 && Math.abs((x % 2.2) - 1.1) < 0.12 ? shade(HI, l) : x < 2.6 ? shade('#43505a', 0.8 + l * 0.2) : shade('#a88f66', l);
            if (n) return y % 2 < 0.4 ? shade('#a88f66', l) : shade('#c6ae82', l); // walled-up door
            return y > h * 0.62 ? (y < h * 0.7 ? shade(HI, l) : shade('#c0a87c', l)) : x < 3.3 ? shade(x < 0.25 ? '#2a1c12' : '#4f3520', l) : shade('#8f7650', l);
          }
          if (x < w + 1.7 && y < t + 2.2) return (Math.floor(Math.atan2(y - h * 0.62, x + 0.01) * 9) % 2 ? shade('#c4aa7c', l) : shade(HI, l));
          return null;
        };
        if (z > 16.6 && z < 19.4) return z > 18.6 || (u * 1.3) % 1 > 0.4 ? shade(HI, l) : shade('#a88f66', l);
        if (z < 16.6) { const b = bay(z, 4.4, 14, false); if (b) return b; const p = Math.abs(((u - 1.6 + 30) % 14) - 0) ; return p < 0.6 && z < 9.6 ? shade(z > 8.4 ? HI : '#b6bcb8', l) : null; }
        if (z > 21 && z < 35) return bay(z - 21, 3.8, 12, true);
        return z > 36 ? shade(HI, l) : null;
      }), bands([36, 2, HI])),
    });
    // the Immovable Ladder on the ledge under the right-hand window
    { const a = s.q(F0 + 19.5, 52.4, 19.4); for (const d of [0, 2]) line(ctx, a.x + d, a.y + d * 0.5, a.x + d + 1, a.y - 10 + d * 0.5, '#6d4426', 0.5); for (let k = 1; k < 6; k++) line(ctx, a.x + k * 0.17, a.y - k * 1.7, a.x + 2 + k * 0.17, a.y + 1 - k * 1.7, '#8a5a34', 0.5); }
    // Chapel of the Franks beside it, with the outside stair and small dome
    block(s, F0 + 30, 42, 0, 13, 15, 27, { c: '#d3bc92', tex: 'ashlar', seed: 5, o: over(wins({ w: 1.2, z: 13, h: 9, sp: 7, arch: 'point', trim: HI }), bands([25.4, 1.6, HI])) });
    drum(s, F0 + 36.5, 49.5, 27, 4.2, 4, '#dcc69c', 8); dome(s, F0 + 36.5, 49.5, 31, 4.4, 7, '#8f999f', { ribs: 8 });
    steps(s, F0 + 31, 57, 0, 5, 9, 12, 'j', '#d8c49c');
    mass(82, 42, 12, 26, 19, 7); mass(96, 38, 13, 18, 14, 8); dome(s, 88, 55, 19, 3.8, 5, '#e2d0a8');
    mass(4, 46, 17, 24, 20, 9); dome(s, 12, 57, 20, 4.4, 6, '#e2d0a8');
    // the parvis
    floor(s, 24, 56, 43, 18, paving('#e0d2b4', 2.4, 2.4, 6));
    for (let k = 0; k < 4; k++) bx(s, 26 + k * 9, 73, 0, 1, 1, 4, HI);
    crowd(s, 25, 56, 41, 19, 40, 5, 0, ['#23232a', '#f0ece0', '#8a4a34', '#3f6a8a', '#c9a24a', '#23232a', '#a8432f']);
    { const q = s.q(48, 67); person(ctx, q.x, q.y, 3, '#23232a', true); px(ctx, q.x + 2, q.y - 14, 0.5, 14, '#c9a24a'); px(ctx, q.x + 1, q.y - 12.5, 2.5, 0.5, '#c9a24a'); }
    crowd(s, 98, 58, 12, 18, 7, 4);
    cypress(s, 104, 70, 0, 20); tree(s, 98, 66, 0, 6, '#7a9a58');
  });
}

/** Umayyad Mosque (Damascus): the broad marble courtyard with arcades, the prayer hall facade with
 *  gold mosaics under the Dome of the Eagle, three minarets, the Dome of the Treasury on columns. */
export function umayyad(): LandmarkSprite {
  return scene('umayyadB', (s) => {
    const { ctx } = s;
    const C = '#dccba6';
    const HI = '#f2e6c8';
    floor(s, 0, 0, 128, 84, cobble('#cbb893', 5));
    const marble = paving('#f2eee4', 4, 4, 7);
    floor(s, 14, 34, 104, 40, (i, j) => { const c = marble(i, j); return (Math.floor(i / 4) + Math.floor(j / 4)) % 7 === 0 && c ? '#dfd8c8' : c; });
    const arc = wins({ w: 2, z: 0, h: 13, sp: 6.2, at: 3.1, arch: true, trim: HI, glass: '#6a5a44' }, { w: 0.65, z: 15.6, h: 5, sp: 3.1, at: 1.55, arch: true, trim: HI, glass: '#5a5448' });
    // glass mosaic: a gold ground with rows of trees and little pavilions
    const mosaic = (u: number, z: number, sp = 4.6) => {
      const m = Math.abs(((u % sp) + sp) % sp - sp / 2);
      const y = z % 9;
      const crown = len(m * 2, y - 5.6);
      if (crown < 2.7) return vn(u * 2, z, 5) > 0.5 ? '#4f8a4a' : '#39703f';
      if (m < 0.2 && y < 4) return '#6d5a2c';
      if (y < 0.7) return '#7fb0b0';
      if (sp / 2 - m < 0.5 && y < 3.4) return y > 2.6 ? '#a8503a' : '#f2e6c0';
      return h2(Math.floor(u * 2), Math.floor(z), 6) % 5 === 0 ? '#f4d676' : h2(Math.floor(u * 2), Math.floor(z), 8) % 4 === 0 ? '#cd9a30' : '#e0b03e';
    };
    const strip = free((u, z, l) => { const m = (u % 6.2) - 3.1; const t = 9.6 + 3.4 * Math.sqrt(Math.max(0, 1 - (m / 2) ** 2)); return z > t + 1 && z < 15 ? shade(vn(u * 1.6, z * 1.4, 4) > 0.7 ? '#5f8f4e' : vn(u, z, 7) > 0.5 ? '#e2b84a' : '#cd9a30', l) : null; });
    const wall: Wall = { c: C, tex: 'ashlar', o: over(arc, strip, bands([21.6, 1.4, HI])) };
    // Minaret of the Bride behind, back arcades
    const W1 = '#e2d2ae';
    // the prayer hall: three aisles under gabled lead roofs, the transept through the middle
    cast(s, 6, 4, 116, 26, 8);
    const hall = (i: number, a: number) => { block(s, i, 4, 0, a, 26, 23, { ...wall, top: null }); for (const j of [4, 12.6, 21.2]) roof(s, i, j, 23, a, 8.8, 7, { c: '#8a9196', cover: 'metal', ov: 0.4 }); };
    hall(6, 47);
    const spire = (i: number, h: number) => { // Qaitbay's minaret and the Minaret of Jesus
      block(s, i, 1.6, 23, 6, 6, h * 0.42, { c: W1, tex: 'ashlar', o: over(wins({ w: 0.6, z: [8, 22], h: 6, sp: 3, at: 1.5, arch: true, trim: HI }), bands([h * 0.42 - 2, 2, HI])) });
      turn(s, i + 3, 4.6, 23 + h * 0.42, [[0, 2.8], [h * 0.24, 2.6], [h * 0.245, 3.8], [h * 0.28, 3.8], [h * 0.285, 1.9], [h * 0.4, 1.8], [h * 0.405, 2.6], [h * 0.43, 2.6], [h * 0.435, 1.4], [h * 0.5, 1.3], [h * 0.6, 0]], W1, { sides: 8, tex: (az, z) => (z > h * 0.5 ? '#7a858b' : (az * 8) % 1 > 0.3 && (az * 8) % 1 < 0.7 && z > 4 && z < 14 ? '#5a5448' : z % 5 < 0.5 ? HI : null) });
      finial(s, i + 3, 4.6, 23 + h * 1.02, 6);
    };
    spire(7, 74);
    // the transept with its golden gable
    const TI = 53, TW = 23;
    block(s, TI, 3, 0, TW, 29, 38, {
      c: C, tex: 'ashlar', I: wins({ w: 0.9, z: 28, h: 6, sp: 4.4, arch: true, trim: HI }),
      J: over(free((u, z, l) => {
        const x = Math.abs(u - TW / 2);
        const big = 30 - (x / 8) ** 2 * 7; // the great arch holding three windows
        for (const c of [-6.6, 0, 6.6]) { const d = Math.abs(u - TW / 2 - c); const t = 11 + 3.6 * Math.sqrt(Math.max(0, 1 - (d / 2.5) ** 2)); if (d < 2.5 && z < t) return z < 9.4 && d > 0.2 ? shade('#5a4634', l) : shade('#3f4f5a', l); if (d < 3.2 && z < t + 1) return shade(HI, l); }
        if (x < 7.6 && z > 17.4 && z < big) { const m = Math.abs(((u - TW / 2 + 40) % 4.6) - 2.3 + 0); return m < 1.4 && z < 26 ? shade('#43505a', l) : shade(HI, l); }
        return z > 15 ? shade(mosaic(u - TW / 2, z + 1), l * 1.02) : null;
      }), bands([36.4, 1.6, HI])),
      top: null,
    });
    // pediment, also mosaic, over the transept roof
    roof(s, TI, 3, 38, TW, 29, 10, { c: '#8a9196', cover: 'metal', ridge: 'j', ov: 0.6 });
    faceJ(s, 32.05, TI, TI + TW, 38, 48, (u, z) => { const e = (1 - Math.abs(u - TI - TW / 2) / (TW / 2)) * 10 - (z - 38); return e < 0 ? null : e < 1.2 ? HI : shade(mosaic(u - TI - TW / 2, z + 1), 0.8); });
    turn(s, TI + TW / 2, 17, 38, [[0, 8.6], [17, 8.2]], C, { sides: 8, tex: (az, z) => { const m = ((az * 16) % 1) - 0.5; return z > 15.4 ? HI : Math.abs(m) < 0.24 && z > 7 && z < 12.4 ? '#4a5661' : z > 5 && z < 5.8 ? HI : null; }, top: C });
    dome(s, TI + TW / 2, 17, 55, 8, 19, '#7f8b92', { ribs: 16, point: 0.2 }); finial(s, TI + TW / 2, 17, 74, 9);
    hall(TI + TW, 46);
    spire(115, 88);
    // the west arcade, drawn from inside
    block(s, 6, 30, 0, 7, 48, 21, { c: C, tex: 'ashlar', I: over(arc, strip, bands([19.6, 1.4, HI])), J: wins({ w: 1, z: 6, h: 8, sp: 7, arch: true, trim: HI }), top: '#c4b48e' });
    // in the court: treasury, fountain, clock dome
    { const TI2 = 27, TJ = 46; const q = s.q(TI2 - 2, TJ + 2); ell(ctx, q.x - 2, q.y, 14, 6, 'rgba(60,50,40,0.24)');
      const cs: [number, number, number?][] = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + 0.39; cs.push([TI2 + Math.cos(a) * 4.6, TJ + Math.sin(a) * 4.6]); }
      columns(s, cs, 0, 13, '#d6cdbb', 0.75, 'corinthian');
      turn(s, TI2, TJ, 13, [[0, 5.6], [15, 5.6]], '#d3a43a', { sides: 8, tex: (az, z) => (z > 13.6 || z < 1 ? HI : (az * 8) % 1 < 0.05 ? HI : mosaic(az * 36 + 1.1, z + 1, 2.25)) });
      dome(s, TI2, TJ, 28, 5.6, 8, '#7f8b92', { ribs: 8 }); finial(s, TI2, TJ, 36, 4); }
    { const q = s.q(66, 53); ell(ctx, q.x, q.y, 13, 6.4, '#d9cfb8'); ell(ctx, q.x, q.y - 0.6, 11, 5.2, '#6aa9bc'); const cs: [number, number, number?][] = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283; cs.push([66 + Math.cos(a) * 4, 53 + Math.sin(a) * 4]); } columns(s, cs, 0, 11, '#efe6d2', 0.6, 'corinthian'); turn(s, 66, 53, 11, [[0, 5.2], [3, 5.2]], HI, { sides: 8 }); dome(s, 66, 53, 14, 4, 5, '#7f8b92'); }
    { const cs: [number, number, number?][] = []; for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + 0.39; cs.push([104 + Math.cos(a) * 3, 48 + Math.sin(a) * 3]); } columns(s, cs, 0, 10, '#efe6d2', 0.55, 'corinthian'); turn(s, 104, 48, 10, [[0, 4], [5, 4]], HI, { sides: 8 }); dome(s, 104, 48, 15, 3.8, 6, '#7f8b92', { ribs: 8 }); }
    crowd(s, 16, 36, 100, 36, 44, 5, 0, ['#23232a', '#f4f0e4', '#23232a', '#8a5a3a', '#4a6a8a', '#7a7a4a'], true);
    for (let k = 0; k < 30; k++) { const h = h2(k, 18); const q = s.q(78 + (h % 24), 58 + ((h >>> 8) % 12)); px(ctx, q.x, q.y - 1.5, 1.5, 1, '#8a9098'); px(ctx, q.x + 1, q.y - 2, 0.5, 0.5, '#5a6068'); }
    // the front range is kept low so the court shows; the Minaret of the Bride rises from it
    for (let i = 13; i < 118; i += 6.2) { if (i > 38 && i < 47) continue; block(s, i, 75, 0, 5, 3, 3, { c: C, tex: 'ashlar', top: HI }); }
    block(s, 39, 74, 0, 8, 8, 34, { c: '#d3bf94', tex: 'ashlar', o: over(wins({ w: 0.8, z: [8, 22], h: 7, sp: 4, at: 2, arch: true, trim: HI }), bands([18, 1, HI], [32, 2, HI])) });
    block(s, 40, 75, 34, 6, 6, 15, { c: W1, tex: 'ashlar', o: over(wins({ w: 0.8, z: 4, h: 7, sp: 3, at: 1.5, arch: true, trim: HI }), bands([13, 2, HI])) });
    turn(s, 43, 78, 49, [[0, 3.6], [2, 3.6], [2.1, 1.7], [11, 1.6], [11.1, 2.4], [13, 2.4], [13.1, 1.2], [17, 1.1], [26, 0]], W1, { sides: 8, tex: (_, z) => (z > 17 ? '#7a858b' : null) }); finial(s, 43, 78, 75, 5);
  });
}

// ================================================================ citadels

/** citadelB: Kalemegdan (the fortress plateau over the Sava meeting the Danube, clock tower gate,
 *  Victor monument), Krak des Chevaliers (concentric Crusader castle, great talus) and Aleppo
 *  (the paved glacis of the tell, the bridge climbing to the gate, souq roofs). */
export function citadel(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'krak');
  return style === 'kalemegdan' ? kalemegdan() : style === 'aleppo' ? aleppo() : krak();
}

function kalemegdan(): LandmarkSprite {
  // the plateau ends in a point between the two rivers
  const pts: [number, number][] = [[-2, 60], [18, 60], [26, 54], [34, 62], [48, 60], [56, 54], [64, 62], [78, 61], [92, 60], [90, 44], [83, 38], [91, 30], [89, 14], [90, -2], [-2, -2]];
  const inside = (i: number, j: number) => { let r = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [x, y] = pts[a], [u, v] = pts[b]; if (y > j !== v > j && i < ((u - x) * (j - y)) / (v - y) + x) r = !r; } return r; };
  const Z = 28;
  return scene('citadelB', (s) => {
    const { ctx } = s;
    const bank = (i: number, j: number) => Math.max(i - 101 + Math.sin(j * 0.13) * 2, j - 72 + Math.sin(i * 0.1) * 2);
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => (j > 72 && i < 101 + (j - 72) ? bank(i, j) : -1), foam: false, wide: 3, shoal: '#7a9a84' });
    sea(s, 0, 0, 128, 84, '#5f9484', { edge: (i, j) => (j > 72 && i < 101 + (j - 72) ? -1 : bank(i, j)), foam: false, wide: 3, shoal: '#8aa684' });
    const g = grass('#6f9f48', 4);
    const slope = hillside({ grass: '#6a9a44', rock: '#a08e70', steep: 1.5, seed: 5 });
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, sun: 4, hz: (i, j) => { const b = bank(i, j); return b > 0 ? -1 : inside(i, j) ? Z : 1 + Math.min(9, -b * 1.1) + fbm(i / 7, j / 7, 4) * 2; }, col: (i, j, z, q) => (inside(i, j) ? (Math.abs(j - 30 - Math.sin(i * 0.08) * 5) < 1.6 || Math.abs(i - 44) < 1.5 ? '#dccba4' : g(i, j)!) : bank(i, j) > -3 ? '#b6a888' : slope(i, j, z, q)) });
    const W = '#d8c8a4';
    const L = layer();
    for (let k = 0; k < 40; k++) { const h = h2(k, 23); const i = 3 + (h % 84); const j = 3 + ((h >>> 8) % 52); if (!inside(i + 3, j + 3) || Math.abs(i - 44) < 9 || (Math.abs(j - 30 - Math.sin(i * 0.08) * 5) < 5)) continue; L.add(i + j, () => tree(s, i, j, Z, 6 + (h % 3), ['#5f9440', '#6f9f48', '#87a048'][k % 3])); }
    // the clock tower gate and the military museum
    L.add(50 + 14, () => {
      block(s, 34, 8, Z, 22, 6, 15, { c: W, tex: 'ashlar', J: wins({ w: 2, z: 0, h: 9.5, sp: 100, at: 11, arch: true, trim: '#f0e4c4' }) }); battlement(s, 34, 8, Z + 15, 22, 6, W, { h: 2.4 });
      block(s, 41, 7, Z + 15, 8, 8, 30, { c: '#e2d4b2', tex: 'ashlar', o: over(free((u, z, l) => { const x = (u - 4) * 2; const d = len(x, z - 21.5); return d < 5 ? (d > 4.2 ? shade('#5a4a34', l) : (Math.abs(x) < 0.4 && z > 21.5) || (Math.abs(z - 21.5 - x * 0.5) < 0.4 && x > 0 && x < 2.6) ? '#23232a' : '#fbf8ee') : null; }), wins({ w: 0.7, z: 7, h: 5, sp: 4, at: 2, arch: true, trim: '#f0e4c4' }), bands([14, 1, '#f0e4c4'], [28.6, 1.4, '#f0e4c4'])) });
      roof(s, 41, 7, Z + 45, 8, 8, 9, { c: '#5f9a80', cover: 'metal', hip: true }); turn(s, 45, 11, Z + 52, [[0, 1.4], [5, 1.3], [8, 0]], '#5f9a80');
    });
    L.add(16 + 46, () => house(s, 6, 38, Z, 24, 11, 11, 7, { c: '#ecdfc0', tex: 'plaster', o: wins({ w: 0.7, z: 3, h: 5, sp: 3.4, trim: '#fff8e6' }) }, { c: '#b8583c', cover: 'tile', hip: true }));
    // Victor on his Doric column above the confluence
    L.add(82 + 54, () => { const i = 81, j = 53; block(s, i - 3, j - 3, Z, 6, 6, 5, { c: '#e6dcc4', tex: 'ashlar' }); turn(s, i, j, Z + 5, [[0, 1.8], [2, 1.3], [38, 1.05], [39, 1.7], [41, 1.7]], '#efe8d6', { tex: (az) => ((az * 18) % 1 < 0.35 ? '#cfc6b0' : null) }); const q = s.q(i, j, Z + 46); statue(ctx, q.x, q.y, 14, '#5a7f6c'); ell(ctx, q.x + 4, q.y - 10, 1.6, 1, '#5a7f6c'); });
    crowd(s, 40, 16, 46, 38, 22, 5, Z);
    L.run();
    // brick-topped ramparts
    curtain(s, [...pts], 'front', (i, j) => Math.max(2, 1 + Math.min(9, -bank(i, j) * 1.1)), Z + 2, '#cbb68e', { teeth: 0, thick: 3 });
    for (const [i, j] of [[34, 62], [64, 62], [91, 30]] as const) tower(s, i, j, 4, 4.4, Z + 2, '#d2be96', { roof: ['#b8583c', 11], slits: [18] });
    // Nebojša tower by the water
    tower(s, 95, 66, 3, 5, 30, '#d8c8a4', { roof: ['#a8543a', 11], slits: [10, 20] });
    for (let k = 0; k < 14; k++) { const h = h2(k, 41); const i = 3 + k * 6; const j = 66 + (h % 4); if (i < 88) tree(s, i, j, 5, 5, '#6a9a44'); }
    boat(s, 60, 79, 'cruise', '#f4f4f0'); boat(s, 116, 30, 'motor', '#f0f0ec', 'j'); boat(s, 118, 62, 'row', '#3f78b0', 'j');
  });
}

function krak(): LandmarkSprite {
  const CI = 58, CJ = 36;
  const G = 34;
  const oval = (r: number, n: number, sq = 0.66) => Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.2832 + 0.2; return [CI + Math.cos(a) * r * (1 + 0.1 * Math.cos(2 * a)), CJ + Math.sin(a) * r * sq] as [number, number]; });
  const O = oval(41, 13), N = oval(25, 7);
  const hz = (i: number, j: number) => { const d = len((i - CI) / 47, (j - CJ) / 31) + (fbm(i / 9, j / 9, 5) - 0.5) * 0.12; return 2 + (G - 2) * smooth(1.42, 0.9, d) + fbm(i / 8, j / 8, 3) * 4 * smooth(0.95, 1.2, d); };
  return scene('citadelB', (s) => {
    const C = '#dcc69a';
    const hill = hillside({ grass: '#7fa34c', rock: '#a8987a', steep: 0.95, seed: 6 });
    const yard = sand('#d3bf96', 4);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.4, col: (i, j, z, g) => (len((i - CI) / 41, (j - CJ) / 27) < 0.99 ? yard(i, j)! : Math.abs(j - 74 + (i - 70) * 0.05 + Math.sin(i * 0.12) * 2) < 1.4 ? '#d8c69c' : hill(i, j, z, g)) });
    const grove = (front: boolean) => { for (let k = 0; k < 44; k++) { const h = h2(k, 13); const i = 2 + (h % 124); const j = 2 + ((h >>> 8) % 80); if (len((i - CI) / 47, (j - CJ) / 32) < 1.12 || i + j > CI + CJ !== front) continue; if (k % 4) tree(s, i, j, hz(i, j) - 0.5, 4 + (h % 3), '#7a9a4a'); else cypress(s, i, j, hz(i, j), 15); } };
    grove(false);
    const ground = (i: number, j: number) => Math.min(G, hz(i, j)) - 1;
    const OT = G + 24;
    const at = (pt: [number, number][], front: boolean, fn: (i: number, j: number, k: number) => void) => pt.map((q, k) => [q, k] as const).filter(([[i, j]]) => (i - CI + j - CJ > 0) === front).sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1]).forEach(([[i, j], k]) => fn(i, j, k));
    curtain(s, O, 'back', () => G, OT, C, { teeth: 2.4 });
    at(O, false, (i, j) => tower(s, i, j, G, 4, 29, C, { slits: [12, 20] }));
    // the inner ward stands on its sloping glacis
    turnTalus(s, N, G, 22, C);
    const IT = G + 58;
    curtain(s, N, 'back', () => G + 40, IT, C, { teeth: 2.6 });
    at(N, false, (i, j, k) => tower(s, i, j, G + 30, 4.6 + (k % 2), 42, C, { slits: [12, 20] }));
    // Gothic hall, chapel and keep in the court
    const cw: Wall = { c: '#d3bb8e', tex: 'ashlar', o: wins({ w: 0.8, z: 4, h: 8, sp: 4, arch: 'point', trim: '#efdcb4' }) };
    block(s, 40, 28, G + 40, 24, 9, 22, cw); battlement(s, 40, 28, G + 62, 24, 9, C, { solid: 1.4, h: 1.4 });
    block(s, 62, 31, G + 40, 11, 14, 26, cw); battlement(s, 62, 31, G + 66, 11, 14, C, { h: 2.4 });
    flag(s, 67, 37, G + 66, 14, ['#f4f4f0', '#c23a2e', '#f4f4f0'], true, 7, 5);
    curtain(s, N, 'front', () => G + 20, IT, C, { teeth: 2.6, slits: 9 });
    at(N, true, (i, j, k) => tower(s, i, j, G + 14, 5.2 + (k % 2) * 0.8, 58, C, { slits: [22, 38, 48], batter: 1.6 }));
    crowd(s, CI - 10, CJ + 19, 26, 4, 8, 4, G);
    curtain(s, O, 'front', ground, OT, C, { teeth: 2.4, slits: 9 });
    at(O, true, (i, j) => { const z = ground(i, j) - 2; tower(s, i, j, z, 4.5, OT + 6 - z, C, { slits: [14, 26, 40], batter: 1.2 }); });
    // the gate with its ramp
    { const j = CJ - 4; block(s, 97, j - 4, ground(100, j) - 4, 6, 9, 32, { c: C, tex: 'ashlar', I: over(wins({ w: 2, z: 5, h: 12, sp: 9, arch: 'point', trim: '#efdcb4', glass: '#3a2a1c' }), wins({ w: 0.4, z: 22, h: 4, sp: 3, trim: null })) }); battlement(s, 97, j - 4, ground(100, j) + 28, 6, 9, C, { h: 2.4 }); }
    grove(true);
    crowd(s, 66, 72, 56, 5, 10, 5, (i, j) => hz(i, j));

  });
}
/** Smooth sloping stone skirt under an inner ward (Krak's great talus). */
function turnTalus(s: Sc, pts: [number, number][], z0: number, h: number, c: string) {
  const ci = pts.reduce((a, p) => a + p[0], 0) / pts.length, cj = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const t = brickFace(shade(c, 0.97), 5, 2);
  const inR = (i: number, j: number) => { let m = -1e9; for (let k = 0; k < pts.length; k++) { const [a, b] = pts[k], [e, f] = pts[(k + 1) % pts.length]; const l = len(e - a, f - b); m = Math.max(m, ((i - a) * (f - b) - (j - b) * (e - a)) / l); } return m; };
  relief({ ...s, gy: s.gy - z0 }, { i0: ci - 38, j0: cj - 26, a: 76, b: 52, sun: 7, hz: (i, j) => { const d = inR(i, j); return d > 6 ? -1 : d < 0 ? h + 18 : Math.max(0.5, h * (1 - d / 6) ** 0.8); }, col: (i, j, z, g) => t(along(i, j, g), z) });
}

function aleppo(): LandmarkSprite {
  const CI = 54, CJ = 37;
  const H = 50;
  const N = 16;
  const ring = Array.from({ length: N }, (_, k) => { const a = (k / N) * 6.2832 + 0.12; return [CI + Math.cos(a) * 31, CJ + Math.sin(a) * 20] as [number, number]; });
  const rr = (i: number, j: number) => len((i - CI) / 31, (j - CJ) / 20);
  const hz = (i: number, j: number) => { const d = rr(i, j); return d < 1.03 ? H : Math.max(0.6, H * (1 - (d - 1.03) / 0.46)); };
  return scene('citadelB', (s) => {
    const { ctx } = s;
    const C = '#dfca9e';
    const pv = cobble('#cdbb98', 5);
    const slab = brickFace('#d3bd92', 6, 2.6);
    const dirt = sand('#d8c59c', 3);
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3,
      col: (i, j, z, g) => {
        const d = rr(i, j);
        if (d < 1.03) return dirt(i, j)!;
        if (g.slope > 0.5) { const n = fbm(i / 6, j / 6, 7); return n > 0.6 ? (n > 0.67 ? '#a9a468' : '#bfae7e') : slab(Math.atan2((j - CJ) / 20, (i - CI) / 31) * 34, z); }
        return d < 1.68 ? '#a89a7c' : pv(i, j)!; // the dry moat at the foot
      },
    });
    const each = (front: boolean) => ring.map((q, k) => [q, k] as const).filter(([[i, j]]) => (i - CI + j - CJ > 0) === front).sort((a, b) => a[0][0] + a[0][1] - b[0][0] - b[0][1]).forEach(([[i, j], k]) => {
      if (k % 2 || (i > 80 && Math.abs(j - CJ) < 9)) return;
      const w = 7; block(s, i - w / 2, j - w / 2, H, w, w, 20, { c: C, tex: 'ashlar', seed: k, o: wins({ w: 0.35, z: [6, 13], h: 3, sp: 2.4, trim: null, glass: '#4a3a28' }) }); battlement(s, i - w / 2, j - w / 2, H + 20, w, w, C, { h: 2.4, step: 2 });
    });
    curtain(s, ring, 'back', () => H, H + 14, C, { teeth: 2.4 });
    each(false);
    // inside: the Great Mosque and its square minaret, ruins, the Ottoman barracks
    const L = layer();
    L.add(40 + 26, () => { block(s, 36, 24, H, 16, 11, 9, { c: '#d6c094', tex: 'ashlar', o: wins({ w: 0.7, z: 0, h: 6, sp: 4, arch: true, trim: '#f0e0ba' }) }); dome(s, 41, 29, H + 9, 3, 4, '#e2d0a8'); dome(s, 47, 29, H + 9, 3, 4, '#e2d0a8'); block(s, 50, 22, H, 5.4, 5.4, 44, { c: '#e4d2aa', tex: 'ashlar', o: over(wins({ w: 0.6, z: [16, 34], h: 5, sp: 2.7, at: 1.35, arch: true, trim: '#f4e8c8' }), bands([13, 1, '#f4e8c8'], [29, 1, '#f4e8c8'], [42, 2, '#f4e8c8'])) }); turn(s, 52.7, 24.7, H + 44, [[0, 1.8], [5, 1.7], [9, 0]], '#e4d2aa'); });
    L.add(64 + 40, () => { block(s, 60, 32, H, 17, 8, 12, { c: '#d6c094', tex: 'ashlar', o: wins({ w: 0.6, z: [2, 7], h: 3.4, sp: 3, trim: '#f0e0ba' }) }); battlement(s, 60, 32, H + 12, 17, 8, C, { solid: 1.2, h: 1.2 }); });
    L.add(40 + 44, () => { for (let k = 0; k < 6; k++) block(s, 34 + k * 4, 42 + (k % 2), H, 0.9, 6, 2 + (k % 3) * 1.6, { c: '#cdb68a', tex: 'rubble' }); for (let k = 0; k < 6; k++) { const a = 0.4 + k * 0.5; block(s, 66 + Math.cos(a) * 6, 46 + Math.sin(a) * 4, H, 1.4, 1.4, 1.6, { c: '#e4d2aa' }); } });
    for (const [i, j] of [[32, 34], [58, 44], [78, 30]] as const) L.add(i + j, () => cypress(s, i, j, H, 16));
    L.run();
    crowd(s, 40, 38, 36, 12, 12, 4, H);
    curtain(s, ring, 'front', () => H - 3, H + 14, C, { teeth: 2.4, slits: 7 });
    each(true);
    // the monumental gate and its stepped bridge on tall arches
    const J0 = CJ - 6;
    block(s, 80, J0 - 2, H - 22, 13, 16, 54, { c: '#e4d0a4', tex: 'ashlar', seed: 9, I: over(free((u, z, l) => { const x = Math.abs(u - 8); const t = 44 - (x / 3.6) ** 2 * 7; return x < 3.6 && z > 21 && z < t ? (z < 32 && x < 1.9 ? shade('#33241a', l) : shade('#9a845c', l)) : x < 4.4 && z > 21 && z < t + 1.6 ? shade('#f4e6c2', l) : z > 34 && z < 35.4 ? shade('#8a744e', l) : null; }), wins({ w: 0.6, z: 40, h: 5, sp: 3.2, arch: true, trim: '#f4e6c2' }), bands([47, 1.2, '#f4e6c2'])), J: over(wins({ w: 0.6, z: [28, 40], h: 5, sp: 4, arch: true, trim: '#f4e6c2' }), bands([47, 1.2, '#f4e6c2'])) });
    battlement(s, 80, J0 - 2, H + 32, 13, 16, C, { h: 2.6, step: 2.2 });
    const br = (i: number) => clamp((118 - i) / 25) * (H - 22 + 21) + 1;
    const mas = brickFace('#dcc798', 7, 2.4);
    for (let j = J0 + 1; j < J0 + 11; j += 0.5) for (let i = 93; i < 118; i += 0.5) { const z = br(i); const q = s.q(i, j, z + (j < J0 + 1.8 || j > J0 + 10 ? 2.6 : 0)); px(ctx, q.x - 0.5, q.y, 1.5, 1, j < J0 + 1.8 || j > J0 + 10 ? '#f0e0b8' : Math.floor(i * 1.2) % 2 ? '#d6c094' : '#c6af82'); }
    faceJ(s, J0 + 11, 93, 118, 0, H + 6, (u, z) => { const t = br(u) + 2.6; if (z > t) return null; const m = ((u - 93) % 6.2) - 3.1; const top = t - 8; if (Math.abs(m) < 2.2 && z < top - (m / 2.2) ** 2 * 3 && top > 4) return z > top - 2 ? '#7a6644' : '#5c4c34'; return z > t - 1 ? '#efdfb6' : mas(u, z); });
    crowd(s, 95, J0 + 3, 20, 6, 6, 4, (i) => br(i));
    tower(s, 121, CJ - 1, 0, 4.6, 26, '#dcc798', { slits: [12, 20] });
    // souq vaults and domes along the front
    for (let k = 0; k < 8; k++) { const i = 2 + k * 14; if (k === 7) continue; block(s, i, 75, 0, 13, 8, 8, { c: ['#d3bd92', '#dcc79c', '#cbb488'][k % 3], tex: 'ashlar', J: wins({ w: 1.4, z: 0, h: 5.6, sp: 4.4, arch: true, trim: '#efdfb6', glass: ['#6d3a2a', '#3f5a6a', '#5a4a2a'][k % 3] }) }); for (const a of [3, 9.6]) dome(s, i + a, 79, 8, 2.5, 3.4, '#e2d0a8'); }
    crowd(s, 100, 58, 26, 24, 14, 5);
    for (const [i, j] of [[8, 66], [20, 71], [122, 70]] as const) tree(s, i, j, 1, 6, '#7a9a4a');
  });
}

// ================================================================ Maghreb

/** Essaouira (Morocco): the Skala ramparts with their bronze cannons over the Atlantic, the harbour
 *  crammed with blue fishing boats, gulls and the white medina with blue doors. */
export function essaouira(): LandmarkSprite {
  const WI = 60;
  const edge = (i: number, j: number) => { const n = (fbm(i / 4, j / 4, 5) - 0.5) * 7; const land = Math.max(WI + 5 - i + n, j > 62 ? 82 - i : -9, j > 76 ? 99 - i : -9); return -land; };
  return scene('essaouiraB', (s) => {
    const { f } = s;
    sea(s, 56, 0, 72, 84, SEA, { edge, shoal: SHOAL, wide: 5 });
    s.still((s, ctx) => {
      { const st = cobble('#cdbb98', 4), bch = sand('#d9c08e', 4); floor(s, 0, 0, 104, 84, (i, j) => (i < WI ? st(i, j) : edge(i, j) < 0.3 ? bch(i, j) : null)); }
      // reef rocks under the wall
      const reef = rock('#7f6c54', 6, 4);
      relief(s, { i0: 56, j0: 0, a: 16, b: 63, hz: (i, j) => { const e = -edge(i, j); return e < 0 ? -1 : Math.min(7, 0.6 + e * 1.4 * crag(i / 3, j / 3, 7)); }, col: (i, j, z) => (z < 1.4 ? '#4f4436' : reef(i, j, z)), sun: 3 });
      const L = layer();
      village(L, s, () => 0, 2, 3, WI - 14, 66, { pal: ['#f6f2e8', '#efe8d8', '#fbf8f0', '#ece2cc'], roof: null, h: [13, 9], a: [8, 4], step: 10, seed: 6, shut: ['#2f6fae', '#3f82c0', '#2a5f9a'], trim: '#e2d2ac', gaps: 0.04 });
      L.add(26 + 34, () => { block(s, 24, 33, 0, 6, 6, 46, { c: '#efe4ca', tex: 'plaster', o: over(wins({ w: 0.7, z: [14, 32], h: 6, sp: 3, at: 1.5, arch: true, trim: '#d9bd86' }), bands([28, 1, '#d9bd86'], [43, 3, '#3f8a7a'])) }); battlement(s, 24, 33, 46, 6, 6, '#efe4ca', { h: 2, step: 1.8 }); block(s, 25.6, 34.6, 46, 2.8, 2.8, 9, { c: '#efe4ca', tex: 'plaster' }); dome(s, 27, 36, 55, 1.6, 3, '#3f8a7a'); finial(s, 27, 36, 58, 4); });
      L.run();
      // the Skala: terrace, crenellated parapet with embrasures, guns, the round bastion
      const S = '#d0ae78';
      block(s, WI - 12, 0, 0, 14, 62, 20, { c: S, tex: 'ashlar', I: free((u, z, l) => (z < 5 && vn(u, z, 5) > 0.35 ? shade('#8a7a58', l) : z > 17 && z < 18.2 ? shade('#ecd2a0', l) : null)), top: '#d8bc8c' });
      for (let k = 0; k < 8; k++) { const j = 4 + k * 7.2; const q = s.q(WI - 5, j, 20); const e = s.q(WI + 1, j, 24); ell(ctx, q.x - 1, q.y + 1.4, 4, 1.8, 'rgba(50,38,24,0.3)'); px(ctx, q.x - 3, q.y - 2.5, 5, 2.5, '#6d4a2e'); line(ctx, q.x - 1, q.y - 3.5, e.x, e.y, '#4a6a58', 2.5); line(ctx, q.x - 1, q.y - 4.5, e.x, e.y - 1, '#8fae8e', 0.5); ell(ctx, q.x - 2, q.y - 3.5, 1.5, 1.5, '#5f7f68'); }
      crowd(s, WI - 11, 2, 4, 56, 12, 5, 20);
      for (let j = 0; j < 61; j += 3.6) { block(s, WI + 0.6, j, 20, 1.6, 2.2, 6, { c: S, tex: 'ashlar', top: '#ecd2a0' }); const q = s.q(WI + 1.4, j + 1.1, 26); poly(ctx, [[q.x - 3, q.y], [q.x + 0.5, q.y + 1.5], [q.x + 3, q.y - 0.5], [q.x, q.y - 3]], '#e4c896'); }
      turn(s, WI - 4, 64, 0, [[0, 10], [22, 9], [22.1, 9.8], [24, 9.8]], S, { tex: course(S, 10, 5, 2, 2), top: '#d8bc8c' });
      for (let k = 0; k < 18; k++) { const a = (k / 18) * 6.283; if (Math.cos(a) + Math.sin(a) < -1) continue; bx(s, WI - 4 + Math.cos(a) * 9 - 0.8, 64 + Math.sin(a) * 9 - 0.8, 24, 1.6, 1.6, 4, S, '#ecd2a0'); }
      block(s, WI - 7, 61, 24, 5, 5, 12, { c: S, tex: 'ashlar', o: wins({ w: 0.7, z: 3, h: 5, sp: 5, arch: true }) }); battlement(s, WI - 7, 61, 36, 5, 5, S, { h: 2, step: 1.7 });
      // harbour quay with the Porte de la Marine
      block(s, WI - 4, 73, 0, 44, 11, 3, { c: '#b8a480', tex: 'ashlar', top: null }); floor(s, WI - 4, 73, 44, 11, paving('#cdbb98', 3, 3, 4), 3);
      block(s, WI + 6, 74, 3, 11, 5, 19, { c: '#e0c48e', tex: 'ashlar', J: over(wins({ w: 2, z: 0, h: 11, sp: 11, arch: true, trim: '#f2deb0', glass: '#4a3a28' }), bands([13, 1, '#f2deb0'])) }); poly(ctx, [[-1, 0]].flatMap(() => { const a = s.q(WI + 6, 79, 22), b = s.q(WI + 17, 79, 22), c = s.q(WI + 11.5, 79, 28); return [[a.x, a.y], [b.x, b.y], [c.x, c.y]] as [number, number][]; }), '#d0b47e');
      for (let k = 0; k < 9; k++) { const q = s.q(WI + 20 + k * 2.3, 78 + (k % 3), 3); px(ctx, q.x - 2, q.y - 2, 4, 2, ['#3f82c0', '#c9922e', '#e6e2d6'][k % 3]); px(ctx, q.x - 1.5, q.y - 2.5, 3, 0.5, '#b8c4cc'); }
      crowd(s, WI + 2, 80, 36, 4, 12, 6, 3);
      crowd(s, 2, 68, 46, 14, 16, 8, 0, ['#f4f0e4', '#3f6a9a', '#c9922e', '#23232a', '#a8432f'], true);
    });
    // the blue fleet, rafted up along the quay and mole
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { if (r === 2 && k < 1) continue; boat(s, 88 + r * 6 + k * 5.4, 70 - r * 8.6 + (h2(k, r) % 2), k % 4 === 3 ? 'fishing' : 'row', ['#2f6fb0', '#3a80c4', '#2a62a0'][(k + r) % 3], 'j'); }
    boat(s, 112, 22, 'fishing', '#2f6fb0'); boat(s, 92, 14 + s.sway * 0.3, 'sail', '#f4f4f0', 'j');
    for (let k = 0; k < 9; k++) { const h = h2(k, 77); const q = s.q(64 + (h % 56), 4 + ((h >>> 8) % 62), 34 + ((h >>> 5) % 26)); const w = [1, 0, -1, 0][(f + k) % 4]; line(s.ctx, q.x - 3, q.y - w, q.x, q.y + 0.5, '#fbfbf8', 0.5); line(s.ctx, q.x, q.y + 0.5, q.x + 3, q.y - w, '#fbfbf8', 0.5); px(s.ctx, q.x - 0.5, q.y, 1, 1, '#d5dbe0'); }
  }, 4, 3);
}

/** Majorelle Garden (Marrakech): the cobalt-blue Art Deco villa with yellow trim, the long lily
 *  pool, giant cacti, palms, bamboo and yellow and blue pots. */
export function majorelle(): LandmarkSprite {
  const B = '#2b4fc0', BL = '#4a6fdc', Y = '#f2c62e';
  return scene('majorelleB', (s) => {
    const { f } = s;
    s.still((s, ctx) => {
      const tile = paving('#cf7f5c', 2.2, 2.2, 5);
      const gravel = sand('#dcb48c', 4);
      floor(s, 0, 0, 128, 84, (i, j) => { const path = (j > 34 && j < 41) || (j > 58 && j < 64) || (i > 78 && i < 85) || (i < 13 && i > 7); return path ? (Math.abs(j - 34.4) < 0.4 || Math.abs(j - 63.6) < 0.4 ? '#8a4030' : tile(i, j)) : fbm(i / 5, j / 5, 6) > 0.6 ? '#d5ab84' : gravel(i, j); });
      const L = layer();
      const pot = (i: number, j: number, c: string, k: number) => L.add(i + j, () => { turn(s, i, j, 0, [[0, 1.3], [3.4, 2], [4.4, 2.2], [5, 2.2]], c, { top: '#5a3a28' }); const q = s.q(i, j, 5); if (k % 3 === 0) { for (let a = -3; a <= 3; a++) line(ctx, q.x, q.y, q.x + a * 1.5, q.y - 7 + Math.abs(a), a % 2 ? '#4f8a4a' : '#6fa85a', 0.5); } else if (k % 3 === 1) { ell(ctx, q.x, q.y - 3, 3, 3, '#4f8a4a'); for (let a = -2; a < 3; a++) px(ctx, q.x + a, q.y - 5 + Math.abs(a) * 0.4, 0.5, 4.5, '#7ab068'); } else { bush(s, i, j, 5, 2.4, '#4f9040'); px(ctx, q.x - 1, q.y - 3, 1, 1, '#e0483a'); px(ctx, q.x + 1, q.y - 4, 1, 1, '#e87aa0'); } });
      const cactus = (i: number, j: number, h: number, k: number) => L.add(i + j, () => { // clump of ribbed columns
        const q0 = s.q(i, j); ell(ctx, q0.x - 2, q0.y, 6, 2.6, 'rgba(60,34,24,0.24)');
        for (let n = 0; n < 5; n++) { const a = i + ((n * 7) % 5) - 2, b = j + ((n * 3) % 4) - 1.6; const hh = h * (0.55 + ((h2(n, k) % 5) / 9)); turn(s, a, b, 0, [[0, 0.9], [hh - 2, 1], [hh - 0.6, 0.7], [hh, 0]], k % 2 ? '#5f9068' : '#6f9a5a', { tex: (az) => ((az * 9) % 1 < 0.3 ? (k % 2 ? '#3f6a4a' : '#4f7440') : (az * 9) % 1 < 0.42 ? '#dfe2b8' : null) }); }
      });
      const agave = (i: number, j: number, c: string) => L.add(i + j, () => { const q = s.q(i, j); for (let a = 0; a < 13; a++) { const t = Math.PI * (a / 12); line(ctx, q.x, q.y, q.x + Math.cos(t) * 6, q.y - Math.sin(t) * 6 - 0.5, a % 2 ? c : shade(c, 1.2), a % 3 ? 0.5 : 1); } });
      const bamboo = (i: number, j: number) => L.add(i + j, () => { for (let n = 0; n < 14; n++) { const q = s.q(i + (n % 5) * 1.4, j + Math.floor(n / 5) * 1.6); const h = 26 + (h2(n, i) % 10); const lean = ((n % 5) - 2) * 0.9; line(ctx, q.x, q.y, q.x + lean, q.y - h, n % 2 ? '#8fae4a' : '#a8c05c', 1); for (let y = 4; y < h; y += 5) px(ctx, q.x + (lean * y) / h, q.y - y, 1, 0.5, '#5f7a30'); for (let y = 10; y < h + 2; y += 2.5) { const x = q.x + (lean * y) / h; line(ctx, x, q.y - y, x + (y % 5 < 2.5 ? 4 : -4), q.y - y + 2, y % 4 < 2 ? '#5f9a3a' : '#7ab04a', 0.5); } } });
      // the studio: cubist blocks, Moorish windows, sun-yellow frames
      const wb = (h: number): Wall => ({ c: B, tex: 'plaster', o: over(bands([h - 2.4, 0.9, BL], [h - 0.9, 0.9, '#7f9cee'])) });
      const grille = (at: number, z: number, w: number, h: number) => free((u, y, l) => { const x = Math.abs(u - at); if (x > w + 0.7 || y < z - 0.7 || y > z + h + 0.7) return null; if (x > w || y < z || y > z + h) return shade(Y, l); return (Math.abs(((u - at + 20) % 1.2) - 0.6) < 0.14 || Math.abs(((y - z) % 1.7) - 0.8) < 0.24) ? shade('#dfe9f0', l) : shade('#1a2c5c', l); });
      L.add(46 + 16, () => {
        cast(s, 22, 4, 50, 27, 8);
        block(s, 24, 4, 0, 46, 24, 27, { ...wb(27), J: over(grille(5, 9, 1.7, 11), grille(41, 9, 1.7, 11), grille(34, 9, 1.7, 11), wb(27).o!), I: over(grille(6, 9, 1.8, 11), grille(18, 9, 1.8, 11), wb(27).o!) });
        battlement(s, 24, 4, 27, 46, 24, B, { solid: 2, h: 2 });
        block(s, 30, 7, 27, 22, 14, 15, { ...wb(15), o: over(grille(5, 4, 1.4, 7), grille(12, 4, 1.4, 7), grille(18, 4, 1.4, 7), wb(15).o!) }); battlement(s, 30, 7, 42, 22, 14, B, { solid: 1.6, h: 1.6 });
        // entrance loggia: open arch, balustrade, pale green pergola
        block(s, 36, 28, 0, 17, 7, 19, { c: B, tex: 'plaster', J: over(free((u, z, l) => { const x = Math.abs(u - 8.5) / 4.6; const t = 8 + 6 * Math.sqrt(Math.max(0, 1 - x * x)); return x < 1 && z < t ? (z < 1.6 ? shade('#c8674a', l) : x < 0.5 && z < 9.6 ? shade(x < 0.06 ? '#17306e' : Y, l * (x > 0.42 ? 1 : 0.94)) : shade('#1b337c', l)) : x < 1.16 && z < t + 1.2 ? shade(Y, l) : null; }), bands([16.6, 1, BL])), I: grille(3.5, 6, 1.5, 8) });
        for (let k = 0; k < 9; k++) bx(s, 36.4 + k * 1.95, 34, 19, 0.7, 0.7, 3.6, BL); bx(s, 36, 33.8, 22.6, 17, 1.1, 0.8, Y); bx(s, 52, 28, 22.6, 1, 6, 0.8, Y);
      });
      // the pool running out from the loggia
      L.add(44 + 47, () => {
        block(s, 24, 43, 0, 50, 13, 2.4, { c: B, tex: 'plain', top: BL });
        floor(s, 25.6, 44.6, 46.8, 9.8, (i, j) => (i < 26.4 || j < 45.4 ? '#1f5a6a' : vn((i - j) / 4, i + j, 3) > 0.64 ? '#5fb0a8' : '#3a8f8e'), 1.4);
        for (let k = 0; k < 30; k++) { const h = h2(k, 5); const q = s.q(27 + (h % 44), 46 + ((h >>> 8) % 8), 1.6); ell(ctx, q.x, q.y, 2.2, 1.1, '#4f9a44'); ell(ctx, q.x - 0.4, q.y - 0.3, 1.3, 0.6, '#7abf5c'); if (k % 3 === 0) { px(ctx, q.x, q.y - 1.5, 1.5, 1, '#f6b8cc'); px(ctx, q.x + 0.5, q.y - 1.5, 0.5, 0.5, '#fff4f0'); } }
      });
      // the little pavilion with four blue posts and a green roof
      L.add(98 + 48, () => { for (const [a, b] of [[92, 43], [104, 43], [92, 53], [104, 53]] as const) bx(s, a, b, 0, 1.4, 1.4, 15, B); roof(s, 91, 42, 15, 16, 13, 8, { c: '#3f9a7a', cover: 'tile', hip: true }); });
      [[4, 20], [16, 12], [14, 30], [78, 12], [94, 8], [112, 14], [122, 30], [118, 50], [18, 68], [40, 72], [70, 72], [96, 70], [120, 74], [104, 26], [6, 52]].forEach(([i, j], k) => L.add(i + j, () => palm(s, i, j, 0, 28 + ((k * 7) % 5) * 4)));
      [[88, 22], [100, 16], [112, 34], [20, 40], [90, 72], [56, 70], [108, 62], [8, 72]].forEach(([i, j], k) => cactus(i, j, 17 + ((k * 5) % 4) * 4, k));
      [[92, 30], [106, 22], [118, 24], [30, 68], [64, 78], [104, 78], [80, 70], [114, 60], [16, 50]].forEach(([i, j], k) => agave(i, j, k % 2 ? '#7a9a86' : '#5f9050'));
      bamboo(110, 4); bamboo(2, 6); bamboo(2, 34);
      [[23, 57], [36, 57.5], [49, 57.5], [62, 57.5], [75, 57], [24, 41.6], [62, 41.6], [74, 41.6], [77, 32], [86, 34], [86, 56], [98, 40], [30, 31], [58, 31], [68, 31]].forEach(([i, j], k) => pot(i, j, [Y, B, '#e8743a', '#8fc0d8'][k % 4], k));
      for (let k = 0; k < 46; k++) { const h = h2(k, 33); const i = 2 + (h % 124); const j = (h >>> 8) % 83; if ((j > 30 && j < 65 && i > 5 && i < 110) || (i > 18 && i < 86 && j < 40)) continue; L.add(i + j, () => bush(s, i, j, 0, 2.4, ['#5f9a44', '#4f8a3e', '#7aa84c'][k % 3])); }
      L.run();
      crowd(s, 24, 59, 100, 4, 13, 5); crowd(s, 79, 20, 5, 36, 6, 9);
    });
    // glints on the pool
    for (let k = 0; k < 12; k++) { const h = h2(k, f, 5); const q = s.q(28 + (h % 42), 46 + ((h >>> 8) % 8), 1.4); px(s.ctx, q.x, q.y, 2, 0.5, '#c6ece4'); }
  }, 4, 3);
}

/** Matmata (Tunisia): troglodyte homes sunk in the dunes: big circular pit courtyards with rooms cut
 *  on two levels, rope ladders, the ramp tunnel, camels and dunes on the horizon. */
export function matmata(): LandmarkSprite {
  const G = 34;
  const pits = [{ i: 32, j: 26, r: 18, d: 34 }, { i: 86, j: 30, r: 24, d: 34 }, { i: 40, j: 66, r: 13, d: 30 }];
  const hz = (i: number, j: number) => {
    let z = G + fbm(i / 14, j / 12, 4) * 9 - 3 + 30 * smooth(12, 0, j + fbm(i / 12, 3, 5) * 9 - 3) * (0.5 + 0.8 * fbm(i / 16, j / 9, 8));
    for (const p of pits) { const d = len(i - p.i, j - p.j) - p.r ; if (d < 5) z += 2.4 * smooth(5, 0.5, d); if (d < 0) z = G - p.d + 1; }
    return z;
  };
  return scene('matmataB', (s) => {
    const { ctx } = s;
    const dune = sand('#dfbf8e', 5, 1.2);
    const clay = rock('#cfa36c', 6, 5);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 4, col: (i, j, z, g) => (g.slope === 9 ? (z % 7 < 0.5 ? '#a8804e' : clay(i, j, z)) : g.slope > 1.4 ? clay(i, j, z) : z < 10 ? '#e4cc9e' : dune(i, j)!) });
    // rooms: the far half of each pit shows; doors are cut square on to the wall
    for (const p of pits) {
      const n = Math.round(p.r * 0.5);
      const fl = G - p.d + 1;
      const wall = rock('#d6aa72', Math.round(p.r), 6);
      const rim = (a: number, o: number) => hz(p.i + Math.cos(a) * (p.r + o), p.j + Math.sin(a) * (p.r + o));
      // the ground in front of the pit hides everything on this side of it below this height
      const sill = (a: number) => 2 * p.r * (Math.cos(a) + Math.sin(a)) + hz(p.i - Math.sin(a) * (p.r + 0.6), p.j - Math.cos(a) * (p.r + 0.6));
      const arc = (t: number) => (0.74 + t * 1.02) * Math.PI;
      ribbon(s, (t) => [p.i + Math.cos(arc(t)) * (p.r + 0.6), p.j + Math.sin(arc(t)) * (p.r + 0.6)], (t) => Math.max(fl, sill(arc(t))), (t) => rim(arc(t), 2.4), (u, z, t) => (z > rim(arc(t), 2.4) - 1.2 ? '#f2dcb0' : shade(wall(u, 3, z), (0.74 + 0.3 * t) * (z < fl + 1.5 ? 0.86 : 1))));
      for (let lv = 0; lv < 2; lv++) for (let k = 0; k < n - lv; k++) {
        const a = Math.PI * (0.84 + ((k + 0.5 + lv * 0.5) / n) * 0.82);
        const i = p.i + Math.cos(a) * (p.r - 0.3), j = p.j + Math.sin(a) * (p.r - 0.3);
        if (sill(a) > fl + lv * 15 + 1) continue;
        const q = s.q(i, j, fl + lv * 15 + 0.5);
        // the wall turns away towards the sides, so openings narrow there
        const t = Math.abs(Math.cos(a - Math.PI * 1.25));
        const w = (lv ? 1.7 : 2.5) * (0.45 + 0.55 * t);
        const h = lv ? 6 : 9;
        const sk = Math.cos(a) * -0.5 + Math.sin(a) * 0.5;
        for (let x = -w - 1; x <= w + 1; x += 0.5) {
          const e = Math.abs(x) / w;
          const top = e < 1 ? h - 3 + 3 * Math.sqrt(1 - e * e) : h - 3;
          const y = q.y + x * sk * 0.9;
          px(ctx, q.x + x, y - top - 1, 0.5, top + 1, '#f4ead4');
          if (e < 1) { px(ctx, q.x + x, y - top, 0.5, top, x < 0 ? '#3a2618' : '#4a3220'); if (!lv && k % 2 === 0 && e < 0.8) { px(ctx, q.x + x, y - 5.6, 0.5, 5.6, k % 4 ? '#2f7a9a' : '#3f8a5a'); if (Math.abs(x) < 0.3) px(ctx, q.x + x, y - 5.6, 0.5, 5.6, '#1f4f68'); } }
        }
      }
      // rope ladder to an upper store
      { const a = Math.PI * 1.32; const q = s.q(p.i + Math.cos(a) * (p.r - 1), p.j + Math.sin(a) * (p.r - 1), fl); for (const d of [-1, 1]) line(ctx, q.x + d, q.y + 1, q.x + d * 0.8, q.y - 15, '#6d4a2c', 0.5); for (let y = 1; y < 15; y += 2) px(ctx, q.x - 1, q.y - y, 2, 0.5, '#8a623e'); }
      // courtyard life
      const w = p.r > 20 ? 0.44 : p.r > 15 ? 0.26 : 0.12;
      crowd(s, p.i - p.r * 0.6, p.j - p.r * 0.6, p.r * w, p.r * w, p.r > 20 ? 7 : p.r > 15 ? 4 : 2, Math.round(p.r), fl, ['#a8432f', '#f0ece0', '#3f6a8a', '#c9922e'], true);
      if (p.r > 15) for (let k = 0; k < 5; k++) { const a = 3.1 + k * 0.4; turn(s, p.i + Math.cos(a) * p.r * 0.72, p.j + Math.sin(a) * p.r * 0.72, fl, [[0, 0.7], [2, 1.4], [4, 0.8], [4.6, 1]], k % 2 ? '#b8683c' : '#d08a54', { top: '#4a2c1c' }); }
      if (p.r > 15) { const u = p.i - p.r * 0.3, v = p.j - p.r * 0.66; floor(s, u, v, 6, 4, (i, j) => ((Math.floor(i * 1.5) + Math.floor(j * 1.5)) % 3 ? '#a8432f' : '#e6d2a4'), fl + 0.3); }
      // the near lip hides the front of the court
      const lip = (o: number, w: number, c: string) => { for (let a = -0.785; a < 2.356; a += 0.012) { const i = p.i + Math.cos(a) * (p.r + o), j = p.j + Math.sin(a) * (p.r + o); const q = s.q(i, j, hz(i, j)); px(ctx, q.x - 0.5, q.y, 1, w, c); } };
      lip(0.6, 1, '#f2dcb0');
    }
    palm(s, 82, 26, G - 33, 27); palm(s, 25, 24, G - 33, 22);
    // the entrance tunnel ramp cut in the front bank, whitewashed frame
    { const z = 0; faceJ(s, 84, 60, 74, z, 22, (u, y) => { const x = Math.abs(u - 67); const t = 14 - (x / 4.4) ** 2 * 4; return x < 4.4 && y < t ? (y < t - 3 && x < 3.4 ? '#33241a' : '#6d4c30') : x < 5.8 && y < t + 1.8 ? '#f4ead4' : null; }); }
    // whitewashed marabout, camels and scrub on the surface
    { const z = hz(112, 66) - 1; block(s, 108, 62, z, 9, 9, 9, { c: '#f6f1e4', tex: 'plaster', o: wins({ w: 1, z: 0, h: 6, sp: 9, arch: true, trim: '#2f7a9a', glass: '#2f6a8a' }) }); dome(s, 112.5, 66.5, z + 9, 3.8, 6, '#f8f4ea'); finial(s, 112.5, 66.5, z + 15, 4); }
    for (const [i, j] of [[70, 68], [78, 72], [62, 12], [118, 48]] as const) camel(s, i, j, hz(i, j));
    { const q = s.q(74, 70, hz(74, 70)); person(ctx, q.x, q.y, 5, '#f0ece0', true); }
    for (let k = 0; k < 40; k++) { const h = h2(k, 6); const i = 2 + (h % 124); const j = 6 + ((h >>> 8) % 76); if (pits.some((p) => len(i - p.i, j - p.j) < p.r + 3)) continue; bush(s, i, j, hz(i, j) - 0.5, 1.5, '#8f9a5a'); }
    for (const [i, j, r] of [[8, 54, 24], [16, 60, 21], [100, 74, 23], [120, 20, 24]] as const) palm(s, i, j, hz(i, j), r);
  });
}
