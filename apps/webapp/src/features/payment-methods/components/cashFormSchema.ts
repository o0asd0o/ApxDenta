import { cashPresetsSchema } from '@repo/schemas';
import { z } from 'zod';

export const cashFormSchema = z.object({
  assetId: z.string(),
  cashPresets: cashPresetsSchema,
});

export type CashFormValues = z.infer<typeof cashFormSchema>;
