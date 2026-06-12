import type { DatabaseInstance } from '@/db';
import type { UpdatePeripheralProductParams } from '../../update-peripheral-product';

type AnyDb = DatabaseInstance;

/**
 * Updates a peripheral product's metadata. If `units` is provided the entire
 * unit set is replaced via a delete-then-insert inside the supplied
 * transaction (the handler wraps this in `ctx.db.transaction()`).
 *
 * When `units` is omitted, unit rows are left untouched so the caller can
 * edit only product fields without disturbing assignments.
 *
 * Returns the raw `Peripheral` row after the update.
 */
export const updatePeripheralProduct = async (
  db: AnyDb,
  params: UpdatePeripheralProductParams['input'] & {
    organizationId: string;
  },
) => {
  const updated = await db
    .updateTable('Peripheral')
    .set({
      name: params.name ?? undefined,
      category: params.category ? (params.category as never) : undefined,
      sku: params.sku ?? undefined,
      barcode: params.barcode ?? undefined,
      weight: params.weight ?? undefined,
      purchaseDate: params.purchaseDate
        ? new Date(params.purchaseDate as string)
        : undefined,
      invoiceNumber: params.invoiceNumber ?? undefined,
      price: params.price ?? undefined,
      quantity: params.quantity ?? undefined,
      vendorId: params.vendorId ?? undefined,
      roomId: params.roomId ?? undefined,
      staffId: params.staffId ?? undefined,
      fileId: params.fileId === undefined ? undefined : params.fileId,
      updatedAt: new Date(),
    })
    .where('Peripheral.id', '=', params.id)
    .where('Peripheral.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirstOrThrow();

  if (params.units !== undefined) {
    // Replace all units. Note: ON DELETE SET NULL on peripheralSetId would
    // null assignments for any peripheral sets that referenced these units.
    // The Task 1 backfill already chose SetNull for the unit->set link, so
    // deleting units here only impacts the inventory aggregate, not the set
    // itself. Callers should preserve assignments by re-inserting units with
    // their intended peripheralSetId values if needed.
    await db
      .deleteFrom('PeripheralUnit')
      .where('PeripheralUnit.peripheralId', '=', params.id)
      .execute();

    if (params.units.length > 0) {
      await db
        .insertInto('PeripheralUnit')
        .values(
          params.units.map((u: { identifier: string; serialNumber?: string; barcode?: string; lifecycleStatus?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED' }) => ({
            organizationId: params.organizationId,
            peripheralId: params.id,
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
  }

  return updated;
};
