import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getAvailablePeripheralSets } from './db-operations/queries/get-available-peripheral-sets.query';

const inputSchema = z.object({
  treatmentId: z.string(),
  startTime: z.date(),
  endTime: z.date(),
  excludeReservationId: z.string().optional(),
});

export type GetAvailablePeripheralSetsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async (params: GetAvailablePeripheralSetsParams) => {
  const result = await getAvailablePeripheralSets(params);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
  };
};

export { handler, inputSchema };
