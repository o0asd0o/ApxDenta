import type { PurchaseCategory, ReservationStatus } from '@/db';

export type DashboardGranularity = 'day' | 'week' | 'month' | 'year';

export type ProcurementCategoryKey =
  | PurchaseCategory
  | 'STOCK_ORDERS'
  | 'EQUIPMENT';

export const PROCUREMENT_CATEGORY_META: Record<
  ProcurementCategoryKey,
  { label: string; color: string }
> = {
  SUPPLIES: { label: 'Dental Supplies', color: '#10b981' },
  OFFICE: { label: 'Office Supplies', color: '#ec4899' },
  STOCK_ORDERS: { label: 'Stock Orders', color: '#4258eb' },
  EQUIPMENT: { label: 'Equipment', color: '#f59e0b' },
};

export type TimeBucket = {
  key: string;
  label: string;
  rangeLabel: string;
};

export type ExpenseCategoryEntry = {
  category: string;
  label: string;
  color: string;
  amount: number;
};

export type ExpenseCategoryItem = {
  category: string;
  label: string;
  color: string;
  amount: number;
  percentage: number;
};

const DAY_MS = 86_400_000;
const THREE_WEEKS_DAYS = 21;
const THREE_MONTHS_DAYS = 92;
const THREE_YEARS_DAYS = 1096;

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

