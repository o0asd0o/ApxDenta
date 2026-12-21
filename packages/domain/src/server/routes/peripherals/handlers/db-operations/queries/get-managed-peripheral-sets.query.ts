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

  let sets = db.selectFrom(query.as('sets')).selectAll();

  if (input.hasUnits !== undefined) {
    sets = sets.where('assignedUnitCount', input.hasUnits ? '>' : '=', 0);
  }

  const [page, totals] = await Promise.all([
    executeWithOffsetPagination(
      sets
        .orderBy(
          input.orderBy?.field ?? 'name',
          input.orderBy?.direction ?? 'asc',
        )
        .orderBy('id'),
      { page: input.page, perPage: input.perPage, excludeTotalCount: true },
    ),
    input.excludeTotalCount
      ? undefined
      : sets
          .clearSelect()
          .select(({ fn }) => [
            fn.countAll().as('count'),
            fn.sum('assignedUnitCount').as('units'),
            fn
              .countAll()
              .filterWhere('assignedUnitCount', '>', 0)
              .as('withUnits'),
          ])
          .executeTakeFirstOrThrow(),
  ]);

  return {
    ...page,
    count: Number(totals?.count ?? 0),
    summary: totals && {
      units: Number(totals.units ?? 0),
      withUnits: Number(totals.withUnits),
    },
  };
};
