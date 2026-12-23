import type { ChapterDef } from '../index';
import { CH006 } from './content';
import { chapter006Cells } from './map';
import { CH006_SECRETS } from './secret';
import { CH006_TEXT } from './text';
import { vary006 } from './variant';

/** Chapter 6, the Language of Light: opens after the Stage of Strings. */
export const CHAPTER_006: ChapterDef = {
  key: 'ch006',
  content: CH006,
  secrets: CH006_SECRETS,
  text: CH006_TEXT,
  cells: chapter006Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-005',
  vary: vary006,
};
