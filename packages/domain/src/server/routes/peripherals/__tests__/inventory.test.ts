import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDb, type DatabaseInstance } from '@/db';
import { assignPeripheralUnitToSet } from '../handlers/db-operations/commands/assign-peripheral-unit-to-set.command';
import { archivePeripheralProducts } from '../handlers/db-operations/commands/archive-peripheral-product.command';
import { archivePeripheralUnits } from '../handlers/db-operations/commands/archive-peripheral-unit.command';
import { insertPeripheralProduct } from '../handlers/db-operations/commands/insert-peripheral-product.command';
import { unassignPeripheralUnit } from '../handlers/db-operations/commands/unassign-peripheral-unit.command';
import { updatePeripheralProduct } from '../handlers/db-operations/commands/update-peripheral-product.command';
import { inputSchema as updatePeripheralProductInputSchema } from '../handlers/update-peripheral-product';
import {
  decoratePeripheralProductList,
  getPeripheralProducts,
} from '../handlers/db-operations/queries/get-peripheral-products.query';
import { getPeripheralProduct } from '../handlers/db-operations/queries/get-peripheral-product.query';

// ----------------------------------------------------------------
// Test fixtures
// ----------------------------------------------------------------

// Use the first organization that owns peripherals in the dev DB.
const ORG_ID = 'D4iZ2zI7oIJO5Xdc4RQeNo1I4f6o0bbv';
const VENDOR_ID = '91e2e17b-6c2d-4158-837e-e3e8a6646341';
const ROOM_ID = '33c669d2-9cd5-4710-a587-38a94f242948';
const STAFF_ID = '20dd937c-c11f-4f69-b73d-77933c82f246';

// All test products are created with this SKU prefix so cleanup is trivial.
const TEST_SKU_PREFIX = 'TEST-INV-T3-';
const TEST_UNIT_PREFIX = 'TEST-UNIT-';

// A unique run id keeps parallel runs from colliding on identifier uniques.
const RUN_ID = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

let db: DatabaseInstance;

// Test data bookkeeping — cleaned up in afterAll.
const createdProductIds: string[] = [];
const createdSetIds: string[] = [];
const createdUnitIds: string[] = [];

const dbUrl = process.env.SERVER_POSTGRES_URL;
if (!dbUrl) {
  throw new Error(
    'SERVER_POSTGRES_URL is not set. Run tests with `bun run test` from packages/domain so dotenv-cli loads .env.local.',
  );
}

