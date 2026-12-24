/** What the tests of all chapters share: the text keys a chapter uses, its locks, and an answer as a player reads it. */
import type { ChapterDef } from '../../shared/content/chapters';
import { SIGN, type Step } from '../../shared/content/chapters/chapter-018/board';
import { ROOMS, arrows } from '../../shared/content/chapters/chapter-020/board';
import { BITS } from '../../shared/content/chapters/chapter-021/board';
import { PLANTS } from '../../shared/content/chapters/chapter-024/board';
import { MARKS, WAYS } from '../../shared/content/chapters/chapter-025/board';
import { LEANS, ROOMS as MINE_ROOMS } from '../../shared/content/chapters/chapter-026/board';
import { PARTS, SHADES } from '../../shared/content/chapters/chapter-027/board';
import { SYRUPS, VESSELS } from '../../shared/content/chapters/chapter-028/board';
import { STOPS } from '../../shared/content/chapters/chapter-029/board';
import { LAMPS } from '../../shared/content/chapters/chapter-030/board';
import { iidOf } from '../../shared/content/chapters/kit';
import type { LockVerb, PuzzleNode } from '../../shared/puzzle/model';
import type { IsoCell } from '../../shared/world/iso/types';

export const LANGS = ['tr', 'en'] as const;
export const verbOf = (c: ChapterDef, puzzle: string) => c.content.interactions.find((i) => i.puzzle === puzzle)?.verb as LockVerb | undefined;
export const locksOf = (c: ChapterDef) => c.content.puzzles.filter((p) => verbOf(c, p.id));

/** Short and long flashes as the texts write them. */
export const flashes = (call: string) => [...call].map((x) => (x === '.' ? '•' : '—')).join(' ');

/** The answer of a lock in the words of the texts: pieces that must all stand in the strongest hint, in this order. */
export function readable(c: ChapterDef, lock: PuzzleNode, answer: string, lang: (typeof LANGS)[number]): string[] {
  const name = (kind: string, id: string) => c.text[lang][`${c.key}.${kind}.${id}`];
  switch (verbOf(c, lock.id)) {
    case 'valves':
      return [answer.split(',').map((id) => name('colour', id)).join(', ')];
    case 'clock':
      return [answer.replace(',', lang === 'tr' ? '.' : ':')];
    case 'places':
      return answer.split(',').map((id) => name('piece', id));
    case 'lamp':
      return [flashes(answer)];
    case 'map':
      return [answer.replace(',', '')];
    case 'cords':
      return answer.split(',').map((jack, k) => `${name('line', lock.controls![k].id)} ${jack}`);
    case 'bells':
      return answer
        .split(',')
        .reduce<[string, number][]>((runs, id) => (runs.at(-1)?.[0] === id ? [...runs.slice(0, -1), [id, runs.at(-1)![1] + 1]] : [...runs, [id, 1]]), [])
        .map(([id, n]) => `${name('bell', id)} ${n}`);
    case 'plates':
      return answer.split(',').flatMap((corner, k) => (corner === 'off' ? [] : [`${lock.controls![k].id} → ${name('corner', corner)}`]));
    case 'type':
      return [answer.replaceAll(',', '')];
    case 'points':
      return [answer.split(',').flatMap((v, k) => (v === 'crossed' ? [lock.controls![k].id] : [])).join(', ')];
    case 'glass':
      return answer.split(',').map((id) => name('pane', id));
    case 'gears':
      return answer.split(',').flatMap((v, k) => (v === 'off' ? [] : [`${lock.controls![k].id} → ${v}`]));
    case 'steps':
      return [answer.split(',').map((step) => SIGN[step as Step]).join(' ')];
    case 'stamps':
      return answer.split(',').map((id) => name('city', id));
    case 'rooms':
      return answer.split(',').map((doors) => arrows(Number(doors)));
    case 'film':
    case 'pools':
    case 'mirrors':
      return [answer.toUpperCase().split(',').join(', ')];
    case 'cards':
      return answer.toUpperCase().match(/[A-I],[A-I]/g)!.map((pair) => pair.replace(',', ' + '));
    case 'dance':
      return answer.toUpperCase().split(',').map((id, k) => `${k + 1} → ${id}`);
    case 'maze':
      return [answer.split(',').flatMap((v, k) => (v === 'h' ? [lock.controls![k].id.toUpperCase()] : [])).join(', ')];
    case 'shadow':
      return answer.split(',').map((x, k) => `${name('thing', PARTS[k])}: ${name(PARTS[k], x)}`);
    case 'pour':
      return [name('syrup', answer.split(',')[0]), `${answer.split(',')[1]} ${lang === 'tr' ? 'kaşık' : 'spoons'}`];
    case 'fly':
      return answer.split(',').map((x) => name('place', x));
    case 'moods':
      return answer.split(',').map((x) => name('lamp', x));
    default:
      return [answer];
  }
}

