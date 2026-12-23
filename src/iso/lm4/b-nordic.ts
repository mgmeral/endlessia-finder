/** Part B, the north and two rocks: Ljubljana's dragons, mountain and ocean roads, Nordic capes,
 *  arctic towns, the black beach, Guaita and Gibraltar. */
import type { LandmarkSprite, Params } from '../landmarkProps';
import { strata, RIVER, SEA, len,
  asphalt, bands, battlement, block, board, boat, boulder, bush, bx, car, clamp, crag, crowd, cypress, deckway, dome, drum, ell, faceI, faceJ, fbm, finial, flag, floor, free, grass, h2, hillside, house,
  lamp, layer, line, over, parasol, paving, person, pilasters, pine, poly, portal, px, relief, ribbon, rock, roof, row, sand, scene, sea, shade, smooth, snowfield, statue, tower, tree, turn, village, vn, wins, type Sc,
} from './b-kit';

type C2 = CanvasRenderingContext2D;

// ================================================================ Ljubljana

/** A seated copper dragon: scaled body, arched neck, open jaws, bat wings raised, tail curled. */
function dragon(ctx: C2, x: number, y: number, k: number, face: 1 | -1) {
  const G = '#5c9c84';
  const lo = shade(G, 0.62);
  const mid = shade(G, 0.84);
  const hi = shade(G, 1.24);
  const P = (l: [number, number][], c: string) => poly(ctx, l.map(([a, b]) => [x + a * k * face, y + b * k]), c);
  const wing = (dx: number, c: string, rib: string) => {
    P([[dx, -8], [dx - 5, -22], [dx - 7.5, -18], [dx - 10, -19], [dx - 11, -13], [dx - 13.5, -12], [dx - 11, -7], [dx - 5, -5]], c);
    for (const [a, b] of [[-5, -22], [-10, -19], [-13.5, -12]]) line(ctx, x + dx * k * face, y - 8 * k, x + (dx + a) * k * face, y + b * k, rib, 0.5);
  };
  wing(3.4, lo, mid);
  for (let t = 0; t < 1; t += 0.04) { const a = 0.2 + t * 4.4; ell(ctx, x + (-5.5 - Math.sin(a) * 3.6) * k * face, y - (1.6 + (1 - Math.cos(a)) * 1.4) * k, (1.5 - t) * k * 0.8, (1.5 - t) * k * 0.8, t > 0.5 ? mid : lo); }
  P([[-5, 0], [-5.5, -4], [-3, -8], [1, -10], [4, -8], [4.4, -3], [3.6, 0]], mid);
  P([[-2, -1], [0, -8.5], [4, -8], [4.4, -3], [3.6, 0]], G);
  for (let b = -7; b < 0; b += 1.4) P([[2, b], [4.4, b - 0.2], [4.3, b + 0.5], [2.4, b + 0.6]], hi);
  P([[1.4, 0], [2, -4], [4, -4.4], [4.6, -1.4], [6, 0]], G);
  P([[0.4, -8], [1.6, -14], [4.4, -16.6], [6.6, -15.4], [4.6, -12.6], [4.4, -8]], G);
  P([[0.4, -8], [1.6, -14], [4.4, -16.6], [3, -12.6], [2, -8]], mid);
  P([[3.6, -17.4], [6.6, -18], [11, -15.8], [10.6, -14.8], [6.4, -14.8]], G);
  P([[6.2, -14.6], [10, -13.2], [9.6, -12.6], [5.4, -13.2]], mid);
  P([[7, -14.8], [10.4, -14.8], [9.6, -13.6]], '#c23a2c');
  P([[4, -17.4], [2, -20], [5.6, -17.8]], hi);
  px(ctx, x + 6.6 * k * face, y - 16.8 * k, 0.5 * k, 0.5 * k, '#f3dc7a');
  for (let t = 0; t < 5; t++) P([[0.6 + t * 0.35, -9 - t * 1.4], [-0.8 + t * 0.4, -10.4 - t * 1.4], [1 + t * 0.4, -10.4 - t * 1.4]], hi);
  wing(-0.4, G, hi);
  P([[-0.4, -8], [-5.4, -22], [-5, -22.4], [0.6, -8.6]], hi);
}

/** Dragon Bridge (Ljubljana): the Secession arch bridge over the green Ljubljanica with its four
 *  copper dragons on the corner pedestals, lamps, riverside cafés and the castle on its hill. */
export function dragonBridge(): LandmarkSprite {
  const Q = 9;
  const hill = (i: number, j: number) => Q + 58 * smooth(1, 0.2, len(i / 34, j / 26) + (fbm(i / 7, j / 7, 3) - 0.5) * 0.2);
  return scene('dragonBridgeB', (s) => {
    sea(s, 0, 20, 128, 46, '#4f8a6c', { foam: false });
    s.still((s, ctx) => {
      const pv = paving('#c9bfae', 2.6, 2.2, 5);
      const green = hillside({ grass: '#5f8f42', rock: '#9a907a', steep: 1.6, seed: 3 });
      relief(s, { i0: 0, j0: 0, a: 128, b: 22, sun: 5, hz: (i, j) => (i < 36 ? hill(i, j) : Q), col: (i, j, z, g) => (g.slope === 9 ? (z % 3 < 0.5 || (i * 0.5 + Math.floor(z / 3) * 0.5) % 1 < 0.1 ? '#9a917f' : '#b9b09c') : z > Q + 1.5 ? green(i, j, z, g) : pv(i, j)!) });
      const L = layer();
      for (let k = 0; k < 90; k++) { const h = h2(k, 6); const i = h % 33; const j = (h >>> 8) % 22; const z = hill(i, j); if (z > 12 && len(i - 8, j - 7) > 9) L.add(i + j, () => tree(s, i, j, z - 1, 4 + (h % 3), k % 3 ? '#4f8038' : '#6b9544')); }
      L.add(16, () => {
        const z = 62;
        const W = { c: '#eadfc8', tex: 'plaster' as const, o: wins({ w: 0.5, z: 6, h: 4, sp: 3.4 }) };
        house(s, 2, 1, z - 6, 16, 6, 18, 5, W, { c: '#a9553c' });
        house(s, 1, 8, z - 8, 5, 8, 16, 5, W, { c: '#a9553c' });
        tower(s, 15, 11, z - 10, 3.2, 26, '#e2d5bb', { roof: ['#a9553c', 9], slits: [16] });
        block(s, 7, 4, z + 8, 4, 4, 22, { ...W, o: over(wins({ w: 0.6, z: 13, h: 5, sp: 4, arch: true }), bands([20, 1.6, '#f6ecd8'])) });
        flag(s, 9, 6, z + 30, 12, ['#f4f4f0', '#2f5fa8', '#c8362c'], false, 8, 5);
      });
      L.run();
      const lift: Sc = { ...s, gy: s.gy - Q, q: (i, j, z = 0) => s.q(i, j, z + Q) };
      row(lift, 'i', 36, 128, 1, 11, { pal: ['#f0d6a4', '#e6b9a4', '#cbdcc2', '#f3ead6', '#c3d2de', '#e6c274'], h: [28, 8], roof: '#a9553c', seed: 51, shops: true, w: 10 });
      for (let k = 0; k < 9; k++) { const i = 40 + k * 10; if (i < 44 || i > 76) parasol(s, i, 16.5, Q, k % 2 ? '#f3efe4' : '#3f7f5a'); }
      crowd(s, 40, 14, 86, 6, 18, 5, Q);
      for (let i = 38; i < 128; i += 9) if (i < 44 || i > 78) tree(s, i, 20.4, Q, 4.6, '#6b9c4a');
      // near quay
      floor(s, 0, 64, 128, 20, pv, Q);
      faceJ(s, 84, 0, 128, 0, Q, (u, z) => (z > Q - 1.2 ? '#cfc5b2' : z % 3 < 0.5 || (u / 2 + (Math.floor(z / 3) % 2) * 0.5) % 1 < 0.1 ? '#8b8270' : '#a39a86'));
      faceI(s, 128, 64, 84, 0, Q, (u, z) => (z > Q - 1.2 ? '#ddd4c2' : z % 3 < 0.5 || (u / 2 + (Math.floor(z / 3) % 2) * 0.5) % 1 < 0.1 ? '#a89e8a' : '#c2b8a4'));
      // the bridge: one flat arch from bank to bank, seen from downstream
      const Z = Q + 5;
      const ST = '#d9d2c2';
      const top = (j: number) => Z - 5 - 7.5 * ((j - 43) / 21) ** 2;
      const A = { c: ST, tex: 'ashlar' as const };
      block(s, 46, 18, 0, 28, 50, Z, { ...A, I: bands([Z - 3.4, 1, shade(ST, 1.12)], [Z - 1.4, 1.4, shade(ST, 1.14)]) });
      faceI(s, 74.05, 20.5, 65.5, 0, Z - 3.4, (j, z) => { const t = top(j); return z > t && z < t + 2.6 ? shade(ST, ((j * 0.8) % 1) < 0.14 ? 0.84 : 1.06) : null; });
      portal(s, 74, 22, 64, 0, Z, (j) => Math.max(0, top(j)), (i, j) => (h2(Math.floor(i), Math.floor(j * 2)) % 5 ? '#33604c' : '#447a5e'), shade(ST, 0.62));
      floor(s, 48.4, 18, 23.2, 50, (i, j) => (i < 51.4 || i > 68.6 ? pv(i, j) : Math.abs(i - 60) < 0.25 && j % 5 < 2.6 ? '#e8e6de' : asphalt('#6d6f72')(i, j)), Z);
      const rail = (i: number) => {
        block(s, i, 18, Z, 1.4, 50, 4.4, { c: ST, tex: 'plain', I: free((u, z, l) => (z > 3.4 ? shade('#efe9db', l) : (u % 2) < 0.9 && z > 0.8 ? shade('#8d8674', l) : null)), top: '#eee8da' });
      };
      rail(46);
      car(s, 53, 24, Z, '#c23a2e', 'j');
      car(s, 63, 34, Z, '#f0f0ec', 'j');
      car(s, 53, 46, Z, '#3f78b0', 'j');
      crowd(s, 48.6, 20, 2.4, 46, 8, 4, Z);
      crowd(s, 69, 20, 2.2, 46, 9, 9, Z);
      rail(72.6);
      const ped = (i: number, j: number) => {
        block(s, i - 3.4, j - 3.4, 0, 6.8, 6.8, Z + 9, { c: '#cfc7b5', tex: 'ashlar', o: bands([Z + 6.6, 1, '#e6decc'], [Z + 8, 1.2, '#f0e9d9'], [Z - 1, 0.8, '#e6decc']), top: '#e6decc' });
        bx(s, i - 2.6, j - 2.6, Z + 9, 5.2, 5.2, 2, '#c2baa8');
        const q = s.q(i, j, Z + 11);
        dragon(ctx, q.x, q.y + 1, 1.55, j < 40 ? 1 : -1);
      };
      for (const [i, j] of [[47, 17], [73, 17]] as const) ped(i, j);
      for (const i of [46.7, 73.3]) for (const j of [31, 43, 55]) {
        const q = s.q(i, j, Z + 4.4);
        px(ctx, q.x - 1, q.y - 3, 2, 3, '#4a7a68'); px(ctx, q.x - 0.5, q.y - 15, 1, 13, '#4a7a68');
        px(ctx, q.x - 3.5, q.y - 13, 7, 0.5, '#4a7a68');
        for (const x of [-3.5, 0, 3.5]) { ell(ctx, q.x + x, q.y - (x ? 14 : 17), 1.5, 1.6, '#f6eccb'); px(ctx, q.x + x, q.y - (x ? 15 : 18), 0.5, 0.5, '#ffffff'); }
      }
      for (const [i, j] of [[47, 69], [73, 69]] as const) ped(i, j);
      for (let i = 5; i < 128; i += 11) if (i < 38 || i > 84) { tree(s, i, 71, Q, 6, '#6b9c4a'); }
      for (let i = 10; i < 124; i += 9) if (i < 36 || i > 86) parasol(s, i, 78, Q, i % 2 ? '#c8553a' : '#f3efe4');
      crowd(s, 2, 69, 122, 13, 30, 12, Q);
      for (let i = 3; i < 128; i += 15) if (i < 40 || i > 80) lamp(s, i, 66, Q, 13);
    });
    boat(s, 96 + s.sway * 0.4, 48, 'cruise', '#f3f1ea');
    boat(s, 24, 50, 'row', '#8a5a34');
  }, 4, 3);
}

// ================================================================ roads

/** Transfăgărășan: the road looping in hairpins up the green slope to glacial Lake Bâlea under the
 *  rocky Făgăraș ridge, with motorcyclists and cars climbing the bends. */