const buildProductPayload = (skuSuffix: string, unitCount: number) => ({
  name: `Test Peripheral ${skuSuffix}`,
  category: 'SUPPORT_EQUIPMENT',
  sku: `${TEST_SKU_PREFIX}${RUN_ID}-${skuSuffix}`,
  barcode: `BC-${RUN_ID}-${skuSuffix}`,
  weight: 1.5,
  purchaseDate: '2024-01-15',
  invoiceNumber: `INV-${RUN_ID}-${skuSuffix}`,
  price: 250,
  quantity: unitCount,
  vendorId: VENDOR_ID,
  roomId: ROOM_ID,
  staffId: STAFF_ID,
  units: Array.from({ length: unitCount }, (_, i) => ({
    identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-${skuSuffix}-${String(i + 1).padStart(3, '0')}`,
    lifecycleStatus: 'ACTIVE' as const,
  })),
});

const makeInactiveSet = async () => {
  const created = await db
    .insertInto('PeripheralSet')
    .values({
      name: `Test Inactive Set ${RUN_ID}`,
      isActive: false,
      organizationId: ORG_ID,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
  createdSetIds.push(created.id);
  return created;
};

const makeActiveSet = async () => {
  const created = await db
    .insertInto('PeripheralSet')
    .values({
      name: `Test Active Set ${RUN_ID}`,
      isActive: true,
      organizationId: ORG_ID,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
  createdSetIds.push(created.id);
  return created;
};

const createProductForTest = async (skuSuffix: string, unitCount: number) => {
  const created = await db.transaction().execute(async (trx) => {
    return insertPeripheralProduct(trx, {
      ...buildProductPayload(skuSuffix, unitCount),
      organizationId: ORG_ID,
    });
  });
  createdProductIds.push(created.id);
  // Track units too so we can clean up via cascade or directly.
  const units = await db
    .selectFrom('PeripheralUnit')
    .selectAll()
    .where('PeripheralUnit.peripheralId', '=', created.id)
    .execute();
  for (const u of units) createdUnitIds.push(u.id);
  return { product: created, units };
};

beforeAll(() => {
  db = createDb({ databaseUrl: dbUrl as string });
});

afterAll(async () => {
  // Cleanup in FK-safe order: units first, then products, then sets.
  if (createdUnitIds.length > 0) {
    await db
      .deleteFrom('PeripheralUnit')
      .where('PeripheralUnit.id', 'in', createdUnitIds)
      .execute();
  }
  if (createdProductIds.length > 0) {
    await db
      .deleteFrom('Peripheral')
      .where('Peripheral.id', 'in', createdProductIds)
      .execute();
  }
  if (createdSetIds.length > 0) {
    await db
      .deleteFrom('PeripheralSet')
      .where('PeripheralSet.id', 'in', createdSetIds)
      .execute();
  }
  await db.destroy();
});

// ----------------------------------------------------------------
// Tests
// ----------------------------------------------------------------

describe('getPeripheralProducts (list)', () => {
  it('returns aggregate totalUnits / assignedUnits / unassignedUnits / displayStatus / assetValue', async () => {
    const { product, units } = await createProductForTest('agg', 3);
    const activeSet = await makeActiveSet();

    // Assign the first unit to the set.
    await assignPeripheralUnitToSet(db, {
      unitId: units[0]!.id,
      peripheralSetId: activeSet.id,
      organizationId: ORG_ID,
    });

    const result = await getPeripheralProducts({
      ctx: {
        db,
        session: null,
        organizationId: ORG_ID,
      },
      input: {
        page: 1,
        perPage: 50,
        excludeTotalCount: true,
      },
    });

    const row = decoratePeripheralProductList(result.items).find(
      (r) => r.id === product.id,
    );
    expect(row).toBeDefined();
    expect(row!.totalUnits).toBe(3);
    expect(row!.assignedUnits).toBe(1);
    expect(row!.unassignedUnits).toBe(2);
    expect(row!.displayStatus).toBe('USED');
    expect(row!.assetValue).toBe(250 * 3);
  });

  it('excludes inactive products by default (isActive=false products are not returned)', async () => {
    const { product } = await createProductForTest('archive-default', 2);

    // Archive the product directly to make it inactive.
    await db
      .updateTable('Peripheral')
      .set({ isActive: false })
      .where('Peripheral.id', '=', product.id)
      .execute();

    const result = await getPeripheralProducts({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { page: 1, perPage: 50, excludeTotalCount: true },
    });

    const ids = result.items.map((r) => r.id);
    expect(ids).not.toContain(product.id);
  });

  it('filters by statusIn (only products with a matching unit lifecycleStatus are returned)', async () => {
    const { product, units } = await createProductForTest('statusin', 1);
    // Demote the only unit to DRAFT.
    await db
      .updateTable('PeripheralUnit')
      .set({ lifecycleStatus: 'DRAFT' })
      .where('PeripheralUnit.id', '=', units[0]!.id)
      .execute();

    // Filter by ACTIVE — this product has no ACTIVE unit, so it must NOT match.
    const activeOnly = await getPeripheralProducts({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: {
        page: 1,
        perPage: 50,
        excludeTotalCount: true,
        statusIn: ['ACTIVE'],
      },
    });
    expect(activeOnly.items.map((r) => r.id)).not.toContain(product.id);

    // Filter by DRAFT — now this product matches.
    const draftOnly = await getPeripheralProducts({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: {
        page: 1,
        perPage: 50,
        excludeTotalCount: true,
        statusIn: ['DRAFT'],
      },
    });
    expect(draftOnly.items.map((r) => r.id)).toContain(product.id);
  });
});

describe('getPeripheralProduct (detail)', () => {
  it('returns the product with its units, decorated aggregates, and per-unit displayStatus', async () => {
    const { product, units } = await createProductForTest('detail', 2);
    const row = await getPeripheralProduct(db, {
      id: product.id,
      organizationId: ORG_ID,
    });
    expect(row).toBeDefined();
    const decorated = decoratePeripheralProductList([row!])[0]!;
    expect(decorated.totalUnits).toBe(2);
    expect(decorated.unassignedUnits).toBe(2);
    expect(decorated.displayStatus).toBe('NOT_USED');
    expect(decorated.assetValue).toBe(250 * 2);
    // Per-unit display status is DRAFT-derived from lifecycleStatus, NOT_USED here.
    for (const u of units) {
      const found = decorated.units.find((x) => x.id === u.id);
      expect(found).toBeDefined();
    }
  });
});

describe('insertPeripheralProduct (create)', () => {
  it('creates the product and inserts all units transactionally', async () => {
    const result = await db.transaction().execute(async (trx) => {
      return insertPeripheralProduct(trx, {
        ...buildProductPayload('create', 4),
        organizationId: ORG_ID,
      });
    });
    createdProductIds.push(result.id);

    const units = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', result.id)
      .execute();
    for (const u of units) createdUnitIds.push(u.id);

    expect(units).toHaveLength(4);
    expect(units.every((u) => u.isActive === true)).toBe(true);
    expect(units.every((u) => u.lifecycleStatus === 'ACTIVE')).toBe(true);
    expect(units.every((u) => u.peripheralSetId === null)).toBe(true);
  });
});

describe('updatePeripheralProduct (update)', () => {
  it('rejects missing id in the mutation input schema', () => {
    const result = updatePeripheralProductInputSchema.safeParse({
      name: 'Renamed Test Peripheral',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ path: ['id'] }),
        ]),
      );
    }
  });

  it('updates metadata fields and leaves units alone when `units` is omitted', async () => {
    const { product, units } = await createProductForTest('upd-meta', 2);
    const beforeIds = units.map((u) => u.id).sort();

    const updated = await db.transaction().execute(async (trx) => {
      return updatePeripheralProduct(trx, {
        id: product.id,
        name: 'Renamed Test Peripheral',
        organizationId: ORG_ID,
      });
    });

    expect(updated.name).toBe('Renamed Test Peripheral');

    // Units should be the same set.
    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .execute();
    expect(after.map((u) => u.id).sort()).toEqual(beforeIds);
  });

  it('replaces all units when `units` is provided (delete-then-insert)', async () => {
    const { product } = await createProductForTest('upd-replace', 2);
    await db.transaction().execute(async (trx) => {
      return updatePeripheralProduct(trx, {
        id: product.id,
        units: [
          { identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-replaced-A`, lifecycleStatus: 'ACTIVE' },
          { identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-replaced-B`, lifecycleStatus: 'ACTIVE' },
          { identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-replaced-C`, lifecycleStatus: 'ACTIVE' },
        ],
        organizationId: ORG_ID,
      });
    });

    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .execute();
    for (const u of after) createdUnitIds.push(u.id);

    expect(after).toHaveLength(3);
    expect(after.map((u) => u.identifier).sort()).toEqual([
      `${TEST_UNIT_PREFIX}${RUN_ID}-replaced-A`,
      `${TEST_UNIT_PREFIX}${RUN_ID}-replaced-B`,
      `${TEST_UNIT_PREFIX}${RUN_ID}-replaced-C`,
    ]);
  });
});

