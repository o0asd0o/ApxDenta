import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Textarea,
} from '@repo/ui/components';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import type {
  PeripheralProductEditFormValues,
  PeripheralProductFormValues,
} from '../form-schema';

type FormValues = PeripheralProductFormValues | PeripheralProductEditFormValues;

type Props = {
  form: UseFormReturn<FormValues>;
};

const ProductDescriptionField: React.FC<Props> = ({ form }) => {
  const descriptionValue = form.watch('description') ?? '';
  const descriptionLength = descriptionValue.length;

  return (
    <FormField
      control={form.control}
      name="description"
      render={({ field }) => (
        <FormItem>
          <div className="flex items-center justify-between">
            <FormLabel className="text-xs font-medium">Description</FormLabel>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {descriptionLength} / 500
            </span>
          </div>
          <FormControl>
            <Textarea
              placeholder="Enter a description"
              rows={4}
              maxLength={500}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default ProductDescriptionField;
