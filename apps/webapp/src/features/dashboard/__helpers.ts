import type { DateRange, DateRangePreset } from '@repo/ui/components';
import dayjs from 'dayjs';

const PHP_WHOLE = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const PHP_DECIMALS = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatDashboardCurrency = (value: number, fixed = false) => {
  if (!Number.isFinite(value)) return PHP_WHOLE.format(0);

  if (fixed || !Number.isInteger(value)) {
    return PHP_DECIMALS.format(value);
  }

  return PHP_WHOLE.format(value);
};

export const formatCompactAxisCurrency = (value: number) => {
  if (!Number.isFinite(value) || value === 0) return '₱0';

  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (abs >= 1_000_000) {
    const scaled = Number((abs / 1_000_000).toFixed(1));

    return `${sign}₱${scaled}M`;
  }

  if (abs >= 1_000) {
    const scaled = Number((abs / 1_000).toFixed(1));

    return `${sign}₱${scaled}K`;
  }

  return `${sign}₱${Math.round(abs)}`;
};

export const getDefaultDashboardRange = (date: Date) => {
  const today = dayjs(date).startOf('day');
  const from = today.subtract(29, 'day');

  return {
    from: from.toDate(),
    to: today.toDate(),
  };
};

export const dashboardDatePresets = (date: Date): DateRangePreset[] => {
  const today = dayjs(date).startOf('day');
  const monthStart = today.startOf('month');

  const preset = (label: string, from: dayjs.Dayjs, to = today) => ({
    label,
    dateRange: { from: from.toDate(), to: to.toDate() },
  });

  return [
    preset('Today', today),
    preset('Last 7 days', today.subtract(6, 'day')),
    preset('Last 30 days', today.subtract(29, 'day')),
    preset('This month', monthStart),
    preset(
      'Last month',
      monthStart.subtract(1, 'month'),
      monthStart.subtract(1, 'day'),
    ),
    preset('Last 3 months', monthStart.subtract(2, 'month')),
    preset('Last 6 months', monthStart.subtract(5, 'month')),
    preset('Last 12 months', monthStart.subtract(11, 'month')),
  ];
};

export const isSameDashboardRange = (
  current: DateRange | undefined,
  target: { from: Date; to: Date },
) => {
  if (!current?.from || !current?.to) return false;

  return (
    dayjs(current.from).isSame(target.from, 'day') &&
    dayjs(current.to).isSame(target.to, 'day')
  );
};

export const formatRangeLabel = (from: Date, to: Date) => {
  const start = dayjs(from);
  const end = dayjs(to);

  if (start.isSame(end, 'day')) {
    return start.format('MMM D, YYYY');
  }

  if (start.isSame(end, 'year')) {
    return `${start.format('MMM D')} - ${end.format('MMM D, YYYY')}`;
  }

  return `${start.format('MMM D, YYYY')} - ${end.format('MMM D, YYYY')}`;
};

export const getGreeting = (date: Date) => {
  const hours = date.getHours();

  if (hours < 12) return 'Good morning';

  if (hours < 18) return 'Good afternoon';

  return 'Good evening';
};

export const formatHeaderDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const getFirstName = (fullName?: string | null) => {
  const trimmed = fullName?.trim();

  if (!trimmed) return 'there';

  return trimmed.split(/\s+/)[0] ?? 'there';
};

export const toStripeCount = (percent: number) => {
  if (!Number.isFinite(percent)) return 0;

  return Math.min(20, Math.max(0, Math.round(percent / 5)));
};

export const formatDeltaPercent = (value: number, decimals = 1) => {
  const abs = Math.abs(value);

  if (!Number.isFinite(abs)) return '0%';

  if (abs > 999) return '>999%';

  return `${abs.toFixed(decimals)}%`;
};

export const EXPENSE_CATEGORY_META = {
  RENT: { label: 'Rent & Lease', color: '#0ea5e9' },
  SUPPLIES: { label: 'Dental Supplies', color: '#10b981' },
  STOCK_ORDERS: { label: 'Stock Orders', color: '#4258eb' },
  EQUIPMENT: { label: 'Equipment', color: '#f59e0b' },
  LAB_FEES: { label: 'Lab Fees', color: '#ef4444' },
  UTILITIES: { label: 'Utilities', color: '#8b5cf6' },
  MAINTENANCE: { label: 'Maintenance', color: '#06b6d4' },
  SOFTWARE: { label: 'Software', color: '#6366f1' },
  OFFICE: { label: 'Office Supplies', color: '#ec4899' },
  MARKETING: { label: 'Marketing', color: '#f97316' },
  OTHER: { label: 'Other', color: '#64748b' },
} as const satisfies Record<string, { label: string; color: string }>;

export const lookupExpenseCategoryMeta = (category: string) => {
  return Object.prototype.hasOwnProperty.call(EXPENSE_CATEGORY_META, category)
    ? EXPENSE_CATEGORY_META[category as keyof typeof EXPENSE_CATEGORY_META]
    : undefined;
};
