import { createExpenseSchema } from '@repo/schemas';
import { z } from 'zod';

export const expenseFormSchema = createExpenseSchema;

export type ExpenseFormValues = z.input<typeof expenseFormSchema>;

export type ExpenseFormOutput = z.output<typeof expenseFormSchema>;

export const payExpenseFormSchema = z.object({
  assetId: z.string().uuid('Select an active clinic account.'),
  amount: z
    .string()
    .trim()
    .regex(
      /^\d{1,13}(\.\d{1,2})?$/,
      'Enter an amount with up to two decimal places.',
    )
    .refine((value) => Number(value) > 0, 'Enter an amount greater than zero.'),
  paymentReference: z.string().trim().max(120).optional(),
});

export type PayExpenseFormValues = z.infer<typeof payExpenseFormSchema>;
