/** Props of Chapter 4, the Stopped Clock: benches, luggage and the line of an old railway station. */
import type { IsoItem } from '../../../shared/world/iso/types';
import { h2, shade } from '../raster';
import { ZS, grit, noise, wood, type Hit, type Kit, type KitSprite } from '../scenery-kit';
import { BRASS, STEEL, glint, lift, prop, type PropSet } from './kit';

const OAK = '#8a5f3a';
const IRON = '#2f3532';

/** Station bench: slatted seat and back on three cast-iron frames. */
function waitingBench(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const i of [1.2, a / 2, a - 1.2]) {
      k.path([[i, 1.2, 0], [i, 1.6, 9], [i, 0.7, 24]], 0.42, IRON);
      k.path([[i, b - 0.8, 0], [i, b - 1.3, 9]], 0.42, IRON);
      k.path([[i, 1.6, 15], [i, 4.2, 16.5], [i, b - 1, 14.5], [i, b - 1.3, 9]], 0.36, IRON);
      k.rod([i, 1.6, 8.6], [i, b - 1.3, 8.6], 0.36, IRON);
    }
    for (let n = 0; n < 4; n++) k.box(0, 1.8 + n * 1.45, 9 + (n === 0 ? 0.5 : 0), a, 1.15, 0.9, wood(shade(OAK, 0.98 + (n % 2) * 0.08), 'i'), { soft: 0.2 });
    for (let n = 0; n < 4; n++) k.box(0, 1.05 - n * 0.1, 12.4 + n * 3, a, 0.5, 2.3, wood(shade(OAK, 1.02 + (n % 2) * 0.07), 'i'), { soft: 0.2 });
  });
}

/** The leather of an old suitcase: worn, darker along its edges. */
const leather = (c: string) => (h: Hit) => (noise(h.i * 1.3 + h.j, h.z * 0.5 + h.j, 7) > 0.68 ? shade(c, 1.14) : grit(c, 0.05)(h));

/** An old leather suitcase standing up: two straps, brass locks, metal corners. `rope`: tied with thick rope instead; `open`: lying open and empty, the rope beside it. */
function strapSuitcase(it: IsoItem): KitSprite {
  const c = String(it.p.c ?? '#6a4a34');
  const { a, b } = it;
  const skin = leather(c);
  if (it.p.open) {
    return prop(a, b, (k) => {
      k.box(0, 1, 0, a, b - 1, 4.5, (h) => (h.f === 0 ? (Math.min(h.u, h.v, a - h.u, b - 1 - h.v) > 0.45 ? '#c9b48c' : shade(c, 0.8)) : skin(h)), { soft: 0.2 });
      k.quad([0, 1, 4.5], [a, 1, 4.5], [a, -0.2, 16], [0, -0.2, 16], (h) => (h.u > 0.05 && h.u < 0.95 && h.v > 0.07 && h.v < 0.93 ? (Math.floor(h.u * 14) % 2 ? '#c9b48c' : '#bda67c') : shade(c, 0.8)));
      k.path([[1, b + 0.4, 0.4], [3.4, b + 1.2, 0.4], [5, b + 0.2, 0.5], [7.4, b + 1.1, 0.4], [9.4, b + 0.3, 0.4]], 0.34, '#d8c18c');
    });
  }
  const H = 17;
  return prop(a, b, (k, f) => {
    const j0 = (b - 4) / 2;
    k.box(0, j0, 0.4, a, 4, H, (h) => {
      const edge = h.f === 2 && Math.min(h.u, a - h.u) < 0.9 && Math.min(h.v, H - h.v) < 2.2;
      if (edge) return BRASS;
      if (h.f !== 2 && Math.abs((h.f === 0 ? h.v : h.u) - 2) < 0.12) return shade(c, 0.6);
      if (!it.p.rope && h.f !== 1 && (Math.abs(h.u - 2.6) < 0.5 || Math.abs(h.u - a + 2.6) < 0.5)) return shade(c, 0.62);
      return skin(h);
    }, { soft: 0.35 });
    k.path([[a / 2 - 1.3, b / 2, H], [a / 2 - 1, b / 2, H + 2.4], [a / 2 + 1, b / 2, H + 2.4], [a / 2 + 1.3, b / 2, H]], 0.3, '#2b1d14');
    if (it.p.rope) {
      const cord = (h: Hit) => ((h.i * 2.2 + h.j * 2.2 + h.z * 0.9) % 1.6 < 0.5 ? '#b0935a' : '#e2cd98');
      const front = j0 + 4.15;
      const loop = (i: number) => k.path([[i, j0 - 0.1, H + 0.6], [i, front, H + 0.6], [i, front, 0.6]], 0.36, cord);
      loop(2.8);
      loop(a - 2.8);
      k.path([[-0.1, front, 8.6], [a + 0.15, front, 8.6], [a + 0.15, j0, 8.6]], 0.36, cord);
      k.ell(a / 2, front + 0.25, 8.6, 0.85, 0.5, 1.7, cord);
      k.path([[a / 2, front + 0.3, 8.6], [a / 2 - 1.1, front + 0.5, 3.8]], 0.26, cord);
      k.path([[a / 2, front + 0.3, 8.6], [a / 2 + 1, front + 0.5, 4.6]], 0.26, cord);
      if (f === 1) glint(k, a / 2, front + 0.4, 10);
    } else for (const i of [2.6, a - 2.6]) k.box(i - 0.4, j0 + 3.9, 11.2, 0.8, 0.3, 1.6, BRASS);
  }, it.p.rope ? 2 : 1, 1);
}