export function serpentine(): LandmarkSprite {
  // centre line, from the valley up
  const pts: [number, number][] = [];
  const LEG = 8.6;
  let i0 = 124;
  for (let n = 0; n < 11; n++) {
    const up = n % 2 === 0;
    const A = 15 + ((n * 7) % 5) + (n > 7 ? 6 : 0);
    const B = 70 - ((n * 5) % 7) - (n > 7 ? 10 : 0);
    for (let t = 0; t <= 1; t += 0.006) { const j = up ? B + (A - B) * t : A + (B - A) * t; pts.push([i0 - t * 3.2 + Math.sin(t * 7 + n) * 0.9, j]); }
    const e = pts[pts.length - 1];
    if (n === 10) break;
    for (let a = 0; a <= Math.PI; a += 0.06) pts.push([e[0] - (1 - Math.cos(a)) * (LEG - 3.2) * 0.5, e[1] + (up ? -1 : 1) * Math.sin(a) * 3.4]);
    i0 = e[0] - (LEG - 3.2);
  }
  const slope = (i: number, j: number) => 5 + 74 * clamp((122 - i) / 88) ** 0.95 + (fbm(i / 14, j / 11, 7) - 0.5) * 9;
  const lake = (i: number, j: number) => len((i - 23) / 9.5, (j - 45) / 16) + (fbm(i / 6, j / 6, 3) - 0.5) * 0.25;
  const N = 257;
  const D = new Float32Array(N * 169).fill(9);
  const Zr = new Float32Array(N * 169);
  for (const [i, j] of pts) {
    const z = slope(i, j);
    for (let u = Math.floor(i * 2) - 7; u <= i * 2 + 7; u++) for (let v = Math.floor(j * 2) - 7; v <= j * 2 + 7; v++) {
      if (u < 0 || v < 0 || u >= N || v >= 169) continue;
      const d = len(u / 2 - i, v / 2 - j);
      if (d < D[v * N + u]) { D[v * N + u] = d; Zr[v * N + u] = z; }
    }
  }
  const look = (F: Float32Array, i: number, j: number) => {
    const x = clamp(i * 2, 0, N - 1.01), y = clamp(j * 2, 0, 167.9);
    const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, o = yi * N + xi;
    return F[o] * (1 - u) * (1 - v) + F[o + 1] * u * (1 - v) + F[o + N] * (1 - u) * v + F[o + N + 1] * u * v;
  };
  const hz = (i: number, j: number) => {
    const l = lake(i, j);
    let z = l < 1 ? 78 : slope(i, j) * smooth(0.95, 1.5, l) + 79 * (1 - smooth(0.95, 1.5, l));
    const ridge = 66 * smooth(15, 1, i + fbm(j / 9, i / 9, 6) * 8 - 3) * (0.55 + crag(j / 13, i / 12, 5) * 0.85);
    const side = 46 * smooth(13, 0, j + fbm(i / 9, j / 9, 4) * 7 - 3) * smooth(118, 40, i) * (0.55 + crag(i / 13, j / 12, 9) * 0.8);
    z += Math.max(ridge * (j < 56 ? 1 : 1 - 0.72 * smooth(58, 84, j + (fbm(i / 5, j / 5, 13) - 0.5) * 8)), side);
    // toward the viewer the mountain drops to a broken edge
    if (j > 73) z *= 1 - 0.42 * smooth(75, 85, j + (fbm(i / 5, j / 5, 14) - 0.5) * 5) - smooth(80, 84, j) * 0.1 * vn(i / 2.6, 4, 5);
    const x = Math.round(i * 2), y = Math.round(j * 2);
    const d = D[y * N + x];
    return d < 3.4 ? Zr[y * N + x] + (z - Zr[y * N + x]) * smooth(1.9, 3.4, d) : z;
  };
  return scene('serpentineB', (s) => {
    const { ctx } = s;
    const land = hillside({ grass: '#6d9a48', rock: '#8c897e', steep: 1.15, snow: 118, seed: 5, bed: 8 });
    const cut = strata('#918c7f', 6, '#668a44');
    const tar = asphalt('#5d6066');
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3.2,
      col: (i, j, z, g) => {
        const d = look(D, i, j);
        if (g.slope !== 9 && d < 1.9) return d < 0.16 ? '#e9e7dc' : d > 1.55 ? '#c9c5b6' : tar(i, j)!;
        if (lake(i, j) < 1) { const n = vn((i - j) / 5, (i + j) * 0.9, 5); return lake(i, j) > 0.93 ? '#a7a490' : n > 0.72 ? '#5f9cb8' : n < 0.3 ? '#2d6684' : '#3a7a9a'; }
        if (g.slope === 9) return cut(i, j, z, g);
        if (d < 3 && z < g.top - 0.6) return z % 2 < 0.5 ? '#8f8b7e' : '#aeaa9b';
        return land(i, j, z, g);
      },
    });
    const L = layer();
    for (let k = 0; k < 130; k++) { const h = h2(k, 17); const i = 50 + (h % 78); const j = 3 + ((h >>> 8) % 79); if (look(D, i, j) < 3.6 || (k * 0.6 + 40) < 122 - i) continue; L.add(i + j, () => pine(s, i, j, hz(i, j) - 0.5, 9 + (h % 6), '#356238')); }
    for (let k = 0; k < 22; k++) { const h = h2(k, 41); const i = 14 + (h % 70); const j = 6 + ((h >>> 8) % 74); if (look(D, i, j) > 4 && lake(i, j) > 1.1) L.add(i + j, () => boulder(s, i, j, hz(i, j) - 0.8, 1.5 + (h % 3) * 0.4, 4, '#96938a', k)); }
    L.add(84, () => { house(s, 24, 58, hz(26, 61) - 2, 9, 7, 9, 7, { c: '#8a5f3e', tex: 'planks', o: wins({ w: 0.6, z: 3, h: 4, sp: 2.8 }), foot: [2.5, '#a39f94'] }, { c: '#7a4433', cover: 'slate' }); });
    for (let n = 0; n < 17; n++) {
      const [i, j] = pts[(n * 131 + 60) % pts.length];
      const z = slope(i, j) + 0.5;
      L.add(i + j + 1, () => {
        if (n % 3 === 0) return car(s, i - 1.2, j - 2.4, z, ['#c23a2e', '#3f78b0', '#f0f0ec', '#e0a92f'][(n / 3) % 4], 'j');
        const q = s.q(i, j, z);
        ell(ctx, q.x - 1.8, q.y - 1, 1.1, 1.1, '#202224'); ell(ctx, q.x + 1.8, q.y - 2, 1.1, 1.1, '#202224');
        line(ctx, q.x - 1.8, q.y - 2, q.x + 1.8, q.y - 3, ['#c23a2e', '#e0a92f', '#3f8a6a'][n % 3], 1);
        px(ctx, q.x - 0.5, q.y - 5.5, 1.5, 2.8, ['#2c3e50', '#b8433a', '#33383c'][n % 3]); px(ctx, q.x - 0.5, q.y - 7, 1.5, 1.5, '#f3f3ef');
      });
    }
    L.run();
    crowd(s, 33, 40, 4, 16, 7, 5, (i, j) => hz(i, j));
  });
}

/** Atlantic Ocean Road: the road hopping between low skerries on causeways and the curving,
 *  climbing Storseisundet bridge, waves breaking white on the rocks. */
export function atlanticRoad(): LandmarkSprite {
  const isl: [number, number, number, number][] = [[8, 50, 19, 13], [33, 58, 11, 10], [99, 46, 13, 11], [122, 34, 14, 13], [66, 74, 8, 5], [56, 16, 10, 7], [92, 14, 8, 5], [28, 20, 7, 5], [112, 72, 9, 6]];
  const dd = (i: number, j: number) => {
    let d = 81;
    for (const [a, b, c, e] of isl) { const x = (i - a) / c, y = (j - b) / e; d = Math.min(d, x * x + y * y); }
    d = Math.sqrt(d);
    return d > 1.8 ? d : d + (fbm(i / 4, j / 4, 6) - 0.5) * 0.42; // open sea: the wobble does not show
  };
  const path = (i: number) => 50 + Math.sin(i * 0.052 + 0.2) * 9 - i * 0.07;
  const bz = (i: number) => 9 + 42 * Math.max(0, Math.sin(clamp((i - 42) / 50) * Math.PI)) ** 1.35;
  const dam = (i: number, j: number) => (i < 42 || i > 91 ? 8.6 * smooth(6.5, 2.6, Math.abs(j - path(i))) : 0);
  const hz = (i: number, j: number) => { const d = dd(i, j); const bank = dam(i, j); return Math.max(d < 1 ? 1 + 9 * (1 - d) ** 0.6 * (0.7 + crag(i / 5, j / 5, 4) * 0.6) : -1, bank > 1 ? bank : -1); };
  return scene('atlanticRoadB', (s) => {
    sea(s, 0, 0, 128, 84, RIVER, { edge: (i, j) => { const d = dd(i, j); const m = dam(i, j); return d < 0.9 || (m > 4 && (i < 40 || i > 93)) ? -1 : d < 1 || m > 1 ? 0 : (d - 1) * 8 + 0.2; }, wide: 4, shoal: '#55999f' });
    s.still((s, ctx) => {
      const land = hillside({ grass: '#83954e', rock: '#8a8478', steep: 1, seed: 6, bed: 4 });
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 3, col: (i, j, z, g) => (z < 2.6 ? '#4f4b44' : land(i, j, z, g)) });
      for (let k = 0; k < 40; k++) { const h = h2(k, 9); const i = h % 126; const j = (h >>> 8) % 84; if (dd(i, j) < 0.7 && Math.abs(j - path(i)) > 5) (k % 3 ? bush : boulder)(s, i, j, hz(i, j) - 0.4, k % 3 ? 2 : 1.4, (k % 3 ? '#74853f' : 3) as never, '#8a8478'); }
      // far slopes of the road curve: shadow on the water below the span
      for (let i = 50; i < 86; i += 0.5) { const q = s.q(i - bz(i) * 0.24, path(i) + bz(i) * 0.1); px(ctx, q.x - 5, q.y, 10, 0.5, 'rgba(8,26,40,0.28)'); }
      for (const i of [52, 60, 74, 82]) {
        const j = path(i);
        block(s, i - 0.8, j - 1.8, 0, 1.6, 3.6, bz(i) - 3, { c: '#bdbfbe', tex: 'plain', foot: [2, '#6d6f70'] });
        const q = s.q(i, j + 1); ell(ctx, q.x, q.y + 1, 5, 1.6, '#dcebf0');
      }
      deckway(s, (t) => { const i = t * 128; return [i, path(i), bz(i)]; }, 150, 2.8, 4, (u, d) => (Math.abs(d) > 2.5 ? '#d2d4d2' : Math.abs(d) < 0.22 && u % 5 < 2.8 ? '#efece0' : Math.abs(Math.abs(d) - 2.2) < 0.12 ? '#d8d6cc' : '#5f6367'), '#c9cbca');
      for (let i = 0.5; i < 128; i += 1.2) for (const e of [-2.7, 2.7]) { const q = s.q(i, path(i) + e, bz(i)); px(ctx, q.x, q.y - 2.5, 0.5, 2.5, '#9fa5a8'); px(ctx, q.x - 1, q.y - 2.5, 3, 0.5, '#e3e7e8'); }
      for (const [i, c, v] of [[66, '#c23a2e', 0], [20, '#f0f0ec', 1], [100, '#3f78b0', 0], [44, '#e0a92f', 0]] as const) car(s, i, path(i) + (v ? 0.2 : -2.2), bz(i + 2) + 0.4, c, 'i', v === 1);
      const v = s.q(112, 42, hz(112, 42)); board(ctx, v.x - 9, v.y - 13, 20, 7, '#7a4a2c', 'E 64', '#f5ecd8'); px(ctx, v.x - 7, v.y - 6, 1, 6, '#5a3a24'); px(ctx, v.x + 8, v.y - 6, 1, 6, '#5a3a24');
      crowd(s, 108, 28, 14, 12, 7, 5, (i, j) => Math.max(1, hz(i, j)));
    });
    // breakers climbing the outer rocks
    for (const [i, j, r] of [[78, 74, 6], [122, 74, 5], [44, 66, 6], [66, 20, 6], [16, 64, 7], [104, 58, 6]] as const) {
      for (let k = 0; k < 34; k++) { const h = h2(k, i, s.f); const q = s.q(i + ((h % 20) / 10 - 1) * r * 0.7, j + (((h >>> 6) % 20) / 10 - 1) * r * 0.5); px(s.ctx, q.x, q.y - ((h >>> 12) % 10) * [0.3, 0.9, 1.3, 0.6][(s.f + i) % 4], 1.5, 1, h & 1 ? '#ffffff' : '#d3e7ef'); }
    }
    boat(s, 24, 76, 'fishing', '#c23a2e');
    for (let k = 0; k < 6; k++) { const h = h2(k, 77); const q = s.q(20 + (h % 90), 10 + ((h >>> 8) % 60), 52 + (h % 30)); const w = (k + s.f) % 2 ? -1.5 : 1; line(s.ctx, q.x - 3, q.y + w, q.x, q.y, '#ffffff', 0.5); line(s.ctx, q.x, q.y, q.x + 3, q.y + w, '#dfe6ea', 0.5); }
  }, 4, 3);
}

// ================================================================ Sweden

/** Stockholm City Hall: dark red brick around its courtyard on the water's edge, the 106 m tower
 *  with its green-copper lantern and the Three Crowns, the arcaded loggia facing Lake Mälaren. */
