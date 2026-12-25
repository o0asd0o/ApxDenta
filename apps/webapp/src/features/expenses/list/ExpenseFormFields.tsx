'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { FileText, Receipt } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { AssetFile } from '@/components/inventory/AssetUpload';

import { toExpenseDateInputValue } from '../__helpers';
import type { ExpenseCategoryOption, ExpenseVendorOption } from '../__types';
import ExpenseCategoryInput from '../components/ExpenseCategoryInput';
import ExpenseVendorSelectField from '../components/ExpenseVendorSelectField';
import type {
  ExpenseFormOutput,
  ExpenseFormValues,
} from './expense-form-schema';
import ExpenseAttachmentNoteFields from './ExpenseAttachmentNoteFields';

type Props = {
  form: UseFormReturn<ExpenseFormValues, unknown, ExpenseFormOutput>;
  categories: ExpenseCategoryOption[];
  vendors: ExpenseVendorOption[];
  initialAttachment: AssetFile | null;
  disabled: boolean;
  creatingCategory?: boolean;
  amountHint?: string;
  onCreateCategory?: (name: string) => Promise<void>;
  onUploading: (busy: boolean) => void;
};

const ExpenseFormFields: React.FC<Props> = ({
  form,
  categories,
  vendors,
  initialAttachment,
  disabled,
  creatingCategory,
  amountHint,
  onCreateCategory,
  onUploading,
}) => {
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
                placeholder="Enter expense description"
                icon={<FileText className="size-4" />}
                hasError={fieldState.invalid}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid gap-x-2 gap-y-4 @min-[21rem]:grid-cols-2">
        <FormField
          control={form.control}
          name="categoryName"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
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

        <FormField
          control={form.control}
          name="amount"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Amount (PHP)</FormLabel>
              <FormControl>
                <Input
                  inputMode="decimal"
                  placeholder="0.00"
                  icon={<span className="text-sm font-medium">₱</span>}
                  hasError={fieldState.invalid}
                  {...field}
                />
              </FormControl>
              {amountHint && (
                <p className="text-xs text-amber-700">{amountHint}</p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid gap-x-2 gap-y-4 @min-[21rem]:grid-cols-2">
        <FormField
          control={form.control}
          name="expenseDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Expense date</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  hasError={fieldState.invalid}
                  value={toExpenseDateInputValue(field.value)}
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

        <FormField
          control={form.control}
          name="invoiceNumber"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Invoice / OR number</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter invoice number"
                  icon={<Receipt className="size-4" />}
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

      <ExpenseAttachmentNoteFields
        form={form}
        initialAttachment={initialAttachment}
        disabled={disabled}
        onUploading={onUploading}
      />
    </>
  );
};

export default ExpenseFormFields;
