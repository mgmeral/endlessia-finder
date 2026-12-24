/** CHAPTER-027: the way through it, and the wanted shadow and its witnesses in the variants. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_027 as C } from '../../shared/content/chapters/chapter-027';
import { PARTS, SHADES, WRONG, majority, slips, suspects } from '../../shared/content/chapters/chapter-027/board';
import { BODY, CAST, inShadow, shadowOf } from '../../shared/content/chapters/chapter-027/shapes';
import { FIGURES, LUMPS, fair, layout027 } from '../../shared/content/chapters/chapter-027/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';

const ANSWER = 'round,trunk,wings,two,fish';

describe('chapter-027', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'examine', iid: 'd-lump' },
      { type: 'use', item: 'item-pin-cap', iid: 'b-lamp' },
      { type: 'activate', iid: 'a-file' },
      { type: 'activate', iid: 'c-book' },
      { type: 'submit', puzzle: 'pz-shadow', answer: ANSWER },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('opens for the wanted shadow only, and not while the lamp has no cap', () => {
    const submit = (answer: string, s = initialState(C.content, 0)) => apply(C.content, C.secrets, s, { type: 'submit', puzzle: 'pz-shadow', answer }, 0).outcome;
    expect(submit(ANSWER)).toBe('locked');
    let s = initialState(C.content, 0);
    s = apply(C.content, C.secrets, s, { type: 'examine', iid: 'd-lump' }, 0).state;
    s = apply(C.content, C.secrets, s, { type: 'use', item: 'item-pin-cap', iid: 'b-lamp' }, 0).state;
    const { said } = layout027(0);
    // what each witness saw, what most of them saw, and what the rules leave without the guard's word
    const others = [...said, majority(said).map((x, k) => x ?? said[0][k]), ...suspects(said)].map((x) => x.join()).filter((x) => x !== ANSWER);
    expect(others.length).toBeGreaterThan(4);
    for (const x of others) expect(submit(x, s), x).toBe('wrong');
    expect(submit(ANSWER, s)).toBe('solved');
  });

  it('casts another shadow for every turn of every thing', () => {
    const seen = (shapes: ReturnType<typeof shadowOf>) => {
      let out = '';
      for (let y = 0; y < 70; y += 2) for (let x = 0; x < 100; x += 2) out += inShadow(shapes, x, y) ? '#' : '.';
      return out;
    };
    for (const p of PARTS) {
      const pictures = SHADES[p].map((x) => seen([...BODY, ...CAST[p][x]]));
      expect(new Set([...pictures, seen([...BODY])]).size, p).toBe(5);
    }
  });

  it('leaves one shadow in every variant, and never the one most witnesses saw', () => {
    for (let n = 0; n <= 300; n++) {
      const v = n * 7919;
      const { figures, cap, real, said, not } = layout027(v);
      const { secrets, vars } = C.vary(v);
      expect(secrets.puzzles['pz-shadow'].answer).toBe(real.join());
      expect(fair({ real, said, not }), `${v}`).toBe(true);
      expect(said.map((w) => slips(w, real))).toEqual([WRONG, WRONG, WRONG]);
      // found again from the texts alone: every part as somebody saw it, two slips each, and the guard's word
      const all = SHADES.head.flatMap((a) => SHADES.face.flatMap((b) => SHADES.back.flatMap((c) => SHADES.legs.flatMap((d) => SHADES.tail.map((e) => [a, b, c, d, e] as string[])))));
      const left = all.filter((s) => s.every((x, k) => said.some((w) => w[k] === x)) && said.every((w) => slips(w, s) === 2) && s[PARTS.indexOf(not.part)] !== not.shade);
      expect(left).toEqual([[...real]]);
      expect(vars).toMatchObject({ figure: `@ch027.figure.${figures[cap]}`, not: `@ch027.${not.part}.${not.shade}`, w1head: `@ch027.head.${said[0][0]}`, realtail: `@ch027.tail.${real[4]}` });
      expect([...figures].sort()).toEqual([...FIGURES].sort());
    }
  });

  it('shows what happened: the cap, the sharp light, the shadow at home, the lamp the player lit', () => {
    const room = (flags: string[], x: number, y: number, variant = 0) => C.cells({ flags, reveals: {}, variant }).find((c) => c.x === x && c.y === y)!;
    const item = (flags: string[], x: number, y: number, iid: string, variant = 0) => room(flags, x, y, variant).items.find((i) => i.p.iid === iid)!;
    const art = (flags: string[], x: number, y: number, iid: string) => room(flags, x, y).art!.find((a) => a.p.iid === iid)!;
    const sharp = ['cap-found', 'lamp-sharp'];
    const home = [...sharp, 'shadow-home'];
    expect([item([], 1, 2, 'd-lump').p.open, item(sharp, 1, 2, 'd-lump').p.open]).toEqual([false, true]);
    // the wall does not tell the shadow before it is home
    expect([art([], 1, 1, 'b-wall').p, art(sharp, 1, 1, 'b-wall').p, art(home, 1, 1, 'b-wall').p]).toMatchObject([
      { shade: '', sharp: false },
      { shade: '', sharp: true },
      { shade: ANSWER, sharp: true },
    ]);
    expect([room(sharp, 1, 1).ne, room(home, 1, 1).ne]).toMatchObject([{ kind: 'wall' }, { kind: 'door' }]);
    const dark = (flags: string[]) => [[1, 1], [0, 1], [2, 1], [1, 2]].map(([x, y]) => room(flags, x, y).gloom?.level ?? 0);
    expect([dark([]), dark(sharp), dark(home)]).toEqual([[0.7, 0.7, 0.7, 0.7], [0.7, 0.7, 0.7, 0.7], [0, 0, 0, 0]]);
    expect([room(home, 1, 0).gloom?.level, room([...home, 'lamp-27'], 1, 0).gloom]).toEqual([0.45, undefined]);
    expect([item(home, 1, 0, 'e-lamps').p.n, item([...home, 'lamp-27'], 1, 0, 'e-lamps').p.n]).toEqual([26, 27]);
    // the shadow the note speaks of hangs right above the sheet with the cap, wherever that is
    const spots = new Set<string>();
    for (let n = 0; n < 60; n++) {
      const { figures, cap } = layout027(n * 7919);
      const lump = item([], 1, 2, 'd-lump', n * 7919);
      spots.add([lump.i, lump.j].join());
      expect([lump.i, lump.j]).toEqual([LUMPS[cap].i, LUMPS[cap].j]);
      expect(room([], 1, 2, n * 7919).art!.find((a) => a.wall === LUMPS[cap].wall && a.at === LUMPS[cap].at)!.p.figure).toBe(figures[cap]);
    }
    expect(spots.size).toBe(LUMPS.length);
  });
});
