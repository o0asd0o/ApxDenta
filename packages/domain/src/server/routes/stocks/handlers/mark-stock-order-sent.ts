import { markStockOrderSentSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { updateStockOrderStatus } from './db-operations/commands/update-stock-order-status.command';
import { getStockOrder } from './db-operations/queries/get-stock-order.query';

const inputSchema = markStockOrderSentSchema;

export type MarkStockOrderSentParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: MarkStockOrderSentParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const updated = await updateStockOrderStatus(ctx.db, {
      id: input.id,
      organizationId,
      patch: {
        status: 'SENT',
        sentAt: new Date(),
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

    console.error('Error marking stock order sent:', error);
    throw errors.serverError('Failed to mark stock order sent');
  }
};

export { handler, inputSchema };
