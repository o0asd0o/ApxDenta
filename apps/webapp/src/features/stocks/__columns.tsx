'use client';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import { cn } from '@/lib/utils';
import type { StockStatus } from '@repo/schemas';
import { Button, Checkbox } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import { Building2 } from 'lucide-react';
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
} from './__types';

const sortableHeaderClassName =
  'h-auto gap-1 p-0 text-xs uppercase text-slate-500 hover:bg-transparent hover:text-foreground';

const STOCK_STATUS_TEXT_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'text-teal-600',
  LOW_STOCK: 'text-amber-600',
  OUT_OF_STOCK: 'text-[#d45256]',
};

const STOCK_STATUS_DOT_CLASS: Record<StockStatus, string> = {
  IN_STOCK: 'bg-[#10c4c5]',
  LOW_STOCK: 'bg-[#ee9c30]',
  OUT_OF_STOCK: 'bg-[#e36769]',
};

const StockStatusText: React.FC<{ status: StockStatus }> = ({ status }) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide',
      STOCK_STATUS_TEXT_CLASS[status],
    )}
  >
    <span
      className={cn('size-1.5 rounded-[2px]', STOCK_STATUS_DOT_CLASS[status])}
    />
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
          <div className="flex min-w-44 items-center gap-3">
            <AssetThumbnail url={stock.imageUrl} />
            <span className="truncate text-[13px] font-medium text-foreground">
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
        <span className="text-[13px] text-foreground">
          {formatStockCategoryLabel(row.original.category)}
        </span>
      ),
    },
    {
      accessorKey: 'sku',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className={sortableHeaderClassName}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          SKU
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-[13px] text-muted-foreground">
          {row.original.sku}
        </span>
      ),
    },
    {
      id: 'vendor',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className={sortableHeaderClassName}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Vendor
        </Button>
      ),
      cell: ({ row }) => {
        const vendor = row.original.vendors[0]?.name;

        if (!vendor) {
          return <span className="text-[13px] text-muted-foreground">—</span>;
        }

        return (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground">
            <Building2 className="size-3.5 text-muted-foreground" />
            <span
              className="max-w-32 truncate"
              title={row.original.vendors.map((v) => v.name).join(', ')}
            >
              {vendor}
            </span>
            {row.original.vendors.length > 1 && (
              <span>+{row.original.vendors.length - 1}</span>
            )}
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
        <span className="text-[13px] font-medium text-foreground">
          {row.original.quantity}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className={sortableHeaderClassName}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Status
        </Button>
      ),
      cell: ({ row }) => <StockStatusText status={row.original.status} />,
    },
    {
      accessorKey: 'assetValue',
      enableSorting: true,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className={sortableHeaderClassName}
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Asset Value
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-[13px] font-medium text-foreground">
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

export const getStockOrderItemColumns =
  (): ColumnDef<StockOrderItemColumnType>[] => [
    {
      accessorKey: 'stockName',
      header: 'Product',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <AssetThumbnail url={row.original.imageUrl} />
          {row.original.stockName}
        </div>
      ),
    },
    { accessorKey: 'sku', header: 'SKU' },
    {
      accessorKey: 'quantity',
      header: 'Quantity',
      cell: ({ row }) => `${row.original.quantity} ${row.original.unit ?? ''}`,
    },
    {
      accessorKey: 'unitCost',
      header: 'Unit cost',
      cell: ({ row }) => formatStockCurrency(row.original.unitCost),
    },
    {
      id: 'lineTotal',
      header: 'Total cost',
      cell: ({ row }) =>
        formatStockCurrency(calculateStockOrderLineTotal(row.original)),
    },
  ];
