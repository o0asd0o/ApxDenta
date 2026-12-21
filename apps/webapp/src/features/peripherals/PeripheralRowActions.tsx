import { Button, V2 } from '@repo/ui/components';
import { Archive, Eye, MoreVertical } from 'lucide-react';
import type React from 'react';

type Props = {
  label: string;
  onView: () => void;
  onArchive: () => void;
  children: React.ReactNode;
};

const PeripheralRowActions: React.FC<Props> = ({
  label,
  onView,
  onArchive,
  children,
}) => {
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
};

export default PeripheralRowActions;
