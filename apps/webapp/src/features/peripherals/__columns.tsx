'use client';

import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { Armchair, Edit3 } from 'lucide-react';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';

import { PERIPHERAL_CATEGORY_LABELS, formatAssetValue } from './__helpers';
import {
  PeripheralRowActions,
  SortableHeader,
  selectionColumn,
} from './__renderers';
import type { PeripheralProductColumnType } from './__types';
import { PeripheralStatusBadge } from './components/PeripheralStatusBadge';

export const getPeripheralInventoryColumns = (handlers: {
  onShowView: (params: { productId: string }) => void;
  onShowArchive: (params: { productId: string }, callback?: () => void) => void;
}): ColumnDef<PeripheralProductColumnType>[] => [
  selectionColumn(),
  {
    accessorKey: 'name',
    enableSorting: true,
    header: ({ column }) => (
      <SortableHeader
        label="Product"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) => {
      const product = row.original;

      return (
        <div className="flex min-w-48 items-center gap-3">
          <AssetThumbnail category={product.category} url={product.imageUrl} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-slate-900">
              {product.name}
            </span>
            <span className="truncate mt-1 text-xs text-grayish-blue">
              SKU: {product.sku}
            </span>
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    enableSorting: true,
    header: ({ column }) => (
      <SortableHeader
        label="Category"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) => {
      return (
        <span className="text-[13px] font-medium text-slate-800">
          {PERIPHERAL_CATEGORY_LABELS[row.original.category]}
        </span>
      );
    },
  },
  {
    id: 'assignTo',
    enableSorting: true,
    header: ({ column }) => (
      <SortableHeader
        label="Assign To"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) => {
      const product = row.original;

      const sets = new Map(
        product.units
          .filter(
            (unit) =>
              unit.isActive &&
              unit.lifecycleStatus === 'ACTIVE' &&
              unit.peripheralSetId &&
              unit.setName,
          )
          .map((unit) => [unit.peripheralSetId, unit.setName]),
      );

      const names = [...sets.values()].sort();

      if (!names.length)
        return <span className="text-muted-foreground">Unassigned</span>;

      return (
        <span
          className="inline-flex items-center gap-1.5"
          title={names.join(', ')}
        >
          <Armchair className="size-4 text-grayish-blue" />
          <span className="max-w-40 truncate">{names[0]}</span>
          {names.length > 1 && (
            <span className="text-muted-foreground">+{names.length - 1}</span>
          )}
        </span>
      );
    },
  },
  {
    accessorKey: 'status',
    enableSorting: true,
    header: ({ column }) => (
      <SortableHeader
        label="Status"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) => (
      <PeripheralStatusBadge status={row.original.displayStatus} />
    ),
  },
  {
    accessorKey: 'assetValue',
    enableSorting: true,
    header: ({ column }) => (
      <SortableHeader
        label="Asset Value"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) => (
      <span
        title={`${row.original.totalUnits} units · ${row.original.quantity} in stock`}
      >
        {formatAssetValue(row.original.assetValue)}
      </span>
    ),
  },
  {
    id: 'actions',
    size: 50,
    cell: ({ row }) => (
      <PeripheralRowActions
        label="Peripheral Actions"
        onView={() => handlers.onShowView({ productId: row.original.id })}
        onArchive={() => handlers.onShowArchive({ productId: row.original.id })}
      >
        <Link
          to="/peripherals/inventory/$peripheralId/edit"
          params={{ peripheralId: row.original.id }}
          className="flex w-full items-center gap-x-2 py-1.5 pl-2 pr-1"
        >
          <Edit3 className="size-4 text-inherit" />
          Edit product
        </Link>
      </PeripheralRowActions>
    ),
  },
];
