import { createRecurringExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

export const recurringExpenseFormSchema = createRecurringExpenseSchema;

export type RecurringExpenseFormValues = z.input<
  typeof recurringExpenseFormSchema
>;

export type RecurringExpenseFormOutput = z.output<
  typeof recurringExpenseFormSchema
>;
