import type { ChapterDef } from '../index';
import { CH022 } from './content';
import { chapter022Cells } from './map';
import { CH022_SECRETS } from './secret';
import { CH022_TEXT } from './text';
import { vary022 } from './variant';

/** Chapter 22, Half a Carpet: opens after the Cut Film. */
export const CHAPTER_022: ChapterDef = {
  key: 'ch022',
  content: CH022,
  secrets: CH022_SECRETS,
  text: CH022_TEXT,
  cells: chapter022Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-021',
  vary: vary022,
};
