import { describe, expect, it } from 'vitest';

import {
  DEFAULT_CASH_PRESETS,
  createBankAccountPaymentMethodSchema,
  normalizeCashPresets,
  parseCashPresets,
  updateCashPaymentMethodSchema,
} from '../payment-method.schema';

describe('payment-method.schema', () => {
  it('validates bank account creation inputs and trims whitespace', () => {
    const result = createBankAccountPaymentMethodSchema.parse({
      bankName: '  BDO Unibank  ',
      accountName: '  ApxDenta Clinic Inc. ',
      accountNumber: ' 0012-3456-7890 ',
      instructions: ' Send transfer screenshot to front desk ',
      assetId: 'asset-1',
      imageId: null,
    });

    expect(result).toEqual({
      bankName: 'BDO Unibank',
      accountName: 'ApxDenta Clinic Inc.',
      accountNumber: '0012-3456-7890',
      instructions: 'Send transfer screenshot to front desk',
      assetId: 'asset-1',
      imageId: null,
    });
  });

  it('rejects missing required bank fields', () => {
    const result = createBankAccountPaymentMethodSchema.safeParse({
      bankName: '   ',
      accountName: '',
      accountNumber: '',
      instructions: '',
      assetId: null,
      imageId: null,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors).toMatchObject({
        bankName: ['Enter a bank name.'],
        accountName: ['Enter an account name.'],
        accountNumber: ['Enter an account number.'],
      });
    }
  });

  it('validates cash presets and rejects duplicates, non-positive values, and > 6 items', () => {
    expect(
      updateCashPaymentMethodSchema.safeParse({
        assetId: null,
        cashPresets: [500, 1000, 2000, 5000],
      }).success,
    ).toBe(true);

    expect(
      updateCashPaymentMethodSchema.safeParse({
        assetId: null,
        cashPresets: [500, 500],
      }).success,
    ).toBe(false);

    expect(
      updateCashPaymentMethodSchema.safeParse({
        assetId: null,
        cashPresets: [0, 500],
      }).success,
    ).toBe(false);

    expect(
      updateCashPaymentMethodSchema.safeParse({
        assetId: null,
        cashPresets: [100, 200, 500, 1000, 2000, 5000, 10000],
      }).success,
    ).toBe(false);

    expect(
      updateCashPaymentMethodSchema.safeParse({
        assetId: null,
        cashPresets: [100.123],
      }).success,
    ).toBe(false);
  });

  it('normalizes and falls back safely when parsing stored cash presets', () => {
    expect(normalizeCashPresets([5000, 500, 1000, 500])).toEqual([
      500, 1000, 5000,
    ]);
    expect(parseCashPresets(null)).toEqual([...DEFAULT_CASH_PRESETS]);
    expect(parseCashPresets('invalid')).toEqual([...DEFAULT_CASH_PRESETS]);
    expect(parseCashPresets([2000, 500])).toEqual([500, 2000]);
  });
});
