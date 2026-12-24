import {
  type ExpenseCategory,
  type ExpenseStatus,
  expenseCategorySchema,
  expenseStatusSchema,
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

export const formatExpenseCurrency = (value: number | string | null) => {
  const numeric = Number(value ?? 0);

  return PHP_FORMATTER.format(Number.isFinite(numeric) ? numeric : 0);
};

export const formatWholeExpenseCurrency = (value: number | string | null) => {
  const numeric = Number(value ?? 0);

  return WHOLE_PHP_FORMATTER.format(Number.isFinite(numeric) ? numeric : 0);
};

export const formatExpenseDate = (date: Date | string | null) => {
  if (!date) return '—';
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(
    parsed,
  );
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  RENT: 'Rent & Lease',
  LAB_FEES: 'Lab Fees',
  UTILITIES: 'Utilities',
  MAINTENANCE: 'Maintenance',
  SOFTWARE: 'Software',
  MARKETING: 'Marketing',
  OTHER: 'Other',
};

export const EXPENSE_STATUS_LABELS: Record<ExpenseStatus, string> = {
  PAID: 'Paid',
  UNPAID: 'Unpaid',
  CANCELLED: 'Cancelled',
};

export const EXPENSE_CATEGORY_OPTIONS = expenseCategorySchema.options.map(
  (value) => ({
    value,
    label: EXPENSE_CATEGORY_LABELS[value],
  }),
);

export const EXPENSE_STATUS_OPTIONS = expenseStatusSchema.options.map(
  (value) => ({
    value,
    label: EXPENSE_STATUS_LABELS[value],
  }),
);

export const toExpenseDateInputValue = (date: Date | string | null) => {
  if (!date) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }

  return parsed.toISOString().slice(0, 10);
};

const EXPENSE_ORDERABLE_FIELDS = [
  'expenseNumber',
  'title',
  'category',
  'expenseDate',
  'amount',
  'status',
  'createdAt',
] as const;

export const isExpenseOrderableField = (
  field: string,
): field is (typeof EXPENSE_ORDERABLE_FIELDS)[number] => {
  return (EXPENSE_ORDERABLE_FIELDS as readonly string[]).includes(field);
};
