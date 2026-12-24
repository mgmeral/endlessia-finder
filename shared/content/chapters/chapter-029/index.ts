import type { ChapterDef } from '../index';
import { CH029 } from './content';
import { chapter029Cells } from './map';
import { CH029_SECRETS } from './secret';
import { CH029_TEXT } from './text';
import { vary029 } from './variant';

/** Chapter 29, The Sleeping Balloon: opens after The Unfinished Prescription. The night somebody counted fifty dark windows. */
export const CHAPTER_029: ChapterDef = {
  key: 'ch029',
  content: CH029,
  secrets: CH029_SECRETS,
  text: CH029_TEXT,
  cells: chapter029Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-028',
  vary: vary029,
};
