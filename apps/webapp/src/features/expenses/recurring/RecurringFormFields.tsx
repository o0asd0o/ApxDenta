'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Textarea,
} from '@repo/ui/components';
import { FileText } from 'lucide-react';
import type React from 'react';
import { type UseFormReturn, useWatch } from 'react-hook-form';

import { SelectField } from '@/components/SelectField';

import type { ExpenseCategoryOption, ExpenseVendorOption } from '../__types';
import ExpenseCategoryInput from '../components/ExpenseCategoryInput';
import ExpenseVendorSelectField from '../components/ExpenseVendorSelectField';
import type {
  RecurringExpenseFormOutput,
  RecurringExpenseFormValues,
} from './recurring-form-schema';
import RecurringScheduleFields from './RecurringScheduleFields';

type Props = {
  form: UseFormReturn<
    RecurringExpenseFormValues,
    unknown,
    RecurringExpenseFormOutput
  >;
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  disabled: boolean;
  creatingCategory?: boolean;
  onCreateCategory?: (name: string) => Promise<void>;
};

const AMOUNT_MODE_OPTIONS = [
  { value: 'FIXED', label: 'Fixed amount' },
  { value: 'VARIABLE', label: 'Variable (optional estimate)' },
];

const RecurringFormFields: React.FC<Props> = ({
  form,
  categories,
  vendors,
  disabled,
  creatingCategory,
  onCreateCategory,
}) => {
  const amountMode = useWatch({ control: form.control, name: 'amountMode' });

  return (
    <>
      <FormField
        control={form.control}
        name="title"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. Clinic Suite Monthly Lease, Meralco Electricity"
                icon={<FileText className="size-4" />}
                hasError={fieldState.invalid}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="categoryName"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Category</FormLabel>
            <FormControl>
              <ExpenseCategoryInput
                value={field.value}
                categories={categories}
                hasError={fieldState.invalid}
                disabled={disabled}
                creating={creatingCategory}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onCreateCategory={onCreateCategory}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid gap-x-2 gap-y-4 @min-[21rem]:grid-cols-2">
        <FormField
          control={form.control}
          name="amountMode"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Amount type</FormLabel>
              <FormControl>
                <SelectField
                  value={field.value ?? 'FIXED'}
                  onValueChange={field.onChange}
                  hasError={fieldState.invalid}
                  options={AMOUNT_MODE_OPTIONS}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="amount"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>
                {amountMode === 'VARIABLE'
                  ? 'Estimated amount (optional)'
                  : 'Fixed amount (PHP)'}
              </FormLabel>
              <FormControl>
                <Input
                  inputMode="decimal"
                  placeholder={
                    amountMode === 'VARIABLE' ? 'Leave blank if TBD' : '0.00'
                  }
                  icon={<span className="text-sm font-medium">₱</span>}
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
      </div>

      <RecurringScheduleFields form={form} />

      <FormField
        control={form.control}
        name="vendorId"
        render={({ field, fieldState }) => (
          <ExpenseVendorSelectField
            value={field.value}
            vendors={vendors}
            hasError={fieldState.invalid}
            onChange={field.onChange}
          />
        )}
      />

      <FormField
        control={form.control}
        name="note"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col">
            <FormLabel>Note (optional)</FormLabel>
            <FormControl>
              <Textarea
                rows={3}
                placeholder="Billing account number, meter details, or settlement instructions"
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
    </>
  );
};

export default RecurringFormFields;
