import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getReservationTreatmentOptions } from './db-operations/queries/get-reservation-treatment-options.query';

const inputSchema = z.object({
  staffId: z.string(),
});

export type GetReservationTreatmentOptionsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async (params: GetReservationTreatmentOptionsParams) => {
  const result = await getReservationTreatmentOptions(params);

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
