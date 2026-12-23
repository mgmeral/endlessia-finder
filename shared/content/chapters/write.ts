import type { ChapterContent, ClueShow, Effect, Interaction, PuzzleNode, Requirement } from '../../puzzle/model';

/**
 * Short forms for a chapter's content, so that a chapter reads as what is in it. `key` is the prefix
 * of its texts (`ch004`); every id below gets its text keys from its own name.
 */
export function writer(key: string) {
  const clue = (id: string): Effect => ({ type: 'grantClue', id: `clue-${id}` });
  const inside = (area: string): Requirement => ({ type: 'area', id: area });
  return {
    clue,
    flag: (id: string): Effect => ({ type: 'setFlag', id }),
    open: (area: string): Effect => ({ type: 'unlockArea', id: area }),
    /** Something to tap: title and text come from its id. */
    look: (iid: string, area: string, extra: Partial<Interaction> = {}): Interaction => ({ iid, area, title: `${key}.${iid}.title`, text: `${key}.${iid}.text`, ...extra }),
    /** What the sheet says once `flag` is set; the last one that holds is shown. */
    then: (iid: string, ...steps: [flag: string, name: string][]) => ({ after: steps.map(([flag, name]) => ({ flag, text: `${key}.${iid}.${name}` })) }),
    areas: (...list: [id: string, x: number, y: number][]): ChapterContent['areas'] => list.map(([id, x, y]) => ({ id, cell: { x, y }, title: `${key}.area.${id}` })),
    thing: (id: string): ChapterContent['items'][number] => ({ id: `item-${id}`, title: `${key}.item.${id}.title`, text: `${key}.item.${id}.text` }),
    note: (id: string, show?: ClueShow): ChapterContent['clues'][number] => ({ id: `clue-${id}`, kind: show && 'seal' in show ? 'symbol' : 'note', text: `${key}.clue.${id}`, ...(show && { show }) }),
    doc: (id: string): ChapterContent['documents'][number] => ({ id: `doc-${id}`, title: `${key}.doc.${id}.title`, body: `${key}.doc.${id}.body` }),
    /** A page that has to be read: `doc-<doc>` at `target` gives its clues. */
    read: (id: string, area: string, target: string, doc: string, ...clues: string[]): PuzzleNode => ({
      id,
      type: 'document',
      area,
      target,
      requires: [inside(area)],
      onSolve: [...clues.map(clue), { type: 'grantDocument', id: `doc-${doc}` }],
    }),
    /** Something hidden: a look at the right object finds it. */
    find: (id: string, area: string, ...onSolve: Effect[]): PuzzleNode => ({ id, type: 'hidden-object', area, requires: [inside(area)], onSolve }),
    /** An item used on the right object; it is used up. */
    use: (id: string, area: string, item: string, ...onSolve: Effect[]): PuzzleNode => ({
      id,
      type: 'environmental-reveal',
      area,
      requires: [{ type: 'item', id: item }, inside(area)],
      onSolve: [...onSolve, { type: 'consumeItem', id: item }],
    }),
    /** The thinking before a lock: which clues its answer comes from. */
    deduce: (id: string, lock: string, ...clues: string[]): PuzzleNode => ({ id, type: 'symbol-cipher', completesWith: lock, requires: clues.map((c) => ({ type: 'clue', id: `clue-${c}` })), onSolve: [] }),
    /** The end of a chapter: the record taken from its case. */
    record: (area: string, target: string, record: string): PuzzleNode => ({
      id: 'pz-collect-record',
      type: 'document',
      area,
      target,
      requires: [inside(area)],
      onSolve: [{ type: 'grantRecord', id: record }, { type: 'setFlag', id: 'record-taken' }, { type: 'completeChapter' }],
    }),
    /** The three hints of a puzzle, weakest first. */
    hints: (name: string): [string, string, string] => [`${key}.hint.${name}.1`, `${key}.hint.${name}.2`, `${key}.hint.${name}.3`],
  };
}
