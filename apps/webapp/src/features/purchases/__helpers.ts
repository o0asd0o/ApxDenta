import {
  type PurchaseCategory,
  type PurchaseEquipmentCategory,
  type PurchasePaymentFilter,
  type PurchaseStatus,
  purchaseCategorySchema,
  purchaseEquipmentCategorySchema,
  purchaseStatusSchema,
  type StockOrderStatus,
  stockOrderStatusSchema,
} from '@repo/schemas';

const PHP_FORMATTER = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const WHOLE_PHP_FORMATTER = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export const formatPurchaseCurrency = (value: number | string | null) => {
  const numeric = Number(value ?? 0);

  return PHP_FORMATTER.format(Number.isFinite(numeric) ? numeric : 0);
};

export const formatWholePurchaseCurrency = (value: number | string | null) => {
  const numeric = Number(value ?? 0);

  return WHOLE_PHP_FORMATTER.format(Number.isFinite(numeric) ? numeric : 0);
};

export const formatPurchaseDate = (date: Date | string | null) => {
  if (!date) return '—';
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
    parsed,
  );
};

export const PURCHASE_CATEGORY_LABELS: Record<PurchaseCategory, string> = {
  SUPPLIES: 'Dental Supplies',
  LAB_FEES: 'Lab Fees',
  UTILITIES: 'Utilities',
  RENT: 'Rent & Lease',
  MAINTENANCE: 'Maintenance',
  SOFTWARE: 'Software',
  EQUIPMENT: 'Equipment',
  OFFICE: 'Office Supplies',
  MARKETING: 'Marketing',
  OTHER: 'Other',
};

export const PURCHASE_STATUS_LABELS: Record<PurchaseStatus, string> = {
  PAID: 'Paid',
  UNPAID: 'Unpaid',
  CANCELLED: 'Cancelled',
};

export const EQUIPMENT_CATEGORY_LABELS: Record<
  PurchaseEquipmentCategory,
  string
> = {
  MAIN_EQUIPMENT: 'Main Equipment',
  SUPPORT_EQUIPMENT: 'Support Equipment',
  DIAGNOSTIC_EQUIPMENT: 'Diagnostic Equipment',
};

export const STOCK_ORDER_STATUS_LABELS: Record<StockOrderStatus, string> = {
  DRAFT: 'Draft',
  REVIEWED: 'Reviewed',
  SENT: 'Sent',
  CANCELLED: 'Cancelled',
};

export const PAYMENT_FILTER_LABELS: Record<PurchasePaymentFilter, string> = {
  ALL: 'All payments',
  PAID: 'Paid',
  UNPAID: 'Unpaid',
};

export const PURCHASE_CATEGORY_OPTIONS = purchaseCategorySchema.options.map(
  (value) => ({
    value,
    label: PURCHASE_CATEGORY_LABELS[value],
  }),
);

export const PURCHASE_STATUS_OPTIONS = purchaseStatusSchema.options.map(
  (value) => ({
    value,
    label: PURCHASE_STATUS_LABELS[value],
  }),
);

export const EQUIPMENT_CATEGORY_OPTIONS =
  purchaseEquipmentCategorySchema.options.map((value) => ({
    value,
    label: EQUIPMENT_CATEGORY_LABELS[value],
  }));

export const STOCK_ORDER_STATUS_OPTIONS = stockOrderStatusSchema.options.map(
  (value) => ({
    value,
    label: STOCK_ORDER_STATUS_LABELS[value],
  }),
);

export const toDateInputValue = (date: Date | string | null) => {
  if (!date) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }

  return parsed.toISOString().slice(0, 10);
};

const PURCHASE_ORDERABLE_FIELDS = [
  'purchaseNumber',
  'title',
  'category',
  'purchaseDate',
  'amount',
  'status',
  'createdAt',
] as const;

export const isPurchaseOrderableField = (
  field: string,
): field is (typeof PURCHASE_ORDERABLE_FIELDS)[number] => {
  return (PURCHASE_ORDERABLE_FIELDS as readonly string[]).includes(field);
};

const STOCK_ORDER_ORDERABLE_FIELDS = [
  'orderNumber',
  'vendor',
  'createdAt',
  'status',
  'total',
] as const;

export const isStockOrderOrderableField = (
  field: string,
): field is (typeof STOCK_ORDER_ORDERABLE_FIELDS)[number] => {
  return (STOCK_ORDER_ORDERABLE_FIELDS as readonly string[]).includes(field);
};
