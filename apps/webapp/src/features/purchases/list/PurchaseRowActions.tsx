'use client';

import { Button, V2 } from '@repo/ui/components';
import { MoreVertical } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

import type { PurchaseRow } from '../__types';

type Props = {
  purchase: PurchaseRow;
  canUpdate: boolean;
  onView: (purchase: PurchaseRow) => void;
  onEdit: (purchase: PurchaseRow) => void;
  onPay: (purchase: PurchaseRow) => void;
  onCancel: (purchase: PurchaseRow) => void;
};

const PurchaseRowActions: React.FC<Props> = ({
  purchase,
  canUpdate,
  onView,
  onEdit,
  onPay,
  onCancel,
}) => {
  const canModify = canUpdate && purchase.status === 'UNPAID';

  return (
    <V2.DropdownMenu modal={false}>
      <V2.DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="size-8 p-0 text-grayish-blue"
          aria-label={`Actions for ${purchase.title}`}
        >
          <MoreVertical className="size-4" />
        </Button>
      </V2.DropdownMenuTrigger>
      <V2.DropdownMenuContent align="end">
        <V2.DropdownMenuItem onClick={() => onView(purchase)}>
          View details
        </V2.DropdownMenuItem>
        {canModify && (
          <>
            <V2.DropdownMenuItem onClick={() => onPay(purchase)}>
              Pay from account
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem onClick={() => onEdit(purchase)}>
              Edit purchase
            </V2.DropdownMenuItem>
          </>
        )}
        <V2.DropdownMenuItem
          onClick={() => {
            navigator.clipboard.writeText(purchase.purchaseNumber).then(
              () => toast.success('Purchase number copied'),
              () => toast.error('Unable to copy purchase number'),
            );
          }}
        >
          Copy purchase #
        </V2.DropdownMenuItem>
        {canModify && (
          <V2.DropdownMenuItem onClick={() => onCancel(purchase)}>
            <span className="text-destructive">Cancel purchase</span>
          </V2.DropdownMenuItem>
        )}
      </V2.DropdownMenuContent>
    </V2.DropdownMenu>
  );
};

export default PurchaseRowActions;
