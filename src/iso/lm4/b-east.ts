/** Part B, Czechia to Russia: castles, bridges, old squares, the ossuary, the stairs and the metro. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { RIVER, SEA, SHOAL, len,
  FI, FJ, bands, battlement, block, boat, bush, bx, car, cast, clamp, cobble, column, course, crowd, dome, drum, ell,
  faceI, faceJ, fbm, finial, floor, free, gable, grass, h2, hillside, house, lamp, layer, line, over, parasol, paving, person, pilasters, pinnacle, poly, portal, px,
  relief, ribbon, roof, row, sand, scene, sea, shade, slates, smooth, statue, tower, tree, turn, vn, wins, type Sc,
} from './b-kit';

/** Prague Castle: the palace front and gate with striped sentry boxes, dark St Vitus Cathedral with
 *  flying buttresses, twin west spires and the great south tower, red Malá Strana roofs below. */
export function pragueCastle(): LandmarkSprite {
  const Z = 18;
  const hz = (i: number, j: number) => {
    const t = smooth(61, 73, j + fbm(i / 9, 2, 3) * 5 - 2);
    return Z * (1 - t) + 1 + (t > 0 && t < 1 ? fbm(i / 4, j / 4, 5) * 4 : 0);
  };
  return scene('pragueCastleB', (s) => {
    const { ctx } = s;
    const land = hillside({ grass: '#5f8a45', rock: '#877f6e', steep: 0.9, seed: 7 });
    const pave = paving('#bdb3a1', 3, 3, 5);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, col: (i, j, z, g) => (j < 60 && g.slope < 0.4 ? pave(i, j)! : land(i, j, z, g)) });
    const G = '#847d70';
    const RF = '#46534f';
    const goth = over(
      wins({ w: 1.35, z: 22, h: 21, sp: 6, at: 3, arch: 'point', glass: '#3a506c', trim: '#a39a8a', bars: true }),
      bands([18, 1, '#a39a8a'], [46, 1.6, '#a39a8a']),
    );
    // nave and choir with the apse at the near end
    cast(s, 40, 8, 66, 24, 12, Z);
    block(s, 46, 5, Z, 56, 26, 20, { c: G, tex: 'ashlar', o: wins({ w: 1, z: 6, h: 9, sp: 6, at: 3, arch: 'point', glass: '#3a506c', trim: '#a39a8a' }) });
    turn(s, 102, 18, Z, [[0, 12.5], [20, 12.5]], G, { sides: 8, tex: course(G, 12.5), top: '#5d625c' });
    turn(s, 102, 18, Z + 20, [[0, 12.8], [5, 9.5]], RF, { sides: 8 });
    block(s, 46, 10, Z + 18, 56, 16, 32, { c: G, tex: 'ashlar', o: (l) => { const f = goth(l); return (u, z) => f(u, z + 18); }, top: null });
    turn(s, 102, 18, Z + 18, [[0, 8], [32, 8]], G, { sides: 8, tex: (az, z) => (z > 5 && z < 27 && Math.abs(((az * 8) % 1) - 0.5) < 0.2 ? '#3a506c' : null) });
    turn(s, 102, 18, Z + 50, [[0, 8.6], [18, 0]], RF, { sides: 8, tex: slates(RF, 8) });
    roof(s, 46, 10, Z + 50, 56, 16, 20, { c: RF, cover: 'slate' });
    // piers, flyers and pinnacles
    for (let k = 0; k < 9; k++) {
      const i = 46 + k * 6;
      if (i > 78 && i < 94) continue;
      const a = s.q(i, 26.5, Z + 42);
      const b = s.q(i, 32.5, Z + 27);
      for (let t = 0; t <= 1; t += 0.03) px(ctx, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 3, 1.5, 2, shade(G, 0.86));
      block(s, i - 0.8, 31, Z, 1.7, 2.6, 27, { c: G, tex: 'ashlar' });
      pinnacle(s, i, 32.3, Z + 27, 12, '#978f80', 0.9);
      pinnacle(s, i, 26.6, Z + 49, 9, '#978f80', 0.6);
    }
    for (let k = 0; k < 5; k++) { const a = -0.55 + k * 0.42; pinnacle(s, 102 + 13.4 * Math.cos(a), 18 + 13.4 * Math.sin(a), Z + 14, 19, '#978f80', 1); }
    // the two openwork west spires
    for (const j of [6, 22]) {
      block(s, 38, j, Z, 8, 8, 66, { c: G, tex: 'ashlar', o: over(wins({ w: 1.1, z: [26, 46], h: 15, sp: 4, arch: 'point', glass: '#2f343c', trim: '#a39a8a' }), bands([22, 1, '#a39a8a'], [43, 1, '#a39a8a'], [63.5, 2.5, '#a39a8a'])) });
      for (const [a, b] of [[0.6, 0.6], [7.4, 0.6], [0.6, 7.4], [7.4, 7.4]]) pinnacle(s, 38 + a, j + b, Z + 66, 16, '#978f80', 0.8);
      turn(s, 42, j + 4, Z + 66, [[0, 3.6], [40, 0]], '#6d685c', { sides: 8, tex: (az, z) => (z % 4 < 1 ? '#8b8475' : Math.floor(az * 16) % 2 && z < 30 ? '#4a4740' : null) });
      finial(s, 42, j + 4, Z + 105, 4);
    }
    // the great south tower, Gothic below and Baroque above
    block(s, 80, 27, Z, 12, 12, 82, { c: '#8f8778', tex: 'ashlar', o: over(wins({ w: 1.9, z: 44, h: 24, sp: 12, arch: 'point', glass: '#c79a3a', trim: '#b0a795', bars: true }, { w: 1.2, z: 10, h: 22, sp: 12, arch: 'point', trim: '#b0a795' }), bands([38, 1.5, '#b0a795'], [72, 1.5, '#b0a795'], [80, 2, '#b0a795']), pilasters(12, 0.9, 0, 82, '#a0988a', 0)) });
    const q = s.q(86, 39, Z + 75);
    ell(ctx, q.x, q.y - 1, 3.2, 3.2, '#2b3b52');
    ell(ctx, q.x, q.y - 1, 2.6, 2.6, '#d9b13c');
    const CU = '#5f9a86';
    turn(s, 86, 33, Z + 82, [[0, 5.6], [5, 5.6]], '#a0988a', { sides: 8, top: CU });
    dome(s, 86, 33, Z + 87, 5.4, 13, CU, { ribs: 12, bulb: 0.18 });
    turn(s, 86, 33, Z + 98, [[0, 2], [6, 2], [6.1, 2.6], [8, 2.4]], CU, { tex: (az, z) => (z > 1 && z < 5 && Math.floor(az * 16) % 2 ? '#2d3a3a' : null) });
    dome(s, 86, 33, Z + 106, 2.3, 8, CU, { bulb: 0.3 });
    finial(s, 86, 33, Z + 113, 8);
    // palace front with the central gate
    const W = '#eadfc6';
    const pal = over(wins({ w: 0.65, z: [4, 13, 21.5], h: 5.4, sp: 3, trim: '#fbf6ea', bars: true }), bands([11, 0.8, '#fbf6ea'], [28, 2, '#fbf6ea']));
    cast(s, 2, 42, 124, 14, 7, Z);
    house(s, 2, 42, Z, 124, 14, 30, 9, { c: W, o: pal, foot: [2, '#b9ae98'] }, { c: '#a8482f', hip: true });
    house(s, 52, 40, Z, 24, 17.5, 34, 8, { c: '#f1e8d2', I: pal, J: over(wins({ w: 2.3, z: 0, h: 15, sp: 24, arch: true, glass: '#40352c' }, { w: 0.8, z: 20, h: 8, sp: 4, trim: '#ffffff', hood: true }), pilasters(4, 0.45, 2, 31, '#fffaf0', 0), bands([16.5, 1, '#fffaf0'], [32, 2, '#fffaf0'])) }, { c: '#a8482f', ridge: 'j' });
    for (let k = 0; k < 14; k++) if (k < 5 || k > 7) house(s, 6 + k * 8.6, 50, Z + 32, 2.2, 3.6, 3, 2.4, { c: W, J: wins({ w: 0.5, z: 0.6, h: 2, sp: 2.2 }) }, { c: '#a8482f', ridge: 'j', ov: 0.2 });
    for (const i of [58, 68]) {
      faceJ(s, 59.6, i, i + 2.4, Z, Z + 9, (_u, z) => shade(Math.floor((z - Z) / 1.5) % 2 ? '#b43a30' : '#f3f1ea', FJ));
      faceI(s, i + 2.4, 57.2, 59.6, Z, Z + 9, (_u, z) => shade(Math.floor((z - Z) / 1.5) % 2 ? '#b43a30' : '#f3f1ea', FI));
      turn(s, i + 1.2, 58.4, Z + 9, [[0, 1.7], [4, 0]], '#3d5a80', { sides: 4 });
      const g = s.q(i + 3.6, 60, Z);
      person(ctx, g.x, g.y, 3, '#3d5a80');
    }
    crowd(s, 10, 57, 110, 3.4, 20, 9, Z);
    // Malá Strana below the terrace
    const L = layer();
    for (let k = 0; k < 24; k++) {
      const i = 1 + (k % 12) * 10.4 + (k >> 4) * 4;
      const j = k < 12 ? 66 + (h2(k, 4) % 3) : 75.5;
      const z = Math.max(0, hz(i + 3, j + 5) - 2);
      const a = 6 + (h2(k, 6) % 3);
      const c = ['#efe1c4', '#e6c9a0', '#f2ece0', '#d9b58c', '#e9d0c0'][h2(k, 5) % 5];
      if (h2(k, 9) % 7 === 0) L.add(i + j, () => tree(s, i + 3, j + 3, z, 6, '#5a8a40'));
      else L.add(i + j, () => house(s, i, j, z, a, 7, 12 + (h2(k, 7) % 6), 6, { c, o: wins({ w: 0.6, z: [4, 10], h: 4, sp: 2.6, trim: '#fbf6ea' }) }, { c: k % 3 ? '#b4492f' : '#9a3e2a', ridge: k % 2 ? 'i' : 'j' }));
    }
    L.run();
  });
}

/** Sedlec Ossuary (Kutná Hora): the vaulted chapel with the bone chandelier, the bell-shaped heaps
 *  of skulls, skull garlands under the ribs and the Schwarzenberg arms on the side wall. */
