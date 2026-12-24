import { describe, expect, it } from 'vitest';

import { billDocumentTitle, createBillPdf, type BillDocument } from '../index';
import { buildBillPdfDefinition } from '../pdf';

const paidReceipt: BillDocument = {
  id: 1,
  reservationId: 'abcdef012345',
  patient: 'Jane Doe',
  address: '123 Dental St',
  clinicName: 'Smile Clinic',
  clinicAddress: '456 Clinic Ave',
  status: 'PAID',
  billType: 'TREATMENT_FEE',
  amount: '600.00',
  createdAt: new Date('2026-12-24T01:00:00.000Z'),
  paidAt: new Date('2026-12-24T02:00:00.000Z'),
  tendered: '1000.00',
  paymentType: 'CASH',
  methodName: 'Cash',
  items: [
    {
      category: 'Treatment',
      name: '<b>Cleaning</b>',
      quantity: 2,
      amount: '500.00',
    },
    {
      category: 'Component',
      name: 'Composite',
      quantity: 3,
      amount: '100.00',
    },
  ],
};

describe('bill PDF generation', () => {
  it('builds a valid PDF receipt with itemized unit prices and payment details', async () => {
    const definition = buildBillPdfDefinition(paidReceipt, 'UTC');
    const serialized = JSON.stringify(definition);

    expect(billDocumentTitle(paidReceipt)).toBe('Receipt #1');
    expect(serialized).toContain('Smile Clinic');
    expect(serialized).toContain('456 Clinic Ave');
    expect(serialized).toContain('Receipt #1');
    expect(serialized).toContain('PAID');
    expect(serialized).toContain('#ABCDEF01');
    expect(serialized).toContain('<b>Cleaning</b>');
    expect(serialized).toContain('₱250.00 each');
    expect(serialized).not.toContain('₱33.33 each');
    expect(serialized).toContain('Total paid');
    expect(serialized).toContain('PAYMENT DETAILS');
    expect(serialized).toContain('₱1,000.00');
    expect(serialized).toContain('₱400.00');

    const pdf = await createBillPdf(paidReceipt, 'UTC');
    const buffer = await pdf.getBuffer();

    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
  });

  it('builds a valid PDF bill for an unpaid booking fee with quantity one', async () => {
    const unpaidBooking: BillDocument = {
      ...paidReceipt,
      id: 2,
      status: 'UNPAID',
      billType: 'RESERVATION_FEE',
      amount: '300.00',
      paidAt: null,
      tendered: null,
      paymentType: null,
      methodName: null,
      items: [],
    };

    const definition = buildBillPdfDefinition(unpaidBooking, 'UTC');
    const serialized = JSON.stringify(definition);

    expect(billDocumentTitle(unpaidBooking)).toBe('Bill #2');
    expect(serialized).toContain('Bill #2');
    expect(serialized).toContain('UNPAID');
    expect(serialized).toContain('Booking fee');
    expect(serialized).toContain('Total due');
    expect(serialized).toContain('Reference Bill #2 when paying.');
    expect(serialized).not.toContain('PAYMENT DETAILS');

    const pdf = await createBillPdf(unpaidBooking, 'UTC');
    const buffer = await pdf.getBuffer();

    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
  });
});
