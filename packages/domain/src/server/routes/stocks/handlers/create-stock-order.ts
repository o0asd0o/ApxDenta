import { randomUUID } from 'node:crypto';

import { createStockOrderSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { insertStockOrder } from './db-operations/commands/insert-stock-order.command';
import { getStockOrder } from './db-operations/queries/get-stock-order.query';

const inputSchema = createStockOrderSchema;

export type CreateStockOrderParams = HandlerType<z.infer<typeof inputSchema>>;

const buildOrderNumber = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

  return `STK-${date}-${suffix}`;
};

const isOrderNumberConflict = (error: Error) => {
  return (
    'code' in error &&
    error.code === '23505' &&
    'constraint' in error &&
    error.constraint === 'uniq_stock_order_org_order_number'
  );
};

const handler = async ({ ctx, input }: CreateStockOrderParams) => {
  try {
    const organizationId = ctx.organizationId as string;
    let createdId: string | null = null;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const created = await ctx.db.transaction().execute(async (trx) => {
          return insertStockOrder(trx, {
            ...input,
            organizationId,
            orderNumber: buildOrderNumber(),
          });
        });

        createdId = created.id;
        break;
      } catch (error) {
        if (
          attempt === 0 &&
          error instanceof Error &&
          isOrderNumberConflict(error)
        ) {
          continue;
        }

        throw error;
      }
    }

    if (!createdId) {
      throw errors.serverError('Failed to create stock order');
    }

    const row = await getStockOrder(ctx.db, {
      id: createdId,
      organizationId,
    });

    if (!row) {
      throw errors.notFound('StockOrder', { id: createdId });
    }

    return {
      status: 'SUCCESS' as const,
      data: row,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error creating stock order:', error);
    throw errors.serverError('Failed to create stock order');
  }
};

export { handler, inputSchema };
