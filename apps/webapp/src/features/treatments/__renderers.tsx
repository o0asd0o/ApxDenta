import { Button, V2 } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { ArchiveIcon, EditIcon, EyeIcon, MoreVertical } from 'lucide-react';
import type React from 'react';

import {
  useArchiveTreatmentIdAction,
  useUpdateTreatmentIdAction,
} from './__common/context/context';
import type { TreatmentColumnType } from './__types';

type Props = {
  treatmentId: string;
  name: string;
  original: TreatmentColumnType;
};

export const RenderTreatmentActions: React.FC<Props> = ({
  treatmentId,
  name,
  original,
}) => {
  const onShowUpdateModal = useUpdateTreatmentIdAction();
  const onShowArchiveModal = useArchiveTreatmentIdAction();

  return (
    <div className="flex justify-end">
      <V2.DropdownMenu modal={false}>
        <V2.DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </V2.DropdownMenuTrigger>
        <V2.DropdownMenuContent className="min-w-46">
          <V2.DropdownMenuLabel>Actions</V2.DropdownMenuLabel>
          <V2.DropdownMenuSeparator />
          <V2.DropdownMenuGroup>
            <V2.DropdownMenuItem className="p-0">
              <Link
                className="py-1.5 pl-2 pr-1"
                to="/treatments/$treatmentId"
                params={{ treatmentId }}
              >
                <span className="flex items-center gap-x-2">
                  <EyeIcon className="size-4 text-inherit" />
                  <span>View Treatment</span>
                </span>
              </Link>
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem
              className="p-0"
              onClick={() =>
                onShowUpdateModal({
                  treatmentId,
                  name,
                })
              }
            >
              <span className="flex items-center gap-x-2 py-1.5 pl-2 pr-1">
                <EditIcon className="size-4 text-inherit" />
                <span>Update Treatment</span>
              </span>
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem
              className="p-0"
              onClick={() => onShowArchiveModal(original)}
            >
              <span className="py-1.5 pl-2 pr-1 flex items-center gap-x-2 text-red-500">
                <ArchiveIcon className="size-4 text-inherit" />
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

export default RenderTreatmentActions;
