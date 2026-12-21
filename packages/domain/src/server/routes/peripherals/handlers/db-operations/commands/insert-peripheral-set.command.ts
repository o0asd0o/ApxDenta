import type { Transaction } from 'kysely';

import type { DB, DatabaseInstance } from '@/db';
import { badRequest, notFound } from '@/server/common/errors';

import type { CreatePeripheralSetParams } from '../../create-peripheral-set';
import { assignPeripheralUnitToSet } from './assign-peripheral-unit-to-set.command';

type AnyDb = DatabaseInstance | Transaction<DB>;

export const insertPeripheralSet = async (
  db: AnyDb,
  params: CreatePeripheralSetParams['input'] & { organizationId: string },
) => {
  const created = await db
    .insertInto('PeripheralSet')
    .values({
      name: params.name,
      description: params.description ?? null,
      isActive: true,
      organizationId: params.organizationId,
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  const uniqueUnitIds = [...new Set(params.unitIds ?? [])];

  if (uniqueUnitIds.length === 0) {
    return created;
  }

  const units = await db
    .selectFrom('PeripheralUnit')
    .select(['PeripheralUnit.id', 'PeripheralUnit.isActive'])
    .where('PeripheralUnit.organizationId', '=', params.organizationId)
    .where('PeripheralUnit.id', 'in', uniqueUnitIds)
    .execute();

  if (units.length !== uniqueUnitIds.length) {
    const foundIds = new Set(units.map((unit) => unit.id));
    const missingId = uniqueUnitIds.find((id) => !foundIds.has(id));
    throw notFound('PeripheralUnit', { id: missingId ?? 'unknown' });
  }

  const inactiveUnit = units.find((unit) => !unit.isActive);

  if (inactiveUnit) {
    throw badRequest(
      'PERIPHERAL_UNIT_INACTIVE',
      'Cannot assign an inactive unit',
    );
  }

  for (const unitId of uniqueUnitIds) {
    await assignPeripheralUnitToSet(db, {
      unitId,
      peripheralSetId: created.id,
      organizationId: params.organizationId,
    });
  }

  return created;
};
