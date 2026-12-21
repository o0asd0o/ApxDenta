import { peripheralProductArchiveManySchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { archivePeripheralProducts } from './db-operations/commands/archive-peripheral-product.command';

const inputSchema = peripheralProductArchiveManySchema;

export type ArchivePeripheralProductsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: ArchivePeripheralProductsParams) => {
  try {
    const updated = await archivePeripheralProducts(ctx.db, {
      ids: input.ids,
      organizationId: ctx.organizationId as string,
    });

    return {
      status: 'SUCCESS' as const,
      data: updated,
      count: updated.length,
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error archiving peripheral products:', error);
    throw errors.serverError('Failed to archive peripheral products');
  }
};

export { handler, inputSchema };
