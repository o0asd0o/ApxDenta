import type { Transaction } from 'kysely';

import type { DB } from '../prisma/out/types';

export const resetOrganizationData = async (
  trx: Transaction<DB>,
  organizationId: string,
): Promise<void> => {
  await trx
    .deleteFrom('Notification')
    .where('organizationId', '=', organizationId)
    .execute();

  const [
    reservations,
    treatments,
    peripheralSets,
    peripherals,
    staffs,
    patients,
    stocks,
    stockOrders,
    vendors,
    assets,
  ] = await Promise.all([
    trx
      .selectFrom('Reservation')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Treatment')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('PeripheralSet')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Peripheral')
      .select(['id', 'roomId'])
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Staff')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Patient')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Stock')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('StockOrder')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Vendor')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
    trx
      .selectFrom('Asset')
      .select('id')
      .where('organizationId', '=', organizationId)
      .execute(),
  ]);

  const reservationIds = reservations.map((row) => row.id);
  const treatmentIds = treatments.map((row) => row.id);
  const peripheralSetIds = peripheralSets.map((row) => row.id);
  const staffIds = staffs.map((row) => row.id);
  const patientIds = patients.map((row) => row.id);
  const stockIds = stocks.map((row) => row.id);
  const stockOrderIds = stockOrders.map((row) => row.id);
  const vendorIds = vendors.map((row) => row.id);
  const assetIds = assets.map((row) => row.id);

  const roomIds = Array.from(
    new Set(
      peripherals
        .map((row) => row.roomId)
        .filter((roomId): roomId is string => Boolean(roomId)),
    ),
  );

  await trx
    .deleteFrom('MedicalRecordDraft')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('MedicalCheckupDraft')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('BillHistory')
    .where('organizationId', '=', organizationId)
    .execute();

  if (reservationIds.length > 0 || assetIds.length > 0) {
    await trx
      .deleteFrom('Bill')
      .where((eb) => {
        const predicates = [];

        if (reservationIds.length > 0) {
          predicates.push(eb('reservationId', 'in', reservationIds));
        }

        if (assetIds.length > 0) {
          predicates.push(eb('assetId', 'in', assetIds));
        }

        return eb.or(predicates);
      })
      .execute();
  }

  await trx
    .deleteFrom('MedicalService')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('CosmeticService')
    .where('organizationId', '=', organizationId)
    .execute();

  if (reservationIds.length > 0 || patientIds.length > 0) {
    await trx
      .deleteFrom('MedicalCheckup')
      .where((eb) => {
        const predicates = [];

        if (reservationIds.length > 0) {
          predicates.push(eb('reservationId', 'in', reservationIds));
        }

        if (patientIds.length > 0) {
          predicates.push(eb('patientRefId', 'in', patientIds));
        }

        return eb.or(predicates);
      })
      .execute();
  }

  if (reservationIds.length > 0) {
    await trx
      .deleteFrom('File')
      .where('reservationId', 'in', reservationIds)
      .execute();
  }

  await trx
    .deleteFrom('Reservation')
    .where('organizationId', '=', organizationId)
    .execute();

  if (treatmentIds.length > 0) {
    const reviews = await trx
      .selectFrom('Review')
      .select('id')
      .where('treatmentId', 'in', treatmentIds)
      .execute();

    const reviewIds = reviews.map((row) => row.id);

    if (reviewIds.length > 0) {
      await trx.deleteFrom('File').where('reviewId', 'in', reviewIds).execute();
    }

    await trx
      .deleteFrom('Rating')
      .where('treatmentId', 'in', treatmentIds)
      .execute();

    await trx
      .deleteFrom('Review')
      .where('treatmentId', 'in', treatmentIds)
      .execute();

    await trx
      .deleteFrom('TreatmentComponent')
      .where('treatmentId', 'in', treatmentIds)
      .execute();

    await trx
      .deleteFrom('TreatmentVisit')
      .where((eb) =>
        eb.or([
          eb('treatmentId', 'in', treatmentIds),
          eb('visitTreatmentId', 'in', treatmentIds),
        ]),
      )
      .execute();
  }

  if (peripheralSetIds.length > 0 || treatmentIds.length > 0) {
    await trx
      .deleteFrom('_TreatmentPeripheralSets')
      .where((eb) => {
        const predicates = [];

        if (peripheralSetIds.length > 0) {
          predicates.push(eb('A', 'in', peripheralSetIds));
        }

        if (treatmentIds.length > 0) {
          predicates.push(eb('B', 'in', treatmentIds));
        }

        return eb.or(predicates);
      })
      .execute();
  }

  if (staffIds.length > 0 || treatmentIds.length > 0) {
    await trx
      .deleteFrom('_StaffAssignedTreatment')
      .where((eb) => {
        const predicates = [];

        if (staffIds.length > 0) {
          predicates.push(eb('A', 'in', staffIds));
        }

        if (treatmentIds.length > 0) {
          predicates.push(eb('B', 'in', treatmentIds));
        }

        return eb.or(predicates);
      })
      .execute();
  }

  if (staffIds.length > 0) {
    await trx.deleteFrom('_StaffDayOff').where('A', 'in', staffIds).execute();
  }

  await trx
    .deleteFrom('Treatment')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('MedicalComponent')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('PeripheralUnit')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('PeripheralSet')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('Peripheral')
    .where('organizationId', '=', organizationId)
    .execute();

  if (roomIds.length > 0) {
    const stillReferencedRooms = await trx
      .selectFrom('Peripheral')
      .select('roomId')
      .where('roomId', 'in', roomIds)
      .execute();

    const referencedRoomIds = new Set(
      stillReferencedRooms
        .map((row) => row.roomId)
        .filter((roomId): roomId is string => Boolean(roomId)),
    );

    const orphanRoomIds = roomIds.filter(
      (roomId) => !referencedRoomIds.has(roomId),
    );

    if (orphanRoomIds.length > 0) {
      await trx.deleteFrom('Room').where('id', 'in', orphanRoomIds).execute();
    }
  }

  if (stockOrderIds.length > 0) {
    await trx
      .deleteFrom('StockOrderItem')
      .where('orderId', 'in', stockOrderIds)
      .execute();
  }

  await trx
    .deleteFrom('StockOrder')
    .where('organizationId', '=', organizationId)
    .execute();

  if (stockIds.length > 0 || vendorIds.length > 0) {
    await trx
      .deleteFrom('_VendorStock')
      .where((eb) => {
        const predicates = [];

        if (stockIds.length > 0) {
          predicates.push(eb('A', 'in', stockIds));
        }

        if (vendorIds.length > 0) {
          predicates.push(eb('B', 'in', vendorIds));
        }

        return eb.or(predicates);
      })
      .execute();
  }

  await trx
    .deleteFrom('Stock')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('Expense')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('RecurringExpense')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('ExpenseCategory')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('Purchase')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('Vendor')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('AssetTransfer')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('PaymentMethod')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('Asset')
    .where('organizationId', '=', organizationId)
    .execute();

  if (staffIds.length > 0) {
    const schedules = await trx
      .selectFrom('WorkSchedule')
      .select('id')
      .where('staffId', 'in', staffIds)
      .execute();

    const scheduleIds = schedules.map((row) => row.id);

    if (scheduleIds.length > 0) {
      await trx
        .deleteFrom('WorkScheduleSlice')
        .where('workScheduleId', 'in', scheduleIds)
        .execute();
    }

    await trx
      .deleteFrom('WorkSchedule')
      .where('staffId', 'in', staffIds)
      .execute();

    await trx
      .deleteFrom('StaffCertification')
      .where('staffId', 'in', staffIds)
      .execute();

    await trx
      .deleteFrom('StaffEducation')
      .where('staffId', 'in', staffIds)
      .execute();
  }

  await trx
    .deleteFrom('Staff')
    .where('organizationId', '=', organizationId)
    .execute();

  await trx
    .deleteFrom('Patient')
    .where('organizationId', '=', organizationId)
    .execute();
};
