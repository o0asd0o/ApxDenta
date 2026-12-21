import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { updateReservationDetails } from './db-operations/commands/update-reservation-details.command';

const activeStatus = z.enum(['PENDING', 'ENCOUNTER']);

const inputSchema = z.object({
  reservationId: z.string().min(1),
  previousStatus: activeStatus,
  previousNote: z.string().nullable(),
  status: activeStatus,
  note: z.string().trim().max(200),
});

export type UpdateDetailsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: UpdateDetailsParams) => {
  if (!ctx.organizationId)
    throw errors.unauthorized('Missing organization context');

  const data = await updateReservationDetails(
    ctx.db,
    ctx.organizationId,
    input,
  );

  if (!data)
    throw errors.badRequest(
      'reservationChanged',
      'Reservation changed or unavailable. Reopen it and try again.',
    );

  return { status: 'SUCCESS' as const, data, id: data.id };
};

export { handler, inputSchema };
