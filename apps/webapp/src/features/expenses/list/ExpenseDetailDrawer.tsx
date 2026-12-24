'use client';

import { Button, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Pencil, Wallet } from 'lucide-react';
import type React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import type { ExpenseRow } from '../__types';
import ExpenseDetailBody from './ExpenseDetailBody';

type Props = {
  expenseId: string;
  canUpdate: boolean;
  onEdit: (expense: ExpenseRow) => void;
  onPay: (expense: ExpenseRow) => void;
  onCancel: (expense: ExpenseRow) => void;
  onClose: () => void;
};

const ExpenseDetailDrawer: React.FC<Props> = ({
  expenseId,
  canUpdate,
  onEdit,
  onPay,
  onCancel,
  onClose,
}) => {
  const trpc = useTRPC();
  const { drawerProps } = useSheetDismiss(onClose);

  const query = useQuery({
    ...trpc.expenses.getExpense.queryOptions({ id: expenseId }),
    gcTime: 0,
  });

  const expense = query.data?.data;
  const canModify = Boolean(canUpdate && expense?.status === 'UNPAID');

  return (
    <DialogDrawer
      {...drawerProps}
      title={expense?.expenseNumber ?? 'Expense details'}
      contentClassName="bg-white text-[#233248]"
      headerAction={
        canModify && expense ? (
          <Button
            variant="outline"
            aria-label="Edit expense"
            className="mr-3 size-8 p-0 text-slate-500 hover:text-primary"
            onClick={() => onEdit(expense)}
          >
            <Pencil className="size-4" />
          </Button>
        ) : undefined
      }
      footer={
        canModify && expense ? (
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-destructive hover:bg-red-50"
              onClick={() => onCancel(expense)}
            >
              Cancel expense
            </Button>
            <Button
              type="button"
              className="gap-1.5"
              onClick={() => onPay(expense)}
            >
              <Wallet className="size-4" />
              Pay from account
            </Button>
          </div>
        ) : undefined
      }
    >
      {query.isPending && <Skeleton className="h-56" />}
      {query.isError && (
        <div role="alert" className="py-8 text-center text-sm text-destructive">
          Unable to load expense details.
        </div>
      )}
      {expense && <ExpenseDetailBody expense={expense} />}
    </DialogDrawer>
  );
};

export default ExpenseDetailDrawer;
