'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { Building2, FileText, Receipt, Tag } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type { AssetFile } from '@/components/inventory/AssetUpload';
import { SelectField } from '@/components/SelectField';

import {
  EXPENSE_CATEGORY_OPTIONS,
  toExpenseDateInputValue,
} from '../__helpers';
import type { ExpenseVendorOption } from '../__types';
import type {
  ExpenseFormOutput,
  ExpenseFormValues,
} from './expense-form-schema';
import ExpenseAttachmentNoteFields from './ExpenseAttachmentNoteFields';

type Props = {
  form: UseFormReturn<ExpenseFormValues, unknown, ExpenseFormOutput>;
  vendors: ExpenseVendorOption[];
  initialAttachment: AssetFile | null;
  disabled: boolean;
  onUploading: (busy: boolean) => void;
};

const ExpenseFormFields: React.FC<Props> = ({
  form,
  vendors,
  initialAttachment,
  disabled,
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
          name="category"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Category</FormLabel>
              <FormControl>
                <SelectField
                  value={field.value}
                  onValueChange={field.onChange}
                  hasError={fieldState.invalid}
                  icon={<Tag className="size-4 text-gray-600" />}
                  options={EXPENSE_CATEGORY_OPTIONS}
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
          <FormItem className="flex flex-col">
            <FormLabel>Payee / Vendor</FormLabel>
            <FormControl>
              <SelectField
                value={field.value ?? 'none'}
                onValueChange={(value) =>
                  field.onChange(value === 'none' ? null : value)
                }
                hasError={fieldState.invalid}
                icon={<Building2 className="size-4 text-gray-600" />}
                options={[
                  { value: 'none', label: 'No vendor selected' },
                  ...vendors.map((vendor) => ({
                    value: vendor.id,
                    label: vendor.name,
                  })),
                ]}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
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
