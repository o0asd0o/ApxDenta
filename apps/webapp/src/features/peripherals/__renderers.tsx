import { Button, Checkbox } from '@repo/ui/components';
import type { ColumnDef } from '@tanstack/react-table';
import type React from 'react';

type Props = {
  label: string;
  onClick?: () => void;
};

export const SortableHeader: React.FC<Props> = ({ label, onClick }) => (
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

export { default as PeripheralRowActions } from './PeripheralRowActions';

export default SortableHeader;
