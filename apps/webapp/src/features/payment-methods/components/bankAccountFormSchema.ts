import { bankAccountDetailsSchema } from '@repo/schemas';
import { z } from 'zod';

export const bankAccountFormSchema = bankAccountDetailsSchema.extend({
  assetId: z.string(),
});

export type BankAccountFormValues = z.infer<typeof bankAccountFormSchema>;
