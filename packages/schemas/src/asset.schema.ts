import { z } from 'zod';

export const assetColors = [
  'slate',
  'blue',
  'rose',
  'coral',
  'yellow',
  'lime',
  'mint',
  'violet',
  'pink',
  'gray',
] as const;

export const assetIcons = [
  'building',
  'receipt',
  'cash',
  'pills',
  'supplies',
  'tooth',
  'wallet',
  'bank',
  'stock',
  'tools',
  'staff',
  'treatment',
] as const;

const money = z
  .string()
  .trim()
  .regex(
    /^\d{1,13}(\.\d{1,2})?$/,
    'Enter an amount with up to two decimal places.',
  );

const details = z.object({
  name: z.string().trim().min(1, 'Enter an account name.').max(80),
  description: z.string().trim().max(200),
  color: z.enum(assetColors),
  icon: z.enum(assetIcons),
});

export const createAssetSchema = details.extend({
  openingAmount: money.default('0'),
});

export const updateAssetSchema = details.extend({ id: z.string().min(1) });

export const setAssetActiveSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export const transferAssetSchema = z
  .object({
    id: z.string().uuid(),
    fromAssetId: z.string().min(1),
    toAssetId: z.string().min(1),
    amount: money.refine(
      (value) => Number(value) > 0,
      'Enter an amount greater than zero.',
    ),
    note: z.string().trim().max(200),
  })
  .refine(
    (value) => value.fromAssetId !== value.toAssetId,
    'Choose two different accounts.',
  );

export type AssetDetails = z.infer<typeof details>;

export type AssetTransferInput = z.infer<typeof transferAssetSchema>;
