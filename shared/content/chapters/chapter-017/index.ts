import type { ChapterDef } from '../index';
import { CH017 } from './content';
import { chapter017Cells } from './map';
import { CH017_SECRETS } from './secret';
import { CH017_TEXT } from './text';
import { vary017 } from './variant';

/** Chapter 17, the Still Stone: opens after the Broken Window. */
export const CHAPTER_017: ChapterDef = {
  key: 'ch017',
  content: CH017,
  secrets: CH017_SECRETS,
  text: CH017_TEXT,
  cells: chapter017Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-016',
  vary: vary017,
};
