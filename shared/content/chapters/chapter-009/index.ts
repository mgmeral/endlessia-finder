import type { ChapterDef } from '../index';
import { CH009 } from './content';
import { chapter009Cells } from './map';
import { CH009_SECRETS } from './secret';
import { CH009_TEXT } from './text';
import { vary009 } from './variant';

/** Chapter 9, the Paper World: opens after Counterweight. */
export const CHAPTER_009: ChapterDef = {
  key: 'ch009',
  content: CH009,
  secrets: CH009_SECRETS,
  text: CH009_TEXT,
  cells: chapter009Cells,
  start: { x: 2, y: 2 },
  after: 'chapter-008',
  vary: vary009,
};
