/** Built places of the United States and Canada in part D: monuments, museums, piers and lighthouses. */
import { tr } from '../../assets/procedural/font';
import type { LandmarkSprite } from '../landmarkProps';
import { beast } from './d-beasts';
import {
  CLOTH, RA, RB, SKIN, asphalt, bands, block, boat, brick, bush, cable, car, clamp, clap, cobbles, column, crowd, cupola, dist, earth, ell, falls, fbm, fence, finial, flag,
  flat, foam, furry, gableX, gableY, gondola, grass, ground, h2, house, inlay, lamp, land, layer, lettering, line, mist, palm, paving, person, pick, pine, planks, plaster,
  poly, px, ramp, recess, relief, rock, rubble, sand, scene, seams, shade, shingles, stairs, stone, strata, taper, tex, topOf, tree, turned, usFlag, vn, wallX, wallY, water,
  windowed, type Mat, type Sc, hyp, tide,
} from './d-kit';

const WHITE = '#f1ede3';
/** Free-standing temple front along a block: columns, entablature. dir 'y' = row facing +Y. */
function order(s: Sc, i: number, j: number, z: number, len: number, n: number, h: number, r: number, dir: 'x' | 'y', c = WHITE) {
  for (let k = 0; k < n; k++) {
    const u = r + ((len - 2 * r) * k) / (n - 1);
    column(s, dir === 'y' ? i + u : i, dir === 'y' ? j : j + u, z, r, h, c, 9);
  }
}

export function washington(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const ring: [number, number][] = [];
    for (let k = 0; k < 50; k++) ring.push([70 + Math.cos((k / 50) * 6.283) * 14, 43 + Math.sin((k / 50) * 6.283) * 14]);
    ring.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    const flags = (front: boolean) => {
      for (const [i, j] of ring) if (i + j >= 113 === front) {
        const q = s.q(i, j);
        usFlag(ctx, q.x, q.y, 17, f, 7);
      }
    };
    const pool = (i: number, j: number) => i > 17 && i < 47 && j > 39 && j < 47;
    ground(s, (i, j) => (pool(i, j) ? water('#5b86a0', f, 0.6)(i, j) : null), 17, 39, 47, 47);
    s.still((t) => {
      // the Mall: Lincoln Memorial, reflecting pool, the obelisk on its knoll, the Capitol beyond
      const lawn = grass('#74a552', 3);
      const gravel = earth('#d6c8a4', 4);
      const slab = paving('#ddd6c6', 2);
      ground(t, (i, j) => {
        if (pool(i, j)) return null;
        if (i > 16 && i < 48 && j > 38 && j < 48) return '#d8d2c4';
        const d = dist(i, j, 70, 43, 16.5, 16.5);
        if (d < 1) return d > 0.93 || (Math.abs(j - 43) < 1.2) || (Math.abs(i - 70) < 1.2) ? slab(i, j) : d < 0.6 ? slab(i, j) : lawn(i, j);
        if (Math.abs(j - 30) < 2 || Math.abs(j - 56) < 2 || (Math.abs(j - 43) < 1.5 && i > 84)) return gravel(i, j);
        return Math.abs(j - 73) < 3 ? (Math.abs(j - 73) < 0.2 && i % 5 < 2.5 ? '#e0c050' : asphalt()(i, j)) : lawn(i, j);
      });
      const L = layer();
      // the Capitol: wings with porticoes, drum peristyle and cast-iron dome
      L.add(20, () => {
        const m = stone('#efece4', 3, 2);
        const win = { du: 2, dz: 7, w: 0.8, h: 4, z0: 2.5, frame: null, glass: '#5b6b7a' };
        block(t, 90, 3, 0, 37, 11, 15, { mat: m, win, cornice: '#f6f4ee', top: '#d9d6cc' });
        block(t, 102, 3, 0, 13, 13, 17, { mat: m, win, cornice: '#f6f4ee', top: '#d9d6cc' });
        order(t, 102.5, 17.5, 0, 12, 7, 12, 0.5, 'y');
        block(t, 102, 16, 12, 13, 2.2, 2, { mat: flat(WHITE) });
        gableY(t, 102, 9, 14, 13, 9.2, 5, flat('#d9d6cc'), flat('#f6f4ee'), 0.2);
        turned(t, 108.5, 9, 17, 10, () => 4.4, (az, z) => (z > 8.5 || (az * 22) % 1 < 0.45 ? '#f6f4ee' : '#8f979c'));
        turned(t, 108.5, 9, 27, 4, () => 3.8, (az) => ((az * 20) % 1 < 0.6 ? '#f1eee6' : '#7a848c'));
        cupola(t, 108.5, 9, 31, 3.7, 12, '#f3f0e8', 18);
        turned(t, 108.5, 9, 42, 5, () => 1, '#efece4');
        const q = t.q(108.5, 9, 47);
        px(t.ctx, q.x - 0.5, q.y - 4, 1, 4, '#8f9a8c');
      });
      // the Lincoln Memorial
      L.add(48, () => {
        for (let k = 0; k < 4; k++) block(t, 1 + k * 0.5, 33 + k * 0.5, k * 1.4, 15.5 - k, 20 - k, 1.4, { mat: flat('#e0dbcf'), top: '#ebe7dc' });
        block(t, 5, 37, 5.6, 7, 12, 17, { mat: stone('#e6e1d5', 3, 2), matX: recess(stone('#e6e1d5', 3, 2), 4, 8, 0, 13, 3, { back: '#5a5650' }) });
        order(t, 3.6, 50.6, 5.6, 10, 7, 14, 0.62, 'y');
        order(t, 13.8, 35.4, 5.6, 15.6, 9, 14, 0.62, 'x');
        block(t, 2.8, 34.8, 19.6, 11.8, 16.6, 4, { mat: bands(flat('#ece7db'), [[1.4, 1.8, '#bdb7a8']]), top: '#e0dbcf' });
        block(t, 4.4, 36.4, 23.6, 8.6, 13.4, 4, { mat: stone('#e6e1d5', 2, 3), top: '#d9d3c6' });
      });
      for (let i = 4; i < RA; i += 5.5) for (const j of [25, 34, 52, 61]) {
        if ((Math.abs(i - 70) < 20 && j > 30 && j < 56) || (i < 20 && j > 28 && j < 58)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j);
          tree(t.ctx, q.x, q.y, 6, pick(['#4a7a3a', '#558845', '#3f6f36'], h2(i * 2, j)));
        });
      }
      // cherry trees by the road
      for (let k = 0; k < 12; k++) L.add(120, () => {
        const q = t.q(6 + k * 10, 79 + (k % 2) * 2);
        tree(t.ctx, q.x, q.y, 5.5, k % 3 ? '#e8aebe' : '#f0c6d0');
      });
      L.run();
      car(t, 30, 70.4, '#3f7fb5');
      car(t, 58, 73.6, '#e9e6de');
      car(t, 96, 70.4, '#c94f43');
    });
    flags(false);
    s.still((t) => {
      // marble in three tints: work stopped at 46 m for a quarter of a century
      const a = stone('#e3ddcf', 3, 1.8, 3);
      const b = stone('#f2eee4', 3, 1.8, 4);
      const c = stone('#ece6d8', 3, 1.8, 5);
      const m = (front: boolean): Mat => (u, z) => (front && z < 11 && Math.abs(u - 4.4) < 0.9 ? '#5a554c' : z < 54 ? a(u, z) : z < 60 ? c(u, z) : b(u, z));
      taper(t, 65.6, 38.6, 0, 8.8, 8.8, 194, 1.6, m(true), '#e3ddcf', m(false));
      const w = 5.6;
      const O: [number, number, number] = [67.2, 40.2, 194];
      tex(t, [O[0], O[1] + w, O[2]], [w, 0, 0], [0, -w / 2, 17], 0.8, (u, v) => (Math.abs(u - w / 2) < (w / 2) * (1 - v / 18.4) ? (v > 1.5 && v < 3 && (Math.abs(u - 1.9) < 0.35 || Math.abs(u - 3.7) < 0.35) ? '#4a463e' : b(u, v)) : null));
      tex(t, [O[0] + w, O[1], O[2]], [0, w, 0], [-w / 2, 0, 17], 1.03, (u, v) => (Math.abs(u - w / 2) < (w / 2) * (1 - v / 18.4) ? (v > 1.5 && v < 3 && (Math.abs(u - 1.9) < 0.35 || Math.abs(u - 3.7) < 0.35) ? '#4a463e' : b(u, v)) : null));
    });
    flags(true);
    crowd(s, 30, 57, 70, 12, 18, 3, 0, f);
  }, 2, 2);
}

export function jefferson(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const tidal = (i: number, j: number) => dist(i, j, 106, 62, 46, 38) + (vn(i * 0.1, j * 0.1, 3) - 0.5) * 0.08;
    ground(s, (i, j) => (tidal(i, j) < 1 ? water('#4d86a6', f, 0.8)(i, j) : null), 58, 22, RA, RB);
    s.still((t) => {
      // Jefferson Memorial: stepped plinth, Ionic ring, shallow dome and a portico to the Tidal Basin, cherries in bloom
      const lawn = grass('#74a552', 3);
      const slab = paving('#ddd6c6', 3);
      ground(t, (i, j) => {
        const d = tidal(i, j);
        if (d < 1) return null;
        if (d < 1.035) return '#b9b2a2';
        if (d < 1.12) return slab(i, j);
        return hyp(i - 34, j - 32) < 27 && hyp(i - 34, j - 32) > 23 ? slab(i, j) : (Math.abs(j - 32) < 7 && i > 48) ? slab(i, j) : lawn(i, j);
      });
      const L = layer();
      const [ci, cj] = [34, 32];
      L.add(ci + cj, () => {
        for (let k = 0; k < 6; k++) turned(t, ci, cj, k * 2, 2, () => 20.5 - k * 0.8, k % 2 ? '#ebe6da' : '#ddd7c8', '#e6e1d4');
        const Z = 12;
        const col = (a: number) => column(t, ci + Math.cos(a) * 14.2, cj + Math.sin(a) * 14.2, Z, 0.8, 27, WHITE, 10);
        const all = Array.from({ length: 26 }, (_, k) => (k / 26) * 6.283 + 0.12).sort((a, b) => Math.sin(a + 0.785) - Math.sin(b + 0.785));
        for (const a of all) if (Math.sin(a + 0.785) < 0) col(a);
        turned(t, ci, cj, Z, 27, () => 10, (az, z) => {
          const m = stone('#e4decf', 3, 2, 3)(az * 63, z);
          return Math.abs(((az * 4 + 0.5) % 1) - 0.5) < 0.13 && z < 23 ? (z < 17 && Math.abs(((az * 4 + 0.5) % 1) - 0.5) < 0.04 ? '#6d5a40' : '#7a7468') : m;
        });
        for (const a of all) if (Math.sin(a + 0.785) >= 0 && Math.abs(a) > 0.42 && a < 5.9) col(a);
        turned(t, ci, cj, Z + 27, 6, (z) => (z > 4.4 ? 15.8 : 15.1), (az, z) => (z > 2 && z < 2.6 ? '#c9c2b2' : z > 3.6 && z < 4.4 ? '#cfc8b8' : '#efeadf'), '#ded8ca');
        turned(t, ci, cj, Z + 33, 6, () => 12.6, stone2('#ebe6da'), '#ded8ca');
        turned(t, ci, cj, Z + 39, 2, () => 11.8, '#e6e1d4', '#ded8ca');
        cupola(t, ci, cj, Z + 40, 11.4, 21, '#f1ede3', 0);
      });
      L.add(92, () => {
        const Z = 12;
        block(t, 44, 24, 0, 10, 16, Z, { mat: stone('#e0dacc', 2, 2), top: '#e6e1d4' });
        stairs(t, 54, 24, 0, 9, 16, Z, 8, '#e6e1d4');
        order(t, 46, 24.6, Z, 15, 6, 27, 0.8, 'x');
        order(t, 52.6, 24.6, Z, 15, 8, 27, 0.8, 'x');
        block(t, 40, 24, Z + 27, 14, 16.2, 5, { mat: bands(flat('#efeadf'), [[1.8, 2.3, '#c9c2b2']]) });
        gableX(t, 40, 24, Z + 32, 14, 16.2, 10, flat('#e0dacc'), (u, v) => (v < 1 || v > 10 * (1 - Math.abs(u - 8.1) / 8.1) - 1.4 ? '#f6f2e8' : vn(u * 2, v, 5) > 0.55 && Math.abs(u - 8.1) < 5 ? '#f1ede3' : '#bfb8a8'), 0.4);
      });
      for (let k = 0; k < 40; k++) {
        const a = 2.6 + (k / 40) * 2.35;
        const i = 106 + Math.cos(a) * 46 * (1.17 + (k % 2) * 0.1);
        const j = 62 + Math.sin(a) * 38 * (1.17 + (k % 2) * 0.1);
        if (i < 2 || j < 2 || i > 126 || (i < 66 && j > 22 && j < 42)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j);
          tree(t.ctx, q.x, q.y, 6.5 + (k % 3), pick(['#efb9c8', '#f5d0d9', '#e6a3b6'], h2(k, 3)));
        });
      }
      for (let k = 0; k < 16; k++) L.add(k * 2, () => {
        const q = t.q(k < 8 ? 2 + k * 9 : 3, k < 8 ? 4 : 10 + (k - 8) * 9);
        tree(t.ctx, q.x, q.y, 8, k % 2 ? '#4a7a3a' : '#578a46');
      });
      L.run();
      crowd(t, 58, 25, 8, 14, 6, 6);
      crowd(t, 8, 58, 44, 22, 12, 4);
    });
    for (let k = 0; k < 4; k++) {
      // swan pedal boats
      const i = 88 + k * 9 + (f % 2) * 0.7;
      const j = 52 + (k % 2) * 12;
      boat(s, i, j, 5, 2.6, '#f6f5f0', { h: 2, inside: '#b9b4a8' });
      const q = s.q(i + 4.6, j + 1.3, 3);
      line(s.ctx, q.x, q.y, q.x + 1, q.y - 6, '#f6f5f0', 1.25);
      px(s.ctx, q.x + 0.5, q.y - 7.5, 2, 1.5, '#ffffff');
      px(s.ctx, q.x + 2.5, q.y - 7, 1, 0.75, '#e58a2c');
      const p = s.q(i + 1.8, j + 1.4, 2);
      person(s.ctx, p.x - 1.5, p.y, pick(CLOTH, k), pick(SKIN, k));
      person(s.ctx, p.x + 1.5, p.y + 0.5, pick(CLOTH, k + 3), pick(SKIN, k + 2));
    }
  }, 2, 2);
}
const stone2 = (c: string) => {
  const m = stone(c, 3, 2.4, 6);
  return (az: number, z: number) => m(az * 70, z);
};

