import type { ChapterDef } from '../index';
import { CH024 } from './content';
import { chapter024Cells } from './map';
import { CH024_SECRETS } from './secret';
import { CH024_TEXT } from './text';
import { vary024 } from './variant';

/** Chapter 24, What Did the Bee Say?: opens after the Canal That Went Uphill. */
export const CHAPTER_024: ChapterDef = {
  key: 'ch024',
  content: CH024,
  secrets: CH024_SECRETS,
  text: CH024_TEXT,
  cells: chapter024Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-023',
  vary: vary024,
};
