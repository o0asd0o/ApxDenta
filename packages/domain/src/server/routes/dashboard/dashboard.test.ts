import { describe, expect, it } from 'vitest';

import {
  buildTimeBuckets,
  calculateChangePercent,
  calculatePatientBreakdown,
  getPreviousPeriod,
  mergeExpenseCategories,
  resolveGranularity,
} from './handlers/db-operations/queries/__helpers';
import { inputSchema } from './handlers/get-overview';

describe('dashboard overview helpers', () => {
  it('selects day, week, or month granularity from the date span', () => {
    expect(
      resolveGranularity(
        new Date('2026-12-01T00:00:00Z'),
        new Date('2026-12-08T00:00:00Z'),
      ),
    ).toBe('day');
    expect(
      resolveGranularity(
        new Date('2026-10-01T00:00:00Z'),
        new Date('2026-12-01T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-07-01T00:00:00Z'),
        new Date('2026-12-24T00:00:00Z'),
      ),
    ).toBe('month');
  });

  it('builds contiguous day buckets in the requested timezone', () => {
    const buckets = buildTimeBuckets(
      new Date('2026-12-20T16:00:00Z'),
      new Date('2026-12-23T16:00:00Z'),
      'Asia/Manila',
      'day',
    );

    expect(buckets).toEqual([
      { key: '2026-12-21', label: 'Dec 21' },
      { key: '2026-12-22', label: 'Dec 22' },
      { key: '2026-12-23', label: 'Dec 23' },
    ]);
  });

  it('builds month buckets with year suffixes when spanning years', () => {
    const sameYear = buildTimeBuckets(
      new Date('2026-07-01T00:00:00Z'),
      new Date('2026-10-01T00:00:00Z'),
      'UTC',
      'month',
    );

    expect(sameYear).toEqual([
      { key: '2026-07-01', label: 'JUL' },
      { key: '2026-08-01', label: 'AUG' },
      { key: '2026-09-01', label: 'SEP' },
    ]);

    const crossYear = buildTimeBuckets(
      new Date('2025-11-01T00:00:00Z'),
      new Date('2026-02-01T00:00:00Z'),
      'UTC',
      'month',
    );

    expect(crossYear).toEqual([
      { key: '2025-11-01', label: 'NOV 25' },
      { key: '2025-12-01', label: 'DEC 25' },
      { key: '2026-01-01', label: 'JAN 26' },
    ]);
  });

  it('aligns week buckets to ISO Mondays', () => {
    const buckets = buildTimeBuckets(
      new Date('2026-12-09T00:00:00Z'),
      new Date('2026-12-23T00:00:00Z'),
      'UTC',
      'week',
    );

    expect(buckets).toEqual([
      { key: '2026-12-07', label: 'Dec 7' },
      { key: '2026-12-14', label: 'Dec 14' },
      { key: '2026-12-21', label: 'Dec 21' },
    ]);
  });

  it('calculates previous comparison period and percentage deltas', () => {
    const from = new Date('2026-12-10T00:00:00Z');
    const until = new Date('2026-12-20T00:00:00Z');
    const previous = getPreviousPeriod(from, until);

    expect(previous.previousFrom.toISOString()).toBe(
      '2026-11-30T00:00:00.000Z',
    );
    expect(previous.previousUntil.toISOString()).toBe(
      '2026-12-10T00:00:00.000Z',
    );

    expect(calculateChangePercent(150, 100)).toBe(50);
    expect(calculateChangePercent(75, 100)).toBe(-25);
    expect(calculateChangePercent(100, 0)).toBeNull();
  });

  it('merges and ranks expense categories with percentages', () => {
    const breakdown = mergeExpenseCategories([
      { category: 'RENT', amount: 300 },
      { category: 'EQUIPMENT', amount: 100 },
      { category: 'EQUIPMENT', amount: 100 },
      { category: 'OTHER', amount: 0 },
    ]);

    expect(breakdown).toEqual([
      { category: 'RENT', amount: 300, percentage: 60 },
      { category: 'EQUIPMENT', amount: 200, percentage: 40 },
    ]);
  });

  it('computes patient percentages and handles zero activity', () => {
    expect(calculatePatientBreakdown(0, 0)).toEqual({
      newPatients: 0,
      newPatientsPercent: 0,
      returningPatients: 0,
      returningPatientsPercent: 0,
    });

    expect(calculatePatientBreakdown(25, 75)).toEqual({
      newPatients: 25,
      newPatientsPercent: 25,
      returningPatients: 75,
      returningPatientsPercent: 75,
    });
  });

  it('validates overview input range and timezone', () => {
    expect(
      inputSchema.safeParse({
        from: new Date('2026-12-01T00:00:00Z'),
        until: new Date('2026-12-24T00:00:00Z'),
        timeZone: 'Asia/Manila',
      }).success,
    ).toBe(true);

    expect(
      inputSchema.safeParse({
        from: new Date('2026-12-24T00:00:00Z'),
        until: new Date('2026-12-01T00:00:00Z'),
        timeZone: 'Asia/Manila',
      }).success,
    ).toBe(false);

    expect(
      inputSchema.safeParse({
        from: new Date('2026-12-01T00:00:00Z'),
        until: new Date('2026-12-24T00:00:00Z'),
        timeZone: 'Not/A_Zone',
      }).success,
    ).toBe(false);
  });
});
