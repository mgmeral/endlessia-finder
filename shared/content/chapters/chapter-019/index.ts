import type { ChapterDef } from '../index';
import { CH019 } from './content';
import { chapter019Cells } from './map';
import { CH019_SECRETS } from './secret';
import { CH019_TEXT } from './text';
import { vary019 } from './variant';

/** Chapter 19, the Waiting Letter: opens after the Forgetful Duck. */
export const CHAPTER_019: ChapterDef = {
  key: 'ch019',
  content: CH019,
  secrets: CH019_SECRETS,
  text: CH019_TEXT,
  cells: chapter019Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-018',
  vary: vary019,
};