export function libertyBell(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    s.still((t) => {
      // Independence Hall behind its mall, the glass Liberty Bell Center, the cracked bell on its yoke
      const lawn = grass('#6fa04e', 3);
      const br = cobbles('#b0735c', 4);
      const slab = paving('#d6cfc0', 3);
      ground(t, (i, j) => (j < 25 ? (Math.abs(i - 61) < 5 ? br(i, j) : lawn(i, j)) : j < 38 ? (j > 28 && j < 36 ? cobbles('#a79c8c', 5)(i, j) : br(i, j)) : j > 76 && i % 32 > 8 ? lawn(i, j) : slab(i, j)));
      const b = brick('#a3533c', 3);
      const trim = '#f1ece0';
      const win = { du: 6.2, dz: 15, w: 2.2, h: 9, z0: 4, frame: trim, glass: '#46525e' };
      // wing buildings joined by arcades
      for (const i of [1, 101]) {
        house(t, i, 7, 25, 13, 22, '#a3533c', { mat: brick('#a3533c', 5), win: { ...win, du: 5, h: 7, dz: 11 }, roof: shingles('#5f5550'), rh: 8, door: '#e6e0d2' });
        block(t, i + 9, 11, 22, 4, 4, 14, { mat: clap(trim), cornice: trim });
        cupola(t, i + 11, 13, 36, 2.2, 6, '#8fa39a', 6);
      }
      for (const i of [26, 95]) block(t, i, 12, 0, 6, 6, 13, { mat: recess(b, 1, 5, 0, 10, 4, { back: '#5a4a40' }, 'round'), cornice: trim, top: '#5f5550' });
      const face = bands(windowed(b, 63, 36, win, 2), [[0, 2, '#b9b0a0'], [17.6, 18.8, trim], [34, 36, trim], [33.4, 34, shade(trim, 0.7)]]);
      wallY(t, 32, 22, 0, 63, 36, (u, z) => ((u < 1 || u > 62) && z % 5 < 4.3 ? trim : inlay(face, 29.3, 33.7, 0, 13, (a, v) => (a < 0.6 || a > 3.8 || v > 11 ? trim : planks('#4a5a50', 1)(a, v)))(u, z)));
      wallX(t, 95, 6, 0, 16, 36, bands(windowed(b, 16, 36, win, 4), [[0, 2, '#b9b0a0'], [34, 36, trim]]));
      gableX(t, 32, 6, 36, 63, 16, 11, shingles('#665b54', 2), b, 0.6);
      for (const i of [35, 88]) block(t, i, 12.5, 36, 4, 3, 17, { mat: b, cornice: trim });
      // the tower: brick to the eaves, then timber stages painted white, clock faces, steeple
      const tw = bands(inlay(b, 4, 9, 40, 56, (u, z) => (u < 0.5 || u > 4.5 || z > 14 || Math.abs(u - 2.5) < 0.2 || z % 4 < 0.5 ? trim : '#46525e'), 'round'), [[62, 64, trim], [36, 37.2, trim]]);
      block(t, 57, 8, 0, 13, 13, 64, { mat: tw, top: '#e6e0d2' });
      fence(t, 57, 21, 70, 21, 64, 3.5, trim, 1);
      fence(t, 70, 8, 70, 21, 64, 3.5, trim, 1);
      const clock = (m: Mat): Mat => (u, z) => {
        const r = hyp(u - 4.75, (z - 9) / 2.45);
        if (r < 2.6) return r > 2.2 ? '#3d4148' : (Math.abs(u - 4.75) < 0.16 && z > 9 && z < 13) || (Math.abs(z - 9) < 0.4 && u > 4.75 && u < 6.2) ? '#23262b' : r > 1.7 && (Math.atan2((z - 9) / 2.45, u - 4.75) * 1.91 + 12) % 1 < 0.25 ? '#23262b' : '#faf7ee';
        return m(u, z);
      };
      block(t, 58.7, 9.7, 64, 9.6, 9.6, 18, { mat: clock(clap(trim, 3)), cornice: trim, top: '#e6e0d2' });
      turned(t, 63.5, 14.5, 82, 17, () => 3.3, (az, z) => (z < 2 || z > 14 ? trim : Math.abs(((az * 8) % 1) - 0.5) < 0.24 && z < 12.5 ? '#4b5660' : trim), '#e6e0d2');
      cupola(t, 63.5, 14.5, 99, 3.4, 8, '#e6e0d2', 8);
      turned(t, 63.5, 14.5, 105, 9, () => 1.6, (az, z) => (z > 1.5 && z < 7 && (az * 8) % 1 < 0.4 ? '#4b5660' : trim), trim);
      turned(t, 63.5, 14.5, 114, 24, (z) => 1.9 * (1 - z / 25), trim);
      const q = t.q(63.5, 14.5, 138);
      finial(t.ctx, q.x, q.y + 1, 8);
      for (let k = 0; k < 9; k++) {
        const i = 6 + k * 14.4;
        if (Math.abs(i - 63) < 8) continue;
        const p = t.q(i, 25);
        tree(t.ctx, p.x, p.y, 8, pick(['#4a7a3a', '#5a8a48'], k));
      }
      // the pavilion: steel and glass on a granite base
      const glass: Mat = (u, z) => (z < 2.5 ? '#a8a298' : z > 23 ? '#dadcd8' : u % 4 < 0.3 || Math.abs(z - 13) < 0.4 ? '#6d777c' : (u * 0.8 + z * 0.35) % 7 < 1.6 ? '#c3d8de' : vn(u * 0.4, z * 0.1, 3) > 0.55 ? '#8fb0ba' : '#7a9ea9');
      wallY(t, 18, 58, 0, 66, 26, glass, 0.92);
      wallX(t, 84, 43, 0, 15, 26, (u, z) => (u > 1 && u < 14 && z > 2.5 && z < 22 ? '#4f5f66' : glass(u, z)));
      topOf(t, 17, 42, 26, 69, 17, seams('#c9cdc9', 3));
      wallY(t, 17, 59, 24, 69, 2.5, flat('#e6e7e2'));
      wallX(t, 86, 42, 24, 17, 2.5, flat('#e6e7e2'));
      // the bell in its own porch
      block(t, 90, 41, 0, 14, 19, 3, { mat: stone('#c9c2b2', 3), top: '#d9d2c2' });
      block(t, 96.4, 42, 3, 1.4, 1.4, 31, { mat: planks('#6a4a34', 1), top: '#8a6448' });
      const bell = (z: number) => 1.2 * (z < 1.4 ? 3.75 : z < 14 ? 2.35 + 1.3 * (1 - (z - 1.4) / 12.6) ** 2.4 : 2.35 * Math.sqrt(Math.max(0.05, 1 - ((z - 14) / 5) ** 2)));
      turned(t, 97, 50, 9, 18, bell, (az, z) => {
        const crack = 0.115 + Math.sin(z * 0.8) * 0.006;
        if (Math.abs(az - crack) < 0.014 && z < 11) return '#241a12';
        if (z > 12 && z < 13 || (z > 14.4 && z < 15)) return '#5d472e';
        if (z > 13 && z < 14.4) return Math.floor(az * 70) % 3 ? '#8a6c44' : '#5d472e';
        return z < 1.4 ? '#5d472e' : vn(az * 22, z * 0.4, 3) > 0.6 ? '#7f6646' : '#8d7049';
      });
      block(t, 96.4, 57.4, 3, 1.4, 1.4, 31, { mat: planks('#6a4a34', 1), top: '#8a6448' });
      block(t, 95.8, 41.6, 28, 2.6, 17.6, 5, { mat: planks('#5d3f2b', 1.2), top: '#7d5a40' });
      for (let k = 0; k < 22; k++) {
        const p = t.q(22 + k * 3.1, 63.5 + (k % 2) * 0.8);
        person(t.ctx, p.x, p.y, pick(CLOTH, k * 3 + 1), pick(SKIN, k));
      }
      fence(t, 20, 62, 88, 62, 0, 4, '#8d9296', 5);
      fence(t, 20, 66, 88, 66, 0, 4, '#8d9296', 5);
      for (let k = 0; k < 4; k++) {
        const p = t.q(16 + k * 32, 80);
        tree(t.ctx, p.x, p.y, 8, pick(['#4a7a3a', '#5a8a48'], k));
      }
    });
    const q = s.q(122, 48);
    usFlag(ctx, q.x, q.y, 34, f, 13);
    crowd(s, 10, 69, 96, 7, 10, 7, 0, f);
  }, 2, 2);
}

