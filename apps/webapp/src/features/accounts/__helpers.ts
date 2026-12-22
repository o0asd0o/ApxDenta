const whole = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
});

const cents = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

export const money = (value: number | string, fixed = false) =>
  (fixed || !Number.isInteger(Number(value)) ? cents : whole).format(
    Number(value),
  );

export const timestamp = (date: Date) =>
  date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
