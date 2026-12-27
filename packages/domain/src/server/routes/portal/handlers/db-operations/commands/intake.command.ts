import { intakeSubmission, type intakeDetails } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';

import type { Scope } from '../queries/access.query';
import { pendingVisit } from './requests.command';

export function intake(
  scope: Scope,
  input: {
    reservationId: string;
    details: z.infer<typeof intakeDetails>;
    submit: boolean;
  },
) {
  const { patientId, organizationId } = scope;
  const { reservationId, submit, details } = input;

  if (submit && !intakeSubmission.safeParse(details).success)
    throw errors.invalid('Intake', 'Please fill in the required fields.');

  return scope.db.transaction().execute(async (db) => {
    await pendingVisit({ ...scope, db }, reservationId);
    const values = { details, submittedAt: submit ? new Date() : null };

    const saved = await db
      .insertInto('PatientIntake')
      .values({ reservationId, patientId, organizationId, ...values })
      .onConflict((c) =>
        c
          .column('reservationId')
          .doUpdateSet(values)
          .where('PatientIntake.submittedAt', 'is', null)
          .where('PatientIntake.patientId', '=', patientId)
          .where('PatientIntake.organizationId', '=', organizationId),
      )
      .returning('reservationId')
      .executeTakeFirst();

    if (!saved) throw errors.locked('Intake');
  });
}

export function confirm(scope: Scope, id: string, start: Date) {
  return scope.db.transaction().execute(async (db) => {
    await pendingVisit({ ...scope, db }, id, start);
    await db
      .updateTable('Reservation')
      .set({ confirmedAt: new Date() })
      .where('id', '=', id)
      .where('patientId', '=', scope.patientId)
      .where('organizationId', '=', scope.organizationId)
      .execute();
  });
}
