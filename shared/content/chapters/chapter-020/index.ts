import type { ChapterDef } from '../index';
import { CH020 } from './content';
import { chapter020Cells } from './map';
import { CH020_SECRETS } from './secret';
import { CH020_TEXT } from './text';
import { vary020 } from './variant';

/** Chapter 20, the Open Door: opens after the Waiting Letter. */
export const CHAPTER_020: ChapterDef = {
  key: 'ch020',
  content: CH020,
  secrets: CH020_SECRETS,
  text: CH020_TEXT,
  cells: chapter020Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-019',
  vary: vary020,
};
