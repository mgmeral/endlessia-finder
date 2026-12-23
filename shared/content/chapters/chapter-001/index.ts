import type { ChapterDef } from '../index';
import { CH001 } from './content';
import { chapter001Cells } from './map';
import { CH001_SECRETS } from './secret';
import { CH001_TEXT } from './text';
import { vary001 } from './variant';

export const CHAPTER_001: ChapterDef = {
  key: 'ch001',
  content: CH001,
  secrets: CH001_SECRETS,
  text: CH001_TEXT,
  cells: chapter001Cells,
  start: { x: 1, y: 1 },
  vary: vary001,
};
