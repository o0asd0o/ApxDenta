import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

type ManagedPeripheralSetRow = Awaited<
  ReturnType<typeof getManagedPeripheralSet>
>;

export const getManagedPeripheralSet = async (
  db: DatabaseInstance,
  params: { id: string; organizationId: string },
) => {
  return db
    .selectFrom('PeripheralSet')
    .selectAll()
    .where('PeripheralSet.id', '=', params.id)
    .where('PeripheralSet.organizationId', '=', params.organizationId)
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('PeripheralUnit')
          .innerJoin(
            'Peripheral',
            'Peripheral.id',
            'PeripheralUnit.peripheralId',
          )
          .leftJoin('File', 'File.id', 'Peripheral.fileId')
          .select([
            'File.url as imageUrl',
            'PeripheralUnit.id',
            'PeripheralUnit.identifier',
            'PeripheralUnit.serialNumber',
            'PeripheralUnit.barcode',
            'PeripheralUnit.isActive',
            'PeripheralUnit.lifecycleStatus',
            'PeripheralUnit.createdAt',
            'PeripheralUnit.updatedAt',
            'Peripheral.id as peripheralId',
            'Peripheral.name as peripheralName',
            'Peripheral.sku as peripheralSku',
            'Peripheral.category as peripheralCategory',
            'Peripheral.isActive as peripheralIsActive',
          ])
          .whereRef('PeripheralUnit.peripheralSetId', '=', 'PeripheralSet.id')
          .where('PeripheralUnit.organizationId', '=', params.organizationId)
          .where('PeripheralUnit.isActive', '=', true)
          .orderBy('Peripheral.name', 'asc')
          .orderBy('PeripheralUnit.identifier', 'asc'),
      ).as('assignedUnits'),
    )
    .select((eb) =>
      eb
        .selectFrom('Reservation')
        .select((countEb) => countEb.fn.countAll<number>().as('count'))
        .whereRef('Reservation.peripheralSetId', '=', 'PeripheralSet.id')
        .where('Reservation.organizationId', '=', params.organizationId)
        .where('Reservation.isArchived', '=', false)
        .as('reservationCount'),
    )
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('Reservation')
          .select([
            'Reservation.id',
            'Reservation.startTime',
            'Reservation.endTime',
            'Reservation.duration',
            'Reservation.status',
            'Reservation.note',
            'Reservation.peripheralSetId',
          ])
          .select((reservationEb) =>
            jsonObjectFrom(
              reservationEb
                .selectFrom('Staff')
                .select([
                  'Staff.id',
                  'Staff.firstName',
                  'Staff.lastName',
                  'Staff.position',
                ])
                .whereRef('Staff.id', '=', 'Reservation.staffId'),
            ).as('doctor'),
          )
          .select((reservationEb) =>
            jsonObjectFrom(
              reservationEb
                .selectFrom('Patient')
                .select(['Patient.id', 'Patient.firstName', 'Patient.lastName'])
                .whereRef('Patient.id', '=', 'Reservation.patientId'),
            ).as('patient'),
          )
          .select((reservationEb) =>
            jsonObjectFrom(
              reservationEb
                .selectFrom('Treatment')
                .select(['Treatment.id', 'Treatment.name'])
                .whereRef(
                  'Treatment.id',
                  '=',
                  'Reservation.initialTreatmentId',
                ),
            ).as('treatment'),
          )
          .whereRef('Reservation.peripheralSetId', '=', 'PeripheralSet.id')
          .where('Reservation.organizationId', '=', params.organizationId)
          .where('Reservation.isArchived', '=', false)
          .orderBy('Reservation.startTime', 'desc')
          .limit(10),
      ).as('recentReservations'),
    )
    .executeTakeFirst();
};

type AssignedUnitGroup = {
  peripheral: {
    id: string;
    name: string;
    sku: string;
    category: string;
    isActive: boolean;
  };
  units: Array<{
    id: string;
    identifier: string;
    serialNumber: string | null;
    barcode: string | null;
    isActive: boolean;
    lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
    createdAt: Date;
    updatedAt: Date;
  }>;
};

export const decorateManagedPeripheralSet = <
  T extends NonNullable<ManagedPeripheralSetRow>,
>(
  row: T,
) => {
  const groupedAssignedUnits = row.assignedUnits.reduce<AssignedUnitGroup[]>(
    (groups, unit) => {
      const existing = groups.find(
        (group) => group.peripheral.id === unit.peripheralId,
      );

      const normalizedUnit = {
        id: unit.id,
        identifier: unit.identifier,
        serialNumber: unit.serialNumber,
        barcode: unit.barcode,
        isActive: unit.isActive,
        lifecycleStatus: unit.lifecycleStatus,
        createdAt: unit.createdAt,
        updatedAt: unit.updatedAt,
      };

      if (existing) {
        existing.units.push(normalizedUnit);

        return groups;
      }

      groups.push({
        peripheral: {
          id: unit.peripheralId,
          name: unit.peripheralName,
          sku: unit.peripheralSku,
          category: unit.peripheralCategory,
          isActive: unit.peripheralIsActive,
        },
        units: [normalizedUnit],
      });

      return groups;
    },
    [],
  );

  return {
    ...row,
    assignedUnitCount: row.assignedUnits.length,
    groupedAssignedUnits,
  };
};
