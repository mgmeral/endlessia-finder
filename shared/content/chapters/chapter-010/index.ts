import type { ChapterDef } from '../index';
import { CH010 } from './content';
import { chapter010Cells } from './map';
import { CH010_SECRETS } from './secret';
import { CH010_TEXT } from './text';
import { vary010 } from './variant';

/** Chapter 10, Meridian: opens after the Paper World. The end of the first story, not of the game. */
export const CHAPTER_010: ChapterDef = {
  key: 'ch010',
  content: CH010,
  secrets: CH010_SECRETS,
  text: CH010_TEXT,
  cells: chapter010Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-009',
  vary: vary010,
};
