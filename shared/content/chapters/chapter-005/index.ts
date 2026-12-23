import type { ChapterDef } from '../index';
import { CH005 } from './content';
import { chapter005Cells } from './map';
import { CH005_SECRETS } from './secret';
import { CH005_TEXT } from './text';
import { vary005 } from './variant';

/** Chapter 5, the Stage of Strings: opens after the Stopped Clock. */
export const CHAPTER_005: ChapterDef = {
  key: 'ch005',
  content: CH005,
  secrets: CH005_SECRETS,
  text: CH005_TEXT,
  cells: chapter005Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-004',
  vary: vary005,
};
