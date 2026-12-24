import { describe, expect, it } from 'vitest';

import {
  STOCK_STATUS_COLOR_STYLES,
  calculateStockAssetValue,
  calculateStockOrderLineTotal,
  calculateStockOrderTotals,
  formatCompactStockCurrency,
  formatStockCategoryLabel,
  formatStockCurrency,
  getStockStatusCounts,
  summarizeStocksInventory,
} from './__helpers';
import type { StockInventorySummaryInput } from './__types';

const makeStock = (
  overrides: Partial<StockInventorySummaryInput>,
): StockInventorySummaryInput => ({
  status: 'IN_STOCK',
  quantity: 10,
  unitPrice: 4.5,
  ...overrides,
});

describe('stock helper formatters', () => {
  it('formats currency values as PHP with centavos', () => {
    expect(formatStockCurrency(1234.5)).toBe('₱1,234.50');
    expect(formatStockCurrency(Number.NaN)).toBe('₱0.00');
  });

  it('formats compact currency for dense summary cards', () => {
    expect(formatCompactStockCurrency(1500)).toMatch(/₱1\.5K/);
    expect(formatCompactStockCurrency(Number.POSITIVE_INFINITY)).toBe('₱0');
  });

  it('converts enum category names into title labels', () => {
    expect(formatStockCategoryLabel('ANTI_INFLAMMATORY')).toBe(
      'Anti Inflammatory',
    );
    expect(formatStockCategoryLabel('SEX_HORMONE_FEMALE')).toBe(
      'Sex Hormone Female',
    );
  });
});

describe('stock inventory helpers', () => {
  it('calculates stock asset value from quantity and unit price', () => {
    expect(
      calculateStockAssetValue(makeStock({ quantity: 8, unitPrice: 2.75 })),
    ).toBe(22);
  });

  it('counts statuses across inventory rows', () => {
    expect(
      getStockStatusCounts([
        makeStock({ status: 'IN_STOCK' }),
        makeStock({ status: 'LOW_STOCK' }),
        makeStock({ status: 'LOW_STOCK' }),
        makeStock({ status: 'OUT_OF_STOCK' }),
      ]),
    ).toEqual({
      IN_STOCK: 1,
      LOW_STOCK: 2,
      OUT_OF_STOCK: 1,
    });
  });

  it('summarizes inventory totals and preserves empty edge cases', () => {
    expect(summarizeStocksInventory([])).toEqual({
      totalItems: 0,
      totalQuantity: 0,
      totalAssetValue: 0,
      statusCounts: {
        IN_STOCK: 0,
        LOW_STOCK: 0,
        OUT_OF_STOCK: 0,
      },
    });

    expect(
      summarizeStocksInventory([
        makeStock({ quantity: 10, unitPrice: 5, status: 'IN_STOCK' }),
        makeStock({
          quantity: 2,
          unitPrice: 1.5,
          status: 'LOW_STOCK',
          assetValue: 3,
        }),
        makeStock({ quantity: 0, unitPrice: 8, status: 'OUT_OF_STOCK' }),
      ]),
    ).toEqual({
      totalItems: 3,
      totalQuantity: 12,
      totalAssetValue: 53,
      statusCounts: {
        IN_STOCK: 1,
        LOW_STOCK: 1,
        OUT_OF_STOCK: 1,
      },
    });
  });
});

describe('stock order helpers', () => {
  it('calculates order line totals and aggregate totals', () => {
    expect(calculateStockOrderLineTotal({ quantity: 3, unitCost: 4.25 })).toBe(
      12.75,
    );

    expect(
      calculateStockOrderTotals([
        { quantity: 3, unitCost: 4.25 },
        { quantity: 2, unitCost: 10 },
      ]),
    ).toEqual({
      totalItems: 2,
      totalQuantity: 5,
      subtotal: 32.75,
    });
  });

  it('returns zeroed totals for an empty order', () => {
    expect(calculateStockOrderTotals([])).toEqual({
      totalItems: 0,
      totalQuantity: 0,
      subtotal: 0,
    });
  });
});

describe('stock status color mapping', () => {
  it('maps stock statuses to deterministic UI tones', () => {
    expect(STOCK_STATUS_COLOR_STYLES.IN_STOCK.tone).toBe('teal');
    expect(STOCK_STATUS_COLOR_STYLES.LOW_STOCK.tone).toBe('amber');
    expect(STOCK_STATUS_COLOR_STYLES.OUT_OF_STOCK.tone).toBe('red');
  });
});
