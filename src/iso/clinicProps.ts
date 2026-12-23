/** Isometric props for the clinic. */
import type { IsoItem } from '../../shared/world/iso/types';
import { h2, shade } from './raster';
import { ZS, noise, pick, propMaker, type Hit, type KitSprite, type V3 } from './scenery-kit';

type ClinicSprite = KitSprite;
const prop = propMaker(100, 12);
const WHITE = '#eef1f2';
const STEEL = '#b4bfc5';

/** Upholstered couch with a raised head end, paper roll, drawers in the plinth and a step stool. */
function examCouch(it: IsoItem): ClinicSprite {
  const col = String(it.p.c ?? '#6fb7a8');
  return prop(12, 28, (k) => {
    k.box(1.2, 2, 0, 9.6, 24, 1, '#59646b');
    k.box(0.8, 1.4, 1, 10.4, 25, 6.6, (h) => {
      if (h.f === 1) {
        const u = h.u % 8.3;
        if (u < 0.25 || h.v < 0.5 || h.v > 6.1) return '#b9c4c9';
        return Math.abs(u - 4.2) < 1 && h.v > 4 && h.v < 4.9 ? '#8b979d' : WHITE;
      }
      return h.f === 2 && (h.u < 0.4 || h.u > 10) ? '#b9c4c9' : WHITE;
    });
    k.box(0, 7, 7.6, 12, 21, 3.4, (h) => (h.f === 0 && Math.abs(h.v - 10.5) < 0.12 ? shade(col, 0.76) : h.f && h.v > 1.3 && h.v < 1.7 ? shade(col, 0.76) : col), { soft: 0.7 });
    // raised head section and its strut
    k.rod([10.6, 5, 7.6], [10.6, 2, 15], 0.32, STEEL);
    for (const [z, m] of [[0, shade(col, 0.8)], [3, col]] as [number, string][]) k.quad([0, 7.6, 8 + z], [12, 7.6, 8 + z], [12, 0.6, 16.6 + z], [0, 0.6, 16.6 + z], m);
    k.quad([12, 7.6, 8], [12, 7.6, 11], [12, 0.6, 19.6], [12, 0.6, 16.6], shade(col, 0.95));
    // pillow and the paper sheet that hangs over the foot end
    k.ell(6, 3, 17.6, 3.6, 1.8, 2.4, '#ffffff');
    const paper = (h: Hit) => (noise(h.u * 9, h.v * 26, 2) > 0.72 ? '#e3e9ea' : '#fbfcfa');
    k.skin(6, 24, (u, v) => { const j = 4.4 + v * 24; return [2.6 + u * 6.8, Math.min(j, 28.1), j < 7.6 ? 11.2 + (7.6 - j) * 1.23 : j < 28 ? 11.15 : 11.1 - (j - 28) * 8]; }, paper);
    k.wheel('i', 6, 0.4, 20, 0.7, 8, (h) => (h.f && Math.hypot(h.u, h.v) < 0.3 ? '#a98a5c' : '#fbfcfa'));
    // two-step stool
    for (const [j, z] of [[30, 6], [32.6, 3]]) {
      for (const i of [3, 8.6]) k.rod([i, j + 1.2, 0], [i, j + 1.2, z], 0.26, STEEL);
      k.box(2.4, j, z - 1, 7, 2.5, 1.2, (h) => (h.f ? STEEL : (h.v * 2.6) % 1 < 0.35 ? '#2b3035' : '#474f56'), { soft: 0.2 });
    }
  });
}
/** Glass-fronted medicine cabinet: bottles and boxes in rows, steel frame, red cross. */
function medCabinet(it: IsoItem): ClinicSprite {
  const v = Number(it.p.v ?? 0);
  return prop(22, 8, (k) => {
    for (const i of [1, 20]) for (const j of [1, 6.4]) k.box(i, j, 0, 0.9, 0.9, 2, '#59646b');
    const C = ['#e2685f', '#4f8fc9', '#f0c85a', '#5bb38f', '#f4f4ee', '#b0713a', '#8d77c4'];
    k.box(0, 0, 2, 22, 8, 40, (h) => {
      if (h.f !== 2) return h.f === 1 && h.v > 3 && h.v < 37 && h.u > 1 && h.u < 7 ? '#dbe3e6' : WHITE;
      const u = h.u % 11;
      const z = h.v;
      if (z < 11) { // steel doors below
        if (u < 0.3 || z < 0.5 || z > 10.5) return '#b4bfc5';
        return Math.abs(h.u - 11) < 1.5 && Math.abs(h.u - 11) > 1 && z > 5 && z < 8.6 ? '#59646b' : '#e3e9eb';
      }
      if (u < 0.7 || u > 10.3 || z < 11.8 || z > 39.2) return '#c3ccd0';
      if (Math.abs(h.u - 11) < 1.4 && z > 22 && z < 26) return '#59646b';
      if ((h.u + z * 0.42) % 9.5 < 0.7) return '#e8f4f8'; // reflection
      const row = Math.floor((z - 11.8) / 6.9);
      const y = (z - 11.8) % 6.9;
      if (y < 0.7) return '#dfe7ea';
      const n = Math.floor(u / 1.15);
      const hv = h2(n + Math.floor(h.u / 11) * 20, row, v);
      const x = (u % 1.15) / 1.15;
      const c = pick(C, hv);
      if (hv % 8 === 0) return '#5f7f8b';
      if ((hv >> 4) % 3 === 0) return x > 0.94 || y > 3 + (hv >> 7) % 3 ? '#5f7f8b' : y > 1.8 && y < 2.8 ? '#ffffff' : c;
      const t = 3.2 + ((hv >> 6) % 4) * 0.5;
      if (y < t && x > 0.12 && x < 0.88) return y > 1.5 && y < 2.8 ? '#fbfaf3' : c;
      return y < t + 1.1 && x > 0.3 && x < 0.7 ? '#f4f4ee' : '#5f7f8b';
    });
    k.box(-0.2, -0.2, 42, 22.4, 8.4, 1.6, '#dfe6e9');
    // cross plate on top
    k.box(8, 3, 43.6, 6, 1, 0.8, '#8b979d');
    k.box(8.2, 3, 44.4, 5.6, 0.9, 11, (h) => {
      if (h.f !== 2) return '#dfe6e9';
      const x = Math.abs(h.u - 2.8);
      const y = Math.abs(h.v - 5.5) / ZS;
      return (x < 0.62 && y < 1.7) || (y < 0.62 && x < 1.9) ? '#d8342c' : '#ffffff';
    }, { soft: 0.4 });
  });
}
/** Column scale: ribbed platform, sliding weights on the beam and a height rod. */
function bodyScale(): ClinicSprite {
  return prop(8, 8, (k) => {
    k.box(0.6, 0.6, 0, 6.8, 6.8, 2.4, (h) => (h.f ? '#c3ccd0' : h.u > 0.7 && h.u < 6.1 && h.v > 1.6 && h.v < 6.2 ? ((h.u * 1.8) % 1 < 0.3 ? '#23272b' : '#3d454b') : WHITE), { soft: 0.4 });
    k.box(3.1, 0.7, 2.4, 1.8, 1.4, 35, WHITE, { soft: 0.4 });
    k.box(-0.4, 0.9, 33, 8.8, 0.9, 4.4, (h) => (h.f !== 2 ? '#c3ccd0' : h.v > 2.4 ? (h.u % 0.7 < 0.25 ? '#2f353a' : '#f7f8f6') : Math.abs(h.u - 5.4) < 0.6 ? '#30363b' : h.v > 1.6 ? '#8b979d' : WHITE));
    k.box(2.4, 1.4, 36.4, 1.1, 0.8, 2.6, '#30363b');
    k.rod([4, 1.2, 37], [4, 1.2, 58], 0.26, (h) => (h.z % 2 < 0.6 ? '#59646b' : '#d5dde0'));
    k.rod([4, 1.2, 55], [4, 5.4, 55], 0.24, STEEL);
  });
}
/** Mercury blood-pressure gauge on a wheeled stand, cuff in its basket and a coiled tube. */
function bpStand(): ClinicSprite {
  return prop(4, 4, (k, f) => {
    for (let n = 0; n < 5; n++) { const an = n * 1.257; const p: V3 = [2 + Math.cos(an) * 2, 2 + Math.sin(an) * 2, 1]; k.rod([2, 2, 2.6], p, 0.24, '#7c878d'); k.ell(p[0], p[1], 0.8, 0.38, 0.38, 0.9, '#23272b'); }
    k.rod([2, 2, 2], [2, 2, 26], 0.32, STEEL);
    k.box(0.6, 1.2, 15, 2.8, 2.4, 3.4, (h) => (h.f && (h.u % 0.6 < 0.25 || h.v > 2.8) ? '#7c878d' : h.f ? '#3a4147' : '#59646b'));
    k.ell(2, 2.4, 18.8, 1.2, 1, 1.8, '#3f6fa3');
    const top = 6 + (f ? 1.6 : 0);
    k.box(0.9, 1.4, 25, 2.2, 1.4, 17, (h) => {
      if (h.f !== 2) return '#dfe5e7';
      if (Math.abs(h.u - 1.1) < 0.2 && h.v > 1.6 && h.v < 15.4) return h.v < top + 1.6 ? '!#e0392b' : '#c9d6db';
      return h.v % 1.7 < 0.5 && h.u > 1.4 && h.u < 1.9 ? '#30363b' : '#fbfcfa';
    }, { soft: 0.3 });
    const coil: V3[] = [];
    for (let n = 0; n <= 26; n++) coil.push([3.3 + Math.cos(n * 1.3) * 0.35, 2.8 + Math.sin(n * 1.3) * 0.35, 26 - n * 0.42]);
    k.path(coil, 0.13, '#23272b');
  }, 2, 1);
}
/** Folding screen: three curtained panels in steel frames, slightly angled, on castors. */
function privacyScreen(it: IsoItem): ClinicSprite {
  const col = String(it.p.c ?? '#9fd3c7');
  const a = it.a;
  return prop(a, 2, (k) => {
    const w = a / 3;
    const bend = [0.2, 1.7, 0.2, 1.7];
    for (let n = 0; n < 3; n++) {
      const [i0, i1, j0, j1] = [n * w + 0.15, (n + 1) * w - 0.15, bend[n], bend[n + 1]];
      const at = (u: number, z: number, d = 0): V3 => [i0 + (i1 - i0) * u, j0 + (j1 - j0) * u + d, z];
      k.skin(26, 10, (u, v) => at(0.05 + u * 0.9, 36 - v * 29, Math.sin(u * 28) * (0.12 + v * 0.14)), (h) => (h.v < 0.05 || h.v > 0.96 ? shade(col, 0.78) : (h.u * 4.5) % 1 < 0.1 ? shade(col, 0.88) : col));
      for (const u of [0, 1]) { k.rod(at(u, 1.6), at(u, 38), 0.26, '#dbe2e5'); const p = at(u, 0.9); k.ell(p[0], p[1], 0.9, 0.36, 0.36, 0.9, '#23272b'); }
      for (const z of [6, 37]) k.rod(at(0, z), at(1, z), 0.24, '#dbe2e5');
    }
  });
}

export function clinicSprite(it: IsoItem): ClinicSprite | null {
  switch (it.kind) {
    case 'examCouch': return examCouch(it);
    case 'medCabinet': return medCabinet(it);
    case 'bodyScale': return bodyScale();
    case 'bpStand': return bpStand();
    case 'privacyScreen': return privacyScreen(it);
    default: return null;
  }
}
