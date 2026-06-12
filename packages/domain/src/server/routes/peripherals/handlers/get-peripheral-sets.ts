import type { HandlerType } from '@/server/types';
import { z } from 'zod';
import { getPeripheralSets } from './db-operations/queries/get-peripheral-sets.query';

const inputSchema = z.object({
  treatmentId: z.string().optional(),
});

export type GetPeripheralSetsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (params: GetPeripheralSetsParams) => {
  const result = await getPeripheralSets(params);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
  };
};

export { inputSchema, handler };
