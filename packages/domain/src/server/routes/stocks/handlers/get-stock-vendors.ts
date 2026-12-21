import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStockVendors } from './db-operations/queries/get-stock-vendors.query';

const inputSchema = z.object({
  search: z.string().trim().optional(),
});

export type GetStockVendorsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: GetStockVendorsParams) => {
  const data = await getStockVendors({
    db: ctx.db,
    organizationId: ctx.organizationId as string,
    search: input.search,
  });

  return {
    status: 'SUCCESS' as const,
    data,
    count: data.length,
    endCursor: null,
  };
};

export { handler, inputSchema };
