import type { ChapterDef } from '../index';
import { CH002 } from './content';
import { chapter002Cells } from './map';
import { CH002_SECRETS } from './secret';
import { CH002_TEXT } from './text';
import { vary002 } from './variant';

export const CHAPTER_002: ChapterDef = {
  key: 'ch002',
  content: CH002,
  secrets: CH002_SECRETS,
  text: CH002_TEXT,
  cells: chapter002Cells,
  start: { x: 1, y: 1 },
  after: 'chapter-001',
  vary: vary002,
};
