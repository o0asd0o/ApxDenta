import { describe, expect, it } from 'vitest';

import {
  buildCreatePayload,
  buildDraftUnits,
  buildEditPayload,
  computeQuantityFloor,
  findDuplicateIdentifierIndices,
  generateIdentifierSuggestions,
} from './form-helpers';
import {
  addUnitFormSchema,
  peripheralProductEditFormSchema,
  peripheralProductFormSchema,
} from './form-schema';

const validCreateFormValues = {
  name: 'High-Speed Drill',
  category: 'MAIN_EQUIPMENT' as const,
  sku: 'DRL-001',
  barcode: '',
  weight: 1.5,
  purchaseDate: '2026-01-15',
  invoiceNumber: 'INV-100',
  price: 1200,
  quantity: 3,
  vendorId: '11111111-1111-1111-1111-111111111111',
  roomId: '22222222-2222-2222-2222-222222222222',
  staffId: '33333333-3333-3333-3333-333333333333',
  fileId: '',
  units: [
    { identifier: 'DRL-001-001', serialNumber: '', barcode: '' },
    { identifier: 'DRL-001-002', serialNumber: '', barcode: '' },
    { identifier: 'DRL-001-003', serialNumber: '', barcode: '' },
  ],
};

describe('generateIdentifierSuggestions', () => {
  it('returns the requested number of <sku>-NNN identifiers', () => {
    expect(generateIdentifierSuggestions('DRL-001', 3)).toEqual([
      'DRL-001-001',
      'DRL-001-002',
      'DRL-001-003',
    ]);
  });

  it('pads two-digit ordinals to keep the suffix sortable', () => {
    const result = generateIdentifierSuggestions('SKU', 12);
    expect(result[0]).toBe('SKU-001');
    expect(result[9]).toBe('SKU-010');
    expect(result[11]).toBe('SKU-012');
  });

  it('falls back to UNIT when SKU is empty or sanitizes to empty', () => {
    expect(generateIdentifierSuggestions('', 2)).toEqual([
      'UNIT-001',
      'UNIT-002',
    ]);
    expect(generateIdentifierSuggestions('   ', 1)).toEqual(['UNIT-001']);
  });

  it('strips unsafe characters from SKU so the resulting identifier is valid', () => {
    const result = generateIdentifierSuggestions('My Drill #1!', 1);
    expect(result[0]).toMatch(/^[A-Z0-9_-]+$/);
  });

  it('returns an empty array when count is zero or negative', () => {
    expect(generateIdentifierSuggestions('DRL-001', 0)).toEqual([]);
    expect(generateIdentifierSuggestions('DRL-001', -2)).toEqual([]);
  });
});

describe('buildDraftUnits', () => {
  it('produces N draft units with the expected default shape', () => {
    const drafts = buildDraftUnits('DRL-001', 3);
    expect(drafts).toHaveLength(3);
    expect(drafts[0]).toEqual({
      id: '',
      identifier: 'DRL-001-001',
      serialNumber: '',
      barcode: '',
      peripheralSetId: '',
    });
  });
});

describe('Add unit sheet', () => {
  const schema = addUnitFormSchema(new Set(['drl-001', 'drl-002']));

  it('rejects reserved identifiers regardless of case or whitespace at the identifier field', () => {
    const result = schema.safeParse({ units: [{ identifier: ' DRL-002 ' }] });
    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['units', 0, 'identifier']);
    }
  });

  it('validates a single unit independently of product fields', () => {
    expect(
      schema.safeParse({ units: [{ identifier: 'bad id' }] }).success,
    ).toBe(false);
    expect(
      schema.parse({
        units: [{ identifier: ' DRL-003 ', serialNumber: ' S3 ' }],
      }).units[0],
    ).toMatchObject({
      identifier: 'DRL-003',
      serialNumber: 'S3',
      id: '',
    });
  });
});

