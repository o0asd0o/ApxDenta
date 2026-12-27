import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import { createReservationNotifications } from '@/server/routes/notifications/handlers/db-operations/commands/create-reservation-notifications.command';
import type { HandlerType } from '@/server/types';

import { rescheduleReservation } from './db-operations/commands/reschedule-reservation.command';
import {
  lockReservation,
  getReservationById,
} from './db-operations/queries/get-reservation.query';
import {
  getCompatiblePeripheralSet,
  getSchedulableStaff,
  hasReservationOverlap,
} from './db-operations/queries/validate-reservation-resources.query';

const inputSchema = z
  .object({
    id: z.string(),
    staffId: z.string(),
    startTime: z.date(),
    duration: z.number().int().positive(),
    endTime: z.date(),
    peripheralSetId: z.string(),
    initialTreatmentId: z.string(),
  })
  .refine((input) => input.endTime > input.startTime, {
    message: 'endTime must be after startTime',
    path: ['endTime'],
  });

export type RescheduleReservationParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ input, ctx }: RescheduleReservationParams) => {
  if (!ctx.organizationId) {
    throw errors.unauthorized('Missing organization context');
  }

  const staff = await getSchedulableStaff({
    db: ctx.db,
    organizationId: ctx.organizationId,
    staffId: input.staffId,
  });

  if (!staff) {
    throw errors.badRequest('invalidStaff', 'Staff must be an active doctor');
  }

  const peripheralSet = await getCompatiblePeripheralSet({
    db: ctx.db,
    organizationId: ctx.organizationId,
    peripheralSetId: input.peripheralSetId,
    treatmentId: input.initialTreatmentId,
  });

  if (!peripheralSet) {
    throw errors.badRequest(
      'invalidPeripheralSet',
      'Peripheral set does not belong to this organization, is inactive, or is not compatible with the treatment',
    );
  }

  const viewer = await getViewer(ctx);
  const { organizationId } = viewer;

  return ctx.db.transaction().execute(async (db) => {
    const previous = await lockReservation(db, organizationId, input.id);

    if (!previous) throw errors.notFound('Reservation');

    await db
      .selectFrom('PeripheralSet')
      .select('id')
      .where('organizationId', '=', organizationId)
      .where('id', '=', input.peripheralSetId)
      .forUpdate()
      .executeTakeFirstOrThrow();

    const hasOverlap = await hasReservationOverlap({
      db,
      organizationId,
      peripheralSetId: input.peripheralSetId,
      startTime: input.startTime,
      endTime: input.endTime,
      reservationIdToIgnore: input.id,
    });

    if (hasOverlap) {
      throw errors.badRequest(
        'reservationOverlap',
        'Reservation overlaps an existing reservation on the same peripheral set',
      );
    }

    const updated = await rescheduleReservation({
      ctx: { ...ctx, db, organizationId },
      input,
    });

    if (!updated) {
      throw errors.badRequest(
        'reservationLocked',
        'This reservation is closed or has a medical record.',
      );
    }

    const data = await getReservationById({
      db,
      organizationId,
      reservationId: updated.id,
    });

    await createReservationNotifications(
      db,
      viewer,
      'RESERVATION_RESCHEDULED',
      data,
      previous,
    );

    return { status: 'SUCCESS' as const, data, id: updated.id };
  });
};

export { handler, inputSchema };
