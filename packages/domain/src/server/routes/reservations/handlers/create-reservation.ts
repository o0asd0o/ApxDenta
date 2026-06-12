import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { z } from 'zod';
import { createReservation } from './db-operations/commands/create-reservation.command';
import { getReservationById } from './db-operations/queries/get-reservation.query';
import {
  getReservationResources,
  hasReservationOverlap,
} from './db-operations/queries/validate-reservation-resources.query';

const inputSchema = z
  .object({
    note: z.string().nullable().optional(),
    staffId: z.string(),
    startTime: z.date(),
    duration: z.number().int().positive(),
    endTime: z.date(),
    initialTreatmentId: z.string(),
    patientId: z.string(),
  })
  .refine((input) => input.endTime > input.startTime, {
    message: 'endTime must be after startTime',
    path: ['endTime'],
  });

export type CreateReservationParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: CreateReservationParams) => {
  if (!ctx.organizationId) {
    throw errors.unauthorized('Missing organization context');
  }

  const resources = await getReservationResources({
    db: ctx.db,
    organizationId: ctx.organizationId,
    staffId: input.staffId,
    patientId: input.patientId,
    treatmentId: input.initialTreatmentId,
  });

  if (!resources.staff) {
    throw errors.badRequest('invalidStaff', 'Staff must be an active doctor');
  }

  if (!resources.patient) {
    throw errors.badRequest(
      'invalidPatient',
      'Patient does not belong to this organization',
    );
  }

  if (!resources.treatment) {
    throw errors.badRequest(
      'invalidTreatment',
      'Treatment does not belong to this organization',
    );
  }

  const hasOverlap = await hasReservationOverlap({
    db: ctx.db,
    organizationId: ctx.organizationId,
    staffId: input.staffId,
    startTime: input.startTime,
    endTime: input.endTime,
  });

  if (hasOverlap) {
    throw errors.badRequest(
      'reservationOverlap',
      'Reservation overlaps existing staff reservation',
    );
  }

  const created = await createReservation({
    ctx: { ...ctx, organizationId: ctx.organizationId },
    input,
  });

  const data = await getReservationById({
    db: ctx.db,
    organizationId: ctx.organizationId,
    reservationId: created.id,
  });

  return { status: 'SUCCESS' as const, data, id: created.id };
};

export { inputSchema, handler };
