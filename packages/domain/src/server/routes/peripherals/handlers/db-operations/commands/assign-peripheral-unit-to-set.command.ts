import type { Transaction } from 'kysely';

import type { DB, DatabaseInstance } from '@/db';
import { badRequest, notFound } from '@/server/common/errors';

type AnyDb = DatabaseInstance | Transaction<DB>;

export const assignPeripheralUnitToSet = async (
  trx: AnyDb,
  params: {
    unitId: string;
    peripheralSetId: string;
    organizationId: string;
  },
) => {
  const unit = await trx
    .selectFrom('PeripheralUnit')
    .selectAll()
    .where('PeripheralUnit.id', '=', params.unitId)
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .executeTakeFirst();

  if (!unit) {
    throw notFound('PeripheralUnit', { id: params.unitId });
  }

  if (!unit.isActive) {
    throw badRequest(
      'PERIPHERAL_UNIT_INACTIVE',
      'Cannot assign an inactive unit',
    );
  }

  const set = await trx
    .selectFrom('PeripheralSet')
    .selectAll()
    .where('PeripheralSet.id', '=', params.peripheralSetId)
    .where('PeripheralSet.organizationId', '=', params.organizationId)
    .executeTakeFirst();

  if (!set) {
    throw notFound('PeripheralSet', { id: params.peripheralSetId });
  }

  if (!set.isActive) {
    throw badRequest(
      'PERIPHERAL_SET_INACTIVE',
      'Cannot assign to an inactive PeripheralSet',
    );
  }

  if (unit.peripheralSetId && unit.peripheralSetId !== params.peripheralSetId) {
    throw badRequest(
      'PERIPHERAL_UNIT_ALREADY_ASSIGNED',
      'Unit is already assigned to a different PeripheralSet',
    );
  }

  const updated = await trx
    .updateTable('PeripheralUnit')
    .set({
      peripheralSetId: params.peripheralSetId,
      updatedAt: new Date(),
    })
    .where('PeripheralUnit.id', '=', params.unitId)
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .where('PeripheralUnit.peripheralSetId', 'is', null)
    .returningAll()
    .executeTakeFirst();

  if (!updated) {
    throw badRequest(
      'PERIPHERAL_UNIT_ALREADY_ASSIGNED',
      'Unit was assigned concurrently; please retry',
    );
  }

  return updated;
};
