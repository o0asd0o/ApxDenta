import { describe, expect, it } from 'vitest';

import {
  getHighlightSegments,
  scoreFuzzyMatch,
  scoreSearchableFields,
} from './fuzzy-match';

describe('fuzzy-match', () => {
  it('ranks exact, prefix, word-boundary, and substring matches in descending order', () => {
    const exact = scoreFuzzyMatch('Patient', 'Patient');
    const prefix = scoreFuzzyMatch('Pat', 'Patient Record');
    const wordBoundary = scoreFuzzyMatch('Rec', 'Patient Record');
    const inner = scoreFuzzyMatch('tie', 'Patient Record');

    expect(exact?.score).toBeGreaterThan(prefix?.score ?? 0);
    expect(prefix?.score).toBeGreaterThan(wordBoundary?.score ?? 0);
    expect(wordBoundary?.score).toBeGreaterThan(inner?.score ?? 0);
  });

  it('matches typos and subsequences and returns highlight segments that reconstruct original text', () => {
    const typo = scoreFuzzyMatch('pateint', 'Add Patient');
    expect(typo).not.toBeNull();

    const segments = getHighlightSegments('Add Patient', 'pateint');
    expect(segments.map((segment) => segment.text).join('')).toBe(
      'Add Patient',
    );
    expect(segments.some((segment) => segment.matched)).toBe(true);

    const drugTypo = scoreFuzzyMatch('amoxcilin', 'Amoxicillin 500mg');
    expect(drugTypo).not.toBeNull();

    const tightSubtitle = getHighlightSegments(
      'MedCore Dental Supply · Amoxicillin restock',
      'amoxcilin',
    );

    expect(
      tightSubtitle
        .filter((segment) => segment.matched)
        .map((segment) => segment.text),
    ).toEqual(['Amox', 'cil', 'in']);

    const subseq = scoreFuzzyMatch('stk', 'Stocks');
    expect(subseq).not.toBeNull();

    const multiWord = getHighlightSegments('Juan Dela Cruz', 'juan cruz');

    const highlightedTexts = multiWord
      .filter((segment) => segment.matched)
      .map((segment) => segment.text);

    expect(highlightedTexts).toEqual(['Juan', 'Cruz']);
  });

  it('highlights bill numbers with or without leading hash and rejects unrelated strings', () => {
    const hashSegments = getHighlightSegments('Bill #42 · ₱1,500', '#42');

    expect(
      hashSegments
        .filter((segment) => segment.matched)
        .map((segment) => segment.text),
    ).toEqual(['#42']);

    const numberSegments = getHighlightSegments('Bill #42 · ₱1,500', 'bill 42');

    expect(
      numberSegments
        .filter((segment) => segment.matched)
        .map((segment) => segment.text),
    ).toEqual(['Bill', '42']);

    expect(scoreFuzzyMatch('zzzzzz', 'Dashboard')).toBeNull();
    expect(scoreSearchableFields('zzzzzz', 'Dashboard', ['home'])).toBe(0);
  });
});
