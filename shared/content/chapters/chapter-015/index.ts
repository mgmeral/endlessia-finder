import type { ChapterDef } from '../index';
import { CH015 } from './content';
import { chapter015Cells } from './map';
import { CH015_SECRETS } from './secret';
import { CH015_TEXT } from './text';
import { vary015 } from './variant';

/** Chapter 15, the Erased Stop: opens after the Unprinted Issue. */
export const CHAPTER_015: ChapterDef = {
  key: 'ch015',
  content: CH015,
  secrets: CH015_SECRETS,
  text: CH015_TEXT,
  cells: chapter015Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-014',
  vary: vary015,
};
