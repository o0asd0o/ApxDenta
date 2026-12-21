import type {
  StockCategory,
  StockOrderItemInput,
  StockOrderStatus,
  StockStatus,
} from '@repo/schemas';
import type { SortingState } from '@tanstack/react-table';
import type React from 'react';

import type { PaginationState } from '@/components/__types';

export type StockStatusColorTone = 'teal' | 'amber' | 'red';

export type StockStatusColorStyle = {
  tone: StockStatusColorTone;
  badgeClassName: string;
  dotClassName: string;
  panelClassName: string;
};

export type StockStatusCounts = Record<StockStatus, number>;

export type StockInventorySummaryInput = {
  status: StockStatus;
  quantity: number;
  unitPrice: number;
  assetValue?: number | null;
};

export type StockInventorySummary = {
  totalItems: number;
  totalQuantity: number;
  totalAssetValue: number;
  statusCounts: StockStatusCounts;
};

export type StockColumnType = {
  id: string;
  name: string;
  sku: string;
  category: StockCategory;
  quantity: number;
  status: StockStatus;
  unit?: string | null;
  unitPrice: number;
  assetValue?: number | null;
  vendors: { id: string; name: string }[];
  imageUrl: string | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
};

export type StockOrderItemColumnType = Omit<
  StockOrderItemInput,
  'unit' | 'stockId'
> & {
  unit?: string | null;
  stockId?: string | null;
  imageUrl?: string | null;
  id: string;
  lineTotal?: number | null;
};

export type StockListFilterType = {
  search?: string;
  categoryIn?: StockCategory[];
  statusIn?: StockStatus[];
  vendorId?: string;
};

export type StocksLayoutProps = {
  filters: StockListFilterType;
  pagination: PaginationState;
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
};

export type StocksShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  highlights?: string[];
  summary?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

export type StocksSectionProps = React.ComponentPropsWithoutRef<'section'> & {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export type StocksSectionCardTone =
  | 'default'
  | 'muted'
  | 'accent'
  | 'spotlight';

export type StocksSectionCardProps = React.ComponentPropsWithoutRef<'div'> & {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  tone?: StocksSectionCardTone;
  contentClassName?: string;
};

export type StockStatusBadgeProps = {
  status: StockStatus;
  className?: string;
  showDot?: boolean;
};

export type StockQuantityStepperProps = {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  unitLabel?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  onChange?: (value: number) => void;
};

export type StockColumnsOptions = {
  enableSelection?: boolean;
  renderActions?: (stock: StockColumnType) => React.ReactNode;
};

export type StockOrderItemColumnsOptions = {
  renderActions?: (item: StockOrderItemColumnType) => React.ReactNode;
};

export type StockStatusOption = {
  value: StockStatus;
  label: string;
};

export type StockCategoryOption = {
  value: StockCategory;
  label: string;
};

export type StockOrderStatusOption = {
  value: StockOrderStatus;
  label: string;
};
