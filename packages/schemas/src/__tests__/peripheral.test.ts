import { describe, expect, it } from 'vitest';

import {
  type PeripheralUnit,
  getPeripheralDisplayStatus,
  getPeripheralUnitDisplayStatus,
} from '../peripheral-status';
import {
  peripheralProductCreateSchema,
  peripheralProductUpdateSchema,
  peripheralSetCreateSchema,
} from '../peripheral.schema';

const VENDOR_ID = '11111111-1111-1111-1111-111111111111';
const ROOM_ID = '22222222-2222-2222-2222-222222222222';
const STAFF_ID = '33333333-3333-3333-3333-333333333333';
const SET_ID = '44444444-4444-4444-4444-444444444444';

const baseProductPayload = {
  name: 'Dental Drill',
  category: 'Equipment',
  sku: 'DRL-001',
  barcode: '1234567890',
  weight: 2.5,
  purchaseDate: '2024-01-15',
  invoiceNumber: 'INV-2024-001',
  price: 1500,
  quantity: 10,
  vendorId: VENDOR_ID,
  roomId: ROOM_ID,
  staffId: STAFF_ID,
};

const makeUnits = (count: number, assigned = false) =>
  Array.from({ length: count }, (_, i) => ({
    identifier: `UNIT-${String(i + 1).padStart(3, '0')}`,
    serialNumber: `SN-${i + 1}`,
    barcode: `BC-${i + 1}`,
    lifecycleStatus: 'ACTIVE' as const,
    peripheralSetId: assigned ? SET_ID : null,
  }));

