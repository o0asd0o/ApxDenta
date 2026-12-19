import type { DB, DatabaseInstance } from '@/db';
import { badRequest, notFound } from '@/server/common/errors';
import type { Transaction } from 'kysely';
import type { UpdatePeripheralProductParams } from '../../update-peripheral-product';
import { validateProductVendor } from './validate-product-vendor';

type AnyDb = DatabaseInstance | Transaction<DB>;

type ReplaceUnitInput = NonNullable<
  UpdatePeripheralProductParams['input']['units']
>[number];

/**
 * Updates a peripheral product's metadata. Behavior for the `units` field:
 *
 * 1. If `units` is omitted the unit table is left untouched — the caller
 *    can edit only product fields without disturbing assignments. This
 *    is the path used by the routed edit form when the user only changes
 *    metadata; the unit array is also omitted for callers that do not
 *    want a unit write at all.
 *
 * 2. If `units` is provided the command performs a safe, **non-destructive**
 *    reconciliation against the existing unit set:
 *
 *    - **Existing units** (matched by `units[].id`) are UPDATED in place.
 *      Identifier, serial, barcode, lifecycleStatus, and `peripheralSetId`
 *      are all changed. The original `id` and `createdAt` are preserved,
 *      so any downstream reference (e.g. unit-specific reservation preview
 *      history that joins on `PeripheralUnit.id`) keeps resolving.
 *
 *    - **New units** (no `id`) are INSERTED with a generated id. The
 *      product's `quantity` is intentionally not auto-bumped; the form
 *      is responsible for keeping `quantity` in sync with the visible
 *      unit count via the form's quantity floor.
 *
 *    - **Removed units** (existing unit ids that are not present in the
 *      input array) are soft-ARCHIVED by setting `isActive=false` and
 *      `lifecycleStatus='ARCHIVED'`. They are never hard-deleted, so
 *      the unit table remains a complete history of every unit that
 *      ever existed for the product.
 *
 * 3. The same `PeripheralSet` validation as the create path runs for
 *    every non-null `peripheralSetId` in the input: the referenced set
 *    must exist, belong to the same organization, and be active.
 *
 * Returns the raw `Peripheral` row after the metadata update.
 */
export const updatePeripheralProduct = async (
  db: AnyDb,
  params: UpdatePeripheralProductParams['input'] & {
    organizationId: string;
  },
) => {
  if (params.vendorId)
    await validateProductVendor(db, params.vendorId, params.organizationId);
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
      series: params.series,
      description: params.description,
      tags: params.tags,
      attachmentId: params.attachmentId,
      fileId: params.fileId === undefined ? undefined : params.fileId,
      updatedAt: new Date(),
    })
    .where('Peripheral.id', '=', params.id)
    .where('Peripheral.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirstOrThrow();

  if (params.units !== undefined) {
    // ---- Validate the peripheralSetIds in the new unit payload ----
    const uniqueSetIds = Array.from(
      new Set(
        params.units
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

    // ---- Snapshot the existing unit ids for diffing ----
    const existingUnits = await db
      .selectFrom('PeripheralUnit')
      .select(['id'])
      .where('PeripheralUnit.peripheralId', '=', params.id)
      .execute();
    const existingIds = new Set(existingUnits.map((u) => u.id));

    const inputIds = new Set<string>();
    const rowsToInsert: Array<{
      organizationId: string;
      peripheralId: string;
      peripheralSetId: string | null;
      identifier: string;
      serialNumber: string | null;
      barcode: string | null;
      isActive: boolean;
      lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
    }> = [];

    for (const u of params.units) {
      const setId =
        typeof u.peripheralSetId === 'string' && u.peripheralSetId.length > 0
          ? u.peripheralSetId
          : null;
      const lifecycleStatus = u.lifecycleStatus ?? 'ACTIVE';

      if (u.id) {
        // Update-in-place path. The id is org-scoped by the product we
        // already loaded; the org-scope check below defends against
        // a stale or cross-org id by limiting the UPDATE.
        if (!existingIds.has(u.id)) {
          throw notFound('PeripheralUnit', { id: u.id });
        }
        inputIds.add(u.id);
        await db
          .updateTable('PeripheralUnit')
          .set({
            identifier: u.identifier,
            serialNumber: u.serialNumber ?? null,
            barcode: u.barcode ?? null,
            peripheralSetId: setId,
            lifecycleStatus,
            updatedAt: new Date(),
          })
          .where('PeripheralUnit.id', '=', u.id)
          .where('PeripheralUnit.peripheralId', '=', params.id)
          .execute();
      } else {
        // Insert path — only used for newly added draft units.
        rowsToInsert.push({
          organizationId: params.organizationId,
          peripheralId: params.id,
          peripheralSetId: setId,
          identifier: u.identifier,
          serialNumber: u.serialNumber ?? null,
          barcode: u.barcode ?? null,
          isActive: true,
          lifecycleStatus,
        });
      }
    }

    if (rowsToInsert.length > 0) {
      await db.insertInto('PeripheralUnit').values(rowsToInsert).execute();
    }

    // ---- Archive (not delete) any existing unit the form dropped ----
    const removedIds = Array.from(existingIds).filter(
      (id) => !inputIds.has(id),
    );
    if (removedIds.length > 0) {
      await db
        .updateTable('PeripheralUnit')
        .set({
          isActive: false,
          lifecycleStatus: 'ARCHIVED',
          updatedAt: new Date(),
        })
        .where('PeripheralUnit.id', 'in', removedIds)
        .where('PeripheralUnit.peripheralId', '=', params.id)
        .execute();
    }
  }

  return updated;
};
