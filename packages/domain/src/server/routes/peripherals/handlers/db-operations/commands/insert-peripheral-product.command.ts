import type { DB, DatabaseInstance } from '@/db';
import { badRequest, notFound } from '@/server/common/errors';
import type { Transaction } from 'kysely';
import type { CreatePeripheralProductParams } from '../../create-peripheral-product';
import { validateProductVendor } from './validate-product-vendor';

// `Kysely<DB>` and `Transaction<DB>` share the same builder surface for the
// operations we use (insertInto/updateTable/selectFrom). We type the helper
// loosely as `DatabaseInstance` so callers can pass either.
type AnyDb = DatabaseInstance | Transaction<DB>;

type UnitInput = CreatePeripheralProductParams['input']['units'][number];

/**
 * Inserts a peripheral product and its unit array atomically. New units are
 * `isActive=true` and adopt the `ACTIVE` lifecycleStatus so they participate
 * in default active lists immediately. The unique key
 * (organizationId, peripheralId, identifier) is enforced by the DB; this
 * command does not pre-check identifier uniqueness — that responsibility is
 * on the Zod superRefine (within-product duplicates) and the caller's
 * transaction.
 *
 * When a unit carries a non-null `peripheralSetId`, the command verifies
 * the set exists, is active, and belongs to the same organization before
 * persisting the assignment. Assignments to inactive or out-of-org sets
 * fail with the same typed errors as `assignPeripheralUnitToSet` so the
 * create flow cannot bypass the unit-level guard.
 */
export const insertPeripheralProduct = async (
  db: AnyDb,
  params: CreatePeripheralProductParams['input'] & { organizationId: string },
) => {
  if (params.vendorId)
    await validateProductVendor(db, params.vendorId, params.organizationId);
  const created = await db
    .insertInto('Peripheral')
    .values({
      name: params.name,
      category: params.category as never,
      sku: params.sku,
      barcode: params.barcode ?? '',
      weight: params.weight,
      purchaseDate: new Date(params.purchaseDate as string),
      invoiceNumber: params.invoiceNumber ?? '',
      price: params.price,
      quantity: params.quantity,
      vendorId: params.vendorId,
      roomId: params.roomId,
      staffId: params.staffId,
      series: params.series,
      description: params.description,
      tags: params.tags,
      attachmentId: params.attachmentId,
      fileId: params.fileId ?? null,
      organizationId: params.organizationId,
      isActive: true,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  const units = params.units ?? [];
  if (units.length > 0) {
    // Pre-validate any non-null peripheralSetId references so we never
    // insert a unit pointed at an inactive or out-of-org set.
    const uniqueSetIds = Array.from(
      new Set(
        units
          .map((u) => u.peripheralSetId ?? null)
          .filter(
            (id): id is string => typeof id === 'string' && id.length > 0,
          ),
      ),
    );
    if (uniqueSetIds.length > 0) {
      const sets = await db
        .selectFrom('PeripheralSet')
        .select(['id', 'isActive', 'organizationId'])
        .where('PeripheralSet.id', 'in', uniqueSetIds)
        .execute();
      const setById = new Map(sets.map((s) => [s.id, s]));
      for (const id of uniqueSetIds) {
        const set = setById.get(id);
        if (!set) {
          throw notFound('PeripheralSet', { id });
        }
        if (set.organizationId !== params.organizationId) {
          throw notFound('PeripheralSet', { id });
        }
        if (!set.isActive) {
          throw badRequest(
            'PERIPHERAL_SET_INACTIVE',
            'Cannot assign to an inactive PeripheralSet',
          );
        }
      }
    }

    await db
      .insertInto('PeripheralUnit')
      .values(
        units.map((u: UnitInput) => ({
          organizationId: params.organizationId,
          peripheralId: created.id,
          peripheralSetId:
            typeof u.peripheralSetId === 'string' &&
            u.peripheralSetId.length > 0
              ? u.peripheralSetId
              : null,
          identifier: u.identifier,
          serialNumber: u.serialNumber ?? null,
          barcode: u.barcode ?? null,
          isActive: true,
          lifecycleStatus: u.lifecycleStatus ?? 'ACTIVE',
        })),
      )
      .execute();
  }

  return created;
};
