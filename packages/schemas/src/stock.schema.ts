import { z } from 'zod';

const requiredString = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

const positiveInteger = (label: string) =>
  z.number().int().min(1, `${label} must be at least 1`);

const nonNegativeNumber = (label: string) =>
  z.number().nonnegative(`${label} must be a non-negative number`);

const optionalNonEmptyString = z.string().trim().min(1).optional();

export const stockCategorySchema = z.enum([
  'ANALGESIC',
  'ANTIACID',
  'ANTIANXIETY_DRUG',
  'ANTIARRHYTHMICS',
  'ANTISEPTIC',
  'ANTIBACTERIAL',
  'ANTIBIOTIC',
  'ANTICOGAGULANT',
  'THROMBOLYTICS',
  'ANTICONVULSANTS',
  'ANTIDEPRESANTS',
  'ANTIDIARRHEAL',
  'ANTIEMETICS',
  'ANTIFUNGAL',
  'ANTIHISTAMINE',
  'ANTIHYPERTENSIVE',
  'ANTI_INFLAMMATORY',
  'ANTINEOPLASTIC',
  'ANTIPSYCHOTIC',
  'ANTIPYRETIC',
  'ANTIVIRAL',
  'BARBITURE',
  'BETA_BLOCKER',
  'BRONCHODILATOR',
  'COLD_CURE',
  'CORTISOSTEROID',
  'STEROID',
  'COUGH_SUPRESSANT',
  'CYTOTOXIC',
  'DECONGESTANT',
  'EXPECTORANT',
  'DIURETIC',
  'HORMONES',
  'HYPOGLYCEMIC',
  'IMMUNOSUPPRESSIVE',
  'LAXATIVE',
  'MUSCLE_RELAXANT',
  'SEDATIVE',
  'SEX_HORMONE_FEMALE',
  'SEX_HORMONE_MALE',
  'SLEEPING_DRUG',
  'TRANQUILIZER',
  'VITAMIN',
]);

export const stockStatusSchema = z.enum([
  'LOW_STOCK',
  'IN_STOCK',
  'OUT_OF_STOCK',
]);

export const stockOrderStatusSchema = z.enum([
  'DRAFT',
  'REVIEWED',
  'SENT',
  'CANCELLED',
]);

export const stockListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  categoryIn: z.array(stockCategorySchema).optional(),
  statusIn: z.array(stockStatusSchema).optional(),
  vendorId: z
    .string()
    .uuid({ message: 'Vendor ID must be a valid UUID' })
    .optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum([
        'name',
        'category',
        'sku',
        'vendor',
        'quantity',
        'status',
        'assetValue',
        'createdAt',
        'updatedAt',
      ]),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export const createStockSchema = z
  .object({
    name: requiredString('Name'),
    category: stockCategorySchema,
    sku: requiredString('SKU'),
    quantity: z.number().int().nonnegative(),
    status: stockStatusSchema,
    unit: optionalNonEmptyString,
    unitPrice: nonNegativeNumber('Unit price'),
    vendorIds: z
      .array(
        z.string().uuid({ message: 'Each vendor ID must be a valid UUID' }),
      )
      .default([]),
    fileId: z
      .string()
      .uuid({ message: 'File ID must be a valid UUID' })
      .optional()
      .nullable(),
  })
  .refine((stock) => stock.quantity > 0 || stock.status === 'OUT_OF_STOCK', {
    path: ['status'],
    message: 'Select Out of Stock for zero quantity.',
  });

export const stockOrderItemInputSchema = z.object({
  stockId: z
    .string()
    .uuid({ message: 'Stock ID must be a valid UUID' })
    .optional(),
  stockName: requiredString('Stock name'),
  sku: requiredString('SKU'),
  category: stockCategorySchema,
  unit: optionalNonEmptyString,
  quantity: positiveInteger('Quantity'),
  unitCost: nonNegativeNumber('Unit cost'),
});

export const createStockOrderSchema = z
  .object({
    vendorId: z.string().uuid({ message: 'Vendor ID must be a valid UUID' }),
    note: z.string().trim().optional(),
    items: z
      .array(stockOrderItemInputSchema)
      .min(1, 'At least one order item is required'),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();

    for (const [index, item] of data.items.entries()) {
      const duplicateKey =
        item.stockId ??
        `${item.sku.trim().toLowerCase()}::${item.stockName.trim().toLowerCase()}`;

      if (seen.has(duplicateKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Duplicate order item is not allowed',
          path: ['items', index],
        });

        return;
      }

      seen.add(duplicateKey);
    }
  });

export const getStockOrderSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export const reviewStockOrderSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
  status: z.literal('REVIEWED').default('REVIEWED'),
});

export const markStockOrderSentSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
  status: z.literal('SENT').default('SENT'),
});

export const sendStockOrderSchema = getStockOrderSchema
  .extend({
    expectedEmail: z.string().trim().email(),
    expectedSentAt: z.string().datetime().nullable(),
    timeZone: z
      .string()
      .max(100)
      .refine((zone) => {
        try {
          new Intl.DateTimeFormat('en', { timeZone: zone });

          return true;
        } catch {
          return false;
        }
      }, 'Invalid time zone'),
  })
  .strict();

export const cancelStockOrderSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
  status: z.literal('CANCELLED').default('CANCELLED'),
});

export const stockOrderListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  statusIn: z.array(stockOrderStatusSchema).optional(),
  vendorId: z
    .string()
    .uuid({ message: 'Vendor ID must be a valid UUID' })
    .optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum(['createdAt', 'orderNumber', 'status']),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export type StockCategory = z.infer<typeof stockCategorySchema>;

export type StockStatus = z.infer<typeof stockStatusSchema>;

export type StockOrderStatus = z.infer<typeof stockOrderStatusSchema>;

export type StockListFilters = z.infer<typeof stockListFiltersSchema>;

export type CreateStock = z.infer<typeof createStockSchema>;

export type StockOrderItemInput = z.infer<typeof stockOrderItemInputSchema>;

export type CreateStockOrder = z.infer<typeof createStockOrderSchema>;

export type GetStockOrder = z.infer<typeof getStockOrderSchema>;

export type ReviewStockOrder = z.infer<typeof reviewStockOrderSchema>;

export type MarkStockOrderSent = z.infer<typeof markStockOrderSentSchema>;

export type SendStockOrder = z.infer<typeof sendStockOrderSchema>;

export type CancelStockOrder = z.infer<typeof cancelStockOrderSchema>;

export type StockOrderListFilters = z.infer<typeof stockOrderListFiltersSchema>;
