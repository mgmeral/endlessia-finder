import type { ChapterDef } from '../index';
import { CH013 } from './content';
import { chapter013Cells } from './map';
import { CH013_SECRETS } from './secret';
import { CH013_TEXT } from './text';
import { vary013 } from './variant';

/** Chapter 13, the Dark Room: opens after the Silent Bells. */
export const CHAPTER_013: ChapterDef = {
  key: 'ch013',
  content: CH013,
  secrets: CH013_SECRETS,
  text: CH013_TEXT,
  cells: chapter013Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-012',
  vary: vary013,
};