export function boneChurch(): LandmarkSprite {
  return scene('boneChurchB', (s) => {
    const { ctx } = s;
    const BONE = '#e6d9ba';
    const skull = (x: number, y: number, l = 1) => {
      px(ctx, x - 1.5, y - 1.5, 3, 2.5, shade(BONE, 0.66 * l));
      px(ctx, x - 1, y - 2, 2.5, 2.5, shade(BONE, 0.98 * l));
      px(ctx, x, y - 2, 1, 1, shade(BONE, 1.12 * l));
      px(ctx, x - 1, y - 0.5, 0.5, 1, '#43382b');
      px(ctx, x + 0.5, y - 0.5, 0.5, 1, '#43382b');
      px(ctx, x - 0.5, y + 1, 1.5, 0.5, shade(BONE, 0.8 * l));
    };
    const bone = (x0: number, y0: number, x1: number, y1: number, l = 1) => {
      line(ctx, x0, y0 + 0.5, x1, y1 + 0.5, shade(BONE, 0.66 * l), 0.5);
      line(ctx, x0, y0, x1, y1, shade(BONE, l), 0.5);
      for (const [x, y] of [[x0, y0], [x1, y1]]) px(ctx, x - 0.5, y - 0.5, 1.5, 1.5, shade(BONE, 1.05 * l));
    };
    floor(s, 0, 0, 108, 78, paving('#847a6a', 5, 5, 3, 0));
    const WL = '#d9cfba';
    const H = 96;
    const wall = (u: number, z: number, l: number, sp: number) => {
      // pointed blind arches between half columns, a window high in each bay
      const c = Math.abs(((u + 1000 * sp) % sp) - sp / 2);
      const t = c / (sp / 2 - 1.4);
      const top = 50 + 36 * (1 - Math.min(1, t) ** 1.7);
      if (t >= 1) return shade(z % 24 < 0.6 ? '#a89c84' : WL, l * (c > sp / 2 - 0.7 ? 1.06 : 0.86));
      if (z > top) return z < top + 2.4 ? shade('#efe6d2', l) : shade(WL, l * 0.93);
      if (c < 2.1 && z > 52 && z < 74 - c * 2.2) return c < 0.2 || Math.abs((z % 5) - 2.5) < 0.3 ? shade('#6d6456', l) : shade('#cfe0e6', 1);
      if (z < 2.5) return shade('#a89c84', l);
      return shade(WL, l * (0.74 + 0.1 * fbm(u / 4, z / 9, 4)));
    };
    faceJ(s, 0.2, 0, 108, 0, H, (u, z) => wall(u, z, 0.82, 27));
    faceI(s, 0.2, 0, 78, 0, H, (u, z) => wall(u, z, 0.98, 26));
    // garlands of skulls hanging in every bay
    for (let b = 0; b < 4; b++) for (let k = 0; k <= 15; k++) { const t = k / 15; const q = s.q(3 + b * 27 + t * 21, 1, 50 - Math.sin(t * Math.PI) * 12); skull(q.x, q.y, 0.92); if (k % 5 === 2) bone(q.x, q.y + 2, q.x, q.y + 7, 0.85); }
    for (let b = 0; b < 3; b++) for (let k = 0; k <= 15; k++) { const t = k / 15; const q = s.q(1, 3 + b * 26 + t * 20, 50 - Math.sin(t * Math.PI) * 12); skull(q.x, q.y); }
    // the Schwarzenberg arms, all in bone
    const A = (u: number, z: number) => s.q(1, 39 + u, 24 + z);
    for (let z = -15; z < 17; z += 0.5) for (let u = -8; u < 8; u += 0.25) { const w = z > -4 ? 7.4 : 7.4 * Math.sqrt(Math.max(0, 1 - ((z + 4) / 11) ** 2)); if (Math.abs(u) < w) { const q = A(u, z); px(ctx, q.x, q.y, 0.5, 0.5, Math.abs(u) > w - 0.6 ? '#efe4c8' : '#5d5142'); } }
    for (let z = -11; z < 15; z += 2.4) for (const u of [-5, -1.6, 1.8]) { const a = A(u, z); const b = A(u + 2.6, z); bone(a.x, a.y, b.x, b.y, z > 2 !== u > 0 ? 1 : 0.8); }
    for (let k = -3; k <= 3; k++) { const q = A(k * 2, 19); skull(q.x, q.y); }
    // heaps of skulls, one in each corner
    const heap = (ci: number, cj: number, r: number, h: number) => {
      const b = s.q(ci, cj);
      ell(ctx, b.x - 3, b.y + 1, r * 3, r * 1.4, 'rgba(20,16,14,0.35)');
      turn(s, ci, cj, 0, [[0, r], [h * 0.5, r * 0.8], [h, r * 0.2]], '#6d604c');
      for (let z = 1.5; z < h; z += 2.6) {
        const rr = r * (1 - 0.8 * (z / h) ** 1.5);
        const n = Math.round(rr * 7);
        for (let k = 0; k < n; k++) {
          const a = -Math.PI / 4 + ((k + (Math.round(z / 2.6) % 2) * 0.5) / n) * Math.PI;
          const di = Math.cos(a);
          const dj = Math.sin(a);
          if (di + dj < -0.1) continue;
          const q = s.q(ci + di * rr, cj + dj * rr, z);
          skull(q.x, q.y, clamp(0.86 + (di - dj) * 0.13, 0.7, 1));
        }
      }
      const t = s.q(ci, cj, h);
      skull(t.x, t.y - 1);
      px(ctx, t.x - 2, t.y - 6, 4.5, 2, '#d9ab3a');
      for (const x of [-2, 0, 2]) px(ctx, t.x + x, t.y - 7.5, 0.5, 1.5, '#f0cd62');
    };
    heap(13, 13, 8.5, 38);
    heap(92, 13, 8.5, 38);
    heap(13, 64, 8.5, 38);
    // candle columns of skulls round the chandelier
    const col = (i: number, j: number) => {
      const b = s.q(i, j);
      ell(ctx, b.x - 1, b.y + 1, 7, 3, 'rgba(20,16,14,0.35)');
      block(s, i - 2.2, j - 2.2, 0, 4.4, 4.4, 5, { c: '#a0937c', tex: 'ashlar' });
      for (let k = 0; k < 9; k++) { const w = 4 - k * 0.32; for (let x = -w; x <= w; x += 2.6) skull(b.x + x, b.y - 6 - k * 3, x < 0 ? 0.85 : 1); }
      px(ctx, b.x - 0.5, b.y - 38, 1.5, 6, '#efe6d2');
      px(ctx, b.x - 0.5, b.y - 40, 1, 2, '#f6c445');
    };
    col(36, 30);
    col(74, 30);
    crowd(s, 28, 38, 60, 6, 5, 8);
    // the chandelier that holds every bone of the body
    const c = s.q(56, 42, 58);
    ell(ctx, c.x, c.y + 58, 26, 11, 'rgba(20,16,14,0.22)');
    line(ctx, c.x, c.y - 62, c.x, c.y - 22, '#5d5142', 0.5);
    for (let k = 0; k < 9; k++) skull(c.x, c.y - 60 + k * 4.4);
    const arms = 10;
    for (const [r, y, l] of [[9, -20, 1], [17, -9, 1], [25, 3, 1]] as const) {
      const pt = (a: number) => [c.x + Math.cos(a) * r, c.y + y + Math.sin(a) * r * 0.42] as const;
      for (const back of [true, false]) {
        for (let k = 0; k < arms; k++) {
          const a = (k / arms) * Math.PI * 2;
          if (Math.sin(a) < 0 !== back) continue;
          const [x, yy] = pt(a);
          const [x2, y2] = pt(a + (Math.PI * 2) / arms);
          bone(x, yy, (x + x2) / 2, (yy + y2) / 2 + 3, back ? 0.72 : l);
          bone((x + x2) / 2, (yy + y2) / 2 + 3, x2, y2, back ? 0.72 : l);
          bone(c.x, c.y + y - 5, x, yy, back ? 0.72 : l);
          skull(x, yy - 1, back ? 0.75 : 1);
          px(ctx, x, yy - 6.5, 0.5, 3.5, '#f4ecd8');
          px(ctx, x - 0.5, yy - 8.5, 1, 2, '#f8cf55');
          for (let m = 0; m < 3; m++) px(ctx, x, yy + 2 + m * 2, 0.5, 1.5, shade(BONE, back ? 0.7 : 0.95));
        }
      }
    }
    for (let k = 0; k < 5; k++) skull(c.x - 4 + k * 2.2, c.y + 14 + (k % 2));
    skull(c.x, c.y + 18);
    col(36, 58);
    col(74, 58);
    crowd(s, 28, 64, 66, 11, 9, 5);
  });
}

/** Most SNP (Bratislava): one leaning A-shaped pylon with the "UFO" restaurant on top carries the
 *  deck over the Danube by its cables; the white castle with four corner towers on the hill. */
