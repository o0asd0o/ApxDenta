import { stockListFiltersSchema } from '@repo/schemas';
import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStocks } from './db-operations/queries/get-stocks.query';

const inputSchema = stockListFiltersSchema.extend({
  excludeTotalCount: z.boolean().default(false),
});

export type GetStocksParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (params: GetStocksParams) => {
  const result = await getStocks(params);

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
