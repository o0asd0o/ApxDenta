import assert from 'node:assert/strict';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type DatabaseInstance, createDb } from '@/db';

import { insertPeripheralProduct } from '../handlers/db-operations/commands/insert-peripheral-product.command';
import { insertPeripheralSet } from '../handlers/db-operations/commands/insert-peripheral-set.command';
import {
  decoratePeripheralProductView,
  getPeripheralProductView,
} from '../handlers/db-operations/queries/get-peripheral-product-view.query';

const ORG_ID = 'D4iZ2zI7oIJO5Xdc4RQeNo1I4f6o0bbv';
const VENDOR_ID = '91e2e17b-6c2d-4158-837e-e3e8a6646341';
const ROOM_ID = '33c669d2-9cd5-4710-a587-38a94f242948';
const STAFF_ID = '20dd937c-c11f-4f69-b73d-77933c82f246';
const WRONG_ORG_ID = 'wrong-org-scope';

const TEST_SKU_PREFIX = 'TEST-VIEW-T5-';
const TEST_UNIT_PREFIX = 'TEST-VIEW-UNIT-';
const RUN_ID = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

const unitIds = <T extends { id: string }>(
  units: readonly T[],
  take: number,
): string[] => units.slice(0, take).map((unit) => unit.id);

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
  name: `Test Peripheral View ${skuSuffix}`,
  category: 'SUPPORT_EQUIPMENT',
  sku: `${TEST_SKU_PREFIX}${RUN_ID}-${skuSuffix}`,
  barcode: `VIEW-BC-${RUN_ID}-${skuSuffix}`,
  weight: 1.5,
  purchaseDate: '2024-01-15',
  invoiceNumber: `VIEW-INV-${RUN_ID}-${skuSuffix}`,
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
      name: `Test PeripheralSet View ${suffix} ${RUN_ID}`,
      description: `Description ${suffix}`,
      unitIds,
      organizationId: ORG_ID,
    });
  });

  createdSetIds.push(created.id);

  return created;
};

const createReservationForSet = async (
  setId: string,
  suffix: string,
  startOffsetHours: number,
  status: 'PENDING' | 'DONE' | 'CANCELLED' | 'NO_SHOW' = 'PENDING',
) => {
  const startTime = new Date(Date.now() + startOffsetHours * 60 * 60 * 1000);
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

  const created = await db
    .insertInto('Reservation')
    .values({
      note: `Peripheral product view reservation ${suffix}`,
      status,
      staffId: reservationSeed.staffId,
      patientId: reservationSeed.patientId,
      initialTreatmentId: reservationSeed.initialTreatmentId,
      organizationId: ORG_ID,
      duration: 1,
      startTime,
      endTime,
      peripheralSetId: setId,
    })
    .returning(['id', 'startTime'])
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
      'Expected at least one non-archived reservation fixture in the dev DB for peripheral product view tests.',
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

describe('getPeripheralProductView', () => {
  it('product with assigned unit and reservation returns assigned set + bounded reservation summary', async () => {
    const { product, units } = await createProductForTest('assigned', 1);
    const set = await createSetForTest('assigned', unitIds(units, 1));

    const createdReservations = await Promise.all(
      Array.from({ length: 12 }, (_, index) =>
        createReservationForSet(
          set.id,
          `assigned-${index + 1}`,
          index - 2,
          index % 2 === 0 ? 'PENDING' : 'DONE',
        ),
      ),
    );

    const row = await getPeripheralProductView(db, {
      id: product.id,
      organizationId: ORG_ID,
    });

    assert(row, 'expected the peripheral product view row');

    const decorated = decoratePeripheralProductView(row);
    expect(decorated.units[0]?.assignedSet).toMatchObject({
      id: set.id,
      name: set.name,
    });
    expect(decorated.assignedUnits).toBe(1);
    expect(decorated.unassignedUnits).toBe(0);
    expect(decorated.displayStatus).toBe('USED');
    expect(decorated.reservationCount).toBe(12);
    expect(decorated.reservationPreview).toHaveLength(10);
    expect(
      decorated.reservationPreview[0]?.startTime.getTime(),
    ).toBeGreaterThanOrEqual(
      decorated.reservationPreview[1]?.startTime.getTime() ?? 0,
    );
    expect(
      decorated.reservationPreview.every(
        (reservation) => reservation.peripheralSetId === set.id,
      ),
    ).toBe(true);
    expect(
      decorated.reservationPreview.map((reservation) => reservation.id),
    ).toEqual(
      createdReservations
        .sort((a, b) => b.startTime.getTime() - a.startTime.getTime())
        .slice(0, 10)
        .map((reservation) => reservation.id),
    );
    expect(decorated.reservationPreview[0]?.doctor).toMatchObject({
      id: reservationSeed.staffId,
    });
    expect(decorated.reservationPreview[0]?.patient).toMatchObject({
      id: reservationSeed.patientId,
    });
    expect(decorated.reservationPreview[0]?.treatment).toMatchObject({
      id: reservationSeed.initialTreatmentId,
    });
  });

  it('product with unassigned units only returns empty reservation preview and count 0', async () => {
    const { product } = await createProductForTest('unassigned', 2);

    const row = await getPeripheralProductView(db, {
      id: product.id,
      organizationId: ORG_ID,
    });

    assert(row, 'expected the peripheral product view row');

    const decorated = decoratePeripheralProductView(row);
    expect(decorated.totalUnits).toBe(2);
    expect(decorated.assignedUnits).toBe(0);
    expect(decorated.unassignedUnits).toBe(2);
    expect(decorated.reservationCount).toBe(0);
    expect(decorated.reservationPreview).toEqual([]);
  });

  it('org scoping works', async () => {
    const { product } = await createProductForTest('scope', 1);

    const row = await getPeripheralProductView(db, {
      id: product.id,
      organizationId: WRONG_ORG_ID,
    });

    expect(row).toBeUndefined();
  });

  it('duplicate reservations are not duplicated in preview if multiple units share same set path', async () => {
    const { product, units } = await createProductForTest('dedupe', 2);
    const set = await createSetForTest('dedupe', unitIds(units, 2));
    const reservationA = await createReservationForSet(set.id, 'dedupe-a', 24);
    const reservationB = await createReservationForSet(set.id, 'dedupe-b', 48);

    const row = await getPeripheralProductView(db, {
      id: product.id,
      organizationId: ORG_ID,
    });

    assert(row, 'expected the peripheral product view row');

    const previewIds = decoratePeripheralProductView(
      row,
    ).reservationPreview.map((reservation) => reservation.id);

    expect(previewIds).toHaveLength(2);
    expect(new Set(previewIds).size).toBe(2);
    expect(previewIds).toEqual([reservationB.id, reservationA.id]);
  });

  it('product with assigned unit on a set that has no reservations returns empty preview and count 0', async () => {
    const { product, units } = await createProductForTest('no-resv', 1);
    await createSetForTest('no-resv', unitIds(units, 1));

    const row = await getPeripheralProductView(db, {
      id: product.id,
      organizationId: ORG_ID,
    });

    assert(row, 'expected the peripheral product view row');

    const decorated = decoratePeripheralProductView(row);
    expect(decorated.assignedUnits).toBe(1);
    expect(decorated.unassignedUnits).toBe(0);
    expect(decorated.displayStatus).toBe('USED');
    expect(decorated.reservationCount).toBe(0);
    expect(decorated.reservationPreview).toEqual([]);
  });
});
