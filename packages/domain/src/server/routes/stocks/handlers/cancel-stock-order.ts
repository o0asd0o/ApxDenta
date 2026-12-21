import { cancelStockOrderSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { updateStockOrderStatus } from './db-operations/commands/update-stock-order-status.command';
import { getStockOrder } from './db-operations/queries/get-stock-order.query';

const inputSchema = cancelStockOrderSchema;

export type CancelStockOrderParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: CancelStockOrderParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const updated = await updateStockOrderStatus(ctx.db, {
      id: input.id,
      organizationId,
      patch: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    if (!updated) {
      throw errors.notFound('StockOrder', { id: input.id });
    }

    const row = await getStockOrder(ctx.db, {
      id: input.id,
      organizationId,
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

    console.error('Error cancelling stock order:', error);
    throw errors.serverError('Failed to cancel stock order');
  }
};

export { handler, inputSchema };
