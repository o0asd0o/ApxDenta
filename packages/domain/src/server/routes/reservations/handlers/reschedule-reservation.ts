import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { rescheduleReservation } from './db-operations/commands/reschedule-reservation.command';
import { getReservationById } from './db-operations/queries/get-reservation.query';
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

  const existingReservation = await getReservationById({
    db: ctx.db,
    organizationId: ctx.organizationId,
    reservationId: input.id,
  });

  if (!existingReservation) {
    throw errors.notFound('Reservation');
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

  const hasOverlap = await hasReservationOverlap({
    db: ctx.db,
    organizationId: ctx.organizationId,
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
    ctx: { ...ctx, organizationId: ctx.organizationId },
    input,
  });

  if (!updated) {
    throw errors.badRequest(
      'reservationLocked',
      'This reservation is closed or has a medical record.',
    );
  }

  const data = await getReservationById({
    db: ctx.db,
    organizationId: ctx.organizationId,
    reservationId: updated.id,
  });

  return { status: 'SUCCESS' as const, data, id: updated.id };
};

export { handler, inputSchema };