export function cityHall(): LandmarkSprite {
  return scene('cityHallB', (s) => {
    sea(s, 0, 0, 128, 84, SEA, { foam: false });
    s.still((s, ctx) => {
      const BR = '#a2452f';
      const CU = '#5f8f7c';
      const G = 4;
      block(s, 2, 1, 0, 110, 72, G, { c: '#a59d8c', tex: 'ashlar', top: null });
      const lawn = grass('#6b9a48', 4);
      const pv = paving('#cbc1ad', 2.8, 2.4, 6);
      floor(s, 2, 1, 110, 72, (i, j) => (j > 57 && j < 69 && i > 8 && i < 84 && Math.abs(i - 46) > 3 ? lawn(i, j) : pv(i, j)), G);
      const win = (h: number) => over(wins({ w: 0.6, z: [h - 9], h: 5.5, sp: 3, trim: '#c9a183', arch: true }, { w: 0.5, z: [8, 17], h: 5, sp: 3, trim: '#c9a183' }), bands([h - 1.6, 1.6, '#b85a40']));
      block(s, 4, 3, G, 98, 14, 36, { c: BR, tex: 'brick', o: win(36) });
      roof(s, 4, 3, G + 36, 98, 14, 9, { c: CU, cover: 'metal' });
      gable(102);
      function gable(ip: number) { faceI(s, ip, 3, 17, G + 36, G + 47, (u, z) => { const e = 10 - Math.floor(Math.abs(u - 10) / 1.6) * 2.2; return z - G - 36 < e ? (z - G - 36 > e - 1 ? '#c26a50' : z % 1.5 < 0.5 ? '#8d3a27' : BR) : null; }); }
      block(s, 4, 17, G, 15, 38, 33, { c: BR, tex: 'brick', o: win(33) });
      roof(s, 4, 17, G + 33, 15, 38, 8, { c: CU, cover: 'metal', ridge: 'j', hip: true });
      floor(s, 19, 17, 74, 23, paving('#b9a88f', 1.6, 1.6, 9), G);
      crowd(s, 22, 20, 68, 18, 10, 4, G);
      // the lakeside wing with its loggia
      block(s, 19, 40, G, 72, 15, 34, { c: BR, tex: 'brick', J: over(wins({ w: 1.7, z: 0, h: 11, sp: 5, arch: true, glass: '#5c3528', trim: '#c9a183' }, { w: 0.55, z: 15, h: 5, sp: 2.5, trim: '#d9b79a' }, { w: 1, z: 22.5, h: 8, sp: 5, arch: true, glass: '#465868', trim: '#d9b79a', bars: true }), bands([13, 0.8, '#c9775a'], [32.4, 1.6, '#c9775a'])), I: win(34) });
      roof(s, 19, 40, G + 34, 72, 15, 8, { c: CU, cover: 'metal' });
      for (const i of [36, 54, 72]) { turn(s, i, 47.5, G + 40, [[0, 1.6], [5, 1.6], [9, 0]], CU, { sides: 6 }); finial(s, i, 47.5, G + 49, 4); }
      for (let i = 21.5; i < 90; i += 5) { const q = s.q(i, 55.4, G); px(ctx, q.x - 1, q.y - 8, 1.5, 8, '#b9a88f'); }
      // the tower: sheer brick, slightly tapering, only slits until the open lantern
      const T = 118;
      for (let k = 0; k < 4; k++) {
        const e = k * 0.35;
        block(s, 90 + e, 41 + e, G + k * (T / 4), 15 - 2 * e, 15 - 2 * e, T / 4 + 0.5, { c: BR, tex: 'brick', seed: 4 + k, top: null, o: over(wins({ w: 0.35, z: [6, 18], h: 5, sp: 3.4, at: 2.4, trim: null, glass: '#3a211b' }), pilasters(15 - 2 * e, 0.7, 0, T, '#b3543b', 0), k === 3 ? bands([24, 1, '#c9775a'], [27.4, 2, '#c9775a']) : free(() => null)) });
      }
      const top = G + T + 0.5;
      block(s, 90.4, 41.4, top, 14.2, 14.2, 3, { c: '#c9a24a', tex: 'plain', top: '#8aa89a' });
      battlement(s, 90.4, 41.4, top + 3, 14.2, 14.2, BR, { h: 2.4, step: 1.8 });
      block(s, 93, 44, top + 3, 9, 9, 13, { c: CU, tex: 'plain', o: over(wins({ w: 0.95, z: 1, h: 9.5, sp: 3, arch: true, glass: '#26382f', trim: '#84b09c' }), bands([12, 1, '#84b09c'])) });
      roof(s, 93, 44, top + 16, 9, 9, 5, { c: CU, cover: 'metal', hip: true });
      drum(s, 97.5, 48.5, top + 19, 2.8, 8, CU, 8, '#26382f');
      dome(s, 97.5, 48.5, top + 27, 2.9, 6, CU, { bulb: 0.1 });
      const q = s.q(97.5, 48.5, top + 32);
      px(ctx, q.x - 0.5, q.y - 17, 1, 17, '#c9a24a');
      for (const [x, y] of [[0, 14], [-3.4, 6], [3.4, 6]]) { const X = q.x + x, Y = q.y - y; px(ctx, X - 2.5, Y, 5, 1.5, '#e0b02e'); px(ctx, X - 2.5, Y - 1.5, 1, 1.5, '#f5d35c'); px(ctx, X - 0.5, Y - 2, 1, 2, '#f5d35c'); px(ctx, X + 1.5, Y - 1.5, 1, 1.5, '#f5d35c'); }
      // terrace: fountain, statues, balustrade, steps to the water
      const F = s.q(46, 63, G); ell(ctx, F.x, F.y, 8, 3.8, '#b5ab98'); ell(ctx, F.x, F.y, 6.6, 3, '#4f8aa8'); px(ctx, F.x - 0.5, F.y - 7, 1, 7, '#dfeef5'); ell(ctx, F.x, F.y - 1, 2.4, 1, '#cfe4ee');
      for (let i = 12; i < 90; i += 11) { if (Math.abs(i - 46) < 5) continue; tree(s, i, 60, G, 4, '#5f8f42'); }
      for (const i of [30, 62]) { const b = s.q(i, 70, G); px(ctx, b.x - 1.5, b.y - 8, 3, 8, '#b5ab98'); statue(ctx, b.x, b.y - 8, 9, '#5a7a6a', true); }
      crowd(s, 6, 57, 98, 14, 30, 5, G);
      for (let i = 3; i < 111; i += 1.5) { const a = s.q(i, 72.4, G); px(ctx, a.x, a.y - 3, 1, 3, '#cfc5b1'); px(ctx, a.x - 1.5, a.y - 3.5, 3.5, 1, '#e6ddca'); }
      for (let j = 2; j < 72; j += 1.5) { const a = s.q(111.4, j, G); px(ctx, a.x, a.y - 3, 1, 3, '#d9cfba'); px(ctx, a.x - 1.5, a.y - 3.5, 3.5, 1, '#f0e8d6'); }
    });
    boat(s, 72 + s.sway * 0.5, 79, 'ferry', '#f3f1ea');
    boat(s, 120, 28, 'sail', '#f5f6f2', 'j');
    boat(s, 119, 62, 'motor', '#e9ecec', 'j');
  }, 4, 3);
}

/** Aurora curtains: rays under a waving lower hem, fading out at both ends. */
function aurora(s: Sc, y0: number) {
  const { ctx, f } = s;
  const o = s.q(0, 0, y0);
  const ph = f * (Math.PI / 2);
  const A = [0.03, 0.06, 0.1, 0.15, 0.21, 0.28, 0.36];
  for (let b = 0; b < 3; b++)
    for (let x = -150; x < 236; x += 1) {
      const e = Math.sin(((x + 150) / 386) * Math.PI) ** 0.8;
      const hem = o.y + 44 + b * 11 + Math.sin(x * 0.021 + b * 1.9 + Math.sin(ph) * 0.35) * 13 + Math.sin(x * 0.055 + ph + b) * 3.5;
      const ray = 0.5 + 0.5 * vn(x / 4 + Math.sin(ph) * 1.5, b * 7, 5) + 0.35 * Math.sin(x * 0.09 + b * 2 + ph);
      const h = (13 + 19 * ray) * (0.4 + 0.6 * e);
      const lv = clamp(ray * e * (b === 1 ? 1 : 0.75)) * e * 6.4;
      if (lv < 0.35) continue;
      const seg = h / 5;
      for (let k = 0; k < 5; k++) {
        const a = A[clamp(Math.round(lv - k * 1.1), 0, 6)];
        ctx.fillStyle = k < 1 ? `rgba(150,255,180,${a})` : k < 3 ? `rgba(92,232,150,${a})` : `rgba(150,110,220,${a * 0.8})`;
        ctx.fillRect(Math.round(o.x + x), Math.round(hem - (k + 1) * seg), 1, Math.ceil(seg));
      }
    }
  for (let k = 0; k < 26; k++) px(ctx, o.x - 130 + (h2(k, 1) % 350), o.y - 4 + (h2(k, 2) % 70), 0.5 + (k % 3 ? 0 : 0.5), 0.5 + (k % 3 ? 0 : 0.5), '#eef4ff');
}
/** A husky in harness. */
function husky(ctx: C2, x: number, y: number, c: string) {
  px(ctx, x - 3, y - 0.5, 6, 1, 'rgba(40,60,90,0.3)');
  for (const d of [-2, -1, 1, 2]) px(ctx, x + d, y - 2, 0.5, 2, '#e9e6e0');
  px(ctx, x - 2.5, y - 4, 5, 2, c); px(ctx, x - 2, y - 2.5, 4, 0.5, '#f3f1ec');
  px(ctx, x + 2, y - 5.5, 2, 2, c); px(ctx, x + 3.5, y - 4.5, 1, 1, '#f3f1ec'); px(ctx, x + 2, y - 6.5, 0.5, 1, shade(c, 0.7));
  px(ctx, x - 3.5, y - 5.5, 1, 2, '#f3f1ec'); px(ctx, x - 1, y - 4, 0.5, 2, '#c23a2e');
}

/** ICEHOTEL (Jukkasjärvi): snow-vaulted halls with an ice-block entrance and clear ice columns, ice
 *  sculptures, a husky team and sled, and the northern lights waving overhead. */