export function ufoBridge(): LandmarkSprite {
  const hz = (i: number, j: number) => {
    if (i > 104 + Math.sin(j * 0.1) * 1.5) return 6 + vn(i / 5, j / 5, 2);
    if (i > 21 + Math.sin(j * 0.13) * 2) return -1;
    const h = 42 * Math.max(0, 1 - (len(i / 26, (j - 62) / 30)) ** 2.2);
    return 5 + h * (0.9 + fbm(i / 6, j / 6, 4) * 0.2);
  };
  return scene('ufoBridgeB', (s) => {
    sea(s, 0, 0, 128, 84, RIVER, { foam: false });
    boat(s, 58, 18, 'motor', '#c84a3a');
    s.still((s, ctx) => {
      relief(s, { i0: 0, j0: 0, a: 24, b: 84, hz, col: hillside({ grass: '#67924a', rock: '#a59c88', steep: 1.4, seed: 2 }) });
      const W = '#f3efe4';
      const RF = '#b2492f';
      const w = { c: W, o: wins({ w: 0.6, z: [4, 11, 18], h: 4, sp: 2.7 }) };
      const zc = 45;
      block(s, 1, 52, zc - 5, 15, 20, 5, { c: '#c9bfa8', tex: 'rubble' });
      house(s, 1.5, 53, zc, 13, 18, 24, 8, w, { c: RF, hip: true });
      for (const [i, j, h] of [[0.6, 52, 34], [11.6, 52, 30], [0.6, 68, 30], [11.6, 68, 30]] as const) {
        block(s, i, j, zc - 2, 4, 4, h, { c: W, o: wins({ w: 0.5, z: [8, 16, 24], h: 4, sp: 4 }) });
        roof(s, i, j, zc - 2 + h, 4, 4, 8, { c: RF, hip: true });
      }
      // St Martin's spire and the old town at the foot of the hill
      house(s, 5, 16, 5, 9, 16, 14, 12, { c: '#cfc6b2', tex: 'ashlar', o: wins({ w: 0.7, z: 3, h: 8, sp: 3, arch: 'point' }) }, { c: '#8d4632' });
      block(s, 6, 11, 5, 6, 6, 36, { c: '#cfc6b2', tex: 'ashlar', o: wins({ w: 0.8, z: [12, 24], h: 7, sp: 6, arch: 'point' }) });
      turn(s, 9, 14, 41, [[0, 3.4], [5, 2.4], [6, 1.4], [20, 0]], '#4f7a6a', { sides: 8 });
      finial(s, 9, 14, 60, 4);
      for (const [j, c] of [[1, '#e6cba0'], [35, '#d9b0a0'], [76, '#efe3c8']] as const) house(s, 11, j, 5, 8, 7, 11, 5, { c, o: wins({ w: 0.6, z: [2, 7], h: 3, sp: 2.3 }) }, { c: RF });
      for (const [i, j] of [[18, 26], [19, 45], [17, 50], [20, 60], [20, 70], [19, 10], [6, 44], [4, 80]] as const) tree(s, i, j, hz(i, j), 4.5, '#5a8a40');
      relief(s, { i0: 100, j0: 0, a: 28, b: 84, hz: (i, j) => (i > 102 ? hz(i, j) : -1), col: hillside({ grass: '#6f9a50', rock: '#9a9486', seed: 3 }) });
      const Z = 20;
      // the pylon: two legs leaning back over the near bank
      const leg = (j0: number, j1: number, c: string) => {
        for (let k = 0; k <= 170; k++) {
          const t = k / 170;
          const q = s.q(99 + t * 15, j0 + (j1 - j0) * t, 2 + t * 108);
          px(ctx, q.x - 3 + t, q.y, 6 - 2 * t, 1, c);
          px(ctx, q.x - 3 + t, q.y, 1.5, 1, shade(c, 0.74));
          px(ctx, q.x + 2 - t, q.y, 1, 1, shade(c, 1.2));
        }
      };
      leg(34, 40, '#9ea6ac');
      const deckT = (i: number, j: number) => { const v = j - 36; return v < 0.5 || v > 9.5 ? '#c9cdcf' : Math.abs(v - 5) < 0.25 && i % 4 < 2.4 ? '#e8e9e6' : (h2(Math.floor(i * 3), Math.floor(j * 3)) % 9 ? '#5f656b' : '#686e74'); };
      block(s, 14, 36, Z - 5, 114, 10, 5, { c: '#aeb5ba', tex: 'plain', o: free((u, z, l) => (z > 3.6 ? shade('#dfe3e5', l) : u % 6 < 0.3 ? shade('#8a9298', l) : null)), top: null });
      floor(s, 14, 36, 114, 10, deckT, Z);
      const cable = (i: number, j: number, h: number, c: string) => { const a = s.q(i, j, Z); const t = s.q(99 + (h / 108) * 15, 41, 2 + h); line(ctx, t.x, t.y, a.x, a.y, c, 0.5); };
      for (const [i, h] of [[30, 98], [52, 86], [74, 70]] as const) cable(i, 37, h, '#c3cbd1');
      for (const [i, c, van] of [[22, '#c0392b', 0], [46, '#e8eaec', 1], [66, '#2f6ea6', 0], [88, '#e2b53a', 0]] as const) car(s, i, 38, Z, c, 'i', !!van);
      for (const [i, c, van] of [[34, '#394a5c', 0], [58, '#3f8a56', 1], [78, '#d8d2c4', 0], [112, '#b84a3a', 0]] as const) car(s, i, 42.6, Z, c, 'i', !!van);
      for (let i = 14; i < 128; i += 1.5) { const q = s.q(i, 46, Z); px(ctx, q.x, q.y - 2.5, 0.5, 2.5, '#6a737a'); px(ctx, q.x, q.y - 2.5, 3, 0.5, '#c6ccd0'); }
      for (const [i, h] of [[30, 98], [52, 86], [74, 70]] as const) cable(i, 45.4, h, '#e9eef1');
      { const a = s.q(126, 41, 8); const t = s.q(114, 41, 108); line(ctx, t.x, t.y, a.x, a.y, '#c3cbd1', 1); }
      leg(48, 42, '#b3bbc1');
      // the saucer
      turn(s, 114, 41, 106, [[0, 2.4], [3, 4.4], [5, 8.6], [6.6, 9.4], [10, 9], [11.5, 7], [12.5, 3.4], [15, 3.2], [16, 0.6]], '#a9b2b9', {
        tex: (az, z) => (z > 6.4 && z < 9.6 ? (Math.floor(az * 60) % 5 === 0 ? '#dfe5e8' : '#3f5a72') : z > 9.6 && z < 10.4 ? '#e4e9ec' : z < 5 && Math.floor(az * 24) % 2 ? '#939ca3' : null),
      });
      { const q = s.q(114, 41, 122); px(ctx, q.x, q.y - 14, 0.5, 14, '#5b656d'); px(ctx, q.x - 0.5, q.y - 8, 1.5, 0.5, '#c0392b'); }
      for (const [i, j] of [[108, 8], [116, 18], [110, 26], [120, 60], [109, 66], [118, 76], [108, 80]] as const) tree(s, i, j, 6.5, 6, '#5f8f42');
      crowd(s, 106, 52, 18, 28, 8, 4, 6.5);
    });
    boat(s, 62, 66, 'cruise', '#eef0f0');
  }, 4, 3);
}

/** Széchenyi Chain Bridge (Budapest): two triumphal-arch towers carry the iron chains over the
 *  Danube, stone lions guard the bridgeheads, the domed palace of Buda stands on its hill. */
export function chainBridge(): LandmarkSprite {
  const hz = (i: number, j: number) => {
    const h = 44 * smooth(20, 10, i + fbm(2, j / 8, 3) * 4) * smooth(0, 14, j) * smooth(84, 70, j);
    return i > 19 + Math.sin(j * 0.12) ? -1 : 6 + h * (0.93 + fbm(i / 5, j / 5, 2) * 0.14);
  };
  return scene('chainBridgeB', (s) => {
    sea(s, 0, 0, 128, 84, RIVER, { foam: false });
    boat(s, 60, 14, 'motor', '#e9e4d6');
    s.still((s, ctx) => {
      relief(s, { i0: 0, j0: 0, a: 22, b: 84, hz, col: hillside({ grass: '#66904a', rock: '#a59a84', steep: 1.5, seed: 5 }) });
      const W = '#ddceaa';
      const RF = '#6d9484';
      const o = over(wins({ w: 0.6, z: [3, 10, 16], h: 4.6, sp: 2.9, trim: '#f3e9d0' }), pilasters(2.9, 0.3, 9, 21, '#efe3c6', 0), bands([8, 0.8, '#efe3c6'], [21, 1.5, '#efe3c6']));
      const zc = 49;
      house(s, 1, 14, zc, 9, 56, 22, 6, { c: W, tex: 'ashlar', o }, { c: RF, cover: 'metal', hip: true });
      for (const j of [14, 60]) house(s, 0.5, j, zc, 11.5, 10, 25, 7, { c: W, tex: 'ashlar', o }, { c: RF, cover: 'metal', hip: true });
      block(s, 1, 34, zc, 11.5, 16, 26, { c: W, tex: 'ashlar', I: over(wins({ w: 0.7, z: [3, 12], h: 6, sp: 3.2 }), pilasters(3.2, 0.5, 2, 23, '#f3e9d0', 0), bands([23, 1.5, '#f3e9d0'])) });
      drum(s, 6.5, 42, zc + 26, 5, 9, W, 14);
      dome(s, 6.5, 42, zc + 35, 5.2, 13, '#5f9a86', { ribs: 14 });
      turn(s, 6.5, 42, zc + 47, [[0, 1.1], [4, 1.1], [7, 0]], '#5f9a86');
      for (const [i, j, r] of [[14, 16, 5], [15, 26, 4], [15, 36, 5], [14, 48, 4], [15, 58, 5], [14, 70, 5], [18, 8, 4], [18, 76, 5]] as const) tree(s, i, j, hz(i, j), r, '#5a8a40');
      const Z = 16;
      const tw = [38, 86];
      const TH = 62;
      const ST = '#cdc2a6';
      const chainZ = (i: number) => {
        const t = i < tw[0] ? (i - 14) / (tw[0] - 14) : i > tw[1] ? (116 - i) / (116 - tw[1]) : Math.abs(i - 62) / 24;
        return Z + 5 + (TH - 14 - Z) * t ** (i < tw[0] || i > tw[1] ? 1.5 : 2);
      };
      const chain = (j: number, c: string) => {
        ribbon(s, (t) => [14 + t * 102, j], () => Z, () => TH, (u, z) => {
          const i = 14 + u;
          const d = z - chainZ(i);
          if (d > -1 && d < 1) return u % 2.4 < 0.5 ? shade(c, 1.35) : d > 0.3 ? shade(c, 1.15) : c;
          return d < 0 && u % 2.4 < 0.28 ? shade(c, 1.1) : null;
        });
      };
      chain(37, '#4b5752');
      block(s, 12, 36, Z - 4, 116, 11, 4, { c: '#7d8a80', tex: 'plain', o: free((u, z, l) => (z > 3 ? shade('#c9c3ae', l) : Math.abs((u % 3) - 1.5) < 0.2 ? shade('#5f6b63', l) : null)), top: null });
      floor(s, 12, 36, 116, 11, (i, j) => (j < 37.8 || j > 45.2 ? '#c6bda8' : Math.abs(j - 41.5) < 0.22 && i % 4 < 2.2 ? '#e6e4da' : h2(Math.floor(i * 3), Math.floor(j * 3)) % 7 ? '#6b6c6c' : '#757675'), Z);
      const towerAt = (t: number) => {
        block(s, t - 5.5, 32, 0, 11, 19, 8, { c: shade(ST, 0.95), tex: 'ashlar' });
        const pier = over(bands([Z + 28, 1.2, '#e2d8be'], [TH - 12, 1, '#e2d8be'], [TH - 3, 3, '#e2d8be']), free((u, z, l) => ((z % 3 < 0.5 || (Math.floor(z / 3) % 2 ? u % 2.4 < 0.25 : (u + 1.2) % 2.4 < 0.25)) ? shade(ST, l * 0.76) : null)));
        const arch = free((u, z, l) => {
          const d = Math.abs(u - 8) / 4;
          const top = Z - 8 + 28 + (d < 1 ? 7 * Math.sqrt(1 - d * d) : 0);
          return d < 1.25 && z < top + 2 && z > Z ? shade('#e6dcc2', l) : null;
        });
        block(s, t - 4, 33.5, 8, 8, 16, TH - 8, { c: ST, tex: 'ashlar', J: pier, I: over(arch, pier) });
        portal(s, t + 4, 37.5, 45.5, Z, 36, (j) => 28 + 7 * Math.sqrt(Math.max(0, 1 - ((j - 41.5) / 4) ** 2)), (i, j) => (j < 38.2 || j > 45 ? '#c6bda8' : '#6b6c6c'), ST);
        block(s, t - 5, 32.5, TH, 10, 18, 3, { c: '#ded3b8', tex: 'plain', o: bands([1.8, 1.2, '#efe6d0']) });
        block(s, t - 3.4, 35, TH + 3, 6.8, 13, 3, { c: ST, tex: 'ashlar' });
      };
      const L = layer();
      for (const t of tw) L.add(t + 40, () => towerAt(t));
      for (const [i, j, c, van] of [[22, 38.4, '#e2b53a', 0], [50, 38.4, '#b84a3a', 0], [68, 38.4, '#e6e8ea', 1], [97, 38.4, '#33485e', 0], [28, 42.4, '#4a8a5a', 0], [60, 42.4, '#d8d4c8', 0], [76, 42.4, '#2f6ea6', 1], [104, 42.4, '#c97a3a', 0]] as const) L.add(i + j, () => car(s, i, j, Z, c, 'i', !!van));
      L.run();
      chain(46.4, '#5b6862');
      for (let i = 12; i < 128; i += 1) { const q = s.q(i, 47, Z); px(ctx, q.x, q.y - 2.5, 0.5, 2.5, '#5a655f'); px(ctx, q.x, q.y - 2.5, 2, 0.5, '#a9b3ac'); }
      // Pest bank with the lions
      relief(s, { i0: 112, j0: 0, a: 16, b: 35, hz: () => 6, col: (i, j, z, g) => (g.slope > 1 ? (z % 3 < 0.5 ? '#8f8674' : '#b5ab96') : paving('#b9b09e', 2.4, 2.4)(i, j)!) });
      relief(s, { i0: 112, j0: 48, a: 16, b: 36, hz: () => 6, col: (i, j, z, g) => (g.slope > 1 ? (z % 3 < 0.5 ? '#8f8674' : '#b5ab96') : paving('#b9b09e', 2.4, 2.4)(i, j)!) });
      const lion = (j: number) => {
        block(s, 111, j, 6, 10, 5, 13, { c: '#b9ae98', tex: 'ashlar', o: bands([11, 2, '#d3c9b3']) });
        const q = s.q(116, j + 2.5, 19);
        const c = '#c9bfa9';
        ell(ctx, q.x - 1, q.y - 2, 8.5, 3.4, shade(c, 0.74));
        ell(ctx, q.x - 1, q.y - 3.2, 7.6, 2.8, c);
        px(ctx, q.x + 4, q.y - 1.5, 7, 2, shade(c, 0.92));
        ell(ctx, q.x + 5, q.y - 7, 4.6, 5, shade(c, 0.72));
        ell(ctx, q.x + 6, q.y - 7.4, 3.3, 3.8, shade(c, 0.95));
        px(ctx, q.x + 7, q.y - 7, 3, 2.5, shade(c, 1.12));
        px(ctx, q.x + 6.5, q.y - 8.5, 0.5, 0.5, '#3c362c');
        px(ctx, q.x + 8.5, q.y - 8.5, 0.5, 0.5, '#3c362c');
        line(ctx, q.x - 9, q.y - 2, q.x - 11, q.y + 2, shade(c, 0.8), 1);
      };
      lion(30);
      lion(48.5);
      for (const [i, j] of [[120, 6], [122, 18], [121, 62], [118, 72], [124, 80]] as const) tree(s, i, j, 6, 6, '#5f8f42');
      for (const [i, j] of [[115, 12], [115, 58], [115, 78]] as const) lamp(s, i, j, 6);
      crowd(s, 113, 54, 12, 26, 9, 3, 6);
    });
    boat(s, 62, 66, 'cruise', '#eef0f0');
  }, 4, 3);
}

