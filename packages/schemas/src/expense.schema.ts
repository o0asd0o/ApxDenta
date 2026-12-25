import { z } from 'zod';

const requiredString = (label: string, max = 160) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be at most ${max} characters.`);

const positiveMoney = z
  .string()
  .trim()
  .regex(
    /^\d{1,13}(\.\d{1,2})?$/,
    'Enter an amount with up to two decimal places.',
  )
  .refine((value) => Number(value) > 0, 'Enter an amount greater than zero.');

const optionalPositiveMoney = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((value) => {
    if (value === null || value === undefined) return null;
    const trimmed = value.trim();

    return trimmed.length > 0 ? trimmed : null;
  })
  .refine(
    (value) =>
      value === null ||
      (/^\d{1,13}(\.\d{1,2})?$/.test(value) && Number(value) > 0),
    'Enter an amount greater than zero with up to two decimal places.',
  );

const validDateInput = z
  .union([z.date(), z.string().trim().min(1, 'Date is required.')])
  .refine(
    (value) => !Number.isNaN(new Date(value).getTime()),
    'Enter a valid date.',
  );

const optionalValidDateInput = z
  .union([z.date(), z.string(), z.null(), z.undefined()])
  .transform((value) => {
    if (value === null || value === undefined) return null;

    if (value instanceof Date) return value;

    const trimmed = value.trim();

    return trimmed.length > 0 ? trimmed : null;
  })
  .refine(
    (value) => value === null || !Number.isNaN(new Date(value).getTime()),
    'Enter a valid date.',
  );

export const expenseCategoryNameSchema = z
  .string()
  .trim()
  .transform((value) => value.replaceAll(/\s+/g, ' '))
  .refine((value) => value.length >= 1, 'Category is required.')
  .refine(
    (value) => value.length <= 60,
    'Category must be at most 60 characters.',
  );

export const createExpenseCategorySchema = z.object({
  name: expenseCategoryNameSchema,
});

export const expenseStatusSchema = z.enum(['UNPAID', 'PAID', 'CANCELLED']);

export const recurringExpenseFrequencySchema = z.enum([
  'WEEKLY',
  'MONTHLY',
  'QUARTERLY',
  'YEARLY',
]);

export const recurringExpenseStatusSchema = z.enum([
  'ACTIVE',
  'PAUSED',
  'COMPLETED',
]);

export const recurringExpenseAmountModeSchema = z.enum(['FIXED', 'VARIABLE']);

const expenseBaseFields = {
  title: requiredString('Description', 160),
  categoryName: expenseCategoryNameSchema,
  amount: positiveMoney,
  expenseDate: validDateInput,
  invoiceNumber: z.string().trim().max(100).optional().nullable(),
  vendorId: z
    .string()
    .uuid({ message: 'Select a valid vendor.' })
    .optional()
    .nullable(),
  note: z.string().trim().max(1000).optional().nullable(),
  attachmentId: z
    .string()
    .uuid({ message: 'Attachment must be a valid file.' })
    .optional()
    .nullable(),
};

export const createExpenseSchema = z
  .object({
    ...expenseBaseFields,
    markAsPaid: z.boolean().default(false),
    assetId: z
      .string()
      .uuid({ message: 'Select a valid clinic account.' })
      .optional()
      .nullable(),
    paymentReference: z.string().trim().max(120).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.markAsPaid && !data.assetId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['assetId'],
        message: 'Select a clinic account to pay from.',
      });
    }
  });

export const updateExpenseSchema = z.object({
  id: z.string().uuid({ message: 'Expense ID must be a valid UUID.' }),
  ...expenseBaseFields,
});

export const getExpenseSchema = z.object({
  id: z.string().uuid({ message: 'Expense ID must be a valid UUID.' }),
});

export const payExpenseSchema = z.object({
  id: z.string().uuid({ message: 'Expense ID must be a valid UUID.' }),
  assetId: z.string().uuid({ message: 'Select a valid clinic account.' }),
  amount: optionalPositiveMoney.optional(),
  paymentReference: z.string().trim().max(120).optional().nullable(),
});

export const cancelExpenseSchema = z.object({
  id: z.string().uuid({ message: 'Expense ID must be a valid UUID.' }),
});

export const expenseListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  categoryIdIn: z.array(z.string().uuid()).optional(),
  statusIn: z.array(expenseStatusSchema).optional(),
  vendorId: z
    .string()
    .uuid({ message: 'Vendor ID must be a valid UUID.' })
    .optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum([
        'expenseNumber',
        'title',
        'category',
        'expenseDate',
        'amount',
        'status',
        'createdAt',
      ]),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

const recurringExpenseBaseFields = {
  title: requiredString('Description', 160),
  categoryName: expenseCategoryNameSchema,
  amountMode: recurringExpenseAmountModeSchema.default('FIXED'),
  amount: optionalPositiveMoney,
  frequency: recurringExpenseFrequencySchema.default('MONTHLY'),
  interval: z.coerce
    .number()
    .int()
    .min(1, 'Interval must be at least 1.')
    .max(24, 'Interval must be at most 24.')
    .default(1),
  startDate: validDateInput,
  endDate: optionalValidDateInput,
  generateDaysBefore: z.coerce
    .number()
    .int()
    .min(0, 'Lead time cannot be negative.')
    .max(30, 'Lead time must be at most 30 days.')
    .default(0),
  vendorId: z
    .string()
    .uuid({ message: 'Select a valid vendor.' })
    .optional()
    .nullable(),
  note: z.string().trim().max(1000).optional().nullable(),
};

const refineRecurringExpense = (
  data: {
    amountMode: 'FIXED' | 'VARIABLE';
    amount: string | null;
    startDate: Date | string;
    endDate: Date | string | null;
  },
  ctx: z.RefinementCtx,
) => {
  if (data.amountMode === 'FIXED' && !data.amount) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['amount'],
      message: 'Enter a fixed amount greater than zero.',
    });
  }

  if (data.endDate) {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);

    if (end.getTime() < start.getTime()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endDate'],
        message: 'End date must be on or after the start date.',
      });
    }
  }
};

export const createRecurringExpenseSchema = z
  .object(recurringExpenseBaseFields)
  .superRefine(refineRecurringExpense);

export const updateRecurringExpenseSchema = z
  .object({
    id: z
      .string()
      .uuid({ message: 'Recurring expense ID must be a valid UUID.' }),
    ...recurringExpenseBaseFields,
  })
  .superRefine(refineRecurringExpense);

export const toggleRecurringExpenseStatusSchema = z.object({
  id: z
    .string()
    .uuid({ message: 'Recurring expense ID must be a valid UUID.' }),
  status: z.enum(['ACTIVE', 'PAUSED']),
});

export const generateRecurringExpenseNowSchema = z.object({
  id: z
    .string()
    .uuid({ message: 'Recurring expense ID must be a valid UUID.' }),
});

export const deleteRecurringExpenseSchema = z.object({
  id: z
    .string()
    .uuid({ message: 'Recurring expense ID must be a valid UUID.' }),
});

export const recurringExpenseListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  statusIn: z.array(recurringExpenseStatusSchema).optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
});

export type ExpenseStatus = z.infer<typeof expenseStatusSchema>;

export type CreateExpenseCategoryInput = z.infer<
  typeof createExpenseCategorySchema
>;

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;

export type PayExpenseInput = z.infer<typeof payExpenseSchema>;

export type CancelExpenseInput = z.infer<typeof cancelExpenseSchema>;

export type ExpenseListFilters = z.infer<typeof expenseListFiltersSchema>;

export type RecurringExpenseFrequency = z.infer<
  typeof recurringExpenseFrequencySchema
>;

export type RecurringExpenseStatus = z.infer<
  typeof recurringExpenseStatusSchema
>;

export type RecurringExpenseAmountMode = z.infer<
  typeof recurringExpenseAmountModeSchema
>;

export type CreateRecurringExpenseInput = z.infer<
  typeof createRecurringExpenseSchema
>;

export type UpdateRecurringExpenseInput = z.infer<
  typeof updateRecurringExpenseSchema
>;

export type ToggleRecurringExpenseStatusInput = z.infer<
  typeof toggleRecurringExpenseStatusSchema
>;

export type GenerateRecurringExpenseNowInput = z.infer<
  typeof generateRecurringExpenseNowSchema
>;

export type DeleteRecurringExpenseInput = z.infer<
  typeof deleteRecurringExpenseSchema
>;

export type RecurringExpenseListFilters = z.infer<
  typeof recurringExpenseListFiltersSchema
>;
