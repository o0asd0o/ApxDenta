import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getStock } from './db-operations/queries/get-stock.query';

const inputSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export type GetStockParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx, input }: GetStockParams) => {
  try {
    const row = await getStock(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!row) {
      throw errors.notFound('Stock', { id: input.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: row,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error fetching stock:', error);
    throw errors.serverError('Failed to load stock');
  }
};

export { handler, inputSchema };
