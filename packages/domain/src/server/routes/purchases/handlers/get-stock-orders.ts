import { purchaseStockOrderFiltersSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getPurchaseStockOrders } from './db-operations/queries/get-purchase-stock-orders.query';

export const inputSchema = purchaseStockOrderFiltersSchema;

export type GetPurchaseStockOrdersParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: GetPurchaseStockOrdersParams) => {
  const access = await getAccess(ctx, 'view');
  const result = await getPurchaseStockOrders(access, input);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};
