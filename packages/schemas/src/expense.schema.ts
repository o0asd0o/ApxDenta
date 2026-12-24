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

const validDateInput = z
  .union([z.date(), z.string().trim().min(1, 'Expense date is required.')])
  .refine(
    (value) => !Number.isNaN(new Date(value).getTime()),
    'Enter a valid expense date.',
  );

export const expenseCategorySchema = z.enum([
  'RENT',
  'LAB_FEES',
  'UTILITIES',
  'MAINTENANCE',
  'SOFTWARE',
  'MARKETING',
  'OTHER',
]);

export const expenseStatusSchema = z.enum(['UNPAID', 'PAID', 'CANCELLED']);

const expenseBaseFields = {
  title: requiredString('Description', 160),
  category: expenseCategorySchema,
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
  paymentReference: z.string().trim().max(120).optional().nullable(),
});

export const cancelExpenseSchema = z.object({
  id: z.string().uuid({ message: 'Expense ID must be a valid UUID.' }),
});

export const expenseListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  categoryIn: z.array(expenseCategorySchema).optional(),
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

export type ExpenseCategory = z.infer<typeof expenseCategorySchema>;

export type ExpenseStatus = z.infer<typeof expenseStatusSchema>;

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;

export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;

export type PayExpenseInput = z.infer<typeof payExpenseSchema>;

export type CancelExpenseInput = z.infer<typeof cancelExpenseSchema>;

export type ExpenseListFilters = z.infer<typeof expenseListFiltersSchema>;
