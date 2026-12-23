import type { ChapterDef } from '../index';
import { CH012 } from './content';
import { chapter012Cells } from './map';
import { CH012_SECRETS } from './secret';
import { CH012_TEXT } from './text';
import { vary012 } from './variant';

/** Chapter 12, the Silent Bells: opens after the Ringing Line. */
export const CHAPTER_012: ChapterDef = {
  key: 'ch012',
  content: CH012,
  secrets: CH012_SECRETS,
  text: CH012_TEXT,
  cells: chapter012Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-011',
  vary: vary012,
};
