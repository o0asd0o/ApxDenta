import type { GlobalSearchHit } from '@repo/schemas';
import { sql } from 'kysely';

import type { DatabaseInstance } from '@/db';

import {
  buildFuzzyMatchCondition,
  buildRelevanceRank,
  formatEnumLabel,
  formatPesoAmount,
} from './search-matcher';

export type EntitySearchParams = {
  db: DatabaseInstance;
  organizationId: string;
  term: string;
  limit: number;
};

export const searchPatients = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const fullName = sql<string>`concat_ws(' ', "Patient"."firstName", "Patient"."lastName")`;
  const contact = sql<string>`concat_ws(' ', "Patient"."email", "Patient"."phoneNumber")`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      fullName,
      sql<string>`"Patient"."firstName"`,
      sql<string>`"Patient"."lastName"`,
      sql<string>`"Patient"."email"`,
      sql<string>`"Patient"."phoneNumber"`,
    ],
    term,
  );

  const rank = buildRelevanceRank(fullName, contact, term);

  const rows = await db
    .selectFrom('Patient')
    .where('Patient.organizationId', '=', organizationId)
    .where(matchCondition)
    .select([
      'Patient.id',
      'Patient.firstName',
      'Patient.lastName',
      'Patient.email',
      'Patient.phoneNumber',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Patient.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'patient' as const,
    title: `${row.firstName} ${row.lastName}`.trim(),
    subtitle:
      [row.email, row.phoneNumber].filter(Boolean).join(' · ') ||
      'Patient record',
  }));
};

export const searchStaffByType = async (
  params: EntitySearchParams,
  staffType: 'DOCTOR' | 'STAFF',
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const fullName = sql<string>`concat_ws(' ', "Staff"."firstName", "Staff"."lastName")`;
  const roleInfo = sql<string>`concat_ws(' ', "SpecialistsRecord"."title", "Staff"."position", "Staff"."email")`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      fullName,
      sql<string>`"Staff"."firstName"`,
      sql<string>`"Staff"."lastName"`,
      sql<string>`"Staff"."email"`,
      sql<string>`"Staff"."position"`,
      sql<string>`"SpecialistsRecord"."title"`,
    ],
    term,
  );

  const rank = buildRelevanceRank(fullName, roleInfo, term);

  const rows = await db
    .selectFrom('Staff')
    .leftJoin(
      'SpecialistsRecord',
      'SpecialistsRecord.id',
      'Staff.specialistsRecordId',
    )
    .where('Staff.organizationId', '=', organizationId)
    .where('Staff.type', '=', staffType)
    .where((eb) =>
      eb.or([
        eb('Staff.isArchived', '=', false),
        eb('Staff.isArchived', 'is', null),
      ]),
    )
    .where(matchCondition)
    .select([
      'Staff.id',
      'Staff.firstName',
      'Staff.lastName',
      'Staff.position',
      'Staff.email',
      'SpecialistsRecord.title as specialistTitle',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Staff.updatedAt', 'desc')
    .limit(limit)
    .execute();

  const kind =
    staffType === 'DOCTOR' ? ('doctor' as const) : ('staff' as const);

  return rows.map((row) => {
    const label =
      staffType === 'DOCTOR'
        ? row.specialistTitle || row.position || 'Doctor'
        : row.position || 'Staff';

    return {
      id: row.id,
      kind,
      title: `${row.firstName} ${row.lastName}`.trim(),
      subtitle: [label, row.email].filter(Boolean).join(' · '),
    };
  });
};

export const searchTreatments = async (
  params: EntitySearchParams,
  showPrice: boolean,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const nameExpr = sql<string>`"Treatment"."name"`;
  const detailsExpr = sql<string>`concat_ws(' ', replace("Treatment"."category"::text, '_', ' '), "Treatment"."description")`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      nameExpr,
      sql<string>`replace("Treatment"."category"::text, '_', ' ')`,
      sql<string>`"Treatment"."description"`,
    ],
    term,
  );

  const rank = buildRelevanceRank(nameExpr, detailsExpr, term);

  const rows = await db
    .selectFrom('Treatment')
    .where('Treatment.organizationId', '=', organizationId)
    .where('Treatment.isArchived', '=', false)
    .where('Treatment.status', '!=', 'INACTIVE')
    .where(matchCondition)
    .select(['Treatment.id', 'Treatment.name', 'Treatment.category'])
    .$if(showPrice, (query) => query.select('Treatment.pricePerDuration'))
    .orderBy(rank, 'desc')
    .orderBy('Treatment.updatedAt', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => ({
    id: row.id,
    kind: 'treatment' as const,
    title: row.name,
    subtitle: formatEnumLabel(row.category),
    meta:
      row.pricePerDuration !== undefined
        ? formatPesoAmount(row.pricePerDuration)
        : undefined,
  }));
};

export const searchReservations = async (
  params: EntitySearchParams,
): Promise<GlobalSearchHit[]> => {
  const { db, organizationId, term, limit } = params;
  const patientName = sql<string>`concat_ws(' ', "Patient"."firstName", "Patient"."lastName")`;
  const doctorName = sql<string>`concat_ws(' ', "Staff"."firstName", "Staff"."lastName")`;
  const treatmentName = sql<string>`"Treatment"."name"`;
  const primaryExpr = sql<string>`concat_ws(' ', ${patientName}, ${treatmentName})`;
  const secondaryExpr = sql<string>`concat_ws(' ', ${doctorName}, "Reservation"."note", replace("Reservation"."status"::text, '_', ' '))`;

  const matchCondition = buildFuzzyMatchCondition(
    [
      patientName,
      doctorName,
      treatmentName,
      sql<string>`"Reservation"."note"`,
      sql<string>`replace("Reservation"."status"::text, '_', ' ')`,
    ],
    term,
  );

  const rank = buildRelevanceRank(primaryExpr, secondaryExpr, term);

  const rows = await db
    .selectFrom('Reservation')
    .innerJoin('Patient', 'Patient.id', 'Reservation.patientId')
    .innerJoin('Staff', 'Staff.id', 'Reservation.staffId')
    .innerJoin('Treatment', 'Treatment.id', 'Reservation.initialTreatmentId')
    .where('Reservation.organizationId', '=', organizationId)
    .where('Reservation.isArchived', '=', false)
    .where(matchCondition)
    .select([
      'Reservation.id',
      'Reservation.patientId',
      'Reservation.staffId',
      'Reservation.status',
      'Reservation.startTime',
      'Patient.firstName as patientFirstName',
      'Patient.lastName as patientLastName',
      'Staff.firstName as doctorFirstName',
      'Staff.lastName as doctorLastName',
      'Treatment.name as treatmentName',
    ])
    .orderBy(rank, 'desc')
    .orderBy('Reservation.startTime', 'desc')
    .limit(limit)
    .execute();

  return rows.map((row) => {
    const patient = `${row.patientFirstName} ${row.patientLastName}`.trim();
    const doctor = `${row.doctorFirstName} ${row.doctorLastName}`.trim();

    const dateLabel = row.startTime.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return {
      id: row.id,
      kind: 'reservation' as const,
      title: `${patient} · ${row.treatmentName}`,
      subtitle: `Dr. ${doctor} · ${dateLabel}`,
      meta: formatEnumLabel(row.status),
      patientId: row.patientId,
      doctorId: row.staffId,
    };
  });
};
