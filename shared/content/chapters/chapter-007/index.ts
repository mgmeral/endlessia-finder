import type { ChapterDef } from '../index';
import { CH007 } from './content';
import { chapter007Cells } from './map';
import { CH007_SECRETS } from './secret';
import { CH007_TEXT } from './text';
import { vary007 } from './variant';

/** Chapter 7, the Glass Garden: opens after the Language of Light. */
export const CHAPTER_007: ChapterDef = {
  key: 'ch007',
  content: CH007,
  secrets: CH007_SECRETS,
  text: CH007_TEXT,
  cells: chapter007Cells,
  start: { x: 1, y: 0 },
  after: 'chapter-006',
  vary: vary007,
};
