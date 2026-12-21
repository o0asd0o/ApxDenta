import { peripheralProductArchiveSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { archivePeripheralProduct } from './db-operations/commands/archive-peripheral-product.command';

const inputSchema = peripheralProductArchiveSchema;

export type ArchivePeripheralProductParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: ArchivePeripheralProductParams) => {
  try {
    const updated = await archivePeripheralProduct(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!updated) {
      throw errors.notFound('PeripheralProduct', { id: input.id });
    }

    return { status: 'SUCCESS' as const, data: updated };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error archiving peripheral product:', error);
    throw errors.serverError('Failed to archive peripheral product');
  }
};

export { handler, inputSchema };