describe('findDuplicateIdentifierIndices', () => {
  it('returns the indices of every unit sharing a case-insensitive identifier', () => {
    const result = findDuplicateIdentifierIndices([
      { identifier: 'A' },
      { identifier: 'b' },
      { identifier: 'B' },
      { identifier: 'c' },
    ]);

    expect(result).toHaveLength(2);
    expect(result.map((r) => r.index)).toEqual([1, 2]);
  });

  it('returns an empty array when all identifiers are unique', () => {
    expect(
      findDuplicateIdentifierIndices([
        { identifier: 'A' },
        { identifier: 'B' },
        { identifier: 'C' },
      ]),
    ).toEqual([]);
  });

  it('ignores empty identifiers (the form schema rejects those separately)', () => {
    expect(
      findDuplicateIdentifierIndices([
        { identifier: '' },
        { identifier: 'A' },
        { identifier: 'A' },
      ]),
    ).toEqual([
      { index: 1, identifier: 'A' },
      { index: 2, identifier: 'A' },
    ]);
  });
});

describe('computeQuantityFloor', () => {
  it('returns 1 when no active units are assigned', () => {
    expect(
      computeQuantityFloor([
        {
          id: 'u1',
          peripheralSetId: null,
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        },
        {
          id: 'u2',
          peripheralSetId: null,
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        },
      ]),
    ).toEqual({ minQuantity: 1, assignedActiveUnits: 0 });
  });

  it('returns the count of active assigned units as the floor', () => {
    expect(
      computeQuantityFloor([
        {
          id: 'u1',
          peripheralSetId: 'set-A',
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        },
        {
          id: 'u2',
          peripheralSetId: 'set-A',
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        },
        {
          id: 'u3',
          peripheralSetId: null,
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        },
      ]),
    ).toEqual({ minQuantity: 2, assignedActiveUnits: 2 });
  });

  it('ignores archived and unassigned units in the count', () => {
    expect(
      computeQuantityFloor([
        {
          id: 'u1',
          peripheralSetId: 'set-A',
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        },
        {
          id: 'u2',
          peripheralSetId: 'set-A',
          isActive: false,
          lifecycleStatus: 'ARCHIVED',
        },
        {
          id: 'u3',
          peripheralSetId: 'set-A',
          isActive: true,
          lifecycleStatus: 'DRAFT',
        },
      ]),
    ).toEqual({ minQuantity: 1, assignedActiveUnits: 1 });
  });
});

