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
  it('selects day, week, month, or year granularity from the date span', () => {
    expect(
      resolveGranularity(
        new Date('2026-12-01T00:00:00Z'),
        new Date('2026-12-22T00:00:00Z'),
      ),
    ).toBe('day');
    expect(
      resolveGranularity(
        new Date('2026-12-01T00:00:00Z'),
        new Date('2026-12-23T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-11-24T00:00:00Z'),
        new Date('2026-12-24T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-10-01T00:00:00Z'),
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toBe('week');
    expect(
      resolveGranularity(
        new Date('2026-07-01T00:00:00Z'),
        new Date('2026-12-24T00:00:00Z'),
      ),
    ).toBe('month');
    expect(
      resolveGranularity(
        new Date('2024-01-01T00:00:00Z'),
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toBe('month');
    expect(
      resolveGranularity(
        new Date('2023-01-01T00:00:00Z'),
        new Date('2027-01-01T00:00:00Z'),
      ),
    ).toBe('year');
  });

  it('builds contiguous day buckets in the requested timezone', () => {
    const buckets = buildTimeBuckets(
      new Date('2026-12-20T16:00:00Z'),
      new Date('2026-12-23T16:00:00Z'),
      'Asia/Manila',
      'day',
    );

    expect(buckets).toEqual([
      { key: '2026-12-21', label: 'Dec 21', rangeLabel: 'Dec 21, 2026' },
      { key: '2026-12-22', label: 'Dec 22', rangeLabel: 'Dec 22, 2026' },
      { key: '2026-12-23', label: 'Dec 23', rangeLabel: 'Dec 23, 2026' },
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
      { key: '2026-07-01', label: 'JUL', rangeLabel: 'July 2026' },
      { key: '2026-08-01', label: 'AUG', rangeLabel: 'August 2026' },
      { key: '2026-09-01', label: 'SEP', rangeLabel: 'September 2026' },
    ]);

    const crossYear = buildTimeBuckets(
      new Date('2025-11-01T00:00:00Z'),
      new Date('2026-02-01T00:00:00Z'),
      'UTC',
      'month',
    );

    expect(crossYear).toEqual([
      { key: '2025-11-01', label: 'NOV 25', rangeLabel: 'November 2025' },
      { key: '2025-12-01', label: 'DEC 25', rangeLabel: 'December 2025' },
      { key: '2026-01-01', label: 'JAN 26', rangeLabel: 'January 2026' },
    ]);
  });

  it('aligns week buckets to ISO Mondays with clamped date-range labels', () => {
    const buckets = buildTimeBuckets(
      new Date('2026-11-24T00:00:00Z'),
      new Date('2026-12-24T00:00:00Z'),
      'UTC',
      'week',
    );

    expect(buckets).toEqual([
      {
        key: '2026-11-23',
        label: 'Nov 24–29',
        rangeLabel: 'Nov 24 – Nov 29, 2026',
      },
      {
        key: '2026-11-30',
        label: 'Nov 30–Dec 6',
        rangeLabel: 'Nov 30 – Dec 6, 2026',
      },
      {
        key: '2026-12-07',
        label: 'Dec 7–13',
        rangeLabel: 'Dec 7 – Dec 13, 2026',
      },
      {
        key: '2026-12-14',
        label: 'Dec 14–20',
        rangeLabel: 'Dec 14 – Dec 20, 2026',
      },
      {
        key: '2026-12-21',
        label: 'Dec 21–23',
        rangeLabel: 'Dec 21 – Dec 23, 2026',
      },
    ]);
  });

  it('builds year buckets when the date span exceeds three years', () => {
    const buckets = buildTimeBuckets(
      new Date('2023-03-01T00:00:00Z'),
      new Date('2026-12-24T00:00:00Z'),
      'UTC',
      'year',
    );

    expect(buckets).toEqual([
      { key: '2023-01-01', label: '2023', rangeLabel: '2023' },
      { key: '2024-01-01', label: '2024', rangeLabel: '2024' },
      { key: '2025-01-01', label: '2025', rangeLabel: '2025' },
      { key: '2026-01-01', label: '2026', rangeLabel: '2026' },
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

  it('merges and ranks expense, purchase, stock order, and equipment categories with percentages', () => {
    const breakdown = mergeExpenseCategories([
      {
        category: 'RENT',
        label: 'Rent & Lease',
        color: '#0ea5e9',
        amount: 300,
      },
      {
        category: 'LAB_FEES',
        label: 'Lab Fees',
        color: '#ef4444',
        amount: 100,
      },
      {
        category: 'SUPPLIES',
        label: 'Dental Supplies',
        color: '#10b981',
        amount: 100,
      },
      {
        category: 'STOCK_ORDERS',
        label: 'Stock Orders',
        color: '#4258eb',
        amount: 200,
      },
      {
        category: 'EQUIPMENT',
        label: 'Equipment',
        color: '#f59e0b',
        amount: 150,
      },
      {
        category: 'EQUIPMENT',
        label: 'Equipment',
        color: '#f59e0b',
        amount: 150,
      },
      { category: 'OTHER', label: 'Other', color: '#64748b', amount: 0 },
    ]);

    expect(breakdown).toEqual([
      {
        category: 'RENT',
        label: 'Rent & Lease',
        color: '#0ea5e9',
        amount: 300,
        percentage: 30,
      },
      {
        category: 'EQUIPMENT',
        label: 'Equipment',
        color: '#f59e0b',
        amount: 300,
        percentage: 30,
      },
      {
        category: 'STOCK_ORDERS',
        label: 'Stock Orders',
        color: '#4258eb',
        amount: 200,
        percentage: 20,
      },
      {
        category: 'LAB_FEES',
        label: 'Lab Fees',
        color: '#ef4444',
        amount: 100,
        percentage: 10,
      },
      {
        category: 'SUPPLIES',
        label: 'Dental Supplies',
        color: '#10b981',
        amount: 100,
        percentage: 10,
      },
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
