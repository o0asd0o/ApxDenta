import type { RescheduleReservationParams } from '../../reschedule-reservation';

export const rescheduleReservation = async ({
  ctx,
  input,
}: RescheduleReservationParams & {
  ctx: RescheduleReservationParams['ctx'] & { organizationId: string };
}) => {
  return ctx.db
    .updateTable('Reservation')
    .set({
      staffId: input.staffId,
      startTime: input.startTime,
      endTime: input.endTime,
      duration: input.duration,
      peripheralSetId: input.peripheralSetId,
      initialTreatmentId: input.initialTreatmentId,
    })
    .where('Reservation.id', '=', input.id)
    .where('Reservation.organizationId', '=', ctx.organizationId)
    .where('Reservation.isArchived', '=', false)
    .returning('id')
    .executeTakeFirst();
};