export function iceHotel(): LandmarkSprite {
  const snow = snowfield(6);
  // catenary snow halls along i; the last one is the main hall
  const halls: [number, number, number, number, number][] = [[14, 78, 15, 7, 20], [8, 92, 31, 8.5, 25], [20, 80, 47, 7, 19]];
  const hz = (i: number, j: number) => {
    let z = 1.5 + fbm(i / 9, j / 9, 4) * 3 + 16 * smooth(8, 0, j + fbm(i / 10, 1, 3) * 6 - 3) + 10 * smooth(7, 0, i);
    for (const [a, b, c, r, h] of halls) {
      if (i > b) continue;
      const u = Math.abs(j - c) / r;
      const e = smooth(a - 5, a + 1, i);
      if (u < 1.35) z = Math.max(z, h * Math.max(0, 1 - Math.min(1, u) ** 2.4) * e + (i < b ? 5 * smooth(1.35, 0.85, u) * e : 0));
    }
    return z;
  };
  return scene('iceHotelB', (s) => {
    aurora(s, 206);
    s.still((s, ctx) => {
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.6, col: (i, j, z, g) => (g.slope === 9 ? (z % 3 < 0.5 ? '#c3d2e0' : '#d9e4ee') : (h2(Math.floor(i * 1.5), Math.floor(z / 2)) % 23 === 0 && g.slope > 0.7 ? '#dbe6f0' : snow(i, j)!)) });
      const L = layer();
      for (let k = 0; k < 70; k++) { const h = h2(k, 19); const i = 1 + (h % 126); const j = (h >>> 8) % 8; L.add(i + j, () => pine(s, i, j, hz(i, j) - 0.5, 13 + (h % 8), '#35604a', true)); }
      L.run();
      // the arched ends of the halls, cut from snow, with doors of clear ice
      halls.forEach(([, b, c, r, h], n) => {
        faceI(s, b + 0.1, c - r, c + r, 1, h + 2, (u, z) => {
          const d = Math.abs(u - c) / r;
          const t = h * (1 - d ** 2.4);
          if (z > t) return null;
          const w = r * (n === 1 ? 0.62 : 0.42);
          const x = Math.abs(u - c) / w;
          const dt = h * (n === 1 ? 0.74 : 0.6) * Math.sqrt(Math.max(0, 1 - x * x));
          if (x < 1 && z < dt) {
            const blockEdge = (z % 3 < 0.5) || ((u + (Math.floor(z / 3) % 2) * 1) % 2 < 0.25);
            if (x < 0.42 && z < dt * 0.72) return x < 0.05 ? '#d9b47c' : z < 5 ? '#f4c878' : '#c98f54';
            return blockEdge ? '#e2f6fd' : h2(Math.floor((u + (Math.floor(z / 3) % 2)) / 2), Math.floor(z / 3), n) % 3 ? '#8fcbe4' : '#acdcef';
          }
          return z > t - 1.2 ? '#ffffff' : fbm(u / 2, z / 4, 5) > 0.55 ? '#dde7f0' : '#e9f0f6';
        });
      });
      // the portal in front of the main hall: ice pillars, beam and carved lamp
      for (const j of [25, 37]) {
        turn(s, 98, j, 1.5, [[0, 1.6], [1.5, 1.6], [1.6, 1.1], [15, 1.1], [15.1, 1.7], [17, 1.7]], '#a9daee', { tex: (az, z) => ((az * 6) % 1 < 0.25 ? '#e9f9fe' : z % 4 < 0.5 ? '#d3effa' : null) });
      }
      block(s, 96.8, 24, 18.5, 2.6, 14.4, 3.4, { c: '#b9e2f2', tex: 'plain', o: free((u, z, l) => (u % 2.4 < 0.3 || z > 2.9 ? shade('#ecfafe', l) : null)), top: '#effafe' });
      for (const j of [22, 40]) { const q = s.q(98, j, 2); px(ctx, q.x - 0.5, q.y - 5, 1, 5, '#5a4636'); ell(ctx, q.x, q.y - 7, 3.6, 3.4, 'rgba(255,190,90,0.22)'); ell(ctx, q.x, q.y - 6.5, 1.2, 2, '#ffb648'); px(ctx, q.x - 0.5, q.y - 7, 1, 1.5, '#fff0b0'); }
      // sculptures: a swan, a crystal obelisk and a bear in clear ice
      const ice = '#a5d8ee', wh = '#eefbff', de = '#6fb2d4';
      const ped = (i: number, j: number) => { const z = hz(i, j) - 0.5; block(s, i - 2.4, j - 2.4, z, 4.8, 4.8, 3.5, { c: '#c3e4f2', tex: 'plain', o: bands([2.8, 0.7, '#f3fcff']), top: '#eefaff' }); return s.q(i, j, z + 3.5); };
      { const q = ped(66, 63); ell(ctx, q.x - 1, q.y - 3, 6, 3.4, de); ell(ctx, q.x - 1, q.y - 4, 5.4, 2.8, ice); poly(ctx, [[q.x - 6, q.y - 4], [q.x - 10, q.y - 11], [q.x - 2, q.y - 7]], wh); for (let t = 0; t < 1; t += 0.05) ell(ctx, q.x + 4 + Math.sin(t * 3.6) * 3, q.y - 4 - t * 11, 1.1, 1.1, t > 0.5 ? wh : ice); px(ctx, q.x + 3, q.y - 16, 3, 1.5, wh); }
      { const q = ped(84, 66); poly(ctx, [[q.x - 3.5, q.y], [q.x - 4.5, q.y - 12], [q.x - 0.5, q.y - 22], [q.x, q.y]], de); poly(ctx, [[q.x, q.y], [q.x - 0.5, q.y - 22], [q.x + 4, q.y - 13], [q.x + 3.5, q.y]], ice); line(ctx, q.x - 0.5, q.y - 21, q.x, q.y, wh, 0.5); poly(ctx, [[q.x + 3, q.y], [q.x + 3.6, q.y - 7], [q.x + 6, q.y - 10], [q.x + 7, q.y]], wh); }
      { const q = ped(46, 66); ell(ctx, q.x, q.y - 5, 3.6, 5, de); ell(ctx, q.x + 0.6, q.y - 5.4, 2.8, 4.4, ice); ell(ctx, q.x + 1, q.y - 11.5, 2.4, 2.2, ice); px(ctx, q.x + 2.5, q.y - 11.5, 2, 1.5, wh); px(ctx, q.x - 1, q.y - 14.5, 1, 1.5, ice); px(ctx, q.x + 2, q.y - 14.5, 1, 1.5, wh); poly(ctx, [[q.x + 2, q.y - 7], [q.x + 6, q.y - 10], [q.x + 6, q.y - 8.5], [q.x + 2.5, q.y - 5]], wh); }
      // the warm log reception
      house(s, 108, 10, 2, 13, 11, 10, 7, { c: '#8a5a38', tex: 'log', o: wins({ w: 0.7, z: 3.4, h: 4, sp: 3.6, glass: '#f7c96a', trim: '#e8dcc4' }) }, { c: '#eef4f9', cover: 'plain' });
      crowd(s, 96, 42, 14, 16, 8, 3, (i, j) => hz(i, j), ['#c23a2e', '#2c4a68', '#e0a92f', '#3f8a6a']);
      crowd(s, 40, 58, 48, 6, 7, 8, (i, j) => hz(i, j), ['#c23a2e', '#2c4a68', '#e0a92f']);
      // packed trail, team and sled
      for (let t = 0; t < 1; t += 0.004) { const i = 92 + t * 35, j = 80 - Math.sin(t * 2.2) * 7; const q = s.q(i, j, hz(i, j)); px(ctx, q.x - 4, q.y, 1, 0.5, '#b9cadb'); px(ctx, q.x + 3, q.y, 1, 0.5, '#b9cadb'); }
      const trail = (t: number) => { const i = 92 + t * 35, j = 80 - Math.sin(t * 2.2) * 7; return s.q(i, j, hz(i, j)); };
      const S0 = trail(0.12);
      line(ctx, S0.x, S0.y - 3, trail(0.9).x, trail(0.9).y - 3, '#5a4636', 0.5);
      for (let d = 0; d < 8; d++) { const q = trail(0.34 + Math.floor(d / 2) * 0.17); husky(ctx, q.x + (d % 2) * 3, q.y + (d % 2 ? 2 : -1.5), ['#5f6670', '#8a8079', '#3f444c', '#a39a90'][d % 4]); }
      px(ctx, S0.x - 8, S0.y - 1, 15, 0.5, '#4a3626'); poly(ctx, [[S0.x - 7, S0.y - 4], [S0.x + 5, S0.y - 2.5], [S0.x + 7, S0.y - 4.5], [S0.x - 7, S0.y - 7]], '#a86a3c'); person(ctx, S0.x + 1, S0.y - 3, 3, '#c23a2e'); person(ctx, S0.x - 8, S0.y - 1, 4, '#2c4a68');
      // a snowmobile
      const m = s.q(116, 52, hz(116, 52)); px(ctx, m.x - 6, m.y - 1, 12, 1, '#2b2e31'); poly(ctx, [[m.x - 5, m.y - 1], [m.x - 5, m.y - 4], [m.x + 1, m.y - 4], [m.x + 5, m.y - 6], [m.x + 7, m.y - 1]], '#c23a2e'); px(ctx, m.x + 3, m.y - 8, 2, 2.5, '#bfe0ee'); px(ctx, m.x - 5, m.y - 5, 5, 1.5, '#23262a');
    });
  }, 4, 2);
}

// ================================================================ Norway

/** Trolltunga: the thin tongue of rock jutting horizontally out over Ringedalsvatnet, a hiker at
 *  its tip and a queue waiting on the plateau, the lake hundreds of metres below. */
export function trolltunga(): LandmarkSprite {
  const H = 112;
  const edge = (j: number) => 46 + (fbm(j / 7, 2, 5) - 0.5) * 12 + (vn(j / 1.6, 4, 8) - 0.5) * 2.4;
  const hz = (i: number, j: number) => {
    const hills = i > 90 && j < 24;
    if (i > 74 && !hills) return -1;
    const far = hills ? 84 * smooth(24, 0, j + fbm(i / 8, j / 8, 5) * 9 - 3) * smooth(88, 108, i) * (0.45 + crag(i / 13, j / 11, 6) * 0.9) : 0;
    if (i > 74) return far > 1.5 ? far : -1;
    const e = edge(j) - i;
    if (e > 0) return H - 7 * (1 - smooth(0, 9, e + (fbm(i / 4, j / 4, 3) - 0.5) * 5)) + fbm(i / 11, j / 11, 7) * 7 - 3 + 14 * smooth(16, 0, i + fbm(j / 8, 3, 3) * 6);
    // ledges and scree at the foot
    const foot = 34 * smooth(-15, -1, e + (fbm(i / 5, j / 5, 9) - 0.5) * 10);
    return Math.max(foot > 2 ? foot : -1, far > 1.5 ? far : -1);
  };
  return scene('trolltungaB', (s) => {
    sea(s, 40, 0, 88, 84, '#3f9aa6', { foam: false, edge: (i, j) => (i < 38 || hz(i, j) > 0 ? -1 : 6), wide: 0.1 });
    s.still((s, ctx) => {
      const rk = hillside({ grass: '#7f8a56', rock: '#8a867b', steep: 0.42, snow: 70, seed: 7, bed: 9 });
      const near = hillside({ grass: '#848a5e', rock: '#8a867b', steep: 0.16, seed: 7, bed: 9 });
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.4, col: (i, j, z, g) => (i > 86 ? rk : near)(i, j, z, g) });
      for (const [i, j, r] of [[14, 20, 5], [30, 66, 4], [10, 56, 5]] as const) { const q = s.q(i, j, hz(i, j) + 0.3); ell(ctx, q.x, q.y, r * 2.4, r, '#5f7f8a'); ell(ctx, q.x + 0.5, q.y + 0.4, r * 2, r * 0.7, '#7fa3ae'); }
      for (let k = 0; k < 16; k++) { const h = h2(k, 8); const i = 4 + (h % 36); const j = 4 + ((h >>> 8) % 76); if (Math.abs(j - 40) > 8) boulder(s, i, j, hz(i, j) - 0.6, 1.5 + (h % 3) * 0.4, 3.5, '#918d82', k); }
      // the tongue: a slab, thick at the root, thin at the tip, tilted up a little
      const root = edge(46) - 1, tip = 91, C = 40;
      const half = (t: number) => 6.4 - t * 2.6 + Math.sin(t * 9) * 0.5 - (t > 0.93 ? (t - 0.93) * 22 : 0);
      const zt = (t: number) => H - 5 + t * 7;
      const th = (t: number) => 5 + 17 * (1 - t) ** 1.8 + vn(t * 16, 2, 3) * 1.6;
      const tex = rock('#8a867b', 11, 4);
      // its shadow on the water
      for (let t = 0.1; t < 1; t += 0.01) { const q = s.q(root + (tip - root) * t - 16, C + 9); px(ctx, q.x - 9, q.y - 2, 18, 3, 'rgba(14,50,60,0.12)'); }
      ribbon(s, (t) => [root + (tip - root) * t, C + half(t)], (t) => zt(t) - th(t), zt, (u, z, t) => shade(tex(u, 40, z), z > zt(t) - 0.8 ? 0.96 : 0.68));
      const seen = grass('#9d998c', 5);
      for (let t = 0; t <= 1; t += 0.004) {
        const w = half(t) + 0.01;
        for (let d = -w; d <= w; d += 0.125) { const q = s.q(root + (tip - root) * t, C + d, zt(t)); px(ctx, q.x, q.y, 0.5, 0.5, w - Math.abs(d) < 0.3 && t > 0.03 ? '#c4c0b3' : Math.abs(vn(t * 26, d * 1.4, 4) - 0.5) < 0.05 ? '#75726a' : seen(t * 60, d)!); }
      }
      const e = s.q(tip - 1.5, C + 0.5, zt(0.97));
      person(ctx, e.x, e.y, 1, '#d6402e');
      line(ctx, e.x - 1, e.y - 5, e.x - 3, e.y - 8, '#d6402e', 0.5); line(ctx, e.x + 1, e.y - 5, e.x + 3, e.y - 8, '#d6402e', 0.5);
      const e2 = s.q(tip - 5, C - 1, zt(0.9)); person(ctx, e2.x, e2.y, 6, '#2f7aa8');
      // the queue
      for (let k = 0; k < 13; k++) { const i = 41 - k * 1.9; const j = 41 + Math.sin(k * 0.8) * 2.4 + k * 0.6; const q = s.q(i, j, hz(i, j) + 0.5); person(ctx, q.x, q.y, k * 3, ['#d6402e', '#2f7aa8', '#e0a92f', '#3f8a5a', '#2c3e50', '#8a5aa0'][k % 6]); px(ctx, q.x - 1.5, q.y - 5, 1, 2, '#4a3a5a'); }
      crowd(s, 12, 14, 22, 18, 7, 5, (i, j) => hz(i, j), ['#d6402e', '#2f7aa8', '#e0a92f']);
      for (const [i, j, c] of [[20, 68, '#e0752f'], [26, 74, '#3f8a5a']] as const) { const q = s.q(i, j, hz(i, j)); poly(ctx, [[q.x - 7, q.y], [q.x - 1, q.y - 7], [q.x + 1, q.y + 1.5]], shade(c, 0.8)); poly(ctx, [[q.x + 1, q.y + 1.5], [q.x - 1, q.y - 7], [q.x + 6, q.y - 1.5]], c); }
    });
    boat(s, 108, 58 + s.sway * 0.3, 'motor', '#f0f0ec', 'j');
    boat(s, 84, 74, 'row', '#8a5a34');
  }, 4, 3);
}

/** Nordkapp: the plateau ending at the sea cliff, the steel globe monument by the edge, the
 *  visitor hall, and the midnight sun low over a golden Arctic Ocean. */