export function pikePlace(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const FL = 24;
    s.still((t) => {
      // Pike Place Market: the brick street, the long arcade heaped with fruit, fishmongers, the gum wall
      const br = cobbles('#a8604a', 3);
      const slab = paving('#b9b3a8', 3);
      ground(t, (i, j) => (j > 40 && j < 58 ? br(i, j) : slab(i, j)));
      const m = windowed(clap('#d8c9a6', 3), 114, 34, { du: 3.8, w: 2.6, h: 8, z0: FL - 1, dz: 40, frame: '#3f6a52', glass: '#4d5d68' });
      block(t, 4, 8, 0, 114, 20, 34, { mat: m, cornice: '#3f6a52', top: seams('#8f979a', 3) });
      block(t, 58, 4, 34, 40, 16, 20, { mat: plaster('#cdbd9a', 4), win: { du: 4, w: 2, h: 7, z0: 5, dz: 40, frame: '#3f6a52', glass: '#4d5d68' }, cornice: '#3f6a52', top: '#9a958c' });
      // stalls inside the open arcade, under the canopy
      wallY(t, 4, 28, 0, 114, FL - 2, (u, z) => (u % 9.5 < 0.7 ? '#e6dcc4' : z > 17 ? '#5d5046' : vn(u * 0.7, z * 0.3, 4) > 0.62 ? '#c98a4a' : vn(u * 1.3, z * 0.4, 8) > 0.6 ? '#7a5a44' : '#4d4038'));
      const fruit = ['#c8392f', '#e8902c', '#5f9a3a', '#e8c43a', '#7d3f7a', '#d8603a', '#8fb84a', '#f0e6d0'];
      for (let n = 0; n < 11; n++) {
        const i = 7 + n * 10.2;
        block(t, i, 29, 0, 8.4, 4, 5, { mat: planks('#8a6242', 1) });
        for (let r = 0; r < 4; r++) for (let k = 0; k < 16; k++) {
          const q = t.q(i + 0.4 + k * 0.5, 29.5 + r, 9 - r * 1.2);
          const c = pick(fruit, h2(Math.floor(k / 4), n, r));
          px(t.ctx, q.x - 0.75, q.y - 0.75, 1.5, 1.5, shade(c, 0.8));
          px(t.ctx, q.x - 0.25, q.y - 0.75, 1, 1, c);
        }
        const p = t.q(i + 5, 28.6);
        person(t.ctx, p.x, p.y - 2, pick(CLOTH, n + 3), pick(SKIN, n), '#e9e6de');
        const g = t.q(i + 1, 33.4, 9);
        px(t.ctx, g.x - 1, g.y - 3, 4, 2.5, '#f6f0dc');
        px(t.ctx, g.x - 0.5, g.y - 2.25, 2.5, 0.5, '#8a3a2c');
      }
      tex(t, [3, 28, FL + 3], [116, 0, 0], [0, 7.5, -5], 1.02, (u, z) => (z > 17 ? '#2f5a44' : u % 3 < 1.5 ? '#3f7a5a' : '#4a8a68'));
      for (let i = 4; i < 118; i += 9.5) {
        const q = t.q(i, 34.6);
        px(t.ctx, q.x - 0.5, q.y - FL + 2, 1.25, FL - 2, '#e6dcc4');
      }
      for (let k = 0; k < 12; k++) {
        const q = t.q(8 + k * 9.5, 33, 17);
        ell(t.ctx, q.x, q.y, 2.4, 1, '#3a4238');
        px(t.ctx, q.x - 1, q.y, 2, 1, '#ffe9a8');
      }
      // fish on crushed ice
      block(t, 70, 38, 0, 27, 7, 7, { mat: (u, z) => (z > 5 ? '#e8eef0' : u % 4 < 0.3 ? '#8fa3aa' : '#c9d6da'), top: (u, v) => (h2(Math.floor(u * 3), Math.floor(v * 3), 4) % 4 ? '#eaf2f5' : '#cfdfe6') });
      for (let k = 0; k < 39; k++) {
        const q = t.q(71 + (k % 13) * 2, 39 + ((k / 13) | 0) * 2, 7.5);
        const c = k % 13 < 5 ? '#e27a5c' : k % 13 < 9 ? '#9aaab4' : '#c8563f';
        poly(t.ctx, [[q.x - 2.4, q.y], [q.x, q.y - 1.3], [q.x + 2, q.y - 0.4], [q.x + 3, q.y - 1.3], [q.x + 3, q.y + 0.8], [q.x + 2, q.y], [q.x, q.y + 0.8]], c);
        px(t.ctx, q.x - 1.5, q.y - 0.5, 0.5, 0.5, '#20242a');
      }
      const mk = lettering(tr('BALIK', 'FRESH FISH'), 0.75, '#fdf6e0', '#2f6a94');
      wallY(t, 74, 45.2, 1, mk.len + 1, 4.4, (u, z) => mk.m(u - 0.5, z - 0.4) ?? '#2f6a94', 0.95);
      // the gum wall down Post Alley
      block(t, 4, 60, 0, 22, 22, 30, { mat: brick('#8d5f4c', 6), top: '#8a857c', matX: (u, z) => {
        const g = h2(Math.floor(u * 2.4), Math.floor(z * 0.9), 5);
        return z < 23 && vn(u * 0.5, z * 0.1, 3) > 0.28 && g % 4 ? pick(['#f088b4', '#f4d254', '#7fc68a', '#6fa4e0', '#ec7a72', '#f1efe6', '#b98ad0', '#6fcfc4'], g >> 4) : brick('#8d5f4c', 6)(u, z);
      }, win: { du: 7, w: 2.6, h: 8, z0: 14, dz: 40, frame: '#e0d4b8' }, winX: null });
      // Rachel the bronze piggy bank under the clock
      const pg = t.q(52, 38);
      furry(t.ctx, pg.x, pg.y, 'pig', [[-5, 8, 6.4], [2, 8, 6.6], [9, 9, 4.6, 2], [13, 8, 2, 4], [8, 14, 1.8, 3]], [[-9, 3, 5], [-4, 3, 4, 0.6], [3, 3, 5], [7, 3, 4, 0.6]], '#a57c46');
      car(t, 100, 50, '#3a6a52', { len: 9, bus: true });
      for (const i of [34, 66, 98]) lamp(t, i, 60, 18);
    });
    // the neon sign and the clock stand on the roof
    const Z = 34;
    const glow = f % 4 === 3 ? '#ff8a72' : '#ff4a36';
    for (const u of [10, 26, 42, 54]) {
      const q = s.q(u, 27, Z);
      px(ctx, q.x, q.y - 34, 0.75, 34, '#4a4f54');
    }
    const row = (str: string, i: number, z: number, k: number) => {
      const t = lettering(str, k, glow, null);
      wallY(s, i, 27.4, z, t.len, t.h, (u, v) => (t.m(u, v) ? '#6e1a14' : null), 1);
      wallY(s, i, 27.8, z, t.len, t.h, t.m, 1.2);
    };
    row('PUBLIC MARKET', 8, Z + 20, 1.75);
    row('CENTER', 20, Z + 8, 1.75);
    const c = s.q(59, 27.6, Z + 20);
    px(ctx, c.x - 0.5, c.y, 1, 20, '#4a4f54');
    ell(ctx, c.x, c.y - 2, 10, 10.5, '#6e1a14');
    ell(ctx, c.x, c.y - 2, 9.4, 9.8, glow);
    ell(ctx, c.x, c.y - 2, 8.4, 8.8, '#f7f3e4');
    for (let k = 0; k < 12; k++) px(ctx, c.x - 0.5 + Math.cos(k * 0.5236) * 7, c.y - 2.5 + Math.sin(k * 0.5236) * 7.3, 1, 1, '#2f3338');
    line(ctx, c.x, c.y - 2, c.x + 1.5, c.y - 8, '#23262b', 0.75);
    line(ctx, c.x, c.y - 2, c.x + 4, c.y, '#23262b', 1);
    row(tr('CIFTCI PAZARI', 'FARMERS MARKET'), 66, Z + 22, 1);
    // a salmon flies over the counter
    const a = s.q(72, 47);
    const b = s.q(94, 49);
    person(ctx, a.x, a.y, '#e8902c', '#e0ac69', '#e8902c');
    person(ctx, b.x, b.y, '#e8902c', '#c68642', '#2f3338');
    const t = (f % 4) / 3;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y - 9 + (b.y - a.y) * t - Math.sin(t * Math.PI) * 17;
    const tip = (t - 0.5) * 3;
    poly(ctx, [[x - 4, y - tip], [x, y - 2 - tip * 0.2], [x + 3.5, y - 0.5 + tip], [x + 6, y - 2.5 + tip], [x + 6, y + 2 + tip], [x + 3.5, y + 0.5 + tip], [x, y + 1.5]], '#d9735a');
    poly(ctx, [[x - 4, y - tip], [x, y + 0.5], [x + 3.5, y + 0.5 + tip], [x, y + 1.5]], '#f0c0a8');
    crowd(s, 28, 47, 92, 24, 30, 3, 0, f);
  }, 4, 3);
}

export function grandCentral(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    s.still((t) => {
      // the Main Concourse in cutaway: Caen stone, great arched windows, the zodiac on a turquoise vault
      const H = 156;
      const T = 112;
      const mar = paving('#dccfae', 6);
      ground(t, (i, j) => {
        const k = Math.abs((i % 12) - 6) + Math.abs((j % 12) - 6);
        return k < 1.6 ? '#b98a68' : mar(i, j);
      });
      const caen = stone('#d9c8a2', 6, 5, 3);
      const sky: Mat = (u, z) => {
        // gold stars joined into figures
        const cu = Math.floor(u / 3);
        const cz = Math.floor(z / 7);
        const hv = h2(cu, cz, 9);
        const su = cu * 3 + (hv % 20) / 10 + 0.5;
        const sz = cz * 7 + ((hv >> 6) % 50) / 10 + 1;
        const r = hyp(u - su, (z - sz) / 2.45);
        if (r < (hv % 5 === 0 ? 0.42 : 0.24)) return '#f6dc86';
        const wave = Math.abs(z - 22 - Math.sin(u * 0.11) * 9);
        if (wave < 0.4) return '#9fc4a0';
        const fig = Math.abs(z - 21 - Math.sin(u * 0.35) * 8 - Math.cos(u * 0.9) * 4);
        return fig < 0.35 && Math.floor(u / 9) % 2 ? '#c9b768' : vn(u * 0.1, z * 0.05, 3) > 0.5 ? '#3f8a80' : '#377d75';
      };
      const arch = (m: Mat, u0: number, w: number): Mat => recess(inlay(m, u0 - 1.3, u0 + w + 1.3, 26, T - 1, stone('#e6d8b4', 5, 1.4, 5), 'round'), u0, u0 + w, 30, T - 4, 1.6, {
        back: (u, z) => (u % 3.6 < 0.4 || z % 13 < 1 ? '#7d7a68' : (u * 0.7 + z * 0.1) % 6 < 2.2 ? '#fdf8e4' : '#e2ecec'), side: '#efe0ba', floor: '#d9c8a2', dark: 1,
      }, 'round');
      const cor = (m: Mat): Mat => bands(m, [[0, 4, '#8f7a5c'], [23, 25, '#efe2c0'], [22, 23, '#a89470'], [T, T + 3, '#efe2c0'], [T - 1.5, T, '#a89470'], [T + 3, T + 5, '#c9a850'], [H - 1.5, H, '#c9a850']]);
      const lower = (len: number): Mat => (u, z) => {
        if (z > T + 5) return sky(u, z - T - 5);
        // ticket windows and platform gates in bronze
        const x = u % 9;
        if (z > 4 && z < 18 && x > 1.4 && x < 7.4) return x < 1.9 || x > 6.9 || z > 16.4 ? '#8a6a38' : z < 7 ? '#a5885a' : (x * 2) % 1 < 0.2 ? '#b08c4c' : '#4a3c2c';
        return len > 0 && u % 28 < 1 && z < T ? '#e6d8b4' : caen(u, z);
      };
      let my = cor(lower(1));
      for (const u of [12, 50, 88]) my = arch(my, u, 24);
      let mx = cor(lower(1));
      mx = arch(mx, 9, 25);
      mx = arch(mx, 46, 25);
      wallX(t, 3, 3, 0, RB - 3, H, mx, 0.98);
      wallY(t, 3, 3, 0, RA - 3, H, my, 0.9);
      topOf(t, 0, 0, H, RA, 3, flat('#a89470'));
      topOf(t, 0, 3, H, 3, RB - 3, flat('#a89470'));
      wallX(t, RA, 0, 0, 3, H, caen);
      wallY(t, 0, RB, 0, 3, H, caen);
      // light falling through the windows
      for (const u of [15, 53, 91]) {
        const a = t.q(u, 3, 96);
        const b = t.q(u + 24, 3, 96);
        const c = t.q(u + 30, 40);
        const d = t.q(u + 4, 40);
        poly(t.ctx, [[a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y]], 'rgba(255,246,208,0.13)');
        poly(t.ctx, [[a.x + 9, a.y + 5], [b.x - 9, b.y - 5], [c.x - 8, c.y - 4], [d.x + 8, d.y + 4]], 'rgba(255,248,220,0.13)');
      }
      // hanging globes of bare bulbs
      for (const [i, j] of [[14, 30], [14, 62], [44, 10], [82, 10], [118, 10]]) {
        const q = t.q(i, j, 104);
        px(t.ctx, q.x, q.y - 34, 0.5, 34, '#a8904c');
        for (let k = 0; k < 5; k++) ell(t.ctx, q.x, q.y + 2 + k * 2, [2.5, 4.5, 5, 4, 2][k], 1.5, k % 2 ? '#d9b04c' : '#a5803a');
        for (let k = 0; k < 13; k++) px(t.ctx, q.x - 4.5 + (k % 5) * 2.2, q.y + 1 + Math.floor(k / 5) * 3.4, 1, 1, '#fff6cf');
      }
      // the flag
      const fq = t.q(76, 6, 122);
      for (let k = 0; k < 60; k++) for (let r = 0; r < 13; r++) px(t.ctx, fq.x - 26 + k / 2, fq.y - 13 + k / 4 + r * 1.35, 0.5, 1.5, k < 25 && r < 7 ? ((k + r * 3) % 6 === 0 ? '#e9ecf2' : '#2f3c6c') : r % 2 ? '#f1eee4' : '#b03a3a');
      // the grand staircase at the west end, balustraded
      const n = 12;
      for (let k = 0; k < n; k++) block(t, 3 + k * 1.7, 27, 0, 1.7, 30, 24 - k * 2, { mat: stone('#e0d0ac', 4, 3), top: '#f1e6ca', matX: flat(k % 2 ? '#e6d8b8' : '#d3c29c') });
      for (const j of [26, 41.4, 57]) for (let k = 0; k < n; k++) block(t, 3 + k * 1.7, j, 24 - k * 2, 1.7, 1, 5, { mat: flat('#d9c8a2'), top: '#f6ecd2' });
      // departures board
      const sg = lettering(tr('KALKIS', 'DEPARTURES'), 1, '#ffd98a', '#1f2226');
      wallY(t, 58, 3.6, 18, sg.len + 2, 9, (u, z) => sg.m(u - 1, z - 2) ?? '#1f2226', 1);
      // the information booth: marble, brass and the opal clock
      turned(t, 64, 46, 0, 11, () => 6.4, (az, z) => (z < 1.5 || z > 9.5 ? '#c9a45a' : (az * 12) % 1 < 0.1 ? '#a5803a' : z > 5 ? '#6d6a58' : '#e0d0ac'), '#b08c4c');
      turned(t, 64, 46, 11, 3, () => 5, '#b08c4c', '#8a6a38');
      turned(t, 64, 46, 13, 9, (z) => 1.6 - z * 0.06, '#d9b04c');
      const c = t.q(64, 46, 29);
      ell(t.ctx, c.x, c.y, 6.6, 6.6, '#a5803a');
      ell(t.ctx, c.x, c.y, 6, 6, '#d9b04c');
      for (const d of [-1, 1]) {
        ell(t.ctx, c.x + d * 2.9, c.y + 0.3, 2.7, 4.4, '#8a6a38');
        ell(t.ctx, c.x + d * 2.9, c.y + 0.3, 2.3, 4, '#fbf6e2');
        line(t.ctx, c.x + d * 2.9, c.y + 0.3, c.x + d * 2.9, c.y - 2.6, '#2b2a28', 0.5);
        line(t.ctx, c.x + d * 2.9, c.y + 0.3, c.x + d * 4, c.y + 1.4, '#2b2a28', 0.5);
      }
      finial(t.ctx, c.x, c.y - 6, 5);
    });
    crowd(s, 26, 9, 32, 70, 22, 9, 0, f);
    crowd(s, 73, 9, 50, 70, 32, 5, 0, f);
  }, 3, 3);
}

