import type { ChapterContent, ChapterSecrets, Id } from '../../puzzle/model';
import type { IsoCell } from '../../world/iso/types';
import { CHAPTER_001 } from './chapter-001';
import { CHAPTER_002 } from './chapter-002';
import { CHAPTER_003 } from './chapter-003';
import { CHAPTER_004 } from './chapter-004';
import { CHAPTER_005 } from './chapter-005';
import { CHAPTER_006 } from './chapter-006';
import { CHAPTER_007 } from './chapter-007';
import { CHAPTER_008 } from './chapter-008';
import { CHAPTER_009 } from './chapter-009';
import { CHAPTER_010 } from './chapter-010';
import { CHAPTER_011 } from './chapter-011';
import { CHAPTER_012 } from './chapter-012';
import { CHAPTER_013 } from './chapter-013';
import { CHAPTER_014 } from './chapter-014';
import { CHAPTER_015 } from './chapter-015';
import { CHAPTER_016 } from './chapter-016';
import { CHAPTER_017 } from './chapter-017';
import { CHAPTER_018 } from './chapter-018';
import { CHAPTER_019 } from './chapter-019';
import { CHAPTER_020 } from './chapter-020';
import { CHAPTER_021 } from './chapter-021';
import { CHAPTER_022 } from './chapter-022';
import { CHAPTER_023 } from './chapter-023';
import { CHAPTER_024 } from './chapter-024';
import { CHAPTER_025 } from './chapter-025';
import { CHAPTER_026 } from './chapter-026';
import { CHAPTER_027 } from './chapter-027';
import { CHAPTER_028 } from './chapter-028';
import { CHAPTER_029 } from './chapter-029';
import { CHAPTER_030 } from './chapter-030';
import type { MapView } from './kit';

/** Turkish and English texts of a chapter (U-6). */
export type ChapterText = Record<'tr' | 'en', Record<string, string>>;

/** Everything that makes one chapter: what it is, how it is solved, what it says and what it looks like. */
export interface ChapterDef {
  /** Prefix of its text keys, e.g. `ch001`. */
  key: string;
  content: ChapterContent;
  secrets: ChapterSecrets;
  text: ChapterText;
  cells(view: MapView): IsoCell[];
  /** The room the designed game (variant 0) starts in; other games start where `vary` says. */
  start: { x: number; y: number };
  /** Opens once this chapter is completed; without it the chapter is open from the start. */
  after?: Id;
  /** What changes from game to game; variant 0 must give the chapter as designed (`start`, `secrets`). */
  vary(variant: number): Variation;
}

/** One game of a chapter: the room it starts in, its answers, and the values its texts fill in (`{code}`). */
export interface Variation {
  start: { x: number; y: number };
  secrets: ChapterSecrets;
  vars: Record<string, string>;
}

/** The chapters in play order. */
export const CHAPTERS: readonly ChapterDef[] = [CHAPTER_001, CHAPTER_002, CHAPTER_003, CHAPTER_004, CHAPTER_005, CHAPTER_006, CHAPTER_007, CHAPTER_008, CHAPTER_009, CHAPTER_010, CHAPTER_011, CHAPTER_012, CHAPTER_013, CHAPTER_014, CHAPTER_015, CHAPTER_016, CHAPTER_017, CHAPTER_018, CHAPTER_019, CHAPTER_020, CHAPTER_021, CHAPTER_022, CHAPTER_023, CHAPTER_024, CHAPTER_025, CHAPTER_026, CHAPTER_027, CHAPTER_028, CHAPTER_029, CHAPTER_030];

export const chapterById = (id: Id) => CHAPTERS.find((c) => c.content.id === id);
