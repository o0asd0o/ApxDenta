import { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getExpenseSummary } from './db-operations/queries/get-summary.query';

export const inputSchema = z.object({});

export type GetExpenseSummaryParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx }: GetExpenseSummaryParams) => {
  const access = await getAccess(ctx, 'view');
  const data = await getExpenseSummary(access);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
