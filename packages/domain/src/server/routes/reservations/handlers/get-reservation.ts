import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getReservationById } from './db-operations/queries/get-reservation.query';

const inputSchema = z.object({
  id: z.string(),
});

export type GetReservationParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: GetReservationParams) => {
  if (!ctx.organizationId) {
    throw errors.unauthorized('Missing organization context');
  }

  const result = await getReservationById({
    db: ctx.db,
    organizationId: ctx.organizationId,
    reservationId: input.id,
  });

  if (!result) {
    throw errors.notFound('Reservation');
  }

  return { status: 'SUCCESS' as const, data: result };
};

export { handler, inputSchema };
