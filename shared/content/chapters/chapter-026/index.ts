import type { ChapterDef } from '../index';
import { CH026 } from './content';
import { chapter026Cells } from './map';
import { CH026_SECRETS } from './secret';
import { CH026_TEXT } from './text';
import { vary026 } from './variant';

/** Chapter 26, The Deepest Room: opens after The Middle of the Hedges. The first room the player has to light. */
export const CHAPTER_026: ChapterDef = {
  key: 'ch026',
  content: CH026,
  secrets: CH026_SECRETS,
  text: CH026_TEXT,
  cells: chapter026Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-025',
  vary: vary026,
};
