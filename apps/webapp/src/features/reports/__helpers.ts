import type { ReportTab } from '@repo/schemas';
import dayjs from 'dayjs';

import {
  dashboardDatePresets,
  EXPENSE_CATEGORY_META,
  formatCompactAxisCurrency,
  formatDashboardCurrency,
  formatDeltaPercent,
  formatRangeLabel,
  getDefaultDashboardRange,
  isSameDashboardRange,
  lookupExpenseCategoryMeta,
} from '@/features/dashboard/__helpers';

export {
  dashboardDatePresets as reportDatePresets,
  EXPENSE_CATEGORY_META,
  formatCompactAxisCurrency,
  formatDashboardCurrency as formatReportMoney,
  formatDeltaPercent as formatReportDelta,
  formatRangeLabel,
  getDefaultDashboardRange as getDefaultReportRange,
  isSameDashboardRange as isSameReportRange,
  lookupExpenseCategoryMeta,
};

export type ReportTabDefinition = {
  id: ReportTab;
  label: string;
  shortLabel: string;
  permission: 'clinic' | 'providers' | 'finance' | 'physicalAsset';
};

export const REPORT_TAB_DEFINITIONS: ReportTabDefinition[] = [
  {
    id: 'clinical',
    label: 'Clinical & Treatments',
    shortLabel: 'Clinical',
    permission: 'clinic',
  },
  {
    id: 'patients',
    label: 'Patients & Oral Health',
    shortLabel: 'Patients',
    permission: 'clinic',
  },
  {
    id: 'providers',
    label: 'Providers & Operatories',
    shortLabel: 'Providers',
    permission: 'providers',
  },
  {
    id: 'financial',
    label: 'Financial & Billing',
    shortLabel: 'Financial',
    permission: 'finance',
  },
  {
    id: 'inventory',
    label: 'Supplies & Assets',
    shortLabel: 'Supplies',
    permission: 'physicalAsset',
  },
];

export const RESERVATION_STATUS_LABELS = {
  DONE: 'Finished',
  ENCOUNTER: 'In Chair',
  PENDING: 'Pending',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No Show',
} as const;

export const RESERVATION_STATUS_STYLES = {
  DONE: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  ENCOUNTER: 'bg-[#EFF2FE] text-[#4258EB] border-indigo-200',
  PENDING: 'bg-[#FFFBEB] text-[#B45309] border-amber-200',
  CANCELLED: 'bg-slate-100 text-slate-700 border-slate-200',
  NO_SHOW: 'bg-[#FFF1F2] text-[#BE123C] border-rose-200',
} as const;

export const TREATMENT_CATEGORY_LABELS = {
  MEDICAL_SERVICE: 'Medical',
  COSMETIC_SERVICE: 'Cosmetic',
} as const;

export const PATIENT_STATUS_LABELS = {
  NEW: 'New',
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
} as const;

export const PATIENT_STATUS_STYLES = {
  NEW: 'bg-[#EFF2FE] text-[#4258EB] border-indigo-200',
  ACTIVE: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  INACTIVE: 'bg-slate-100 text-slate-700 border-slate-200',
} as const;

export const LAST_VISIT_LABELS = {
  LESS_THAN_3_MONTHS: 'Under 3 months',
  LESS_THAN_6_MONTHS: '3 to 6 months',
  A_YEAR_AGO: 'About a year ago',
  DONT_REMEMBER: 'Cannot recall',
} as const;

export const OCCLUSION_LABELS = {
  NORMAL: 'Normal',
  CROSS: 'Crossbite',
  STEEP: 'Deep / Steep',
} as const;

export const EMPLOYMENT_TYPE_LABELS = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
} as const;

export const BILL_TYPE_LABELS = {
  RESERVATION_FEE: 'Booking fee',
  TREATMENT_FEE: 'Treatment',
} as const;

export const BILL_STATUS_STYLES = {
  PAID: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  UNPAID: 'bg-[#FFF1F2] text-[#BE123C] border-rose-200',
} as const;

export const STOCK_STATUS_LABELS = {
  IN_STOCK: 'In stock',
  LOW_STOCK: 'Low stock',
  OUT_OF_STOCK: 'Out of stock',
} as const;

export const STOCK_STATUS_STYLES = {
  IN_STOCK: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  LOW_STOCK: 'bg-[#FFFBEB] text-[#B45309] border-amber-200',
  OUT_OF_STOCK: 'bg-[#FFF1F2] text-[#BE123C] border-rose-200',
} as const;

export const PERIPHERAL_CATEGORY_LABELS = {
  MAIN_EQUIPMENT: 'Main Equipment',
  SUPPORT_EQUIPMENT: 'Support Equipment',
  DIAGNOSTIC_EQUIPMENT: 'Diagnostic Equipment',
} as const;

export const CERT_STATUS_LABELS = {
  EXPIRED: 'Expired',
  EXPIRING_SOON: 'Expiring soon',
  VALID: 'Valid',
  NO_EXPIRY: 'No expiry',
} as const;

export const CERT_STATUS_STYLES = {
  EXPIRED: 'bg-[#FFF1F2] text-[#BE123C] border-rose-200',
  EXPIRING_SOON: 'bg-[#FFFBEB] text-[#B45309] border-amber-200',
  VALID: 'bg-[#ECFDF5] text-[#047857] border-emerald-200',
  NO_EXPIRY: 'bg-slate-100 text-slate-700 border-slate-200',
} as const;

export const lookupText = <T extends Record<string, string>>(
  map: T,
  key: string,
  fallback = key,
): string => {
  const entries = Object.entries(map);
  const found = entries.find(([entryKey]) => entryKey === key);

  return found ? found[1] : fallback;
};

export const formatEnumLabel = (value: string) =>
  value
    .toLowerCase()
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');

export const formatShortDate = (value: Date | string | null | undefined) => {
  if (!value) return 'N/A';

  return dayjs(value).format('MMM D, YYYY');
};

export const formatShortDateTime = (
  value: Date | string | null | undefined,
) => {
  if (!value) return 'N/A';

  return dayjs(value).format('MMM D, YYYY h:mm A');
};

export const formatPercentValue = (value: number) => `${value.toFixed(1)}%`;

export const triggerBlobDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};
