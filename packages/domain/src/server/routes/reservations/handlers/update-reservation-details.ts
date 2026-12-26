import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import { createReservationNotifications } from '@/server/routes/notifications/handlers/db-operations/commands/create-reservation-notifications.command';
import type { HandlerType } from '@/server/types';

import { updateReservationDetails } from './db-operations/commands/update-reservation-details.command';
import { getReservationById } from './db-operations/queries/get-reservation.query';

const activeStatus = z.enum(['PENDING', 'ENCOUNTER']);

const inputSchema = z.object({
  reservationId: z.string().min(1),
  previousStatus: activeStatus,
  previousNote: z.string().nullable(),
  status: activeStatus.or(z.literal('CANCELLED')),
  note: z.string().trim().max(200),
});

export type UpdateDetailsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: UpdateDetailsParams) => {
  if (!ctx.organizationId)
    throw errors.unauthorized('Missing organization context');

  const viewer = await getViewer(ctx);
  const { organizationId } = viewer;

  return ctx.db.transaction().execute(async (db) => {
    const data = await updateReservationDetails(db, organizationId, input);

    if (!data)
      throw errors.badRequest(
        'reservationChanged',
        'Reservation changed or unavailable. Reopen it and try again.',
      );

    if (input.status === 'CANCELLED') {
      const reservation = await getReservationById({
        db,
        organizationId,
        reservationId: data.id,
      });

      await createReservationNotifications(
        db,
        viewer,
        'RESERVATION_CANCELLED',
        reservation,
      );
    }

    return { status: 'SUCCESS' as const, data, id: data.id };
  });
};

export { handler, inputSchema };
