import type { PeripheralCategory } from '@repo/domain/db';
import type { PeripheralUnitLifecycleStatus } from '@repo/schemas';
import {
  type PeripheralDisplayStatus,
  type PeripheralUnitDisplayStatus,
  getPeripheralDisplayStatus,
  getPeripheralUnitDisplayStatus,
} from '@repo/schemas';
import type { SortingState } from '@tanstack/react-table';

export const PERIPHERAL_CATEGORY_LABELS: Record<PeripheralCategory, string> = {
  MAIN_EQUIPMENT: 'Main Equipment',
  SUPPORT_EQUIPMENT: 'Support Equipment',
  DIAGNOSTIC_EQUIPMENT: 'Diagnostic Equipment',
};

export const PERIPHERAL_CATEGORY_OPTIONS: Array<{
  value: PeripheralCategory;
  label: string;
}> = (Object.keys(PERIPHERAL_CATEGORY_LABELS) as PeripheralCategory[]).map(
  (key) => ({ value: key, label: PERIPHERAL_CATEGORY_LABELS[key] }),
);

export const PERIPHERAL_UNIT_LIFECYCLE_LABELS: Record<
  PeripheralUnitLifecycleStatus,
  string
> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  ARCHIVED: 'Archived',
};

export const PERIPHERAL_UNIT_LIFECYCLE_OPTIONS: Array<{
  value: PeripheralUnitLifecycleStatus;
  label: string;
}> = (
  Object.keys(
    PERIPHERAL_UNIT_LIFECYCLE_LABELS,
  ) as PeripheralUnitLifecycleStatus[]
).map((key) => ({
  value: key,
  label: PERIPHERAL_UNIT_LIFECYCLE_LABELS[key],
}));

const PERIPHERAL_DISPLAY_STATUS_LABELS: Record<
  PeripheralDisplayStatus,
  string
> = {
  DRAFT: 'Draft',
  USED: 'In Use',
  NOT_USED: 'Available',
};

const PERIPHERAL_DISPLAY_STATUS_TONES: Record<
  PeripheralDisplayStatus,
  'green' | 'blue' | 'outline'
> = {
  DRAFT: 'outline',
  USED: 'green',
  NOT_USED: 'blue',
};

const PERIPHERAL_UNIT_DISPLAY_STATUS_LABELS: Record<
  PeripheralUnitDisplayStatus,
  string
> = {
  DRAFT: 'Draft',
  USED: 'In Use',
  NOT_USED: 'Available',
  ARCHIVED: 'Archived',
};

const PERIPHERAL_UNIT_DISPLAY_STATUS_TONES: Record<
  PeripheralUnitDisplayStatus,
  'green' | 'blue' | 'outline' | 'gray'
> = {
  DRAFT: 'outline',
  USED: 'green',
  NOT_USED: 'blue',
  ARCHIVED: 'gray',
};

export const peripheralDisplayStatusLabel = (status: PeripheralDisplayStatus) =>
  PERIPHERAL_DISPLAY_STATUS_LABELS[status];

export const peripheralDisplayStatusTone = (
  status: PeripheralDisplayStatus,
): 'green' | 'blue' | 'outline' => PERIPHERAL_DISPLAY_STATUS_TONES[status];

export const peripheralUnitDisplayStatusLabel = (
  status: PeripheralUnitDisplayStatus,
) => PERIPHERAL_UNIT_DISPLAY_STATUS_LABELS[status];

export const peripheralUnitDisplayStatusTone = (
  status: PeripheralUnitDisplayStatus,
): 'green' | 'blue' | 'outline' | 'gray' =>
  PERIPHERAL_UNIT_DISPLAY_STATUS_TONES[status];

export { getPeripheralDisplayStatus, getPeripheralUnitDisplayStatus };

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const COMPACT_CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'PHP',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const formatAssetValue = (value: number) => {
  if (!Number.isFinite(value)) {
    return CURRENCY_FORMATTER.format(0);
  }

  return CURRENCY_FORMATTER.format(value);
};

export const formatCompactAssetValue = (value: number) => {
  if (!Number.isFinite(value)) {
    return COMPACT_CURRENCY_FORMATTER.format(0);
  }

  return COMPACT_CURRENCY_FORMATTER.format(value);
};

export const formatUnitCounts = ({
  totalUnits,
  assignedUnits,
  unassignedUnits,
}: {
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
}) => {
  return `${assignedUnits}/${totalUnits} assigned · ${unassignedUnits} free`;
};

const PERIPHERAL_INVENTORY_ORDERABLE_FIELDS = [
  'name',
  'category',
  'assetValue',
  'assignTo',
  'status',
  'createdAt',
] as const;

type PeripheralInventoryOrderableField =
  (typeof PERIPHERAL_INVENTORY_ORDERABLE_FIELDS)[number];

const isPeripheralInventoryOrderableField = (
  field: string,
): field is PeripheralInventoryOrderableField => {
  return (PERIPHERAL_INVENTORY_ORDERABLE_FIELDS as readonly string[]).includes(
    field,
  );
};

export const getPeripheralInventoryOrderBy = (sorting: SortingState) => {
  const field = sorting[0]?.id ?? '';

  if (!isPeripheralInventoryOrderableField(field)) {
    return undefined;
  }

  return {
    field,
    direction: sorting[0]?.desc ? 'desc' : 'asc',
  } satisfies {
    field: PeripheralInventoryOrderableField;
    direction: 'asc' | 'desc';
  };
};

export function formatDetailDate(
  date: Date | string | null,
  includeTime = false,
) {
  if (!date) return '—';
  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: includeTime ? 'short' : undefined,
  }).format(value);
}
