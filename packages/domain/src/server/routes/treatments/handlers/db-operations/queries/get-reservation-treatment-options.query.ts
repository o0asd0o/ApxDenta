import type { GetReservationTreatmentOptionsParams } from '../../get-reservation-treatment-options';
import {
  getAverageDuration,
  getStartingPrice,
} from './get-all-treatments.query';

export const getReservationTreatmentOptions = async ({
  ctx,
  input,
}: GetReservationTreatmentOptionsParams) => {
  const items = await ctx.db
    .selectFrom('Treatment')
    .where('Treatment.organizationId', '=', ctx.organizationId)
    .where('Treatment.isArchived', '=', false)
    .where('Treatment.status', 'in', ['FINALIZED', 'SAMPLE'])
    .where(({ exists, selectFrom }) =>
      exists(
        selectFrom('_StaffAssignedTreatment')
          .select('id')
          .whereRef('_StaffAssignedTreatment.B', '=', 'Treatment.id')
          .where('_StaffAssignedTreatment.A', '=', input.staffId),
      ),
    )
    .select([
      'Treatment.id',
      'Treatment.name',
      'Treatment.duration',
      'Treatment.pricePerDuration',
    ])
    .select((eb) => getAverageDuration(eb).as('averageDuration'))
    .select((eb) => getStartingPrice(eb).as('startingPrice'))
    .orderBy('Treatment.name', 'asc')
    .execute();

  return {
    items,
    hasNextPage: false,
    hasPrevPage: false,
    endCursor: null,
    count: items.length,
  };
};