const MONTH_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const resolveGranularity = (
  from: Date,
  until: Date,
): DashboardGranularity => {
  const daySpan = Math.max(
    1,
    Math.round((until.getTime() - from.getTime()) / DAY_MS),
  );

  if (daySpan <= THREE_WEEKS_DAYS) return 'day';

  if (daySpan <= THREE_MONTHS_DAYS) return 'week';

  if (daySpan <= THREE_YEARS_DAYS) return 'month';

  return 'year';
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

const formatWeekBucketLabels = (start: Date, end: Date) => {
  const startMonth = MONTH_TITLE[start.getUTCMonth()] ?? '';
  const startDay = start.getUTCDate();
  const startYear = start.getUTCFullYear();
  const endMonth = MONTH_TITLE[end.getUTCMonth()] ?? '';
  const endDay = end.getUTCDate();
  const endYear = end.getUTCFullYear();

  if (start.getTime() === end.getTime()) {
    return {
      label: `${startMonth} ${startDay}`,
      rangeLabel: `${startMonth} ${startDay}, ${startYear}`,
    };
  }

  if (startYear === endYear && startMonth === endMonth) {
    return {
      label: `${startMonth} ${startDay}–${endDay}`,
      rangeLabel: `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${endYear}`,
    };
  }

  if (startYear === endYear) {
    return {
      label: `${startMonth} ${startDay}–${endMonth} ${endDay}`,
      rangeLabel: `${startMonth} ${startDay} – ${endMonth} ${endDay}, ${endYear}`,
    };
  }

  return {
    label: `${startMonth} ${startDay}–${endMonth} ${endDay}`,
    rangeLabel: `${startMonth} ${startDay}, ${startYear} – ${endMonth} ${endDay}, ${endYear}`,
  };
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
      const day = cursor.getUTCDate();
      const year = cursor.getUTCFullYear();
      buckets.push({
        key: formatIsoDate(cursor),
        label: `${monthName} ${day}`,
        rangeLabel: `${monthName} ${day}, ${year}`,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return buckets;
  }

  if (granularity === 'week') {
    const cursor = toMondayUtc(startUtc);

    while (cursor.getTime() <= endUtc.getTime()) {
      const sunday = new Date(
        Date.UTC(
          cursor.getUTCFullYear(),
          cursor.getUTCMonth(),
          cursor.getUTCDate() + 6,
        ),
      );

      const clampedStart =
        cursor.getTime() < startUtc.getTime() ? startUtc : cursor;

      const clampedEnd = sunday.getTime() > endUtc.getTime() ? endUtc : sunday;

      const { label, rangeLabel } = formatWeekBucketLabels(
        clampedStart,
        clampedEnd,
      );

      buckets.push({
        key: formatIsoDate(cursor),
        label,
        rangeLabel,
      });
      cursor.setUTCDate(cursor.getUTCDate() + 7);
    }

    return buckets;
  }

  if (granularity === 'year') {
    for (let year = startParts.year; year <= endParts.year; year += 1) {
      const paddedYear = String(year).padStart(4, '0');
      buckets.push({
        key: `${paddedYear}-01-01`,
        label: String(year),
        rangeLabel: String(year),
      });
    }

    return buckets;
  }

  const cursor = new Date(Date.UTC(startParts.year, startParts.month - 1, 1));
  const endMonth = new Date(Date.UTC(endParts.year, endParts.month - 1, 1));

  while (cursor.getTime() <= endMonth.getTime()) {
    const monthIndex = cursor.getUTCMonth();
    const monthName = MONTH_SHORT[monthIndex] ?? '';
    const fullMonthName = MONTH_FULL[monthIndex] ?? '';
    const fullYear = cursor.getUTCFullYear();
    const shortYear = String(fullYear).slice(-2);
    buckets.push({
      key: formatIsoDate(cursor),
      label: spansMultipleYears ? `${monthName} ${shortYear}` : monthName,
      rangeLabel: `${fullMonthName} ${fullYear}`,
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return buckets;
};

export const roundMoney = (value: number) => {
  return Math.round(value * 100) / 100;
};

export const mergeExpenseCategories = (
  entries: ExpenseCategoryEntry[],
): ExpenseCategoryItem[] => {
  const totals = new Map<
    string,
    { label: string; color: string; amount: number }
  >();

  for (const entry of entries) {
    if (!Number.isFinite(entry.amount) || entry.amount <= 0) continue;
    const current = totals.get(entry.category);

    if (current) {
      current.amount += entry.amount;
    } else {
      totals.set(entry.category, {
        label: entry.label,
        color: entry.color,
        amount: entry.amount,
      });
    }
  }

  let grandTotal = 0;

  for (const item of totals.values()) {
    grandTotal += item.amount;
  }

  if (grandTotal <= 0) return [];

  const sorted = Array.from(totals.entries()).sort(
    (a, b) => b[1].amount - a[1].amount,
  );

  return sorted.map(([category, item]) => ({
    category,
    label: item.label,
    color: item.color,
    amount: roundMoney(item.amount),
    percentage: Math.round((item.amount / grandTotal) * 1000) / 10,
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

export const toRate = (numerator: number, denominator: number) => {
  if (denominator <= 0) return 0;

  return Math.round((numerator / denominator) * 1000) / 10;
};

const IGNORED_ALERT_VALUES = new Set(['none', 'n/a', 'na', '-', 'nil']);

export const cleanClinicalAlerts = (
  values: readonly string[] | null | undefined,
): string[] => {
  if (!values?.length) return [];

  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const raw of values) {
    const trimmed = raw.trim();

    if (!trimmed) continue;

    const key = trimmed.toLowerCase();

    if (IGNORED_ALERT_VALUES.has(key) || seen.has(key)) continue;

    seen.add(key);
    cleaned.push(trimmed);
  }

  return cleaned;
};

export const classifyCertificationExpiry = (
  expiryDate: Date,
  now: Date,
  timeZone: string,
  windowDays = 90,
): { status: 'EXPIRED' | 'EXPIRING_SOON'; daysUntilExpiry: number } | null => {
  const expiryParts = formatCalendarDateInZone(expiryDate, timeZone);
  const todayParts = formatCalendarDateInZone(now, timeZone);

  const expiryUtc = Date.UTC(
    expiryParts.year,
    expiryParts.month - 1,
    expiryParts.day,
  );

  const todayUtc = Date.UTC(
    todayParts.year,
    todayParts.month - 1,
    todayParts.day,
  );

  const daysUntilExpiry = Math.round((expiryUtc - todayUtc) / DAY_MS);

  if (daysUntilExpiry > windowDays) return null;

  return {
    status: daysUntilExpiry < 0 ? 'EXPIRED' : 'EXPIRING_SOON',
    daysUntilExpiry,
  };
};

type PendingDocSourceRow = {
  reservationId: string;
  startTime: Date;
  endTime: Date;
  reservationStatus: ReservationStatus;
  patientId: string;
  patientFirstName: string;
  patientLastName: string;
  patientAvatarUrl: string | null;
  treatmentName: string;
};

type UnfinalizedVisitSourceRow = PendingDocSourceRow & {
  hasCheckup: boolean;
};

export type MergedPendingDocItem = PendingDocSourceRow & {
  kind: 'checkup_draft' | 'record_draft' | 'missing_record';
  resume: 'checkup' | 'record';
};

const KIND_PRIORITY: Record<MergedPendingDocItem['kind'], number> = {
  record_draft: 0,
  checkup_draft: 1,
  missing_record: 2,
};

export const mergePendingDocumentation = (
  recordDraftRows: readonly PendingDocSourceRow[],
  checkupDraftRows: readonly PendingDocSourceRow[],
  unfinalizedVisitRows: readonly UnfinalizedVisitSourceRow[],
): MergedPendingDocItem[] => {
  const byReservation = new Map<string, MergedPendingDocItem>();

  for (const row of recordDraftRows) {
    byReservation.set(row.reservationId, {
      ...row,
      kind: 'record_draft',
      resume: 'record',
    });
  }

  for (const row of checkupDraftRows) {
    if (byReservation.has(row.reservationId)) continue;

    byReservation.set(row.reservationId, {
      ...row,
      kind: 'checkup_draft',
      resume: 'checkup',
    });
  }

  for (const row of unfinalizedVisitRows) {
    if (byReservation.has(row.reservationId)) continue;

    const { hasCheckup, ...base } = row;

    byReservation.set(row.reservationId, {
      ...base,
      kind: 'missing_record',
      resume: hasCheckup ? 'record' : 'checkup',
    });
  }

  return Array.from(byReservation.values()).sort((a, b) => {
    const priorityDiff = KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind];

    if (priorityDiff !== 0) return priorityDiff;

    const timeDiff = b.startTime.getTime() - a.startTime.getTime();

    if (timeDiff !== 0) return timeDiff;

    return a.reservationId.localeCompare(b.reservationId);
  });
};
