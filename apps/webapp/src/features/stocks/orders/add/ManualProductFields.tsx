import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import NumberButtonInput from '@/components/NumberButtonInput';
import { SelectField } from '@/components/SelectField';

import { STOCK_CATEGORY_OPTIONS, formatStockCurrency } from '../../__helpers';
import type { ManualProductFormValues } from './AddManualProductSheetSchema';

type Props = {
  form: UseFormReturn<ManualProductFormValues>;
  unit: string;
  lineTotal: number;
};

const ManualProductFields: React.FC<Props> = ({ form, unit, lineTotal }) => {
  return (
    <div className="flex min-w-0 flex-col gap-5 py-2 [&_input]:rounded-md [&_input]:text-sm [&_input:not(:focus):not([aria-invalid=true])]:border-border [&_label]:text-xs [&_label]:font-medium">
      <p className="text-xs text-muted-foreground">
        Add an item that is not yet listed in your stock inventory.
      </p>

      <FormField
        control={form.control}
        name="stockName"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col space-y-2">
            <FormLabel>Product name *</FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="e.g. Composite Resin A2"
                autoComplete="off"
                hasError={fieldState.invalid}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="sku"
        render={({ field, fieldState }) => (
          <FormItem className="flex flex-col space-y-2">
            <FormLabel>SKU *</FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="e.g. CR-A2-001"
                autoComplete="off"
                hasError={fieldState.invalid}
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
          <FormItem className="flex flex-col space-y-2">
            <FormLabel>Category *</FormLabel>
            <FormControl>
              <SelectField
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Select category"
                options={STOCK_CATEGORY_OPTIONS}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="unit"
        render={({ field }) => (
          <FormItem className="flex flex-col space-y-2">
            <FormLabel>Unit</FormLabel>
            <FormControl>
              <Input
                {...field}
                value={field.value ?? ''}
                placeholder="Optional (e.g. pcs, box, ml)"
                autoComplete="off"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="quantity"
          render={({ field }) => (
            <FormItem className="flex flex-col space-y-2">
              <FormLabel>Order quantity *</FormLabel>
              <FormControl>
                <NumberButtonInput
                  min={1}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  unitLabel={unit.trim() || undefined}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="unitCost"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col space-y-2">
              <FormLabel>Unit cost *</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="number"
                  min={0}
                  step="0.01"
                  enableStepper={false}
                  icon={<span>$</span>}
                  inputClassName="pl-7"
                  hasError={fieldState.invalid}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {lineTotal > 0 && (
        <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">Line subtotal</span>
          <span className="font-semibold tabular-nums">
            {formatStockCurrency(lineTotal)}
          </span>
        </div>
      )}
    </div>
  );
};

export default ManualProductFields;
