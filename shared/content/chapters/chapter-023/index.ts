import type { ChapterDef } from '../index';
import { CH023 } from './content';
import { chapter023Cells } from './map';
import { CH023_SECRETS } from './secret';
import { CH023_TEXT } from './text';
import { vary023 } from './variant';

/** Chapter 23, the Canal That Went Uphill: opens after Half a Carpet. */
export const CHAPTER_023: ChapterDef = {
  key: 'ch023',
  content: CH023,
  secrets: CH023_SECRETS,
  text: CH023_TEXT,
  cells: chapter023Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-022',
  vary: vary023,
};
