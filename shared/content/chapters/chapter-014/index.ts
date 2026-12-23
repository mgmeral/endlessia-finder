import type { ChapterDef } from '../index';
import { CH014 } from './content';
import { chapter014Cells } from './map';
import { CH014_SECRETS } from './secret';
import { CH014_TEXT } from './text';
import { vary014 } from './variant';

/** Chapter 14, the Unprinted Issue: opens after the Dark Room. */
export const CHAPTER_014: ChapterDef = {
  key: 'ch014',
  content: CH014,
  secrets: CH014_SECRETS,
  text: CH014_TEXT,
  cells: chapter014Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-013',
  vary: vary014,
};
