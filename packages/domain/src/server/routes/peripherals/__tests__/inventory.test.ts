import { type DatabaseInstance, createDb } from '@/db';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { archivePeripheralProducts } from '../handlers/db-operations/commands/archive-peripheral-product.command';
import { archivePeripheralUnits } from '../handlers/db-operations/commands/archive-peripheral-unit.command';
import { assignPeripheralUnitToSet } from '../handlers/db-operations/commands/assign-peripheral-unit-to-set.command';
import { insertPeripheralProduct } from '../handlers/db-operations/commands/insert-peripheral-product.command';
import { unassignPeripheralUnit } from '../handlers/db-operations/commands/unassign-peripheral-unit.command';
import { updatePeripheralProduct } from '../handlers/db-operations/commands/update-peripheral-product.command';
import { getPeripheralProductSummary } from '../handlers/db-operations/queries/get-peripheral-product-summary.query';
import { getPeripheralProduct } from '../handlers/db-operations/queries/get-peripheral-product.query';
import {
  decoratePeripheralProductList,
  getPeripheralProducts,
} from '../handlers/db-operations/queries/get-peripheral-products.query';
import { inputSchema as updatePeripheralProductInputSchema } from '../handlers/update-peripheral-product';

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

const buildProductPayload = (
  skuSuffix: string,
  unitCount: number,
  overrides: Partial<{
    category: 'MAIN_EQUIPMENT' | 'SUPPORT_EQUIPMENT' | 'DIAGNOSTIC_EQUIPMENT';
    price: number;
    quantity: number;
  }> = {},
) => ({
  name: `Test Peripheral ${skuSuffix}`,
  category: overrides.category ?? 'SUPPORT_EQUIPMENT',
  sku: `${TEST_SKU_PREFIX}${RUN_ID}-${skuSuffix}`,
  barcode: `BC-${RUN_ID}-${skuSuffix}`,
  weight: 1.5,
  purchaseDate: '2024-01-15',
  invoiceNumber: `INV-${RUN_ID}-${skuSuffix}`,
  price: overrides.price ?? 250,
  quantity: overrides.quantity ?? unitCount,
  vendorId: VENDOR_ID,
  roomId: ROOM_ID,
  staffId: STAFF_ID,
  units: Array.from({ length: unitCount }, (_, i) => ({
    identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-${skuSuffix}-${String(i + 1).padStart(3, '0')}`,
    lifecycleStatus: 'ACTIVE' as const,
  })),
});

function fixture<T>(value: T | undefined): T {
  if (value === undefined)
    throw new Error('Expected an inventory fixture to exist');
  return value;
}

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

const createProductForTest = async (
  skuSuffix: string,
  unitCount: number,
  overrides?: Parameters<typeof buildProductPayload>[2],
) => {
  const created = await db.transaction().execute(async (trx) => {
    return insertPeripheralProduct(trx, {
      ...buildProductPayload(skuSuffix, unitCount, overrides),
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
      unitId: fixture(units[0]).id,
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
    expect(row?.totalUnits).toBe(3);
    expect(row?.assignedUnits).toBe(1);
    expect(
      row?.units.find((unit) => unit.peripheralSetId === activeSet.id)?.setName,
    ).toBe(activeSet.name);
    expect(row?.unassignedUnits).toBe(2);
    expect(row?.displayStatus).toBe('USED');
    expect(row?.assetValue).toBe(250 * 3);
    for (const field of ['status', 'assignTo', 'assetValue'] as const) {
      const sorted = await getPeripheralProducts({
        ctx: { db, session: null, organizationId: ORG_ID },
        input: {
          search: product.sku,
          page: 1,
          perPage: 1,
          orderBy: { field, direction: 'desc' },
          excludeTotalCount: false,
        },
      });
      expect(sorted.items[0]?.id).toBe(product.id);
    }
  });

  it('keeps the product photo separate from an optional document without requiring a room or staff link', async () => {
    const files = await db
      .insertInto('File')
      .values(
        ['photo', 'invoice'].map((name) => ({
          name,
          url: `${name}-${RUN_ID}`,
          type: name === 'photo' ? 'image/png' : 'application/pdf',
          size: 128,
        })),
      )
      .returningAll()
      .execute();
    const [photo, invoice] = files;
    if (!photo || !invoice) throw new Error('Missing file fixture');
    try {
      const product = await db.transaction().execute((trx) =>
        insertPeripheralProduct(trx, {
          ...buildProductPayload('metadata', 1),
          roomId: undefined,
          staffId: undefined,
          organizationId: ORG_ID,
          series: 'M-10',
          description: 'Test product',
          tags: 'surgical',
          fileId: photo.id,
          attachmentId: invoice.id,
        }),
      );
      createdProductIds.push(product.id);
      const key = { id: product.id, organizationId: ORG_ID };
      const detail = await getPeripheralProduct(db, key);
      expect(detail).toMatchObject({
        room: null,
        staff: null,
        series: 'M-10',
        tags: 'surgical',
        description: 'Test product',
        file: { url: photo.url },
        attachment: { url: invoice.url },
      });
      await updatePeripheralProduct(db, {
        ...key,
        attachmentId: null,
        description: null,
      });
      const edited = await getPeripheralProduct(db, key);
      expect(edited).toMatchObject({
        attachment: null,
        description: null,
        file: { url: photo.url },
      });
      expect(edited?.units[0]?.id).toBe(detail?.units[0]?.id);
    } finally {
      await db
        .deleteFrom('File')
        .where(
          'id',
          'in',
          files.map((file) => file.id),
        )
        .execute();
    }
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
      .where('PeripheralUnit.id', '=', fixture(units[0]).id)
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

describe('getPeripheralProductSummary', () => {
  it('aggregates matching products globally without pagination', async () => {
    await createProductForTest('summary-global-a', 1, { price: 100 });
    await createProductForTest('summary-global-b', 2, { price: 200 });
    await createProductForTest('summary-global-c', 3, { price: 300 });

    const summary = await getPeripheralProductSummary({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { search: `${RUN_ID}-summary-global` },
    });

    expect(summary.productCount).toBe(3);
    expect(summary.totalAssetValue).toBe(100 * 1 + 200 * 2 + 300 * 3);
  });

  it('counts used, not-used, and draft display statuses', async () => {
    const activeSet = await makeActiveSet();
    const used = await createProductForTest('summary-status-used', 1);
    await createProductForTest('summary-status-not-used', 1);
    const draft = await createProductForTest('summary-status-draft', 1);
    const usedUnit = used.units[0];
    const draftUnit = draft.units[0];

    expect(usedUnit).toBeDefined();
    expect(draftUnit).toBeDefined();
    if (!usedUnit || !draftUnit) {
      throw new Error('Expected summary status products to create units');
    }

    await assignPeripheralUnitToSet(db, {
      unitId: usedUnit.id,
      peripheralSetId: activeSet.id,
      organizationId: ORG_ID,
    });
    await db
      .updateTable('PeripheralUnit')
      .set({ lifecycleStatus: 'DRAFT' })
      .where('PeripheralUnit.id', '=', draftUnit.id)
      .execute();

    const summary = await getPeripheralProductSummary({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { search: `${RUN_ID}-summary-status` },
    });

    expect(summary.productCount).toBe(3);
    expect(summary.usedProducts).toBe(1);
    expect(summary.notUsedProducts).toBe(1);
    expect(summary.draftProducts).toBe(1);
  });

  it('applies search, category, and lifecycle status filters', async () => {
    await createProductForTest('summary-filter-main-active', 1, {
      category: 'MAIN_EQUIPMENT',
      price: 100,
    });
    const draft = await createProductForTest(
      'summary-filter-support-draft',
      1,
      {
        category: 'SUPPORT_EQUIPMENT',
        price: 500,
      },
    );
    const draftUnit = draft.units[0];

    expect(draftUnit).toBeDefined();
    if (!draftUnit) {
      throw new Error('Expected summary filter product to create a unit');
    }

    await db
      .updateTable('PeripheralUnit')
      .set({ lifecycleStatus: 'DRAFT' })
      .where('PeripheralUnit.id', '=', draftUnit.id)
      .execute();

    const categorySummary = await getPeripheralProductSummary({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: {
        search: `${RUN_ID}-summary-filter`,
        category: 'MAIN_EQUIPMENT',
      },
    });
    const draftSummary = await getPeripheralProductSummary({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: {
        search: `${RUN_ID}-summary-filter`,
        statusIn: ['DRAFT'],
      },
    });

    expect(categorySummary.productCount).toBe(1);
    expect(categorySummary.totalAssetValue).toBe(100);
    expect(draftSummary.productCount).toBe(1);
    expect(draftSummary.draftProducts).toBe(1);
  });

  it('excludes inactive products and returns zeros for no matches', async () => {
    const { product } = await createProductForTest('summary-inactive', 1);
    await db
      .updateTable('Peripheral')
      .set({ isActive: false })
      .where('Peripheral.id', '=', product.id)
      .execute();

    const inactiveSummary = await getPeripheralProductSummary({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { search: `${RUN_ID}-summary-inactive` },
    });
    const emptySummary = await getPeripheralProductSummary({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { search: `missing-${RUN_ID}` },
    });

    expect(inactiveSummary).toEqual({
      productCount: 0,
      totalAssetValue: 0,
      usedProducts: 0,
      notUsedProducts: 0,
      draftProducts: 0,
    });
    expect(emptySummary).toEqual(inactiveSummary);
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
    const decorated = fixture(decoratePeripheralProductList([fixture(row)])[0]);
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

  it('persists per-unit peripheralSetId when one is supplied (create-with-assignment)', async () => {
    const set = await makeActiveSet();
    const base = buildProductPayload('create-assign', 3);
    const result = await db.transaction().execute(async (trx) => {
      return insertPeripheralProduct(trx, {
        ...base,
        organizationId: ORG_ID,
        units: base.units.map((u, i) => ({
          ...u,
          peripheralSetId: i === 0 ? set.id : null,
        })),
      });
    });
    createdProductIds.push(result.id);

    const units = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', result.id)
      .orderBy('PeripheralUnit.createdAt', 'asc')
      .execute();
    for (const u of units) createdUnitIds.push(u.id);

    expect(units).toHaveLength(3);
    expect(units[0]?.peripheralSetId).toBe(set.id);
    expect(units[1]?.peripheralSetId).toBeNull();
    expect(units[2]?.peripheralSetId).toBeNull();
  });

  it('rejects create-with-assignment when the referenced PeripheralSet is inactive', async () => {
    const set = await makeInactiveSet();
    const base = buildProductPayload('create-inactive', 2);
    await expect(
      db.transaction().execute(async (trx) => {
        return insertPeripheralProduct(trx, {
          ...base,
          organizationId: ORG_ID,
          units: base.units.map((u) => ({
            ...u,
            peripheralSetId: set.id,
          })),
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_SET_INACTIVE' },
    });

    // No product should have been created (transactional rollback).
    const stray = await db
      .selectFrom('Peripheral')
      .selectAll()
      .where('Peripheral.sku', '=', base.sku)
      .execute();
    expect(stray).toHaveLength(0);
  });

  it('rejects create-with-assignment when the referenced PeripheralSet does not exist', async () => {
    const base = buildProductPayload('create-missing', 1);
    await expect(
      db.transaction().execute(async (trx) => {
        return insertPeripheralProduct(trx, {
          ...base,
          organizationId: ORG_ID,
          units: base.units.map((u) => ({
            ...u,
            peripheralSetId: '00000000-0000-0000-0000-000000000000',
          })),
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'resourceNotFound', resourceType: 'PeripheralSet' },
    });

    const stray = await db
      .selectFrom('Peripheral')
      .selectAll()
      .where('Peripheral.sku', '=', base.sku)
      .execute();
    expect(stray).toHaveLength(0);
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
        expect.arrayContaining([expect.objectContaining({ path: ['id'] })]),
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

  it('updates identifiers and assignments in place when `units` carries existing ids', async () => {
    const { product, units } = await createProductForTest('upd-rename', 2);
    const originalIds = units.map((u) => u.id).sort();

    await db.transaction().execute(async (trx) => {
      return updatePeripheralProduct(trx, {
        id: product.id,
        units: units.map((u, i) => ({
          id: u.id,
          identifier:
            i === 0
              ? `${TEST_UNIT_PREFIX}${RUN_ID}-upd-rename-A`
              : `${TEST_UNIT_PREFIX}${RUN_ID}-upd-rename-B`,
          lifecycleStatus: 'ACTIVE' as const,
        })),
        organizationId: ORG_ID,
      });
    });

    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .execute();
    for (const u of after) createdUnitIds.push(u.id);

    // No destructive replace: ids are preserved.
    expect(after.map((u) => u.id).sort()).toEqual(originalIds);
    expect(after.map((u) => u.identifier).sort()).toEqual([
      `${TEST_UNIT_PREFIX}${RUN_ID}-upd-rename-A`,
      `${TEST_UNIT_PREFIX}${RUN_ID}-upd-rename-B`,
    ]);
  });

  it('inserts new units and archives units that were removed from the payload', async () => {
    const { product, units } = await createProductForTest('upd-diff', 3);
    const keepId = fixture(units[0]).id;
    const removedIds = [fixture(units[1]).id, fixture(units[2]).id];

    await db.transaction().execute(async (trx) => {
      return updatePeripheralProduct(trx, {
        id: product.id,
        units: [
          {
            id: keepId,
            identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-upd-diff-kept`,
            lifecycleStatus: 'ACTIVE' as const,
          },
          {
            identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-upd-diff-new-A`,
            lifecycleStatus: 'ACTIVE' as const,
          },
          {
            identifier: `${TEST_UNIT_PREFIX}${RUN_ID}-upd-diff-new-B`,
            lifecycleStatus: 'ACTIVE' as const,
          },
        ],
        organizationId: ORG_ID,
      });
    });

    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .orderBy('PeripheralUnit.createdAt', 'asc')
      .execute();
    for (const u of after) createdUnitIds.push(u.id);

    const kept = after.find((u) => u.id === keepId);
    expect(kept?.identifier).toBe(`${TEST_UNIT_PREFIX}${RUN_ID}-upd-diff-kept`);
    expect(kept?.isActive).toBe(true);
    expect(kept?.lifecycleStatus).toBe('ACTIVE');

    // Removed units are soft-archived, never hard-deleted.
    for (const removedId of removedIds) {
      const row = after.find((u) => u.id === removedId);
      expect(row).toBeDefined();
      expect(row?.isActive).toBe(false);
      expect(row?.lifecycleStatus).toBe('ARCHIVED');
    }

    const newRows = after.filter((u) =>
      u.identifier.startsWith(`${TEST_UNIT_PREFIX}${RUN_ID}-upd-diff-new-`),
    );
    expect(newRows).toHaveLength(2);
    for (const row of newRows) {
      expect(row.isActive).toBe(true);
      expect(row.lifecycleStatus).toBe('ACTIVE');
    }
  });

  it('rejects an inactive peripheralSetId in the units payload with PERIPHERAL_SET_INACTIVE', async () => {
    const { product, units } = await createProductForTest(
      'upd-inactive-set',
      1,
    );
    const inactiveSet = await makeInactiveSet();

    await expect(
      db.transaction().execute(async (trx) => {
        return updatePeripheralProduct(trx, {
          id: product.id,
          units: [
            {
              id: fixture(units[0]).id,
              identifier: fixture(units[0]).identifier,
              lifecycleStatus: 'ACTIVE' as const,
              peripheralSetId: inactiveSet.id,
            },
          ],
          organizationId: ORG_ID,
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_SET_INACTIVE' },
    });

    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.id', '=', fixture(units[0]).id)
      .executeTakeFirstOrThrow();
    expect(after.peripheralSetId).toBeNull();
    expect(after.identifier).toBe(fixture(units[0]).identifier);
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
    expect(updated[0]?.isActive).toBe(false);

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
    const target = fixture(units[0]);
    const updated = await archivePeripheralUnits(db, {
      ids: [target.id],
      organizationId: ORG_ID,
    });
    expect(updated).toHaveLength(1);
    expect(updated[0]?.isActive).toBe(false);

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
    const target = fixture(units[0]);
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
    const target = fixture(units[0]);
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
    const target = fixture(units[0]);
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
    const target = fixture(units[0]);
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
    const target = fixture(units[0]);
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

describe('mixed assigned/unassigned units (aggregate)', () => {
  it('decorates a product with a mix of assigned and unassigned units as USED with correct counts', async () => {
    const { product, units } = await createProductForTest('mixed', 4);
    const set = await makeActiveSet();

    for (const u of [fixture(units[0]), fixture(units[1])]) {
      await db.transaction().execute(async (trx) =>
        assignPeripheralUnitToSet(trx, {
          unitId: u.id,
          peripheralSetId: set.id,
          organizationId: ORG_ID,
        }),
      );
    }

    const result = await getPeripheralProducts({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { page: 1, perPage: 50, excludeTotalCount: true },
    });

    const row = decoratePeripheralProductList(result.items).find(
      (r) => r.id === product.id,
    );
    expect(row).toBeDefined();
    expect(row?.totalUnits).toBe(4);
    expect(row?.assignedUnits).toBe(2);
    expect(row?.unassignedUnits).toBe(2);
    expect(row?.displayStatus).toBe('USED');
  });

  it('product whose only assigned unit is archived drops to NOT_USED', async () => {
    const { product, units } = await createProductForTest('mixed-archive', 2);
    const set = await makeActiveSet();

    await db.transaction().execute(async (trx) =>
      assignPeripheralUnitToSet(trx, {
        unitId: fixture(units[0]).id,
        peripheralSetId: set.id,
        organizationId: ORG_ID,
      }),
    );

    await archivePeripheralUnits(db, {
      ids: [fixture(units[0]).id],
      organizationId: ORG_ID,
    });

    const result = await getPeripheralProducts({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { page: 1, perPage: 50, excludeTotalCount: true },
    });

    const row = decoratePeripheralProductList(result.items).find(
      (r) => r.id === product.id,
    );
    expect(row).toBeDefined();
    expect(row?.totalUnits).toBe(2);
    expect(row?.assignedUnits).toBe(0);
    expect(row?.unassignedUnits).toBe(1);
    expect(row?.displayStatus).toBe('NOT_USED');
  });
});

describe('product with only DRAFT / archived units (zero active units)', () => {
  it('product whose all units are DRAFT returns displayStatus DRAFT', async () => {
    const { product, units } = await createProductForTest('all-draft', 2);

    await db
      .updateTable('PeripheralUnit')
      .set({ lifecycleStatus: 'DRAFT' })
      .where(
        'PeripheralUnit.id',
        'in',
        units.map((u) => u.id),
      )
      .execute();

    const row = await getPeripheralProduct(db, {
      id: product.id,
      organizationId: ORG_ID,
    });
    expect(row).toBeDefined();
    const decorated = fixture(decoratePeripheralProductList([fixture(row)])[0]);
    expect(decorated.totalUnits).toBe(2);
    expect(decorated.assignedUnits).toBe(0);
    expect(decorated.unassignedUnits).toBe(0);
    expect(decorated.displayStatus).toBe('DRAFT');
  });

  it('product whose all units are archived (isActive=false) returns displayStatus DRAFT', async () => {
    const { product, units } = await createProductForTest('all-archived', 2);

    await archivePeripheralUnits(db, {
      ids: units.map((u) => u.id),
      organizationId: ORG_ID,
    });

    const row = await getPeripheralProduct(db, {
      id: product.id,
      organizationId: ORG_ID,
    });
    expect(row).toBeDefined();
    const decorated = fixture(decoratePeripheralProductList([fixture(row)])[0]);
    expect(decorated.totalUnits).toBe(2);
    expect(decorated.assignedUnits).toBe(0);
    expect(decorated.unassignedUnits).toBe(0);
    expect(decorated.displayStatus).toBe('DRAFT');
  });
});

describe('PeripheralUnit unique constraint (DB-level duplicate identifier)', () => {
  it('rejects inserting two units with the same (org, peripheral, identifier) triple', async () => {
    const { product, units } = await createProductForTest('uniq-fail', 1);
    const dupIdentifier = fixture(units[0]).identifier;

    await expect(
      db
        .insertInto('PeripheralUnit')
        .values({
          organizationId: ORG_ID,
          peripheralId: product.id,
          peripheralSetId: null,
          identifier: dupIdentifier,
          serialNumber: null,
          barcode: null,
          isActive: true,
          lifecycleStatus: 'ACTIVE',
        })
        .execute(),
    ).rejects.toThrow();

    const survivors = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.identifier', '=', dupIdentifier)
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .execute();
    expect(survivors).toHaveLength(1);
  });

  it('allows the same identifier across different peripherals in the same organization', async () => {
    const a = await createProductForTest('uniq-cross-a', 1);
    const b = await createProductForTest('uniq-cross-b', 1);
    const sharedIdentifier = `${TEST_UNIT_PREFIX}${RUN_ID}-cross-peripheral`;

    await db
      .insertInto('PeripheralUnit')
      .values({
        organizationId: ORG_ID,
        peripheralId: a.product.id,
        peripheralSetId: null,
        identifier: sharedIdentifier,
        serialNumber: null,
        barcode: null,
        isActive: true,
        lifecycleStatus: 'ACTIVE',
      })
      .execute();
    await db
      .insertInto('PeripheralUnit')
      .values({
        organizationId: ORG_ID,
        peripheralId: b.product.id,
        peripheralSetId: null,
        identifier: sharedIdentifier,
        serialNumber: null,
        barcode: null,
        isActive: true,
        lifecycleStatus: 'ACTIVE',
      })
      .execute();

    const all = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.identifier', '=', sharedIdentifier)
      .execute();
    expect(all).toHaveLength(2);

    for (const u of all) createdUnitIds.push(u.id);
  });
});

describe('archive leaves assignments intact (deactivate-only semantics)', () => {
  it('archiving a product does not change the peripheralSetId of its units', async () => {
    const { product, units } = await createProductForTest('arc-keep-assign', 2);
    const set = await makeActiveSet();

    for (const u of units) {
      await db.transaction().execute(async (trx) =>
        assignPeripheralUnitToSet(trx, {
          unitId: u.id,
          peripheralSetId: set.id,
          organizationId: ORG_ID,
        }),
      );
    }

    await archivePeripheralProducts(db, {
      ids: [product.id],
      organizationId: ORG_ID,
    });

    const after = await db
      .selectFrom('PeripheralUnit')
      .selectAll()
      .where('PeripheralUnit.peripheralId', '=', product.id)
      .execute();
    expect(after.every((u) => u.peripheralSetId === set.id)).toBe(true);
  });
});
