import { z } from 'zod';

export const PAYMENT_METHOD_CURRENCY = 'PHP' as const;

export const DEFAULT_CASH_PRESETS = [500, 1000, 2000, 5000] as const;

export const MAX_CASH_PRESETS = 6;

export const paymentMethodKinds = ['CASH', 'BANK_ACCOUNT', 'GATEWAY'] as const;

export type PaymentMethodKindValue = (typeof paymentMethodKinds)[number];

const hasAtMostTwoDecimals = (value: number) =>
  Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

export const cashPresetSchema = z
  .number({ invalid_type_error: 'Enter a valid amount.' })
  .finite('Enter a valid amount.')
  .positive('Amount must be greater than zero.')
  .max(1_000_000, 'Amount cannot exceed 1,000,000.')
  .refine(hasAtMostTwoDecimals, 'Use up to two decimal places.');

export const cashPresetsSchema = z
  .array(cashPresetSchema)
  .max(
    MAX_CASH_PRESETS,
    `You can set up to ${MAX_CASH_PRESETS} quick-amount presets.`,
  )
  .refine((values) => {
    const normalized = values.map((v) => Math.round(v * 100));

    return new Set(normalized).size === normalized.length;
  }, 'Duplicate quick-amount presets are not allowed.');

export const normalizeCashPresets = (presets: readonly number[]): number[] => {
  const seen = new Set<number>();
  const unique: number[] = [];

  for (const amount of presets) {
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const rounded = Math.round(amount * 100) / 100;
    const cents = Math.round(rounded * 100);

    if (seen.has(cents)) continue;
    seen.add(cents);
    unique.push(rounded);
  }

  return unique.sort((a, b) => a - b).slice(0, MAX_CASH_PRESETS);
};

export type StoredCashPresetsInput =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly StoredCashPresetsInput[]
  | { readonly [key: string]: StoredCashPresetsInput };

export const storedCashPresetsInputSchema: z.ZodType<StoredCashPresetsInput> =
  z.lazy(() =>
    z.union([
      z.string(),
      z.number(),
      z.boolean(),
      z.null(),
      z.array(storedCashPresetsInputSchema),
      z.record(z.string(), storedCashPresetsInputSchema),
    ]),
  );

export const parseCashPresets = (raw: StoredCashPresetsInput): number[] => {
  if (!Array.isArray(raw)) return [...DEFAULT_CASH_PRESETS];
  const parsed = cashPresetsSchema.safeParse(raw);

  if (!parsed.success) return [...DEFAULT_CASH_PRESETS];

  return normalizeCashPresets(parsed.data);
};

export const updateCashPaymentMethodSchema = z.object({
  assetId: z.string().trim().min(1).nullable(),
  cashPresets: cashPresetsSchema,
});

export const bankAccountDetailsSchema = z.object({
  bankName: z.string().trim().min(1, 'Enter a bank name.').max(80),
  accountName: z.string().trim().min(1, 'Enter an account name.').max(120),
  accountNumber: z.string().trim().min(1, 'Enter an account number.').max(64),
  instructions: z.string().trim().max(300),
  assetId: z.string().trim().min(1).nullable(),
  imageId: z.string().trim().min(1).nullable(),
});

export const createBankAccountPaymentMethodSchema = bankAccountDetailsSchema;

export const updateBankAccountPaymentMethodSchema =
  bankAccountDetailsSchema.extend({
    id: z.string().min(1),
  });

export const setPaymentMethodActiveSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export const deletePaymentMethodSchema = z.object({
  id: z.string().min(1),
});

export type BankAccountDetailsInput = z.infer<typeof bankAccountDetailsSchema>;

export type UpdateCashPaymentMethodInput = z.infer<
  typeof updateCashPaymentMethodSchema
>;
