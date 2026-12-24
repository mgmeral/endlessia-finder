import type { ChapterDef } from '../index';
import { CH018 } from './content';
import { chapter018Cells } from './map';
import { CH018_SECRETS } from './secret';
import { CH018_TEXT } from './text';
import { vary018 } from './variant';

/** Chapter 18, the Forgetful Duck: opens after the Still Stone. */
export const CHAPTER_018: ChapterDef = {
  key: 'ch018',
  content: CH018,
  secrets: CH018_SECRETS,
  text: CH018_TEXT,
  cells: chapter018Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-017',
  vary: vary018,
};
