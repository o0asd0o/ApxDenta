import { describe, expect, it } from 'vitest';

import {
  createAssetSchema,
  transferAssetSchema,
  updateAssetSchema,
} from '../asset.schema';

const details = {
  name: '  Clinic fund ',
  icon: 'cash',
  color: 'mint',
  description: '',
};

const transfer = {
  id: crypto.randomUUID(),
  fromAssetId: 'source',
  toAssetId: 'destination',
  amount: '0.01',
  note: '',
};

describe('clinic account inputs', () => {
  it('trims names, defaults opening balance to zero and prevents editing balances', () => {
    expect(createAssetSchema.parse(details)).toMatchObject({
      name: 'Clinic fund',
      openingAmount: '0',
    });
    expect(
      updateAssetSchema.parse({
        ...details,
        id: 'id',
        currentAmount: '50',
        openingAmount: '50',
      }),
    ).toEqual({ ...details, id: 'id', name: 'Clinic fund' });
    expect(createAssetSchema.safeParse({ ...details, name: ' ' }).success).toBe(
      false,
    );
    expect(
      createAssetSchema.safeParse({ ...details, openingAmount: '-1' }).success,
    ).toBe(false);
  });

  it('requires two distinct accounts, bounded notes and positive cent amounts', () => {
    expect(transferAssetSchema.safeParse(transfer).success).toBe(true);

    for (const changes of [
      { toAssetId: 'source' },
      { note: 'x'.repeat(201) },
      { amount: '0.00' },
      { amount: '-50' },
      { amount: '0.009' },
      { amount: '1e2' },
      { amount: '10000000000000' },
    ]) {
      expect(
        transferAssetSchema.safeParse({ ...transfer, ...changes }).success,
      ).toBe(false);
    }
  });
});