describe('peripheralProductFormSchema', () => {
  it('accepts a valid create payload with three unique identifiers', () => {
    const parsed = peripheralProductFormSchema.safeParse(validCreateFormValues);
    expect(parsed.success).toBe(true);
  });

  it('rejects a payload with duplicate identifiers', () => {
    const result = peripheralProductFormSchema.safeParse({
      ...validCreateFormValues,
      units: [
        { identifier: 'A', serialNumber: '', barcode: '', peripheralSetId: '' },
        { identifier: 'a', serialNumber: '', barcode: '', peripheralSetId: '' },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const duplicateIssue = result.error.issues.find((i) =>
        i.message.toLowerCase().includes('duplicate'),
      );

      expect(duplicateIssue).toBeDefined();
      expect(duplicateIssue?.path).toEqual(['units', 1, 'identifier']);
    }
  });

  it('rejects a payload without required UUID fields', () => {
    const result = peripheralProductFormSchema.safeParse({
      ...validCreateFormValues,
      vendorId: 'not-a-uuid',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a payload with quantity below 1', () => {
    const result = peripheralProductFormSchema.safeParse({
      ...validCreateFormValues,
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });

  it('rejects a payload without any units', () => {
    const result = peripheralProductFormSchema.safeParse({
      ...validCreateFormValues,
      units: [],
    });

    expect(result.success).toBe(false);
  });

  it('rejects quantity below the number of units assigned to a PeripheralSet on create', () => {
    const result = peripheralProductFormSchema.safeParse({
      ...validCreateFormValues,
      quantity: 1,
      units: [
        {
          identifier: 'DRL-001-001',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          identifier: 'DRL-001-002',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          identifier: 'DRL-001-003',
          serialNumber: '',
          barcode: '',
          peripheralSetId: '',
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const quantityIssue = result.error.issues.find(
        (i) => i.path[0] === 'quantity',
      );

      expect(quantityIssue).toBeDefined();
      expect(quantityIssue?.message).toMatch(/cannot drop below 2/);
    }
  });

  it('accepts quantity equal to the number of assigned units on create', () => {
    const result = peripheralProductFormSchema.safeParse({
      ...validCreateFormValues,
      quantity: 2,
      units: [
        {
          identifier: 'DRL-001-001',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          identifier: 'DRL-001-002',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
      ],
    });

    expect(result.success).toBe(true);
  });
});

describe('peripheralProductEditFormSchema', () => {
  it('is the same shape as the create form schema (units array with optional id)', () => {
    expect(
      peripheralProductEditFormSchema.parse(validCreateFormValues),
    ).toEqual(peripheralProductFormSchema.parse(validCreateFormValues));
  });

  it('accepts a payload with existing unit ids so the server can upsert', () => {
    const result = peripheralProductEditFormSchema.safeParse({
      ...validCreateFormValues,
      units: [
        {
          id: 'unit-uuid-1',
          identifier: 'DRL-001-001',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          id: 'unit-uuid-2',
          identifier: 'DRL-001-002',
          serialNumber: '',
          barcode: '',
          peripheralSetId: '',
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it('accepts a mix of existing and newly-added units in the same array', () => {
    const result = peripheralProductEditFormSchema.safeParse({
      ...validCreateFormValues,
      units: [
        {
          id: 'unit-uuid-1',
          identifier: 'DRL-001-001',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          id: '',
          identifier: 'DRL-001-NEW',
          serialNumber: '',
          barcode: '',
          peripheralSetId: '',
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it('rejects a quantity below 1 on the edit form', () => {
    const result = peripheralProductEditFormSchema.safeParse({
      ...validCreateFormValues,
      quantity: 0,
    });

    expect(result.success).toBe(false);
  });

  it('rejects quantity below the number of active assigned units on edit', () => {
    const result = peripheralProductEditFormSchema.safeParse({
      ...validCreateFormValues,
      quantity: 2,
      units: [
        {
          id: 'u1',
          identifier: 'a',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          id: 'u2',
          identifier: 'b',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        },
        {
          id: 'u3',
          identifier: 'c',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        },
        {
          id: 'u4',
          identifier: 'd',
          serialNumber: '',
          barcode: '',
          peripheralSetId: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        },
      ],
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const quantityIssue = result.error.issues.find(
        (i) => i.path[0] === 'quantity',
      );

      expect(quantityIssue).toBeDefined();
      expect(quantityIssue?.message).toMatch(/cannot drop below 4/);
    }
  });

  it('rejects a unit array with duplicate identifiers on edit', () => {
    const result = peripheralProductEditFormSchema.safeParse({
      ...validCreateFormValues,
      units: [
        {
          id: 'unit-uuid-1',
          identifier: 'DRL-001-001',
          serialNumber: '',
          barcode: '',
          peripheralSetId: '',
        },
        {
          id: 'unit-uuid-2',
          identifier: 'DRL-001-001',
          serialNumber: '',
          barcode: '',
          peripheralSetId: '',
        },
      ],
    });

    expect(result.success).toBe(false);
  });
});

describe('buildCreatePayload', () => {
  it('saves draft status, product metadata and the attachment separately from the photo', () => {
    const payload = buildCreatePayload(
      {
        ...validCreateFormValues,
        status: 'DRAFT',
        series: ' A12 ',
        tags: 'chair',
        description: 'Dental chair',
        attachmentId: 'invoice',
      },
      'photo',
    );

    expect(payload).toMatchObject({
      series: 'A12',
      tags: 'chair',
      description: 'Dental chair',
      fileId: 'photo',
      attachmentId: 'invoice',
    });
    expect(payload.units[0]?.lifecycleStatus).toBe('DRAFT');
    expect(payload).not.toHaveProperty('staffId');
    expect(payload).not.toHaveProperty('roomId');
  });
  it('shapes the create payload the server expects and trims string fields', () => {
    const payload = buildCreatePayload(
      {
        ...validCreateFormValues,
        barcode: '   ',
        invoiceNumber: ' INV-7 ',
      },
      null,
    );

    expect(payload.units).toHaveLength(3);
    expect(payload.units[0]?.lifecycleStatus).toBe('ACTIVE');
    expect(payload.barcode).toBeUndefined();
    expect(payload.invoiceNumber).toBe('INV-7');
    expect(payload.fileId).toBeUndefined();
  });

  it('passes the fileId through when one is provided', () => {
    const payload = buildCreatePayload(validCreateFormValues, 'file-uuid');
    expect(payload.fileId).toBe('file-uuid');
  });

  it('carries per-unit peripheralSetId through so create-with-assignment actually persists', () => {
    const payload = buildCreatePayload(
      {
        ...validCreateFormValues,
        units: [
          {
            identifier: 'DRL-001-001',
            serialNumber: '',
            barcode: '',
            peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          },
          {
            identifier: 'DRL-001-002',
            serialNumber: '',
            barcode: '',
            peripheralSetId: '   ',
          },
          {
            identifier: 'DRL-001-003',
            serialNumber: '',
            barcode: '',
            peripheralSetId: '',
          },
        ],
      },
      null,
    );

    expect(payload.units).toHaveLength(3);
    expect(payload.units[0]?.peripheralSetId).toBe(
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    );
    expect(payload.units[1]?.peripheralSetId).toBeNull();
    expect(payload.units[2]?.peripheralSetId).toBeNull();
  });
});

describe('buildEditPayload', () => {
  it('permits metadata edits when all units have been archived', () => {
    expect(
      peripheralProductEditFormSchema.safeParse({
        ...validCreateFormValues,
        units: [],
      }).success,
    ).toBe(true);
  });
  it('preserves per-unit lifecycle on edit and explicitly clears a removed image', () => {
    const payload = buildEditPayload(
      {
        ...validCreateFormValues,
        units: [
          { identifier: 'U1', lifecycleStatus: 'DRAFT' },
          { identifier: 'U2', lifecycleStatus: 'ACTIVE' },
        ],
      },
      null,
    );

    expect(payload.units.map((unit) => unit.lifecycleStatus)).toEqual([
      'DRAFT',
      'ACTIVE',
    ]);
    expect(payload.fileId).toBeNull();
  });
  it('forwards units with non-empty ids so the server can upsert them', () => {
    const payload = buildEditPayload(
      {
        ...validCreateFormValues,
        units: [
          {
            id: 'unit-uuid-1',
            identifier: 'DRL-001-001',
            serialNumber: 'SN-1',
            barcode: '',
            peripheralSetId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
          },
          {
            id: 'unit-uuid-2',
            identifier: 'DRL-001-002',
            serialNumber: '',
            barcode: '',
            peripheralSetId: '',
          },
        ],
      },
      'file-uuid',
    );

    expect(payload.units).toHaveLength(2);
    expect(payload.units?.[0]?.id).toBe('unit-uuid-1');
    expect(payload.units?.[0]?.peripheralSetId).toBe(
      'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    );
    expect(payload.units?.[1]?.peripheralSetId).toBeNull();
  });

  it('omits id for newly-added units so the server inserts them', () => {
    const payload = buildEditPayload(
      {
        ...validCreateFormValues,
        units: [
          {
            id: '',
            identifier: 'DRL-001-NEW',
            serialNumber: '',
            barcode: '',
            peripheralSetId: '',
          },
        ],
      },
      null,
    );

    expect(payload.units?.[0]?.id).toBeUndefined();
  });
});