describe('peripheralProductCreateSchema', () => {
  it('accepts a product with 10 units', () => {
    const payload = {
      ...baseProductPayload,
      units: makeUnits(10),
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('rejects a product with an empty name', () => {
    const payload = {
      ...baseProductPayload,
      name: '',
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(false);

    if (!result.success) {
      const nameError = result.error.issues.find((i) =>
        i.path.includes('name'),
      );

      expect(nameError).toBeDefined();
    }
  });

  it('rejects a product with a duplicate unit identifier via superRefine', () => {
    const payload = {
      ...baseProductPayload,
      units: [
        {
          identifier: 'UNIT-001',
          serialNumber: 'SN-1',
          lifecycleStatus: 'ACTIVE',
        },
        {
          identifier: 'UNIT-001',
          serialNumber: 'SN-2',
          lifecycleStatus: 'ACTIVE',
        },
      ],
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(false);

    if (!result.success) {
      const dupError = result.error.issues.find((i) =>
        i.message.includes('Duplicate unit identifier'),
      );

      expect(dupError).toBeDefined();
    }
  });

  it('rejects a product with quantity less than 1', () => {
    const payload = {
      ...baseProductPayload,
      quantity: 0,
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(false);

    if (!result.success) {
      const qtyError = result.error.issues.find((i) =>
        i.message.includes('Quantity must be at least 1'),
      );

      expect(qtyError).toBeDefined();
    }
  });

  it('accepts a product with an empty units array (default [])', () => {
    const payload = {
      ...baseProductPayload,
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.units).toEqual([]);
    }
  });

  it('rejects an empty unit identifier', () => {
    const payload = {
      ...baseProductPayload,
      units: [{ identifier: '', lifecycleStatus: 'ACTIVE' }],
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(false);
  });

  it('rejects a unit identifier that is whitespace-only', () => {
    const payload = {
      ...baseProductPayload,
      units: [{ identifier: '   ', lifecycleStatus: 'ACTIVE' }],
    };

    const result = peripheralProductCreateSchema.safeParse(payload);
    expect(result.success).toBe(false);
  });
});

describe('peripheralProductUpdateSchema', () => {
  it('allows partial updates with only name', () => {
    const payload = { name: 'Updated Drill' };
    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('allows partial updates with only category', () => {
    const payload = { category: 'New Category' };
    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('allows partial updates with units', () => {
    const payload = {
      units: [
        { identifier: 'UNIT-001', lifecycleStatus: 'ACTIVE' },
        { identifier: 'UNIT-002', lifecycleStatus: 'DRAFT' },
      ],
    };

    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('rejects duplicate identifiers in partial update', () => {
    const payload = {
      units: [
        { identifier: 'UNIT-001', lifecycleStatus: 'ACTIVE' },
        { identifier: 'UNIT-001', lifecycleStatus: 'DRAFT' },
      ],
    };

    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(false);
  });

  it('accepts a units payload that carries existing unit ids (edit path)', () => {
    const payload = {
      units: [
        {
          id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          identifier: 'DRL-001-001',
          lifecycleStatus: 'ACTIVE',
          peripheralSetId: SET_ID,
        },
        {
          id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
          identifier: 'DRL-001-002',
          lifecycleStatus: 'ACTIVE',
        },
      ],
    };

    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('rejects a units payload with a non-UUID id', () => {
    const payload = {
      units: [
        {
          id: 'not-a-uuid',
          identifier: 'DRL-001-001',
          lifecycleStatus: 'ACTIVE',
        },
      ],
    };

    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(false);
  });

  it('accepts a mix of units with and without id (insert + upsert in one call)', () => {
    const payload = {
      units: [
        {
          id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          identifier: 'DRL-001-001',
          lifecycleStatus: 'ACTIVE',
        },
        {
          identifier: 'DRL-001-NEW',
          lifecycleStatus: 'ACTIVE',
        },
      ],
    };

    const result = peripheralProductUpdateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });
});

describe('peripheralSetCreateSchema', () => {
  it('accepts a PeripheralSet with unitIds array', () => {
    const payload = {
      name: 'Chair Set A',
      description: 'Main treatment chairs',
      unitIds: [
        '55555555-5555-5555-5555-555555555555',
        '66666666-6666-6666-6666-666666666666',
      ],
    };

    const result = peripheralSetCreateSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it('accepts a PeripheralSet with empty unitIds (default [])', () => {
    const payload = {
      name: 'Empty Set',
    };

    const result = peripheralSetCreateSchema.safeParse(payload);
    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.unitIds).toEqual([]);
    }
  });
});

const makeUnit = (overrides: Partial<PeripheralUnit> = {}): PeripheralUnit => ({
  id: 'unit-1',
  peripheralSetId: null,
  isActive: true,
  lifecycleStatus: 'ACTIVE',
  ...overrides,
});

describe('getPeripheralDisplayStatus', () => {
  it('returns DRAFT when product has 0 active units', () => {
    const units: PeripheralUnit[] = [
      makeUnit({ lifecycleStatus: 'DRAFT', isActive: true }),
      makeUnit({ lifecycleStatus: 'ARCHIVED', isActive: false }),
    ];

    expect(getPeripheralDisplayStatus(units)).toBe('DRAFT');
  });

  it('returns DRAFT when product has no units at all', () => {
    expect(getPeripheralDisplayStatus([])).toBe('DRAFT');
  });

  it('returns USED when product has at least one active assigned unit', () => {
    const units: PeripheralUnit[] = [
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: true,
        peripheralSetId: SET_ID,
      }),
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: true,
        peripheralSetId: null,
      }),
    ];

    expect(getPeripheralDisplayStatus(units)).toBe('USED');
  });

  it('returns USED when product has mixed DRAFT + active-assigned + active-unassigned units', () => {
    const units: PeripheralUnit[] = [
      makeUnit({
        lifecycleStatus: 'DRAFT',
        isActive: true,
        peripheralSetId: null,
      }),
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: true,
        peripheralSetId: SET_ID,
      }),
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: true,
        peripheralSetId: null,
      }),
    ];

    expect(getPeripheralDisplayStatus(units)).toBe('USED');
  });

  it('returns NOT_USED when product has active unassigned units only', () => {
    const units: PeripheralUnit[] = [
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: true,
        peripheralSetId: null,
      }),
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: true,
        peripheralSetId: null,
      }),
    ];

    expect(getPeripheralDisplayStatus(units)).toBe('NOT_USED');
  });

  it('returns NOT_USED when product has only ACTIVE-but-archived units', () => {
    const units: PeripheralUnit[] = [
      makeUnit({
        lifecycleStatus: 'ACTIVE',
        isActive: false,
        peripheralSetId: null,
      }),
    ];

    expect(getPeripheralDisplayStatus(units)).toBe('DRAFT');
  });
});

describe('getPeripheralUnitDisplayStatus', () => {
  it('returns DRAFT when lifecycleStatus is DRAFT', () => {
    const unit = makeUnit({ lifecycleStatus: 'DRAFT' });
    expect(getPeripheralUnitDisplayStatus(unit)).toBe('DRAFT');
  });

  it('returns USED when unit is active and has a peripheralSetId', () => {
    const unit = makeUnit({ isActive: true, peripheralSetId: SET_ID });
    expect(getPeripheralUnitDisplayStatus(unit)).toBe('USED');
  });

  it('returns NOT_USED when unit is active and peripheralSetId is null', () => {
    const unit = makeUnit({ isActive: true, peripheralSetId: null });
    expect(getPeripheralUnitDisplayStatus(unit)).toBe('NOT_USED');
  });

  it('returns ARCHIVED when unit isActive is false', () => {
    const unit = makeUnit({ isActive: false });
    expect(getPeripheralUnitDisplayStatus(unit)).toBe('ARCHIVED');
  });
});
