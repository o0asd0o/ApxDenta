'use client';

import { cn } from '@/lib/utils';
import { Button, Checkbox } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import {
  calculateStockOrderLineTotal,
  formatCompactStockCurrency,
  formatStockCategoryLabel,
  formatStockCurrency,
  getStockAssetValue,
} from './__helpers';
import type {
  StockColumnType,
  StockColumnsOptions,
  StockOrderItemColumnType,
  StockOrderItemColumnsOptions,
} from './__types';
import { StockStatusBadge } from './components/StockStatusBadge';

const sortableHeaderClassName = 'text-grayish-blue p-1 text-xs uppercase';

export const getStockColumns = ({
  enableSelection = true,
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
          className="size-4.5 rounded-sm shadow-none"
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          className="size-4.5 rounded-sm shadow-none"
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
          Stock / SKU
        </Button>
      ),
      cell: ({ row }) => {
        const stock = row.original;

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{stock.name}</span>
            <span className="text-[11px] text-muted-foreground">SKU {stock.sku}</span>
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
          Category
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {formatStockCategoryLabel(row.original.category)}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      enableSorting: true,
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Status</span>
      ),
      cell: ({ row }) => <StockStatusBadge status={row.original.status} />,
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
          Quantity
        </Button>
      ),
      cell: ({ row }) => {
        const stock = row.original;

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{stock.quantity}</span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              {stock.unit || 'units'}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: 'unitPrice',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          className={sortableHeaderClassName}
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Unit Price
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-sm text-foreground">
          {formatStockCurrency(row.original.unitPrice)}
        </span>
      ),
    },
    {
      accessorKey: 'assetValue',
      enableSorting: true,
      header: () => (
        <span className="text-grayish-blue text-xs uppercase">Asset Value</span>
      ),
      cell: ({ row }) => {
        const assetValue = getStockAssetValue(row.original);

        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">
              {formatCompactStockCurrency(assetValue)}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {formatStockCurrency(assetValue)} total value
            </span>
          </div>
        );
      },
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
