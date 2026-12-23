'use client';

import { Button, V2 } from '@repo/ui/components';
import { MoreVertical } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

import type { VendorRow } from '../__types';

type Props = {
  vendor: VendorRow;
  canUpdate: boolean;
  onEdit: (vendor: VendorRow) => void;
  onDelete: (vendor: VendorRow) => void;
};

const VendorRowActions: React.FC<Props> = ({
  vendor,
  canUpdate,
  onEdit,
  onDelete,
}) => (
  <V2.DropdownMenu modal={false}>
    <V2.DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        className="size-8 p-0 text-grayish-blue"
        aria-label={`Actions for ${vendor.name}`}
      >
        <MoreVertical className="size-4" />
      </Button>
    </V2.DropdownMenuTrigger>
    <V2.DropdownMenuContent align="end">
      {canUpdate && (
        <V2.DropdownMenuItem onClick={() => onEdit(vendor)}>
          Edit vendor
        </V2.DropdownMenuItem>
      )}
      <V2.DropdownMenuItem
        onClick={() => {
          navigator.clipboard.writeText(vendor.email).then(
            () => toast.success('Email copied'),
            () => toast.error('Unable to copy email'),
          );
        }}
      >
        Copy email
      </V2.DropdownMenuItem>
      {canUpdate && (
        <V2.DropdownMenuItem onClick={() => onDelete(vendor)}>
          <span className="text-destructive">Delete vendor</span>
        </V2.DropdownMenuItem>
      )}
    </V2.DropdownMenuContent>
  </V2.DropdownMenu>
);

export default VendorRowActions;
