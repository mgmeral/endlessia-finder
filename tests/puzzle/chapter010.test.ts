/** CHAPTER-010: the way through it, and that in every game the four keepers lead to the time and to the code. */
import { describe, expect, it } from 'vitest';
import { CHAPTER_010 as C } from '../../shared/content/chapters/chapter-010';
import { KEEPERS, SPOTS, TRACES, YEARS } from '../../shared/content/chapters/chapter-010/content';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve } from '../../shared/puzzle/graph';
import { fillVars } from '../../src/mobile/chapter/chapters';

const DONE = ['frames-set', 'light-on', 'mirror-found', 'things-lit', 'door-open', 'record-taken'];
const FRAMES = 'botanist,astronomer,cartographer,puppeteer';

describe('chapter-010', () => {
  it('is solved in this order', () => {
    const r = solve(C.content, C.secrets, 1);
    expect(r.completed).toBe(true);
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'b-roll' },
      { type: 'submit', puzzle: 'pz-frames', answer: FRAMES },
      { type: 'activate', iid: 'd-clocks' },
      { type: 'submit', puzzle: 'pz-clock', answer: '11,40' },
      { type: 'activate', iid: 'c-note' },
      { type: 'examine', iid: 'c-books' },
      { type: 'use', item: 'item-nine-mirror', iid: 'a-stand' },
      { type: 'activate', iid: 'c-words' },
      { type: 'submit', puzzle: 'pz-center-door', answer: '6382' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
  });

  it('needs the light before the mirror and the mirror before the door', () => {
    let s = initialState(C.content, 0);
    const act = (action: Parameters<typeof apply>[3]) => {
      const r = apply(C.content, C.secrets, s, action, 0);
      s = r.state;
      return r.outcome;
    };
    const mirror = { type: 'use', item: 'item-nine-mirror', iid: 'a-stand' } as const;
    const code = { type: 'submit', puzzle: 'pz-center-door', answer: '6382' } as const;
    act({ type: 'examine', iid: 'c-suitcase' });
    expect(s.items).toEqual([]);
    act({ type: 'examine', iid: 'c-books' });
    expect(s.items).toEqual(['item-nine-mirror']);
    expect(act(mirror)).toBe('locked');
    expect(s.items).toEqual(['item-nine-mirror']);
    expect(act(code)).toBe('locked');
    expect(act({ type: 'submit', puzzle: 'pz-clock', answer: '11,40' })).toBe('locked');
    expect(act({ type: 'submit', puzzle: 'pz-frames', answer: KEEPERS.join(',') })).toBe('wrong');
    expect(act({ type: 'submit', puzzle: 'pz-frames', answer: FRAMES })).toBe('solved');
    expect(s.areas).toContain('clock-room');
    // the last of the four, and midnight
    for (const answer of ['10,50', '12,00']) expect(act({ type: 'submit', puzzle: 'pz-clock', answer })).toBe('wrong');
    expect(act({ type: 'submit', puzzle: 'pz-clock', answer: '11,40' })).toBe('solved');
    expect(act(mirror)).toBe('solved');
    expect(s.used).toEqual(['item-nine-mirror']);
    // the four sayings from top to bottom of the page
    expect(act({ ...code, answer: '2368' })).toBe('wrong');
    expect(act(code)).toBe('solved');
    expect(s.areas).toContain('center');
  });

  it('every game: the four handovers give the fifth, in both languages', () => {
    const times = new Set<string>();
    for (let n = 0; n <= 200; n++) {
      const { vars, secrets } = C.vary(n * 7919);
      const answer = secrets.puzzles['pz-clock'].answer!;
      times.add(answer);
      expect(answer).not.toBe('12,00');
      for (const lang of ['tr', 'en'] as const) {
        const texts = C.text[lang] as Record<string, string>;
        const rows = [...fillVars(texts['ch010.doc.clocks.body'], vars, texts).matchAll(/^(\S+): (\d+)[.:](\d\d)$/gm)];
        const at = KEEPERS.map((k) => {
          const [, , h, m] = rows.find((r) => r[1] === texts[`ch010.piece.${k}`])!;
          return (Number(h) % 12) * 60 + Number(m);
        });
        const steps = [1, 2, 3].map((k) => (at[k] - at[k - 1] + 720) % 720);
        expect(new Set(steps).size).toBe(1);
        const next = (at[3] + steps[0]) % 720;
        expect(`${Math.floor(next / 60) || 12},${String(next % 60).padStart(2, '0')}`).toBe(answer);
        // only one order of the four goes up in equal steps: going down it would be more than half a round
        expect(steps[0]).toBeLessThan(180);
      }
    }
    expect(times.size).toBeGreaterThan(60);
  });

  it('every game: the sayings in the order of the keepers give the code of the things in the hall', () => {
    for (let n = 0; n <= 200; n++) {
      const variant = n * 7919;
      const { vars, secrets } = C.vary(variant);
      const plinths = C.cells({ flags: ['things-lit'], reveals: {}, variant }).flatMap((c) => c.items).filter((i) => i.kind === 'tracePlinth');
      expect(plinths.map((i) => i.p.n).sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (const lang of ['tr', 'en'] as const) {
        const texts = C.text[lang] as Record<string, string>;
        const said = [...fillVars(texts['ch010.doc.words.body'], vars, texts).matchAll(/^(\S+):\n"(.+)"$/gm)];
        const code = KEEPERS.map((k) => {
          const word = said.find((r) => r[1] === texts[`ch010.piece.${k}`])![2];
          const thing = TRACES.find((id) => texts[`ch010.word.${id}`] === word)!;
          return plinths.find((i) => i.p.iid === `a-${thing}`)!.p.n;
        });
        expect(code.join('')).toBe(secrets.puzzles['pz-center-door'].answer);
      }
    }
  });

  it('every game: the empty frames, their years and the portraits in the end fit together', () => {
    for (let n = 0; n <= 60; n++) {
      const variant = n * 7919;
      const { secrets } = C.vary(variant);
      const frames = (flags: string[]) => C.cells({ flags, reveals: {}, variant }).flatMap((c) => c.art).filter((a) => a.p.iid === 'b-frames').sort((a, b) => b.at - a.at);
      const answer = frames([]).map((a) => KEEPERS[YEARS.indexOf(Number(a.p.year))]).join(',');
      expect(answer).toBe(secrets.puzzles['pz-frames'].answer);
      expect(answer).not.toBe(KEEPERS.join(','));
      expect(frames([]).every((a) => !a.p.who)).toBe(true);
      expect(frames(['frames-set']).map((a) => a.p.who).join(',')).toBe(answer);
    }
  });

  it('every game: something glints only where the riddle says, until the mirror is found', () => {
    const spots = new Set<string>();
    for (let n = 0; n <= 60; n++) {
      const variant = n * 7919;
      const { vars, secrets } = C.vary(variant);
      const glints = (flags: string[]) => C.cells({ flags, reveals: {}, variant }).flatMap((c) => c.items).filter((i) => i.kind === 'sparkle').map((i) => i.p.iid);
      const spot = vars.riddle.replace('@ch010.riddle.', '') as keyof typeof SPOTS;
      spots.add(spot);
      expect(secrets.puzzles['pz-find-mirror'].target).toBe(SPOTS[spot]);
      expect(glints([])).toEqual([SPOTS[spot]]);
      expect(glints(['mirror-found'])).toEqual([]);
    }
    expect(spots.size).toBe(Object.keys(SPOTS).length);
  });

  it('opens both doors, lights the things and signs the book', () => {
    const at = (flags: string[], x: number, y: number) => C.cells({ flags, reveals: {} }).find((c) => c.x === x && c.y === y)!;
    const p = (flags: string[], x: number, y: number, iid: string) => at(flags, x, y).items.find((i) => i.p.iid === iid)!.p;
    expect([at([], 1, 1).ne.kind, at([], 1, 1).nw.kind]).toEqual(['wall', 'wall']);
    expect(at(['frames-set'], 1, 1).nw).toEqual({ kind: 'door', door: 56 });
    expect(at(DONE, 1, 1).ne).toEqual({ kind: 'door', door: 56 });
    expect(p(['light-on'], 1, 1, 'a-stand')).toMatchObject({ light: true, mirror: false });
    expect(p(DONE, 1, 1, 'a-stand')).toMatchObject({ light: true, mirror: true });
    expect(p([], 0, 1, 'd-clock')).toMatchObject({ at: 6 * 60 + 30, run: false });
    expect(p(['light-on'], 0, 1, 'd-clock')).toMatchObject({ at: 11 * 60 + 40, run: true });
    expect(p([], 1, 0, 'e-lamps').n).toBe(9);
    expect(p(DONE, 1, 0, 'e-lamps').n).toBe(10);
    expect(p(DONE, 1, 0, 'e-book').signed).toBe(true);
  });
});
