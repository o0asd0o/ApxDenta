import type { GetPeripheralSetsParams } from '../../get-peripheral-sets';

/**
 * Lists peripheral sets scoped to the current organization.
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

  query = query.orderBy('PeripheralSet.name', 'asc');

  const items = await query.execute();

  return { items };
};
