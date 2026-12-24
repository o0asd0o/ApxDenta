export type HolidayFixture = {
  name: string;
  from: Date;
  to: Date;
};

const pad2 = (value: number) => String(value).padStart(2, '0');

const localDate = (year: number, month: number, day: number) =>
  new Date(`${year}-${pad2(month)}-${pad2(day)}T00:00:00.000Z`);

const computeEasterSunday = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return localDate(year, month, day);
};

const addUtcDays = (date: Date, days: number) => {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);

  return next;
};

const lastMondayOfAugust = (year: number) => {
  const aug31 = localDate(year, 8, 31);
  const dayOfWeek = aug31.getUTCDay();
  const offset = (dayOfWeek + 6) % 7;

  return addUtcDays(aug31, -offset);
};

export const buildPhHolidaysForYear = (year: number): HolidayFixture[] => {
  const easter = computeEasterSunday(year);
  const maundyThursday = addUtcDays(easter, -3);
  const goodFriday = addUtcDays(easter, -2);
  const blackSaturday = addUtcDays(easter, -1);
  const nationalHeroesDay = lastMondayOfAugust(year);

  const singleDay = (name: string, date: Date): HolidayFixture => ({
    name,
    from: date,
    to: date,
  });

  return [
    singleDay("New Year's Day", localDate(year, 1, 1)),
    singleDay(
      'EDSA People Power Revolution Anniversary',
      localDate(year, 2, 25),
    ),
    singleDay('Araw ng Kagitingan', localDate(year, 4, 9)),
    singleDay('Maundy Thursday', maundyThursday),
    singleDay('Good Friday', goodFriday),
    singleDay('Black Saturday', blackSaturday),
    singleDay('Labor Day', localDate(year, 5, 1)),
    singleDay('Independence Day', localDate(year, 6, 12)),
    singleDay('Ninoy Aquino Day', localDate(year, 8, 21)),
    singleDay('National Heroes Day', nationalHeroesDay),
    singleDay("All Saints' Day", localDate(year, 11, 1)),
    singleDay('Bonifacio Day', localDate(year, 11, 30)),
    singleDay('Feast of the Immaculate Conception', localDate(year, 12, 8)),
    singleDay('Christmas Day', localDate(year, 12, 25)),
    singleDay('Rizal Day', localDate(year, 12, 30)),
  ];
};
