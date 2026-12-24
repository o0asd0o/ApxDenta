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
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { Hash } from 'lucide-react';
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

type Props = {
  expense: ExpenseRow | null;
  accounts: ExpenseAccountOption[];
  onClose: () => void;
};

const PayExpenseDialog: React.FC<Props> = ({ expense, accounts, onClose }) => {
  const trpc = useTRPC();
  const refresh = useRefreshExpenses();

  const form = useForm<PayExpenseFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(payExpenseFormSchema),
    defaultValues: {
      assetId: accounts[0]?.id ?? '',
      paymentReference: '',
    },
  });

  useEffect(() => {
    if (expense) {
      form.reset({
        assetId: accounts[0]?.id ?? '',
        paymentReference: '',
      });
    }
  }, [expense, accounts, form]);

  const assetId = useWatch({ control: form.control, name: 'assetId' });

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
  const amount = Number(expense?.amount ?? 0);

  const insufficient =
    Boolean(selectedAccount && expense) &&
    Number(selectedAccount?.currentAmount ?? 0) < amount;

  const handleSubmit = form.handleSubmit((values) => {
    if (!expense || payExpense.isPending || insufficient) return;

    payExpense.mutate({
      id: expense.id,
      assetId: values.assetId,
      paymentReference: values.paymentReference?.trim() || undefined,
    });
  });

  return (
    <Dialog open={Boolean(expense)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            Deduct {formatExpenseCurrency(amount)} for {expense?.expenseNumber}{' '}
            from an active clinic account.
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
                  {formatExpenseCurrency(amount)}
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
            <FormField
              control={form.control}
              name="paymentReference"
              render={({ field, fieldState }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Reference number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter check #, transfer ref, or OR #"
                      icon={<Hash className="size-4" />}
                      hasError={fieldState.invalid}
                      value={field.value ?? ''}
                      onChange={(event) => field.onChange(event.target.value)}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="ghost"
                className="min-w-[100px]"
                disabled={payExpense.isPending}
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="min-w-[120px]"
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
