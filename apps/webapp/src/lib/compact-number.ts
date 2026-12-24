const COMPACT_THRESHOLD = 1_000;

const COMPACT_PHP = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const COMPACT_PHP_SIGNED = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  notation: 'compact',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const WHOLE_PHP = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const WHOLE_PHP_SIGNED = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
  signDisplay: 'exceptZero',
});

const FIXED_PHP = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const FIXED_PHP_SIGNED = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
});

const COMPACT_NUMBER = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const COMPACT_NUMBER_SIGNED = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const FULL_NUMBER = new Intl.NumberFormat('en-US');

const FULL_NUMBER_SIGNED = new Intl.NumberFormat('en-US', {
  signDisplay: 'exceptZero',
});

export type CompactValueFormat = 'currency' | 'number';

export type CompactDisplayResult = {
  display: string;
  exact: string;
  isCompacted: boolean;
};

const normalizeNumeric = (value: number | string) => {
  const numeric = Number(value);

  if (!Number.isFinite(numeric) || numeric === 0) return 0;

  return numeric;
};

export const formatExactCurrency = (
  value: number | string,
  signed = false,
  fixedDecimals = false,
) => {
  const numeric = normalizeNumeric(value);
  const useDecimals = fixedDecimals || !Number.isInteger(numeric);

  if (useDecimals) {
    return (signed ? FIXED_PHP_SIGNED : FIXED_PHP).format(numeric);
  }

  return (signed ? WHOLE_PHP_SIGNED : WHOLE_PHP).format(numeric);
};

export const formatCompactCurrency = (
  value: number | string,
  signed = false,
) => {
  const numeric = normalizeNumeric(value);

  if (Math.abs(numeric) >= COMPACT_THRESHOLD) {
    return (signed ? COMPACT_PHP_SIGNED : COMPACT_PHP).format(numeric);
  }

  return formatExactCurrency(numeric, signed, false);
};

export const formatExactNumber = (value: number | string, signed = false) => {
  const numeric = normalizeNumeric(value);

  return (signed ? FULL_NUMBER_SIGNED : FULL_NUMBER).format(numeric);
};

export const formatCompactNumber = (value: number | string, signed = false) => {
  const numeric = normalizeNumeric(value);

  if (Math.abs(numeric) >= COMPACT_THRESHOLD) {
    return (signed ? COMPACT_NUMBER_SIGNED : COMPACT_NUMBER).format(numeric);
  }

  return formatExactNumber(numeric, signed);
};

export const getCompactDisplay = (
  value: number | string,
  format: CompactValueFormat = 'number',
  signed = false,
  fixedDecimals = false,
): CompactDisplayResult => {
  const numeric = normalizeNumeric(value);
  const isCompacted = Math.abs(numeric) >= COMPACT_THRESHOLD;

  if (format === 'currency') {
    return {
      display: formatCompactCurrency(numeric, signed),
      exact: formatExactCurrency(numeric, signed, fixedDecimals),
      isCompacted,
    };
  }

  return {
    display: formatCompactNumber(numeric, signed),
    exact: formatExactNumber(numeric, signed),
    isCompacted,
  };
};
