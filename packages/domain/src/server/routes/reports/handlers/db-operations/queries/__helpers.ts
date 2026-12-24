import type { MedicalRecordData } from '@repo/schemas';
import { sql } from 'kysely';

import type { DashboardGranularity } from '@/server/routes/dashboard/handlers/db-operations/queries/__helpers';

export type AgeGroupKey = '0-17' | '18-30' | '31-45' | '46-60' | '61+';

export const AGE_GROUPS: AgeGroupKey[] = [
  '0-17',
  '18-30',
  '31-45',
  '46-60',
  '61+',
];

export const reportBucketExpression = (
  columnSql: ReturnType<typeof sql>,
  granularity: DashboardGranularity,
  timeZone: string,
) =>
  sql<string>`to_char(date_trunc(${sql.lit(granularity)}, ((${columnSql})::timestamptz at time zone ${timeZone})), 'YYYY-MM-DD')`;

export const toRate = (numerator: number, denominator: number) => {
  if (denominator <= 0) return 0;

  return Math.round((numerator / denominator) * 1000) / 10;
};

export const classifyAgeGroup = (age: number): AgeGroupKey => {
  if (age < 18) return '0-17';

  if (age <= 30) return '18-30';

  if (age <= 45) return '31-45';

  if (age <= 60) return '46-60';

  return '61+';
};

export const isElevatedBloodPressure = (systolic: number, diastolic: number) =>
  systolic >= 140 || diastolic >= 90;

const IGNORED_CLINICAL_TAGS = new Set([
  '',
  'none',
  'n/a',
  'na',
  'nil',
  'no',
  '-',
]);

export const normalizeClinicalTags = (values: string[]) => {
  const result: string[] = [];

  for (const raw of values) {
    const trimmed = raw.trim();

    if (!IGNORED_CLINICAL_TAGS.has(trimmed.toLowerCase())) {
      result.push(trimmed);
    }
  }

  return result;
};

export const countClinicalTags = (
  lists: string[][],
): { label: string; count: number }[] => {
  const counts = new Map<string, { label: string; count: number }>();

  for (const list of lists) {
    const seenInPatient = new Set<string>();

    for (const tag of normalizeClinicalTags(list)) {
      const key = tag.toLowerCase();

      if (seenInPatient.has(key)) continue;

      seenInPatient.add(key);
      const existing = counts.get(key);

      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label: tag, count: 1 });
      }
    }
  }

  return Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );
};

export type ExtractedClinicalUsageItem = {
  itemType: 'COMPONENT' | 'MEDICINE';
  id: string;
  name: string;
  quantity: number;
};

export const extractClinicalRecordUsage = (
  record: MedicalRecordData,
): ExtractedClinicalUsageItem[] => {
  const items: ExtractedClinicalUsageItem[] = [];

  for (const entry of record.summary) {
    for (const component of entry.components) {
      items.push({
        itemType: 'COMPONENT',
        id: component.id,
        name: component.name,
        quantity: component.quantity,
      });
    }

    for (const medicine of entry.medicines) {
      items.push({
        itemType: 'MEDICINE',
        id: medicine.id,
        name: medicine.name,
        quantity: medicine.quantity,
      });
    }
  }

  return items;
};
