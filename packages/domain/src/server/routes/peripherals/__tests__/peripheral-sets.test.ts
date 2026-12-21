import { afterAll, assert, beforeAll, describe, expect, it } from 'vitest';

import { type DatabaseInstance, createDb } from '@/db';

import {
  archivePeripheralSet,
  archivePeripheralSets,
} from '../handlers/db-operations/commands/archive-peripheral-set.command';
import { archivePeripheralUnits } from '../handlers/db-operations/commands/archive-peripheral-unit.command';
import { insertPeripheralProduct } from '../handlers/db-operations/commands/insert-peripheral-product.command';
import { insertPeripheralSet } from '../handlers/db-operations/commands/insert-peripheral-set.command';
import { updatePeripheralSet } from '../handlers/db-operations/commands/update-peripheral-set.command';
import { getAssignablePeripheralUnits } from '../handlers/db-operations/queries/get-assignable-peripheral-units.query';
import {
  decorateManagedPeripheralSet,
  getManagedPeripheralSet,
} from '../handlers/db-operations/queries/get-managed-peripheral-set.query';
import { getManagedPeripheralSets } from '../handlers/db-operations/queries/get-managed-peripheral-sets.query';
import { getPeripheralSets } from '../handlers/db-operations/queries/get-peripheral-sets.query';

const ORG_ID = 'D4iZ2zI7oIJO5Xdc4RQeNo1I4f6o0bbv';
const VENDOR_ID = '91e2e17b-6c2d-4158-837e-e3e8a6646341';
const ROOM_ID = '33c669d2-9cd5-4710-a587-38a94f242948';
const STAFF_ID = '20dd937c-c11f-4f69-b73d-77933c82f246';

const TEST_SKU_PREFIX = 'TEST-SET-T4-';
const TEST_UNIT_PREFIX = 'TEST-SET-UNIT-';
const RUN_ID = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

let db: DatabaseInstance;

let reservationSeed: {
  staffId: string;
  patientId: string;
  initialTreatmentId: string;
};

const createdReservationIds: string[] = [];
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
  name: `Test Peripheral Set Product ${skuSuffix}`,
  category: 'SUPPORT_EQUIPMENT',
  sku: `${TEST_SKU_PREFIX}${RUN_ID}-${skuSuffix}`,
  barcode: `SET-BC-${RUN_ID}-${skuSuffix}`,
  weight: 1.5,
  purchaseDate: '2024-01-15',
  invoiceNumber: `SET-INV-${RUN_ID}-${skuSuffix}`,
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

const createProductForTest = async (skuSuffix: string, unitCount: number) => {
  const created = await db.transaction().execute(async (trx) => {
    return insertPeripheralProduct(trx, {
      ...buildProductPayload(skuSuffix, unitCount),
      organizationId: ORG_ID,
    });
  });

  createdProductIds.push(created.id);

  const units = await db
    .selectFrom('PeripheralUnit')
    .selectAll()
    .where('PeripheralUnit.peripheralId', '=', created.id)
    .orderBy('PeripheralUnit.createdAt', 'asc')
    .execute();

  for (const unit of units) {
    createdUnitIds.push(unit.id);
  }

  return { product: created, units };
};

const createSetForTest = async (suffix: string, unitIds: string[] = []) => {
  const created = await db.transaction().execute(async (trx) => {
    return insertPeripheralSet(trx, {
      name: `Test PeripheralSet ${suffix} ${RUN_ID}`,
      description: `Description ${suffix}`,
      unitIds,
      organizationId: ORG_ID,
    });
  });

  createdSetIds.push(created.id);

  return created;
};

