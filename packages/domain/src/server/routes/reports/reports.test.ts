import { reportDateRangeInputSchema, reportTabSchema } from '@repo/schemas';
import { describe, expect, it } from 'vitest';

import {
  classifyAgeGroup,
  countClinicalTags,
  extractClinicalRecordUsage,
  isElevatedBloodPressure,
  normalizeClinicalTags,
  toRate,
} from './handlers/db-operations/queries/__helpers';

describe('report schemas and clinical helpers', () => {
  it('validates report tabs and date range inputs', () => {
    expect(reportTabSchema.safeParse('clinical').success).toBe(true);
    expect(reportTabSchema.safeParse('patients').success).toBe(true);
    expect(reportTabSchema.safeParse('providers').success).toBe(true);
    expect(reportTabSchema.safeParse('financial').success).toBe(true);
    expect(reportTabSchema.safeParse('inventory').success).toBe(true);
    expect(reportTabSchema.safeParse('unknown').success).toBe(false);

    expect(
      reportDateRangeInputSchema.safeParse({
        from: new Date('2026-11-25T00:00:00Z'),
        until: new Date('2026-12-25T00:00:00Z'),
        timeZone: 'Asia/Manila',
      }).success,
    ).toBe(true);

    expect(
      reportDateRangeInputSchema.safeParse({
        from: new Date('2026-12-25T00:00:00Z'),
        until: new Date('2026-11-25T00:00:00Z'),
        timeZone: 'Asia/Manila',
      }).success,
    ).toBe(false);

    expect(
      reportDateRangeInputSchema.safeParse({
        from: new Date('2026-11-25T00:00:00Z'),
        until: new Date('2026-12-25T00:00:00Z'),
        timeZone: 'Invalid/Zone',
      }).success,
    ).toBe(false);
  });

  it('computes clinical rates, age brackets, and elevated blood pressure flags', () => {
    expect(toRate(0, 0)).toBe(0);
    expect(toRate(33, 40)).toBe(82.5);

    expect(classifyAgeGroup(12)).toBe('0-17');
    expect(classifyAgeGroup(24)).toBe('18-30');
    expect(classifyAgeGroup(38)).toBe('31-45');
    expect(classifyAgeGroup(54)).toBe('46-60');
    expect(classifyAgeGroup(68)).toBe('61+');

    expect(isElevatedBloodPressure(120, 80)).toBe(false);
    expect(isElevatedBloodPressure(139, 89)).toBe(false);
    expect(isElevatedBloodPressure(140, 80)).toBe(true);
    expect(isElevatedBloodPressure(125, 90)).toBe(true);
  });

  it('normalizes and deduplicates medical allergies and conditions per patient', () => {
    expect(
      normalizeClinicalTags(['Penicillin', ' none ', 'N/A', 'Latex', '-']),
    ).toEqual(['Penicillin', 'Latex']);

    expect(
      countClinicalTags([
        ['Penicillin', 'penicillin', 'Latex'],
        ['Penicillin', 'None'],
        ['Lidocaine'],
      ]),
    ).toEqual([
      { label: 'Penicillin', count: 2 },
      { label: 'Latex', count: 1 },
      { label: 'Lidocaine', count: 1 },
    ]);
  });

  it('extracts components and medicines from validated medical records', () => {
    const items = extractClinicalRecordUsage({
      outcomes: [],
      summary: [
        {
          treatmentId: 'treat-1',
          price: '1500.00',
          components: [{ id: 'comp-1', name: 'Composite Resin', quantity: 2 }],
          medicines: [{ id: 'med-1', name: 'Lidocaine 2%', quantity: 1 }],
        },
      ],
    });

    expect(items).toEqual([
      {
        itemType: 'COMPONENT',
        id: 'comp-1',
        name: 'Composite Resin',
        quantity: 2,
      },
      {
        itemType: 'MEDICINE',
        id: 'med-1',
        name: 'Lidocaine 2%',
        quantity: 1,
      },
    ]);
  });
});
