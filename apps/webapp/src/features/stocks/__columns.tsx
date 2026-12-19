'use client';

import { cn } from '@/lib/utils';
import { Button, Checkbox } from '@repo/ui/components';
import type { StockStatus } from '@repo/schemas';
import type { ColumnDef } from '@tanstack/react-table';
import { Building2, Pill } from 'lucide-react';
import type React from 'react';
import {
  calculateStockOrderLineTotal,
  formatStockCategoryLabel,
  formatStockCurrency,
  formatStockStatusLabel,
  formatWholeStockCurrency,
  getStockAssetValue,
} from './__helpers';
import type {
  StockColumnType,
  StockColumnsOptions,
  StockOrderItemColumnType,
  StockOrderItemColumnsOptions,
} from './__types';

const sortableHeaderClassName =
  'h-auto gap-1 p-1 text-xs uppercase tracking-wide text-grayish-blue hover:bg-transparent hover:text-foreground';

const plainHeaderClassName = 'text-grayish-blue text-xs uppercase tracking-wide';

const STOCK_STATUS_TEXT_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'text-teal-600',
  LOW_STOCK: 'text-amber-600',
  OUT_OF_STOCK: 'text-red-600',
};

const STOCK_STATUS_DOT_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'bg-teal-500',
  LOW_STOCK: 'bg-amber-500',
  OUT_OF_STOCK: 'bg-red-500',
};

const StockStatusText: React.FC<{ status: StockStatus }> = ({ status }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide',
      STOCK_STATUS_TEXT_CLASS[status],
    )}
  >
    <span className={cn('size-1.5 rounded-[2px]', STOCK_STATUS_DOT_CLASS[status])} />
    {formatStockStatusLabel(status)}
  </span>
);

export const getStockColumns = ({
  enableSelection = false,
  renderActions,
}: StockColumnsOptions = {}): ColumnDef<StockColumnType>[] => {
  const columns: ColumnDef<StockColumnType>[] = [];

  if (enableSelection) {
    columns.push({
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          className="size-4 rounded-[4px] shadow-none"
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          className="size-4 rounded-[4px] shadow-none"
          aria-label="Select row"
        />
      ),
      enableHiding: false,
      size: 20,
    });
  }

  columns.push(
    {
      accessorKey: 'name',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          className={sortableHeaderClassName}
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Name
        </Button>
      ),
      cell: ({ row }) => {
        const stock = row.original;

        return (
          <div className="flex min-w-56 items-center gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground">
              <Pill className="size-4" />
            </span>
            <span className="truncate text-sm font-medium text-foreground">
              {stock.name}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          className={sortableHeaderClassName}
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Categories
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {formatStockCategoryLabel(row.original.category)}
        </span>
      ),
    },
    {
      accessorKey: 'sku',
      header: () => <span className={plainHeaderClassName}>SKU</span>,
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{row.original.sku}</span>
      ),
    },
    {
      id: 'vendor',
      header: () => <span className={plainHeaderClassName}>Vendor</span>,
      cell: ({ row }) => {
        const vendor = row.original.vendorNames?.[0];

        if (!vendor) {
          return <span className="text-sm text-muted-foreground">—</span>;
        }

        return (
          <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
            <Building2 className="size-3.5 text-muted-foreground" />
            <span className="truncate">{vendor}</span>
          </span>
        );
      },
    },
    {
      accessorKey: 'quantity',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          className={sortableHeaderClassName}
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Stock
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-sm font-medium text-foreground">
          {row.original.quantity}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      enableSorting: true,
      header: () => <span className={plainHeaderClassName}>Status</span>,
      cell: ({ row }) => <StockStatusText status={row.original.status} />,
    },
    {
      accessorKey: 'assetValue',
      enableSorting: true,
      header: () => <span className={plainHeaderClassName}>Asset Value</span>,
      cell: ({ row }) => (
        <span className="text-sm font-medium text-foreground">
          {formatWholeStockCurrency(getStockAssetValue(row.original))}
        </span>
      ),
    },
  );

  if (renderActions) {
    columns.push({
      id: 'actions',
      size: 52,
      cell: ({ row }) => (
        <div className="flex justify-end">{renderActions(row.original)}</div>
      ),
    });
  }

  return columns;
};

export const getStockOrderItemColumns = ({
  renderActions,
}: StockOrderItemColumnsOptions = {}): ColumnDef<StockOrderItemColumnType>[] => {
  const columns: ColumnDef<StockOrderItemColumnType>[] = [
    {
      accessorKey: 'stockName',
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Item</span>
      ),
      cell: ({ row }) => {
        const item = row.original;

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{item.stockName}</span>
            <span className="text-[11px] text-muted-foreground">SKU {item.sku}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Category</span>
      ),
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {formatStockCategoryLabel(row.original.category)}
        </span>
      ),
    },
    {
      accessorKey: 'quantity',
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Quantity</span>
      ),
      cell: ({ row }) => {
        const item = row.original;

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{item.quantity}</span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {item.unit || 'units'}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: 'unitCost',
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Unit Cost</span>
      ),
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {formatStockCurrency(row.original.unitCost)}
        </span>
      ),
    },
    {
      id: 'lineTotal',
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Line Total</span>
      ),
      cell: ({ row }) => {
        const item = row.original;
        const lineTotal =
          item.lineTotal != null && Number.isFinite(item.lineTotal)
            ? item.lineTotal
            : calculateStockOrderLineTotal(item);

        return (
          <span className={cn('text-sm font-medium text-foreground')}>
            {formatStockCurrency(lineTotal)}
          </span>
        );
      },
    },
  ];

  if (renderActions) {
    columns.push({
      id: 'actions',
      size: 52,
      cell: ({ row }) => (
        <div className="flex justify-end">{renderActions(row.original)}</div>
      ),
    });
  }

  return columns;
};
