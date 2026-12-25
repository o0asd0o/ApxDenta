'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshExpenses } from '../__common/queries';
import { toExpenseDateInputValue } from '../__helpers';
import type {
  ExpenseAccountOption,
  ExpenseCategoryOption,
  ExpenseRow,
  ExpenseVendorOption,
} from '../__types';
import {
  type ExpenseFormOutput,
  expenseFormSchema,
  type ExpenseFormValues,
} from './expense-form-schema';
import ExpenseFormFields from './ExpenseFormFields';
import ExpensePaymentFields from './ExpensePaymentFields';

type Props = {
  expense?: ExpenseRow;
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  accounts: ExpenseAccountOption[];
  onClose: () => void;
};

const SaveExpenseSheet: React.FC<Props> = ({
  expense,
  categories,
  vendors,
  accounts,
  onClose,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshExpenses();
  const { drawerProps, dismiss } = useSheetDismiss(onClose);
  const isEdit = Boolean(expense);
  const [uploading, setUploading] = useState(false);

  const form = useForm<ExpenseFormValues, unknown, ExpenseFormOutput>({
    mode: 'onTouched',
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      title: expense?.title ?? '',
      categoryName: expense?.categoryName ?? '',
      amount: expense?.amount ?? '',
      expenseDate: toExpenseDateInputValue(expense?.expenseDate ?? null),
      invoiceNumber: expense?.invoiceNumber ?? '',
      vendorId: expense?.vendorId ?? null,
      note: expense?.note ?? '',
      attachmentId: expense?.attachmentId ?? null,
      markAsPaid: false,
      assetId: accounts[0]?.id ?? null,
      paymentReference: '',
    },
  });

  const createCategoryMutation = useMutation(
    trpc.expenses.createCategory.mutationOptions({
      onSuccess: async (result) => {
        form.setValue('categoryName', result.data.name, {
          shouldValidate: true,
        });
        await refresh();
        toast.success(`Category "${result.data.name}" added`);
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const createMutation = useMutation(
    trpc.expenses.createExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Expense recorded');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const updateMutation = useMutation(
    trpc.expenses.updateExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Expense updated');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const pending =
    createMutation.isPending || updateMutation.isPending || uploading;

  const amountHint =
    expense?.amount === null
      ? 'Enter the actual billed amount from the statement.'
      : expense?.isAmountEstimated
        ? 'Prefilled from your recurring estimate — saving confirms the actual amount.'
        : undefined;

  const handleSubmit = form.handleSubmit((values) => {
    if (pending) return;

    const common = {
      title: values.title,
      categoryName: values.categoryName,
      amount: values.amount,
      expenseDate: values.expenseDate,
      invoiceNumber: values.invoiceNumber?.trim() || null,
      vendorId: values.vendorId ?? null,
      note: values.note?.trim() || null,
      attachmentId: values.attachmentId ?? null,
    };

    if (expense) {
      updateMutation.mutate({ id: expense.id, ...common });

      return;
    }

    createMutation.mutate({
      ...common,
      markAsPaid: values.markAsPaid,
      assetId: values.markAsPaid ? (values.assetId ?? null) : null,
      paymentReference: values.markAsPaid
        ? values.paymentReference?.trim() || null
        : null,
    });
  });

  return (
    <Form {...form}>
      <DialogDrawer
        {...drawerProps}
        busy={pending}
        noValidate
        title={isEdit ? 'Edit Expense' : 'Add new Expense'}
        onSubmit={handleSubmit}
        footer={
          <SheetFormActions
            submitLabel={isEdit ? 'Save changes' : 'Save'}
            loadingText="Saving..."
            busy={pending}
            onCancel={dismiss}
          />
        }
      >
        <div className="@container flex flex-col gap-4">
          <ExpenseFormFields
            form={form}
            categories={categories}
            vendors={vendors}
            initialAttachment={expense?.attachment ?? null}
            disabled={pending}
            creatingCategory={createCategoryMutation.isPending}
            amountHint={amountHint}
            onCreateCategory={async (name) => {
              await createCategoryMutation.mutateAsync({ name });
            }}
            onUploading={setUploading}
          />
          {!isEdit && <ExpensePaymentFields form={form} accounts={accounts} />}
        </div>
      </DialogDrawer>
    </Form>
  );
};

export default SaveExpenseSheet;
