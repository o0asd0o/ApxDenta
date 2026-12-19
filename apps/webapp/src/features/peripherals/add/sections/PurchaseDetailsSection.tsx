import { useTRPC } from '@/lib/trpc';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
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
  const trpc = useTRPC();
  const { data, isLoading, isError } = useQuery(
    trpc.stocks.getStockVendors.queryOptions({ search: '' }),
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="purchaseDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="inline-flex items-center gap-1.5 text-xs font-medium">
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
              <FormLabel className="text-xs font-medium">
                Purchase Price
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <span className="pointer-events-none absolute z-1 inset-y-0 left-0 flex items-center pl-3 text-sm text-muted-foreground">
                    ₱
                  </span>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="12,000"
                    inputClassName="pl-7"
                    enableStepper={false}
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
          name="vendorId"
          render={({ field }) => (
            <FormItem className="flex min-w-0 flex-col gap-2 space-y-0">
              <FormLabel>Vendor</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        isLoading ? 'Loading vendors…' : 'Select vendor'
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {data?.data.map((vendor) => (
                    <SelectItem key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {isError && (
                <p className="text-xs text-destructive">
                  Unable to load vendors.
                </p>
              )}
              {data && !data.data.length && (
                <p className="text-xs text-muted-foreground">
                  No vendors available.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="invoiceNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-medium">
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
    </div>
  );
};
