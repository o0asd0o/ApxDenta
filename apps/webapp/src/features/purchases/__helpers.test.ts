import { describe, expect, it } from 'vitest';

import {
  formatPurchaseCurrency,
  formatPurchaseDate,
  formatWholePurchaseCurrency,
  PURCHASE_CATEGORY_OPTIONS,
  PURCHASE_STATUS_OPTIONS,
  toDateInputValue,
} from './__helpers';

describe('purchases helpers', () => {
  it('formats PHP currency values with decimals and whole values', () => {
    expect(formatPurchaseCurrency(1250.5)).toBe('₱1,250.50');
    expect(formatPurchaseCurrency('4800')).toBe('₱4,800.00');
    expect(formatPurchaseCurrency(null)).toBe('₱0.00');
    expect(formatWholePurchaseCurrency(25000)).toBe('₱25,000');
  });

  it('formats dates and returns em-dash for missing or invalid dates', () => {
    expect(formatPurchaseDate(null)).toBe('—');
    expect(formatPurchaseDate('not-a-date')).toBe('—');
    expect(formatPurchaseDate('2026-12-20T00:00:00.000Z')).toContain('2026');
  });

  it('converts dates into YYYY-MM-DD input strings', () => {
    expect(toDateInputValue('2026-12-20T08:30:00.000Z')).toBe('2026-12-20');
  });

  it('provides category and status options', () => {
    expect(PURCHASE_CATEGORY_OPTIONS.map((item) => item.value)).toEqual([
      'SUPPLIES',
      'OFFICE',
    ]);
    expect(PURCHASE_STATUS_OPTIONS.map((item) => item.value)).toEqual([
      'UNPAID',
      'PAID',
      'CANCELLED',
    ]);
  });
});
