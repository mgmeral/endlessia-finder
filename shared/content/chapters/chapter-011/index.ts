import type { ChapterDef } from '../index';
import { CH011 } from './content';
import { chapter011Cells } from './map';
import { CH011_SECRETS } from './secret';
import { CH011_TEXT } from './text';
import { vary011 } from './variant';

/** Chapter 11, the Ringing Line: opens after Meridian and starts the second story. */
export const CHAPTER_011: ChapterDef = {
  key: 'ch011',
  content: CH011,
  secrets: CH011_SECRETS,
  text: CH011_TEXT,
  cells: chapter011Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-010',
  vary: vary011,
};
