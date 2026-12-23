import type { ChapterDef } from '../index';
import { CH004 } from './content';
import { chapter004Cells } from './map';
import { CH004_SECRETS } from './secret';
import { CH004_TEXT } from './text';
import { vary004 } from './variant';

/** Chapter 4, the Stopped Clock: opens after the Drowned Cistern. */
export const CHAPTER_004: ChapterDef = {
  key: 'ch004',
  content: CH004,
  secrets: CH004_SECRETS,
  text: CH004_TEXT,
  cells: chapter004Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-003',
  vary: vary004,
};
