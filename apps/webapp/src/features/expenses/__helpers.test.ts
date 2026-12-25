import { describe, expect, it } from 'vitest';

import {
  EXPENSE_STATUS_OPTIONS,
  formatExpenseCurrency,
  formatExpenseDate,
  formatRecurringCadence,
  formatWholeExpenseCurrency,
  RECURRING_FREQUENCY_OPTIONS,
  toExpenseDateInputValue,
} from './__helpers';

describe('expenses helpers', () => {
  it('formats PHP currency values with decimals and whole values', () => {
    expect(formatExpenseCurrency(95000.5)).toBe('₱95,000.50');
    expect(formatExpenseCurrency('4800')).toBe('₱4,800.00');
    expect(formatExpenseCurrency(null)).toBe('₱0.00');
    expect(formatWholeExpenseCurrency(95000)).toBe('₱95,000');
  });

  it('formats dates and returns em-dash for missing or invalid dates', () => {
    expect(formatExpenseDate(null)).toBe('—');
    expect(formatExpenseDate('not-a-date')).toBe('—');
    expect(formatExpenseDate('2026-12-20T00:00:00.000Z')).toContain('2026');
  });

  it('converts dates into YYYY-MM-DD input strings', () => {
    expect(toExpenseDateInputValue('2026-12-20T08:30:00.000Z')).toBe(
      '2026-12-20',
    );
  });

  it('provides status and recurring frequency options with cadence formatting', () => {
    expect(EXPENSE_STATUS_OPTIONS.map((item) => item.value)).toEqual([
      'UNPAID',
      'PAID',
      'CANCELLED',
    ]);
    expect(RECURRING_FREQUENCY_OPTIONS.map((item) => item.value)).toEqual([
      'WEEKLY',
      'MONTHLY',
      'QUARTERLY',
      'YEARLY',
    ]);
    expect(formatRecurringCadence('MONTHLY', 1)).toBe('Monthly');
    expect(formatRecurringCadence('WEEKLY', 2)).toBe('Every 2 weeks');
  });
});