/** A stretch of railway along i: gravel, sleepers and two rusty rails with grass between them. */
function railTrack(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 0.6, (h) => {
      const n = h2(Math.floor(h.i * 2.2), Math.floor(h.j * 2.2), 5) % 9;
      return n === 0 ? '#9a9184' : n < 3 ? '#5f584e' : n < 5 ? '#7d7568' : '#6d665b';
    });
    for (let i = 1.5; i < a - 2; i += 6.2) k.box(i, 1.6, 0.6, 3, b - 3.2, 1.5, wood('#6b5038', 'j'), { soft: 0.3 });
    for (const j of [5, b - 6.4]) {
      k.box(0, j, 2.1, a, 1.4, 0.5, '#5b3f2e');
      k.box(0, j + 0.35, 2.6, a, 0.7, 1.9, (h) => (h.f === 0 ? '#b9a48f' : noise(h.i * 0.5, h.v, 2) > 0.5 ? '#7d4f35' : '#8f5e40'));
    }
    for (let n = 0; n < 34; n++) {
      const i = ((h2(n, 1) % 1000) / 1000) * a;
      const j = 1 + ((h2(n, 2) % 1000) / 1000) * (b - 2);
      for (let t = 0; t < 4; t++) k.wire([i, j, 0.6], [i + (t - 1.5) * 0.7, j + ((h2(n, t) % 5) - 2) * 0.3, 3.4 + (h2(n, t, 3) % 4)], ['#6f8a45', '#84a052', '#5b7538'][h2(n, t, 1) % 3]);
    }
  });
}

/** The end of the line: a braced timber frame with a striped beam and two sprung buffers. */
function bufferStop(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    for (const j of [3, b - 5]) {
      k.box(4, j, 0, 2.4, 2.4, 21, wood('#5d4433', 'z'), { soft: 0.2 });
      k.rod([a - 0.6, j + 1.2, 0], [5.4, j + 1.2, 17], 0.8, wood('#6b5038', 'z'));
    }
    k.box(2.4, 0, 12, 2, b, 7, (h) => (h.f === 0 ? shade('#e9e2cc', 0.96) : h.f === 1 ? '#8c2f28' : (h.v + h.u) % 3 < 1.5 ? '#a8322a' : '#e9e2cc'), { soft: 0.2 });
    k.box(4.4, 0.4, 12.6, 0.3, b - 0.8, 5.8, (h) => ((h.u + h.v / ZS) % 5 < 2.5 ? '#a8322a' : '#e9e2cc'));
    for (const j of [4.2, b - 4.2]) {
      k.wheel('i', 1.3, j, 15.5, 0.8, 2.4, STEEL);
      k.wheel('i', 0, j, 15.5, 1.9, 0.6, '#59636a', { gloss: true });
    }
  });
}