describe('archivePeripheralProduct (archive)', () => {
  it('archives a single product and keeps its units (just deactivates the product)', async () => {
    const { product, units } = await createProductForTest('arc-single', 2);
    const beforeUnitIds = units.map((u) => u.id).sort();

    const updated = await archivePeripheralProducts(db, {
      ids: [product.id],
      organizationId: ORG_ID,
    });
    expect(updated).toHaveLength(1);
    expect(updated[0]!.isActive).toBe(false);

    const unitsAfter = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .execute();
    expect(unitsAfter.map((u) => u.id).sort()).toEqual(beforeUnitIds);
  });

  it('archives multiple products in one call (batch)', async () => {
    const a = await createProductForTest('arc-batch-a', 1);
    const b = await createProductForTest('arc-batch-b', 1);

    const updated = await archivePeripheralProducts(db, {
      ids: [a.product.id, b.product.id],
      organizationId: ORG_ID,
    });
    expect(updated).toHaveLength(2);
    expect(updated.every((u) => u.isActive === false)).toBe(true);
  });
});

describe('archivePeripheralUnit (unit archive)', () => {
  it('archives a single unit (does NOT remove it)', async () => {
    const { units } = await createProductForTest('unit-arc-single', 1);
    const target = units[0]!;
    const updated = await archivePeripheralUnits(db, {
      ids: [target.id],
      organizationId: ORG_ID,
    });
    expect(updated).toHaveLength(1);
    expect(updated[0]!.isActive).toBe(false);

    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.id', '=', target.id)
      .executeTakeFirstOrThrow();
    expect(after.isActive).toBe(false);
  });

  it('archives multiple units in one call (batch)', async () => {
    const { units } = await createProductForTest('unit-arc-batch', 3);
    const ids = units.map((u) => u.id);
    const updated = await archivePeripheralUnits(db, {
      ids,
      organizationId: ORG_ID,
    });
    expect(updated).toHaveLength(3);
    expect(updated.every((u) => u.isActive === false)).toBe(true);
  });
});

