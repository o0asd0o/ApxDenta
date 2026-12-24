import { type RawBuilder, sql } from 'kysely';

const MIN_TRGM_QUERY_LENGTH = 3;
const WORD_SIMILARITY_THRESHOLD = 0.35;

export const normalizeSearchQuery = (rawQuery: string): string =>
  rawQuery.trim().replaceAll(/\s+/g, ' ');

export const escapeLikePattern = (term: string): string =>
  term.replaceAll(/[\\%_]/g, (character) => `\\${character}`);

export const buildContainsPattern = (term: string): string =>
  `%${escapeLikePattern(term)}%`;

export const buildPrefixPattern = (term: string): string =>
  `${escapeLikePattern(term)}%`;

export const extractNumericToken = (term: string): string | null => {
  const cleaned = term.replace(/^#/, '').trim();

  if (/^\d+$/.test(cleaned)) {
    return cleaned;
  }

  const billMatch = /^bill\s*#?\s*(\d+)$/i.exec(term);

  if (billMatch?.[1]) {
    return billMatch[1];
  }

  return null;
};

export const formatEnumLabel = (value: string): string =>
  value
    .toLowerCase()
    .split('_')
    .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
    .join(' ');

export const formatPesoAmount = (value: number | string): string => {
  const numeric = Number(value);

  if (!Number.isFinite(numeric)) {
    return '';
  }

  return `₱${numeric.toLocaleString('en-PH', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

export const buildFuzzyMatchCondition = (
  expressions: readonly RawBuilder<string>[],
  term: string,
): RawBuilder<boolean> => {
  const contains = buildContainsPattern(term);
  const useTrigram = term.length >= MIN_TRGM_QUERY_LENGTH;

  const clauses = expressions.map((expression) =>
    useTrigram
      ? sql<boolean>`(COALESCE(${expression}, '') ILIKE ${contains} ESCAPE '\\' OR word_similarity(${term}, COALESCE(${expression}, '')) >= ${WORD_SIMILARITY_THRESHOLD})`
      : sql<boolean>`COALESCE(${expression}, '') ILIKE ${contains} ESCAPE '\\'`,
  );

  return sql<boolean>`(${sql.join(clauses, sql` OR `)})`;
};

export const buildRelevanceRank = (
  primaryExpression: RawBuilder<string>,
  secondaryExpression: RawBuilder<string>,
  term: string,
): RawBuilder<number> => {
  const prefix = buildPrefixPattern(term);
  const contains = buildContainsPattern(term);
  const normalizedLower = term.toLowerCase();

  if (term.length < MIN_TRGM_QUERY_LENGTH) {
    return sql<number>`CASE
      WHEN lower(COALESCE(${primaryExpression}, '')) = ${normalizedLower} THEN 100
      WHEN COALESCE(${primaryExpression}, '') ILIKE ${prefix} ESCAPE '\\' THEN 80
      WHEN COALESCE(${primaryExpression}, '') ILIKE ${contains} ESCAPE '\\' THEN 60
      WHEN COALESCE(${secondaryExpression}, '') ILIKE ${contains} ESCAPE '\\' THEN 45
      ELSE 10
    END`;
  }

  return sql<number>`CASE
    WHEN lower(COALESCE(${primaryExpression}, '')) = ${normalizedLower} THEN 100
    WHEN COALESCE(${primaryExpression}, '') ILIKE ${prefix} ESCAPE '\\' THEN 80
    WHEN COALESCE(${primaryExpression}, '') ILIKE ${contains} ESCAPE '\\' THEN 60
    WHEN COALESCE(${secondaryExpression}, '') ILIKE ${contains} ESCAPE '\\' THEN 45
    ELSE GREATEST(
      word_similarity(${term}, COALESCE(${primaryExpression}, '')),
      word_similarity(${term}, COALESCE(${secondaryExpression}, '')) * 0.85
    ) * 40
  END`;
};
