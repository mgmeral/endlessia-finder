import type { ChapterDef } from '../index';
import { CH030 } from './content';
import { chapter030Cells } from './map';
import { CH030_SECRETS } from './secret';
import { CH030_TEXT } from './text';
import { vary030 } from './variant';

/** Chapter 30, The Moody Lamps: opens after The Sleeping Balloon. The one who lights the lamps is at home. */
export const CHAPTER_030: ChapterDef = {
  key: 'ch030',
  content: CH030,
  secrets: CH030_SECRETS,
  text: CH030_TEXT,
  cells: chapter030Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-029',
  vary: vary030,
};
