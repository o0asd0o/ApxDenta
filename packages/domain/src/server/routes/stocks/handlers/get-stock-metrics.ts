import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getStockMetrics } from './db-operations/queries/get-stock-metrics.query';

const inputSchema = z.object({});

export type GetStockMetricsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx }: GetStockMetricsParams) => {
  const data = await getStockMetrics({
    db: ctx.db,
    organizationId: ctx.organizationId as string,
  });

  return {
    status: 'SUCCESS' as const,
    data,
  };
};

export { handler, inputSchema };
