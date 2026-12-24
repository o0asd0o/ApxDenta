import { describe, expect, it } from 'vitest';

import {
  createPurchaseSchema,
  createVendorSchema,
  equipmentPurchaseFiltersSchema,
  payEquipmentPurchaseSchema,
  payPurchaseSchema,
  payStockOrderSchema,
  purchaseListFiltersSchema,
} from '../purchase.schema';

const VALID_UUID = '11111111-1111-4111-8111-111111111111';

describe('purchase schemas', () => {
  it('accepts an unpaid procurement purchase without an account', () => {
    const parsed = createPurchaseSchema.safeParse({
      title: 'Nitrile gloves box',
      category: 'SUPPLIES',
      amount: '4850.50',
      purchaseDate: '2026-12-20',
      invoiceNumber: 'INV-9001',
      markAsPaid: false,
    });

    expect(parsed.success).toBe(true);
  });

  it('requires a clinic account when markAsPaid is true', () => {
    const parsed = createPurchaseSchema.safeParse({
      title: 'Bond paper and folders',
      category: 'OFFICE',
      amount: '3200',
      purchaseDate: '2026-12-20',
      markAsPaid: true,
    });

    expect(parsed.success).toBe(false);

    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(['assetId']);
    }
  });

  it('rejects operating expense categories on purchases', () => {
    expect(
      createPurchaseSchema.safeParse({
        title: 'Clinic rent',
        category: 'RENT',
        amount: '45000',
        purchaseDate: '2026-12-20',
      }).success,
    ).toBe(false);
  });

  it('rejects zero or negative amounts and more than two decimal places', () => {
    expect(
      createPurchaseSchema.safeParse({
        title: 'Supplies',
        category: 'SUPPLIES',
        amount: '0',
        purchaseDate: '2026-12-20',
      }).success,
    ).toBe(false);

    expect(
      createPurchaseSchema.safeParse({
        title: 'Supplies',
        category: 'SUPPLIES',
        amount: '12.345',
        purchaseDate: '2026-12-20',
      }).success,
    ).toBe(false);
  });

  it('validates pay purchase, stock order, and equipment inputs', () => {
    expect(
      payPurchaseSchema.safeParse({
        id: VALID_UUID,
        assetId: VALID_UUID,
        paymentReference: 'REF-101',
      }).success,
    ).toBe(true);

    expect(
      payStockOrderSchema.safeParse({
        id: VALID_UUID,
        assetId: VALID_UUID,
      }).success,
    ).toBe(true);

    expect(
      payEquipmentPurchaseSchema.safeParse({
        id: VALID_UUID,
        assetId: VALID_UUID,
        paymentReference: 'EQ-REF-1',
      }).success,
    ).toBe(true);
  });

  it('validates vendor creation fields', () => {
    expect(
      createVendorSchema.safeParse({
        name: 'Manila Dental Supply Corp.',
        shortName: 'MDSC',
        contactPerson: 'Ana Reyes',
        contactNumber: '+63 917 555 0101',
        email: 'orders@maniladental.ph',
        address: '123 Makati Ave, Makati City',
      }).success,
    ).toBe(true);

    expect(
      createVendorSchema.safeParse({
        name: 'Invalid Email Co',
        shortName: 'IEC',
        contactPerson: 'Ana',
        contactNumber: '1234',
        email: 'not-an-email',
        address: 'Makati',
      }).success,
    ).toBe(false);
  });

  it('applies pagination and paymentState defaults on list filters', () => {
    const parsed = purchaseListFiltersSchema.parse({});
    expect(parsed.page).toBe(1);
    expect(parsed.perPage).toBe(10);

    const equipParsed = equipmentPurchaseFiltersSchema.parse({});
    expect(equipParsed.paymentState).toBe('ALL');
  });
});
