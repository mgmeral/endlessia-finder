/** CHAPTER-003 content, map and texts, and the order its variants give the valves. */
import { describe, expect, it } from 'vitest';
import { iidOf } from '../../shared/content/chapters/kit';
import { CH003, VALVES } from '../../shared/content/chapters/chapter-003/content';
import { chapter003Cells } from '../../shared/content/chapters/chapter-003/map';
import { CH003_SECRETS } from '../../shared/content/chapters/chapter-003/secret';
import { CH003_TEXT } from '../../shared/content/chapters/chapter-003/text';
import { layout003, vary003 } from '../../shared/content/chapters/chapter-003/variant';
import { apply, initialState } from '../../shared/puzzle/engine';
import { solve, validateChapter } from '../../shared/puzzle/graph';
import { PAINTS } from '../../src/assets/procedural/paints';
import { inspectView } from '../../src/mobile/chapter/flow';

const TR_ONLY = /[çğıöşüÇĞİÖŞÜ]/;

describe('chapter-003 content', () => {
  it('is valid', () => {
    expect(validateChapter(CH003, CH003_SECRETS)).toEqual([]);
  });

  it('is solved end to end by the solver', () => {
    const r = solve(CH003, CH003_SECRETS, 1);
    expect(r.completed).toBe(true);
    expect(r.state.solved.sort()).toEqual(CH003.puzzles.map((p) => p.id).sort());
    expect(r.actions).toEqual([
      { type: 'activate', iid: 'c-log' },
      { type: 'examine', iid: 'd-brush-bucket' },
      { type: 'use', item: 'item-wire-brush', iid: 'a-gauge' },
      { type: 'examine', iid: 'd-boiler-pipe' },
      { type: 'submit', puzzle: 'pz-valves', answer: 'green,blue,white,yellow,red' },
      { type: 'activate', iid: 'e-record-case' },
    ]);
    expect(r.state.records).toEqual(['record-meridian-003']);
  });

  it('keeps the painted lines out of the state until the gauge is clean, and the cistern shut until the order', () => {
    const s0 = initialState(CH003, 0);
    const look = apply(CH003, CH003_SECRETS, s0, { type: 'examine', iid: 'a-gauge' }, 0);
    expect(look.outcome).toBe('ok');
    expect(look.state.reveals).toEqual({});
    expect(inspectView(CH003, look.state, 'a-gauge')).toMatchObject({ verb: null, colours: null });
    // the lines as painted, bottom up: the boiler's exception was missed
    const painted = [...CH003_SECRETS.reveals['rv-marks'].colours].reverse().join(',');
    expect(apply(CH003, CH003_SECRETS, s0, { type: 'submit', puzzle: 'pz-valves', answer: painted }, 0).outcome).toBe('wrong');
    expect(apply(CH003, CH003_SECRETS, s0, { type: 'activate', iid: 'e-record-case' }, 0).outcome).toBe('locked');
  });

  it('shows the lines and the pipe in the sheet once found, and no valve button once they are open', () => {
    const s = solve(CH003, CH003_SECRETS, 1).state;
    expect(inspectView(CH003, initialState(CH003, 0), 'b-valves')?.verb).toBe('valves');
    expect(inspectView(CH003, s, 'b-valves')).toMatchObject({ text: 'ch003.b-valves.open', verb: null });
    expect(inspectView(CH003, s, 'a-gauge')?.colours).toEqual(CH003_SECRETS.reveals['rv-marks'].colours);
    expect(inspectView(CH003, s, 'd-boiler-pipe')?.colours).toEqual(['red']);
  });

  it('every game: the lines from the bottom up, the boiler last, and the exception always matters', () => {
    for (let n = 1; n <= 300; n++) {
      const l = layout003(n * 7919);
      const upwards = [...l.marks].reverse();
      const answer = vary003(n * 7919).secrets.puzzles['pz-valves'].answer!.split(',');
      expect([...answer].sort()).toEqual([...VALVES].sort());
      expect(answer.at(-1)).toBe(l.boiler);
      expect(answer.slice(0, -1)).toEqual(upwards.filter((c) => c !== l.boiler));
      expect(answer).not.toEqual(upwards);
    }
  });
});

describe('chapter-003 texts', () => {
  const keys = new Set<string>();
  const add = (k: string | undefined) => k && keys.add(k);
  add(CH003.title);
  add(CH003.intro);
  for (const a of CH003.areas) add(a.title);
  for (const x of CH003.items) (add(x.title), add(x.text));
  for (const x of CH003.clues) add(x.text);
  for (const x of CH003.documents) (add(x.title), add(x.body));
  for (const x of CH003.records) (add(x.title), add(x.quote));
  for (const x of CH003.collectibles) add(x.title);
  for (const i of CH003.interactions) {
    add(i.title);
    add(i.text);
    for (const a of i.after ?? []) (add(a.text), add(a.title));
    for (const t of Object.values(i.useText ?? {})) add(t);
  }
  for (const c of VALVES) add(`ch003.colour.${c}`);
  for (const h of Object.values(CH003_SECRETS.hints)) h.forEach(add);

  it.each(['tr', 'en'] as const)('has every key in %s, none unused, empty or padded', (lang) => {
    expect(Object.keys(CH003_TEXT[lang]).sort()).toEqual([...keys].sort());
    for (const [k, v] of Object.entries(CH003_TEXT[lang])) expect(v.trim() || '(empty)', k).toBe(v);
  });

  it('is written without Turkish letters in English', () => {
    for (const [k, v] of Object.entries(CH003_TEXT.en)) expect(TR_ONLY.test(v), `${k}: ${v}`).toBe(false);
  });

  it('has a paint for every valve', () => {
    expect(Object.keys(PAINTS)).toEqual(VALVES);
  });
});

describe('chapter-003 map', () => {
  it('puts every area on its cell and every object on the map', () => {
    const cells = chapter003Cells({ flags: [], reveals: {} });
    for (const a of CH003.areas) expect(cells.some((c) => c.x === a.cell.x && c.y === a.cell.y)).toBe(true);
    const onMap = new Set<string>();
    for (const c of cells) {
      c.items.forEach((_, k) => onMap.add(iidOf(c, `i${k}`) ?? ''));
      c.art.forEach((_, k) => onMap.add(iidOf(c, `a${k}`) ?? ''));
    }
    expect(CH003.interactions.map((i) => i.iid).filter((iid) => !onMap.has(iid))).toEqual([]);
  });

  const hall = (flags: string[], reveals = {}) => chapter003Cells({ flags, reveals }).find((c) => c.x === 1 && c.y === 1)!;

  it('opens the cistern wall only once it is drained', () => {
    expect(hall([]).ne.kind).toBe('wall');
    expect(hall(['drained']).ne).toEqual({ kind: 'door', door: 56 });
    expect(hall(['drained']).art.some((a) => a.asset === 'floodDoor')).toBe(false);
  });

  it('paints the gauge only from the reveal', () => {
    const gauge = (reveals = {}) => hall([], reveals).art.find((a) => a.asset === 'waterGauge')!;
    expect(gauge().p.marks).toBeUndefined();
    expect(gauge({ 'rv-marks': CH003_SECRETS.reveals['rv-marks'] }).p.marks).toBe('yellow,red,white,blue,green');
  });
});
