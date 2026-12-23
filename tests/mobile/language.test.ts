/**
 * VS-007: Turkish and English content (U-6). Every key in both languages, nothing empty, English
 * without Turkish letters, and the chapter fair in both: the code follows from the journal's words
 * and the wall's order alone (04 §4 rule 1).
 */
import { describe, expect, it, vi } from 'vitest';
import { CH001_SECRETS } from '../../shared/content/chapters/chapter-001/secret';
import { CH001_TEXT } from '../../shared/content/chapters/chapter-001/text';

// src/i18n reads the browser's language when it loads; give it a minimal browser
vi.hoisted(() => {
  vi.stubGlobal('location', { search: '' });
  vi.stubGlobal('navigator', { languages: ['en'], language: 'en' });
  vi.stubGlobal('document', { documentElement: {} });
});
const { mobileStringsFor } = await import('../../src/mobile/strings');

const TR_ONLY = /[çğıöşüÇĞİÖŞÜ]/;

describe('chapter texts', () => {
  it.each(['tr', 'en'] as const)('%s has no empty or padded text', (lang) => {
    for (const [k, v] of Object.entries(CH001_TEXT[lang])) {
      expect(v.trim(), k).toBe(v);
      expect(v.length, k).toBeGreaterThan(0);
    }
  });

  it('English has no Turkish letters, and Turkish texts are translated (not copies)', () => {
    for (const [k, v] of Object.entries(CH001_TEXT.en)) expect(TR_ONLY.test(v), `${k}: ${v}`).toBe(false);
    const same = Object.keys(CH001_TEXT.tr).filter((k) => CH001_TEXT.tr[k] === CH001_TEXT.en[k]);
    expect(same).toEqual([]);
  });

  const NUM = {
    tr: { bir: 1, iki: 2, ikidir: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9 } as Record<string, number>,
    en: { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 } as Record<string, number>,
  };
  const NAME = {
    tr: { crescent: 'Hilal', eye: 'Göz', key: 'Anahtar', star: 'Yıldız' },
    en: { crescent: 'Crescent', eye: 'Eye', key: 'Key', star: 'Star' },
  };

  it.each(['tr', 'en'] as const)('in %s the journal and the inscription give exactly the lock code', (lang) => {
    const body = CH001_TEXT[lang]['ch001.doc.journal.body'];
    const order = CH001_SECRETS.reveals['rv-inscription'].symbols;
    const code = order
      .map((sym) => {
        const name = NAME[lang][sym as keyof (typeof NAME)['tr']];
        // the number word that follows the symbol's name in the journal
        const m = body.match(new RegExp(`${name}\\s+(?:is\\s+)?([\\p{L}]+)`, 'u'));
        expect(m, `${lang}: ${name}`).not.toBeNull();
        const n = NUM[lang][m![1].toLocaleLowerCase(lang)];
        expect(n, `${lang}: ${m![1]}`).toBeTypeOf('number');
        return String(n);
      })
      .join('');
    expect(code).toBe(CH001_SECRETS.puzzles['pz-archive-lock'].answer);
  });

  it.each(['tr', 'en'] as const)('in %s the symbol names match the chart and the strong lock hint matches the answer', (lang) => {
    for (const [id, name] of Object.entries(NAME[lang])) expect(CH001_TEXT[lang][`ch001.symbol.${id}`]).toBe(name);
    for (const name of Object.values(NAME[lang])) expect(CH001_TEXT[lang]['ch001.c-symbol-chart.text']).toContain(name);
    // the code changes from game to game: the text only holds its place (tests/puzzle/variants.test.ts)
    expect(CH001_TEXT[lang]['ch001.hint.lock.3']).toContain('{code}');
  });

  it('weaker hints never give the code away', () => {
    const answer = CH001_SECRETS.puzzles['pz-archive-lock'].answer;
    for (const lang of ['tr', 'en'] as const)
      for (const [k, v] of Object.entries(CH001_TEXT[lang])) if (k !== 'ch001.hint.lock.3') expect(v.includes(answer), k).toBe(false);
  });
});

describe('app texts', () => {
  it('Turkish and English have the same keys, none empty, placeholders kept', () => {
    const tr = mobileStringsFor('tr') as Record<string, unknown>;
    const en = mobileStringsFor('en') as Record<string, unknown>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(tr).sort());
    for (const k of Object.keys(tr)) {
      const a = tr[k];
      const b = en[k];
      if (Array.isArray(a)) {
        expect((b as string[]).length, k).toBe(a.length);
        continue;
      }
      expect(String(a).length, k).toBeGreaterThan(0);
      expect(String(b).length, k).toBeGreaterThan(0);
      expect(String(b).match(/\{\w+\}/g), k).toEqual(String(a).match(/\{\w+\}/g));
      expect(TR_ONLY.test(String(b)), `${k}: ${b}`).toBe(false);
    }
  });

  it('every other device language falls back to English', () => {
    expect(mobileStringsFor('de')).toBe(mobileStringsFor('en'));
  });
});
