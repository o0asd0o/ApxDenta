'use client';

import { cn } from '@/lib/utils';
import { Button, Checkbox, V2 } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import { Archive, Edit3, MoreVertical } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import type { PeripheralSetColumnType } from './__set-types';

const PeripheralSetStatusBadge: React.FC<{
  isActive: boolean;
}> = ({ isActive }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        isActive
          ? 'bg-green-100 text-green-600'
          : 'bg-gray-100 text-gray-600',
      )}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
};

const RenderSetRowActions: React.FC<{
  setId: string;
  onShowArchive: (
    params: { peripheralSetId: string },
    callback?: () => void,
  ) => void;
}> = ({ setId, onShowArchive }) => {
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
          <V2.DropdownMenuLabel>Set Actions</V2.DropdownMenuLabel>
          <V2.DropdownMenuSeparator />
          <V2.DropdownMenuGroup>
            <V2.DropdownMenuItem asLink>
              <Link
                to="/peripherals/peripheral-sets/$peripheralSetId/edit"
                params={{ peripheralSetId: setId }}
                className="flex w-full items-center gap-x-2 py-1.5 pl-2 pr-1"
              >
                <Edit3 className="size-4 text-inherit" />
                <span>Edit set</span>
              </Link>
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem
              onClick={() => onShowArchive({ peripheralSetId: setId })}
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

export const getPeripheralSetColumns = (handlers: {
  onShowArchive: (
    params: { peripheralSetId: string },
    callback?: () => void,
  ) => void;
}): ColumnDef<PeripheralSetColumnType>[] => [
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
        Set Name
      </Button>
    ),
    cell: ({ row }) => {
      const set = row.original;
      return (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">
            {set.name}
          </span>
          {set.description ? (
            <span className="text-[11px] text-muted-foreground line-clamp-1 max-w-[200px]">
              {set.description}
            </span>
          ) : null}
        </div>
      );
    },
  },
  {
    id: 'assignedUnits',
    header: () => (
      <span className="text-grayish-blue uppercase text-xs">Assigned Units</span>
    ),
    cell: ({ row }) => {
      const set = row.original;
      const count = set.assignedUnitCount ?? 0;
      const reservations = set.reservationCount ?? 0;
      return (
        <div className="flex flex-col">
          <span className="text-sm text-foreground">
            {count} unit{count !== 1 ? 's' : ''}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {reservations} reservation{reservations !== 1 ? 's' : ''}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'isActive',
    header: () => (
      <span className="text-grayish-blue uppercase text-xs">Status</span>
    ),
    cell: ({ row }) => {
      return <PeripheralSetStatusBadge isActive={row.original.isActive} />;
    },
  },
  {
    accessorKey: 'createdAt',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className="text-grayish-blue uppercase text-xs p-1"
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Created
      </Button>
    ),
    cell: ({ row }) => {
      const date = row.original.createdAt;
      if (!date) return <span className="text-xs text-muted-foreground">—</span>;
      return (
        <span className="text-xs text-muted-foreground">
          {new Date(date).toLocaleDateString()}
        </span>
      );
    },
  },
  {
    id: 'actions',
    size: 50,
    cell: ({ row }) => (
      <RenderSetRowActions
        setId={row.original.id}
        onShowArchive={handlers.onShowArchive}
      />
    ),
  },
];