/** Limestone tower skin: unbroken piers, dark window strips and aluminium spandrels. */
const piers = (c: string, H: number, w = 1.5): Mat => {
  const lo = shade(c, 0.86);
  return (u, z) => (u % w < w * 0.52 || z > H - 5 || z < 6 ? (u % w < 0.2 ? lo : c) : z % 5 < 1.7 ? '#a39c8c' : '#4d5a66');
};
export function rockefeller(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const D = 9;
    const [ri, rj, ra, rb] = [52, 36, 48, 28];
    s.still((t) => {
      // Rockefeller Center: the slab of 30 Rock, Prometheus over the sunken rink, the tree, flags all round
      const slab = paving('#cbc4b6', 2.5);
      ground(t, (i, j) => (i > ri && i < ri + ra && j > rj && j < rj + rb ? null : slab(i, j)));
      ground(t, (i, j) => (h2(Math.floor(i * 1.6), Math.floor((i + j) * 0.8), 3) % 9 === 0 ? '#f8fcfe' : Math.abs(((i * 0.5 + j) % 6) - 3) < 0.12 ? '#c4dcea' : '#deedf5'), ri, rj, ri + ra - D / 2, rj + rb - D / 2, -D);
      wallY(t, ri, rj, -D, ra, D, bands(windowed(stone('#a8a090', 3, 3), ra, D, { du: 5, w: 3.6, h: 5, z0: 1, dz: 20, frame: '#c9a45a', glass: '#6b5a44' }), []), 0.8);
      wallX(t, ri, rj, -D, rb, D, stone('#b9b0a0', 3, 3));
      // the promenade corner beyond the sunken floor is hidden by its near kerb
      ground(t, (i, j) => (i > ri + ra - D / 2 || j > rj + rb - D / 2 ? (i < ri + ra && j < rj + rb ? null : slab(i, j)) : null));
      const lime = '#dcd2ba';
      const bl = (i: number, j: number, z: number, a: number, b: number, h: number, c = lime) => block(t, i, j, z, a, b, h, { mat: piers(c, h), top: '#b9b2a2' });
      bl(92, 3, 0, 30, 18, 86, '#d3c8b0');
      bl(96, 5, 86, 22, 13, 26, '#d3c8b0');
      bl(2, 28, 0, 18, 26, 66, '#d6ccb4');
      bl(5, 32, 66, 11, 17, 20, '#d6ccb4');
      bl(24, 5, 0, 50, 17, 62);
      bl(28, 6, 62, 42, 14, 62);
      bl(32, 7, 124, 34, 12, 50);
      bl(37, 8, 174, 24, 10, 32);
      wallY(t, 40, 22.1, 0, 16, 20, recess(stone('#cfc5ac', 3, 3), 2, 14, 0, 17, 2, { back: (u, z) => (u % 3 < 0.4 ? '#b08c4c' : z > 9 ? '#c9a45a' : '#4d4438'), side: '#dcd2ba' }), 0.9);
      const nb = lettering('30 ROCK', 0.75, '#e3b93c', '#4d4438');
      wallY(t, 43.5, 22.3, 13, nb.len + 0.6, 4, (u, z) => nb.m(u - 0.3, z) ?? null, 1.1);
      // Channel Gardens
      for (let k = 0; k < 3; k++) {
        block(t, 104, 40 + k * 8, 0, 18, 4, 2, { mat: flat('#b9b0a0'), top: (u, v) => (h2(Math.floor(u * 2), Math.floor(v * 2), k) % 3 ? '#5f8f4a' : pick(['#d9534a', '#f1ece0', '#e8c04a'], h2(Math.floor(u * 2), Math.floor(v), 7))) });
        for (let n = 0; n < 4; n++) {
          const q = t.q(106 + n * 4.6, 42 + k * 8, 2);
          // herald angels of gilded wire
          poly(t.ctx, [[q.x - 1.5, q.y], [q.x + 1.5, q.y], [q.x, q.y - 7]], '#f4efdc');
          ell(t.ctx, q.x, q.y - 7.5, 1, 1, '#f3dca0');
          line(t.ctx, q.x + 0.5, q.y - 6, q.x + 5, q.y - 8.5, '#e3b93c', 0.75);
          line(t.ctx, q.x, q.y - 5, q.x - 3.5, q.y - 9, '#f4efdc', 1);
        }
      }
      const q = t.q(47, 31);
      block(t, 44, 28, 0, 6, 6, 3, { mat: stone('#a8a090', 2) });
      pine(t.ctx, q.x, q.y - 2, 104, '#2a5638');
      // Prometheus, gilded bronze, on his mountain with the ring of the zodiac
      block(t, 64, 33, 0, 16, 3, 12, { mat: stone('#8f8676', 3, 3), top: '#7a7264' });
      const p = t.q(72, 35.6, 8);
      for (let a = 0; a < 6.283; a += 0.05) px(t.ctx, p.x - 0.5 + Math.cos(a) * 12, p.y - 10 + Math.sin(a) * 9, 1.25, 1.25, Math.sin(a) < 0 ? '#f0cc62' : '#b98a2c');
      furry(t.ctx, p.x, p.y, 'prometheus', [[-10, 16, 3], [-5, 17, 4], [2, 20, 5], [8, 24, 4.4], [12, 31, 3.4], [-15, 14, 2.4], [17, 30, 2], [21, 35, 2], [4, 14, 3]], [], '#dfae3c');
      px(t.ctx, p.x + 10, p.y - 21, 2, 3, '#ffb14a');
      crowd(t, 22, 68, 100, 14, 26, 4);
      crowd(t, 24, 26, 18, 32, 9, 8);
    });
    // lights on the tree twinkle, its crystal star shines
    const tq = s.q(47, 31, 2);
    for (let k = 0; k < 150; k++) {
      const y = 6 + (h2(k, 5) % 92);
      const w = (1 - y / 104) * 27;
      const x = ((h2(k, 6) % 200) / 100 - 1) * w;
      const c = pick(['#ffd95a', '#ff6a5a', '#6fc0ff', '#fff6da', '#7fe08a'], h2(k, 7));
      if ((k + f) % 4) px(ctx, tq.x + x, tq.y - y, 1, 1, c);
      if ((k + f) % 11 === 0) ell(ctx, tq.x + x + 0.5, tq.y - y + 0.5, 2, 2, 'rgba(255,236,170,0.35)');
    }
    for (let k = 0; k < 8; k++) line(ctx, tq.x, tq.y - 105, tq.x + Math.cos(k * 0.785) * (k % 2 ? 4 : 6.5), tq.y - 105 + Math.sin(k * 0.785) * (k % 2 ? 4 : 6.5), '#fff4c4', 0.75);
    ell(ctx, tq.x, tq.y - 105, 2, 2, '#ffffff');
    const L = layer();
    for (let k = 0; k < 15; k++) {
      // three rings of five: the loop ends with every skater in the next one's place
      const a = (k / 15) * Math.PI * 2 + (f % 4) * Math.PI * 0.1;
      const i = ri + ra / 2 - 2 + Math.cos(a) * (17 - (k % 3) * 4);
      const j = rj + rb / 2 - 2 + Math.sin(a) * (9 - (k % 3) * 2);
      L.add(i + j, () => {
        const q = s.q(i, j, -D);
        person(ctx, q.x, q.y, pick(CLOTH, k % 3), pick(SKIN, k % 3), k % 3 ? undefined : pick(CLOTH, 4));
        line(ctx, q.x - 1, q.y, q.x + 2, q.y + 0.5, '#8fa3b0', 0.5);
      });
    }
    L.run();
    const cols = [['#b5343c', '#f2efe8', '#b5343c'], ['#2f5fa0', '#f2efe8'], ['#3f8a4c', '#f2efe8', '#c9443c'], ['#e8c04a', '#2f5fa0', '#c9443c'], ['#23262b', '#c9443c', '#e8c04a'], ['#2f5fa0', '#e8c04a'], ['#f2efe8', '#c9443c']];
    for (let k = 0; k < 12; k++) {
      const q = s.q(ri + 2 + k * 4, rj + rb + 1);
      flag(ctx, q.x, q.y, 24, pick(cols, k), f + k, 6, 5);
    }
    for (let k = 0; k < 7; k++) {
      const q = s.q(ri + ra + 1, rj + 1 + k * 4);
      flag(ctx, q.x, q.y, 24, pick(cols, k + 3), f + k, 6, 5);
    }
  }, 4, 3);
}

export function spiralMuseum(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    s.still((t) => {
      // the Guggenheim: Wright's ribbon of gunite, each turn wider than the last, over the long street front
      const slab = paving('#cbc7bd', 2.5);
      const lawn = grass('#6a9a4c', 3);
      const road = asphalt();
      ground(t, (i, j) => (j > 57 && j < 69 ? (Math.abs(j - 63) < 0.25 && i % 6 < 3 ? '#e8c04a' : road(i, j)) : j >= 70 ? (Math.abs(j - 80 - Math.sin(i * 0.1) * 2) < 1.3 ? '#cbbf9f' : lawn(i, j)) : slab(i, j)));
      // the limestone annexe of 1992 and a brick apartment house
      const grid: Mat = (u, z) => (u % 5 < 0.35 || z % 9 < 0.7 ? '#b3a88e' : vn(u * 0.4, z * 0.1, 3) > 0.6 ? '#dfd5bc' : '#d8cdb2');
      block(t, 16, 4, 0, 42, 13, 112, { mat: grid, top: '#c0b598' });
      block(t, 96, 5, 0, 30, 20, 92, { mat: brick('#a9785c', 4), win: { du: 3.6, dz: 9.5, w: 1.6, h: 6, z0: 12, frame: '#e6dcc4', glass: '#46525e' }, cornice: '#d9ccb0', top: '#8f877a' });
      const W = '#f0ece2';
      const conc: Mat = (u, z) => (vn(u * 0.35, z * 0.06, 3) > 0.62 ? '#ebe7db' : W);
      const L = layer();
      L.add(60, () => {
        // the Monitor: small rotunda on a square foot
        block(t, 10, 28, 0, 28, 22, 20, { mat: conc, top: '#d9d4c8' });
        turned(t, 24, 38, 20, 34, (z) => (z % 17 > 12.6 ? 8 : 8.8 + (z > 17 ? 0.5 : 0)), (az, z) => (z % 17 > 12.6 ? ((az * 34) % 1 < 0.18 ? '#c9c4b8' : '#3f4a52') : conc(az * 55, z)), '#e3dfd4');
        cupola(t, 24, 38, 54, 5, 5, '#a9c0c8', 14);
      });
      L.add(110, () => {
        block(t, 38, 28, 0, 62, 24, 11, { mat: (u, z) => (z > 1.5 && z < 9 && (u < 26 || u > 40) ? (u % 3 < 0.3 ? '#d9d4c8' : '#46525a') : u >= 26 && u <= 40 && z < 9 ? ((u - 26) % 3.5 < 0.35 ? '#9a8a5c' : '#2f3a42') : conc(u, z)), top: '#d9d4c8' });
        // projecting slab with the name along the street
        const nm = lettering('THE SOLOMON R GUGGENHEIM MUSEUM', 0.75, '#4a4c50', null);
        block(t, 36, 27, 11, 66, 27, 7, { mat: (u, z) => nm.m(u - 3, z - 1.7) ?? conc(u, z), matX: conc, top: '#e3dfd4' });
        const n = 5;
        const bh = 15;
        turned(t, 75, 38, 18, n * bh, (z) => {
          const k = Math.floor(z / bh);
          const v = z - k * bh;
          const r = 8.6 + k * 1.05;
          return v > bh - 4 ? r - 0.9 : r + (v / (bh - 4)) * 0.65;
        }, (az, z) => {
          const k = Math.floor(z / bh);
          const v = z - k * bh;
          if (v > bh - 4) return (az * (30 + k * 3)) % 1 < 0.14 ? '#d9d4c8' : v > bh - 1.2 ? '#23292e' : '#46525a';
          return v < 0.6 ? '#c3beb0' : v > bh - 4.7 ? '#fbf8ef' : conc(az * (54 + k * 6), z);
        }, '#e3dfd4');
        // skylight: twelve-ribbed glass dome inside the parapet
        const q = t.q(75, 38, 18 + n * bh);
        ell(t.ctx, q.x, q.y, 34, 17, '#cfcabc');
        ell(t.ctx, q.x, q.y + 1, 31, 15, '#b9b4a6');
        cupola(t, 75, 38, 17 + n * bh, 7.4, 8, '#b4cdd6', 12);
      });
      L.run();
      block(t, 0, 69.4, 0, RA, 1, 4, { mat: rubble('#a39a8a', 1.2), top: '#b9b0a0' });
      for (let k = 0; k < 18; k++) {
        const q = t.q(3 + k * 7.2, 73 + (k % 3) * 3.4);
        tree(t.ctx, q.x, q.y, 8 + (k % 3), pick(['#4a7a3a', '#5a8a46', '#d9a43c', '#48803e'], h2(k, 3)));
      }
      const wag = t.q(44, 55);
      px(t.ctx, wag.x - 0.5, wag.y - 13, 1, 13, '#7a7f84');
      ell(t.ctx, wag.x, wag.y - 13, 8, 2, '#3f7fb5');
      ell(t.ctx, wag.x + 1, wag.y - 14, 5, 1.4, '#f4c94a');
      block(t, 42.6, 54, 0, 4, 2.4, 5, { mat: flat('#c9ccc8'), top: '#dfe1dc' });
    });
    // yellow cabs, one gap apart when the loop closes
    for (let k = 0; k < 6; k++) {
      const u = (((k >> 1) + (f % 4) / 4) * 40) % 120;
      car(s, k % 2 ? u : 119 - u, k % 2 ? 58.4 : 64.6, '#f0be2e');
    }
    crowd(s, 40, 54.6, 82, 2.2, 14, 3, 0, f);
    crowd(s, 4, 51, 32, 5, 5, 6, 0, f);
  }, 4, 3);
}

