'use client';

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { CalendarClock, Repeat } from 'lucide-react';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { SelectField } from '@/components/SelectField';

import {
  RECURRING_FREQUENCY_OPTIONS,
  toExpenseDateInputValue,
} from '../__helpers';
import type {
  RecurringExpenseFormOutput,
  RecurringExpenseFormValues,
} from './recurring-form-schema';

type Props = {
  form: UseFormReturn<
    RecurringExpenseFormValues,
    unknown,
    RecurringExpenseFormOutput
  >;
};

const RecurringScheduleFields: React.FC<Props> = ({ form }) => {
  return (
    <>
      <div className="grid gap-x-2 gap-y-4 @min-[21rem]:grid-cols-2">
        <FormField
          control={form.control}
          name="frequency"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Frequency</FormLabel>
              <FormControl>
                <SelectField
                  value={field.value ?? 'MONTHLY'}
                  onValueChange={field.onChange}
                  hasError={fieldState.invalid}
                  icon={<Repeat className="size-4 text-gray-600" />}
                  options={RECURRING_FREQUENCY_OPTIONS}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="interval"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>Repeat every</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  max={24}
                  hasError={fieldState.invalid}
                  value={String(field.value ?? 1)}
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

      <div className="grid gap-x-2 gap-y-4 @min-[21rem]:grid-cols-2">
        <FormField
          control={form.control}
          name="startDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>First due date</FormLabel>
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
          name="endDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex min-w-0 flex-col">
              <FormLabel>End date (optional)</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  hasError={fieldState.invalid}
                  value={
                    field.value ? toExpenseDateInputValue(field.value) : ''
                  }
                  onChange={(event) =>
                    field.onChange(event.target.value || null)
                  }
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
        name="generateDaysBefore"
        render={({ field, fieldState }) => (
          <FormItem className="flex min-w-0 flex-col">
            <FormLabel>Generate days early</FormLabel>
            <FormControl>
              <Input
                type="number"
                min={0}
                max={30}
                icon={<CalendarClock className="size-4" />}
                hasError={fieldState.invalid}
                value={String(field.value ?? 0)}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
            </FormControl>
            <p className="text-xs text-muted-foreground">
              0 creates the unpaid expense on the due date; e.g. 5 creates it 5
              days early.
            </p>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
};

export default RecurringScheduleFields;
