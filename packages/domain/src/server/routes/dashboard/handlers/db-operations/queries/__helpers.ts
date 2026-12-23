import type { PurchaseCategory } from '@/db';

export type DashboardGranularity = 'day' | 'week' | 'month';

export type ExpenseCategoryKey = PurchaseCategory | 'STOCK_ORDERS';

export type TimeBucket = {
  key: string;
  label: string;
};

export type ExpenseCategoryItem = {
  category: ExpenseCategoryKey;
  amount: number;
  percentage: number;
};

const DAY_MS = 86_400_000;

const MONTH_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;

const MONTH_TITLE = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const resolveGranularity = (
  from: Date,
  until: Date,
): DashboardGranularity => {
  const daySpan = Math.max(
    1,
    Math.round((until.getTime() - from.getTime()) / DAY_MS),
  );

  if (daySpan <= 31) return 'day';

  if (daySpan <= 92) return 'week';

  return 'month';
};

export const getPreviousPeriod = (from: Date, until: Date) => {
  const durationMs = until.getTime() - from.getTime();

  return {
    previousFrom: new Date(from.getTime() - durationMs),
    previousUntil: new Date(from.getTime()),
  };
};

export const calculateChangePercent = (
  current: number,
  previous: number,
): number | null => {
  if (previous === 0) return null;

  return Math.round(((current - previous) / Math.abs(previous)) * 10_000) / 100;
};

const formatCalendarDateInZone = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  let year = 1970;
  let month = 1;
  let day = 1;

  for (const part of parts) {
    if (part.type === 'year') year = Number(part.value);

    if (part.type === 'month') month = Number(part.value);

    if (part.type === 'day') day = Number(part.value);
  }

  return { year, month, day };
};

const formatIsoDate = (date: Date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const toMondayUtc = (date: Date) => {
  const dayOfWeek = date.getUTCDay();
  const offset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() + offset,
    ),
  );
};

export const buildTimeBuckets = (
  from: Date,
  until: Date,
  timeZone: string,
  granularity: DashboardGranularity,
): TimeBucket[] => {
  const startParts = formatCalendarDateInZone(from, timeZone);
  const inclusiveEnd = new Date(Math.max(from.getTime(), until.getTime() - 1));
  const endParts = formatCalendarDateInZone(inclusiveEnd, timeZone);

  const startUtc = new Date(
    Date.UTC(startParts.year, startParts.month - 1, startParts.day),
  );

  const endUtc = new Date(
    Date.UTC(endParts.year, endParts.month - 1, endParts.day),
  );

  const spansMultipleYears = startParts.year !== endParts.year;

  const buckets: TimeBucket[] = [];

  if (granularity === 'day') {
    const cursor = new Date(startUtc.getTime());

    while (cursor.getTime() <= endUtc.getTime()) {
      const monthName = MONTH_TITLE[cursor.getUTCMonth()] ?? '';
      buckets.push({
        key: formatIsoDate(cursor),
        label: `${monthName} ${cursor.getUTCDate()}`,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return buckets;
  }

  if (granularity === 'week') {
    const cursor = toMondayUtc(startUtc);

    while (cursor.getTime() <= endUtc.getTime()) {
      const monthName = MONTH_TITLE[cursor.getUTCMonth()] ?? '';
      buckets.push({
        key: formatIsoDate(cursor),
        label: `${monthName} ${cursor.getUTCDate()}`,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 7);
    }

    return buckets;
  }

  const cursor = new Date(Date.UTC(startParts.year, startParts.month - 1, 1));
  const endMonth = new Date(Date.UTC(endParts.year, endParts.month - 1, 1));

  while (cursor.getTime() <= endMonth.getTime()) {
    const monthName = MONTH_SHORT[cursor.getUTCMonth()] ?? '';
    const shortYear = String(cursor.getUTCFullYear()).slice(-2);
    buckets.push({
      key: formatIsoDate(cursor),
      label: spansMultipleYears ? `${monthName} ${shortYear}` : monthName,
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return buckets;
};

export const roundMoney = (value: number) => {
  return Math.round(value * 100) / 100;
};

export const mergeExpenseCategories = (
  entries: Array<{ category: ExpenseCategoryKey; amount: number }>,
): ExpenseCategoryItem[] => {
  const totals = new Map<ExpenseCategoryKey, number>();

  for (const entry of entries) {
    if (!Number.isFinite(entry.amount) || entry.amount <= 0) continue;
    const current = totals.get(entry.category) ?? 0;
    totals.set(entry.category, current + entry.amount);
  }

  let grandTotal = 0;

  for (const amount of totals.values()) {
    grandTotal += amount;
  }

  if (grandTotal <= 0) return [];

  const sorted = Array.from(totals.entries()).sort((a, b) => b[1] - a[1]);

  return sorted.map(([category, amount]) => ({
    category,
    amount: roundMoney(amount),
    percentage: Math.round((amount / grandTotal) * 1000) / 10,
  }));
};

export const calculatePatientBreakdown = (
  newPatients: number,
  returningPatients: number,
) => {
  const total = newPatients + returningPatients;

  if (total === 0) {
    return {
      newPatients: 0,
      newPatientsPercent: 0,
      returningPatients: 0,
      returningPatientsPercent: 0,
    };
  }

  const newPatientsPercent = Math.round((newPatients / total) * 10_000) / 100;

  const returningPatientsPercent =
    Math.round((returningPatients / total) * 10_000) / 100;

  return {
    newPatients,
    newPatientsPercent,
    returningPatients,
    returningPatientsPercent,
  };
};
