import { z } from 'zod';

import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getAllReservations } from './db-operations/queries/get-all-reservations.query';

const reservationStatusSchema = z.enum([
  'DONE',
  'CANCELLED',
  'PENDING',
  'ENCOUNTER',
  'NO_SHOW',
]);

const inputSchema = z
  .object({
    staffId: z.string().optional(),
    patientId: z.string().optional(),
    status: reservationStatusSchema.optional(),
    from: z.date().optional(),
    to: z.date().optional(),
  })
  .merge(offsetPaginationInput)
  .refine((input) => !input.from || !input.to || input.to > input.from, {
    message: 'to must be after from',
    path: ['to'],
  });

export type GetAllReservationsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (context: GetAllReservationsParams) => {
  const result = await getAllReservations(context);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};

export { handler, inputSchema };
