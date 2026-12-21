import {
  type PeripheralUnit as DisplayPeripheralUnit,
  getPeripheralDisplayStatus,
  getPeripheralUnitDisplayStatus,
} from '@repo/schemas';
import { sql } from 'kysely';
import { jsonArrayFrom, jsonObjectFrom } from 'kysely/helpers/postgres';

import type { DatabaseInstance } from '@/db';

const RESERVATION_PREVIEW_LIMIT = 10;
const RECENT_RESERVATION_WINDOW_DAYS = 30;

type PeripheralProductViewRow = Awaited<
  ReturnType<typeof getPeripheralProductView>
>;

export const getPeripheralProductView = async (
  db: DatabaseInstance,
  params: { id: string; organizationId: string },
) => {
  const product = await db
    .selectFrom('Peripheral')
    .select([
      'Peripheral.id',
      'Peripheral.name',
      'Peripheral.sku',
      'Peripheral.category',
      'Peripheral.barcode',
      'Peripheral.weight',
      'Peripheral.purchaseDate',
      'Peripheral.invoiceNumber',
      'Peripheral.price',
      'Peripheral.quantity',
      'Peripheral.isActive',
      'Peripheral.createdAt',
      'Peripheral.updatedAt',
      'Peripheral.fileId',
      'Peripheral.description',
      'Peripheral.series',
      'Peripheral.tags',
      'Peripheral.roomId',
      'Peripheral.vendorId',
      'Peripheral.staffId',
      'Peripheral.organizationId',
    ])
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.name'])
          .whereRef('File.id', '=', 'Peripheral.attachmentId'),
      ).as('attachment'),
    )
    .where('Peripheral.id', '=', params.id)
    .where('Peripheral.organizationId', '=', params.organizationId)
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('PeripheralUnit')
          .select([
            'PeripheralUnit.id',
            'PeripheralUnit.peripheralId',
            'PeripheralUnit.peripheralSetId',
            'PeripheralUnit.identifier',
            'PeripheralUnit.serialNumber',
            'PeripheralUnit.barcode',
            'PeripheralUnit.isActive',
            'PeripheralUnit.lifecycleStatus',
            'PeripheralUnit.createdAt',
            'PeripheralUnit.updatedAt',
          ])
          .whereRef('PeripheralUnit.peripheralId', '=', 'Peripheral.id')
          .where('PeripheralUnit.organizationId', '=', params.organizationId)
          .orderBy('PeripheralUnit.createdAt', 'asc')
          .orderBy('PeripheralUnit.id', 'asc')
          .select((unitEb) =>
            jsonObjectFrom(
              unitEb
                .selectFrom('PeripheralSet')
                .select([
                  'PeripheralSet.id',
                  'PeripheralSet.name',
                  'PeripheralSet.isActive',
                ])
                .whereRef(
                  'PeripheralSet.id',
                  '=',
                  'PeripheralUnit.peripheralSetId',
                )
                .where(
                  'PeripheralSet.organizationId',
                  '=',
                  params.organizationId,
                ),
            ).as('assignedSet'),
          ),
      ).as('units'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('File')
          .select(['File.id', 'File.url', 'File.thumb'])
          .whereRef('File.id', '=', 'Peripheral.fileId'),
      ).as('file'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Room')
          .select(['Room.id', 'Room.name', 'Room.description'])
          .whereRef('Room.id', '=', 'Peripheral.roomId'),
      ).as('room'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Vendor')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.contactPerson',
            'Vendor.contactNumber',
            'Vendor.email',
            'Vendor.address',
          ])
          .whereRef('Vendor.id', '=', 'Peripheral.vendorId')
          .where('Vendor.organizationId', '=', params.organizationId),
      ).as('vendor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Staff')
          .select([
            'Staff.id',
            'Staff.firstName',
            'Staff.lastName',
            'Staff.position',
          ])
          .whereRef('Staff.id', '=', 'Peripheral.staffId')
          .where('Staff.organizationId', '=', params.organizationId),
      ).as('staff'),
    )
    .executeTakeFirst();

  if (!product) {
    return undefined;
  }

  const assignedSetIds = Array.from(
    new Set(
      product.units
        .map((unit) => unit.peripheralSetId)
        .filter((setId): setId is string => Boolean(setId)),
    ),
  );

  if (assignedSetIds.length === 0) {
    return {
      ...product,
      reservationCount: 0,
      reservationPreview: [],
    };
  }

  const reservationCountRow = await db
    .selectFrom('Reservation')
    .select((eb) => eb.fn.countAll<number>().as('count'))
    .where('Reservation.organizationId', '=', params.organizationId)
    .where('Reservation.isArchived', '=', false)
    .where('Reservation.peripheralSetId', 'in', assignedSetIds)
    .executeTakeFirstOrThrow();

  const reservationPreview = await db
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
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Staff')
          .select([
            'Staff.id',
            'Staff.firstName',
            'Staff.lastName',
            'Staff.position',
          ])
          .whereRef('Staff.id', '=', 'Reservation.staffId')
          .where('Staff.organizationId', '=', params.organizationId),
      ).as('doctor'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Patient')
          .select(['Patient.id'])
          .select((patientEb) =>
            patientEb
              .fn<string>('concat', [
                patientEb.ref('Patient.firstName'),
                sql<string>`' '`,
                patientEb.ref('Patient.lastName'),
              ])
              .as('name'),
          )
          .whereRef('Patient.id', '=', 'Reservation.patientId')
          .where('Patient.organizationId', '=', params.organizationId),
      ).as('patient'),
    )
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Treatment')
          .select(['Treatment.id', 'Treatment.name'])
          .whereRef('Treatment.id', '=', 'Reservation.initialTreatmentId')
          .where('Treatment.organizationId', '=', params.organizationId),
      ).as('treatment'),
    )
    .where('Reservation.organizationId', '=', params.organizationId)
    .where('Reservation.isArchived', '=', false)
    .where('Reservation.peripheralSetId', 'in', assignedSetIds)
    .where(
      'Reservation.endTime',
      '>=',
      sql<Date>`now() - (${RECENT_RESERVATION_WINDOW_DAYS} * interval '1 day')`,
    )
    .orderBy('Reservation.startTime', 'desc')
    .orderBy('Reservation.id', 'desc')
    .limit(RESERVATION_PREVIEW_LIMIT)
    .execute();

  return {
    ...product,
    reservationCount: Number(reservationCountRow.count),
    reservationPreview,
  };
};

