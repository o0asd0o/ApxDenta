import {
  type ExpenseStatus,
  expenseStatusSchema,
  type RecurringExpenseFrequency,
  recurringExpenseFrequencySchema,
  type RecurringExpenseStatus,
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

export const EXPENSE_STATUS_LABELS: Record<ExpenseStatus, string> = {
  PAID: 'Paid',
  UNPAID: 'Unpaid',
  CANCELLED: 'Cancelled',
};

export const EXPENSE_STATUS_OPTIONS = expenseStatusSchema.options.map(
  (value) => ({
    value,
    label: EXPENSE_STATUS_LABELS[value],
  }),
);

export const RECURRING_FREQUENCY_LABELS: Record<
  RecurringExpenseFrequency,
  string
> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  YEARLY: 'Yearly',
};

export const RECURRING_FREQUENCY_OPTIONS =
  recurringExpenseFrequencySchema.options.map((value) => ({
    value,
    label: RECURRING_FREQUENCY_LABELS[value],
  }));

export const RECURRING_STATUS_LABELS: Record<RecurringExpenseStatus, string> = {
  ACTIVE: 'Active',
  PAUSED: 'Paused',
  COMPLETED: 'Completed',
};

const FREQUENCY_UNIT_PLURAL: Record<RecurringExpenseFrequency, string> = {
  WEEKLY: 'weeks',
  MONTHLY: 'months',
  QUARTERLY: 'quarters',
  YEARLY: 'years',
};

export const formatRecurringCadence = (
  frequency: RecurringExpenseFrequency,
  interval: number,
) => {
  if (interval <= 1) {
    return RECURRING_FREQUENCY_LABELS[frequency];
  }

  return `Every ${interval} ${FREQUENCY_UNIT_PLURAL[frequency]}`;
};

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
