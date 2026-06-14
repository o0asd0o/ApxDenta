import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { Package, Scale } from 'lucide-react';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { PERIPHERAL_CATEGORY_LABELS } from '../../__helpers';
import type {
  PeripheralProductEditFormValues,
  PeripheralProductFormValues,
} from '../form-schema';

const CATEGORY_OPTIONS = (Object.keys(PERIPHERAL_CATEGORY_LABELS) as Array<
  keyof typeof PERIPHERAL_CATEGORY_LABELS
>).map((key) => ({
  value: key,
  label: PERIPHERAL_CATEGORY_LABELS[key],
}));

type FormValues =
  | PeripheralProductFormValues
  | PeripheralProductEditFormValues;

type Props = {
  form: UseFormReturn<FormValues>;
};

export const ProductDetailsSection: React.FC<Props> = ({ form }) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Package className="size-3.5 text-primary" aria-hidden />
              Product name
            </FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. High-Speed Drill"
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
        name="sku"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              SKU
            </FormLabel>
            <FormControl>
              <Input
                placeholder="e.g. DRL-001"
                autoComplete="off"
                className="font-mono"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="category"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Category
            </FormLabel>
            <Select
              onValueChange={field.onChange}
              value={field.value as string}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {CATEGORY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="barcode"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Barcode
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Optional product barcode"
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
        name="weight"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Scale className="size-3.5 text-primary" aria-hidden />
              Weight (kg)
            </FormLabel>
            <FormControl>
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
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
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
