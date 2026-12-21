import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import {
  decoratePeripheralProductDetail,
  getPeripheralProduct,
} from './db-operations/queries/get-peripheral-product.query';

const inputSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export type GetPeripheralProductParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: GetPeripheralProductParams) => {
  try {
    const row = await getPeripheralProduct(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!row) {
      throw errors.notFound('PeripheralProduct', { id: input.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: decoratePeripheralProductDetail(row),
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error fetching peripheral product:', error);
    throw errors.serverError('Failed to load peripheral product');
  }
};

export { handler, inputSchema };
