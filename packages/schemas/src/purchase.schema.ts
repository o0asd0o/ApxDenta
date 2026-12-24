import { z } from 'zod';

import { stockOrderStatusSchema } from './stock.schema';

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
  .union([z.date(), z.string().trim().min(1, 'Purchase date is required.')])
  .refine(
    (value) => !Number.isNaN(new Date(value).getTime()),
    'Enter a valid purchase date.',
  );

export const purchaseCategorySchema = z.enum(['SUPPLIES', 'OFFICE']);

export const purchaseStatusSchema = z.enum(['UNPAID', 'PAID', 'CANCELLED']);

export const purchaseEquipmentCategorySchema = z.enum([
  'MAIN_EQUIPMENT',
  'SUPPORT_EQUIPMENT',
  'DIAGNOSTIC_EQUIPMENT',
]);

export const purchasePaymentFilterSchema = z.enum(['ALL', 'PAID', 'UNPAID']);

const purchaseBaseFields = {
  title: requiredString('Description', 160),
  category: purchaseCategorySchema,
  amount: positiveMoney,
  purchaseDate: validDateInput,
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

export const createPurchaseSchema = z
  .object({
    ...purchaseBaseFields,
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

export const updatePurchaseSchema = z.object({
  id: z.string().uuid({ message: 'Purchase ID must be a valid UUID.' }),
  ...purchaseBaseFields,
});

export const getPurchaseSchema = z.object({
  id: z.string().uuid({ message: 'Purchase ID must be a valid UUID.' }),
});

export const payPurchaseSchema = z.object({
  id: z.string().uuid({ message: 'Purchase ID must be a valid UUID.' }),
  assetId: z.string().uuid({ message: 'Select a valid clinic account.' }),
  paymentReference: z.string().trim().max(120).optional().nullable(),
});

export const cancelPurchaseSchema = z.object({
  id: z.string().uuid({ message: 'Purchase ID must be a valid UUID.' }),
});

export const purchaseListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  categoryIn: z.array(purchaseCategorySchema).optional(),
  statusIn: z.array(purchaseStatusSchema).optional(),
  vendorId: z
    .string()
    .uuid({ message: 'Vendor ID must be a valid UUID.' })
    .optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum([
        'purchaseNumber',
        'title',
        'category',
        'purchaseDate',
        'amount',
        'status',
        'createdAt',
      ]),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export const purchaseStockOrderFiltersSchema = z.object({
  search: z.string().trim().optional(),
  statusIn: z.array(stockOrderStatusSchema).optional(),
  paymentState: purchasePaymentFilterSchema.default('ALL'),
  vendorId: z
    .string()
    .uuid({ message: 'Vendor ID must be a valid UUID.' })
    .optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum(['orderNumber', 'vendor', 'createdAt', 'status', 'total']),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export const payStockOrderSchema = z.object({
  id: z.string().uuid({ message: 'Order ID must be a valid UUID.' }),
  assetId: z.string().uuid({ message: 'Select a valid clinic account.' }),
  paymentReference: z.string().trim().max(120).optional().nullable(),
});

export const equipmentPurchaseFiltersSchema = z.object({
  search: z.string().trim().optional(),
  categoryIn: z.array(purchaseEquipmentCategorySchema).optional(),
  paymentState: purchasePaymentFilterSchema.default('ALL'),
  vendorId: z
    .string()
    .uuid({ message: 'Vendor ID must be a valid UUID.' })
    .optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum([
        'name',
        'category',
        'vendor',
        'purchaseDate',
        'totalCost',
        'createdAt',
      ]),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export const payEquipmentPurchaseSchema = z.object({
  id: z.string().uuid({ message: 'Equipment ID must be a valid UUID.' }),
  assetId: z.string().uuid({ message: 'Select a valid clinic account.' }),
  paymentReference: z.string().trim().max(120).optional().nullable(),
});

const vendorBaseFields = {
  name: requiredString('Vendor name', 120),
  shortName: requiredString('Short name', 40),
  contactPerson: requiredString('Contact person', 120),
  contactNumber: requiredString('Contact number', 40),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  address: requiredString('Address', 300),
};

export const createVendorSchema = z.object(vendorBaseFields);

export const updateVendorSchema = z.object({
  id: z.string().uuid({ message: 'Vendor ID must be a valid UUID.' }),
  ...vendorBaseFields,
});

export const deleteVendorSchema = z.object({
  id: z.string().uuid({ message: 'Vendor ID must be a valid UUID.' }),
});

export const vendorListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(10),
  orderBy: z
    .object({
      field: z.enum(['name', 'shortName', 'contactPerson', 'createdAt']),
      direction: z.enum(['asc', 'desc']),
    })
    .optional(),
});

export type PurchaseCategory = z.infer<typeof purchaseCategorySchema>;

export type PurchaseStatus = z.infer<typeof purchaseStatusSchema>;

export type PurchaseEquipmentCategory = z.infer<
  typeof purchaseEquipmentCategorySchema
>;

export type PurchasePaymentFilter = z.infer<typeof purchasePaymentFilterSchema>;

export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;

export type UpdatePurchaseInput = z.infer<typeof updatePurchaseSchema>;

export type PayPurchaseInput = z.infer<typeof payPurchaseSchema>;

export type CancelPurchaseInput = z.infer<typeof cancelPurchaseSchema>;

export type PurchaseListFilters = z.infer<typeof purchaseListFiltersSchema>;

export type PurchaseStockOrderFilters = z.infer<
  typeof purchaseStockOrderFiltersSchema
>;

export type PayStockOrderInput = z.infer<typeof payStockOrderSchema>;

export type EquipmentPurchaseFilters = z.infer<
  typeof equipmentPurchaseFiltersSchema
>;

export type PayEquipmentPurchaseInput = z.infer<
  typeof payEquipmentPurchaseSchema
>;

export type CreateVendorInput = z.infer<typeof createVendorSchema>;

export type UpdateVendorInput = z.infer<typeof updateVendorSchema>;

export type DeleteVendorInput = z.infer<typeof deleteVendorSchema>;

export type VendorListFilters = z.infer<typeof vendorListFiltersSchema>;
