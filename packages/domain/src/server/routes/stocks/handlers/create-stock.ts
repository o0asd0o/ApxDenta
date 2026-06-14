import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { createStockSchema } from '@repo/schemas';
import type { z } from 'zod';
import { insertStock } from './db-operations/commands/insert-stock.command';
import { getStock } from './db-operations/queries/get-stock.query';

const inputSchema = createStockSchema;

export type CreateStockParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: CreateStockParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const created = await ctx.db.transaction().execute(async (trx) => {
      return insertStock(trx, { ...input, organizationId });
    });

    const row = await getStock(ctx.db, {
      id: created.id,
      organizationId,
    });

    if (!row) {
      throw errors.notFound('Stock', { id: created.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: row,
    };
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    ) {
      throw errors.alreadyExists('Stock');
    }

    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error creating stock:', error);
    throw errors.serverError('Failed to create stock');
  }
};

export { inputSchema, handler };
