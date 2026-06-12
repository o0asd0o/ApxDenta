import type { CreateReservationParams } from '../../create-reservation';

export const createReservation = async ({
  ctx,
  input,
}: CreateReservationParams & {
  ctx: CreateReservationParams['ctx'] & { organizationId: string };
}) => {
  return ctx.db
    .insertInto('Reservation')
    .values({
      note: input.note ?? null,
      status: 'PENDING',
      staffId: input.staffId,
      patientId: input.patientId,
      initialTreatmentId: input.initialTreatmentId,
      organizationId: ctx.organizationId,
      duration: input.duration,
      startTime: input.startTime,
      endTime: input.endTime,
      peripheralSetId: input.peripheralSetId,
    })
    .returning('id')
    .executeTakeFirstOrThrow();
};
