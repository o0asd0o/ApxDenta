import { getStockOrderSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getStockOrder } from './db-operations/queries/get-stock-order.query';

const inputSchema = getStockOrderSchema;

export type GetStockOrderParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: GetStockOrderParams) => {
  try {
    const row = await getStockOrder(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!row) {
      throw errors.notFound('StockOrder', { id: input.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: row,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error fetching stock order:', error);
    throw errors.serverError('Failed to load stock order');
  }
};

export { handler, inputSchema };