// ================================================================ old town squares

/** oldSquareB: Warsaw's Old Town Market Place (painted houses, the Mermaid, the Royal Castle and
 *  Sigismund's Column), Gdańsk's Long Market (gabled fronts, Neptune, the Town Hall spire, the port
 *  crane) and the citadel of Sighișoara (the Clock Tower over pastel houses inside the walls). */
export function oldSquare(p: Params): LandmarkSprite {
  const style = String(p.style ?? 'warsaw');
  return style === 'gdansk' ? gdansk() : style === 'sighisoara' ? sighisoara() : warsaw();
}
const pool = (s: Sc, i: number, j: number, r: number, c = '#b0a693') => {
  turn(s, i, j, 0, [[0, r], [3, r], [3.1, r + 0.3], [4, r + 0.3]], c, { sides: 8, top: shade(c, 1.12) });
  const q = s.q(i, j, 4);
  ell(s.ctx, q.x, q.y + 0.5, r * 2.3, r * 1.1, '#3f7f9e');
  ell(s.ctx, q.x, q.y + 1, r * 2.2, r, '#5f9fbd');
  ell(s.ctx, q.x + 3, q.y + 1.5, r * 1.1, r * 0.45, '#86bdd4');
};

function warsaw(): LandmarkSprite {
  return scene('oldSquareB', (s) => {
    const { ctx } = s;
    const pal = ['#e3b264', '#cf7058', '#9ab893', '#ead2a4', '#c4835a', '#a9c0cc', '#d9a196', '#efe2c4', '#b9c79a'];
    floor(s, 0, 0, 128, 84, cobble('#b5aa97', 3));
    for (const [j, d] of [[30, 0.6], [62, 0.6]]) floor(s, 15, j, 113, d, () => '#d3c9b5');
    row(s, 'i', 0, 92, 0, 14, { pal, h: [34, 12], roof: '#8f4632', seed: 11 });
    row(s, 'j', 14, 84, 0, 14, { pal, h: [32, 12], roof: '#8f4632', seed: 12 });
    // Royal Castle with the Sigismund Tower
    const R0 = '#cf7a58';
    const o = over(wins({ w: 0.75, z: [4, 14, 24], h: 6, sp: 3.4, trim: '#f3e6cc', hood: true }), bands([12, 0.8, '#f3e6cc'], [35, 2, '#f3e6cc']));
    cast(s, 94, 2, 34, 14, 7);
    house(s, 94, 2, 0, 34, 14, 37, 8, { c: R0, o, foot: [3, '#c9bca2'] }, { c: '#8f4632', hip: true });
    block(s, 107, 9, 0, 8.4, 8.4, 60, { c: R0, o: over(wins({ w: 0.8, z: [4, 14, 24, 36], h: 6, sp: 8.4, trim: '#f3e6cc', hood: true }), bands([35, 1, '#f3e6cc'], [46, 1, '#f3e6cc'], [57.5, 2.5, '#f3e6cc'])) });
    { const q = s.q(111.2, 17.4, 51); ell(ctx, q.x, q.y - 1, 3, 3, '#c9a03a'); ell(ctx, q.x, q.y - 1, 2.3, 2.3, '#f6f0df'); px(ctx, q.x, q.y - 3, 0.5, 2, '#26303a'); px(ctx, q.x, q.y - 1, 1.5, 0.5, '#26303a'); }
    const CU = '#5f8f7e';
    turn(s, 111.2, 13.2, 60, [[0, 5.6], [2, 5], [6, 3], [8, 2.4], [13, 2.4], [13.1, 3], [16, 1.6], [18, 1], [30, 0]], CU, { sides: 8, tex: (az, z) => (z > 9 && z < 12.6 && Math.abs(((az * 8) % 1) - 0.5) < 0.3 ? '#2c3a38' : null) });
    finial(s, 111.2, 13.2, 88, 5);
    // café terrace
    for (let k = 0; k < 10; k++) parasol(s, 21 + (k % 5) * 8, 20 + (k >> 1 > 2 ? 6 : 0) + (k % 2) * 2, 0, k % 3 ? '#efe8d8' : '#b8433a');
    // the Mermaid with sword and shield
    pool(s, 60, 48, 6.6);
    turn(s, 60, 48, 3, [[0, 2.4], [3, 1.6], [9, 1.5], [10, 2]], '#a79d8a');
    const m = s.q(60, 48, 13);
    const BZ = '#5d6d5c';
    poly(ctx, [[m.x - 5, m.y - 1], [m.x - 1, m.y - 4], [m.x + 2, m.y - 3], [m.x + 2, m.y], [m.x - 3, m.y + 1]], shade(BZ, 0.8));
    line(ctx, m.x - 5, m.y - 1, m.x - 7, m.y - 6, BZ, 1.5);
    px(ctx, m.x - 9, m.y - 7, 4, 1.5, shade(BZ, 1.15));
    px(ctx, m.x - 1.5, m.y - 11, 3.5, 8, BZ);
    px(ctx, m.x + 1, m.y - 11, 1, 8, shade(BZ, 1.25));
    ell(ctx, m.x + 0.3, m.y - 13, 1.6, 1.8, BZ);
    line(ctx, m.x + 2, m.y - 10, m.x + 5, m.y - 14, BZ, 1);
    line(ctx, m.x + 5, m.y - 14, m.x + 8, m.y - 21, '#c6cec6', 0.5);
    ell(ctx, m.x - 3, m.y - 8, 2.4, 3, shade(BZ, 1.12));
    // Sigismund's Column
    for (let k = 0; k < 3; k++) block(s, 101 + k * 1.2, 53 + k * 1.2, k * 2, 11 - k * 2.4, 11 - k * 2.4, 2, { c: '#bdb3a0', tex: 'ashlar' });
    block(s, 104, 56, 6, 5, 5, 11, { c: '#b5aa97', tex: 'ashlar', o: bands([0, 1.4, '#d6ccb8'], [9.4, 1.6, '#d6ccb8']) });
    column(s, 106.5, 58.5, 17, 48, '#b58f84', 1.5, 'corinthian');
    const sg = s.q(106.5, 58.5, 66);
    statue(ctx, sg.x, sg.y, 15, '#6a7566');
    line(ctx, sg.x + 4, sg.y + 1, sg.x + 4, sg.y - 17, '#7d8a78', 0.5);
    px(ctx, sg.x + 2.5, sg.y - 14, 4, 0.5, '#7d8a78');
    for (const [i, j] of [[24, 40], [24, 70], [84, 26], [84, 74]] as const) lamp(s, i, j, 0, 16);
    crowd(s, 20, 34, 100, 46, 46, 15);
  });
}