/** Pot-bellied iron stove; its pipe goes up along the wall. */
function ironStove(it: IsoItem): KitSprite {
  const c = it.a / 2;
  return prop(it.a, it.b, (k) => {
    k.box(0, 0, 0, it.a, it.b, 1, '#6c767c', { soft: 0.3 });
    for (const [i, j] of [[1.8, 1.8], [it.a - 1.8, 1.8], [1.8, it.b - 1.8], [it.a - 1.8, it.b - 1.8]]) k.rod([i, j, 1], [c + (i - c) * 0.7, c + (j - c) * 0.7, 5], 0.4, IRON);
    k.turn(c, c, [[4.6, 2.6], [6, 3], [12, 3.6], [19, 3], [22, 2.6], [23, 3.1], [24.4, 3.1], [25.4, 1.6]], IRON, { gloss: true });
    k.box(c - 1.4, it.b - 1.6, 8.6, 2.8, 0.8, 6, (h) => (h.f === 2 && h.u > 0.4 && h.u < 2.4 && h.v > 1 && h.v < 5 ? (h.v % 1.5 < 0.7 ? '#15110f' : '#4a5358') : '#454e4a'), { soft: 0.2 });
    k.dot(c + 1.1, it.b - 0.7, 11.6, 2, 2, BRASS);
    k.tube(c, c - 0.6, 25, 1.1, 31, (h) => (h.f && h.v % 10 < 0.9 ? '#565f5b' : '#3a413e'));
  });
}

/** Platform lamp: a fluted iron post, a scrolled arm on each side and a six-sided lantern, lit. */
function platformLamp(it: IsoItem): KitSprite {
  const c = it.a / 2;
  return prop(it.a, it.b, (k) => {
    k.turn(c, c, [[0, 1.9], [2, 1.7], [3.4, 1.1], [7, 0.75], [38, 0.5], [39, 0.95], [40.4, 0.5]], '#2f4038', { gloss: true });
    k.path([[c - 2.2, c + 2.2, 35], [c - 1.4, c + 1.4, 37], [c, c, 34]], 0.24, '#2f4038');
    k.path([[c + 2.2, c - 2.2, 35], [c + 1.4, c - 1.4, 37], [c, c, 34]], 0.24, '#2f4038');
    k.tube(c, c, 40.4, 1.1, 8, (h) => (h.f && (h.u * 6) % 1 < 0.12 ? '#2f4038' : h.v > 2 && h.v < 6 ? '!#fff0b4' : '!#ffd77a'), { r2: 1.8 });
    k.tube(c, c, 48.4, 2.2, 3.6, '#2f4038', { r2: 0.5 });
    k.ell(c, c, 52.6, 0.4, 0.4, 1, BRASS);
  });
}

/** The ticket window: a panelled counter, brass bars above it and an arch to hand the ticket through. */
function ticketCounter(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    k.box(0.6, 1, 0, a - 1.2, b - 2, 19, (h) => {
      if (h.f !== 2) return wood('#6d4a2f', 'z')(h);
      const u = h.u % 6.4;
      return h.v < 1.6 ? '#3b2618' : u > 0.7 && u < 5.7 && h.v > 3.4 && h.v < 16.6 ? (u < 1 || h.v > 16.1 ? '#4d3421' : wood('#7d5636', 'z')(h)) : wood('#6d4a2f', 'z')(h);
    });
    k.box(0, 0, 19, a, b, 1.8, wood('#94663f', 'i'), { soft: 0.3 });
    const j = b / 2;
    for (let i = 1; i <= a - 1 + 1e-6; i += (a - 2) / 19) {
      if (Math.abs(i - a / 2) < 3.4) k.rod([i, j, 30], [i, j, 42], 0.2, BRASS);
      else k.rod([i, j, 20.8], [i, j, 42], 0.2, BRASS);
    }
    for (const z of [21.4, 42]) for (const [p, q] of z < 30 ? [[0.6, a / 2 - 3.6], [a / 2 + 3.6, a - 0.6]] : [[0.6, a - 0.6]]) k.rod([p, j, z], [q, j, z], 0.42, BRASS, 0.42, { gloss: true });
    k.path([[a / 2 - 3.6, j, 21], [a / 2 - 3.4, j, 27], [a / 2 - 1.8, j, 30.4], [a / 2, j, 31.4], [a / 2 + 1.8, j, 30.4], [a / 2 + 3.4, j, 27], [a / 2 + 3.6, j, 21]], 0.42, BRASS, { gloss: true });
    k.box(0, j - 0.6, 42, 1.2, 1.2, 3, BRASS);
    k.box(a - 1.2, j - 0.6, 42, 1.2, 1.2, 3, BRASS);
    k.box(a / 2 - 1.6, j + 1.4, 20.8, 3.2, 1.6, 0.4, '#c9a14a');
    // the date stamp and its pad
    k.box(a - 9, j + 1.2, 20.8, 2.6, 2, 0.8, '#2b2f32');
    k.turn(a - 5, j + 2, [[20.8, 0.9], [22, 0.9], [23.4, 0.4], [26, 0.7], [27, 0.3]], '#5b2f22');
  });
}

