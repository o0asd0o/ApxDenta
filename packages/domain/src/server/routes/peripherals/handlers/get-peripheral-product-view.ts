import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import {
  decoratePeripheralProductView,
  getPeripheralProductView,
} from './db-operations/queries/get-peripheral-product-view.query';

const inputSchema = z.object({
  id: z.string().uuid({ message: 'ID must be a valid UUID' }),
});

export type GetPeripheralProductViewParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: GetPeripheralProductViewParams) => {
  try {
    const row = await getPeripheralProductView(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!row) {
      throw errors.notFound('PeripheralProduct', { id: input.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: decoratePeripheralProductView(row),
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error fetching peripheral product view:', error);
    throw errors.serverError('Failed to load peripheral product view');
  }
};

export { handler, inputSchema };