/** Every text key the content, the hints and the lock panels ask for; the values `@key` of the variants come on top. */
export function textKeys(c: ChapterDef): Set<string> {
  const keys = new Set<string>();
  const add = (k: string | undefined) => k && keys.add(k);
  const { content, secrets, key } = c;
  add(content.title);
  add(content.intro);
  for (const a of content.areas) add(a.title);
  for (const x of content.items) (add(x.title), add(x.text));
  for (const x of content.clues) add(x.text);
  for (const x of content.documents) {
    add(x.title);
    add(x.body);
    for (const r of x.table ?? []) add(`${key}.symbol.${r.symbol}`);
  }
  for (const x of content.records) (add(x.title), add(x.quote));
  for (const x of content.collectibles) add(x.title);
  for (const i of content.interactions) {
    add(i.title);
    add(i.text);
    for (const a of i.after ?? []) (add(a.text), add(a.title));
    for (const t of Object.values(i.useText ?? {})) add(t);
  }
  for (const h of Object.values(secrets.hints)) h.forEach(add);
  for (const p of locksOf(c)) {
    const verb = verbOf(c, p.id);
    if (verb === 'valves') for (const s of p.steps ?? []) add(`${key}.colour.${s}`);
    if (verb === 'places') {
      for (const x of p.controls!) add(`${key}.place.${x.id}`);
      for (const o of p.controls![0].options) add(`${key}.piece.${o}`);
    }
    if (verb === 'cords') for (const x of p.controls!) add(`${key}.line.${x.id}`);
    if (verb === 'bells') for (const x of p.steps!) add(`${key}.bell.${x}`);
    if (verb === 'plates') for (const o of p.controls![0].options) if (o !== 'off') add(`${key}.corner.${o}`);
    if (verb === 'type') for (const x of ['paper', 'line']) add(`${key}.headline.${x}`);
    if (verb === 'points') for (const x of ['siding', 'platform']) add(`${key}.board.${x}`);
    if (verb === 'glass')
      for (const { id, options } of p.controls ?? []) {
        add(`${key}.at.${id}`);
        for (const o of options ?? []) add(`${key}.pane.${o}`);
      }
    if (verb === 'stamps') for (const x of p.steps!) add(`${key}.city.${x}`);
    if (verb === 'rooms') for (const x of ROOMS) add(`${key}.room.${x}`);
    if (verb === 'film') for (const x of BITS) for (const way of ['on', 'off']) add(`${key}.event.${x}-${way}`);
    if (verb === 'dance') for (const x of PLANTS) add(`${key}.plant.${x}`);
    if (verb === 'maze') {
      for (const x of [...MARKS, 'house', 'gate']) add(`${key}.mark.${x}`);
      for (const x of WAYS) add(`${key}.way.${x}`);
    }
    if (verb === 'mirrors') {
      for (const x of [...MINE_ROOMS, 'lamp', 'deep']) add(`${key}.room.${x}`);
      for (const x of LEANS) add(`${key}.lean.${x}`);
    }
    if (verb === 'shadow') {
      for (const p of PARTS) {
        add(`${key}.thing.${p}`);
        for (const x of SHADES[p]) add(`${key}.${p}.${x}`);
      }
    }
    if (verb === 'pour') {
      for (const x of SYRUPS) add(`${key}.syrup.${x}`);
      for (const x of VESSELS) add(`${key}.vessel.${x}`);
    }
    if (verb === 'fly') for (const x of [...STOPS, 'hangar']) add(`${key}.place.${x}`);
    if (verb === 'moods') for (const x of LAMPS) add(`${key}.lamp.${x}`);
    if (verb === 'map') {
      for (const r of Object.values(secrets.reveals) as { marks?: object }[]) for (const m of Object.keys(r.marks ?? {})) add(`${key}.mark.${m}`);
    }
  }
  return keys;
}

/** The interaction ids of everything drawn in these rooms. */
export const onMap = (cells: IsoCell[]) => new Set(cells.flatMap((r) => [...r.items.map((_, k) => iidOf(r, `i${k}`)), ...r.art.map((_, k) => iidOf(r, `a${k}`))]));