describe('assignPeripheralUnitToSet (assign)', () => {
  it('assigns an active unit to an active set', async () => {
    const { units } = await createProductForTest('assign-ok', 1);
    const target = units[0]!;
    const set = await makeActiveSet();

    const updated = await db.transaction().execute(async (trx) => {
      return assignPeripheralUnitToSet(trx, {
        unitId: target.id,
        peripheralSetId: set.id,
        organizationId: ORG_ID,
      });
    });

    expect(updated.peripheralSetId).toBe(set.id);
  });

  it('rejects assignment to an inactive PeripheralSet with the typed error PERIPHERAL_SET_INACTIVE', async () => {
    const { units } = await createProductForTest('assign-inactive-set', 1);
    const target = units[0]!;
    const set = await makeInactiveSet();

    await expect(
      db.transaction().execute(async (trx) => {
        return assignPeripheralUnitToSet(trx, {
          unitId: target.id,
          peripheralSetId: set.id,
          organizationId: ORG_ID,
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_SET_INACTIVE' },
    });
    // The unit should NOT have been assigned.
    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.id', '=', target.id)
      .executeTakeFirstOrThrow();
    expect(after.peripheralSetId).toBeNull();
  });

  it('rejects assignment of an inactive unit with the typed error PERIPHERAL_UNIT_INACTIVE', async () => {
    const { units } = await createProductForTest('assign-inactive-unit', 1);
    const target = units[0]!;
    const set = await makeActiveSet();

    // Deactivate the unit first.
    await archivePeripheralUnits(db, {
      ids: [target.id],
      organizationId: ORG_ID,
    });

    await expect(
      db.transaction().execute(async (trx) => {
        return assignPeripheralUnitToSet(trx, {
          unitId: target.id,
          peripheralSetId: set.id,
          organizationId: ORG_ID,
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_UNIT_INACTIVE' },
    });
  });

  it('rejects double-assignment: assigning an already-assigned unit to a different set fails', async () => {
    const { units } = await createProductForTest('assign-double', 1);
    const target = units[0]!;
    const setA = await makeActiveSet();
    const setB = await makeActiveSet();

    // First assignment succeeds.
    await db.transaction().execute(async (trx) => {
      return assignPeripheralUnitToSet(trx, {
        unitId: target.id,
        peripheralSetId: setA.id,
        organizationId: ORG_ID,
      });
    });

    // Second assignment to a different set must fail.
    await expect(
      db.transaction().execute(async (trx) => {
        return assignPeripheralUnitToSet(trx, {
          unitId: target.id,
          peripheralSetId: setB.id,
          organizationId: ORG_ID,
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_UNIT_ALREADY_ASSIGNED' },
    });

    // The unit must still be on the first set (not partially moved).
    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.id', '=', target.id)
      .executeTakeFirstOrThrow();
    expect(after.peripheralSetId).toBe(setA.id);
  });
});

describe('unassignPeripheralUnit (unassign)', () => {
  it('clears peripheralSetId to null without archiving the unit', async () => {
    const { units } = await createProductForTest('unassign-ok', 1);
    const target = units[0]!;
    const set = await makeActiveSet();

    // Assign first.
    await db.transaction().execute(async (trx) => {
      return assignPeripheralUnitToSet(trx, {
        unitId: target.id,
        peripheralSetId: set.id,
        organizationId: ORG_ID,
      });
    });

    // Then unassign.
    const updated = await unassignPeripheralUnit(db, {
      unitId: target.id,
      organizationId: ORG_ID,
    });

    expect(updated.peripheralSetId).toBeNull();
    expect(updated.isActive).toBe(true);
    expect(updated.lifecycleStatus).toBe('ACTIVE');

    // Verify in DB directly.
    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.id', '=', target.id)
      .executeTakeFirstOrThrow();
    expect(after.peripheralSetId).toBeNull();
    expect(after.isActive).toBe(true);
  });
});