function gdansk(): LandmarkSprite {
  return scene('oldSquareB', (s) => {
    const pal = ['#d9c08a', '#bc5d47', '#86a69c', '#efe2c4', '#b56a4a', '#a3b6c6', '#d99a7a', '#efe6c8', '#aab488', '#8f4f42'];
    sea(s, 108, 0, 20, 84, SEA, { foam: false });
    s.still((s, ctx) => {
      floor(s, 0, 0, 111, 84, cobble('#b3a893', 5));
      floor(s, 14, 40, 97, 8, paving('#cabfa9', 3, 2.6));
      faceI(s, 111, 0, 84, -4, 0.5, (u, z) => (u % 3 < 0.3 || z > -0.4 ? '#7d7362' : '#9d927d'));
      // Main Town Hall: brick tower with the slender gilded spire
      const BR = '#a8553e';
      row(s, 'i', 16, 98, 0, 14, { pal, h: [36, 13], roof: '#7f4030', gable: 'step', seed: 21, w: 7 });
      block(s, 1, 2, 0, 15, 14, 74, { c: BR, tex: 'brick', o: over(wins({ w: 0.9, z: [8, 22, 38, 54], h: 9, sp: 5, arch: 'point', trim: '#e2d3ae' }), bands([18, 1, '#e2d3ae'], [34, 1, '#e2d3ae'], [68, 1.4, '#e2d3ae'], [72, 2, '#e2d3ae'])) });
      { const q = s.q(8.5, 16, 66); ell(ctx, q.x, q.y, 4, 4, '#d9b13c'); ell(ctx, q.x, q.y, 3, 3, '#27435e'); px(ctx, q.x, q.y - 2.5, 0.5, 2.5, '#f2e2a4'); px(ctx, q.x, q.y, 2, 0.5, '#f2e2a4'); }
      const CU = '#5f9282';
      for (const [a, b] of [[1.8, 2.8], [15.2, 2.8], [1.8, 15.2], [15.2, 15.2]]) turn(s, a, b, 74, [[0, 1.1], [5, 1.1], [5.1, 1.5], [10, 0]], CU);
      turn(s, 8.5, 9, 74, [[0, 6], [3, 5.4], [8, 3.4], [9, 3], [17, 3], [17.1, 3.7], [21, 2], [22, 1.6], [28, 1.6], [28.1, 2.1], [31, 1], [44, 0.3]], CU, { sides: 8, tex: (az, z) => (((z > 10 && z < 16) || (z > 23 && z < 27)) && Math.abs(((az * 8) % 1) - 0.5) < 0.28 ? '#2a3a38' : null) });
      { const q = s.q(8.5, 9, 118); statue(ctx, q.x, q.y, 9, '#e0b437', true); }
      row(s, 'j', 17, 84, 0, 14, { pal, h: [34, 13], roof: '#7f4030', gable: 'curl', seed: 22, w: 7 });
      // Neptune with his trident
      pool(s, 50, 34, 6, '#8d8577');
      turn(s, 50, 34, 3, [[0, 1.5], [6, 1.1], [7, 3], [8, 3.2], [8.1, 1], [11, 1.2]], '#857d70');
      const n = s.q(50, 34, 14);
      statue(ctx, n.x, n.y, 16, '#56705c', true);
      line(ctx, n.x + 5, n.y - 5, n.x + 6, n.y - 23, '#6d8a74', 0.5);
      px(ctx, n.x + 4, n.y - 22, 4.5, 0.5, '#6d8a74');
      for (const x of [4, 6, 8]) px(ctx, n.x + x, n.y - 25, 0.5, 3, '#6d8a74');
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; const q = s.q(50 + Math.cos(a) * 8.6, 34 + Math.sin(a) * 8.6); px(ctx, q.x, q.y - 5, 0.5, 5, '#2c2b28'); px(ctx, q.x - 0.5, q.y - 5.5, 1.5, 0.5, '#c9a03a'); }
      crowd(s, 18, 20, 74, 60, 44, 23);
      for (const [i, j] of [[24, 28], [70, 28], [24, 62], [70, 62]] as const) lamp(s, i, j, 0, 15);
      // the medieval port crane between two round brick towers
      cast(s, 92, 50, 18, 24, 9);
      block(s, 94, 56, 0, 12, 14, 30, { c: BR, tex: 'brick', o: wins({ w: 2.4, z: 0, h: 17, sp: 14, arch: true, glass: '#2d241d' }) });
      tower(s, 101, 53, 0, 5, 38, BR, { tex: 'brick', roof: ['#7a4a38', 11], slits: [10, 24] });
      tower(s, 101, 73, 0, 5, 38, BR, { tex: 'brick', roof: ['#7a4a38', 11], slits: [10, 24] });
      const wood = { c: '#6a5040', tex: 'planks' as const };
      block(s, 95, 57, 30, 14, 12, 20, { ...wood, o: wins({ w: 0.8, z: 8, h: 5, sp: 4, trim: '#4a382c' }) });
      block(s, 95, 57, 50, 18, 12, 18, { ...wood, c: '#735846', o: wins({ w: 0.8, z: 7, h: 5, sp: 4, trim: '#4a382c' }) });
      house(s, 95, 57, 68, 21, 12, 8, 14, { ...wood, c: '#7c604c' }, { c: '#7a4a38' });
      for (const j of [60, 66]) { const a = s.q(115, j, 68); line(ctx, a.x, a.y, a.x, a.y + 58, '#c9bfa8', 0.5); }
      { const a = s.q(115, 63, 14); px(ctx, a.x - 3, a.y - 4, 6, 5, '#8a6440'); px(ctx, a.x - 3, a.y - 2, 6, 0.5, '#5b3f28'); }
    });
    boat(s, 119, 24, 'dhow', '#7a4a2a', 'j');
    boat(s, 120, 68, 'motor', '#e9ecec', 'j');
  }, 4, 3);
}

function sighisoara(): LandmarkSprite {
  return scene('oldSquareB', (s) => {
    const { ctx } = s;
    const pal = ['#ecca72', '#dca0a6', '#a3c6a0', '#a4bfd2', '#e6ae7a', '#ece2cb', '#c4a6c6'];
    floor(s, 0, 0, 128, 84, cobble('#b3a893', 9));
    floor(s, 30, 44, 98, 1, () => '#cbbfa8');
    const rf = '#a9502f';
    row(s, 'i', 4, 58, 4, 15, { pal, h: [19, 7], roof: rf, seed: 31, floors: 8 });
    row(s, 'i', 86, 126, 4, 15, { pal, h: [19, 7], roof: rf, seed: 33, floors: 8 });
    row(s, 'j', 22, 70, 4, 15, { pal, h: [19, 7], roof: rf, seed: 32, floors: 8, gable: 'tri' });
    // the Clock Tower: rubble shaft, timber gallery, patterned spire with four corner turrets
    const T = '#c4b698';
    cast(s, 62, 6, 18, 18, 16);
    block(s, 62, 6, 0, 18, 18, 62, { c: T, tex: 'rubble', J: over(wins({ w: 3, z: 0, h: 18, sp: 18, arch: true, glass: '#3a3128', trim: '#a4967a' }, { w: 0.8, z: [26, 38], h: 6, sp: 6 }), bands([22, 1, '#dccfb2'])), I: wins({ w: 0.8, z: [14, 26, 38, 50], h: 6, sp: 6 }) });
    for (const face of ['J', 'I'] as const) {
      const q = face === 'J' ? s.q(71, 24, 53) : s.q(80, 15, 53);
      ell(ctx, q.x, q.y, 4.6, 4.8, '#c9a03a');
      ell(ctx, q.x, q.y, 3.9, 4.1, '#22364a');
      ell(ctx, q.x, q.y, 2.6, 2.8, '#efe6d0');
      px(ctx, q.x, q.y - 3, 0.5, 3, '#22364a');
      px(ctx, q.x, q.y, 2, 0.5, '#22364a');
    }
    block(s, 60.4, 4.4, 62, 21.2, 21.2, 10, { c: '#7c5a40', tex: 'planks', o: over(wins({ w: 0.95, z: 3, h: 5.4, sp: 2.65, arch: true, glass: '#2d241d', trim: '#a37e5c' }), bands([8.6, 1.4, '#a37e5c'])), top: '#6a4a34' });
    // glazed tiles laid in lozenges
    const lz = (u: number, v: number) => {
      const r = Math.floor(v / 0.7);
      if (v / 0.7 - r < 0.22) return '#5d3a26';
      const a = Math.floor((u + v * 0.55) / 1.9);
      const b = Math.floor((u - v * 0.55 + 400) / 1.9);
      return ['#b5562f', '#d9a53c', '#4c7f4c', '#c4683a'][(a + b * 3 + 800) % 4];
    };
    const spire = (az: number, z: number) => {
      const c = lz(az * 40, z * 0.75);
      return c === '#5d3a26' ? '#a34c2a' : c;
    };
    const turret = (a: number, b: number) => {
      turn(s, a, b, 72, [[0, 1.4], [5, 1.4]], '#7c5a40');
      turn(s, a, b, 77, [[0, 1.9], [15, 0]], '#b5562f', { sides: 6, tex: spire });
      finial(s, a, b, 91, 4);
    };
    turret(62, 6);
    turret(80, 6);
    turn(s, 71, 15, 72, [[0, 11.6], [7, 8.6], [17, 6.6], [20, 6]], '#b5562f', { sides: 4, tex: spire });
    turn(s, 71, 15, 92, [[0, 6], [4, 6.4], [9, 4.4], [13, 2.4], [14, 2], [19, 2], [19.1, 2.7], [23, 1.5], [44, 0]], '#b5562f', { sides: 8, tex: (az, z) => (z > 14.5 && z < 18.5 ? (Math.abs(((az * 8) % 1) - 0.5) < 0.3 ? '#2d241d' : '#7c5a40') : spire(az, z)) });
    turret(62, 24);
    turret(80, 24);
    finial(s, 71, 15, 135, 9);
    for (const [i, j] of [[34, 30], [44, 34], [96, 30], [106, 32]] as const) parasol(s, i, j, 0, i % 4 ? '#efe6d0' : '#a94438');
    tree(s, 28, 58, 0, 7, '#5f8f42');
    tree(s, 116, 58, 0, 7, '#5f8f42');
    crowd(s, 26, 28, 96, 38, 36, 33);
    // the wall walk and the Tailors' Tower in front
    const WL = '#b8aa8e';
    block(s, 0, 74, 0, 88, 4, 15, { c: WL, tex: 'rubble', o: wins({ w: 0.35, z: 7, h: 4, sp: 5, trim: null, glass: '#2f2922' }) });
    battlement(s, 0, 74, 15, 88, 4, WL);
    block(s, 104, 74, 0, 24, 4, 15, { c: WL, tex: 'rubble', o: wins({ w: 0.35, z: 7, h: 4, sp: 5, trim: null, glass: '#2f2922' }) });
    battlement(s, 104, 74, 15, 24, 4, WL);
    block(s, 88, 69, 0, 16, 13, 34, { c: WL, tex: 'rubble', J: wins({ w: 2.2, z: 0, h: 13, sp: 8, arch: true, glass: '#352c24', trim: '#a4967a' }, { w: 0.6, z: 22, h: 5, sp: 4 }), I: wins({ w: 0.6, z: [12, 22], h: 5, sp: 4.3 }) });
    roof(s, 88, 69, 34, 16, 13, 19, { c: rf, hip: true, ov: 0.9 });
  });
}

