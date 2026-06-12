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
    })
    .where('Reservation.id', '=', input.id)
    .where('Reservation.organizationId', '=', ctx.organizationId)
    .where('Reservation.isArchived', '=', false)
    .returning('id')
    .executeTakeFirst();
};
