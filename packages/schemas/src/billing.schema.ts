import { z } from 'zod';

import { recordPriceSchema } from './medical-record.schema';

const id = z.string().trim().min(1).max(255);
export const billKey = z.object({ billId: z.number().int().positive() });

export const billItems = z
  .array(
    z.object({
      treatmentId: id.optional(),
      category: z.enum(['Treatment', 'Component', 'Medicine']),
      name: z.string().trim().min(1).max(200),
      quantity: z.number().int().min(1).max(9999),
      amount: recordPriceSchema,
    }),
  )
  .min(1)
  .max(100);

export const issueBillInput = z
  .object({
    reservationId: id,
    assetId: id,
    billType: z.enum(['RESERVATION_FEE', 'TREATMENT_FEE']),
    amount: recordPriceSchema.refine((value) => Number(value) > 0),
    directCost: recordPriceSchema.optional(),
    items: billItems.optional(),
  })
  .refine(
    (input) =>
      input.billType === 'RESERVATION_FEE'
        ? !input.items
        : input.items?.reduce(
            (sum, item) => sum + Math.round(Number(item.amount) * 100),
            0,
          ) === Math.round(Number(input.amount) * 100),
    'Check bill totals.',
  );

export const terminalPayment = {
  id: 'external-card-terminal',
  kind: 'CREDIT_CARD',
  name: 'Credit card',
  assetId: null,
  linkedAccount: null,
} as const;

export const payBillInput = billKey.extend({
  assetId: id,
  methodId: id,
  tendered: recordPriceSchema,
  note: z.string().trim().max(200),
});

export const commentInput = billKey.extend({
  description: z.string().trim().min(1).max(1000),
  replyToId: id.optional(),
});

export const salesInput = z.object({
  search: z.string().trim().max(200),
  from: z.date().optional(),
  until: z.date().optional(),
  received: z.boolean(),
  page: z.number().int().positive(),
  perPage: z.number().int().min(1).max(100),
  sort: z.enum(['patient', 'date', 'amount', 'paid', 'reservationId', 'count']),
  direction: z.enum(['asc', 'desc']),
});

export type SalesInput = z.infer<typeof salesInput>;

export type IssueBillInput = z.infer<typeof issueBillInput>;

export type PayBillInput = z.infer<typeof payBillInput>;

export type CommentInput = z.infer<typeof commentInput>;
