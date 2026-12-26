import type { GetReservationTreatmentOptionsParams } from '../../get-reservation-treatment-options';
import {
  getAverageDuration,
  getStartingPrice,
} from './get-all-treatments.query';

type QueryParams = GetReservationTreatmentOptionsParams & {
  organizationId: string;
  includePricing: boolean;
};

export type ReservationTreatmentOption = {
  id: string;
  name: string;
  duration: number;
  averageDuration: number | null;
  pricePerDuration?: number;
  startingPrice?: number | null;
};

export const getReservationTreatmentOptions = async ({
  ctx,
  input,
  organizationId,
  includePricing,
}: QueryParams) => {
  const baseQuery = ctx.db
    .selectFrom('Treatment')
    .where('Treatment.organizationId', '=', organizationId)
    .where('Treatment.isArchived', '=', false)
    .where('Treatment.status', 'in', ['FINALIZED', 'SAMPLE'])
    .where(({ exists, selectFrom }) =>
      exists(
        selectFrom('_StaffAssignedTreatment')
          .innerJoin('Staff', 'Staff.id', '_StaffAssignedTreatment.A')
          .select('_StaffAssignedTreatment.A')
          .whereRef('_StaffAssignedTreatment.B', '=', 'Treatment.id')
          .where('_StaffAssignedTreatment.A', '=', input.staffId)
          .where('Staff.organizationId', '=', organizationId),
      ),
    )
    .select(['Treatment.id', 'Treatment.name', 'Treatment.duration'])
    .select((eb) => getAverageDuration(eb).as('averageDuration'))
    .orderBy('Treatment.name', 'asc');

  const items: ReservationTreatmentOption[] = includePricing
    ? await baseQuery
        .select('Treatment.pricePerDuration')
        .select((eb) => getStartingPrice(eb).as('startingPrice'))
        .execute()
    : await baseQuery.execute();

  return {
    items,
    hasNextPage: false,
    hasPrevPage: false,
    endCursor: null,
    count: items.length,
  };
};