// ================================================================ Baltics and Ukraine

/** Hill of Crosses (Šiauliai): a low double mound bristling with tens of thousands of crosses, a
 *  plank stairway climbing through them, a few tall carved crucifixes and the figure of Christ. */
export function crosses(): LandmarkSprite {
  const hz = (i: number, j: number) => {
    const a = 28 * Math.max(0, 1 - (len((i - 48) / 40, (j - 42) / 35)) ** 2.2);
    const b = 25 * Math.max(0, 1 - (len((i - 88) / 32, (j - 40) / 31)) ** 2.2);
    return 1 + Math.max(a, b) + fbm(i / 7, j / 7, 4) * 1.6;
  };
  const track = (i: number, j: number) => Math.abs(j - 42 - Math.sin(i * 0.07) * 2.5);
  return scene('crossesB', (s) => {
    const { ctx } = s;
    const g = grass('#6c944a', 4);
    const g2 = grass('#8d9a5a', 8);
    relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, col: (i, j, z) => (i > 26 && track(i, j) < 2.4 ? (i % 1.5 < 0.4 ? '#7c6448' : j % 1 < 0.1 ? '#8d7352' : '#b39a74') : (z > 12 ? g2 : g)(i, j)!) });
    const L = layer();
    const C = ['#6d4c33', '#8d6e4f', '#a9adb0', '#5a4030', '#d8d2c4', '#4a3a2e', '#a07a4c', '#c8b48a'];
    const one = (i: number, j: number, h: number, c: string, big: boolean, hv: number) => {
      const p = s.q(i, j, hz(i, j));
      const lean = ((hv >>> 13) % 5) - 2;
      const w = big ? 1.5 : h > 6 ? 1 : 0.5;
      ell(ctx, p.x - h * 0.2, p.y + 0.3, h * 0.25 + 0.5, 0.7, 'rgba(24,30,20,0.25)');
      for (let y = 0; y < h; y += 0.5) px(ctx, p.x + (lean * y) / 60, p.y - y - 0.5, w, 0.5, y < h * 0.2 ? shade(c, 0.75) : c);
      const ay = p.y - h * 0.74;
      px(ctx, p.x - h * 0.24, ay, h * 0.48 + w, w, shade(c, 1.12));
      px(ctx, p.x - h * 0.24, ay + w, h * 0.48 + w, 0.5, shade(c, 0.66));
      if (w > 0.5) px(ctx, p.x + w - 0.5, p.y - h, 0.5, h, shade(c, 1.25));
      const k = (hv >>> 7) % 9;
      if (k === 0) { px(ctx, p.x - 1, ay + 1, 0.5, 3, '#c9a227'); px(ctx, p.x + 1, ay + 1, 0.5, 3, '#c9a227'); px(ctx, p.x - 0.5, ay + 4, 1.5, 0.5, '#c9a227'); }
      else if (k === 1) px(ctx, p.x - 1, p.y - h * 0.4, 2.5, 1.5, ['#c0433a', '#e9e4d8', '#d9a03a', '#8a5aa0'][hv % 4]);
      if (big && k > 3) { px(ctx, p.x, ay + 0.5, 1.5, h * 0.22, '#e3d8c2'); px(ctx, p.x - 2, ay, 5.5, 0.5, '#e3d8c2'); px(ctx, p.x - 3, p.y - h - 1, 7.5, 1, shade(c, 0.8)); }
    };
    for (let n = 0; n < 2600; n++) {
      const hv = h2(n, 77);
      const i = 6 + ((hv % 1171) / 1171) * 114;
      const j = 4 + (((hv >>> 10) % 757) / 757) * 76;
      const z = hz(i, j);
      if (z < 4 || (i > 24 && track(i, j) < 3.2)) continue;
      const big = hv % 31 === 0;
      L.add(i + j, () => one(i, j, big ? 13 + ((hv >>> 5) % 9) : 3 + ((hv >>> 4) % 6), C[(hv >>> 6) % C.length], big, hv));
    }
    for (const [i, j, h] of [[48, 30, 34], [62, 52, 30], [86, 30, 32], [100, 54, 26], [30, 48, 24]] as const) L.add(i + j, () => one(i, j, h, '#6a4a32', true, 7 << 7));
    // the statue of Christ by the stairway
    L.add(110 + 47, () => { const p = s.q(110, 47, hz(110, 47)); block(s, 108, 45, hz(110, 47) - 1, 4, 4, 5, { c: '#b9b0a0', tex: 'ashlar' }); statue(ctx, p.x, p.y - 4, 16, '#e6e1d4', true); });
    L.run();
    crowd(s, 40, 41, 84, 3, 13, 4, hz);
    for (const [i, j, r] of [[4, 6, 7], [12, 78, 7], [122, 6, 8], [120, 78, 8], [4, 40, 6]] as const) tree(s, i, j, hz(i, j), r, '#4f8038');
  });
}

/** Trakai Island Castle (Lithuania): red-brick Gothic castle on its island in Lake Galvė: outer
 *  bailey with round corner towers, the tall donjon of the ducal palace and long wooden bridges. */
export function trakai(): LandmarkSprite {
  const isle = (i: number, j: number) => {
    const e = (1 - len((i - 60) / 55, (j - 36) / 32)) * 32;
    return Math.abs(e) > 11 ? e : e + (fbm(i / 7, j / 7, 3) - 0.5) * 6; // far from the shore the wobble does not show
  };
  const shore = (i: number, j: number) => j - 75 - Math.sin(i * 0.1) * 2;
  return scene('trakaiB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { edge: (i, j) => Math.min(-isle(i, j), -shore(i, j)) + 0.4, foam: false, shoal: SHOAL, wide: 6 });
    s.still((s, ctx) => {
      const beach = sand('#c4b48c');
      const lawn = grass('#6a9a4a');
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, sun: 6, hz: (i, j) => { const e = Math.max(isle(i, j), shore(i, j)); return e < 0 ? -1 : 0.4 + Math.min(2, e * 0.6); }, col: (i, j) => (Math.max(isle(i, j), shore(i, j)) < 1.6 ? beach(i, j)! : lawn(i, j)!) });
      const BR = '#ad5236';
      const RF = '#8f3f2b';
      const slit = { o: over(wins({ w: 0.4, z: 9, h: 4, sp: 5, trim: null, glass: '#3a241c' }), bands([5, 0.8, '#c47a58'])), foot: [4, '#9d9482'] as [number, string] };
      const wall = (i: number, j: number, a: number, b: number, h: number) => { block(s, i, j, 0, a, b, h, { c: BR, tex: 'brick', ...slit, top: '#96604a' }); battlement(s, i, j, h, a, b, BR); };
      const rt = (i: number, j: number, h = 28) => tower(s, i, j, 0, 5.4, h, BR, { tex: 'brick', roof: [RF, 15], slits: [9, 19], batter: 0.8 });
      floor(s, 24, 14, 66, 44, sand('#cdbb95'), 2.4);
      wall(24, 13, 64, 3, 17);
      wall(23, 14, 3, 44, 17);
      rt(24, 14);
      rt(88, 14);
      // the ducal palace round its courtyard, the donjon toward the bailey
      cast(s, 56, 18, 28, 26, 10, 2);
      const pal = over(wins({ w: 0.8, z: [6, 19], h: 8, sp: 4.4, arch: 'point', trim: '#e2cdaa' }), bands([15.5, 0.8, '#c47a58'], [30, 1.4, '#c47a58']), free((u, z, l) => (z < 15 && (Math.floor(u * 1.2 + z / 2) % 6 === 0 || Math.floor(u * 1.2 - z / 2 + 90) % 6 === 0) && z > 5 ? shade('#7f3a2a', l) : null)));
      house(s, 60, 17, 2, 26, 9, 32, 12, { c: BR, tex: 'brick', o: pal, foot: [4, '#9d9482'] }, { c: RF });
      house(s, 60, 35, 2, 26, 9, 32, 12, { c: BR, tex: 'brick', o: pal, foot: [4, '#9d9482'] }, { c: RF });
      block(s, 82, 26, 2, 3, 9, 24, { c: BR, tex: 'brick', o: pal });
      block(s, 49, 24, 2, 12, 12, 58, { c: BR, tex: 'brick', o: over(wins({ w: 0.8, z: [14, 28, 42], h: 8, sp: 4, arch: 'point', trim: '#e2cdaa' }), bands([24, 0.8, '#c47a58'], [38, 0.8, '#c47a58'], [55, 2.5, '#c47a58'])), foot: [5, '#9d9482'] });
      roof(s, 49, 24, 60, 12, 12, 17, { c: RF, hip: true });
      wall(24, 56, 64, 3, 15);
      wall(87, 14, 3, 44, 15);
      rt(24, 57);
      rt(88, 57);
      // gate tower and the long footbridges
      block(s, 40, 54, 0, 11, 8, 32, { c: BR, tex: 'brick', J: over(wins({ w: 2.2, z: 0, h: 13, sp: 11, arch: 'point', glass: '#2e2019', trim: '#e2cdaa' }, { w: 0.6, z: 20, h: 6, sp: 3.6, arch: 'point', trim: '#e2cdaa' }), bands([17, 1, '#c47a58'])), I: wins({ w: 0.6, z: [9, 20], h: 6, sp: 4, arch: 'point', trim: '#e2cdaa' }) });
      roof(s, 40, 54, 32, 11, 8, 13, { c: RF, hip: true });
      for (let j = 62; j < 80; j += 3) for (const i of [43.6, 47.4]) { const q = s.q(i, j); px(ctx, q.x - 0.5, q.y - 3, 1, 4, '#4f3a28'); }
      floor(s, 43, 62, 5, 18, (i, j) => (j % 0.9 < 0.2 ? '#6d5036' : h2(Math.floor(j / 0.9), 3) % 2 ? '#a88560' : '#9a7852'), 3);
      for (const i of [43, 48]) for (let j = 62; j < 80; j += 0.25) { const q = s.q(i, j, 3); px(ctx, q.x, q.y - 3.5, 0.5, j % 2 === 0 ? 3.5 : 0.5, '#7d5f42'); }
      crowd(s, 43.6, 63, 3.6, 16, 7, 6, 3);
      for (const [i, j, r] of [[12, 34, 5], [16, 46, 4], [106, 30, 5], [108, 42, 4], [100, 54, 4], [32, 63, 4], [70, 63, 4]] as const) if (isle(i, j) > 1) tree(s, i, j, 2, r, '#5a8a3c');
      for (let k = 0; k < 24; k++) { const h = h2(k, 3); const i = 3 + k * 5.2; const j = 79 + (h % 4); if (Math.abs(i - 45.5) > 5) tree(s, i, j, 2, 4 + (h % 4), k % 3 ? '#4f8238' : '#6d9440'); }
    });
    boat(s, 108, 62, 'sail', '#f4f4ee');
    boat(s, 10, 64, 'row', '#8a5a34');
    boat(s, 72, 71, 'row', '#3f6a8a');
  }, 4, 3);
}