export function globeCape(): LandmarkSprite {
  const H = 78;
  const out = (i: number, j: number) => Math.max(i - 82 - (fbm(j / 8, 2, 5) - 0.5) * 18, j - 73 - (fbm(i / 8, 5, 5) - 0.5) * 16) + (vn(i / 2, j / 2, 6) - 0.5) * 2;
  const hz = (i: number, j: number) => {
    const o = i < 65 && j < 57 ? -9 : out(i, j);
    if (o > 9) return -1;
    if (o > 0) return 26 * (1 - o / 9) ** 1.6 * (0.5 + crag(i / 5, j / 5, 4)) + 1;
    return H - 6 * smooth(-6, 0, o) + fbm(i / 14, j / 14, 7) * 3;
  };
  return scene('globeCapeB', (s) => {
    const { ctx, f } = s;
    // midnight sun
    const sun = s.q(112, 0, 116);
    for (const [r, c] of [[24, 'rgba(255,190,96,0.10)'], [18, 'rgba(255,196,104,0.16)'], [12, '#f6b65c'], [10.5, '#fbd08a'], [8, '#fee6b8']] as const) ell(ctx, sun.x, sun.y, r, r, c);
    sea(s, 60, 0, 68, 84, '#33698a', { edge: (i, j) => out(i, j) - 8.5, wide: 4 });
    sea(s, 0, 60, 60, 24, '#33698a', { edge: (i, j) => out(i, j) - 8.5, wide: 4 });
    for (let k = 0; k < 330; k++) {
      const h = h2(k, 23);
      if ((h >>> 4) % 4 === f) continue;
      const i = 86 + ((h >>> 6) % 42);
      const j = i - 100 + (((h >>> 12) % 100) / 100 - 0.5) * (44 - (i - 86) * 0.2);
      if (j < 0 || j > 83 || out(i, j) < 10) continue;
      const q = s.q(i, j);
      px(ctx, q.x, q.y, 2 + (h % 5), 0.5, k % 3 ? '#f2b565' : '#ffe0a4');
    }
    s.still((s, ctx) => {
      const near = hillside({ grass: '#83904f', rock: '#7d766b', steep: 0.5, seed: 9, bed: 8 });
      const gr = sand('#a89f8a', 4);
      relief(s, { i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.2, col: (i, j, z, g) => (z < 3 && out(i, j) > 0 ? '#47433d' : (len(i - 62, j - 42) < 13 || (Math.abs(j - 40 + (i - 40) * 0.06) < 2.6 && i > 34 && i < 60) || (i < 36 && j > 34 && j < 60)) && out(i, j) < -4 ? gr(i, j)! : near(i, j, z, g)) });
      const Z = H + 1;
      // visitor hall, low and glazed, half sunk in the plateau
      block(s, 7, 8, Z - 2, 34, 22, 13, { c: '#a8a49a', tex: 'plain', o: over(free((u, z, l) => (z > 3 && z < 10 ? (u % 2.6 < 0.35 ? shade('#d8d4c8', l) : shade(z > 7 ? '#8fb6cc' : '#5f8ba6', l)) : null)), bands([11, 2, '#c9c4b6'])), top: '#918d82' });
      drum(s, 18, 18, Z + 11, 5, 5, '#c9c4b6', 12, '#7fa9c0');
      dome(s, 18, 18, Z + 16, 5.2, 6, '#9fb4be', { ribs: 14 });
      flag(s, 40, 32, Z, 26, ['#c23a3a'], false, 11, 7);
      { const q = s.q(40, 32, Z + 26); px(ctx, q.x + 3, q.y, 1.5, 7, '#f4f4f0'); px(ctx, q.x, q.y + 2.8, 11, 1.5, '#f4f4f0'); px(ctx, q.x + 3.5, q.y, 0.5, 7, '#2c4a7a'); px(ctx, q.x, q.y + 3.3, 11, 0.5, '#2c4a7a'); }
      for (let k = 0; k < 5; k++) car(s, 8 + k * 5, 50, hz(10 + k * 5, 52) + 0.5, ['#c23a2e', '#f0f0ec', '#3f78b0', '#e0a92f', '#6d7276'][k], 'j', k === 1);
      // the globe on its stepped plinth
      const gi = 64, gj = 42;
      for (let k = 0; k < 3; k++) block(s, gi - 6 + k * 1.4, gj - 6 + k * 1.4, Z + k * 2, 12 - k * 2.8, 12 - k * 2.8, 2, { c: '#b3aea2', tex: 'ashlar', top: '#c9c4b6' });
      const g = s.q(gi, gj, Z + 6);
      const R0 = 17;
      const cy = g.y - R0 - 5;
      const st = '#5d666e', li = '#b9c4cc';
      px(ctx, g.x - 1, cy + R0, 2, 5, st);
      // rings: tilted like the earth's axis; the far halves first and darker
      const ax = 0.35;
      const pt = (lat: number, lon: number) => { const x = Math.cos(lat) * Math.sin(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon); const X = x * Math.cos(ax) + y * Math.sin(ax), Y = -x * Math.sin(ax) + y * Math.cos(ax); return [g.x + X * R0, cy - (Y * 0.9 + z * -0.42) * R0 * 0.94, z * 0.9 + Y * 0.42] as const; };
      for (const front of [false, true]) {
        const c = front ? li : st;
        for (let m = 0; m < 12; m++) for (let t = -1.57; t < 1.57; t += 0.02) { const [x, y, d] = pt(t, (m / 12) * 6.2832); if (d > 0 === front) px(ctx, x, y, front ? 1 : 0.5, front ? 1 : 0.5, c); }
        for (const l of [-1, -0.5, 0, 0.5, 1]) for (let t = 0; t < 6.29; t += 0.015) { const [x, y, d] = pt(l, t); if (d > 0 === front) px(ctx, x, y, front ? 1 : 0.5, front ? 1 : 0.5, l === 0 && front ? '#e3eaee' : c); }
      }
      crowd(s, 46, 51, 28, 12, 15, 5, (i, j) => hz(i, j) + 0.5);
      // fence along the edge, reindeer on the tundra
      for (let j = 6; j < 66; j += 1.2) { let i = 86; while (out(i, j) > -4 && i > 60) i -= 0.5; const q = s.q(i, j, hz(i, j)); px(ctx, q.x, q.y - 4, 0.5, 4, '#6d6659'); px(ctx, q.x - 1.5, q.y - 3.5, 3, 0.5, '#8f887a'); }
      for (const [i, j] of [[24, 68], [34, 64], [16, 62]] as const) { const q = s.q(i, j, hz(i, j)); const c = '#8a745a'; for (const x of [-2.5, -1, 1.5, 3]) px(ctx, q.x + x, q.y - 3, 0.5, 3, '#5f4e3c'); px(ctx, q.x - 3, q.y - 6, 6.5, 3, c); px(ctx, q.x - 2, q.y - 6, 5, 1, shade(c, 1.2)); px(ctx, q.x + 3, q.y - 8, 2, 3, '#d8cdb8'); px(ctx, q.x + 4, q.y - 8.5, 2, 1.5, c); for (const e of [3, 5]) { line(ctx, q.x + e, q.y - 9, q.x + e - 1.5, q.y - 13, '#4a3a2a', 0.5); line(ctx, q.x + e - 1, q.y - 11, q.x + e + 0.5, q.y - 12.5, '#4a3a2a', 0.5); } }
    });
    boat(s, 116, 52, 'cruise', '#f3f1ea', 'j');
    for (let k = 0; k < 7; k++) { const h = h2(k, 61); const q = s.q(88 + (h % 32), 10 + ((h >>> 8) % 60), 40 + (h % 30)); const w = (k + f) % 2 ? -1.5 : 1; line(ctx, q.x - 3, q.y + w, q.x, q.y, '#ffffff', 0.5); line(ctx, q.x, q.y, q.x + 3, q.y + w, '#dfe6ea', 0.5); }
  }, 4, 3);
}

/** Vigeland Park (Oslo): the granite Monolith of entwined bodies on its stepped plinth ringed by
 *  figure groups, the fountain, and the bridge lined with bronze statues, on the long lawn axis. */
export function vigeland(): LandmarkSprite {
  return scene('vigelandB', (s) => {
    const { ctx } = s;
    const GR = '#b7b1a4';
    const BZ = '#4f6256';
    const lawn = grass('#6a9c46', 4);
    const path = sand('#d6c8a8', 5);
    const pond = (i: number, j: number) => Math.abs(i - 101 - Math.sin(j * 0.09) * 4) - 9;
    floor(s, 0, 0, 128, 84, (i, j) => (pond(i, j) < 0 ? null : pond(i, j) < 0.7 ? '#a89c80' : Math.abs(j - 42) < 6.4 || len(i - 24, j - 42) < 23 || len(i - 62, j - 42) < 14 ? path(i, j) : Math.abs(Math.abs(j - 42) - 19) < 1.6 && i < 90 ? path(i, j) : lawn(i, j)));
    sea(s, 84, 0, 34, 84, '#40798f', { foam: false, edge: (i, j) => -pond(i, j) });
    for (const [i, j, a, b] of [[34, 28, 14, 5], [34, 51, 14, 5], [76, 28, 12, 5], [76, 51, 12, 5]] as const) floor(s, i, j, a, b, (u, v) => { const e = Math.min(u - i, i + a - u, v - j, j + b - v); return e < 0.7 ? '#3f7a34' : h2(Math.floor(u * 2), Math.floor(v * 2)) % 3 ? '#5f9a40' : ['#d8405a', '#e8a0b8', '#f0d04a'][h2(Math.floor(u), Math.floor(v)) % 3]; });
    const L = layer();
    for (let k = 0; k < 46; k++) { const h = h2(k, 31); const i = h % 126; const j = k % 3 ? (h >>> 8) % 17 : 66 + ((h >>> 8) % 17); if (Math.abs(pond(i, j)) > 1 && pond(i, j) > 0) L.add(i + j, () => tree(s, i, j, 0, 6 + (h % 4), ['#4f8a38', '#639a42', '#417a34'][h % 3])); }
    for (let i = 36; i < 90; i += 6) for (const j of [33.5, 50.5]) if (len(i - 62, j - 42) > 13) L.add(i + j, () => tree(s, i, j, 0, 4.4, '#5b9240'));
    // the plinth of circular steps with 36 granite groups in rays round the Monolith
    const group = (i: number, j: number, z: number, h: number) => {
      const q = s.q(i, j, z);
      ell(ctx, q.x - 1, q.y, 4, 1.6, 'rgba(40,36,32,0.28)');
      px(ctx, q.x - 3, q.y - 2, 6, 2, shade(GR, 0.7)); px(ctx, q.x, q.y - 2, 3, 2, shade(GR, 0.94));
      ell(ctx, q.x - 1.4, q.y - 4.6, 1.9, 2.8, shade(GR, 0.78)); ell(ctx, q.x + 1.2, q.y - 4.4, 1.8, 2.6, shade(GR, 1.02));
      ell(ctx, q.x - 1.2, q.y - 8, 1.2, 1.3, shade(GR, 0.92)); ell(ctx, q.x + 1.6, q.y - 7.4, 1.1, 1.2, shade(GR, 1.16));
      px(ctx, q.x - 2, q.y - 5.5, 4, 1, shade(GR, 1.08));
      if (h % 2) px(ctx, q.x - 0.5, q.y - 7, 1, 3, shade(GR, 0.62));
    };
    const CI = 24, CJ = 42;
    L.add(CI + CJ, () => {
      for (let r = 0; r < 7; r++) turn(s, CI, CJ, r * 1.7, [[0, 19 - r * 2.1], [1.7, 19 - r * 2.1]], '#c9c2b2', { top: r % 2 ? '#cfc8b8' : '#d8d1c1', tex: (az) => ((az * (90 - r * 8)) % 1 < 0.1 ? '#a59e8e' : null) });
      const pts: [number, number, number][] = [];
      for (let ring = 0; ring < 3; ring++) for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832 + 0.26; const r = 17.6 - ring * 4.3; pts.push([CI + Math.cos(a) * r, CJ + Math.sin(a) * r, 1.7 + ring * 3.4]); }
      pts.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      const back = pts.filter((p) => p[0] + p[1] < CI + CJ);
      back.forEach(([i, j, z], k) => group(i, j, z, k));
      // the Monolith: bodies climbing in a slow spiral
      const body = (az: number, z: number) => {
        const r = Math.floor(z / 9.5 + Math.sin(az * 6.28) * 0.25);
        const y = z / 9.5 + Math.sin(az * 6.28) * 0.25 - r;
        const w = az * 9 + (r & 1) * 0.5 + r * 0.13;
        const hv = h2(Math.floor(w), r, 5);
        const u = w - Math.floor(w) - 0.5 - ((hv % 5) - 2) * 0.03;
        if (len(u / 0.17, (y - 0.8 - ((hv >>> 4) % 5) * 0.03) / 0.13) < 1) return shade(GR, u > 0 ? 1.2 : 1.06);
        if (len(u / 0.34, (y - 0.42) / 0.33) < 1) return shade(GR, u < -0.12 ? 0.86 : Math.abs(u - 0.02) < 0.05 && y < 0.4 ? 0.74 : u > 0.12 ? 1.12 : 1);
        return shade(GR, Math.abs(u) > 0.4 && y > 0.3 && y < 0.8 ? 0.82 : 0.6);
      };
      turn(s, CI, CJ, 11.9, [[0, 3.6], [3, 3.6], [3.1, 3], [40, 2.8], [80, 2.4], [96, 2], [101, 1.2], [102, 0]], GR, { tex: body });
      pts.filter((p) => p[0] + p[1] >= CI + CJ).forEach(([i, j, z], k) => group(i, j, z, k + 1));
    });
    // the fountain: bronze giants lifting the bowl, twenty tree groups on the rim
    L.add(62 + 42, () => {
      block(s, 51, 31, 0, 22, 22, 3.4, { c: '#a59e8e', tex: 'ashlar', top: '#c2bbab' });
      floor(s, 53, 33, 18, 18, (i, j) => (vn(i, j * 2, 3) > 0.7 ? '#9cc8d6' : vn(i, j * 2, 3) < 0.3 ? '#447a92' : '#5a94aa'), 3);
      const rim: [number, number][] = [];
      for (let k = 0; k < 5; k++) { rim.push([53 + k * 4.4, 32], [52, 34 + k * 4], [72, 34 + k * 4], [53 + k * 4.4, 52]); }
      const tr = ([i, j]: [number, number]) => { const q = s.q(i, j, 3.4); px(ctx, q.x - 0.5, q.y - 6, 1, 6, BZ); ell(ctx, q.x, q.y - 7.5, 3, 2.4, shade(BZ, 0.8)); ell(ctx, q.x + 0.6, q.y - 8.2, 2.2, 1.6, shade(BZ, 1.25)); px(ctx, q.x + 0.5, q.y - 4.5, 1, 3, shade(BZ, 1.4)); };
      rim.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      rim.filter((p) => p[0] + p[1] < 104).forEach(tr);
      const q = s.q(62, 42, 3);
      for (let k = 0; k < 6; k++) statue(ctx, q.x - 5 + k * 2, q.y + (k % 2 ? 1.5 : 0), 11, shade(BZ, 0.8 + k * 0.08), true);
      ell(ctx, q.x, q.y - 11, 10, 3.6, shade(BZ, 0.7)); ell(ctx, q.x, q.y - 13, 10.5, 3.8, BZ); ell(ctx, q.x, q.y - 13.4, 9, 2.8, '#8fc3d4');
      for (let k = -10; k <= 10; k += 1) { const y = q.y - 13 + Math.sqrt(Math.max(0, 1 - (k / 10.5) ** 2)) * 3.6; if (h2(k + 20, 3) % 4) px(ctx, q.x + k, y, 0.5, 12, h2(k + 20, 5) % 2 ? '#d5ebf3' : '#a9d2e0'); }
      rim.filter((p) => p[0] + p[1] >= 104).forEach(tr);
    });
    // the bridge with its rows of bronzes
    L.add(101 + 42, () => {
      const T = 6;
      block(s, 87, 35, 0, 28, 14, T, { c: '#b7b0a0', tex: 'ashlar', J: over(wins({ w: 3, z: 0, h: 4.4, sp: 9.3, arch: true, glass: '#2f4f58', trim: '#cfc8b8' })) });
      floor(s, 87, 36, 28, 12, paving('#d3cbb9', 2.4, 2.4, 4), T);
      const side = (j: number) => {
        block(s, 87, j - 0.7, T, 28, 1.4, 3.6, { c: '#bfb8a8', tex: 'ashlar', top: '#d8d1c1' });
        for (let k = 0; k < 8; k++) { const q = s.q(88.6 + k * 3.6, j, T + 3.6); px(ctx, q.x - 1.5, q.y - 1.5, 3, 2, '#a59e8e'); statue(ctx, q.x, q.y - 1.5, 10, shade(BZ, 0.9 + (k % 3) * 0.14), k % 3 === 0); }
        for (const i of [87.6, 114]) { block(s, i - 0.9, j - 0.9, T, 1.8, 1.8, 17, { c: '#c9c2b2', tex: 'ashlar' }); const q = s.q(i, j, T + 17); ell(ctx, q.x, q.y - 2, 2.4, 2, shade(BZ, 0.9)); px(ctx, q.x, q.y - 4, 1.5, 1.5, shade(BZ, 1.3)); }
      };
      side(35.7);
      crowd(s, 88, 37, 26, 9, 12, 4, T);
      side(48.3);
    });
    L.run();
    crowd(s, 40, 36.5, 46, 11, 18, 3);
    crowd(s, 116, 36, 11, 12, 6, 6);
    crowd(s, 20, 60, 66, 4, 8, 8);
    for (const [i, j] of [[100, 60], [103, 63], [98, 66]] as const) { const q = s.q(i, j); ell(ctx, q.x, q.y - 1, 1.8, 0.9, '#f3f3ef'); px(ctx, q.x + 1.5, q.y - 3, 0.5, 2, '#f3f3ef'); }
  });
}

