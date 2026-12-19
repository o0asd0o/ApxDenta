import {
  stockCategorySchema,
  stockOrderStatusSchema,
  stockStatusSchema,
  type StockCategory,
  type StockOrderItemInput,
  type StockOrderStatus,
  type StockStatus,
} from '@repo/schemas';
import type {
  StockCategoryOption,
  StockInventorySummary,
  StockInventorySummaryInput,
  StockOrderStatusOption,
  StockOrderSummary,
  StockStatusColorStyle,
  StockStatusCounts,
  StockStatusOption,
} from './__types';

const titleCaseFromEnum = (value: string) => {
  return value
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((segment) => `${segment.charAt(0).toUpperCase()}${segment.slice(1)}`)
    .join(' ');
};

const buildLabelMap = <TKey extends string>(values: readonly TKey[]) => {
  return values.reduce(
    (acc, value) => {
      acc[value] = titleCaseFromEnum(value);
      return acc;
    },
    {} as Record<TKey, string>,
  );
};

const buildCountMap = (): StockStatusCounts => ({
  IN_STOCK: 0,
  LOW_STOCK: 0,
  OUT_OF_STOCK: 0,
});

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const COMPACT_CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const WHOLE_CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const normalizeFiniteNumber = (value: number | null | undefined) => {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return value ?? 0;
};

export const STOCK_CATEGORY_LABELS: Record<StockCategory, string> = buildLabelMap(
  stockCategorySchema.options,
);

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  IN_STOCK: 'In Stock',
  LOW_STOCK: 'Low Stock',
  OUT_OF_STOCK: 'Out of Stock',
};

export const STOCK_ORDER_STATUS_LABELS: Record<StockOrderStatus, string> = buildLabelMap(
  stockOrderStatusSchema.options,
);

export const STOCK_STATUS_COLOR_STYLES: Record<StockStatus, StockStatusColorStyle> = {
  IN_STOCK: {
    tone: 'teal',
    badgeClassName: 'border-teal-200 bg-teal-50 text-teal-700',
    dotClassName: 'bg-teal-500',
    panelClassName: 'border-teal-100 bg-teal-50/60',
  },
  LOW_STOCK: {
    tone: 'amber',
    badgeClassName: 'border-amber-200 bg-amber-50 text-amber-700',
    dotClassName: 'bg-amber-500',
    panelClassName: 'border-amber-100 bg-amber-50/70',
  },
  OUT_OF_STOCK: {
    tone: 'red',
    badgeClassName: 'border-red-200 bg-red-50 text-red-700',
    dotClassName: 'bg-red-500',
    panelClassName: 'border-red-100 bg-red-50/70',
  },
};

export const STOCK_CATEGORY_OPTIONS: StockCategoryOption[] =
  stockCategorySchema.options.map((value) => ({
    value,
    label: STOCK_CATEGORY_LABELS[value],
  }));

export const STOCK_STATUS_OPTIONS: StockStatusOption[] =
  stockStatusSchema.options.map((value) => ({
    value,
    label: STOCK_STATUS_LABELS[value],
  }));

export const STOCK_ORDER_STATUS_OPTIONS: StockOrderStatusOption[] =
  stockOrderStatusSchema.options.map((value) => ({
    value,
    label: STOCK_ORDER_STATUS_LABELS[value],
  }));

export const formatStockCategoryLabel = (category: StockCategory) => {
  return STOCK_CATEGORY_LABELS[category];
};

export const formatStockStatusLabel = (status: StockStatus) => {
  return STOCK_STATUS_LABELS[status];
};

export const formatStockOrderStatusLabel = (status: StockOrderStatus) => {
  return STOCK_ORDER_STATUS_LABELS[status];
};

export const formatStockCurrency = (value: number) => {
  return CURRENCY_FORMATTER.format(normalizeFiniteNumber(value));
};

export const formatCompactStockCurrency = (value: number) => {
  return COMPACT_CURRENCY_FORMATTER.format(normalizeFiniteNumber(value));
};

export const formatWholeStockCurrency = (value: number) => {
  return WHOLE_CURRENCY_FORMATTER.format(normalizeFiniteNumber(value));
};

export const calculateStockAssetValue = (
  stock: Pick<StockInventorySummaryInput, 'quantity' | 'unitPrice'>,
) => {
  const quantity = normalizeFiniteNumber(stock.quantity);
  const unitPrice = normalizeFiniteNumber(stock.unitPrice);

  return quantity * unitPrice;
};

export const getStockAssetValue = (
  stock: Pick<StockInventorySummaryInput, 'quantity' | 'unitPrice' | 'assetValue'>,
) => {
  if (stock.assetValue != null && Number.isFinite(stock.assetValue)) {
    return stock.assetValue;
  }

  return calculateStockAssetValue(stock);
};

export const getStockStatusCounts = (
  stocks: ReadonlyArray<Pick<StockInventorySummaryInput, 'status'>>,
) => {
  return stocks.reduce((acc, stock) => {
    acc[stock.status] += 1;
    return acc;
  }, buildCountMap());
};

export const summarizeStocksInventory = (
  stocks: ReadonlyArray<StockInventorySummaryInput>,
): StockInventorySummary => {
  if (stocks.length === 0) {
    return {
      totalItems: 0,
      totalQuantity: 0,
      totalAssetValue: 0,
      statusCounts: buildCountMap(),
    };
  }

  return stocks.reduce<StockInventorySummary>(
    (acc, stock) => {
      acc.totalItems += 1;
      acc.totalQuantity += normalizeFiniteNumber(stock.quantity);
      acc.totalAssetValue += getStockAssetValue(stock);
      acc.statusCounts[stock.status] += 1;
      return acc;
    },
    {
      totalItems: 0,
      totalQuantity: 0,
      totalAssetValue: 0,
      statusCounts: buildCountMap(),
    },
  );
};

export const calculateStockOrderLineTotal = (
  item: Pick<StockOrderItemInput, 'quantity' | 'unitCost'>,
) => {
  const quantity = normalizeFiniteNumber(item.quantity);
  const unitCost = normalizeFiniteNumber(item.unitCost);

  return quantity * unitCost;
};

export const calculateStockOrderTotals = (
  items: ReadonlyArray<Pick<StockOrderItemInput, 'quantity' | 'unitCost'>>,
): StockOrderSummary => {
  if (items.length === 0) {
    return {
      totalItems: 0,
      totalQuantity: 0,
      subtotal: 0,
    };
  }

  return items.reduce<StockOrderSummary>(
    (acc, item) => {
      acc.totalItems += 1;
      acc.totalQuantity += normalizeFiniteNumber(item.quantity);
      acc.subtotal += calculateStockOrderLineTotal(item);
      return acc;
    },
    {
      totalItems: 0,
      totalQuantity: 0,
      subtotal: 0,
    },
  );
};
