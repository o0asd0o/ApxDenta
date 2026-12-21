import { peripheralSetFiltersSchema } from '@repo/schemas';
import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getManagedPeripheralSets } from './db-operations/queries/get-managed-peripheral-sets.query';

const inputSchema = peripheralSetFiltersSchema.extend({
  excludeTotalCount: z.boolean().default(false),
});

export type GetManagedPeripheralSetsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async (params: GetManagedPeripheralSetsParams) => {
  const result = await getManagedPeripheralSets(params);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
    summary: result.summary,
  };
};

export { handler, inputSchema };
