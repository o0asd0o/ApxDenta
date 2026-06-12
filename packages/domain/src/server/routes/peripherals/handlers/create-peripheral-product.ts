import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { peripheralProductCreateSchema } from '@repo/schemas';
import type { z } from 'zod';
import { insertPeripheralProduct } from './db-operations/commands/insert-peripheral-product.command';
import { getPeripheralProduct } from './db-operations/queries/get-peripheral-product.query';
import { decoratePeripheralProductDetail } from './db-operations/queries/get-peripheral-product.query';

const inputSchema = peripheralProductCreateSchema;

export type CreatePeripheralProductParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: CreatePeripheralProductParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const created = await ctx.db.transaction().execute(async (trx) => {
      return insertPeripheralProduct(trx, { ...input, organizationId });
    });

    // Re-read so the response includes the joined units (and matches the
    // shape returned by get-peripheral-product).
    const row = await getPeripheralProduct(ctx.db, {
      id: created.id,
      organizationId,
    });

    if (!row) {
      throw errors.notFound('PeripheralProduct', { id: created.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: decoratePeripheralProductDetail(row),
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }
    console.error('Error creating peripheral product:', error);
    throw errors.serverError('Failed to create peripheral product');
  }
};

export { inputSchema, handler };
