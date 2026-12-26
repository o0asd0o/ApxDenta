import { describe, expect, it } from 'vitest';

import {
  createExpenseSchema,
  expenseListFiltersSchema,
  payExpenseSchema,
} from '../expense.schema';

const VALID_UUID = '11111111-1111-4111-8111-111111111111';

describe('expense schemas', () => {
  it('accepts an unpaid operating expense without an account', () => {
    const parsed = createExpenseSchema.safeParse({
      title: 'Monthly clinic rent',
      categoryName: 'Rent & Lease',
      amount: '45000.00',
      expenseDate: '2026-12-20',
      invoiceNumber: 'OR-9001',
      markAsPaid: false,
    });

    expect(parsed.success).toBe(true);
  });

  it('requires a clinic account when markAsPaid is true', () => {
    const parsed = createExpenseSchema.safeParse({
      title: 'Lab denture order',
      categoryName: 'Lab Fees',
      amount: '3200',
      expenseDate: '2026-12-20',
      markAsPaid: true,
    });

    expect(parsed.success).toBe(false);

    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(['assetId']);
    }
  });

  it('rejects a legacy category code without a category name', () => {
    expect(
      createExpenseSchema.safeParse({
        title: 'Gloves',
        category: 'SUPPLIES',
        amount: '500',
        expenseDate: '2026-12-20',
      }).success,
    ).toBe(false);
  });

  it('validates pay expense input and filter defaults', () => {
    expect(
      payExpenseSchema.safeParse({
        id: VALID_UUID,
        assetId: VALID_UUID,
        paymentReference: 'CHK-201',
      }).success,
    ).toBe(true);

    const parsed = expenseListFiltersSchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.perPage).toBe(10);
  });
});