// ================================================================ the Arctic

/** arcticTownB: Longyearbyen (stilted wooden houses in bright colours under flat snowy mountains,
 *  the polar-bear warning sign, snowmobiles, old coal-cableway trestles) and Ilulissat (painted houses
 *  on the rocks above a fjord of huge icebergs, sled dogs, a fishing boat). */
export function arcticTown(p: Params): LandmarkSprite {
  return String(p.style ?? 'svalbard') === 'ilulissat' ? ilulissat() : longyearbyen();
}
/** A wooden house on stilts. */
function hut(s: Sc, i: number, j: number, z: number, a: number, b: number, c: string, top: string, stilt: number) {
  for (const [u, v] of [[0.4, b - 0.4], [a / 2, b - 0.4], [a - 0.4, b - 0.4], [a - 0.4, b / 2], [a - 0.4, 0.4]]) { const q = s.q(i + u, j + v, z); px(s.ctx, q.x - 0.5, q.y - stilt - 0.5, 1, stilt + 1, '#5d4a3a'); }
  house(s, i, j, z + stilt, a, b, 9, 5.5, { c, tex: 'planks', o: wins({ w: 0.65, z: 3, h: 3.8, sp: 3, trim: '#f6f4ec', glass: '#46586a' }) }, { c: top, cover: top === '#eef4f9' ? 'plain' : 'metal' });
}

function longyearbyen(): LandmarkSprite {
  const snow = snowfield(4);
  const hz = (i: number, j: number) => {
    const m = (d: number, n: number, k: number) => 88 * smooth(28, 5, d + (crag(n / 9, d / 40, k) - 0.4) * 20) * (0.93 + fbm(n / 14, d / 9, k) * 0.12);
    const back = m(j, i, 5) * smooth(-8, 16, i);
    const left = m(i, j, 8) * smooth(72, 40, j);
    return 1.5 + fbm(i / 9, j / 9, 3) * 2.4 + Math.max(back, left);
  };
  return scene('arcticTownB', (s) => {
    const { ctx } = s;
    const rk = rock('#8a7a6e', 5, 5);
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.6,
      col: (i, j, z, g) => {
        if (g.slope === 9) return z % 4 < 0.5 ? '#b9c8d8' : '#cfdbe7';
        if (z > 8 && g.slope > 0.95) { const bed = vn((i + j) / 30, z / 5 + fbm(i / 11, j / 11, 6) * 3, 6); const rib = fbm(i / 2.6, j / 2.6 + z / 60, 9); return bed * 0.75 + rib * 0.6 + g.slope * 0.09 > 0.92 ? rk(i, j, z) : snow(i, z)!; }
        return j > 60 && j < 65 && i > 30 ? (vn(i, j, 3) > 0.6 ? '#bfccd8' : '#cbd6e1') : snow(i, j)!;
      },
    });
    const L = layer();
    const C = ['#b8402f', '#dba22f', '#3f8a5e', '#3f78a8', '#cf7a34', '#8a4a6a', '#2f8a88'];
    for (let r = 0; r < 3; r++) for (let n = 0; n < 6; n++) { const i = 42 + n * 13.4 + r * 3; const j = 28 + r * 11; if (i > 116) continue; L.add(i + j, () => hut(s, i, j, hz(i, j) - 0.3, 8.4, 6, C[(n + r * 3) % 7], h2(n, r) % 3 ? '#eef4f9' : '#5f6a74', 2.6)); }
    // the old cableway up to the mine
    const tr: [number, number][] = [[24, 70], [44, 72], [64, 74], [84, 76], [104, 77]];
    const tp = tr.map(([i, j]) => { const q = s.q(i, j, hz(i, j)); return [q.x, q.y - 27] as const; });
    tr.forEach(([i, j], k) => L.add(i + j, () => {
      const q = s.q(i, j, hz(i, j)); const W = '#5a4432';
      for (const x of [-6, 6]) line(ctx, q.x + x, q.y, q.x + x * 0.35, q.y - 27, W, 1);
      for (const x of [-4, 4]) line(ctx, q.x + x, q.y - 3, q.x + x * 0.35, q.y - 27, shade(W, 1.3), 1);
      for (const y of [8, 17]) { px(ctx, q.x - 5 + y * 0.14, q.y - y, 10 - y * 0.28, 1, W); line(ctx, q.x - 5, q.y - y + 8, q.x + 4, q.y - y, W, 0.5); }
      px(ctx, q.x - 5, q.y - 28, 10, 1.5, shade(W, 1.4));
      if (k < tr.length - 1) { const [a, b] = [tp[k], tp[k + 1]]; for (let t = 0; t < 1; t += 0.01) px(ctx, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 5, 0.5, 0.5, '#3a3f46'); if (k % 2 === 0) { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 + 5; px(ctx, x, y, 0.5, 4, '#3a3f46'); poly(ctx, [[x - 3, y + 4], [x + 3, y + 4], [x + 2, y + 8], [x - 2, y + 8]], '#6d5a4a'); } }
    }));
    // snowmobiles, sign and people
    for (let k = 0; k < 6; k++) { const i = 70 + k * 6; const j = 66 + (k % 2) * 3; L.add(i + j, () => { const q = s.q(i, j, hz(i, j)); const c = C[k % 7]; px(ctx, q.x - 5, q.y - 0.5, 11, 1, '#2b2e31'); poly(ctx, [[q.x - 4, q.y - 1], [q.x - 4, q.y - 3.5], [q.x + 1, q.y - 3.5], [q.x + 4, q.y - 5], [q.x + 6, q.y - 1]], c); px(ctx, q.x + 3, q.y - 6.5, 1.5, 2, '#bfe0ee'); px(ctx, q.x - 4, q.y - 4.5, 4, 1, '#23262a'); }); }
    L.add(300, () => {
      const q = s.q(118, 74, hz(118, 74));
      px(ctx, q.x - 0.5, q.y - 18, 1.5, 18, '#7d858c');
      poly(ctx, [[q.x - 11, q.y - 15], [q.x + 11, q.y - 15], [q.x, q.y - 33]], '#c8362c');
      poly(ctx, [[q.x - 8, q.y - 16.5], [q.x + 8, q.y - 16.5], [q.x, q.y - 29.5]], '#16181a');
      px(ctx, q.x - 3.5, q.y - 20.5, 6, 2, '#f7f8f8'); px(ctx, q.x + 1.5, q.y - 21.5, 2.5, 1.5, '#f7f8f8'); for (const x of [-3.5, -1.5, 0.5, 2]) px(ctx, q.x + x, q.y - 18.5, 1, 1.5, '#f7f8f8');
      board(ctx, q.x - 14, q.y - 12, 29, 6, '#f3f3ef', 'SVALBARD', '#23262a');
      husky(ctx, s.q(104, 70).x, s.q(104, 70).y - 3, '#5f6670');
    });
    L.run();
    crowd(s, 44, 58, 76, 6, 14, 6, (i, j) => hz(i, j), ['#c8362c', '#2c4a68', '#e0a92f', '#3f8a6a', '#cf7a34']);
  });
}

function ilulissat(): LandmarkSprite {
  const shore = (i: number, j: number) => 50 - i + (fbm(i / 7, j / 7, 5) - 0.5) * 16 + (vn(i / 2, j / 2, 8) - 0.5) * 2;
  const hz = (i: number, j: number) => { const e = i > 60 ? -1 : shore(i, j); return e < 0 ? -1 : 2 + Math.min(e * 1.1, 34) * (0.62 + crag(i / 10, j / 10, 5) * 0.62) + 20 * smooth(20, 0, i); };
  const berg = (ci: number, cj: number, r: number, h: number, k: number) => (i: number, j: number) => {
    const near = len((i - ci) / r, (j - cj) / (r * 0.72));
    if (near > 1.26) return -1;
    const d = near + (fbm(i / (r * 0.4), j / (r * 0.4), k) - 0.5) * 0.5;
    if (d >= 1) return -1;
    const c = crag((i + k * 9) / (r * 0.75), (j - k * 5) / (r * 0.75), k + 2);
    return 2 + h * smooth(0, 0.42, 1 - d) * (0.34 + c * 0.95) * (0.85 + 0.25 * Math.sin((i - ci) / r * 3 + k));
  };
  const bergs = [berg(88, 18, 19, 74, 3), berg(74, 62, 11, 30, 5), berg(108, 56, 16, 52, 8), berg(120, 12, 9, 24, 11), berg(64, 32, 5, 12, 4), berg(92, 78, 6, 12, 6), berg(122, 78, 6, 14, 9)];
  const ice = (i: number, j: number) => { let z = -1; for (const b of bergs) z = Math.max(z, b(i, j)); return z; };
  return scene('arcticTownB', (s) => {
    const { f } = s;
    sea(s, 34, 0, 94, 84, '#275a78', { edge: (i, j) => { const z = ice(i, j); return z > 8 ? -1 : z > 0 ? 0 : i > 66 ? 6 : Math.min(-shore(i, j) + 0.3, 6); }, wide: 3, shoal: '#4b8ea0' });
    s.still((s, ctx) => {
      // the pale green foot of each berg shining through the water
      for (const [i, j, r] of [[88, 18, 21], [74, 62, 13], [108, 56, 18], [120, 12, 11], [64, 32, 7], [92, 78, 8], [122, 78, 8]] as const) { const q = s.q(i, j); ell(ctx, q.x, q.y + 1, r * 2.1, r * 0.95, 'rgba(120,214,222,0.34)'); }
      for (let k = 0; k < 90; k++) { const h = h2(k, 13); const i = 54 + (h % 73); const j = (h >>> 8) % 84; if (ice(i, j) > 0 || shore(i, j) > -2) continue; const q = s.q(i, j); const w = 1 + (h % 3); px(ctx, q.x - w, q.y - 1, 2 * w, 1.5, '#e9f4fa'); px(ctx, q.x - w, q.y + 0.5, 2 * w, 0.5, '#8fc4da'); }
      relief(s, {
        i0: 56, j0: 0, a: 72, b: 84, hz: ice, sun: 3.4,
        col: (i, j, z, g) => {
          if (z < 1.8) return '#8fd3de';
          const crack = Math.abs(vn((i - j) / 3.4, z / 12, 6) - 0.5);
          if (z < g.top - 1 || g.slope > 1.6) return crack < 0.012 ? '#9fd0e8' : vn((i - j) / 1.4, z / 22, 9) > 0.62 ? '#cfe6f3' : vn((i - j) / 5, z / 3.2, 4) > 0.74 ? '#d3e8f4' : '#e6f1f9';
          return fbm(i / 4, j / 4, 3) > 0.52 ? '#ffffff' : '#f0f6fb';
        },
      });
      const land = hillside({ grass: '#87894c', rock: '#857a6e', steep: 0.75, seed: 8, bed: 6 });
      relief(s, { i0: 0, j0: 0, a: 64, b: 84, hz, sun: 3, col: (i, j, z, g) => (z < 3.4 ? '#4a453f' : vn(i / 5, j / 5, 12) > 0.8 && g.slope < 0.6 ? '#eef4f9' : land(i, j, z, g)) });
      const L = layer();
      const C = ['#c23a2e', '#e0b03c', '#3f8a5a', '#2f6fa6', '#d9692f', '#7a4a8a', '#2f8a8a', '#c23a2e'];
      let n = 0;
      for (let u = 4; u < 40; u += 11) for (let v = 5; v < 78; v += 11) { const h = h2(u, v, 5); const i = u + (h % 4), j = v + ((h >>> 4) % 4); if (shore(i + 8, j + 3) < 4) continue; const c = C[(n++ * 3) % 8]; L.add(i + j, () => { const lo = Math.min(hz(i + 7, j + 5.4), hz(i + 7, j), hz(i, j + 5.4)); const h1 = clamp(hz(i + 2, j + 2) - lo, 2, 5); block(s, i, j, lo - 1, 7, 5.4, h1 + 1, { c: '#9a9488', tex: 'rubble' }); hut(s, i, j, lo + h1, 7, 5.4, c, '#3f464e', 0); }); }
      L.add(70, () => { const z = hz(38, 30); house(s, 35, 27, z, 10, 6, 11, 7, { c: '#7a3a2c', tex: 'planks', o: wins({ w: 0.6, z: 4, h: 5, sp: 3, arch: true, trim: '#f6f4ec' }) }, { c: '#33383e', cover: 'slate' }); block(s, 44, 28, z, 4, 4, 18, { c: '#7a3a2c', tex: 'planks', o: wins({ w: 0.6, z: 11, h: 4, sp: 4, trim: '#f6f4ec' }) }); roof(s, 44, 28, z + 18, 4, 4, 10, { c: '#33383e', cover: 'slate', hip: true }); });
      for (const [i, j] of [[30, 70], [34, 72], [32, 75], [38, 68]] as const) L.add(200, () => { const q = s.q(i, j, hz(i, j)); husky(ctx, q.x, q.y, ['#8a8079', '#5f6670', '#d8d4cc'][(i + j) % 3]); });
      L.run();
      crowd(s, 18, 40, 22, 30, 9, 4, (i, j) => Math.max(3, hz(i, j)));
    });
    boat(s, 78 + s.sway * 0.4, 81, 'fishing', '#c23a2e');
    boat(s, 124, 38, 'fishing', '#2f6fa6', 'j');
    // a humpback's tail between the bergs
    const w = s.q(108, 80); const up = [3, 6, 8, 5][f]; ell(s.ctx, w.x, w.y, 6, 2, '#7fb3cc'); px(s.ctx, w.x - 1, w.y - up, 2, up, '#2b3640'); poly(s.ctx, [[w.x, w.y - up + 1], [w.x - 7, w.y - up - 4], [w.x - 2, w.y - up - 3], [w.x, w.y - up - 1.5], [w.x + 2, w.y - up - 3], [w.x + 7, w.y - up - 4]], '#2b3640');
  }, 4, 3);
}

