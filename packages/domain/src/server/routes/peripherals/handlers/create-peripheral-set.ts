import { peripheralSetCreateSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { insertPeripheralSet } from './db-operations/commands/insert-peripheral-set.command';
import {
  decorateManagedPeripheralSet,
  getManagedPeripheralSet,
} from './db-operations/queries/get-managed-peripheral-set.query';

const inputSchema = peripheralSetCreateSchema;

export type CreatePeripheralSetParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: CreatePeripheralSetParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const created = await ctx.db.transaction().execute(async (trx) => {
      return insertPeripheralSet(trx, { ...input, organizationId });
    });

    const row = await getManagedPeripheralSet(ctx.db, {
      id: created.id,
      organizationId,
    });

    if (!row) {
      throw errors.notFound('PeripheralSet', { id: created.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: decorateManagedPeripheralSet(row),
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error creating peripheral set:', error);
    throw errors.serverError('Failed to create peripheral set');
  }
};

export { handler, inputSchema };
