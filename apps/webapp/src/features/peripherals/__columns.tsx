'use client';

import { cn } from '@/lib/utils';
import { Button, Checkbox, V2 } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Archive,
  Armchair,
  Drill,
  Edit3,
  Eye,
  MoreVertical,
} from 'lucide-react';
import type React from 'react';
import {
  PERIPHERAL_CATEGORY_LABELS,
  formatCompactAssetValue,
  peripheralDisplayStatusLabel,
  peripheralDisplayStatusTone,
} from './__helpers';
import type { PeripheralProductColumnType } from './__types';

const PERIPHERAL_DISPLAY_STATUS_DOT_CLASS: Record<
  ReturnType<typeof peripheralDisplayStatusTone>,
  string
> = {
  green: 'bg-cyan-400',
  blue: 'bg-rose-400',
  outline: 'bg-slate-400',
};

const PERIPHERAL_DISPLAY_STATUS_TEXT_CLASS: Record<
  ReturnType<typeof peripheralDisplayStatusTone>,
  string
> = {
  green: 'text-cyan-600',
  blue: 'text-rose-500',
  outline: 'text-slate-500',
};

const INVENTORY_STATUS_LABELS: Record<
  PeripheralProductColumnType['displayStatus'],
  string
> = {
  DRAFT: 'Draft',
  USED: 'Used',
  NOT_USED: 'Not used',
};

const PeripheralStatusBadge: React.FC<{
  status: ReturnType<typeof peripheralDisplayStatusTone>;
  label: string;
}> = ({ status, label }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide',
        PERIPHERAL_DISPLAY_STATUS_TEXT_CLASS[status],
      )}
    >
      <span
        className={cn(
          'size-1.5 rounded-[2px]',
          PERIPHERAL_DISPLAY_STATUS_DOT_CLASS[status],
        )}
      />
      {label}
    </span>
  );
};

const SortableHeader: React.FC<{ label: string; onClick?: () => void }> = ({
  label,
  onClick,
}) => (
  <Button
    className="h-auto gap-1 p-0 text-[10px] font-semibold uppercase tracking-[0.05em] text-slate-500 hover:bg-transparent hover:text-slate-700"
    variant="ghost"
    onClick={onClick}
  >
    {label}
  </Button>
);

const RenderInventoryRowActions: React.FC<{
  productId: string;
  onShowView: (params: { productId: string }) => void;
  onShowArchive: (params: { productId: string }, callback?: () => void) => void;
}> = ({ productId, onShowView, onShowArchive }) => {
  return (
    <div className="flex justify-end">
      <V2.DropdownMenu modal={false}>
        <V2.DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 w-8 rounded-full p-0 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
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
            <V2.DropdownMenuItem onClick={() => onShowArchive({ productId })}>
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
  onShowArchive: (params: { productId: string }, callback?: () => void) => void;
}): ColumnDef<PeripheralProductColumnType>[] => [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        className="shadow-none size-4 rounded-[4px] border-slate-200"
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        className="shadow-none size-4 rounded-[4px] border-slate-200"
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
      <SortableHeader
        label="Product"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex min-w-64 items-center gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-slate-100 bg-slate-50 text-slate-500 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.75)]">
            <Drill className="size-4" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-slate-900">
              {product.name}
            </span>
            <span className="truncate text-[11px] text-slate-400">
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
        <span className="text-xs font-medium text-slate-700">
          {PERIPHERAL_CATEGORY_LABELS[row.original.category]}
        </span>
      );
    },
  },
  {
    id: 'assignTo',
    header: () => (
      <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-slate-500">
        Assign To
      </span>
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
          <span className="text-xs font-medium text-slate-400">Unassigned</span>
        );
      }
      return (
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <Armchair className="size-3.5 text-slate-400" />
          <span>
            {assignedSets.length} Peripheral Set
            {assignedSets.length > 1 ? 's' : ''}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: () => (
      <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-slate-500">
        Status
      </span>
    ),
    cell: ({ row }) => {
      const status = row.original.displayStatus;
      return (
        <PeripheralStatusBadge
          status={peripheralDisplayStatusTone(status)}
          label={
            INVENTORY_STATUS_LABELS[status] ??
            peripheralDisplayStatusLabel(status)
          }
        />
      );
    },
  },
  {
    accessorKey: 'assetValue',
    header: () => (
      <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-slate-500">
        Asset Value
      </span>
    ),
    cell: ({ row }) => {
      return (
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-slate-900">
            {formatCompactAssetValue(row.original.assetValue)}
          </span>
          <span className="text-[11px] text-slate-400">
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
        onShowView={handlers.onShowView}
        onShowArchive={handlers.onShowArchive}
      />
    ),
  },
];
