import type { ChapterDef } from '../index';
import { CH028 } from './content';
import { chapter028Cells } from './map';
import { CH028_SECRETS } from './secret';
import { CH028_TEXT } from './text';
import { vary028 } from './variant';

/** Chapter 28, The Unfinished Prescription: opens after The Wanted Shadow. Why somebody began to light a lamp every night. */
export const CHAPTER_028: ChapterDef = {
  key: 'ch028',
  content: CH028,
  secrets: CH028_SECRETS,
  text: CH028_TEXT,
  cells: chapter028Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-027',
  vary: vary028,
};
