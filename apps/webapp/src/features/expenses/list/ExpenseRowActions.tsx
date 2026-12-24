'use client';

import { Button, V2 } from '@repo/ui/components';
import { MoreVertical } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

import type { ExpenseRow } from '../__types';

type Props = {
  expense: ExpenseRow;
  canUpdate: boolean;
  onView: (expense: ExpenseRow) => void;
  onEdit: (expense: ExpenseRow) => void;
  onPay: (expense: ExpenseRow) => void;
  onCancel: (expense: ExpenseRow) => void;
};

const ExpenseRowActions: React.FC<Props> = ({
  expense,
  canUpdate,
  onView,
  onEdit,
  onPay,
  onCancel,
}) => {
  const canModify = canUpdate && expense.status === 'UNPAID';

  return (
    <V2.DropdownMenu modal={false}>
      <V2.DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="size-8 p-0 text-grayish-blue"
          aria-label={`Actions for ${expense.title}`}
        >
          <MoreVertical className="size-4" />
        </Button>
      </V2.DropdownMenuTrigger>
      <V2.DropdownMenuContent align="end">
        <V2.DropdownMenuItem onClick={() => onView(expense)}>
          View details
        </V2.DropdownMenuItem>
        {canModify && (
          <>
            <V2.DropdownMenuItem onClick={() => onPay(expense)}>
              Pay from account
            </V2.DropdownMenuItem>
            <V2.DropdownMenuItem onClick={() => onEdit(expense)}>
              Edit expense
            </V2.DropdownMenuItem>
          </>
        )}
        <V2.DropdownMenuItem
          onClick={() => {
            navigator.clipboard.writeText(expense.expenseNumber).then(
              () => toast.success('Expense number copied'),
              () => toast.error('Unable to copy expense number'),
            );
          }}
        >
          Copy expense #
        </V2.DropdownMenuItem>
        {canModify && (
          <V2.DropdownMenuItem onClick={() => onCancel(expense)}>
            <span className="text-destructive">Cancel expense</span>
          </V2.DropdownMenuItem>
        )}
      </V2.DropdownMenuContent>
    </V2.DropdownMenu>
  );
};

export default ExpenseRowActions;
