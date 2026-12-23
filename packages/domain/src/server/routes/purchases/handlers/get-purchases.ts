import { purchaseListFiltersSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getPurchases } from './db-operations/queries/get-purchases.query';

export const inputSchema = purchaseListFiltersSchema;

export type GetPurchasesParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: GetPurchasesParams) => {
  const access = await getAccess(ctx, 'view');
  const result = await getPurchases(access, input);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};
