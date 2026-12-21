import { describe, expect, it } from 'vitest';

import {
  cancelStockOrderSchema,
  createStockOrderSchema,
  createStockSchema,
  getStockOrderSchema,
  markStockOrderSentSchema,
  reviewStockOrderSchema,
  sendStockOrderSchema,
  stockListFiltersSchema,
} from '../stock.schema';

const FILE_ID = '11111111-1111-1111-1111-111111111111';
const VENDOR_ID = '22222222-2222-2222-2222-222222222222';
const STOCK_ID = '33333333-3333-3333-3333-333333333333';
const ORDER_ID = '44444444-4444-4444-4444-444444444444';

describe('createStockSchema', () => {
  it('accepts valid stock payloads', () => {
    const result = createStockSchema.safeParse({
      name: '  Amoxicillin 500mg  ',
      category: 'ANTIBIOTIC',
      sku: ' AMOX-500 ',
      quantity: 12,
      status: 'IN_STOCK',
      unit: ' box ',
      unitPrice: 4.5,
      vendorIds: [VENDOR_ID],
      fileId: FILE_ID,
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.name).toBe('Amoxicillin 500mg');
      expect(result.data.sku).toBe('AMOX-500');
      expect(result.data.unit).toBe('box');
    }
  });

  it('allows a zero balance for out-of-stock inventory only', () => {
    const stock = {
      name: 'Dental gel',
      category: 'ANTISEPTIC',
      sku: 'GEL',
      quantity: 0,
      unitPrice: 2,
    };

    expect(
      createStockSchema.safeParse({ ...stock, status: 'OUT_OF_STOCK' }).success,
    ).toBe(true);
    expect(
      createStockSchema.safeParse({ ...stock, status: 'IN_STOCK' }).success,
    ).toBe(false);
  });

  it('rejects an empty stock name', () => {
    const result = createStockSchema.safeParse({
      name: '   ',
      category: 'ANTIBIOTIC',
      sku: 'AMOX-500',
      quantity: 12,
      status: 'IN_STOCK',
      unitPrice: 4.5,
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'Name is required',
        ),
      ).toBe(true);
    }
  });
});

describe('createStockOrderSchema', () => {
  const validPayload = {
    vendorId: VENDOR_ID,
    note: '  Rush clinic replenishment  ',
    items: [
      {
        stockId: STOCK_ID,
        stockName: '  Amoxicillin 500mg  ',
        sku: ' AMOX-500 ',
        category: 'ANTIBIOTIC' as const,
        unit: ' box ',
        quantity: 3,
        unitCost: 5.25,
      },
    ],
  };

  it('accepts valid stock order payloads and normalizes strings', () => {
    const result = createStockOrderSchema.safeParse(validPayload);

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.note).toBe('Rush clinic replenishment');
      expect(result.data.items[0]?.stockName).toBe('Amoxicillin 500mg');
      expect(result.data.items[0]?.sku).toBe('AMOX-500');
      expect(result.data.items[0]?.unit).toBe('box');
    }
  });

  it('rejects an empty order items array', () => {
    const result = createStockOrderSchema.safeParse({
      vendorId: VENDOR_ID,
      items: [],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'At least one order item is required',
        ),
      ).toBe(true);
    }
  });

  it('rejects duplicate order items', () => {
    const result = createStockOrderSchema.safeParse({
      vendorId: VENDOR_ID,
      items: [
        {
          stockId: STOCK_ID,
          stockName: 'Amoxicillin 500mg',
          sku: 'AMOX-500',
          category: 'ANTIBIOTIC',
          quantity: 2,
          unitCost: 4.5,
        },
        {
          stockId: STOCK_ID,
          stockName: 'Amoxicillin 500mg',
          sku: 'AMOX-500',
          category: 'ANTIBIOTIC',
          quantity: 1,
          unitCost: 4.5,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'Duplicate order item is not allowed',
        ),
      ).toBe(true);
    }
  });

  it('rejects quantity lower than 1', () => {
    const result = createStockOrderSchema.safeParse({
      vendorId: VENDOR_ID,
      items: [
        {
          stockName: 'Amoxicillin 500mg',
          sku: 'AMOX-500',
          category: 'ANTIBIOTIC',
          quantity: 0,
          unitCost: 4.5,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'Quantity must be at least 1',
        ),
      ).toBe(true);
    }
  });

  it('rejects negative unit cost', () => {
    const result = createStockOrderSchema.safeParse({
      vendorId: VENDOR_ID,
      items: [
        {
          stockName: 'Amoxicillin 500mg',
          sku: 'AMOX-500',
          category: 'ANTIBIOTIC',
          quantity: 1,
          unitCost: -1,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) =>
            issue.message === 'Unit cost must be a non-negative number',
        ),
      ).toBe(true);
    }
  });

  it('rejects invalid UUIDs for related entities', () => {
    const result = createStockOrderSchema.safeParse({
      vendorId: 'not-a-uuid',
      items: [
        {
          stockId: 'not-a-uuid',
          stockName: 'Amoxicillin 500mg',
          sku: 'AMOX-500',
          category: 'ANTIBIOTIC',
          quantity: 1,
          unitCost: 4.5,
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'Vendor ID must be a valid UUID',
        ),
      ).toBe(true);
      expect(
        result.error.issues.some(
          (issue) => issue.message === 'Stock ID must be a valid UUID',
        ),
      ).toBe(true);
    }
  });
});

describe('stock order action schemas', () => {
  it('defaults review/send/cancel actions to legal stock order statuses', () => {
    expect(reviewStockOrderSchema.parse({ id: ORDER_ID }).status).toBe(
      'REVIEWED',
    );
    expect(markStockOrderSentSchema.parse({ id: ORDER_ID }).status).toBe(
      'SENT',
    );
    expect(cancelStockOrderSchema.parse({ id: ORDER_ID }).status).toBe(
      'CANCELLED',
    );
  });

  it('requires a confirmed recipient and rejects client-supplied attachments', () => {
    const input = {
      id: ORDER_ID,
      expectedEmail: 'vendor@example.com',
      expectedSentAt: null,
      timeZone: 'Asia/Manila',
    };

    expect(sendStockOrderSchema.parse(input)).toEqual(input);

    for (const invalid of [
      { expectedEmail: 'invalid' },
      { timeZone: 'invalid' },
      { expectedSentAt: 'yesterday' },
      { attachments: ['untrusted.pdf'] },
      { to: 'another@example.com' },
    ]) {
      expect(
        sendStockOrderSchema.safeParse({ ...input, ...invalid }).success,
      ).toBe(false);
    }
  });

  it('rejects invalid stock order action ids', () => {
    expect(() => getStockOrderSchema.parse({ id: 'bad-id' })).toThrow();
  });
});

describe('stockListFiltersSchema', () => {
  it('applies pagination defaults', () => {
    expect(stockListFiltersSchema.parse({})).toMatchObject({
      page: 1,
      perPage: 10,
    });
  });
});