/** A small side table on turned legs; its top is at 12 px. */
function sideTable(it: IsoItem): KitSprite {
  const { a, b } = it;
  const c = String(it.p.c ?? '#7d5636');
  return prop(a, b, (k) => {
    for (const [i, j] of [[1.3, 1.3], [a - 1.3, 1.3], [1.3, b - 1.3], [a - 1.3, b - 1.3]]) k.turn(i, j, [[0, 0.45], [3, 0.7], [5, 0.45], [9, 0.75], [10, 0.6]], shade(c, 0.85));
    k.box(0.8, 0.8, 8.6, a - 1.6, b - 1.6, 2, wood(shade(c, 0.88), 'i'));
    k.box(0, 0, 10.6, a, b, 1.4, wood(shade(c, 1.06), 'i'), { soft: 0.3 });
  });
}

/** The botanist's book with something thick between its pages; `open`: the pressed flower and the ticket show. */
function lostBook(it: IsoItem): KitSprite {
  const z = lift(it);
  const green = '#3f6b48';
  return prop(it.a, it.b, (k, f) => {
    if (it.p.open) {
      k.box(-0.6, 0, z, 7.2, 5, 0.5, green, { soft: 0.2 });
      k.skin(14, 6, (u, v) => [-0.3 + u * 6.6, 0.3 + v * 4.4, z + 0.8 + Math.sin(Math.min(u, 1 - u) * 3) * 1.3], (h) => {
        if (Math.abs(h.u - 0.5) < 0.025) return '#b9ab8c';
        // a pressed flower on the left page, the ticket on the right one
        const d = Math.hypot((h.u - 0.24) * 1.4, h.v - 0.34);
        if (d < 0.05) return '#d9a83a';
        if (d < 0.17) return Math.sin(Math.atan2(h.v - 0.34, (h.u - 0.24) * 1.4) * 5) > -0.2 ? '#7a4f8a' : '#f5eeda';
        if (Math.abs(h.u - 0.24) < 0.018 && h.v > 0.4 && h.v < 0.86) return '#6f8a45';
        if (h.u > 0.6 && h.u < 0.9 && h.v > 0.26 && h.v < 0.7) return h.v > 0.42 && h.v < 0.5 && h.u > 0.65 && h.u < 0.85 ? '#5a2f26' : '#d98f5a';
        return '#f5eeda';
      });
      return;
    }
    k.box(0, 0, z, 6, 5, 0.7, green, { soft: 0.2 });
    k.box(0.2, 0.3, z + 0.7, 5.6, 4.5, 2, (h) => (h.f === 0 ? '#f0e8d2' : (h.v * 5) % 1 < 0.5 ? '#ddd2b4' : '#f4ecd8'));
    k.box(3.2, 3.9, z + 1.6, 1.8, 1.3, 0.5, '#d98f5a');
    k.box(0, 0, z + 3, 6, 5, 0.8, (h) => (h.f === 0 && Math.hypot(h.u - 3, h.v - 2.4) < 1.2 && Math.sin(Math.atan2(h.v - 2.4, h.u - 3) * 5) > -0.3 ? '#e2c46a' : green), { soft: 0.3 });
    k.box(-0.15, 0, z, 0.6, 5, 3.8, shade(green, 0.8), { soft: 0.3 });
    if (f === 1) glint(k, 4.4, 5, z + 3);
  }, it.p.open ? 1 : 2, 1);
}

/** Open shelves along the wall: `rows` boards at these heights between two sides. */
function shelving(k: Kit, a: number, b: number, H: number, boards: readonly number[], c: string) {
  k.box(0, 0, 0, a, 0.5, H, wood(shade(c, 0.7), 'i'));
  k.box(0, 0, 0, 0.8, b, H, wood(c, 'z'));
  k.box(a - 0.8, 0, 0, 0.8, b, H, wood(c, 'z'));
  for (const z of boards) k.box(0.4, 0, z, a - 0.8, b, 1.2, wood(shade(c, 1.05), 'i'));
}