export function coney(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const shore = (j: number) => 105 + Math.sin(j * 0.12) * 1.6;
    ground(s, (i, j) => {
      const d = i - shore(j) + (f % 2) * 0.5;
      return d < 0 ? null : d < 1.2 || Math.abs(d - 4 - Math.sin(j * 0.3)) < 0.4 ? '#f2f7f6' : d < 5 ? water('#5fa6b8', f)(i, j) : water('#3f7f9e', f)(i, j);
    }, 100, 0, RA, RB);
    const track = s.once(() => {
      const t: [number, number, number][] = [];
      for (let k = 0; k <= 220; k++) {
        // out and back: lift hill, the great drop, then hills that die away on the return
        const u = k / 220;
        const out = u < 0.5;
        const v = out ? u * 2 : (1 - u) * 2;
        const bend = 1 - Math.min(1, Math.min(u, Math.abs(u - 0.5), 1 - u) * 24);
        const i = 32 + v * 40;
        const j = (out ? 9 : 20) + (Math.abs(u - 0.5) * 24 < 1 ? (out ? 1 : -1) * bend * 5.5 : 0);
        const z = u < 0.24 ? 8 + (u / 0.24) * 66 : u < 0.36 ? 9 + 65 * (0.5 + 0.5 * Math.cos(((u - 0.24) / 0.12) * Math.PI)) : 9 + (1 - (u - 0.36) / 0.64) * 50 * Math.sin((u - 0.36) * 14.7) ** 2;
        t.push([i, j, z]);
      }
      return t;
    });
    s.still((t) => {
      const c2 = t.ctx;
      // Coney Island: Parachute Jump, Cyclone, Wonder Wheel, boardwalk, beach
      const sd = sand('#ecd8a8', 3);
      const deck: Mat = (u, z) => planks('#a88560', 1, 3)(u + (Math.floor(z / 6) % 2) * 0.5, z * 3);
      const yard = asphalt('#a39d92');
      ground(t, (i, j) => (i > shore(j) ? null : i > shore(j) - 3 ? '#cdb888' : i > 83 ? sd(i, j) : i > 74 ? deck(j, i) : dist(i, j, 56, 14, 20, 12) < 1 ? grass('#7f9a56', 4)(i, j) : yard(i, j)));
      // the jump: 76 m of tapering steel, six ribs to a flower of arms
      const p = t.q(18, 10);
      const red = '#c23f33';
      const rw = (z: number) => 5 + 8 * (1 - z / 168) ** 1.6;
      for (let z = 0; z < 168; z += 0.5) {
        const w = rw(z);
        const u = (z % 11) / 11;
        for (const [a, b] of [[u, 0], [1 - u, 0]]) px(c2, p.x - w + a * 2 * w + b, p.y - z, 0.75, 0.75, '#8d2f28');
        px(c2, p.x - w, p.y - z, 1.25, 0.5, '#9a332b');
        px(c2, p.x - w * 0.15, p.y - z + w * 0.25, 1.25, 0.5, red);
        px(c2, p.x + w, p.y - z, 1.25, 0.5, '#e05a48');
        if (z % 11 === 0) px(c2, p.x - w, p.y - z, 2 * w, 0.75, red);
      }
      for (let k = 0; k < 24; k++) line(c2, p.x + Math.cos(k * 0.262) * 27, p.y - 172 + Math.sin(k * 0.262) * 11, p.x + Math.cos((k + 1) * 0.262) * 27, p.y - 172 + Math.sin((k + 1) * 0.262) * 11, red, 1);
      for (let k = 0; k < 12; k++) {
        const [x, y] = [p.x + Math.cos(k * 0.5236) * 27, p.y - 172 + Math.sin(k * 0.5236) * 11];
        line(c2, p.x, p.y - 166, x, y, '#a5382e', 0.75);
        line(c2, p.x, p.y - 180, x, y, red, 0.75);
        px(c2, x - 0.5, y, 1, 3, '#f0cc62');
      }
      turned(t, 18, 10, 0, 7, () => 6, windowed(flat('#e6dcc4'), 40, 7, { du: 2.4, w: 1.4, h: 4, z0: 1.5, frame: null }), '#b9b0a0');
      // the Cyclone's timber trestle: bents, ledgers and cross-bracing under every metre of track
      const L = layer();
      for (let k = 0; k < track.length; k += 2) {
        const [i, j, z] = track[k];
        L.add(i + j, () => {
          for (const o of [-1.3, 1.3]) {
            const b = t.q(i, j + o);
            px(c2, b.x - 0.25, b.y - z, 0.75, z, o < 0 ? '#cfc6b0' : '#f1ebdc');
          }
          const a = t.q(i, j - 1.3);
          const b = t.q(i, j + 1.3);
          for (let h = 4; h < z - 2; h += 8) {
            line(c2, a.x, a.y - h, b.x, b.y - h, '#d9d0bc', 0.5);
            line(c2, a.x, a.y - h, b.x, b.y - Math.min(z, h + 8), '#bfb59e', 0.5);
          }
        });
      }
      for (let k = 0; k + 4 < track.length; k += 2) {
        const [i0, j0, z0] = track[k];
        const [i1, j1, z1] = track[k + 2];
        if (Math.abs(i1 - i0) < 0.05) continue;
        L.add(i0 + j0 + 1.4, () => {
          for (let h = 4; h < Math.min(z0, z1); h += 8) {
            const a = t.q(i0, j0 + 1.3, h);
            const b = t.q(i1, j1 + 1.3, h);
            line(c2, a.x, a.y, b.x, b.y, '#e6dec8', 0.5);
            if ((k / 2 + h / 8) % 2 < 1 && h + 8 < Math.min(z0, z1)) line(c2, a.x, a.y, b.x, b.y - 8, '#cfc6b0', 0.5);
          }
        });
      }
      L.run();
      for (const o of [-0.9, 0.9]) for (let k = 0; k + 1 < track.length; k++) {
        const a = t.q(track[k][0], track[k][1] + o, track[k][2]);
        const b = t.q(track[k + 1][0], track[k + 1][1] + o, track[k + 1][2]);
        line(c2, a.x, a.y - 0.5, b.x, b.y - 0.5, o > 0 ? '#d8432f' : '#9c3226', 1);
      }
      const cy = lettering('CYCLONE', 1.5, '#fff2c0', null);
      for (const u of [1, 10]) {
        const q = t.q(48 + u, 25.6);
        px(c2, q.x, q.y - 26, 0.75, 26, '#8a8f94');
      }
      wallY(t, 47, 25.6, 17, cy.len + 2, 11, (u, v) => cy.m(u - 1, v - 1.8) ?? (v < 0.8 || v > 10.2 || u < 0.4 || u > cy.len + 1.6 ? '#f0cc62' : '#c23f33'), 1);
      // the fishing pier, bathers and umbrellas
      for (let i = 98; i < 127; i += 4) for (const j of [60, 66]) block(t, i, j, 0, 0.8, 0.8, 7, { mat: flat('#5d4a38') });
      wallY(t, 96, 66.8, 6, 32, 1.4, flat('#7d624a'));
      topOf(t, 96, 60, 7.4, 32, 6.8, (u, z) => deck(u, z));
      fence(t, 96, 60, 128, 60, 7.4, 3.5, '#a88560', 3);
      for (let k = 0; k < 15; k++) {
        const i = 87 + (h2(k, 1) % 13);
        const j = 3 + k * 5.4;
        if (j > 57 && j < 70) continue;
        const q = t.q(i, j);
        ell(c2, q.x - 4, q.y + 0.5, 6, 2.2, 'rgba(120,92,50,0.3)');
        px(c2, q.x + 2, q.y - 1, 5, 1.5, pick(CLOTH, k + 2));
        px(c2, q.x, q.y - 9, 0.5, 9, '#f1ece0');
        const c = pick(['#d9483c', '#f0c63c', '#3f7fb5', '#4e9a5c'], k);
        for (let a = 0; a < 8; a++) poly(c2, [[q.x, q.y - 12], [q.x + Math.cos(a * 0.785) * 6.5, q.y - 8.5 + Math.sin(a * 0.785) * 2.4], [q.x + Math.cos(a * 0.785 + 0.8) * 6.5, q.y - 8.5 + Math.sin(a * 0.785 + 0.8) * 2.4]], a % 2 ? c : '#f6f1e4');
      }
      for (let j = 4; j < RB; j += 11) lamp(t, 82, j, 17, '#3f5a50');
      // Nathan's on the corner, game booths with striped awnings
      block(t, 50, 55, 0, 22, 13, 17, { mat: (u, z) => (z > 4 && z < 11 && u % 5.5 > 0.7 ? ((u * 2) % 3 < 0.5 ? '#ffe9b0' : '#6d4a34') : z < 4 ? '#3f8a4c' : '#f6f1e4'), top: '#d8d2c4', cornice: '#3f8a4c' });
      const nt = lettering('NATHANS', 1.25, '#c8322a', '#f7d65a');
      wallY(t, 50, 68.3, 11.5, 22, 7, (u, z) => nt.m(u - (22 - nt.len) / 2, z - 0.4) ?? '#f7d65a', 1);
      wallX(t, 72.3, 55, 11.5, 13, 7, flat('#f7d65a'));
      for (let n = 0; n < 4; n++) {
        const i = 48 + n * 6;
        const c = pick(['#d9483c', '#3f7fb5', '#e8902c', '#8a5a9e'], n);
        block(t, i, 72, 0, 5.6, 7, 10, { mat: (u, z) => (z > 3 && z < 8 ? (h2(Math.floor(u * 2), Math.floor(z), n) % 2 ? pick(CLOTH, h2(Math.floor(u * 2), Math.floor(z), 4)) : '#4a3a34') : c), top: shade(c, 0.9) });
        tex(t, [i, 79, 11], [5.6, 0, 0], [0, 2, -3], 1, (u) => (u % 1.4 < 0.7 ? c : '#f6f1e4'));
      }
    });
    // the Wonder Wheel stands across the park: two rims, red and blue swinging cars
    const [wi, wj, R, hz] = [25, 58, 18, 56];
    const on = (a: number, r: number, j = wj) => s.q(wi + Math.cos(a) * r, j, hz + Math.sin(a) * r * 2.45);
    const hub = on(0, 0);
    for (const j of [wj - 2, wj + 2]) for (const d of [-9, 9]) {
      const b = s.q(wi + d, j);
      line(ctx, b.x, b.y, hub.x, hub.y, j > wj ? '#e6e8e6' : '#a9b0b2', 1.5);
    }
    for (const [j, c] of [[wj - 1, '#a9b3b8'], [wj + 1, '#f1f3f1']] as [number, string][]) for (const r of [R, R * 0.93, R * 0.55]) for (let k = 0; k < 64; k++) {
      const a = on((k / 64) * 6.283, r, j);
      const b = on(((k + 1) / 64) * 6.283, r, j);
      line(ctx, a.x, a.y, b.x, b.y, c, r === R ? 1 : 0.5);
    }
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * 6.283 + f * 0.0654;
      const e = on(a, R, wj + 1);
      line(ctx, hub.x, hub.y, e.x, e.y, k % 2 ? '#cfd5d6' : '#8f9a9e', 0.5);
      const m = on(a, k % 3 ? R * 0.8 : R, wj + 1.4);
      const c = pick(['#d9483c', '#3f7fb5', '#3f7fb5'], k);
      px(ctx, m.x - 2, m.y, 4, 4, shade(c, 0.8));
      px(ctx, m.x - 0.5, m.y, 2.5, 4, c);
      px(ctx, m.x - 1.5, m.y + 0.75, 3, 1.25, '#f6f1e4');
    }
    ell(ctx, hub.x, hub.y, 2.5, 2.5, '#d9483c');
    const ww = lettering('WONDER WHEEL', 1, '#e8402f', null);
    wallY(s, wi - ww.len / 2, wj + 1.8, hz - 14, ww.len, ww.h, ww.m, 1);
    // three trains a third of the track apart
    for (let c = 0; c < 12; c++) {
      const k = Math.round(30 + (c >> 2) * 70 + (f % 4) * 17.5 + (c & 3) * 2) % 210;
      const q = s.q(...track[k]);
      px(ctx, q.x - 2, q.y - 4, 4.5, 3, '#2f6fae');
      px(ctx, q.x - 2, q.y - 4, 4.5, 0.75, '#f0cc62');
      px(ctx, q.x - 1, q.y - 6, 1, 2, pick(SKIN, c & 3));
      px(ctx, q.x + 0.75, q.y - 6, 1, 2, pick(SKIN, (c & 3) + 1));
    }
    crowd(s, 75, 3, 6.5, 78, 15, 3, 0, f);
    crowd(s, 86, 4, 15, 52, 12, 6, 0, f);
    crowd(s, 102, 61, 24, 5, 6, 5, 7.4);
  }, 4, 3);
}

