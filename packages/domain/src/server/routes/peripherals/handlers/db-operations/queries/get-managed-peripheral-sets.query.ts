import { executeWithOffsetPagination } from '@/server/utils/pagination';
import type { GetManagedPeripheralSetsParams } from '../../get-managed-peripheral-sets';

export const getManagedPeripheralSets = async ({
  ctx,
  input,
}: GetManagedPeripheralSetsParams) => {
  const { db, organizationId } = ctx;

  let query = db
    .selectFrom('PeripheralSet')
    .selectAll()
    .where('PeripheralSet.organizationId', '=', organizationId)
    .where('PeripheralSet.isActive', '=', true)
    .select((eb) =>
      eb
        .selectFrom('PeripheralUnit')
        .select((countEb) => countEb.fn.countAll<number>().as('count'))
        .whereRef('PeripheralUnit.peripheralSetId', '=', 'PeripheralSet.id')
        .where('PeripheralUnit.organizationId', '=', organizationId)
        .where('PeripheralUnit.isActive', '=', true)
        .as('assignedUnitCount'),
    )
    .select((eb) =>
      eb
        .selectFrom('Reservation')
        .select((countEb) => countEb.fn.countAll<number>().as('count'))
        .whereRef('Reservation.peripheralSetId', '=', 'PeripheralSet.id')
        .where('Reservation.organizationId', '=', organizationId)
        .where('Reservation.isArchived', '=', false)
        .as('reservationCount'),
    );

  if (input.search) {
    query = query.where((eb) =>
      eb.or([
        eb('PeripheralSet.name', 'ilike', `%${input.search}%`),
        eb('PeripheralSet.description', 'ilike', `%${input.search}%`),
      ]),
    );
  }

  if (input.orderBy) {
    query = query.orderBy(
      `PeripheralSet.${input.orderBy.field}` as
        | 'PeripheralSet.name'
        | 'PeripheralSet.createdAt'
        | 'PeripheralSet.updatedAt',
      input.orderBy.direction,
    );
  } else {
    query = query.orderBy('PeripheralSet.name', 'asc');
  }

  return executeWithOffsetPagination(query, {
    page: input.page || 1,
    perPage: input.perPage,
    excludeTotalCount: input.excludeTotalCount,
  });
};
