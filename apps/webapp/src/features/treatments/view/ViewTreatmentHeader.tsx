import { Badge, Button, Separator, V2 } from '@repo/ui/components';
import {
  ArchiveIcon,
  CopyIcon,
  EditIcon,
  MoreVertical,
  Wrench,
} from 'lucide-react';
import type React from 'react';

import {
  TREATMENT_STATUS_BADGES,
  TREATMENT_TYPE_BADGES,
} from '@/constants/badges';

type Props = {
  treatment: {
    name: string;
    status: 'SAMPLE' | 'FINALIZED' | 'INACTIVE';
    visitType: 'MULTIPLE_VISIT' | 'SINGLE_VISIT';
    category: 'MEDICAL_SERVICE' | 'COSMETIC_SERVICE';
  };
  isMobile: boolean;
  isDuplicating: boolean;
  canManage: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
};

const ViewTreatmentHeader: React.FC<Props> = ({
  treatment,
  isMobile,
  isDuplicating,
  canManage,
  onEdit,
  onDuplicate,
  onArchive,
}) => {
  return (
    <div className="flex justify-between items-start mb-6">
      <div className="flex gap-4 flex-col">
        <div className="flex gap-2 items-center">
          <span className="text-2xl font-semibold">{treatment.name}</span>
          {treatment.status === 'SAMPLE' &&
            TREATMENT_STATUS_BADGES[treatment.status]}
        </div>
        <div className="flex gap-2 items-center">
          {TREATMENT_TYPE_BADGES[treatment.visitType]}
          <Separator orientation="vertical" className="h-4" />
          <Badge variant="outline" className="gap-1">
            <Wrench className="size-3" />
            {treatment.category === 'MEDICAL_SERVICE'
              ? 'Medical Service'
              : 'Cosmetic Service'}
          </Badge>
        </div>
      </div>

      {canManage && (
        <div className="flex gap-2 items-start">
          {!isMobile && (
            <Button variant="outline" className="gap-2" onClick={onEdit}>
              <EditIcon className="size-4" />
              Edit Treatment
            </Button>
          )}
          <V2.DropdownMenu modal={false}>
            <V2.DropdownMenuTrigger asChild>
              <Button variant="outline" className="h-[38px] w-10 p-0">
                <span className="sr-only">Open menu</span>
                <MoreVertical className="size-5" />
              </Button>
            </V2.DropdownMenuTrigger>
            <V2.DropdownMenuContent className="min-w-36">
              <V2.DropdownMenuLabel>Actions</V2.DropdownMenuLabel>
              <V2.DropdownMenuGroup>
                {isMobile && (
                  <V2.DropdownMenuItem onClick={onEdit}>
                    <span className="flex items-center gap-x-2">
                      <EditIcon className="size-4 text-inherit" />
                      <span>Edit</span>
                    </span>
                  </V2.DropdownMenuItem>
                )}
                <V2.DropdownMenuItem
                  disabled={isDuplicating}
                  onClick={onDuplicate}
                >
                  <span className="flex items-center gap-x-2">
                    <CopyIcon className="size-4 text-inherit" />
                    <span>
                      {isDuplicating ? 'Duplicating...' : 'Duplicate'}
                    </span>
                  </span>
                </V2.DropdownMenuItem>
                <V2.DropdownMenuItem onClick={onArchive}>
                  <span className="flex items-center gap-x-2 text-red-500">
                    <ArchiveIcon className="size-4 text-inherit" />
                    <span>Archive</span>
                  </span>
                </V2.DropdownMenuItem>
              </V2.DropdownMenuGroup>
            </V2.DropdownMenuContent>
          </V2.DropdownMenu>
        </div>
      )}
    </div>
  );
};

export default ViewTreatmentHeader;
