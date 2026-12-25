'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormField,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useRefreshExpenses } from '../__common/queries';
import { formatExpenseCurrency } from '../__helpers';
import type { ExpenseAccountOption, ExpenseRow } from '../__types';
import {
  payExpenseFormSchema,
  type PayExpenseFormValues,
} from './expense-form-schema';
import ExpenseAccountSelectField from './ExpenseAccountSelectField';
import PayExpenseAmountField from './PayExpenseAmountField';

type Props = {
  expense: ExpenseRow | null;
  accounts: ExpenseAccountOption[];
  onClose: () => void;
};

const PayExpenseDialog: React.FC<Props> = ({ expense, accounts, onClose }) => {
  const trpc = useTRPC();
  const refresh = useRefreshExpenses();

  const canAdjustAmount = Boolean(
    expense && (expense.amount === null || expense.isAmountEstimated),
  );

  const form = useForm<PayExpenseFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(payExpenseFormSchema),
    defaultValues: {
      assetId: accounts[0]?.id ?? '',
      amount: expense?.amount ?? '',
      paymentReference: '',
    },
  });

  useEffect(() => {
    if (!expense) return;
    form.reset({
      assetId: accounts[0]?.id ?? '',
      amount: expense.amount ?? '',
      paymentReference: '',
    });
  }, [expense, accounts, form]);

  const assetId = useWatch({ control: form.control, name: 'assetId' });
  const watchedAmount = useWatch({ control: form.control, name: 'amount' });

  const payExpense = useMutation(
    trpc.expenses.payExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Expense paid', {
          description: 'Clinic account balance updated.',
        });
        onClose();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const selectedAccount = accounts.find((account) => account.id === assetId);
  const numericAmount = Number(watchedAmount || expense?.amount || 0);
  const hasValidAmount = Number.isFinite(numericAmount) && numericAmount > 0;

  const displayAmount = hasValidAmount
    ? formatExpenseCurrency(numericAmount)
    : 'Amount TBD';

  const insufficient =
    Boolean(selectedAccount && expense && hasValidAmount) &&
    Number(selectedAccount?.currentAmount ?? 0) < numericAmount;

  const handleSubmit = form.handleSubmit((values) => {
    if (!expense || payExpense.isPending || insufficient) return;

    payExpense.mutate({
      id: expense.id,
      assetId: values.assetId,
      amount: canAdjustAmount ? values.amount : undefined,
      paymentReference: values.paymentReference?.trim() || undefined,
    });
  });

  return (
    <Dialog open={Boolean(expense)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            {hasValidAmount
              ? `Deduct ${displayAmount} for ${expense?.expenseNumber} from an active clinic account.`
              : `Enter the billed amount for ${expense?.expenseNumber} and select an active clinic account.`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="flex flex-col gap-4 py-2" onSubmit={handleSubmit}>
            <div className="rounded-lg border bg-slate-50 px-3.5 py-3 text-sm">
              <div className="font-medium text-foreground">
                {expense?.title}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{expense?.expenseNumber}</span>
                <strong className="text-sm text-foreground tabular-nums">
                  {displayAmount}
                </strong>
              </div>
            </div>

            <FormField
              control={form.control}
              name="assetId"
              render={({ field, fieldState }) => (
                <ExpenseAccountSelectField
                  value={field.value}
                  onValueChange={field.onChange}
                  hasError={fieldState.invalid}
                  accounts={accounts}
                  insufficient={insufficient}
                />
              )}
            />

            <PayExpenseAmountField
              control={form.control}
              canAdjustAmount={canAdjustAmount}
              isTbd={expense?.amount === null}
              isEstimated={Boolean(expense?.isAmountEstimated)}
            />

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="ghost"
                disabled={payExpense.isPending}
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={payExpense.isPending}
                disabled={insufficient || accounts.length === 0}
              >
                Confirm payment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PayExpenseDialog;
