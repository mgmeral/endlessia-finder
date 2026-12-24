import type { ChapterDef } from '../index';
import { CH021 } from './content';
import { chapter021Cells } from './map';
import { CH021_SECRETS } from './secret';
import { CH021_TEXT } from './text';
import { vary021 } from './variant';

/** Chapter 21, the Cut Film: opens after the Open Door. */
export const CHAPTER_021: ChapterDef = {
  key: 'ch021',
  content: CH021,
  secrets: CH021_SECRETS,
  text: CH021_TEXT,
  cells: chapter021Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-020',
  vary: vary021,
};
