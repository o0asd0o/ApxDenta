import { Button, Checkbox, V2 } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import { Archive, Eye, MoreVertical } from 'lucide-react';
import type React from 'react';
export const SortableHeader: React.FC<{
  label: string;
  onClick?: () => void;
}> = ({ label, onClick }) => (
  <Button
    className="h-auto gap-1 p-0 text-xs font-medium uppercase text-slate-500 hover:bg-transparent hover:text-slate-700"
    variant="ghost"
    onClick={onClick}
  >
    {label}
  </Button>
);

export function selectionColumn<T>(): ColumnDef<T> {
  return {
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
  };
}
export function PeripheralRowActions({
  label,
  onView,
  onArchive,
  children,
}: {
  label: string;
  onView: () => void;
  onArchive: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-end">
      <V2.DropdownMenu modal={false}>
        <V2.DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 w-8 rounded-full p-0 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
          >
            <span className="sr-only">Open menu</span>
            <MoreVertical className="size-4" />
          </Button>
        </V2.DropdownMenuTrigger>
        <V2.DropdownMenuContent className="min-w-46" align="end">
          <V2.DropdownMenuLabel>{label}</V2.DropdownMenuLabel>
          <V2.DropdownMenuSeparator />
          <V2.DropdownMenuItem onClick={onView}>
            <Eye className="size-4" />
            View details
          </V2.DropdownMenuItem>
          <V2.DropdownMenuItem asLink>{children}</V2.DropdownMenuItem>
          <V2.DropdownMenuItem onClick={onArchive}>
            <span className="flex items-center gap-2 text-red-500">
              <Archive className="size-4 text-inherit" />
              Archive
            </span>
          </V2.DropdownMenuItem>
        </V2.DropdownMenuContent>
      </V2.DropdownMenu>
    </div>
  );
}
