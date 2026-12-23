import { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getPurchaseSummary } from './db-operations/queries/get-summary.query';

export const inputSchema = z.object({});

export type GetPurchaseSummaryParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx }: GetPurchaseSummaryParams) => {
  const access = await getAccess(ctx, 'view');
  const data = await getPurchaseSummary(access);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
