import type { appointmentRequest } from '@repo/schemas';
import type { z } from 'zod';

import type { DatabaseInstance } from '@/db';
import type { Viewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import { createReservationNotifications } from '@/server/routes/notifications/handlers/db-operations/commands/create-reservation-notifications.command';
import { getReservationById } from '@/server/routes/reservations/handlers/db-operations/queries/get-reservation.query';

import type { Scope } from '../queries/access.query';
import { clinicDay, slots } from '../queries/slots.query';

const changed = () =>
  errors.invalid(
    'Reservation',
    'This appointment changed or is no longer available. Refresh and try again.',
  );

export async function pendingVisit(
  { db, patientId, organizationId }: Scope,
  id: string,
  start?: Date,
) {
  const row = await db
    .selectFrom('Reservation')
    .where('organizationId', '=', organizationId)
    .where('patientId', '=', patientId)
    .where('id', '=', id)
    .where('isArchived', '=', false)
    .where('status', '=', 'PENDING')
    .where('startTime', '>', new Date())
    .where((eb) =>
      eb.not(
        eb.exists(
          eb
            .selectFrom('MedicalCheckup')
            .select('id')
            .whereRef('reservationId', '=', 'Reservation.id')
            .where('recordedAt', 'is not', null),
        ),
      ),
    )
    .select(['id', 'startTime', 'endTime', 'staffId', 'initialTreatmentId'])
    .forUpdate()
    .executeTakeFirst();

  if (!row || (start && row.startTime.getTime() !== start.getTime()))
    throw changed();

  return row;
}

async function available(
  scope: Scope,
  row: {
    startTime: Date;
    treatmentId: string;
    staffId: string;
    reservationId: string | null;
  },
) {
  const choices = await slots(scope, {
    day: clinicDay(row.startTime),
    staffId: row.staffId,
    treatmentId: row.treatmentId,
    reservationId: row.reservationId ?? undefined,
  });

  const slot = choices.find(
    (s) => s.startTime.getTime() === row.startTime.getTime(),
  );

  if (!slot)
    throw errors.invalid(
      'Slot',
      'That time is no longer available. Choose another time.',
    );

  return slot;
}

export function requestVisit(
  scope: Scope,
  input: z.infer<typeof appointmentRequest>,
) {
  const { patientId, organizationId } = scope;

  return scope.db.transaction().execute(async (db) => {
    const visit =
      input.kind === 'BOOK'
        ? null
        : await pendingVisit(
            { ...scope, db },
            input.reservationId,
            input.originalStart,
          );

    const row = {
      patientId,
      organizationId,
      kind: input.kind,
      reservationId: visit?.id ?? null,
      originalStart: visit?.startTime ?? null,
      staffId: input.kind === 'CANCEL' ? visit?.staffId : input.staffId,
      startTime: input.kind === 'CANCEL' ? visit?.startTime : input.startTime,
      treatmentId:
        input.kind === 'BOOK' ? input.treatmentId : visit?.initialTreatmentId,
    };

    const { staffId, startTime, treatmentId } = row;

    if (!staffId || !startTime || !treatmentId) throw changed();
    const values = { ...row, staffId, startTime, treatmentId };

    if (input.kind !== 'CANCEL') {
      if (
        visit?.startTime.getTime() === startTime.getTime() &&
        staffId === visit.staffId
      )
        throw errors.invalid('Slot', 'Choose a different appointment time.');
      await available({ ...scope, db }, values);
    }

    const result = await db
      .insertInto('PatientRequest')
      .values(values)
      .onConflict((c) => c.doNothing())
      .returning('id')
      .executeTakeFirst();

    if (!result)
      throw errors.invalid(
        'Request',
        'You already have a pending request for this appointment.',
      );

    return result;
  });
}

export function reviewRequest(
  database: DatabaseInstance,
  viewer: Viewer,
  id: string,
  approve: boolean,
) {
  const { organizationId } = viewer;

  return database.transaction().execute(async (db) => {
    const row = await db
      .selectFrom('PatientRequest')
      .where('id', '=', id)
      .where('organizationId', '=', organizationId)
      .where('status', '=', 'OPEN')
      .selectAll()
      .forUpdate()
      .executeTakeFirst();

    if (!row) throw changed();
    const { patientId, kind, treatmentId } = row;
    let reservationId = row.reservationId;

    if (approve) {
      const active = await db
        .selectFrom('Patient')
        .where('id', '=', patientId)
        .where('organizationId', '=', organizationId)
        .where('status', '!=', 'INACTIVE')
        .select('id')
        .forUpdate()
        .executeTakeFirst();

      if (!active) throw changed();
      const scope = { db, organizationId, patientId };

      const previous = reservationId
        ? await pendingVisit(
            scope,
            reservationId,
            row.originalStart ?? undefined,
          )
        : undefined;

      if (previous && previous.initialTreatmentId !== treatmentId)
        throw changed();

      if (kind === 'CANCEL' && previous) {
        await db
          .updateTable('Reservation')
          .set({
            status: 'CANCELLED',
            updatedAt: new Date(),
            confirmedAt: null,
          })
          .where('id', '=', previous.id)
          .where('organizationId', '=', organizationId)
          .execute();
      } else {
        await db
          .selectFrom('PeripheralSet')
          .where('organizationId', '=', organizationId)
          .where('isActive', '=', true)
          .select('id')
          .orderBy('id')
          .forUpdate()
          .execute();
        const slot = await available(scope, row);

        if (previous) {
          await db
            .updateTable('Reservation')
            .set({ ...slot, confirmedAt: null, updatedAt: new Date() })
            .where('id', '=', previous.id)
            .where('organizationId', '=', organizationId)
            .execute();
        } else if (kind === 'BOOK') {
          const created = await db
            .insertInto('Reservation')
            .values({
              ...slot,
              initialTreatmentId: treatmentId,
              patientId,
              organizationId,
              status: 'PENDING',
            })
            .returning('id')
            .executeTakeFirstOrThrow();

          reservationId = created.id;
        } else throw changed();
      }

      if (!reservationId) throw changed();

      const data = await getReservationById({
        db,
        organizationId,
        reservationId,
      });

      await createReservationNotifications(
        db,
        viewer,
        kind === 'BOOK'
          ? 'RESERVATION_CREATED'
          : kind === 'CANCEL'
            ? 'RESERVATION_CANCELLED'
            : 'RESERVATION_RESCHEDULED',
        data,
        previous && kind === 'MOVE' ? previous : undefined,
      );
    }

    await db
      .updateTable('PatientRequest')
      .where('id', '=', id)
      .where('organizationId', '=', organizationId)
      .set({
        reservationId,
        status: approve ? 'APPROVED' : 'DECLINED',
        reviewedAt: new Date(),
        reviewedBy: viewer.userId,
      })
      .execute();
  });
}
