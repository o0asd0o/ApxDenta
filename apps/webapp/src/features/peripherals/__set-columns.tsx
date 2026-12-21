import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit3 } from 'lucide-react';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';

import {
  PeripheralRowActions,
  SortableHeader,
  selectionColumn,
} from './__renderers';
import type { PeripheralSetColumnType } from './__set-types';
import { PeripheralStatusBadge } from './components/PeripheralStatusBadge';

export const getPeripheralSetColumns = (handlers: {
  onShowView: (id: string) => void;
  onShowArchive: (params: { peripheralSetId: string }) => void;
}): ColumnDef<PeripheralSetColumnType>[] => [
  selectionColumn(),
  {
    accessorKey: 'name',
    enableSorting: true,
    size: 300,
    header: ({ column }) => (
      <SortableHeader
        label="Set name"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row: { original: set } }) => (
      <button
        type="button"
        className="flex min-w-48 items-center gap-3 text-left hover:text-primary"
        onClick={() => handlers.onShowView(set.id)}
      >
        <AssetThumbnail category="MAIN_EQUIPMENT" />
        <span className="flex min-w-0 max-w-64 flex-col">
          <span className="truncate font-semibold" title={set.name}>
            {set.name}
          </span>
          {set.description && (
            <span
              className="mt-1 truncate text-xs text-grayish-blue"
              title={set.description}
            >
              {set.description}
            </span>
          )}
        </span>
      </button>
    ),
  },
  {
    accessorKey: 'assignedUnitCount',
    header: 'Assigned units',
    cell: ({ row }) => Number(row.original.assignedUnitCount),
  },
  {
    accessorKey: 'reservationCount',
    header: 'Reservations',
    cell: ({ row }) => Number(row.original.reservationCount),
  },
  {
    accessorKey: 'isActive',
    header: 'Status',
    cell: ({ row }) => (
      <PeripheralStatusBadge
        status={row.original.isActive ? 'ACTIVE' : 'ARCHIVED'}
      />
    ),
  },
  {
    accessorKey: 'createdAt',
    enableSorting: true,
    header: ({ column }) => (
      <SortableHeader
        label="Created"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      />
    ),
    cell: ({ row }) =>
      new Date(row.original.createdAt).toLocaleDateString('en-US', {
        dateStyle: 'medium',
      }),
  },
  {
    id: 'actions',
    size: 50,
    cell: ({ row: { original: set } }) => (
      <PeripheralRowActions
        label="Peripheral Set Actions"
        onView={() => handlers.onShowView(set.id)}
        onArchive={() => handlers.onShowArchive({ peripheralSetId: set.id })}
      >
        <Link
          to="/peripherals/peripheral-sets/$peripheralSetId/edit"
          params={{ peripheralSetId: set.id }}
          resetScroll={false}
          className="flex w-full items-center gap-x-2 py-1.5 pl-2 pr-1"
        >
          <Edit3 className="size-4 text-inherit" />
          Edit set
        </Link>
      </PeripheralRowActions>
    ),
  },
];
