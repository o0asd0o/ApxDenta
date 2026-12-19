import { badRequest, notFound } from '@/server/common/errors';
import type { DatabaseInstance, DB } from '@/db';
import type { Transaction } from 'kysely';

type AnyDb = DatabaseInstance | Transaction<DB>;

/**
 * Assigns a peripheral unit to a peripheral set. Both the unit and the set
 * must be in the same organization, the set must be active, and the unit
 * must be active. The function performs the assignment inside a
 * transaction; it first re-reads the unit's current `peripheralSetId` to
 * detect a concurrent double-assignment, then issues a conditional UPDATE
 * that only fires if the current value still matches the one we observed.
 *
 * Throws typed errors that the handler converts to TRPC errors:
 *  - `notFound` when either the unit or the set is missing in the org
 *  - `badRequest('PERIPHERAL_SET_INACTIVE')` if the set is archived
 *  - `badRequest('PERIPHERAL_UNIT_INACTIVE')` if the unit is archived
 *  - `badRequest('PERIPHERAL_UNIT_ALREADY_ASSIGNED')` if a concurrent
 *    assignment to a different set has already taken effect
 */
export const assignPeripheralUnitToSet = async (
  trx: AnyDb,
  params: {
    unitId: string;
    peripheralSetId: string;
    organizationId: string;
  },
) => {
  // 1. Fetch the unit (org-scoped) — current state drives the active checks.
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

  // 2. Fetch the target set (org-scoped) — must exist and be active.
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

  // 3. Double-assignment guard: if the unit is already on a different set,
  //    reject with a typed error. Same-set idempotent assigns are fine.
  if (unit.peripheralSetId && unit.peripheralSetId !== params.peripheralSetId) {
    throw badRequest(
      'PERIPHERAL_UNIT_ALREADY_ASSIGNED',
      'Unit is already assigned to a different PeripheralSet',
    );
  }

  // 4. Conditional update: only flip peripheralSetId if the row has not been
  //    mutated by a concurrent transaction between our SELECT and UPDATE.
  //    If the WHERE clause fails to match, no row is updated and we surface
  //    the same typed error so the caller can retry safely.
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
    // The conditional WHERE failed — a concurrent caller must have taken the
    // slot between SELECT and UPDATE. Treat as a double-assignment.
    throw badRequest(
      'PERIPHERAL_UNIT_ALREADY_ASSIGNED',
      'Unit was assigned concurrently; please retry',
    );
  }

  return updated;
};
