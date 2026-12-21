import { stockCategorySchema } from '@repo/schemas';
import { z } from 'zod';

export const getManualOrderLineKey = (sku: string, stockName: string) =>
  `${sku.trim().toLowerCase()}::${stockName.trim().toLowerCase()}`;

export const createManualProductFormSchema = (
  existingKeys?: ReadonlySet<string>,
) =>
  z
    .object({
      stockName: z.string().trim().min(1, 'Stock name is required'),
      sku: z.string().trim().min(1, 'SKU is required'),
      category: z
        .string()
        .min(1, 'Category is required')
        .refine(
          (val) => stockCategorySchema.safeParse(val).success,
          'Category is required',
        ),
      unit: z.string().trim(),
      quantity: z.number().int().min(1, 'Quantity must be at least 1'),
      unitCost: z
        .string()
        .trim()
        .refine((val) => {
          if (val === '') return true;
          const n = Number(val);

          return Number.isFinite(n) && n >= 0;
        }, 'Unit cost must be a non-negative number'),
    })
    .superRefine((values, ctx) => {
      const duplicateKey = getManualOrderLineKey(values.sku, values.stockName);

      if (existingKeys?.has(duplicateKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sku'],
          message: 'This product name and SKU are already in the order.',
        });
      }
    });

export type ManualProductFormValues = z.infer<
  ReturnType<typeof createManualProductFormSchema>
>;
