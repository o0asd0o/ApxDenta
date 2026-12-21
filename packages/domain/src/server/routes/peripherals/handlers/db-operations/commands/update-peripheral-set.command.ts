import type { Transaction } from 'kysely';

import type { DB, DatabaseInstance } from '@/db';
import { badRequest, notFound } from '@/server/common/errors';

import type { UpdatePeripheralSetParams } from '../../update-peripheral-set';
import { assignPeripheralUnitToSet } from './assign-peripheral-unit-to-set.command';

type AnyDb = DatabaseInstance | Transaction<DB>;

export const updatePeripheralSet = async (
  db: AnyDb,
  params: UpdatePeripheralSetParams['input'] & { organizationId: string },
) => {
  const existing = await db
    .selectFrom('PeripheralSet')
    .selectAll()
    .where('PeripheralSet.id', '=', params.id)
    .where('PeripheralSet.organizationId', '=', params.organizationId)
    .executeTakeFirst();

  if (!existing) {
    throw notFound('PeripheralSet', { id: params.id });
  }

  const updated = await db
    .updateTable('PeripheralSet')
    .set({
      name: params.name ?? undefined,
      description:
        params.description === undefined ? undefined : params.description,
      updatedAt: new Date(),
    })
    .where('PeripheralSet.id', '=', params.id)
    .where('PeripheralSet.organizationId', '=', params.organizationId)
    .returningAll()
    .executeTakeFirstOrThrow();

  if (params.unitIds === undefined) {
    return updated;
  }

  if (!existing.isActive) {
    throw badRequest(
      'PERIPHERAL_SET_INACTIVE',
      'Cannot update assignments for an inactive PeripheralSet',
    );
  }

  const desiredUnitIds = [...new Set(params.unitIds)];

  const desiredUnits = desiredUnitIds.length
    ? await db
        .selectFrom('PeripheralUnit')
        .select([
          'PeripheralUnit.id',
          'PeripheralUnit.isActive',
          'PeripheralUnit.peripheralSetId',
        ])
        .where('PeripheralUnit.organizationId', '=', params.organizationId)
        .where('PeripheralUnit.id', 'in', desiredUnitIds)
        .execute()
    : [];

  if (desiredUnits.length !== desiredUnitIds.length) {
    const foundIds = new Set(desiredUnits.map((unit) => unit.id));
    const missingId = desiredUnitIds.find((id) => !foundIds.has(id));
    throw notFound('PeripheralUnit', { id: missingId ?? 'unknown' });
  }

  const inactiveUnit = desiredUnits.find((unit) => !unit.isActive);

  if (inactiveUnit) {
    throw badRequest(
      'PERIPHERAL_UNIT_INACTIVE',
      'Cannot assign an inactive unit',
    );
  }

  const conflictingUnit = desiredUnits.find(
    (unit) => unit.peripheralSetId && unit.peripheralSetId !== params.id,
  );

  if (conflictingUnit) {
    throw badRequest(
      'PERIPHERAL_UNIT_ALREADY_ASSIGNED',
      'Unit is already assigned to a different PeripheralSet',
    );
  }

  await db
    .updateTable('PeripheralUnit')
    .set({
      peripheralSetId: null,
      updatedAt: new Date(),
    })
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .where('PeripheralUnit.peripheralSetId', '=', params.id)
    .where('PeripheralUnit.isActive', '=', true)
    .$if(desiredUnitIds.length > 0, (qb) =>
      qb.where('PeripheralUnit.id', 'not in', desiredUnitIds),
    )
    .execute();

  for (const unit of desiredUnits) {
    if (unit.peripheralSetId === params.id) {
      continue;
    }

    await assignPeripheralUnitToSet(db, {
      unitId: unit.id,
      peripheralSetId: params.id,
      organizationId: params.organizationId,
    });
  }

  return updated;
};
