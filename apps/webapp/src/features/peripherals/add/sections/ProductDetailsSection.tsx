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
  Textarea,
} from '@repo/ui/components';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { PERIPHERAL_CATEGORY_LABELS } from '../../__helpers';
import type {
  PeripheralProductEditFormValues,
  PeripheralProductFormValues,
} from '../form-schema';

const CATEGORY_OPTIONS = (
  Object.keys(PERIPHERAL_CATEGORY_LABELS) as Array<
    keyof typeof PERIPHERAL_CATEGORY_LABELS
  >
).map((key) => ({
  value: key,
  label: PERIPHERAL_CATEGORY_LABELS[key],
}));

type FormValues = PeripheralProductFormValues | PeripheralProductEditFormValues;

type Props = {
  form: UseFormReturn<FormValues>;
};

export const ProductDetailsSection: React.FC<Props> = ({ form }) => {
  const descriptionValue = form.watch('description') ?? '';
  const descriptionLength = descriptionValue.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Product name
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex chair dental"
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
          name="series"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Series (optional)
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex HS2311200"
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
                    <SelectValue placeholder="Enter category product." />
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
          name="weight"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Weight (lb)
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Ex 60"
                    className="pr-12"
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
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-xs font-medium text-muted-foreground">
                    lb
                  </span>
                </div>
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
                  placeholder="Ex EZ12KL3LNV"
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
          name="barcode"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Barcode
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex 231129392930"
                  autoComplete="off"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <div className="flex items-center justify-between">
              <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Descriptions
              </FormLabel>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {descriptionLength} / 100
              </span>
            </div>
            <FormControl>
              <Textarea
                placeholder="Description info"
                rows={3}
                maxLength={100}
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
