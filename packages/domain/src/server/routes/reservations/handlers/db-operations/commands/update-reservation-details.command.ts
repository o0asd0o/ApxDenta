import type { DatabaseInstance } from '@/db';

import type { UpdateDetailsParams } from '../../update-reservation-details';

export function updateReservationDetails(
  db: DatabaseInstance,
  organizationId: string,
  input: UpdateDetailsParams['input'],
) {
  return db
    .updateTable('Reservation')
    .set({
      note: input.note || null,
      status: input.status,
      updatedAt: new Date(),
    })
    .where('id', '=', input.reservationId)
    .where('organizationId', '=', organizationId)
    .where('isArchived', '=', false)
    .where('status', '=', input.previousStatus)
    .where('note', input.previousNote === null ? 'is' : '=', input.previousNote)
    .returning('id')
    .executeTakeFirst();
}
