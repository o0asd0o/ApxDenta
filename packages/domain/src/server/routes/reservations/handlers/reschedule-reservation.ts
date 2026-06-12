import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { z } from 'zod';
import { rescheduleReservation } from './db-operations/commands/reschedule-reservation.command';
import { getReservationById } from './db-operations/queries/get-reservation.query';
import {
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

  const hasOverlap = await hasReservationOverlap({
    db: ctx.db,
    organizationId: ctx.organizationId,
    staffId: input.staffId,
    startTime: input.startTime,
    endTime: input.endTime,
    reservationIdToIgnore: input.id,
  });

  if (hasOverlap) {
    throw errors.badRequest(
      'reservationOverlap',
      'Reservation overlaps existing staff reservation',
    );
  }

  const updated = await rescheduleReservation({
    ctx: { ...ctx, organizationId: ctx.organizationId },
    input,
  });

  if (!updated) {
    throw errors.notFound('Reservation');
  }

  const data = await getReservationById({
    db: ctx.db,
    organizationId: ctx.organizationId,
    reservationId: updated.id,
  });

  return { status: 'SUCCESS' as const, data, id: updated.id };
};

export { inputSchema, handler };
