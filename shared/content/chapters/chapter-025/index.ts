import type { ChapterDef } from '../index';
import { CH025 } from './content';
import { chapter025Cells } from './map';
import { CH025_SECRETS } from './secret';
import { CH025_TEXT } from './text';
import { vary025 } from './variant';

/** Chapter 25, The Middle of the Hedges: opens after What Did the Bee Say?. Half of the fifty rooms. */
export const CHAPTER_025: ChapterDef = {
  key: 'ch025',
  content: CH025,
  secrets: CH025_SECRETS,
  text: CH025_TEXT,
  cells: chapter025Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-024',
  vary: vary025,
};
