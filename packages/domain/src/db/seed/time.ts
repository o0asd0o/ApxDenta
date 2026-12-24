const MS_PER_MINUTE = 60_000;

export const atLocalDateTime = (
  anchor: Date,
  dayOffset: number,
  hour: number,
  minute = 0,
): Date => {
  const result = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() + dayOffset,
    hour,
    minute,
    0,
    0,
  );

  return result;
};

export const daysAgo = (
  anchor: Date,
  days: number,
  hour = 10,
  minute = 0,
): Date => atLocalDateTime(anchor, -days, hour, minute);

export const daysFromNow = (
  anchor: Date,
  days: number,
  hour = 10,
  minute = 0,
): Date => atLocalDateTime(anchor, days, hour, minute);

export const monthsAgo = (anchor: Date, months: number): Date => {
  const result = new Date(
    anchor.getFullYear(),
    anchor.getMonth() - months,
    Math.min(anchor.getDate(), 28),
    9,
    0,
    0,
    0,
  );

  return result;
};

export const monthsFromNow = (anchor: Date, months: number): Date => {
  const result = new Date(
    anchor.getFullYear(),
    anchor.getMonth() + months,
    Math.min(anchor.getDate(), 28),
    9,
    0,
    0,
    0,
  );

  return result;
};

export const yearsAgo = (anchor: Date, years: number, month = 5): Date =>
  new Date(anchor.getFullYear() - years, month, 1, 9, 0, 0, 0);

export const addMinutes = (date: Date, minutes: number): Date =>
  new Date(date.getTime() + minutes * MS_PER_MINUTE);

export const formatCompactDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}${month}${day}`;
};

export const formatDocumentNumber = (
  prefix: string,
  date: Date,
  sequence: number,
): string =>
  `${prefix}-${formatCompactDate(date)}-${String(sequence).padStart(4, '0')}`;

export const hoursToMinutes = (hours: number): number =>
  Math.max(Math.round(hours * 60), 30);

export const shiftToNonSunday = (anchor: Date, dayOffset: number): number => {
  const candidate = atLocalDateTime(anchor, dayOffset, 9, 0);

  if (candidate.getDay() !== 0) {
    return dayOffset;
  }

  return dayOffset < 0 ? dayOffset - 1 : dayOffset + 1;
};
