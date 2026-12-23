import type { ChapterDef } from '../index';
import { CH008 } from './content';
import { chapter008Cells } from './map';
import { CH008_SECRETS } from './secret';
import { CH008_TEXT } from './text';
import { vary008 } from './variant';

/** Chapter 8, Counterweight: opens after the Glass Garden. */
export const CHAPTER_008: ChapterDef = {
  key: 'ch008',
  content: CH008,
  secrets: CH008_SECRETS,
  text: CH008_TEXT,
  cells: chapter008Cells,
  start: { x: 0, y: 1 },
  after: 'chapter-007',
  vary: vary008,
};
