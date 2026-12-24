import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getInventoryStocks } from './db-operations/queries/get-inventory-stocks.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = z
  .object({
    search: z.string().max(200).optional(),
    status: z
      .enum(['ALERTS', 'IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK'])
      .optional(),
    excludeTotalCount: z.boolean().default(false),
  })
  .merge(offsetPaginationInput);

export type GetInventoryStocksInput = z.infer<typeof inputSchema>;

export type GetInventoryStocksProps = HandlerType<GetInventoryStocksInput>;

const handler = async ({ ctx, input }: GetInventoryStocksProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewPhysicalAsset) {
    throw errors.forbidden();
  }

  const result = await getInventoryStocks({ access, input });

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