/** Tunnel of Love (Klevan): a single railway track running into a living green vault of trees,
 *  sunlight falling on the sleepers inside, couples strolling between the rails. */
export function loveTunnel(): LandmarkSprite {
  const CJ = 42, R0 = 15, HT = 46, IM = 88;
  const leafy = (a: number, b: number, l: number) => {
    const n = fbm(a / 2.4, b / 5, 6, 3) + (h2(Math.floor(a * 3), Math.floor(b * 1.3), 7) % 7) * 0.045 - 0.13;
    return shade(['#24491f', '#2f5d27', '#3f7631', '#54903c', '#6fae48', '#93c85c'][clamp(Math.floor(n * 6.6 - 0.7), 0, 5)], l);
  };
  const arch = (j: number) => { const t = Math.abs(j - CJ) / R0; return t < 1 ? HT * (1 - t ** 2.6) ** 0.5 + vn(j, 3, 4) * 3 - 2 : 0; };
  const track = (i: number, j: number) => {
    const d = Math.abs(j - CJ);
    if (Math.abs(d - 1.9) < 0.22) return '#a9a29a';
    if (Math.abs(d - 1.55) < 0.14) return '#4a413a';
    if (d < 3 && i % 2 < 0.8) return h2(Math.floor(i / 2), Math.floor(j * 2)) % 3 ? '#6b5140' : '#7a5f4a';
    if (d < 4 + vn(i / 2, j, 5)) return ['#8d8272', '#a19684', '#7b7163'][h2(Math.floor(i * 2.5), Math.floor(j * 2.5)) % 3];
    return null;
  };
  return scene('loveTunnelB', (s) => {
    const { ctx } = s;
    const g = grass('#659645', 5);
    floor(s, 0, 0, 128, 84, (i, j) => track(i, j) ?? g(i, j));
    const L = layer();
    for (let k = 0; k < 70; k++) {
      const h = h2(k, 41);
      const i = 2 + (h % 104);
      const j = k % 2 ? 2 + ((h >>> 8) % 17) : 66 + ((h >>> 8) % 16);
      L.add(i + j, () => tree(s, i, j, 0, 6 + ((h >>> 14) % 4), ['#4d8036', '#5f933e', '#416f33'][k % 3]));
    }
    // the green vault, clipped like a hedge outside and hollow within
    L.add(IM + CJ - 18, () => {
      relief(s, {
        i0: 0, j0: CJ - 21, a: IM, b: 42, sun: 5,
        hz: (i, j) => { const t = Math.abs(j - CJ) / 20.5; return t < 1 ? (HT + 9) * (1 - t ** 3.4) ** 0.6 * (0.93 + fbm(i / 4, j / 4, 9) * 0.16) + (h2(Math.floor(i), Math.floor(j), 5) % 4) : -1; },
        col: (i, j, z) => leafy(i * 0.8 + j * 0.6, z + i * 0.5, 1),
      });
      // looking in through the mouth: follow the line of sight to the floor or the far wall
      faceI(s, IM, CJ - R0, CJ + R0, 0, HT + 2, (j, z) => {
        if (z > arch(j)) return null;
        const tf = z / 2;
        const t = Math.min(tf, j - (CJ - R0));
        const i = IM - t;
        if (t === tf) {
          const lit = fbm(i / 3, (j - t) / 3, 8) > 0.55 ? 1.05 : 0.72;
          return shade(track(i, j - t) ?? leafy(i * 2, (j - t) * 3, 0.9), lit * (1 - t / 60));
        }
        return leafy(i * 1.4, (z - 2 * t) * 1.1, 0.5 + 0.36 * Math.max(0, 1 - t / 24));
      });
      // ragged leaves round the opening
      for (let k = 0; k < 260; k++) {
        const u = CJ - R0 + (k / 260) * 2 * R0;
        const q = s.q(IM + 0.4, u, arch(u) - (h2(k, 3) % 5) + 1);
        px(ctx, q.x - 0.5, q.y, 1.5, 1, leafy(k * 1.7, k, 1.05));
      }
    });
    L.run();
    // the last trees reach over the track without closing
    for (const [i, j, r] of [[96, 24, 9], [106, 22, 8], [118, 20, 8], [96, 61, 8], [110, 64, 8], [122, 66, 7]] as const) tree(s, i, j, 0, r, '#5a8f3c');
    for (let k = 0; k < 40; k++) { const h = h2(k, 61); const i = 88 + (h % 39); const j = CJ + (k % 2 ? 1 : -1) * (6 + ((h >>> 7) % 13)); bush(s, i, j, 0, 1.5 + (h % 2), k % 5 ? '#6fa04a' : '#c98fb0'); }
    for (const [i, a, b] of [[80, '#d95a8a', '#33424f'], [98, '#f0ece2', '#2f4a68'], [116, '#e6b84a', '#6a5a9a']] as const) {
      const p = s.q(i, CJ - 0.9);
      const q = s.q(i, CJ + 0.9);
      if (i < IM) continue;
      person(ctx, p.x, p.y, i, a);
      person(ctx, q.x, q.y, i + 3, b);
      px(ctx, q.x + 1, p.y - 3, p.x - q.x - 2, 0.5, '#d9a679');
    }
  });
}

/** Potemkin Stairs (Odesa): ten flights of granite steps between the boulevard with its two curved
 *  palaces and the port, the bronze Duc de Richelieu at the top, chestnut slopes on both sides. */
export function potemkin(): LandmarkSprite {
  const TOP = 56, CJ = 42, I0 = 24, LEN = 74;
  const half = (i: number) => 9.5 + ((i - I0) / LEN) * 6;
  const zAt = (i: number) => {
    const k = clamp((i - I0) / 7.4, 0, 9.999);
    const f = Math.floor(k);
    const u = (k - f) * 7.4;
    return TOP - f * (TOP - 3) / 10 - Math.min(5, Math.floor(u / 1)) * ((TOP - 3) / 60) - (u >= 0 && i > I0 ? (TOP - 3) / 60 : 0);
  };
  const hz = (i: number, j: number) => {
    if (i < I0) return TOP;
    if (i > I0 + LEN) return i > 110 ? -1 : 3;
    const d = Math.abs(j - CJ) - half(i);
    if (d < 0) return zAt(i);
    if (d < 1.4) return zAt(i) + 3;
    return 3 + (TOP - 3) * (1 - smooth(0, LEN + 4, i - I0 + 3)) + fbm(i / 6, j / 6, 3) * 3 * smooth(0, 4, d);
  };
  return scene('potemkinB', (s) => {
    sea(s, 108, 0, 20, 84, SEA, { foam: false });
    s.still((s, ctx) => {
      const g = grass('#618e45', 4);
      const pv = paving('#c3b9a6', 3, 3, 4);
      relief(s, {
        i0: 0, j0: 0, a: 110, b: 84, hz, sun: 9,
        col: (i, j, z, l) => {
          if (l.slope === 9) return z % 3 < 0.5 ? '#8a8274' : h2(Math.floor((i + j) / 2 + (Math.floor(z / 3) & 1)), Math.floor(z / 3)) % 3 ? '#aca393' : '#b6ad9c';
          const d = Math.abs(j - CJ) - half(i);
          if (i < I0 || i > I0 + LEN) return pv(i, j)!;
          if (d < 0) {
            const u = (i - I0) % 7.4;
            if (u > 6) return h2(Math.floor(i), Math.floor(j / 2)) % 3 ? '#cfc6b5' : '#c6bdab';
            return u % 1 < 0.35 ? '#e6dece' : u % 1 > 0.72 ? '#968d7d' : '#c2b9a7';
          }
          return d < 1.4 ? (z > l.top - 0.8 ? '#e2d9c6' : '#bfb5a2') : g(i, j)!;
        },
      });
      // the boulevard palaces, colonnaded quarter-circles facing the statue
      for (const j0 of [2, 56]) {
        const o = over(wins({ w: 0.8, z: [4, 15], h: 7, sp: 3.4, trim: '#fbf3dc', hood: true }), pilasters(3.4, 0.4, 2, 25, '#fbf3dc', 0), bands([12.6, 0.8, '#fbf3dc'], [25, 2.5, '#fbf3dc']));
        house(s, 1, j0, TOP, 12, 26, 28, 5, { c: '#e6c67c', o }, { c: '#8d9796', cover: 'metal', hip: true });
        for (let k = 0; k < 7; k++) column(s, 14.4, j0 + 7 + k * 2, TOP, 20, '#f7eed8', 0.55);
        block(s, 12, j0 + 6, TOP + 20, 3.4, 14, 4, { c: '#f3e6c4', tex: 'plain', o: bands([2.8, 1.2, '#fff9ea']) });
        gable(s, 'I', 15.4, j0 + 6, 14, TOP + 24, 5, { c: '#f3e6c4', tex: 'plain' });
      }
      block(s, 13, CJ - 3, TOP, 6, 6, 9, { c: '#c79a90', tex: 'ashlar', o: bands([7.6, 1.4, '#dcb4aa']) });
      { const q = s.q(16, CJ, TOP + 9); statue(ctx, q.x, q.y, 19, '#56705f', true); }
      crowd(s, 16, 8, 7, 68, 18, 5, TOP);
      for (const [i, j] of [[21, 14], [21, 26], [21, 58], [21, 72]] as const) lamp(s, i, j, TOP, 14);
      const L = layer();
      for (let k = 0; k < 74; k++) {
        const h = h2(k, 17);
        const i = I0 + 3 + (h % 70);
        const j = k % 2 ? 2 + ((h >>> 8) % 22) : 62 + ((h >>> 8) % 20);
        if (Math.abs(j - CJ) - half(i) < 4) continue;
        L.add(i + j, () => tree(s, i, j, hz(i, j), 4.5 + (h % 3), ['#55863a', '#679a44', '#477734'][k % 3]));
      }
      L.run();
      for (let k = 0; k < 40; k++) { const h = h2(k, 9); const i = I0 + 1 + (k / 40) * 72; const q = s.q(i, CJ + (((h % 100) / 100) * 1.7 - 0.85) * half(i), zAt(i)); person(ctx, q.x, q.y, h >>> 3); }
      // Primorska street and the passenger harbour
      floor(s, 100, 0, 6, 84, (i, j) => (Math.abs(i - 103) < 0.25 && j % 5 < 3 ? '#dfe0dc' : h2(Math.floor(i * 3), Math.floor(j * 3)) % 8 ? '#5b5f64' : '#666a6f'), 3);
      for (const [j, c] of [[6, '#c0392b'], [24, '#e8eaec'], [58, '#33608a'], [74, '#e0b03c']] as const) car(s, 101.4, j, 3, c, 'j', j === 24);
      crowd(s, 106.4, 4, 3, 76, 12, 6, 3);
    });
    boat(s, 119, 22, 'ferry', '#f0f2f2', 'j');
    boat(s, 118, 60, 'yacht', '#f7f8f8', 'j');
    boat(s, 123, 78, 'sail', '#f4f4ee', 'j');
  }, 4, 3);
}

