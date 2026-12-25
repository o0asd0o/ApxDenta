import type { RecurringExpenseFrequency } from '@repo/schemas';

const DAY_MS = 86_400_000;

export const toUtcDateOnly = (input: Date | string): Date => {
  if (!(input instanceof Date) && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    const [year, month, day] = input.trim().split('-').map(Number);

    return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
  }

  const parsed = new Date(input);

  return new Date(
    Date.UTC(
      parsed.getUTCFullYear(),
      parsed.getUTCMonth(),
      parsed.getUTCDate(),
    ),
  );
};

export const subtractUtcDays = (date: Date, days: number): Date => {
  const normalized = toUtcDateOnly(date);

  return new Date(normalized.getTime() - Math.max(0, days) * DAY_MS);
};

const addMonthsClamped = (
  date: Date,
  monthsToAdd: number,
  anchorDay: number,
): Date => {
  const normalized = toUtcDateOnly(date);

  const totalMonths =
    normalized.getUTCFullYear() * 12 + normalized.getUTCMonth() + monthsToAdd;

  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;

  const lastDayOfMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();

  const targetDay = Math.min(Math.max(1, anchorDay), lastDayOfMonth);

  return new Date(Date.UTC(targetYear, targetMonth, targetDay));
};

export const advanceRecurringDueDate = (
  currentDue: Date,
  frequency: RecurringExpenseFrequency,
  interval: number,
  anchorDay?: number | null,
): Date => {
  const normalized = toUtcDateOnly(currentDue);
  const safeInterval = Math.max(1, interval);
  const effectiveAnchor = anchorDay ?? normalized.getUTCDate();

  if (frequency === 'WEEKLY') {
    return new Date(normalized.getTime() + safeInterval * 7 * DAY_MS);
  }

  if (frequency === 'MONTHLY') {
    return addMonthsClamped(normalized, safeInterval, effectiveAnchor);
  }

  if (frequency === 'QUARTERLY') {
    return addMonthsClamped(normalized, safeInterval * 3, effectiveAnchor);
  }

  return addMonthsClamped(normalized, safeInterval * 12, effectiveAnchor);
};

export const buildInitialRecurringSchedule = (params: {
  startDate: Date | string;
  endDate?: Date | string | null;
  generateDaysBefore: number;
}) => {
  const startDateUtc = toUtcDateOnly(params.startDate);
  const endDateUtc = params.endDate ? toUtcDateOnly(params.endDate) : null;
  const anchorDay = startDateUtc.getUTCDate();
  const nextDueDate = startDateUtc;

  const nextGenerateDate = subtractUtcDays(
    nextDueDate,
    params.generateDaysBefore,
  );

  return {
    startDateUtc,
    endDateUtc,
    anchorDay,
    nextDueDate,
    nextGenerateDate,
  };
};
