import { createExpenseSchema } from '@repo/schemas';
import { z } from 'zod';

export const expenseFormSchema = createExpenseSchema;

export type ExpenseFormValues = z.input<typeof expenseFormSchema>;

export type ExpenseFormOutput = z.output<typeof expenseFormSchema>;

export const payExpenseFormSchema = z.object({
  assetId: z.string().uuid('Select an active clinic account.'),
  paymentReference: z.string().trim().max(120).optional(),
});

export type PayExpenseFormValues = z.infer<typeof payExpenseFormSchema>;
