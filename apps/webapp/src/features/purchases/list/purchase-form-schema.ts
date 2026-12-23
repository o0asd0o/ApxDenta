import { createPurchaseSchema } from '@repo/schemas';
import { z } from 'zod';

export const purchaseFormSchema = createPurchaseSchema;

export type PurchaseFormValues = z.input<typeof purchaseFormSchema>;

export type PurchaseFormOutput = z.output<typeof purchaseFormSchema>;

export const payFormSchema = z.object({
  assetId: z.string().uuid('Select an active clinic account.'),
  paymentReference: z.string().trim().max(120).optional(),
});

export type PayFormValues = z.infer<typeof payFormSchema>;
