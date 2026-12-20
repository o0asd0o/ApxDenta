import { jsonArrayFrom } from 'kysely/helpers/postgres';
import type { GetPeripheralSetsParams } from '../../get-peripheral-sets';

/**
 * Lists peripheral sets scoped to the current organization, including each
 * set's active assigned `PeripheralUnit` summaries so selectors can
 * differentiate sets and allow searching by unit.
 * When `treatmentId` is provided, only peripheral sets compatible with that
 * treatment (joined through `_TreatmentPeripheralSets`) are returned.
 */
export const getPeripheralSets = async ({
  ctx,
  input,
}: GetPeripheralSetsParams) => {
  let query = ctx.db
    .selectFrom('PeripheralSet')
    .selectAll()
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('PeripheralUnit')
          .innerJoin(
            'Peripheral',
            'Peripheral.id',
            'PeripheralUnit.peripheralId',
          )
          .select([
            'PeripheralUnit.id',
            'PeripheralUnit.identifier',
            'Peripheral.name as peripheralName',
            'Peripheral.sku as peripheralSku',
          ])
          .whereRef('PeripheralUnit.peripheralSetId', '=', 'PeripheralSet.id')
          .where('PeripheralUnit.organizationId', '=', ctx.organizationId)
          .where('PeripheralUnit.isActive', '=', true)
          .orderBy('Peripheral.name', 'asc')
          .orderBy('PeripheralUnit.identifier', 'asc'),
      ).as('assignedUnits'),
    )
    .where('PeripheralSet.organizationId', '=', ctx.organizationId)
    .where('PeripheralSet.isActive', '=', true);

  if (input.treatmentId) {
    const treatmentId = input.treatmentId;
    query = query.where(({ exists, selectFrom }) =>
      exists(
        selectFrom('_TreatmentPeripheralSets')
          .select('id')
          .whereRef('_TreatmentPeripheralSets.A', '=', 'PeripheralSet.id')
          .where('_TreatmentPeripheralSets.B', '=', treatmentId),
      ),
    );
  }

  query = query
    .orderBy('PeripheralSet.name', 'asc')
    .orderBy('PeripheralSet.id', 'asc');

  const items = await query.execute();

  return { items };
};
