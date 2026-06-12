'use client';

import { cn } from '@/lib/utils';
import { Button, Checkbox, V2 } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import { Archive, Edit3, Eye, MoreVertical } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import {
  PERIPHERAL_CATEGORY_LABELS,
  formatCompactAssetValue,
  peripheralDisplayStatusLabel,
  peripheralDisplayStatusTone,
} from './__helpers';
import type { PeripheralProductColumnType } from './__types';

const PERIPHERAL_DISPLAY_STATUS_BADGE_CLASS: Record<
  ReturnType<typeof peripheralDisplayStatusTone>,
  string
> = {
  green: 'bg-green-100 text-green-600',
  blue: 'bg-blue-100 text-blue-600',
  outline: 'border border-gray-200 text-gray-600 bg-white',
};

const PeripheralStatusBadge: React.FC<{
  status: ReturnType<typeof peripheralDisplayStatusTone>;
  label: string;
}> = ({ status, label }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        PERIPHERAL_DISPLAY_STATUS_BADGE_CLASS[status],
      )}
    >
      {label}
    </span>
  );
};

const RenderInventoryRowActions: React.FC<{
  productId: string;
  productName: string;
  row: PeripheralProductColumnType;
  onShowView: (params: { productId: string }) => void;
  onShowArchive: (
    params: { productId: string },
    callback?: () => void,
  ) => void;
}> = ({ productId, productName, row, onShowView, onShowArchive }) => {
  return (
    <div className="flex justify-end">
      <V2.DropdownMenu modal={false}>
        <V2.DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </V2.DropdownMenuTrigger>
        <V2.DropdownMenuContent className="min-w-46" align="end">
          <V2.DropdownMenuLabel>Peripheral Actions</V2.DropdownMenuLabel>
          <V2.DropdownMenuSeparator />
          <V2.DropdownMenuGroup>
            <V2.DropdownMenuItem onClick={() => onShowView({ productId })}>
              <span className="flex items-center gap-x-2">
                <Eye className="size-4 text-inherit" />
                <span>View details</span>
              </span>
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem asLink>
              <Link
                to="/peripherals/inventory/$peripheralId/edit"
                params={{ peripheralId: productId }}
                className="flex w-full items-center gap-x-2 py-1.5 pl-2 pr-1"
              >
                <Edit3 className="size-4 text-inherit" />
                <span>Edit product</span>
              </Link>
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem
              onClick={() =>
                onShowArchive(
                  { productId },
                  () => {
                    void productName;
                    void row;
                  },
                )
              }
            >
              <span className="flex items-center gap-x-2 text-red-500">
                <Archive className="size-4 text-inherit" />
                <span>Archive</span>
              </span>
            </V2.DropdownMenuItem>
          </V2.DropdownMenuGroup>
          <V2.DropdownMenuSeparator />
        </V2.DropdownMenuContent>
      </V2.DropdownMenu>
    </div>
  );
};

export const getPeripheralInventoryColumns = (handlers: {
  onShowView: (params: { productId: string }) => void;
  onShowArchive: (
    params: { productId: string },
    callback?: () => void,
  ) => void;
}): ColumnDef<PeripheralProductColumnType>[] => [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        className="shadow-none size-4.5 rounded-sm"
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        className="shadow-none size-4.5 rounded-sm"
        aria-label="Select row"
      />
    ),
    enableHiding: false,
    size: 20,
  },
  {
    accessorKey: 'name',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className="text-grayish-blue uppercase text-xs p-1"
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Product / SKU
      </Button>
    ),
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">
            {product.name}
          </span>
          <span className="text-[11px] text-muted-foreground">
            SKU {product.sku}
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
        className="text-grayish-blue uppercase text-xs p-1"
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Category
      </Button>
    ),
    cell: ({ row }) => {
      return (
        <span className="text-sm text-foreground">
          {PERIPHERAL_CATEGORY_LABELS[row.original.category]}
        </span>
      );
    },
  },
  {
    id: 'assignTo',
    header: () => (
      <span className="text-grayish-blue uppercase text-xs">Assign To</span>
    ),
    cell: ({ row }) => {
      const product = row.original;
      const assignedSets = Array.from(
        new Set(
          product.units
            .filter((unit) => unit.peripheralSetId != null)
            .map((unit) => unit.peripheralSetId as string),
        ),
      );
      if (assignedSets.length === 0) {
        return (
          <span className="text-xs text-muted-foreground">Unassigned</span>
        );
      }
      return (
        <div className="flex flex-col gap-0.5">
          <span className="text-sm text-foreground">
            {assignedSets.length} set
            {assignedSets.length > 1 ? 's' : ''}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {product.assignedUnits} unit
            {product.assignedUnits !== 1 ? 's' : ''} assigned
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: () => (
      <span className="text-grayish-blue uppercase text-xs">Status</span>
    ),
    cell: ({ row }) => {
      const status = row.original.displayStatus;
      return (
        <PeripheralStatusBadge
          status={peripheralDisplayStatusTone(status)}
          label={peripheralDisplayStatusLabel(status)}
        />
      );
    },
  },
  {
    accessorKey: 'assetValue',
    header: () => (
      <span className="text-grayish-blue uppercase text-xs">Asset Value</span>
    ),
    cell: ({ row }) => {
      return (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">
            {formatCompactAssetValue(row.original.assetValue)}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {row.original.totalUnits} unit
            {row.original.totalUnits !== 1 ? 's' : ''} · {row.original.quantity}{' '}
            in stock
          </span>
        </div>
      );
    },
  },
  {
    id: 'actions',
    size: 50,
    cell: ({ row }) => (
      <RenderInventoryRowActions
        productId={row.original.id}
        productName={row.original.name}
        row={row.original}
        onShowView={handlers.onShowView}
        onShowArchive={handlers.onShowArchive}
      />
    ),
  },
];