/** Lost property: umbrellas, hats, gloves and a toy bear nobody came back for. */
function lostShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  return prop(a, b, (k) => {
    shelving(k, a, b, 40, [1, 14, 27, 39], '#7d5a3c');
    // umbrellas leaning on the lowest board
    for (const [n, c] of ['#2f3b52', '#7d2f35', '#39503f'].entries()) {
      k.rod([3 + n * 2.6, 4.6, 2.4], [4.2 + n * 2.6, 2, 12.6], 0.8, c, 0.35);
      k.path([[4.2 + n * 2.6, 2, 12.6], [4.5 + n * 2.6, 1.6, 13.6], [5.2 + n * 2.6, 1.8, 13.2]], 0.2, '#c08a4e');
    }
    k.box(13, 2, 2.2, 9, 5, 5.4, leather('#6b4a38'), { soft: 0.4 });
    k.path([[16.5, 4.5, 7.6], [16.7, 4.5, 9.4], [18.4, 4.5, 9.4], [18.6, 4.5, 7.6]], 0.3, '#2b1d14');
    // the bear
    k.ell(5, 4.6, 18.4, 1.7, 1.5, 3.2, '#b07d4a');
    k.ell(5, 4.8, 23, 1.4, 1.3, 2.8, '#b98652');
    for (const i of [3.9, 6.1]) k.ell(i, 4.5, 25.4, 0.5, 0.5, 1.2, '#a5723f');
    for (const i of [3.6, 6.6]) k.ell(i, 6, 16.2, 0.8, 1, 1.3, '#a5723f');
    k.ell(5.3, 5.9, 22.2, 0.6, 0.5, 1, '#e2c49a');
    k.dot(4.8, 6, 23.6, 1, 1, '#1b1410');
    k.dot(5.9, 5.8, 23.6, 1, 1, '#1b1410');
    // gloves, a scarf, books
    k.ell(11, 5, 16.2, 1.3, 0.8, 1, '#8c3f3a');
    k.ell(14, 5.4, 16.2, 1.2, 0.8, 1, '#3f5a7a');
    for (const [n, c] of ['#35523f', '#7a3f1f', '#2e4a7d'].entries()) k.box(17, 2, 15.2 + n * 2, 6, 4.4, 1.9, (h) => (h.f === 2 && h.v > 0.4 && h.v < 1.5 && h.u > 0.4 ? '#efe6cf' : c));
    // hats on the upper board
    for (const [i, c] of [[6, '#3a3f46'], [18, '#7d6a4a']] as const) {
      k.tube(i, 4.5, 28.2, 3, 0.6, c);
      k.tube(i, 4.5, 28.8, 1.8, 4.6, (h) => (h.f && h.v < 1.2 ? shade(c, 0.6) : c), { r2: 1.5 });
    }
    k.box(10.4, 2.4, 28.2, 3.6, 4, 6, '#a8814f', { soft: 0.2 });
  });
}

/** Telegraph set on its board: the key, the sounder and a reel of tape running out. */
function telegraph(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.box(0, 0, z, 6, 5, 0.8, wood('#6b3f26', 'i'), { soft: 0.2 });
    k.box(3.4, 3.2, z + 0.8, 1.2, 1, 1, BRASS);
    k.rod([1.4, 3.7, z + 2.4], [5.4, 3.7, z + 2.8], 0.24, BRASS, 0.24, { gloss: true });
    k.ell(1.4, 3.7, z + 3.4, 0.6, 0.6, 0.8, '#1f1a16', { gloss: true });
    k.wheel('j', 1.8, 1.4, z + 4.4, 1.3, 0.7, (h) => (h.f === 0 ? (Math.hypot(h.u, h.v) < 0.4 ? BRASS : '#efe6cf') : '#e2d6b8'));
    k.tube(4.4, 1.5, z + 0.8, 0.7, 3, '#8c3b2e');
    k.tube(4.4, 1.5, z + 3.8, 0.8, 0.6, BRASS);
    k.path([[1.8, 2, z + 5.4], [0.8, 3, z + 3], [-0.6, 4.6, z + 0.8], [-1.6, 5.6, z + 0.6]], 0.24, '#f4ecd8');
  });
}