/** Reynisfjara (Vík): the black sand beach under the stepped basalt-column cliff of
 *  Reynisfjall and its cave, the Reynisdrangar sea stacks offshore, sneaker waves, puffins. */
export function blackBeach(): LandmarkSprite {
  const H = 124;
  const S = 2.5;
  const wave = (j: number, f: number) => 88 - j * 0.12 + Math.sin(j * 0.11) * 4 + Math.sin(j * 0.31 + 1) * 1.4 + [0, 2.4, 3.6, 1.6][f];
  const top = (i: number, j: number) => {
    if (i > 31) return -1;
    const e = 26 + (fbm(j / 8, 3, 6) - 0.5) * 9 - i;
    return e > 0 ? H - 8 * smooth(6, 0, e) + fbm(i / 9, j / 9, 4) * 6 : -1;
  };
  const caveJ = 62;
  const hz = (i: number, j: number) => {
    const t = top(i, j);
    if (t > 0) return t;
    return 1.5 + fbm(i / 12, j / 12, 7) * 1.6;
  };
  const stack = (ci: number, cj: number, r: number, h: number, k: number) => (i: number, j: number) => { const near = len((i - ci) / r, (j - cj) / (r * 1.25)); if (near > 1.26) return -1; const d = near + (fbm(i / 2.4, j / 2.4, k) - 0.5) * 0.5; return d < 1 ? h * (1 - d) ** 0.62 * (0.7 + crag(i / 2.6, j / 2.6, k) * 0.55) + 1 : -1; };
  const st = [stack(110, 14, 6.5, 100, 3), stack(118, 22, 5, 74, 5), stack(106, 27, 3.4, 42, 7), stack(119, 9, 3, 36, 9)];
  const rocks = (i: number, j: number) => { let z = -1; for (const f of st) z = Math.max(z, f(i, j)); return z; };
  return scene('blackBeachB', (s) => {
    const { ctx, f } = s;
    // only the strip the waves wash over changes with the frame
    const water = { edge: (i: number, j: number) => (i > 95 && rocks(i, j) > 0 ? 0 : Math.min(i - wave(j, f), (len(i - 113, (j - 17) * 0.8) - 11) * 0.5 + 0.4)), wide: 5, shoal: '#5c959e' };
    sea(s, 76, 0, 30, 84, '#346a81', { ...water, flow: true });
    sea(s, 106, 0, 22, 84, '#346a81', water);
    s.still((s, ctx) => {
      const bas = '#54524f';
      const cliff = hillside({ grass: '#6f9440', rock: '#5f5a52', steep: 0.9, seed: 5, bed: 9 });
      const sd = sand('#3d3b3d', 6, 0.6);
      relief(s, {
        i0: 0, j0: 0, a: 92, b: 84, sun: 3, hz: (i, j) => (i > 71 && i > wave(j, 0) + 1 ? -1 : hz(i, j)),
        col: (i, j, z, g) => {
          const t = top(i, j);
          if (t > 0 || g.top > H - 12) {
            const moss = fbm((i - j) / 5, z / 12, 14);
            return z < g.top - 1.5 && moss > 0.58 ? (moss > 0.68 ? '#7a9a44' : '#5f7a3c') : cliff(i, j, z, g);
          }
          return i > 64 && i > wave(j, 0) - 6 ? (vn(i, j, 4) > 0.6 ? '#34363b' : '#2c2e33') : sd(i, j)!;
        },
      });
      // the cave under its fan of columns
      const c0 = 26 + (fbm(caveJ / 8, 3, 6) - 0.5) * 9 + 0.5;
      faceI(s, c0 + 1, caveJ - 9, caveJ + 9, 1.5, 44, (u, z) => {
        const x = (u - caveJ) / 8.4;
        const t = 38 * (1 - Math.abs(x) ** 2.2) + vn(u * 1.3, 2, 4) * 3;
        if (z > t + 3 || Math.abs(x) > 1) return null;
        if (z > t - 3.5) return (u * 1.1 + z * 0.12 * x) % 1 < 0.25 ? '#33312f' : '#6b6862';
        return z > t - 14 && (u * 1.4 - x * z * 0.06) % 1 < 0.3 ? '#2a2827' : z < 6 ? '#26252a' : '#191819';
      });
      // the staircase of basalt columns, each a six-sided prism
      const col: [number, number, number, number][] = [];
      for (let r = 8; r < 22; r++) for (let c = 0; c < 34; c++) {
        const ci = r * S * 0.87, cj = (c + (r & 1) * 0.5) * S, h = h2(r, c, 5);
        if (Math.abs(cj - caveJ) < 9.5 || cj < 2 || cj > 82 || ci < 25 + (fbm(cj / 8, 3, 6) - 0.5) * 9) continue;
        const bell = Math.exp(-(((cj - 34) / 17) ** 2)) + 0.42 * Math.exp(-(((cj - 78) / 6) ** 2));
        const z = 92 * bell - (ci - 25) * (5.4 - bell * 1.4) + 5 * Math.sin(cj * 0.6 + r) + ((h % 5) - 2) * 2.4;
        if (z > 4) col.push([ci, cj, z, h]);
      }
      col.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
      for (const [ci, cj, z, h] of col) turn(s, ci, cj, 1.5, [[0, S * 0.56], [z, S * 0.56]], shade(bas, [0.9, 0.97, 1, 1.07, 1.14][h % 5]), { sides: 6, top: '#8b8881', tex: (az, y) => ((y + (h % 11)) % (9 + (h % 6)) < 0.6 ? shade(bas, 0.72) : (az * 6) % 1 < 0.1 ? shade(bas, 0.8) : null) });
      // puffins and nesting gulls on the grassy rim
      for (let k = 0; k < 15; k++) { const j = 5 + k * 5.2; const i = 22 + (fbm(j / 8, 3, 6) - 0.5) * 9; const q = s.q(i, j, top(i, j)); px(ctx, q.x - 0.5, q.y - 3, 2, 3, '#23262a'); px(ctx, q.x + 0.5, q.y - 2.5, 1, 2, '#f3f3ef'); px(ctx, q.x + 0.5, q.y - 4, 1, 1, '#f3f3ef'); px(ctx, q.x + 1.5, q.y - 4, 1, 1, '#e0702c'); }
      crowd(s, 44, 8, 34, 70, 30, 5, 2.5, ['#e0b03c', '#d6402e', '#2f7aa8', '#3f8a5a', '#d9792f', '#f0f0ec']);
      { const q = s.q(66, 78, 2); px(ctx, q.x - 0.5, q.y - 14, 1, 14, '#8a9096'); poly(ctx, [[q.x - 6, q.y - 13], [q.x + 6, q.y - 13], [q.x, q.y - 22]], '#e0b03c'); px(ctx, q.x - 0.5, q.y - 19, 1, 3.5, '#23262a'); px(ctx, q.x - 0.5, q.y - 15, 1, 1, '#23262a'); }
      for (let k = 0; k < 18; k++) { const h = h2(k, 55); const i = 40 + (h % 40); const j = (h >>> 8) % 84; boulder(s, i, j, 1.5, 1.5 + (h % 2) * 0.4, 2.4, '#55534f', k); }
      const sr = rock('#4d4a46', 9, 6);
      relief(s, { i0: 96, j0: 0, a: 32, b: 36, hz: rocks, sun: 3, col: (i, j, z) => (z < 3 ? '#26282b' : z > 26 && vn(i * 1.2, j * 1.2, 3) > 0.76 ? '#cfcfc6' : sr(i, j, z)) });
    });
    // the sneaker wave: bright lace running up the sand
    for (let j = 0.2; j < 83.8; j += 0.25) {
      const w = wave(j, f) + (vn(j / 5, f, 5) - 0.5) * 2.4;
      const q = s.q(w - 1.2, j, 1.6);
      if (h2(Math.floor(j * 3), f, 9) % 4) px(ctx, q.x, q.y, 1.5 + vn(j / 1.5, f, 8) * 3.5, vn(j / 2, f, 4) > 0.5 ? 1 : 0.5, '#ffffff');
      for (const [d, dens, c] of [[1.4, 2, '#f1f7f9'], [2.8, 3, '#dfeaee'], [5.5, 5, '#c3d8de'], [9, 6, '#a9c6ce']] as const) if (h2(Math.floor(j * 2.4), f, Math.floor(d * 3)) % dens === 0) { const r = s.q(w + d + vn(j / 4, f, d) * 1.6, j, 1); px(ctx, r.x, r.y, 3, 1, c); }
    }
    for (let k = 0; k < 9; k++) { const h = h2(k, 71); const q = s.q(60 + (h % 60), 6 + ((h >>> 8) % 70), 60 + (h % 40)); const w = (k + f) % 2 ? -1.5 : 1; line(ctx, q.x - 3, q.y + w, q.x, q.y, '#ffffff', 0.5); line(ctx, q.x, q.y, q.x + 3, q.y + w, '#dfe6ea', 0.5); }
  }, 4, 3);
}

// ================================================================ two rocks

/** Guaita (San Marino): the first tower crowning the cliff of Monte Titano inside its double
 *  crenellated walls, the ridge path to the second tower, the sheer drop on the east side. */
