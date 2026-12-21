import { peripheralProductFiltersSchema } from '@repo/schemas';
import type { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getPeripheralProductSummary } from './db-operations/queries/get-peripheral-product-summary.query';

const inputSchema = peripheralProductFiltersSchema.pick({
  search: true,
  category: true,
  statusIn: true,
});

export type GetPeripheralProductSummaryParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async (params: GetPeripheralProductSummaryParams) => {
  return {
    status: 'SUCCESS' as const,
    data: await getPeripheralProductSummary(params),
  };
};

export { handler, inputSchema };
