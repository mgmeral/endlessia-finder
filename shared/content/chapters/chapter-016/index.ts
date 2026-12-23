import type { ChapterDef } from '../index';
import { CH016 } from './content';
import { chapter016Cells } from './map';
import { CH016_SECRETS } from './secret';
import { CH016_TEXT } from './text';
import { vary016 } from './variant';

/** Chapter 16, the Broken Window: opens after the Erased Stop. */
export const CHAPTER_016: ChapterDef = {
  key: 'ch016',
  content: CH016,
  secrets: CH016_SECRETS,
  text: CH016_TEXT,
  cells: chapter016Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-015',
  vary: vary016,
};
