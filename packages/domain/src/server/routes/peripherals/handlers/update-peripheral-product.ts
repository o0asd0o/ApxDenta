import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { peripheralProductUpdateSchema } from '@repo/schemas';
import { z } from 'zod';
import {
  decoratePeripheralProductDetail,
  getPeripheralProduct,
} from './db-operations/queries/get-peripheral-product.query';
import { updatePeripheralProduct } from './db-operations/commands/update-peripheral-product.command';

const inputSchema = z
  .object({
    id: z.string().uuid({ message: 'ID must be a valid UUID' }),
  })
  .and(peripheralProductUpdateSchema);

export type UpdatePeripheralProductParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: UpdatePeripheralProductParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const updated = await ctx.db
      .transaction()
      .execute(async (trx) => {
        return updatePeripheralProduct(trx, { ...input, organizationId });
      });

    const row = await getPeripheralProduct(ctx.db, {
      id: updated.id,
      organizationId,
    });

    if (!row) {
      throw errors.notFound('PeripheralProduct', { id: updated.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: decoratePeripheralProductDetail(row),
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }
    console.error('Error updating peripheral product:', error);
    throw errors.serverError('Failed to update peripheral product');
  }
};

export { inputSchema, handler };
