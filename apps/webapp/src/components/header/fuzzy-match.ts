export type HighlightRange = readonly [number, number];

export type HighlightSegment = {
  start: number;
  end: number;
  text: string;
  matched: boolean;
};

export type FuzzyScoreResult = {
  score: number;
  ranges: HighlightRange[];
};

const normalizeQuery = (query: string): string =>
  query.trim().replaceAll(/\s+/g, ' ');

const isWordBoundary = (text: string, index: number): boolean => {
  if (index <= 0) {
    return true;
  }

  const previousChar = text.charAt(index - 1);

  return /[\s\-_/.#·(),:]/.test(previousChar);
};

const mergeRanges = (ranges: readonly HighlightRange[]): HighlightRange[] => {
  if (ranges.length <= 1) {
    return [...ranges];
  }

  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: HighlightRange[] = [];

  for (const current of sorted) {
    const previous = merged[merged.length - 1];

    if (!previous) {
      merged.push(current);
      continue;
    }

    if (current[0] <= previous[1]) {
      merged[merged.length - 1] = [
        previous[0],
        Math.max(previous[1], current[1]),
      ];
      continue;
    }

    merged.push(current);
  }

  return merged;
};

const damerauLevenshteinDistance = (source: string, target: string): number => {
  const sourceLen = source.length;
  const targetLen = target.length;

  if (sourceLen === 0) return targetLen;

  if (targetLen === 0) return sourceLen;

  const matrix: number[][] = [];

  for (let i = 0; i <= sourceLen; i += 1) {
    const row = Array.from({ length: targetLen + 1 }, () => 0);
    row[0] = i;
    matrix.push(row);
  }

  const firstRow = matrix[0];

  if (firstRow) {
    for (let j = 0; j <= targetLen; j += 1) {
      firstRow[j] = j;
    }
  }

  for (let i = 1; i <= sourceLen; i += 1) {
    const currentRow = matrix[i];
    const previousRow = matrix[i - 1];
    const twoBackRow = i > 1 ? matrix[i - 2] : undefined;

    if (!currentRow || !previousRow) {
      continue;
    }

    for (let j = 1; j <= targetLen; j += 1) {
      const cost = source.charAt(i - 1) === target.charAt(j - 1) ? 0 : 1;
      const deletion = (previousRow[j] ?? 0) + 1;
      const insertion = (currentRow[j - 1] ?? 0) + 1;
      const substitution = (previousRow[j - 1] ?? 0) + cost;

      let best = Math.min(deletion, insertion, substitution);

      if (
        i > 1 &&
        j > 1 &&
        twoBackRow &&
        source.charAt(i - 1) === target.charAt(j - 2) &&
        source.charAt(i - 2) === target.charAt(j - 1)
      ) {
        best = Math.min(best, (twoBackRow[j - 2] ?? 0) + 1);
      }

      currentRow[j] = best;
    }
  }

  return matrix[sourceLen]?.[targetLen] ?? Math.max(sourceLen, targetLen);
};

const findSubsequenceRanges = (
  lowerText: string,
  lowerToken: string,
): FuzzyScoreResult | null => {
  if (lowerToken.length < 2) {
    return null;
  }

  const firstChar = lowerToken.charAt(0);
  const maxAllowedSpan = Math.max(lowerToken.length * 3, lowerToken.length + 6);
  let bestResult: FuzzyScoreResult | null = null;
  let startCursor = lowerText.indexOf(firstChar, 0);

  while (startCursor !== -1) {
    const positions: number[] = [startCursor];
    let searchFrom = startCursor + 1;
    let matchedAll = true;

    for (let index = 1; index < lowerToken.length; index += 1) {
      const char = lowerToken.charAt(index);
      const foundAt = lowerText.indexOf(char, searchFrom);

      if (foundAt === -1) {
        matchedAll = false;
        break;
      }

      positions.push(foundAt);
      searchFrom = foundAt + 1;
    }

    if (!matchedAll) {
      break;
    }

    const first = positions[0] ?? 0;
    const last = positions[positions.length - 1] ?? first;
    const span = last - first + 1;

    if (span <= maxAllowedSpan) {
      let consecutiveCount = 0;
      let boundaryCount = 0;

      for (let index = 0; index < positions.length; index += 1) {
        const pos = positions[index] ?? 0;

        if (index > 0 && pos === (positions[index - 1] ?? -2) + 1) {
          consecutiveCount += 1;
        }

        if (isWordBoundary(lowerText, pos)) {
          boundaryCount += 1;
        }
      }

      const density = lowerToken.length / span;

      if (density >= 0.35 || boundaryCount >= 2) {
        const score = Math.round(
          28 + density * 24 + consecutiveCount * 4 + boundaryCount * 5,
        );

        if (!bestResult || score > bestResult.score) {
          const ranges: HighlightRange[] = positions.map((pos) => [
            pos,
            pos + 1,
          ]);

          bestResult = {
            score,
            ranges: mergeRanges(ranges),
          };
        }
      }
    }

    startCursor = lowerText.indexOf(firstChar, startCursor + 1);
  }

  return bestResult;
};

const findTypoWordMatch = (
  lowerText: string,
  lowerToken: string,
): FuzzyScoreResult | null => {
  if (lowerToken.length < 3) {
    return null;
  }

  const maxDistance = lowerToken.length >= 6 ? 2 : 1;
  const wordRegex = /[a-z0-9]+/gi;
  let bestMatch: FuzzyScoreResult | null = null;
  let match = wordRegex.exec(lowerText);

  while (match !== null) {
    const word = match[0];
    const start = match.index;

    const compareSlice =
      word.length > lowerToken.length + maxDistance
        ? word.slice(0, lowerToken.length + 1)
        : word;

    const lengthDiff = Math.abs(compareSlice.length - lowerToken.length);

    if (lengthDiff <= maxDistance) {
      const distance = damerauLevenshteinDistance(lowerToken, compareSlice);

      if (distance <= maxDistance) {
        const similarity =
          1 - distance / Math.max(lowerToken.length, compareSlice.length);

        const score = Math.round(32 + similarity * 24);

        if (!bestMatch || score > bestMatch.score) {
          bestMatch = {
            score,
            ranges: [[start, start + compareSlice.length]],
          };
        }
      }
    }

    match = wordRegex.exec(lowerText);
  }

  return bestMatch;
};

const matchSingleToken = (
  lowerText: string,
  lowerToken: string,
): FuzzyScoreResult | null => {
  if (!lowerToken) {
    return null;
  }

  const directIndex = lowerText.indexOf(lowerToken);

  if (directIndex !== -1) {
    if (lowerText === lowerToken) {
      return { score: 100, ranges: [[0, lowerText.length]] };
    }

    if (directIndex === 0) {
      return { score: 88, ranges: [[0, lowerToken.length]] };
    }

    let boundaryIndex = directIndex;
    let cursor = directIndex;

    while (cursor !== -1) {
      if (isWordBoundary(lowerText, cursor)) {
        boundaryIndex = cursor;
        break;
      }

      cursor = lowerText.indexOf(lowerToken, cursor + 1);
    }

    const score = isWordBoundary(lowerText, boundaryIndex) ? 76 : 64;

    return {
      score,
      ranges: [[boundaryIndex, boundaryIndex + lowerToken.length]],
    };
  }

  const strippedHash = lowerToken.startsWith('#')
    ? lowerToken.slice(1)
    : lowerToken;

  if (strippedHash && strippedHash !== lowerToken) {
    const hashFallback = matchSingleToken(lowerText, strippedHash);

    if (hashFallback) {
      return hashFallback;
    }
  }

  const typoMatch = findTypoWordMatch(lowerText, lowerToken);
  const subseqMatch = findSubsequenceRanges(lowerText, lowerToken);

  if (typoMatch && subseqMatch) {
    return typoMatch.score + 12 >= subseqMatch.score ? typoMatch : subseqMatch;
  }

  return typoMatch ?? subseqMatch;
};

export const scoreFuzzyMatch = (
  query: string,
  text: string,
): FuzzyScoreResult | null => {
  const normalized = normalizeQuery(query);

  if (!normalized || !text) {
    return null;
  }

  const lowerText = text.toLowerCase();
  const lowerQuery = normalized.toLowerCase();

  const fullDirectIndex = lowerText.indexOf(lowerQuery);

  if (fullDirectIndex !== -1) {
    const score =
      lowerText === lowerQuery
        ? 100
        : fullDirectIndex === 0
          ? 92
          : isWordBoundary(lowerText, fullDirectIndex)
            ? 82
            : 70;

    return {
      score,
      ranges: [[fullDirectIndex, fullDirectIndex + lowerQuery.length]],
    };
  }

  const tokens = lowerQuery.split(' ').filter(Boolean);

  if (tokens.length === 1) {
    return matchSingleToken(lowerText, tokens[0] ?? '');
  }

  const matchedRanges: HighlightRange[] = [];
  let totalScore = 0;

  for (const token of tokens) {
    const tokenMatch = matchSingleToken(lowerText, token);

    if (!tokenMatch) {
      return null;
    }

    totalScore += tokenMatch.score;
    matchedRanges.push(...tokenMatch.ranges);
  }

  return {
    score: Math.round(totalScore / tokens.length),
    ranges: mergeRanges(matchedRanges),
  };
};

export const getHighlightRanges = (
  text: string,
  query: string,
): HighlightRange[] => {
  const normalized = normalizeQuery(query);

  if (!normalized || !text) {
    return [];
  }

  const fullMatch = scoreFuzzyMatch(normalized, text);

  if (fullMatch) {
    return fullMatch.ranges;
  }

  const lowerText = text.toLowerCase();
  const tokens = normalized.toLowerCase().split(' ').filter(Boolean);
  const partialRanges: HighlightRange[] = [];

  for (const token of tokens) {
    const tokenMatch = matchSingleToken(lowerText, token);

    if (tokenMatch) {
      partialRanges.push(...tokenMatch.ranges);
    }
  }

  return mergeRanges(partialRanges);
};

export const getHighlightSegments = (
  text: string,
  query: string,
): HighlightSegment[] => {
  if (!text) {
    return [];
  }

  const ranges = getHighlightRanges(text, query);

  if (ranges.length === 0) {
    return [{ start: 0, end: text.length, text, matched: false }];
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const [start, end] of ranges) {
    if (start > cursor) {
      segments.push({
        start: cursor,
        end: start,
        text: text.slice(cursor, start),
        matched: false,
      });
    }

    if (end > start) {
      segments.push({
        start,
        end,
        text: text.slice(start, end),
        matched: true,
      });
    }

    cursor = Math.max(cursor, end);
  }

  if (cursor < text.length) {
    segments.push({
      start: cursor,
      end: text.length,
      text: text.slice(cursor),
      matched: false,
    });
  }

  return segments;
};

export const scoreSearchableFields = (
  query: string,
  label: string,
  keywords: readonly string[],
  secondary = '',
): number => {
  const normalized = normalizeQuery(query);

  if (!normalized) {
    return 1;
  }

  let bestScore = 0;

  const labelMatch = scoreFuzzyMatch(normalized, label);

  if (labelMatch) {
    bestScore = Math.max(bestScore, labelMatch.score);
  }

  if (secondary) {
    const secondaryMatch = scoreFuzzyMatch(normalized, secondary);

    if (secondaryMatch) {
      bestScore = Math.max(bestScore, Math.round(secondaryMatch.score * 0.8));
    }
  }

  for (const keyword of keywords) {
    const keywordMatch = scoreFuzzyMatch(normalized, keyword);

    if (keywordMatch) {
      bestScore = Math.max(bestScore, Math.round(keywordMatch.score * 0.88));
    }
  }

  const combined = `${label} ${secondary} ${keywords.join(' ')}`.trim();
  const combinedMatch = scoreFuzzyMatch(normalized, combined);

  if (combinedMatch) {
    bestScore = Math.max(bestScore, Math.round(combinedMatch.score * 0.72));
  }

  return bestScore;
};