export function griffith(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const Z = 44;
    const G = s.once(() => relief((i, j) => {
      // Mount Hollywood behind, the observatory's shelf, canyons falling to the basin
      const n = fbm(i * 0.09, j * 0.09, 4);
      const back = 104 * clamp(1 - hyp((i - 14) / 48, (j - 0) / 22)) ** 0.85 * (0.75 + n * 0.5);
      const e = Math.min((74 - i) / 1.1, 60 - j) + (n - 0.5) * 15;
      return Math.max(back + (e > 0 && back > 2 ? Z * 0.7 : 0), Z * ramp(-13, 0.5, e));
    }));
    s.still((t) => {
      const scrub = ['#8d8a55', '#a39c66', '#6f7a48', '#b8a878'];
      const st = strata(['#b39a72', '#a58c66', '#c0a880'], 9);
      const street = asphalt('#8a8a88');
      const lot = earth('#bdb3a0', 5);
      const lawn = grass('#7fa552', 3);
      land(t, G, (i, j, z, k) => {
        if (z < 1) return i % 9 < 1.4 || j % 9 < 1.4 ? street(i, j) : lot(i, j);
        if (z > Z - 2 && z < Z + 1.5 && k < 0.5) return dist(i, j, 40, 46, 10, 8) < 1 || (j > 22 && j < 34) ? lawn(i, j) : paving('#d3cab6', 2)(i, j);
        return k > 1.6 ? st(i, j, z, k) : scrub[(fbm(i * 0.4, j * 0.4, 6, 3) * 4) | 0];
      });
      const L = layer();
      for (let k = 0; k < 170; k++) {
        const i = (h2(k, 1) % 500) / 4;
        const j = (h2(k, 2) % 332) / 4;
        const z = G.h(i, j);
        if (z < 4 || (z > Z - 3 && z < Z + 2) || !G.see(i, j)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, z);
          k % 5 ? bush(t.ctx, q.x, q.y, 2.5 + (k % 3), pick(['#6d7a45', '#7f8a4e', '#5d6e3e'], k)) : tree(t.ctx, q.x, q.y, 4, '#566f3c');
        });
      }
      // the Los Angeles grid with downtown on the horizon
      for (let a = 0; a < 15; a++) for (let b = 0; b < 10; b++) {
        const i = a * 9 + 1.6;
        const j = b * 9 + 1.6;
        if (G.h(i, j) > 0.5 || G.h(i + 7, j + 7) > 0.5 || G.h(i, j + 7) > 0.5 || i > 121 || j > 77) continue;
        const hv = h2(a, b, 5);
        const tall = i > 98 && j < 36;
        L.add(i + j + 7, () => {
          if (tall) {
            const h = 34 + (hv % 58);
            const c = pick(['#a9bac6', '#d3c8b2', '#8fa3b4', '#c9b8a0'], hv >> 6);
            block(t, i, j, 0, 6.4, 6.4, h, { mat: hv % 2 ? piers(c, h, 1.2) : (u, z) => (u % 1.2 < 0.25 || z % 4 < 0.8 ? shade(c, 1.1) : shade(c, 0.66)), top: shade(c, 0.9) });
            if (hv % 3 === 0) block(t, i + 1.4, j + 1.4, h, 3.6, 3.6, 13, { mat: piers(c, 13, 1.2), top: shade(c, 0.9) });
          } else for (let n = 0; n < 4; n++) {
            const flatRoof = h2(n, a, b + 7) % 5 < 2;
            const x = i + (n % 2) * 3.5;
            const y = j + (n >> 1) * 3.5;
            const q = t.q(x + 3, y + 3);
            if (h2(a * 2 + n, b, 8) % 5 === 0) palm(t.ctx, q.x, q.y, 13, 1, '#5a8a44', 0.55);
            else house(t, x, y, 2.9, 2.7, 5, pick(['#ece0c8', '#e0c9a8', '#d8d6cc', '#dcb89a'], h2(n, a, b)), { win: { du: 1.4, w: 0.6, h: 2, z0: 1.6, frame: null }, roof: flatRoof ? null : shingles(pick(['#a8664a', '#8d8478', '#b57a56', '#9a9088'], h2(n, b, a))), rh: 2.4 });
          }
        });
      }
      L.run();
      // the sign
      const hw = lettering('HOLLYWOOD', 2, '#f8f6ee', null);
      for (let u = 1; u < hw.len; u += 4) {
        const q = t.q(3 + u, 11, G.h(3 + u, 11) - 2);
        px(t.ctx, q.x, q.y - 8, 0.5, 8, '#7a6e58');
      }
      wallY(t, 3, 11, G.h(18, 11) - 1, hw.len, hw.h, hw.m, 1);
      // the observatory: white concrete, copper dome over the planetarium, telescope domes on the wings
      const W = '#f3efe4';
      const con = plaster(W, 4);
      const win = { du: 3.4, w: 1.2, h: 7.5, z0: 4, dz: 40, frame: null, glass: '#5b5a4c' };
      block(t, 10, 20, Z, 48, 12, 17, { mat: con, win, cornice: '#fbf8ef', top: '#d9d4c4' });
      for (const i of [9, 50]) {
        block(t, i, 18.5, Z, 10, 15, 21, { mat: con, win, cornice: '#fbf8ef', top: '#d9d4c4' });
        turned(t, i + 5, 26, Z + 21, 5, () => 3.9, con as (a: number, z: number) => string | null, '#d9d4c4');
        cupola(t, i + 5, 26, Z + 26, 3.8, 10, '#5c7468', 10);
        const q = t.q(i + 5, 26, Z + 26);
        poly(t.ctx, [[q.x + 2, q.y + 3], [q.x + 4.5, q.y + 2], [q.x + 1.5, q.y - 9], [q.x, q.y - 9]], '#2f3f3a');
      }
      block(t, 25, 17, Z, 18, 18, 23, { mat: inlay(windowed(con, 18, 23, { ...win, h: 12 }), 6.6, 11.4, 0, 15, (u, z) => (u < 0.5 || u > 4.3 ? '#b08c4c' : z > 11 ? '#c9a45a' : '#5a4a34')), cornice: '#fbf8ef', top: '#d9d4c4' });
      turned(t, 34, 26, Z + 23, 7, () => 8.2, (az, z) => (z > 1.5 && z < 5 && (az * 40) % 1 < 0.6 ? '#a39c86' : con(az * 50, z)), '#d9d4c4');
      cupola(t, 34, 26, Z + 30, 8, 21, '#5c7468', 28);
      // the Astronomers Monument on the lawn
      const q = t.q(40, 46, Z);
      turned(t, 40, 46, Z, 4, () => 2.6, '#e6e1d4', '#f3efe4');
      taper(t, 39, 45, Z + 4, 2, 2, 22, 0.5, plaster('#ece7da', 2), '#ece7da');
      for (const d of [-3, 0, 3]) px(t.ctx, q.x + d - 0.75, q.y - 11 + Math.abs(d) * -0.4, 1.5, 7, d ? '#d3cdbd' : '#f6f3ea');
      fence(t, 12, 53, 60, 53, Z, 4, '#8a8478', 2);
      const v = t.q(56, 50, Z);
      px(t.ctx, v.x, v.y - 7, 1, 7, '#4a5056');
      poly(t.ctx, [[v.x - 2.5, v.y - 7], [v.x + 3, v.y - 9.5], [v.x + 3.5, v.y - 8], [v.x - 2, v.y - 5.5]], '#6f7a82');
    });
    crowd(s, 14, 37, 46, 14, 18, 5, Z, f);
  }, 2, 2);
}

export function fallingwater(): LandmarkSprite {
  return scene((s) => {
    const { f } = s;
    const U = 20;
    const mid = (i: number) => 55 + Math.sin(i * 0.06) * 5;
    const G = s.once(() => relief((i, j) => {
      const n = fbm(i * 0.08, j * 0.08, 4);
      const st = Math.abs(j - mid(i));
      const w = 9 + (n - 0.5) * 5;
      const bank = (14 + n * 12) * ramp(w - 1, w + 7, st) + 34 * ramp(34, 6, j) * ramp(110, 60, i) + (j > mid(i) ? 0 : 6);
      const base = i < 78 ? U : i < 92 ? 7 : 0;
      return base + (st < w - 1 ? 0 : Math.floor(bank / 5) * 4 + bank * 0.2);
    }));
    const w = water('#5a8088', f, 0.8);
    s.still((t) => {
      // Bear Run: thick sandstone ledges, laurel, oaks turning
      const st = strata(['#93846c', '#a59478', '#7f725e', '#b3a286'], 4.5);
      const moss = grass('#6d8a46', 3);
      const leaf = earth('#8d7046', 4);
      land(t, G, (i, j, z, k) => (Math.abs(j - mid(i)) < 7.4 && k < 0.8 ? '#5a8088' : k > 0.7 ? st(i, j, z, k) : fbm(i * 0.15, j * 0.15, 8) > 0.5 ? leaf(i, j) : moss(i, j)));
      const L = layer();
      for (let k = 0; k < 96; k++) {
        const i = (h2(k, 1) % 504) / 4;
        const j = k < 60 ? (h2(k, 2) % 26) : 22 + (h2(k, 2) % 60);
        const o = Math.abs(j - mid(i));
        if (o < 11 || (i > 30 && i < 100 && j > 20 && j < 70) || (j > 66 && i > 40 && i < 118 && k % 3)) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          tree(t.ctx, q.x, q.y, 9 + (h2(k, 3) % 5), pick(['#5a8040', '#6d8f48', '#c98a3a', '#4a7038', '#b8642f'], h2(k, 4)), k % 3 ? 'round' : 'tall');
        });
      }
      L.run();
    });
    tide(s, (i, j) => (Math.abs(j - mid(i)) < 7.6 && G.h(i, j) < U + 1 ? 0 : NaN), (_, i, j) => w(i, j), 0, 44, 77.5, 68, U);
    for (const [i, z, h, seed] of [[77.6, 7, U - 7, 1], [91.6, 0, 7, 2]]) {
      const j0 = mid(i) - 7.6;
      wallX(s, i, j0, z, 15, h, falls(f, seed, '#d3e6ea'), 1.05);
      const q = s.q(i + 1, j0 + 7.5, z);
      foam(s.ctx, q.x, q.y + 1, 15, f, 18);
    }
    tide(s, (i, j) => (Math.abs(j - mid(i)) < 7.6 ? 0 : NaN), (_, i, j) => w(i, j), 78.5, 44, 91.5, 68, 7);
    tide(s, (i, j) => (Math.abs(j - mid(i)) < 8 + (i - 92) * 0.12 ? 0 : NaN), (_, i, j) => w(i, j), 92.5, 40, RA, 72);
    s.still((t) => {
      // the house: a stone mast, ochre concrete trays reaching over the water, Cherokee-red window bands
      const st = stone('#a59476', 1.8, 2.6, 5);
      const cream = '#e9d3a4';
      const glass: Mat = (u, z) => (u % 2.2 < 0.3 || z % 5 < 0.5 ? '#a13e28' : (u * 0.9 + z * 0.4) % 5 < 1 ? '#a9bfc0' : '#3f4c4e');
      const tray = (i: number, j: number, z: number, a: number, b: number, h = 7) => {
        const m = plaster(cream, i | 0);
        block(t, i, j, z, a, b, h, { mat: (u, v) => (v < 0.7 || v > h - 0.7 ? shade(cream, v < 1 ? 0.84 : 1.08) : m(u, v)), top: (u, v) => (u < 0.7 || v < 0.7 || u > a - 0.7 || v > b - 0.7 ? '#f6e4ba' : u > a - 3 || v > b - 3 ? '#8f8470' : (u % 3 < 0.25 || v % 2 < 0.2 ? '#a0937c' : '#b8ab92')) });
      };
      // ground floor under the first terrace
      block(t, 48, 32, U, 14, 14, 12, { mat: st });
      block(t, 60, 36, U, 9, 4, 12, { mat: st });
      block(t, 60, 46, U, 2.4, 6, 12, { mat: st });
      tray(48, 30, U + 12, 34, 32, 7);
      // main living room, glazed on both open sides
      wallY(t, 48, 53, U + 19, 26, 11, glass, 0.92);
      wallX(t, 74, 32, U + 19, 21, 11, glass);
      block(t, 40, 28, U, 9, 11, 78, { mat: st, top: '#8a7a60' });
      block(t, 46, 37, U + 19, 5, 9, 11, { mat: st });
      // the upper terrace crosses the lower one and flies out over the falls
      tray(47, 34, U + 30, 44, 17, 7);
      wallY(t, 50, 45, U + 37, 17, 11, glass, 0.92);
      wallX(t, 67, 32, U + 37, 13, 11, glass);
      tray(45, 28, U + 48, 25, 19, 6);
      block(t, 49, 26, U + 54, 11, 12, 10, { mat: glass, matX: glass });
      block(t, 47, 24, U + 64, 16, 16, 3, { mat: flat(cream), top: '#d8c294' });
      block(t, 40, 28, U + 60, 9, 11, 24, { mat: st, top: '#8a7a60' });
      // corner window running unbroken up the mast
      wallX(t, 49, 31, U + 57, 3, 22, glass);
      // the hanging stair to the stream
      for (let k = 0; k < 8; k++) block(t, 79 - k * 0.2, 57 + k * 0.7, U + 11 - k * 1.7, 4, 0.8, 0.8, { mat: flat('#d8c294') });
      for (const [i, j] of [[78, 34], [84, 36], [52, 60]]) {
        const q = t.q(i, j, U + (j === 60 ? 19 : 37));
        bush(t.ctx, q.x, q.y, 2.5, '#5f8a44');
      }
      const L = layer();
      for (let k = 0; k < 20; k++) {
        const i = 80 + (h2(k, 9) % 46);
        const j = mid(i) + (k % 2 ? 1 : -1) * (6.5 + (h2(k, 8) % 6));
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          rock(t.ctx, q.x, q.y, 3 + (k % 4), 3 + (k % 3), pick(['#93866f', '#a59880', '#7f7460'], k));
        });
      }
      for (const k of [3, 7, 11, 16, 21]) L.add(140 + k, () => {
        const q = t.q(20 + k * 4.4, 78, G.h(20 + k * 4.4, 78));
        tree(t.ctx, q.x, q.y, 8, pick(['#5a8040', '#c98a3a', '#6d8f48'], k));
      });
      L.run();
      crowd(t, 106, 71, 18, 9, 5, 8, (i, j) => G.h(i, j));
      const p = t.q(70, 49, U + 33);
      person(t.ctx, p.x, p.y, '#3c4a5c');
    });
  }, 3, 4);
}

