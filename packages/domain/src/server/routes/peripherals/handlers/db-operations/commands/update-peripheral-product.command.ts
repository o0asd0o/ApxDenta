import type { Transaction } from 'kysely';

import type { DB, DatabaseInstance } from '@/db';
import { badRequest, notFound } from '@/server/common/errors';

import type { UpdatePeripheralProductParams } from '../../update-peripheral-product';
import { validateProductVendor } from './validate-product-vendor';

type AnyDb = DatabaseInstance | Transaction<DB>;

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
    const uniqueSetIds = Array.from(
      new Set(
        params.units
          .map((u) => u.peripheralSetId ?? null)
          .filter((id): id is string => id !== null && id.length > 0),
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
        u.peripheralSetId && u.peripheralSetId.length > 0
          ? u.peripheralSetId
          : null;

      const lifecycleStatus = u.lifecycleStatus ?? 'ACTIVE';

      if (u.id) {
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