export const decoratePeripheralProductView = <
  T extends NonNullable<PeripheralProductViewRow> & {
    units: (DisplayPeripheralUnit & {
      assignedSet?: { id: string; name: string; isActive: boolean } | null;
    })[];
    price: number;
    quantity: number;
    reservationCount: number;
    reservationPreview: Array<{
      id: string;
      startTime: Date;
      endTime: Date;
      duration: number;
      status: string;
      note: string | null;
      peripheralSetId: string | null;
      doctor: {
        id: string;
        firstName: string;
        lastName: string;
        position: string;
      } | null;
      patient: { id: string; name: string } | null;
      treatment: { id: string; name: string } | null;
    }>;
  },
>(
  row: T,
): T & {
  totalUnits: number;
  assignedUnits: number;
  unassignedUnits: number;
  displayStatus: ReturnType<typeof getPeripheralDisplayStatus>;
  assetValue: number;
  units: (T['units'][number] & {
    displayStatus: ReturnType<typeof getPeripheralUnitDisplayStatus>;
  })[];
} => {
  const units = row.units;

  const activeUnits = units.filter(
    (unit) => unit.lifecycleStatus === 'ACTIVE' && unit.isActive,
  );

  const assignedUnits = activeUnits.filter(
    (unit) => unit.peripheralSetId != null,
  );

  return {
    ...row,
    totalUnits: units.length,
    assignedUnits: assignedUnits.length,
    unassignedUnits: activeUnits.length - assignedUnits.length,
    displayStatus: getPeripheralDisplayStatus(units),
    assetValue: row.price * row.quantity,
    units: units.map((unit) => ({
      ...unit,
      displayStatus: getPeripheralUnitDisplayStatus(unit),
    })),
  };
};
