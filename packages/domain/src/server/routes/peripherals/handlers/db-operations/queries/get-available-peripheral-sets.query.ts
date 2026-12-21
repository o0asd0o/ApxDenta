import { jsonArrayFrom } from 'kysely/helpers/postgres';

import type { GetAvailablePeripheralSetsParams } from '../../get-available-peripheral-sets';

export const getAvailablePeripheralSets = async ({
  ctx,
  input,
}: GetAvailablePeripheralSetsParams) => {
  const items = await ctx.db
    .selectFrom('PeripheralSet')
    .innerJoin(
      '_TreatmentPeripheralSets',
      '_TreatmentPeripheralSets.A',
      'PeripheralSet.id',
    )
    .selectAll('PeripheralSet')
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
    .where('PeripheralSet.isActive', '=', true)
    .where('_TreatmentPeripheralSets.B', '=', input.treatmentId)
    .where(({ not, exists, selectFrom }) =>
      not(
        exists(
          selectFrom('Reservation')
            .select('Reservation.id')
            .whereRef('Reservation.peripheralSetId', '=', 'PeripheralSet.id')
            .where('Reservation.organizationId', '=', ctx.organizationId)
            .where('Reservation.isArchived', '=', false)
            .where('Reservation.startTime', '<', input.endTime)
            .where('Reservation.endTime', '>', input.startTime)
            .$if(Boolean(input.excludeReservationId), (qb) =>
              qb.where(
                'Reservation.id',
                '!=',
                input.excludeReservationId as string,
              ),
            ),
        ),
      ),
    )
    .orderBy('PeripheralSet.name', 'asc')
    .orderBy('PeripheralSet.id', 'asc')
    .execute();

  return { items };
};
