import type { TreatmentFormType } from '@repo/schemas';
import {
  Button,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@repo/ui/components';
import { Trash2 } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import NumberButtonInput from '@/components/NumberButtonInput';

import FreeDiscount from '../../components/FreeDiscount';
import MedicalComponentSelector from '../../components/MedicalComponentSelector';

type Props = {
  form: UseFormReturn<TreatmentFormType>;
  index: number;
  canRemove: boolean;
  onRemove: () => void;
};

const TreatmentComponentRow: React.FC<Props> = ({
  form,
  index,
  canRemove,
  onRemove,
}) => {
  return (
    <div className="flex min-w-0 gap-3 items-center border-b border-accent pb-4">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex min-w-0 w-full flex-col justify-between gap-3 xs:flex-row xs:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <FormField
              control={form.control}
              name={`components.${index}.id`}
              render={({ field }) => (
                <FormItem className="flex min-w-0 flex-col">
                  <FormControl>
                    <MedicalComponentSelector
                      value={field.value as string}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex w-full shrink-0 items-center gap-3 xs:w-auto">
            <FormField
              control={form.control}
              name={`components.${index}.quantity`}
              render={({ field }) => (
                <FormItem className="flex flex-col w-full">
                  <FormControl>
                    <NumberButtonInput
                      min={1}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-label="Component quantity"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {canRemove && (
              <Button
                type="button"
                variant="ghost"
                className="hidden size-8 shrink-0 p-1.5 hover:bg-red-50 xs:inline-flex"
                aria-label="Remove component"
                onClick={onRemove}
              >
                <Trash2 className="text-red-600" />
              </Button>
            )}
          </div>
        </div>
        <div>
          <FormField
            control={form.control}
            name={`components.${index}.free`}
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <FreeDiscount
                    value={{
                      type: field.value ? 'TOTALLY_FREE' : 'FREE_UP_TO',
                      amount: 0,
                    }}
                    onChange={(value) => {
                      field.onChange(value.type === 'TOTALLY_FREE');
                      form.setValue(
                        `components.${index}.freeUpTo`,
                        value.amount || 0,
                      );
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {canRemove && (
        <div className="flex shrink-0 xs:hidden">
          <Button
            type="button"
            variant="ghost"
            className="size-8 p-1.5 hover:bg-red-50"
            aria-label="Remove component"
            onClick={onRemove}
          >
            <Trash2 className="text-red-600" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default TreatmentComponentRow;
