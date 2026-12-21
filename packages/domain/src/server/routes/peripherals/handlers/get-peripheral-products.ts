import { peripheralProductFiltersSchema } from '@repo/schemas';
import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import {
  decoratePeripheralProductList,
  getPeripheralProducts,
} from './db-operations/queries/get-peripheral-products.query';

const inputSchema = peripheralProductFiltersSchema.extend({
  excludeTotalCount: z.boolean().default(false),
});

export type GetPeripheralProductsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async (params: GetPeripheralProductsParams) => {
  const result = await getPeripheralProducts(params);

  return {
    status: 'SUCCESS' as const,
    data: decoratePeripheralProductList(result.items),
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};

export { handler, inputSchema };
