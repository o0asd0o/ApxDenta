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
      confirmedAt: null,
      updatedAt: new Date(),
      startTime: input.startTime,
      endTime: input.endTime,
      duration: input.duration,
      peripheralSetId: input.peripheralSetId,
      initialTreatmentId: input.initialTreatmentId,
    })
    .where('Reservation.id', '=', input.id)
    .where('Reservation.organizationId', '=', ctx.organizationId)
    .where('Reservation.isArchived', '=', false)
    .where('Reservation.status', 'in', ['PENDING', 'ENCOUNTER'])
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
    .returning('id')
    .executeTakeFirst();
};
