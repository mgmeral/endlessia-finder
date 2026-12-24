import type { ChapterDef } from '../index';
import { CH027 } from './content';
import { chapter027Cells } from './map';
import { CH027_SECRETS } from './secret';
import { CH027_TEXT } from './text';
import { vary027 } from './variant';

/** Chapter 27, The Wanted Shadow: opens after The Deepest Room. The one who lights the lamps is seen for the first time. */
export const CHAPTER_027: ChapterDef = {
  key: 'ch027',
  content: CH027,
  secrets: CH027_SECRETS,
  text: CH027_TEXT,
  cells: chapter027Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-026',
  vary: vary027,
};
