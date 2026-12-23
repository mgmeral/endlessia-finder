import type { ChapterDef } from '../index';
import { CH003 } from './content';
import { chapter003Cells } from './map';
import { CH003_SECRETS } from './secret';
import { CH003_TEXT } from './text';
import { vary003 } from './variant';

export const CHAPTER_003: ChapterDef = {
  key: 'ch003',
  content: CH003,
  secrets: CH003_SECRETS,
  text: CH003_TEXT,
  cells: chapter003Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-002',
  vary: vary003,
};
