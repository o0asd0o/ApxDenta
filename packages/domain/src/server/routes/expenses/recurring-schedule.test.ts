import { describe, expect, it } from 'vitest';

import {
  advanceRecurringDueDate,
  buildInitialRecurringSchedule,
  subtractUtcDays,
  toUtcDateOnly,
} from './handlers/db-operations/_shared/recurring-schedule';

describe('recurring expense schedule math', () => {
  it('computes initial nextGenerateDate using generateDaysBefore lead time', () => {
    const schedule = buildInitialRecurringSchedule({
      startDate: '2026-05-01',
      endDate: '2026-12-01',
      generateDaysBefore: 5,
    });

    expect(schedule.startDateUtc.toISOString()).toBe(
      '2026-05-01T00:00:00.000Z',
    );
    expect(schedule.endDateUtc?.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    expect(schedule.anchorDay).toBe(1);
    expect(schedule.nextDueDate.toISOString()).toBe('2026-05-01T00:00:00.000Z');
    expect(schedule.nextGenerateDate.toISOString()).toBe(
      '2026-04-26T00:00:00.000Z',
    );
  });

  it('clamps end-of-month dates cleanly without losing the anchor day', () => {
    const jan31 = toUtcDateOnly('2026-01-31');
    const feb = advanceRecurringDueDate(jan31, 'MONTHLY', 1, 31);
    const mar = advanceRecurringDueDate(feb, 'MONTHLY', 1, 31);
    const apr = advanceRecurringDueDate(mar, 'MONTHLY', 1, 31);

    expect(feb.toISOString()).toBe('2026-02-28T00:00:00.000Z');
    expect(mar.toISOString()).toBe('2026-03-31T00:00:00.000Z');
    expect(apr.toISOString()).toBe('2026-04-30T00:00:00.000Z');
  });

  it('handles weekly, quarterly, and leap-year yearly cadences', () => {
    const weekly = advanceRecurringDueDate(
      toUtcDateOnly('2026-03-01'),
      'WEEKLY',
      2,
      1,
    );

    expect(weekly.toISOString()).toBe('2026-03-15T00:00:00.000Z');

    const quarterly = advanceRecurringDueDate(
      toUtcDateOnly('2026-01-31'),
      'QUARTERLY',
      1,
      31,
    );

    expect(quarterly.toISOString()).toBe('2026-04-30T00:00:00.000Z');

    const nonLeap = advanceRecurringDueDate(
      toUtcDateOnly('2024-02-29'),
      'YEARLY',
      1,
      29,
    );

    expect(nonLeap.toISOString()).toBe('2025-02-28T00:00:00.000Z');
    expect(subtractUtcDays(nonLeap, 7).toISOString()).toBe(
      '2025-02-21T00:00:00.000Z',
    );
  });
});