const createInactiveSetForTest = async (suffix: string) => {
  const created = await db
    .insertInto('PeripheralSet')
    .values({
      name: `Test Inactive PeripheralSet ${suffix} ${RUN_ID}`,
      description: `Inactive description ${suffix}`,
      isActive: false,
      organizationId: ORG_ID,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  createdSetIds.push(created.id);

  return created;
};

const createReservationForSet = async (setId: string, suffix: string) => {
  const startTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

  const created = await db
    .insertInto('Reservation')
    .values({
      note: `PeripheralSet reservation ${suffix}`,
      status: 'PENDING',
      staffId: reservationSeed.staffId,
      patientId: reservationSeed.patientId,
      initialTreatmentId: reservationSeed.initialTreatmentId,
      organizationId: ORG_ID,
      duration: 1,
      startTime,
      endTime,
      peripheralSetId: setId,
    })
    .returning(['id', 'peripheralSetId'])
    .executeTakeFirstOrThrow();

  createdReservationIds.push(created.id);

  return created;
};

beforeAll(async () => {
  db = createDb({ databaseUrl: dbUrl as string });

  const seedReservation = await db
    .selectFrom('Reservation')
    .select(['staffId', 'patientId', 'initialTreatmentId'])
    .where('Reservation.organizationId', '=', ORG_ID)
    .where('Reservation.isArchived', '=', false)
    .executeTakeFirst();

  if (!seedReservation) {
    throw new Error(
      'Expected at least one non-archived reservation fixture in the dev DB for PeripheralSet reservation tests.',
    );
  }

  reservationSeed = seedReservation;
});

afterAll(async () => {
  if (createdReservationIds.length > 0) {
    await db
      .deleteFrom('Reservation')
      .where('Reservation.id', 'in', createdReservationIds)
      .execute();
  }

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

describe('managed PeripheralSet list', () => {
  it('summarizes all matching sets and filters empty sets before pagination', async () => {
    const { units } = await createProductForTest('summary', 2);
    assert(units[0] && units[1]);
    const search = `summary-${RUN_ID}`;

    const filled = await createSetForTest(
      search,
      units.map((unit) => unit.id),
    );

    const empty = await createSetForTest(`${search}-empty`);

    const list = (hasUnits?: boolean) =>
      getManagedPeripheralSets({
        ctx: { db, session: null, organizationId: ORG_ID },
        input: {
          page: 1,
          perPage: 1,
          excludeTotalCount: false,
          search,
          hasUnits,
        },
      });

    expect(await list()).toMatchObject({
      count: 2,
      hasNextPage: true,
      summary: { units: 2, withUnits: 1 },
    });
    expect(await list(true)).toMatchObject({
      count: 1,
      items: [{ id: filled.id }],
    });
    expect(await list(false)).toMatchObject({
      count: 1,
      summary: { units: 0, withUnits: 0 },
      items: [{ id: empty.id }],
    });
  });

  it('paginates assignable units and excludes drafts, archived, assigned and foreign rows', async () => {
    const { units, product } = await createProductForTest('picker', 5);
    assert(units[0] && units[1] && units[2] && units[3] && units[4]);
    await createSetForTest('picker', [units[0].id]);
    await archivePeripheralUnits(db, {
      ids: [units[1].id],
      organizationId: ORG_ID,
    });
    await db
      .updateTable('PeripheralUnit')
      .set({ lifecycleStatus: 'DRAFT' })
      .where('id', '=', units[2].id)
      .execute();

    const list = (
      page: number,
      search = product.sku,
      organizationId = ORG_ID,
    ) =>
      getAssignablePeripheralUnits({
        ctx: { db, session: null, organizationId },
        input: { page, perPage: 1, search },
      });

    const first = await list(1);
    const last = await list(2);
    expect(first.hasNextPage).toBe(true);
    expect(last.hasNextPage).toBe(false);
    expect([...first.items, ...last.items].map((row) => row.id).sort()).toEqual(
      units
        .slice(3)
        .map((row) => row.id)
        .sort(),
    );
    expect((await list(1, units[3].identifier)).items[0]?.id).toBe(units[3].id);
    expect((await list(1, product.sku, 'another-org')).items).toEqual([]);
    await db
      .updateTable('Peripheral')
      .set({ isActive: false })
      .where('id', '=', product.id)
      .execute();
    expect((await list(1)).items).toEqual([]);
  });

  it('active list excludes inactive sets by default', async () => {
    const activeSet = await createSetForTest('managed-list-active');
    const inactiveSet = await createInactiveSetForTest('managed-list-inactive');

    const result = await getManagedPeripheralSets({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { page: 1, perPage: 50, excludeTotalCount: true },
    });

    const ids = result.items.map((item) => item.id);
    expect(ids).toContain(activeSet.id);
    expect(ids).not.toContain(inactiveSet.id);
  });
});

describe('createPeripheralSet (create)', () => {
  it('creates a set with assigned units transactionally', async () => {
    const { units } = await createProductForTest('create-set', 2);
    assert(units[0] && units[1]);

    const created = await createSetForTest(
      'create-success',
      units.map((unit) => unit.id),
    );

    const row = await getManagedPeripheralSet(db, {
      id: created.id,
      organizationId: ORG_ID,
    });

    assert(row);
    const decorated = decorateManagedPeripheralSet(row);
    expect(decorated.assignedUnitCount).toBe(2);
    expect(decorated.groupedAssignedUnits).toHaveLength(1);
    expect(decorated.groupedAssignedUnits[0]?.units).toHaveLength(2);

    const assignedUnits = await db
      .selectFrom('PeripheralUnit')
      .select(['id', 'peripheralSetId'])
      .where(
        'PeripheralUnit.id',
        'in',
        units.map((unit) => unit.id),
      )
      .execute();

    expect(
      assignedUnits.every((unit) => unit.peripheralSetId === created.id),
    ).toBe(true);
  });

  it('assigning an inactive unit via create fails with typed error PERIPHERAL_UNIT_INACTIVE', async () => {
    const { units } = await createProductForTest('create-inactive-unit', 1);
    assert(units[0]);
    const target = units[0];

    await archivePeripheralUnits(db, {
      ids: [target.id],
      organizationId: ORG_ID,
    });

    await expect(
      db.transaction().execute(async (trx) => {
        return insertPeripheralSet(trx, {
          name: `Create inactive unit set ${RUN_ID}`,
          description: 'Should fail',
          unitIds: [target.id],
          organizationId: ORG_ID,
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_UNIT_INACTIVE' },
    });
  });
});

describe('updatePeripheralSet (update)', () => {
  it('can add and remove unit assignments', async () => {
    const { units } = await createProductForTest('update-set', 3);
    const [first, second] = units;
    assert(first && second);
    const set = await createSetForTest('update-start', [first.id]);

    await db.transaction().execute(async (trx) => {
      return updatePeripheralSet(trx, {
        id: set.id,
        name: 'Updated PeripheralSet Name',
        description: 'Updated description',
        unitIds: [first.id, second.id],
        organizationId: ORG_ID,
      });
    });

    let assignedUnits = await db
      .selectFrom('PeripheralUnit')
      .select(['id', 'peripheralSetId'])
      .where('PeripheralUnit.id', 'in', [first.id, second.id])
      .orderBy('PeripheralUnit.id', 'asc')
      .execute();

    expect(assignedUnits.map((unit) => unit.peripheralSetId)).toEqual([
      set.id,
      set.id,
    ]);

    await db.transaction().execute(async (trx) => {
      return updatePeripheralSet(trx, {
        id: set.id,
        unitIds: [second.id],
        organizationId: ORG_ID,
      });
    });

    assignedUnits = await db
      .selectFrom('PeripheralUnit')
      .select(['id', 'peripheralSetId'])
      .where('PeripheralUnit.id', 'in', [first.id, second.id])
      .orderBy('PeripheralUnit.id', 'asc')
      .execute();

    expect(assignedUnits).toEqual(
      expect.arrayContaining([
        { id: first.id, peripheralSetId: null },
        { id: second.id, peripheralSetId: set.id },
      ]),
    );
  });

  it('rolls back metadata if a selected unit is no longer available', async () => {
    const { units } = await createProductForTest('taken', 1);
    const taken = units.map((unit) => unit.id);
    await createSetForTest('other', taken);
    const set = await createSetForTest('rollback');
    await expect(
      db.transaction().execute((trx) =>
        updatePeripheralSet(trx, {
          organizationId: ORG_ID,
          id: set.id,
          name: 'Unsaved',
          unitIds: taken,
        }),
      ),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_UNIT_ALREADY_ASSIGNED' },
    });
    expect(
      await getManagedPeripheralSet(db, { id: set.id, organizationId: ORG_ID }),
    ).toMatchObject({ name: set.name, assignedUnits: [] });
  });

  it('keeps archived unit history when the editor releases every visible unit', async () => {
    const { units } = await createProductForTest('archived', 2);
    assert(units[0] && units[1]);

    const set = await createSetForTest(
      'archived',
      units.map((u) => u.id),
    );

    await archivePeripheralUnits(db, {
      ids: [units[0].id],
      organizationId: ORG_ID,
    });
    await db.transaction().execute((trx) =>
      updatePeripheralSet(trx, {
        organizationId: ORG_ID,
        id: set.id,
        unitIds: [],
        description: null,
      }),
    );

    const assigned = await db
      .selectFrom('PeripheralUnit')
      .select('id')
      .where('peripheralSetId', '=', set.id)
      .execute();

    expect(assigned).toEqual([{ id: units[0].id }]);
    expect(
      await getManagedPeripheralSet(db, { id: set.id, organizationId: ORG_ID }),
    ).toMatchObject({ assignedUnits: [], description: null });
  });

  it('removing a unit unassigns it and does not archive it', async () => {
    const { units } = await createProductForTest('remove-unit', 2);
    const [first, second] = units;
    assert(first && second);

    const set = await createSetForTest(
      'remove-unit-set',
      units.map((unit) => unit.id),
    );

    await db.transaction().execute(async (trx) => {
      return updatePeripheralSet(trx, {
        id: set.id,
        unitIds: [second.id],
        organizationId: ORG_ID,
      });
    });

    const removedUnit = await db
      .selectFrom('PeripheralUnit')
      .select(['id', 'peripheralSetId', 'isActive', 'lifecycleStatus'])
      .where('PeripheralUnit.id', '=', first.id)
      .executeTakeFirstOrThrow();

    expect(removedUnit.peripheralSetId).toBeNull();
    expect(removedUnit.isActive).toBe(true);
    expect(removedUnit.lifecycleStatus).toBe('ACTIVE');
  });

  it('assigning an inactive unit via update fails with typed error PERIPHERAL_UNIT_INACTIVE', async () => {
    const { units } = await createProductForTest('update-inactive-unit', 1);
    assert(units[0]);
    const target = units[0];
    const set = await createSetForTest('update-inactive-unit-set');

    await archivePeripheralUnits(db, {
      ids: [target.id],
      organizationId: ORG_ID,
    });

    await expect(
      db.transaction().execute(async (trx) => {
        return updatePeripheralSet(trx, {
          id: set.id,
          unitIds: [target.id],
          organizationId: ORG_ID,
        });
      }),
    ).rejects.toMatchObject({
      causeData: { code: 'PERIPHERAL_UNIT_INACTIVE' },
    });
  });
});

describe('archivePeripheralSet (archive)', () => {
  it('preserves reservation rows and excludes the set from active lists while keeping detail readable', async () => {
    const { units } = await createProductForTest('archive-set', 1);
    assert(units[0]);
    const set = await createSetForTest('archive-detail', [units[0].id]);
    const reservation = await createReservationForSet(set.id, 'archive-detail');

    const before = await db
      .selectFrom('Reservation')
      .select(['id', 'peripheralSetId'])
      .where('Reservation.id', '=', reservation.id)
      .executeTakeFirstOrThrow();

    const archived = await archivePeripheralSet(db, {
      id: set.id,
      organizationId: ORG_ID,
    });

    expect(archived?.isActive).toBe(false);

    const detail = await getManagedPeripheralSet(db, {
      id: set.id,
      organizationId: ORG_ID,
    });

    expect(detail).toBeDefined();
    expect(detail?.isActive).toBe(false);
    expect(Number(detail?.reservationCount)).toBe(1);
    expect(detail?.recentReservations.map((item) => item.id)).toContain(
      reservation.id,
    );

    const after = await db
      .selectFrom('Reservation')
      .select(['id', 'peripheralSetId'])
      .where('Reservation.id', '=', reservation.id)
      .executeTakeFirstOrThrow();

    expect(after).toEqual(before);

    const managedList = await getManagedPeripheralSets({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: { page: 1, perPage: 50, excludeTotalCount: true },
    });

    expect(managedList.items.map((item) => item.id)).not.toContain(set.id);
  });

  it('inactive set is absent from active selectors', async () => {
    const set = await createSetForTest('selector-exclusion');

    await archivePeripheralSet(db, {
      id: set.id,
      organizationId: ORG_ID,
    });

    const selectorSets = await getPeripheralSets({
      ctx: { db, session: null, organizationId: ORG_ID },
      input: {},
    });

    expect(selectorSets.items.map((item) => item.id)).not.toContain(set.id);
  });

  it('archives multiple sets in one call', async () => {
    const setA = await createSetForTest('archive-batch-a');
    const setB = await createSetForTest('archive-batch-b');

    const updated = await archivePeripheralSets(db, {
      ids: [setA.id, setB.id],
      organizationId: ORG_ID,
    });

    expect(updated).toHaveLength(2);
    expect(updated.every((set) => set.isActive === false)).toBe(true);
  });
});