/** Left-luggage shelves full of labelled cases (`v` changes what stands on them). */
function trunkShelf(it: IsoItem): KitSprite {
  const { a, b } = it;
  const v = Number(it.p.v ?? 0);
  const HIDES = ['#6a4a34', '#4f5a48', '#6b3f38', '#3f4d63', '#7d6a4a', '#54483e'];
  return prop(a, b, (k) => {
    shelving(k, a, b, 46, [1, 17, 32, 45], '#6d553d');
    for (const [r, z] of [2.2, 18.2, 33.2].entries()) {
      let i = 1.6;
      for (let n = 0; i < a - 6; n++) {
        const w = 6 + (h2(n, r, v) % 4);
        if (i + w > a - 1.2) break;
        const c = HIDES[h2(n, r, v + 3) % HIDES.length];
        const tall = 8 + (h2(n, r, v + 5) % 4);
        if (h2(n, r, v + 9) % 6 === 0) {
          // an empty cage
          for (let t = 0; t <= 6; t++) k.rod([i + (t / 6) * (w - 1), b - 1.4, z], [i + (t / 6) * (w - 1), b - 1.4, z + 8], 0.14, BRASS);
          for (const y of [z + 0.4, z + 8]) k.rod([i, b - 1.4, y], [i + w - 1, b - 1.4, y], 0.24, BRASS);
        } else {
          k.box(i, 1.4, z, w - 0.6, b - 2.6, tall, (h) => (h.f === 2 && (Math.abs(h.u - 1.4) < 0.3 || Math.abs(h.u - w + 2) < 0.3) ? shade(c, 0.6) : leather(c)(h)), { soft: 0.35 });
          k.box(i + w / 2 - 1.2, b - 1.3, z + tall * 0.45, 1.8, 0.2, 2.6, '#efe6cf');
          k.rod([i + w / 2 - 1.2, b - 1, z + tall * 0.8], [i + w / 2 + 0.4, b - 1, z + tall * 0.8], 0.26, '#2b1d14');
        }
        i += w + 0.5;
      }
    }
  });
}

/** A traveller's trunk along j: domed lid, iron bands, a paper label. */
function steamerTrunk(it: IsoItem): KitSprite {
  const { a, b } = it;
  const band = (v: number) => [1.4, b / 2, b - 1.4].some((at) => Math.abs(v - at) < 0.55);
  return prop(a, b, (k) => {
    k.box(0, 0, 0, a, b, 10, (h) => {
      const v = h.f === 1 ? h.u : h.j;
      if (band(v) || (h.f === 2 && Math.min(h.u, a - h.u) < 0.7) || h.v < 0.9 && h.f) return '#3a3f3c';
      if (h.f === 1 && Math.abs(h.u - b / 4 - 0.6) < 1.8 && h.v > 3 && h.v < 7.4) return Math.abs(h.v - 5.2) < 0.4 && Math.abs(h.u - b / 4 - 0.6) < 1.2 ? '#5b4a3c' : '#efe6cf';
      return wood('#5b6b52', h.f === 1 ? 'j' : 'i')(h);
    });
    k.skin(12, 20, (u, v) => {
      const an = u * Math.PI;
      return [a / 2 - Math.cos(an) * (a / 2 + 0.15), v * b, 10 + Math.sin(an) * 7];
    }, (h) => (band(h.v * b) ? '#3a3f3c' : wood('#64755a', 'j')(h)));
    k.skin(10, 4, (u, v) => {
      const an = u * Math.PI;
      return [a / 2 - Math.cos(an) * (a / 2) * v, b, 10 + Math.sin(an) * 7 * v];
    }, wood('#5b6b52', 'i'));
    k.box(a - 0.1, b / 2 - 0.9, 7.4, 0.5, 1.8, 4, BRASS);
  });
}

/** A sealed envelope: writing on its face, a blob of wax. */
function sealedLetter(it: IsoItem): KitSprite {
  const z = lift(it);
  return prop(it.a, it.b, (k) => {
    k.box(0, 0, z, 6, 4, 0.5, (h) => {
      if (h.f) return '#d4c7a6';
      const fold = Math.abs(h.v - (h.u < 3 ? h.u : 6 - h.u) * 0.62) < 0.13;
      return fold ? '#cdbf9c' : '#f4ecd8';
    });
    k.ell(3, 1.9, z + 0.7, 0.85, 0.85, 0.8, '#a83232', { gloss: true });
  });
}

export const CHAPTER_004_PROPS: PropSet = {
  waitingBench, strapSuitcase, railTrack, bufferStop, ironStove, platformLamp, ticketCounter, sideTable, lostBook,
  lostShelf, telegraph, trunkShelf, steamerTrunk, sealedLetter,
};