// ================================================================ Russia

/** Komsomolskaya (Moscow Metro): a cut-away of the baroque hall: marble columns with an arcade, the
 *  yellow vault with stucco frames and mosaics, bronze chandeliers, a blue train at the platform. */
export function metro(): LandmarkSprite {
  return scene('metroB', (s) => {
    const { ctx } = s;
    const J0 = 18, SP = 38, TOP = 76;
    const Y = '#e9c25e';
    const HI = '#fbf3dc';
    const BAY = 16;
    // track, tunnel wall and train
    floor(s, 0, 0, 128, J0, (i, j) => (Math.abs(j - 6) < 0.3 || Math.abs(j - 11) < 0.3 ? '#a8a7a3' : i % 2.2 < 0.8 && j > 4 && j < 13 ? '#4a3c32' : '#37322e'));
    faceJ(s, 0.2, 0, 128, 0, 34, (u, z) => (z > 28 ? shade('#d9b75c', 0.7) : u % 6 < 0.25 || z % 7 < 0.4 ? '#8d8574' : '#b8ae9a'));
    for (let c = 0; c < 6; c++) {
      const i = 1 + c * 21.4;
      block(s, i, 4.4, 2, 20.6, 8.6, 21, { c: '#2f5f9e', tex: 'plain', top: '#8a9298', o: over(wins({ w: 1.2, z: 10, h: 7, sp: 3.4, glass: '#e9e2c0', trim: '#1f3f6e' }), bands([6.6, 1, '#dfe6ea'], [18.6, 1, '#dfe6ea']), free((u, z, l) => (Math.abs((u % 7) - 3.5) < 0.12 && z < 18 ? shade('#1f3f6e', l) : null))) });
    }
    // platform of red and grey granite with a meander border
    floor(s, 0, J0, 128, 66, (i, j) => {
      const v = j - J0;
      if (v < 2) return v < 0.8 ? '#d9d2c4' : '#8a8378';
      const k = Math.floor(i / 4) + Math.floor(v / 4);
      const e = Math.min(i % 4, v % 4);
      if (e < 0.22) return '#6d5a50';
      const sheen = fbm(i / 9, j / 20, 4) > 0.6 ? 1.12 : 1;
      if (v > 26 && v < 34) return shade((Math.abs((i % 8) - 4) + Math.abs(v - 30)) < 3 ? '#8e3d36' : '#d6cbb8', sheen);
      return shade(k % 2 ? '#94504a' : '#aba398', sheen);
    });
    // the end wall under the vault with its great mosaic
    gable(s, 'I', 0.2, J0, 66, 0, TOP + 12, { c: HI, tex: 'plain', I: free((u, z, l) => {
      const c = Math.abs(u - 33);
      if (z < 34) return z < 3 ? shade('#8a4a44', l) : c < 7 && z < 24 + Math.sqrt(Math.max(0, 49 - c * c)) ? (c > 6 ? shade('#d4a93a', l) : shade('#5a3f34', l)) : u % 8 < 1.2 ? shade('#d8cbb4', l) : null;
      const m = len(c / 19, (z - 58) / 19);
      if (m < 1) return m > 0.93 ? '#d4a93a' : c < 3 && z < 66 && z > 44 ? '#7d2f2c' : ['#c9983a', '#e0b858', '#b5552f', '#e9cd86'][h2(Math.floor(u * 3), Math.floor(z * 1.5), 6) % 4];
      return shade(Y, l);
    }) }, (t) => (TOP + 12 * Math.sin(Math.PI * t)) / (TOP + 12));
    // the back arcade and the quarter of the vault that springs from it
    faceJ(s, J0, 0, 128, 0, SP + 1, (u, z) => {
      const x = Math.abs((u % BAY) - BAY / 2);
      const t = x / 6.6;
      const top = 23 + (t < 1 ? 11 * Math.sqrt(1 - t * t) : 0);
      if (t < 1 && z < top) return null;
      if (t >= 1 && z < 23) return null;
      if (z > SP - 1.6) return '#f4e7c2';
      if (z < top + 1.6 && t < 1.2) return HI;
      return len(x - 8, (z - 31) / 1.4) < 2 ? '#cf9f3c' : shade(Y, 0.9);
    });
    // the vault above it, sawn off along the crown: stucco ribs, framed mosaics, a lit cut edge
    faceJ(s, J0, 0, 128, SP + 1, TOP, (u, z) => {
      const x = u % BAY;
      const v = (z - SP - 1) / (TOP - SP - 1);
      const l = 1.02 - v * v * 0.24;
      if (z > TOP - 1.6) return '#fffaf0';
      if (x < 0.8 || x > BAY - 0.8) return shade(HI, l);
      if (v < 0.07) return shade(Math.floor(u * 2) % 2 ? HI : '#d8c48e', l);
      const dx = Math.abs(x - 8) / 5.4;
      const dy = Math.abs(v - 0.5) / 0.32;
      const d = Math.max(dx, dy, (dx + dy) / 1.5);
      if (d > 1) return shade(Math.abs(x - 8) < 0.5 || (Math.floor(u * 2) + Math.floor(z)) % 9 === 0 ? HI : Y, l);
      if (d > 0.84) return shade(d > 0.92 ? '#fffaf0' : '#cf9f3c', l);
      // a rider or a saint on gold ground, different in every bay
      const k = Math.floor(u / BAY);
      const fig = Math.abs(x - 8 + (k % 3) - 1) < 1.6 - Math.abs(v - 0.45) * 3 || (v < 0.46 && Math.abs(x - 8) < 3 && fbm(u, z / 3, k) > 0.45);
      const g = h2(Math.floor(u * 3), Math.floor(z * 1.5), 6) % 4;
      return shade(fig ? ['#a8402f', '#3f6a9a', '#7a4a34', '#b8553a'][(g >> 1) + (k % 2) * 2] : ['#e2b84a', '#d9a93c', '#edca6c', '#d9b04a'][g], l);
    });
    bx(s, 0, J0 - 1, TOP, 128, 1, 0.5, '#fffaf0');
    const post = (i: number, j: number, h: number) => {
      block(s, i - 1.7, j - 1.7, 0, 3.4, 3.4, 2, { c: '#8a4a44', tex: 'plain' });
      turn(s, i, j, 2, [[0, 1.35], [h - 5, 1.2]], '#e6ddcb', { sides: 8, tex: (az, z) => (vn(az * 20, z / 4, 3) > 0.7 ? '#cfc3ae' : null) });
      turn(s, i, j, h - 3, [[0, 1.2], [2, 1.9], [3, 2]], '#e3c36a', { tex: (az) => (Math.floor(az * 18) % 2 ? '#b98f34' : null) });
      bx(s, i - 2, j - 2, h, 4, 4, 1.4, HI);
    };
    for (let i = 0; i <= 128; i += BAY) post(clamp(i, 1.7, 126.3), J0, 21.6);
    crowd(s, 4, 23, 120, 14, 28, 21);
    // chandeliers on the crown line
    for (let i = 14; i < 128; i += 25) {
      const c = s.q(i, 48, 50);
      line(ctx, c.x, c.y - 24, c.x, c.y - 8, '#8a6a2a', 0.5);
      for (const [r, y] of [[4, -7], [8.5, -1]] as const)
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2;
          const x = c.x + Math.cos(a) * r;
          const yy = c.y + y + Math.sin(a) * r * 0.42;
          px(ctx, x - 0.5, yy, 1.5, 1, '#b98a2e');
          px(ctx, x - 0.5, yy - 3, 1.5, 3, '#fff3c4');
          px(ctx, x, yy - 3, 0.5, 3, '#ffffff');
        }
      ell(ctx, c.x, c.y + 3, 3, 1.6, '#c99a36');
      px(ctx, c.x - 0.5, c.y + 4, 1, 2.5, '#b98a2e');
      ell(ctx, c.x, c.y + 48, 14, 6, 'rgba(255,236,170,0.12)');
    }
    crowd(s, 4, 40, 120, 34, 46, 22);
    // the near arcade is cut down to its first metres so the hall stays open to view
    for (let i = 0; i <= 128; i += BAY) post(clamp(i, 1.7, 126.3), 79, 9);
    for (let i = 8; i < 128; i += 32) { block(s, i - 3, 47, 0, 6, 2, 3, { c: '#6a4632', tex: 'planks' }); }
  });
}
