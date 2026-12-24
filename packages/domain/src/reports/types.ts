import type { ReportTab } from '@repo/schemas';

export const XLSX_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export type ReportCellFormat = 'text' | 'number' | 'currency' | 'percent';

export type ReportColumn = {
  header: string;
  align?: 'left' | 'right' | 'center';
  format?: ReportCellFormat;
  width?: number;
};

export type ReportMetric = {
  label: string;
  value: string;
  detail?: string;
};

export type ReportCell =
  | { kind: 'text'; value: string }
  | { kind: 'number'; value: number }
  | { kind: 'empty' };

export const textCell = (value: string | null | undefined): ReportCell =>
  value === null || value === undefined || value === ''
    ? { kind: 'empty' }
    : { kind: 'text', value };

export const numberCell = (value: number | null | undefined): ReportCell =>
  value === null || value === undefined || !Number.isFinite(value)
    ? { kind: 'empty' }
    : { kind: 'number', value };

export type ReportTableSection = {
  title: string;
  sheetName: string;
  subtitle?: string;
  columns: ReportColumn[];
  rows: ReportCell[][];
  emptyMessage?: string;
};

export type ReportDocument = {
  tab: ReportTab;
  title: string;
  subtitle: string;
  clinicName: string;
  clinicAddress: string | null;
  periodLabel: string;
  generatedAt: Date;
  metrics: ReportMetric[];
  sections: ReportTableSection[];
};

const PHP_FORMAT = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const NUMBER_FORMAT = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
});

export function formatReportCurrency(value: number) {
  if (!Number.isFinite(value)) return PHP_FORMAT.format(0);

  return PHP_FORMAT.format(value);
}

export function formatReportNumber(value: number) {
  if (!Number.isFinite(value)) return '0';

  return NUMBER_FORMAT.format(value);
}

export function formatReportPercent(value: number) {
  if (!Number.isFinite(value)) return '0.0%';

  return `${value.toFixed(1)}%`;
}

export function formatReportCellDisplay(
  cell: ReportCell,
  format: ReportCellFormat = 'text',
) {
  if (cell.kind === 'empty') return 'N/A';

  if (cell.kind === 'number') {
    if (format === 'currency') return formatReportCurrency(cell.value);

    if (format === 'percent') return formatReportPercent(cell.value);

    return formatReportNumber(cell.value);
  }

  return cell.value;
}

export function formatReportTimestamp(date: Date, timeZone?: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(new Date(date));
}

export function formatReportFilename(
  tab: ReportTab,
  extension: 'xlsx' | 'pdf',
  generatedAt: Date,
) {
  const year = generatedAt.getFullYear();
  const month = String(generatedAt.getMonth() + 1).padStart(2, '0');
  const day = String(generatedAt.getDate()).padStart(2, '0');

  return `apxdenta-${tab}-report-${year}-${month}-${day}.${extension}`;
}
