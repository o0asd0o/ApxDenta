import { intakeDetails } from '@repo/schemas';

import type { DatabaseInstance } from '@/db';
import type { Viewer } from '@/server/common/access';

import { requestRows } from './workspace.query';

export function submitted(db: DatabaseInstance, viewer: Viewer) {
  const { organizationId } = viewer;

  let query = db
    .selectFrom('PatientIntake as i')
    .innerJoin('Reservation as r', 'r.id', 'i.reservationId')
    .innerJoin('Patient as p', 'p.id', 'i.patientId')
    .where('i.organizationId', '=', organizationId)
    .where('r.organizationId', '=', organizationId)
    .where('p.organizationId', '=', organizationId)
    .whereRef('p.id', '=', 'r.patientId')
    .where('i.submittedAt', 'is not', null)
    .where('r.isArchived', '=', false);

  if (viewer.role === 'doctor')
    query = query.where('r.staffId', '=', viewer.staffId ?? '');

  return query;
}

export async function queue(db: DatabaseInstance, viewer: Viewer) {
  const requests = viewer.permissions.billing
    ? await requestRows(db, viewer.organizationId)
        .where('q.status', '=', 'OPEN')
        .select(['p.firstName as patientFirst', 'p.lastName as patientLast'])
        .execute()
    : [];

  const intakes = viewer.permissions.clinicalRecords
    ? await submitted(db, viewer)
        .select([
          'p.firstName',
          'p.lastName',
          'r.startTime',
          'i.reservationId',
          'i.details',
          'i.reviewedAt',
        ])
        .orderBy('r.startTime', 'desc')
        .execute()
    : [];

  return {
    requests,
    intakes: intakes.map((i) => ({
      ...i,
      details: intakeDetails.parse(i.details),
    })),
  };
}

export async function pendingCount(db: DatabaseInstance, viewer: Viewer) {
  const appointments = viewer.permissions.billing
    ? await db
        .selectFrom('PatientRequest')
        .where('organizationId', '=', viewer.organizationId)
        .where('status', '=', 'OPEN')
        .select((eb) => eb.fn.countAll().as('count'))
        .executeTakeFirst()
    : null;

  const forms = viewer.permissions.clinicalRecords
    ? await submitted(db, viewer)
        .where('i.reviewedAt', 'is', null)
        .select((eb) => eb.fn.countAll().as('count'))
        .executeTakeFirst()
    : null;

  return Number(appointments?.count ?? 0) + Number(forms?.count ?? 0);
}
