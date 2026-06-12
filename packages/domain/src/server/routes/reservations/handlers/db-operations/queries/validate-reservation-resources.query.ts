import type { DatabaseInstance } from '@/db';

type OrganizationScopedResourceParams = {
  db: DatabaseInstance;
  organizationId: string;
};

type ReservationResourceParams = OrganizationScopedResourceParams & {
  staffId: string;
  patientId: string;
  treatmentId: string;
};

type ReservationOverlapParams = OrganizationScopedResourceParams & {
  staffId: string;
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
}: ReservationResourceParams) => {
  const [staff, patient, treatment] = await Promise.all([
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
  ]);

  return { staff, patient, treatment };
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

export const hasReservationOverlap = async ({
  db,
  organizationId,
  staffId,
  startTime,
  endTime,
  reservationIdToIgnore,
}: ReservationOverlapParams) => {
  let query = db
    .selectFrom('Reservation')
    .select('Reservation.id')
    .where('Reservation.organizationId', '=', organizationId)
    .where('Reservation.staffId', '=', staffId)
    .where('Reservation.isArchived', '=', false)
    .where('Reservation.startTime', '<', endTime)
    .where('Reservation.endTime', '>', startTime);

  if (reservationIdToIgnore) {
    query = query.where('Reservation.id', '!=', reservationIdToIgnore);
  }

  const overlappingReservation = await query.executeTakeFirst();

  return Boolean(overlappingReservation);
};
