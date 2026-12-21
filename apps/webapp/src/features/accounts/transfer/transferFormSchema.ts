import { transferAssetSchema } from '@repo/schemas';
import { z } from 'zod';

import type { Account } from '../__types';

export const createTransferFormSchema = (accounts: ReadonlyArray<Account>) =>
  transferAssetSchema.superRefine((values, ctx) => {
    const from = accounts.find((a) => a.id === values.fromAssetId);
    const to = accounts.find((a) => a.id === values.toAssetId);

    if (!from || !to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Choose two active accounts.',
      });

      return;
    }

    if (Number(values.amount) > Number(from.currentAmount)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['amount'],
        message: 'Insufficient funds in the source account.',
      });
    }
  });

export type TransferFormValues = z.infer<typeof transferAssetSchema>;
