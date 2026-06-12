import type { DatabaseInstance } from '@/db';

type OrganizationScopedResourceParams = {
  db: DatabaseInstance;
  organizationId: string;
};

type ReservationResourceParams = OrganizationScopedResourceParams & {
  staffId: string;
  patientId: string;
  treatmentId: string;
  peripheralSetId: string;
};

type ReservationOverlapParams = OrganizationScopedResourceParams & {
  peripheralSetId: string;
  startTime: Date;
  endTime: Date;
  reservationIdToIgnore?: string;
};

export const getReservationResources = async ({
  db,
  organizationId,
  staffId,
  patientId,
  treatmentId,
  peripheralSetId,
}: ReservationResourceParams) => {
  const [staff, patient, treatment, peripheralSet] = await Promise.all([
    db
      .selectFrom('Staff')
      .select('Staff.id')
      .where('Staff.id', '=', staffId)
      .where('Staff.organizationId', '=', organizationId)
      .where('Staff.type', '=', 'DOCTOR')
      .where('Staff.status', '=', 'ACTIVE')
      .where('Staff.isArchived', '=', false)
      .executeTakeFirst(),
    db
      .selectFrom('Patient')
      .select('Patient.id')
      .where('Patient.id', '=', patientId)
      .where('Patient.organizationId', '=', organizationId)
      .executeTakeFirst(),
    db
      .selectFrom('Treatment')
      .select('Treatment.id')
      .where('Treatment.id', '=', treatmentId)
      .where('Treatment.organizationId', '=', organizationId)
      .where('Treatment.isArchived', '=', false)
      .executeTakeFirst(),
    db
      .selectFrom('PeripheralSet')
      .select('PeripheralSet.id')
      .where('PeripheralSet.id', '=', peripheralSetId)
      .where('PeripheralSet.organizationId', '=', organizationId)
      .where('PeripheralSet.isActive', '=', true)
      .executeTakeFirst(),
  ]);

  return { staff, patient, treatment, peripheralSet };
};

export const getSchedulableStaff = async ({
  db,
  organizationId,
  staffId,
}: OrganizationScopedResourceParams & { staffId: string }) => {
  return db
    .selectFrom('Staff')
    .select('Staff.id')
    .where('Staff.id', '=', staffId)
    .where('Staff.organizationId', '=', organizationId)
    .where('Staff.type', '=', 'DOCTOR')
    .where('Staff.status', '=', 'ACTIVE')
    .where('Staff.isArchived', '=', false)
    .executeTakeFirst();
};

/**
 * Returns the active peripheral sets compatible with a treatment.
 * Used by the reschedule handler to validate that a peripheral set is still
 * available for the new time window.
 */
export const getCompatiblePeripheralSet = async ({
  db,
  organizationId,
  peripheralSetId,
  treatmentId,
}: OrganizationScopedResourceParams & {
  peripheralSetId: string;
  treatmentId: string;
}) => {
  return db
    .selectFrom('PeripheralSet')
    .innerJoin(
      '_TreatmentPeripheralSets',
      '_TreatmentPeripheralSets.A',
      'PeripheralSet.id',
    )
    .select('PeripheralSet.id')
    .where('PeripheralSet.id', '=', peripheralSetId)
    .where('PeripheralSet.organizationId', '=', organizationId)
    .where('PeripheralSet.isActive', '=', true)
    .where('_TreatmentPeripheralSets.B', '=', treatmentId)
    .executeTakeFirst();
};

/**
 * Conflict check is now at the peripheral-set level, not the staff level.
 * Two reservations may share the same staff (or different staff) as long as
 * they target different peripheral sets. The check uses a half-open range
 * [startTime, endTime) so back-to-back reservations are allowed.
 */
export const hasReservationOverlap = async ({
  db,
  organizationId,
  peripheralSetId,
  startTime,
  endTime,
  reservationIdToIgnore,
}: ReservationOverlapParams) => {
  let query = db
    .selectFrom('Reservation')
    .select('Reservation.id')
    .where('Reservation.organizationId', '=', organizationId)
    .where('Reservation.peripheralSetId', '=', peripheralSetId)
    .where('Reservation.isArchived', '=', false)
    .where('Reservation.startTime', '<', endTime)
    .where('Reservation.endTime', '>', startTime);

  if (reservationIdToIgnore) {
    query = query.where('Reservation.id', '!=', reservationIdToIgnore);
  }

  const overlappingReservation = await query.executeTakeFirst();

  return Boolean(overlappingReservation);
};
