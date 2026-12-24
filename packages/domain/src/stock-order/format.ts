import type { StockOrderItemInput, StockOrderStatus } from '@repo/schemas';

export const STOCK_ORDER_STATUS_LABELS: Record<StockOrderStatus, string> = {
  DRAFT: 'Draft',
  REVIEWED: 'Reviewed',
  SENT: 'Sent',
  CANCELLED: 'Cancelled',
};

export const formatStockOrderDate = (date: Date, timeZone?: string) =>
  new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  });

export function formatStockOrderStatus(
  order: {
    status: StockOrderStatus;
    cancelledAt: Date | null;
    sentAt: Date | null;
  },
  timeZone?: string,
) {
  const date = order.cancelledAt ?? order.sentAt;
  const label = STOCK_ORDER_STATUS_LABELS[order.status];

  return date ? `${label} ${formatStockOrderDate(date, timeZone)}` : label;
}

type StockOrderSummary = {
  totalItems: number;
  totalQuantity: number;
  subtotal: number;
};

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const normalizeFiniteNumber = (value: number | null | undefined) => {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return value ?? 0;
};

export const formatStockCurrency = (value: number) => {
  return CURRENCY_FORMATTER.format(normalizeFiniteNumber(value));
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