export function guaita(): LandmarkSprite {
  const crest = (j: number) => 104 - 16 * smooth(36, 60, j) - 22 * smooth(64, 84, j) + 12 * smooth(20, 4, j) - 18 * Math.exp(-(((j - 27) / 6) ** 2));
  const lip = (j: number) => 78 + (fbm(j / 8, 4, 6) - 0.5) * 13;
  const hz = (i: number, j: number) => {
    const e = lip(j) - i;
    if (e > 0) return Math.max(6, crest(j) - 1.05 * Math.max(0, e - 22) * (0.8 + fbm(i / 12, j / 12, 3) * 0.6) + (fbm(i / 7, j / 7, 8) - 0.5) * 5 - 5 * smooth(5, 0, e));
    return 2 + 26 * smooth(-22, -1, e + (fbm(i / 5, j / 5, 4) - 0.5) * 9) + fbm(i / 11, j / 11, 9) * 4;
  };
  return scene('guaitaB', (s) => {
    const { ctx } = s;
    const near = hillside({ grass: '#74904a', rock: '#b9ab90', steep: 1.15, seed: 6, bed: 11 });
    const fields = [grass('#8aa24f', 2), grass('#b3a65a', 3), grass('#6f9446', 5), sand('#c9b277', 4)];
    relief(s, {
      i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.2,
      col: (i, j, z, g) => {
        if (i > lip(j) + 12 && g.slope < 0.7) { const u = (i + j * 0.35) / 13, v = (j - i * 0.2) / 15; if (u % 1 < 0.05 || v % 1 < 0.04) return '#5d7a3a'; return fields[h2(Math.floor(u), Math.floor(v), 3) % 4](i, j)!; }
        if (Math.abs(i - lip(j) + 9 + Math.sin(j * 0.2) * 2) < 1.3 && g.slope < 1) return vn(i * 2, j * 2, 3) > 0.6 ? '#d8cdb4' : '#cbbfa4';
        return near(i, j, z, g);
      },
    });
    const L = layer();
    for (let k = 0; k < 230; k++) {
      const h = h2(k, 21); const i = 2 + (h % 124); const j = 2 + ((h >>> 8) % 80); const e = lip(j) - i;
      if ((e > -3 && e < 14) || (i > 40 && e > 0 && len((i - 62) / 24, (j - 48) / 24) < 1) || (e < -14 && k % 4)) continue;
      L.add(i + j, () => (k % 5 === 0 ? cypress(s, i, j, hz(i, j) - 0.5, 13) : tree(s, i, j, hz(i, j) - 1, 4 + (h % 3), ['#4f7a36', '#64893f', '#7a9346'][h % 3])));
    }
    village(L, s, hz, 100, 8, 126, 82, { pal: ['#ecdfc4', '#dfc9a0', '#e6b894'], roof: '#b5603f', h: [9, 4], a: [5, 2], step: 13, seed: 8, gaps: 3 });
    const C = '#cfc0a0';
    const slit = { c: C, tex: 'ashlar' as const, o: wins({ w: 0.35, z: 8, h: 4, sp: 7, trim: null, glass: '#4a4032' }) };
    // the second tower on its higher peak
    L.add(66 + 12, () => { const z = hz(66, 12) - 4; block(s, 60, 8, z, 14, 9, 13, slit); battlement(s, 60, 8, z + 13, 14, 9, C); block(s, 65, 10, z + 13, 6, 6, 25, { c: C, tex: 'ashlar', o: wins({ w: 0.5, z: [6, 15], h: 4, sp: 6, trim: null, glass: '#4a4032' }) }); battlement(s, 65, 10, z + 38, 6, 6, C); });
    // Guaita: outer wall, inner ward, the keep growing out of the rock
    const W = (o = 0) => crest(48) - 8 + o;
    L.add(62 + 30, () => {
      const z = W();
      floor(s, 44, 34, 32, 32, paving('#c9bb9c', 2.4, 2, 5), z + 6);
      block(s, 42, 32, z - 14, 34, 3, 27, slit); battlement(s, 42, 32, z + 13, 34, 3, C);
      block(s, 42, 32, z - 14, 3, 34, 27, slit); battlement(s, 42, 32, z + 13, 3, 34, C);
      house(s, 47, 37, z + 6, 11, 7, 10, 5, { c: '#d6c8a8', tex: 'rubble', o: wins({ w: 0.5, z: 4, h: 4, sp: 3 }) }, { c: '#b5603f' });
      // rock boss and the five-sided keep
      boulder(s, 64, 47, z + 4, 9.5, 17, '#b9ab90', 4);
      block(s, 57.5, 40.5, z + 6, 13, 13, 34, { c: C, tex: 'ashlar', o: over(wins({ w: 0.5, z: [12, 23], h: 5, sp: 6.5, trim: '#e6dabc', glass: '#4a4032' }), bands([30, 1, '#e2d5b6'])) });
      battlement(s, 57, 40, z + 40, 14, 14, C, { h: 4 });
      block(s, 60, 43, z + 41, 8, 8, 16, { c: C, tex: 'ashlar', o: wins({ w: 1, z: 6, h: 7, sp: 8, arch: true, trim: '#e6dabc', glass: '#4a4032' }) });
      battlement(s, 60, 43, z + 57, 8, 8, C, { h: 3.4, step: 1.8 });
      const q = s.q(64, 47, z + 57); px(ctx, q.x - 0.5, q.y - 22, 0.5, 22, '#d5dbe0'); px(ctx, q.x, q.y - 22, 11, 3.5, '#f6f6f2'); px(ctx, q.x, q.y - 18.5, 11, 3.5, '#6fb4dc');
      crowd(s, 46, 46, 10, 16, 7, 4, z + 6);
      crowd(s, 58, 55, 16, 8, 6, 9, z + 6);
      block(s, 42, 63, z - 16, 34, 3, 28, { ...slit, J: over(wins({ w: 0.35, z: 18, h: 4, sp: 7, trim: null, glass: '#4a4032' }), wins({ w: 1.8, z: 8, h: 10, sp: 34, at: 9, arch: true, trim: '#e6dabc', glass: '#3a2c20' })) }); battlement(s, 42, 63, z + 12, 34, 3, C);
      block(s, 74, 32, z - 18, 3, 34, 30, slit); battlement(s, 74, 32, z + 12, 3, 34, C);
      tower(s, 75.5, 64.5, z - 22, 4, 40, C, { slits: [30], roof: ['#b5603f', 10] });
    });
    L.run();
    for (let k = 0; k < 14; k++) { const j = 16 + k * 1.2 + (k > 8 ? 42 : 0); if (j > 82) continue; const i = lip(j) - 9 - Math.sin(j * 0.2) * 2; const q = s.q(i, j, hz(i, j)); person(ctx, q.x, q.y, h2(k, 3)); }
  });
}

/** Rock of Gibraltar: the limestone ridge with its sheer east face, scrubby west slopes, the cable
 *  car climbing from the town, Barbary macaques on the top, the harbour and marina below. */
export function gibraltar(): LandmarkSprite {
  const crest = (j: number) => 128 + 14 * Math.sin(j * 0.13 + 1) - 26 * smooth(30, 0, j) + crag(j / 7, 2, 4) * 12;
  const nf = (i: number) => 64 + (fbm(i / 7, 3, 5) - 0.5) * 10;
  const hz = (i: number, j: number) => {
    const c = 16 + Math.sin(j * 0.1) * 3;
    const prof = i < c ? crest(j) - (c - i) * 7 : crest(j) * (1 - smooth(-6, 74, i - c)) ** 1.05 + 4;
    const sheer = nf(i) - j + (vn(i / 2, j / 2, 7) - 0.5) * 2;
    const rockZ = sheer > 0 ? prof * (0.93 + crag(i / 12, j / 12, 6) * 0.14) - 6 * smooth(4, 0, sheer) : (prof * 0.26) * smooth(-10, 0, sheer);
    if (i > 111 + (j > 66 ? 9 : 0)) return -1;
    if (i < 1.5 && sheer < 0) return -1;
    return Math.max(4, rockZ);
  };
  return scene('gibraltarB', (s) => {
    sea(s, 106, 0, 22, 84, SEA, { foam: false });
    s.still((s, ctx) => {
      const land = hillside({ grass: '#66823f', rock: '#cfc6b2', steep: 1.55, seed: 7, bed: 10 });
      const pv = paving('#d2c8b4', 2.6, 2.6, 4);
      const run = asphalt('#5b5f64', 78.5);
      relief(s, {
        i0: 0, j0: 0, a: 128, b: 84, hz, sun: 2.6,
        col: (i, j, z, g) => {
          if (g.slope === 9) return z % 3 < 0.5 ? '#968d7a' : '#b5ab96';
          if (z < 5.2 && j > 73) return Math.abs(j - 78.5) < 4.2 ? (Math.abs(Math.abs(j - 78.5) - 3.8) < 0.2 ? '#e9e7dc' : i > 6 && i < 11 && (j * 1.2) % 1 < 0.5 ? '#e9e7dc' : run(i, j)!) : '#8a9a58';
          if (z < 8 && i > 78) return pv(i, j)!;
          return fbm(i / 3, j / 3, 17) > 0.64 && g.slope > 0.7 ? '#c2b8a2' : land(i, j, z, g);
        },
      });
      const L = layer();
      for (let k = 0; k < 170; k++) { const h = h2(k, 19); const i = 14 + (h % 66); const j = 2 + ((h >>> 8) % 60); if (hz(i, j) > 104 || k % 5 === 0) continue; L.add(i + j, () => bush(s, i, j, hz(i, j) - 0.5, 2 + (h % 2), ['#587a36', '#6d8a3e', '#4a6e34'][h % 3])); }
      village(L, s, hz, 80, 2, 108, 70, { pal: ['#f0e6d0', '#f0dcae', '#e6bfa0', '#dfe2dc', '#eed7c0'], roof: '#b5603f', h: [12, 9], a: [5, 2], step: 6.6, seed: 23, gaps: 1, shut: ['#4a7a5e', '#3f6a86'] });
      // the Moorish castle above the town
      L.add(76 + 58, () => { const z = hz(72, 54) - 4; block(s, 68, 50, z, 9, 9, 24, { c: '#c9ae80', tex: 'ashlar', o: wins({ w: 0.4, z: 14, h: 4, sp: 4.5, trim: null }) }); battlement(s, 68, 50, z + 24, 9, 9, '#c9ae80'); });
      L.run();
      // top station, cable and cabins
      const ti = 20, tj = 42, tz = hz(20, 42);
      block(s, ti - 4, tj - 4, tz - 4, 9, 9, 13, { c: '#e6e2d6', tex: 'plain', o: free((u, z, l) => (z > 6 && z < 11 ? shade(u % 2 < 0.3 ? '#e6e2d6' : '#6f9ab4', l) : null)), top: '#c9c4b6' });
      block(s, 92, 40, 4, 8, 7, 14, { c: '#e6e2d6', tex: 'plain', o: wins({ w: 1.6, z: 0, h: 8, sp: 3.6 }), top: '#c9c4b6' });
      const a = s.q(ti + 5, tj, tz + 8), b = s.q(92, 43.5, 18);
      const m = s.q(58, 43, hz(58, 43)); 
      px(ctx, m.x - 0.5, m.y - 16, 1.5, 16, '#6d7479'); px(ctx, m.x - 3, m.y - 16, 7, 1, '#6d7479');
      line(ctx, a.x, a.y, m.x, m.y - 16, '#2f3438', 0.5); line(ctx, m.x, m.y - 16, b.x, b.y, '#2f3438', 0.5);
      // Barbary macaques along the ridge
      for (let k = 0; k < 7; k++) { const j = 12 + k * 7.4; if (Math.abs(j - tj) < 6) continue; const i = 17 + Math.sin(j * 0.1) * 3; const q = s.q(i, j, hz(i, j)); const c = '#9a7a4e'; ell(ctx, q.x, q.y - 2, 1.6, 2.2, c); ell(ctx, q.x + 0.8, q.y - 5, 1.3, 1.3, shade(c, 1.15)); px(ctx, q.x + 1, q.y - 5, 1, 1, '#e6c4a4'); px(ctx, q.x - 2, q.y - 1, 1, 1.5, shade(c, 0.75)); }
      // quay, lighthouse and an airliner on the runway
      for (let j = 4; j < 70; j += 9) lamp(s, 110, j, 4, 12);
      block(s, 112, 24, 0, 13, 3, 3, { c: '#c2b8a4', tex: 'ashlar' }); block(s, 112, 52, 0, 13, 3, 3, { c: '#c2b8a4', tex: 'ashlar' });
      crowd(s, 104, 4, 7, 64, 14, 6, 4);
      const p = s.q(58, 78.5, 5);
      ell(ctx, p.x, p.y + 1, 18, 3, 'rgba(20,22,30,0.3)');
      poly(ctx, [[p.x + 2, p.y - 3], [p.x + 16, p.y - 12], [p.x + 19, p.y - 12], [p.x + 8, p.y - 2]], '#c3c9ce');
      for (let t = -17; t < 17; t += 0.5) { const r = 2.6 * Math.sqrt(Math.max(0, 1 - (Math.max(0, Math.abs(t) - 10) / 7.2) ** 2)); px(ctx, p.x + t, p.y - 4 + t * 0.5 - r, 0.5, 2 * r, '#dfe3e6'); px(ctx, p.x + t, p.y - 4 + t * 0.5 - r, 0.5, r * 0.8, '#ffffff'); if (Math.abs(t) < 12 && Math.floor(t * 2) % 3 === 0) px(ctx, p.x + t, p.y - 4.5 + t * 0.5, 0.5, 0.5, '#3f5668'); }
      poly(ctx, [[p.x - 5, p.y - 5], [p.x - 18, p.y + 1], [p.x - 15, p.y + 2], [p.x + 5, p.y - 1]], '#d5dade');
      poly(ctx, [[p.x - 17, p.y - 13], [p.x - 19, p.y - 22], [p.x - 15.5, p.y - 22], [p.x - 10, p.y - 11]], '#e0702c');
      const cab = (t: number) => { const [u, v] = t < 0.5 ? [a, { x: m.x, y: m.y - 16 }] : [{ x: m.x, y: m.y - 16 }, b]; const k = (t * 2) % 1; return [u.x + (v.x - u.x) * k, u.y + (v.y - u.y) * k]; };
      for (const t of [0.3, 0.72]) { const [x, y] = cab(t); px(ctx, x, y, 0.5, 3, '#2f3438'); px(ctx, x - 3, y + 3, 6.5, 5, '#c8362c'); px(ctx, x - 2.5, y + 4, 5.5, 2, '#bfe0ee'); px(ctx, x - 3, y + 7.5, 6.5, 0.5, '#8a231c'); }
    });
    for (let k = 0; k < 6; k++) boat(s, 116 + (k % 2) * 5, 6 + k * 6 + (k > 2 ? 14 : 0), (['sail', 'yacht', 'motor'] as const)[k % 3], ['#f5f6f2', '#f0ede2', '#e9ecec'][k % 3], 'i');
    boat(s, 122 + s.sway * 0.3, 66, 'ferry', '#f3f1ea', 'j');
  }, 4, 2);
}
