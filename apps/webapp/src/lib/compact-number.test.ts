import { describe, expect, it } from 'vitest';

import {
  formatCompactCurrency,
  formatCompactNumber,
  formatExactCurrency,
  formatExactNumber,
  getCompactDisplay,
} from './compact-number';

describe('compact-number helpers', () => {
  it('formats currency values in compact notation at or above 1,000', () => {
    expect(formatCompactCurrency(0)).toBe('₱0');
    expect(formatCompactCurrency(-0)).toBe('₱0');
    expect(formatCompactCurrency(500)).toBe('₱500');
    expect(formatCompactCurrency(500.5)).toBe('₱500.50');
    expect(formatCompactCurrency(999.95)).toBe('₱999.95');
    expect(formatCompactCurrency(1_000)).toBe('₱1K');
    expect(formatCompactCurrency(10_500)).toBe('₱10.5K');
    expect(formatCompactCurrency(100_000)).toBe('₱100K');
    expect(formatCompactCurrency(110_529)).toBe('₱110.5K');
    expect(formatCompactCurrency(159_000)).toBe('₱159K');
    expect(formatCompactCurrency(999_950)).toBe('₱1M');
    expect(formatCompactCurrency(1_400_000)).toBe('₱1.4M');
    expect(formatCompactCurrency(-133_000)).toBe('-₱133K');
  });

  it('supports signed compact and exact currency values', () => {
    expect(formatCompactCurrency(133_000, true)).toBe('+₱133K');
    expect(formatCompactCurrency(-90_204, true)).toBe('-₱90.2K');
    expect(formatCompactCurrency(0, true)).toBe('₱0');
    expect(formatExactCurrency(133_000, true, true)).toBe('+₱133,000.00');
    expect(formatExactCurrency(-90_204, true, true)).toBe('-₱90,204.00');
    expect(formatExactCurrency(0, true, true)).toBe('₱0.00');
  });

  it('formats plain numbers and falls back to zero on non-finite input', () => {
    expect(formatCompactNumber(48)).toBe('48');
    expect(formatCompactNumber(1_250)).toBe('1.3K');
    expect(formatCompactNumber(1_400_000)).toBe('1.4M');
    expect(formatExactNumber(1_250)).toBe('1,250');
    expect(formatCompactCurrency(Number.NaN)).toBe('₱0');
    expect(formatCompactNumber(Number.POSITIVE_INFINITY)).toBe('0');
  });

  it('returns compact display metadata with exact tooltip strings', () => {
    expect(getCompactDisplay('159000.00', 'currency', false, true)).toEqual({
      display: '₱159K',
      exact: '₱159,000.00',
      isCompacted: true,
    });

    expect(getCompactDisplay(1505.88, 'currency', false, false)).toEqual({
      display: '₱1.5K',
      exact: '₱1,505.88',
      isCompacted: true,
    });

    expect(getCompactDisplay(500, 'currency', false, false)).toEqual({
      display: '₱500',
      exact: '₱500',
      isCompacted: false,
    });

    expect(getCompactDisplay(12_400, 'number')).toEqual({
      display: '12.4K',
      exact: '12,400',
      isCompacted: true,
    });
  });
});