export function keyWest(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    ground(s, (i, j) => (i > 103 ? (i < 112 + Math.sin(j * 0.2) * 2 ? water('#4fc0bf', f)(i, j) : water('#2f98b4', f)(i, j)) : null), 103, 0, RA, RB);
    s.still((t) => {
      // Key West: conch houses with tin roofs and gingerbread porches, the Southernmost Point buoy, loose chickens
      const lawn = grass('#7aa64c', 3);
      const road = asphalt('#6d7076');
      const walk = paving('#d9d2c2', 2.5);
      ground(t, (i, j) => (i > 103 ? null : i > 101 ? '#b9b2a4' : i > 82 ? paving('#cdc4b0', 3)(i, j) : j > 39 && j < 49 ? (Math.abs(j - 44) < 0.25 && i % 6 < 3 ? '#e8c04a' : road(i, j)) : (j > 36.5 && j <= 39) || (j >= 49 && j < 51.5) ? walk(i, j) : lawn(i, j)));
      wallX(t, 103, 0, 0, RB, 3, stone('#c9c0ae', 3, 3));
      const pastel = ['#f0b8bf', '#b5dcc8', '#f4e39a', '#b8d3ea', '#f3c9a2'];
      const shut = ['#3f7a6a', '#c0566a', '#4f7fb0', '#f4f1e6', '#5f8f4a'];
      const conch = (i: number, j: number, n: number) => {
        const c = pick(pastel, n);
        const trim = '#fbf9f1';
        house(t, i, j, 13, 13, 24, c, { mat: clap(c, n), win: { du: 4.3, dz: 12, w: 1.5, h: 7, z0: 3, frame: trim, shut: pick(shut, n) }, roof: seams('#c3cacc', 1.6), rh: 9, ridge: 'y', door: pick(shut, n) });
        // two-storey porch: posts, rail, brackets
        for (const z of [1, 12.5]) {
          block(t, i, j + 13, z - 1, 13, 3.6, 1.2, { mat: flat(trim), top: '#d8cfba' });
          for (let k = 0; k < 5; k++) {
            const q = t.q(i + 0.4 + k * 3.05, j + 16.4, z);
            px(t.ctx, q.x - 0.25, q.y - 11, 0.75, 11, trim);
            px(t.ctx, q.x - 1.25, q.y - 11, 2.75, 1, trim);
            px(t.ctx, q.x - 0.75, q.y - 10, 1.75, 0.75, trim);
          }
          wallY(t, i, j + 16.5, z + 0.4, 13, 3.4, (u, v) => (v > 2.8 || u % 0.7 < 0.3 ? trim : null), 0.95);
        }
        tex(t, [i - 0.5, j + 13, 27], [14, 0, 0], [0, 4.4, -3.2], 1.02, seams('#c3cacc', 1.6));
        fence(t, i - 1, j + 19.5, i + 14, j + 19.5, 0, 3.6, '#fbf9f1', 0.9);
      };
      const L = layer();
      for (let n = 0; n < 5; n++) L.add(n * 16 + 20, () => conch(3 + n * 16, 5, n));
      for (const [n, i, j] of [[0, 4, 56], [1, 42, 58]]) L.add(i + j + 12, () => conch(i, j, n + 5));
      for (let k = 0; k < 12; k++) {
        const i = 1.4 + k * 8;
        const j = k % 2 ? 33 : 54;
        L.add(i + j, () => {
          const q = t.q(i, j);
          palm(t.ctx, q.x, q.y, 25 + (h2(k, 3) % 9), k % 3 ? 4 : -4, '#4b9244');
        });
      }
      for (let k = 0; k < 13; k++) {
        const i = 22 + (h2(k, 4) % 58);
        const j = 56 + (h2(k, 5) % 24);
        if (i > 38 && i < 58 && j > 54) continue;
        L.add(i + j, () => {
          const q = t.q(i, j);
          k % 3 ? bush(t.ctx, q.x, q.y, 4, pick(['#d94a86', '#e2623a', '#5a9a48', '#c93a5a'], k)) : tree(t.ctx, q.x, q.y, 6, '#3f8a48', 'flat');
        });
      }
      L.run();
      // the buoy: 3.7 m of painted concrete
      const [bi, bj] = [94, 50];
      turned(t, bi, bj, 0, 2.5, () => 7.6, '#b9b2a4', '#cbc4b4');
      const wrap = (str: string, k: number, c: string) => {
        const m = lettering(str, k, c, null, true);
        return (az: number, z: number) => m.m((az - 0.125) * 36 + m.len / 2, z);
      };
      const rows: [((az: number, z: number) => string | null), number][] = [[wrap('THE', 0.75, '#23262b'), 33], [wrap('CONCH', 0.75, '#23262b'), 28.6], [wrap('90 MILES', 0.75, '#f6f3e8'), 22], [wrap('SOUTHERNMOST', 0.75, '#23262b'), 15.8], [wrap('POINT', 0.75, '#23262b'), 11.4], [wrap('USA', 1, '#f6f3e8'), 4]];
      turned(t, bi, bj, 2.5, 48, (z) => (z < 42 ? 5.7 - Math.abs(z - 20) * 0.012 : 5.4 * Math.sqrt(Math.max(0.02, 1 - ((z - 42) / 6.4) ** 2))), (az, z) => {
        for (const [m, z0] of rows) {
          const v = m(az, z - z0);
          if (v && z >= z0) return v;
        }
        return z < 2 ? '#23262b' : z < 10 ? '#c33a30' : z < 21 ? '#f3efe2' : z < 27 ? '#c33a30' : z < 39 ? '#f0c63c' : z < 42 ? '#c33a30' : '#2f3338';
      });
      for (let k = 0; k < 10; k++) {
        const q = t.q(84 - k * 2.6, 52.4 + (k % 2) * 0.8);
        person(t.ctx, q.x, q.y, pick(CLOTH, k + 2), pick(SKIN, k));
      }
      for (const j of [8, 24, 68]) lamp(t, 100, j, 18, '#3f4a50');
      crowd(t, 85, 6, 15, 32, 7, 4);
    });
    for (let k = 0; k < 7; k++) {
      const q = s.q(18 + (h2(k, 4) % 62) + (f % 2) * (k % 2 ? 1 : -1), 50 + (h2(k, 5) % 4));
      beast(ctx, q.x, q.y, 'chicken', k % 2 ? 1 : -1);
    }
    boat(s, 110, 18 + (f % 2) * 0.4, 11, 4, '#f4f1e8', { h: 3 });
    const m = s.q(114, 20 + (f % 2) * 0.4, 3);
    px(ctx, m.x, m.y - 26, 0.75, 26, '#c9b898');
    poly(ctx, [[m.x + 1.5, m.y - 25], [m.x + 1.5, m.y - 4], [m.x + 12, m.y + 1]], '#fbf9f1');
    poly(ctx, [[m.x - 1, m.y - 23], [m.x - 1, m.y - 5], [m.x - 8, m.y - 6]], '#d9d6cc');
    crowd(s, 85, 60, 15, 20, 7, 6, 0, f);
  }, 2, 2);
}

