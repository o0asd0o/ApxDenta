import type { DatabaseInstance } from '@/db';
import type { CreatePeripheralProductParams } from '../../create-peripheral-product';

// `Kysely<DB>` and `Transaction<DB>` share the same builder surface for the
// operations we use (insertInto/updateTable/selectFrom). We type the helper
// loosely as `DatabaseInstance` so callers can pass either.
type AnyDb = DatabaseInstance;

/**
 * Inserts a peripheral product and its unit array atomically. New units are
 * `isActive=true` and adopt the `ACTIVE` lifecycleStatus so they participate
 * in default active lists immediately. The unique key
 * (organizationId, peripheralId, identifier) is enforced by the DB; this
 * command does not pre-check identifier uniqueness — that responsibility is
 * on the Zod superRefine (within-product duplicates) and the caller's
 * transaction.
 */
export const insertPeripheralProduct = async (
  db: AnyDb,
  params: CreatePeripheralProductParams['input'] & { organizationId: string },
) => {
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
      fileId: params.fileId ?? null,
      organizationId: params.organizationId,
      isActive: true,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  const units = params.units ?? [];
  if (units.length > 0) {
    await db
      .insertInto('PeripheralUnit')
      .values(
        units.map((u) => ({
          organizationId: params.organizationId,
          peripheralId: created.id,
          peripheralSetId: null,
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
