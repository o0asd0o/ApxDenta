'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshExpenses } from '../__common/queries';
import { toExpenseDateInputValue } from '../__helpers';
import type {
  ExpenseCategoryOption,
  ExpenseVendorOption,
  RecurringExpenseRow,
} from '../__types';
import {
  type RecurringExpenseFormOutput,
  recurringExpenseFormSchema,
  type RecurringExpenseFormValues,
} from './recurring-form-schema';
import RecurringFormFields from './RecurringFormFields';

type Props = {
  rule?: RecurringExpenseRow;
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  onClose: () => void;
};

const SaveRecurringExpenseSheet: React.FC<Props> = ({
  rule,
  categories,
  vendors,
  onClose,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshExpenses();
  const { drawerProps, dismiss } = useSheetDismiss(onClose);
  const isEdit = Boolean(rule);

  const form = useForm<
    RecurringExpenseFormValues,
    unknown,
    RecurringExpenseFormOutput
  >({
    mode: 'onTouched',
    resolver: zodResolver(recurringExpenseFormSchema),
    defaultValues: {
      title: rule?.title ?? '',
      categoryName: rule?.categoryName ?? '',
      amountMode: rule?.amountMode ?? 'FIXED',
      amount: rule?.amount ?? '',
      frequency: rule?.frequency ?? 'MONTHLY',
      interval: rule?.interval ?? 1,
      startDate: toExpenseDateInputValue(rule?.startDate ?? null),
      endDate: rule?.endDate ? toExpenseDateInputValue(rule.endDate) : null,
      generateDaysBefore: rule?.generateDaysBefore ?? 0,
      vendorId: rule?.vendorId ?? null,
      note: rule?.note ?? '',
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
    trpc.expenses.createRecurringExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Recurring expense schedule created');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const updateMutation = useMutation(
    trpc.expenses.updateRecurringExpense.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Recurring expense schedule updated');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const pending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = form.handleSubmit((values) => {
    if (pending) return;

    const payload = {
      title: values.title,
      categoryName: values.categoryName,
      amountMode: values.amountMode,
      amount: values.amount,
      frequency: values.frequency,
      interval: values.interval,
      startDate: values.startDate,
      endDate: values.endDate,
      generateDaysBefore: values.generateDaysBefore,
      vendorId: values.vendorId ?? null,
      note: values.note?.trim() || null,
    };

    if (rule) {
      updateMutation.mutate({ id: rule.id, ...payload });

      return;
    }

    createMutation.mutate(payload);
  });

  return (
    <Form {...form}>
      <DialogDrawer
        {...drawerProps}
        busy={pending}
        noValidate
        title={isEdit ? 'Edit Recurring Expense' : 'New Recurring Expense'}
        onSubmit={handleSubmit}
        footer={
          <SheetFormActions
            submitLabel={isEdit ? 'Save changes' : 'Create schedule'}
            loadingText="Saving..."
            busy={pending}
            onCancel={dismiss}
          />
        }
      >
        <div className="@container flex flex-col gap-4">
          <RecurringFormFields
            form={form}
            categories={categories}
            vendors={vendors}
            disabled={pending}
            creatingCategory={createCategoryMutation.isPending}
            onCreateCategory={async (name) => {
              await createCategoryMutation.mutateAsync({ name });
            }}
          />
        </div>
      </DialogDrawer>
    </Form>
  );
};

export default SaveRecurringExpenseSheet;
