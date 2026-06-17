import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { CalendarDays } from 'lucide-react';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type {
  PeripheralProductEditFormValues,
  PeripheralProductFormValues,
} from '../form-schema';

type FormValues = PeripheralProductFormValues | PeripheralProductEditFormValues;

type Props = {
  form: UseFormReturn<FormValues>;
};

export const PurchaseDetailsSection: React.FC<Props> = ({ form }) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="purchaseDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <CalendarDays className="size-3.5 text-primary" aria-hidden />
                Purchase Date
              </FormLabel>
              <FormControl>
                <Input
                  type="date"
                  value={
                    typeof field.value === 'string'
                      ? field.value.slice(0, 10)
                      : ''
                  }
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
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Purchase Price
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm text-muted-foreground">
                    $
                  </span>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="12,000"
                    className="pl-7"
                    value={
                      Number.isFinite(field.value as number)
                        ? String(field.value as number)
                        : ''
                    }
                    onChange={(event) => {
                      const next = event.target.value;
                      field.onChange(next === '' ? 0 : Number(next));
                    }}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="vendorName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Vendor
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter vendor name."
                  autoComplete="off"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="invoiceNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Invoice Number
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter invoice number."
                  autoComplete="off"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Hidden server-required fields */}
      <input type="hidden" {...form.register('quantity')} />
      <input type="hidden" {...form.register('vendorId')} />
      <input type="hidden" {...form.register('roomId')} />
      <input type="hidden" {...form.register('staffId')} />
    </div>
  );
};