export function peggys(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const cove = (i: number, j: number) => Math.min((dist(i, j, 34, 78, 27, 15) - 1) * 14, 104 + Math.sin(j * 0.14) * 5 + (vn(j * 0.2, 1, 3) - 0.5) * 6 - i);
    const G = s.once(() => relief((i, j) => {
      const d = cove(i, j);
      if (d < 0) return 0;
      // whaleback granite scoured by ice
      const n = fbm(i * 0.07 + j * 0.02, j * 0.07, 6, 3);
      const hump = 20 * Math.exp(-(((i - 80) / 17) ** 2) - ((j - 36) / 17) ** 2);
      const g = ramp(40, 60, i + (vn(j * 0.1, 3) - 0.5) * 12);
      return ramp(0, 6, d) * (1.5 + g * (Math.round(n * 7) * 2.6 + hump) + (1 - g) * n * 5);
    }));
    tide(s, (i, j) => (cove(i, j) > 0.8 ? NaN : cove(i, j)), (d, i, j) => {
      return d > -0.8 + (f % 2) * 0.8 && i > 70 ? '#eef5f6' : i > 70 && vn(i * 0.5 - f * 0.4, j * 0.22, 5) * (0.8 + 0.2 * vn(i * 2, j * 2, 6)) > 0.83 ? '#dcebee' : water(i > 70 ? '#33627c' : '#3f7186', f)(i, j);
    });
    s.still((t) => {
      const gran = ['#a59f94', '#b5afa3', '#c4beb2', '#cfc9bd'];
      const turf = grass('#87994f', 3);
      const road = asphalt('#7d7f82');
      land(t, G, (i, j, z, st) => {
        const d = cove(i, j);
        if (d < 0.2) return null;
        const g = i + (vn(j * 0.1, 3) - 0.5) * 12;
        if (d < 2.2) return i > 70 ? '#4d4a45' : '#7a746a';
        if (g < 48) return Math.abs(j - 40 - Math.sin(i * 0.1) * 2) < 2 ? road(i, j) : turf(i, j);
        // joints, lichen and rusty seams
        if (Math.abs(vn(i * 0.12, j * 0.3, 7) - 0.5) < 0.014 || Math.abs(vn(i * 0.3, j * 0.1, 8) - 0.5) < 0.012) return '#7f796f';
        if (st < 0.25 && fbm(i * 0.13, j * 0.13, 9) > 0.66) return turf(i, j);
        return gran[(fbm(i * 0.35, j * 0.35 + z * 0.05, 4, 3) * 4) | 0];
      });
      for (let k = 0; k < 24; k++) {
        const i = 52 + (h2(k, 1) % 48);
        const j = 3 + (h2(k, 2) % 76);
        if (dist(i, j, 80, 36, 14, 14) < 1 || cove(i, j) < 4) continue;
        const q = t.q(i, j, G.h(i, j));
        rock(t.ctx, q.x, q.y, 3 + (k % 5), 3 + (k % 4), pick(gran, k));
      }
      // the light: a white octagon of 1915 with its red iron lantern
      const [li, lj] = [80, 36];
      const Z = G.h(li, lj) - 1;
      turned(t, li, lj, Z, 4, () => 5, '#c9c4b8', '#d8d3c8');
      turned(t, li, lj, Z + 3, 56, (z) => 3.8 - (z / 56) * 1.35 + (z > 52 ? (z - 52) * 0.3 : 0), (az, z) => {
        const k = Math.floor(az * 8);
        const e = (az * 8) % 1;
        if (k === 1 && z < 12 && e > 0.25 && e < 0.75) return z > 11 ? '#f6f3ea' : '#b8322a';
        if ((k === 0 || k === 1) && Math.abs(z - 27 - k * 12) < 2.6 && e > 0.35 && e < 0.65) return '#4a545c';
        return e < 0.08 ? '#cfcdc4' : k % 2 ? '#f6f4ec' : '#e9e6dc';
      }, '#b8322a');
      const q = t.q(li, lj, Z + 59);
      for (let k = 0; k < 11; k++) px(t.ctx, q.x - 10 + k * 2, q.y - 3.5 + Math.sqrt(Math.max(0, 1 - ((k - 5) / 5) ** 2)) * 4.6, 0.5, 3.5, '#a52c25');
      ell(t.ctx, q.x, q.y - 1, 10.5, 5, '#b8322a');
      ell(t.ctx, q.x, q.y - 1.5, 9.5, 4.3, '#8d2620');
      // the village on stilts round the cove: shingled sheds, wharves, lobster pots
      const L = layer();
      const cols = ['#b8402f', '#e0b83c', '#3f6f94', '#ece8dc', '#6f8a5c', '#c9804a'];
      for (const [n, i, j, a, b] of [[0, 4, 52, 10, 9], [1, 18, 49, 9, 9], [2, 31, 47, 11, 9], [3, 46, 50, 9, 10], [4, 6, 26, 12, 9], [5, 24, 24, 11, 9], [3, 4, 8, 12, 10], [2, 28, 6, 11, 9]]) L.add(i + j + 9, () => {
        const c = cols[n];
        house(t, i, j, a, b, 13, c, { mat: n % 2 ? clap(c, n) : shingles(c, n), z: G.h(i + a / 2, j + b / 2), win: { du: 4, w: 1.4, h: 4.5, z0: 4.5, dz: 20, frame: '#f4f1e6' }, roof: shingles('#5a5654', n), rh: 7, ridge: n % 2 ? 'x' : 'y', door: '#4a4038', chimney: n > 3 ? '#a05a44' : undefined });
      });
      for (let n = 0; n < 4; n++) L.add(90 + n * 12, () => {
        const i = 10 + n * 13;
        for (const [a, b] of [[0.5, 5.4], [8, 5.4], [0.5, 9.4], [8, 9.4]]) block(t, i + a, 58 + b, 0, 0.7, 0.7, 5, { mat: flat('#5d4c3c') });
        block(t, i, 59, 5, 9, 9.6, 1.4, { mat: flat('#7d6a54'), top: (u, v) => planks('#a08a6c', 1, n)(v, u * 3) });
        for (let k = 0; k < 4; k++) {
          const q = t.q(i + 2 + (k % 2) * 3, 61 + (k >> 1) * 3, 6.4);
          for (let r = 0; r < 2 - (k % 2); r++) {
            px(t.ctx, q.x - 3, q.y - 3.5 - r * 3.5, 6, 3.5, '#a5824c');
            for (let u = 0; u < 4; u++) px(t.ctx, q.x - 3 + u * 1.75, q.y - 3.5 - r * 3.5, 0.5, 3.5, '#5f4a2c');
            px(t.ctx, q.x - 3, q.y - 2 - r * 3.5, 6, 0.5, '#5f4a2c');
          }
          if (k === 1) for (let u = 0; u < 3; u++) ell(t.ctx, q.x + 5 + u * 1.6, q.y - 1.5, 1, 1.5, pick(['#d9483c', '#f0c63c', '#f4f1e6'], u + n));
        }
      });
      L.run();
      crowd(t, 60, 42, 30, 20, 12, 6, (i, j) => G.h(i, j));
    });
    const q = s.q(80, 36, G.h(80, 36) + 58);
    px(ctx, q.x - 5, q.y - 13, 10, 11, f ? '#f7e9a0' : '#a9c0c4');
    if (f) ell(ctx, q.x, q.y - 8, 12, 5, 'rgba(160,240,160,0.25)');
    ell(ctx, q.x, q.y - 7, 1.75, 3, f ? '#4fbf6a' : '#3f8a54');
    for (let k = 0; k < 6; k++) px(ctx, q.x - 5 + k * 2, q.y - 13, 0.5, 11, '#b8322a');
    poly(ctx, [[q.x - 6.5, q.y - 13], [q.x, q.y - 11.5], [q.x + 6.5, q.y - 13], [q.x + 1, q.y - 20], [q.x - 1, q.y - 20]], '#b8322a');
    poly(ctx, [[q.x, q.y - 11.5], [q.x + 6.5, q.y - 13], [q.x + 1, q.y - 20]], '#d8483a');
    ell(ctx, q.x, q.y - 20.5, 1.4, 1.4, '#8d2620');
    for (let k = 0; k < 3; k++) {
      const z = ((f + k) % 2) * 0.5;
      boat(s, 16 + k * 13, 74 + (k % 2) * 4, 9, 3.4, pick(['#f1eee4', '#3f6f94', '#b8402f'], k), { h: 3 + z });
      block(s, 18.4 + k * 13, 74.8 + (k % 2) * 4, 3 + z, 2.6, 1.8, 4.5, { mat: windowed(flat('#f4f1e6'), 2.6, 4.5, { du: 2.6, w: 1.8, h: 1.6, z0: 2, frame: null }), top: '#c9c4b8' });
    }
  }, 2, 2);
}

export function montmorency(): LandmarkSprite {
  return scene((s) => {
    const { ctx, f } = s;
    const H = 138;
    const [w0, w1] = [54, 74];
    const riv = (i: number, j: number) => Math.abs(i - 66 - (j - 40) * 0.22) - 11 - (j - 40) * 0.18;
    const G = s.once(() => relief((i, j) => {
      const e = 26 + (fbm(i * 0.08, 3, 4) - 0.5) * 9 * ramp(3, 10, Math.max(w0 - i, i - w1)) - 1.5 * ramp(-2, 2, Math.min(i - w0, w1 - i));
      const up = H - (i > w0 && i < w1 ? 3 : 0) + fbm(i * 0.1, j * 0.1, 3) * 4 * ramp(0, 4, Math.max(w0 - i, i - w1));
      if (j < e) return up;
      const talus = 46 * clamp(1 - (j - e) / 24) ** 1.7 * ramp(2, 16, Math.max(w0 - i, i - w1)) * (0.7 + fbm(i * 0.12, j * 0.12, 5) * 0.6);
      return riv(i, j) < 0 ? 0 : Math.max(H * ramp(1.6, 0, j - e), talus, 4 * ramp(0, 5, riv(i, j)));
    }));
    const wat = water('#6f97a0', f);
    ground(s, (i, j) => (riv(i, j) < 0.6 ? wat(i, j) : null), 44, 24, 96, RB);
    s.still((t) => {
      // Montmorency Falls: 83 m over the shale lip above the St Lawrence, 30 m higher than Niagara
      const sh = strata(['#6d655a', '#7d7466', '#5d564d', '#8a8070', '#716a5e'], 5);
      const lawn = grass('#6f9a4a', 3);
      const top = grass('#5f8a42', 4);
      land(t, G, (i, j, z, st) => {
        if (riv(i, j) < 0.2 && j > 26 && z < 3) return null;
        if (st > 1.1) return vn((i - j) * 0.5, z * 0.06, 6) > 0.74 && st < 9 ? '#5d7a3e' : sh(i, j, z, st);
        if (j < 27) return i > w0 && i < w1 ? '#8fb0b4' : top(i, j);
        return riv(i, j) < 2 ? '#9a9080' : z > 14 ? pick(['#5f7f42', '#6f8d4a'], h2(i | 0, j | 0)) : lawn(i, j);
      });
      const L = layer();
      for (let k = 0; k < 120; k++) {
        const i = (h2(k, 1) % 504) / 4;
        const j = k < 60 ? 1 + (h2(k, 2) % 20) : 29 + (h2(k, 2) % 26);
        if ((i > w0 - 3 && i < w1 + 3 && j < 30) || (j < 25 && i > 92 && i < 118) || (j > 27 && (riv(i, j) < 5 || G.h(i, j) < 8)) || !G.see(i, j) || G.h(i, j) > H + 9) continue;
        L.add(i + j, () => {
          const q = t.q(i, j, G.h(i, j));
          k % 3 ? tree(t.ctx, q.x, q.y, 6 + (k % 3), pick(['#4f7a3c', '#5f8a46', '#c8743a', '#d9a43c'], h2(k, 3))) : pine(t.ctx, q.x, q.y, 16 + (k % 6), '#2f5a3a');
        });
      }
      L.add(40, () => {
        // Manoir Montmorency
        house(t, 94, 6, 22, 13, 17, '#f3efe4', { mat: clap('#f3efe4', 3), z: H + 1, win: { du: 3, dz: 9, w: 1.3, h: 5, z0: 2.5, frame: '#5f8a7a' }, roof: seams('#a8483a', 1.6), rh: 9, door: '#5f8a7a', chimney: '#a05a44' });
        fence(t, 92, 22, 118, 22, H + 1, 3.5, '#f3efe4', 1.4);
      });
      L.run();
      // the panoramic stair zigzags down the shale
      let z = H + 2;
      for (let k = 0; k < 9; k++) {
        const [a, b] = k % 2 ? [40, 27] : [27, 40];
        const p = t.q(a, 28.6, z);
        const q = t.q(b, 28.6, z - 13);
        line(t.ctx, p.x, p.y, q.x, q.y, '#8a6a48', 1.5);
        line(t.ctx, p.x, p.y - 3, q.x, q.y - 3, '#c0a078', 0.5);
        for (let n = 0; n <= 6; n++) px(t.ctx, p.x + ((q.x - p.x) * n) / 6, p.y - 3 + ((q.y - p.y) * n) / 6, 0.5, 4, '#a5835c');
        block(t, b - 1.4, 27.4, z - 14, 2.8, 2.6, 1.2, { mat: flat('#8a6a48'), top: '#b8966c' });
        z -= 13;
      }
      block(t, 110, 70, 0, 14, 10, 10, { mat: windowed(flat('#dfe1dc'), 14, 10, { du: 2.3, w: 1.9, h: 5, z0: 2, frame: null, glass: '#4f6a78' }), top: '#a8483a', cornice: '#a8483a' });
      crowd(t, 88, 58, 22, 22, 12, 4, (i, j) => G.h(i, j));
    });
    // the curtain, lit and always moving, with a rock rib showing through
    const fl = falls(f, 3, '#d3e4ea');
    wallY(s, w0, 27.2, 0, w1 - w0, H - 1, (u, v) => {
      const e = Math.min(u, w1 - w0 - u);
      if (e < 0.5 + vn(v * 0.08, 2, 7) * 1.6) return null;
      if (Math.abs(u - 13.5 - Math.sin(v * 0.05)) < 0.7 * vn(v * 0.07, 4, 9) && v < 104 && v > 26) return '#7d776c';
      return fl(u, v);
    }, 1.05);
    const p = s.q(64, 30);
    foam(ctx, p.x, p.y, 24, f, 40);
    mist(ctx, p.x - 22, p.y - 16, 44, 5, 3, f, 0.5);
    // suspension bridge over the crest
    const a = s.q(w0 - 5, 25, H + 3);
    const b = s.q(w1 + 5, 25, H + 3);
    for (const q of [a, b]) px(ctx, q.x - 0.5, q.y - 12, 1.5, 13, '#4a5056');
    line(ctx, a.x, a.y, b.x, b.y, '#6d5a44', 1.5);
    cable(ctx, a.x, a.y - 11, b.x, b.y - 11, 6, '#3a4046', 0.75);
    for (let k = 1; k < 18; k++) {
      const t = k / 18;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      px(ctx, x, y - 11 + 24 * t * (1 - t), 0.5, 11 - 24 * t * (1 - t), '#5a6066');
    }
    for (const t of [0.2, 0.45, 0.6, 0.85]) person(ctx, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, pick(CLOTH, (t * 20) | 0));
    const c0 = s.q(117, 74, 12);
    const c1 = s.q(112, 22, H + 8);
    cable(ctx, c0.x, c0.y, c1.x, c1.y, 5);
    for (const k of [0, 1]) {
      const t = (k + (f % 3) / 3) / 2;
      gondola(ctx, c0.x + (c1.x - c0.x) * t, c0.y + (c1.y - c0.y) * t + 20 * t * (1 - t), '#c0392b', 1.2);
    }
  }, 3, 4);
}
