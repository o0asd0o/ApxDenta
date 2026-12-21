import { peripheralSetUpdateSchema } from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { updatePeripheralSet } from './db-operations/commands/update-peripheral-set.command';
import {
  decorateManagedPeripheralSet,
  getManagedPeripheralSet,
} from './db-operations/queries/get-managed-peripheral-set.query';

const inputSchema = z
  .object({
    id: z.string().uuid({ message: 'ID must be a valid UUID' }),
  })
  .and(peripheralSetUpdateSchema);

export type UpdatePeripheralSetParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: UpdatePeripheralSetParams) => {
  try {
    const organizationId = ctx.organizationId as string;

    const updated = await ctx.db.transaction().execute(async (trx) => {
      return updatePeripheralSet(trx, { ...input, organizationId });
    });

    const row = await getManagedPeripheralSet(ctx.db, {
      id: updated.id,
      organizationId,
    });

    if (!row) {
      throw errors.notFound('PeripheralSet', { id: updated.id });
    }

    return {
      status: 'SUCCESS' as const,
      data: decorateManagedPeripheralSet(row),
    };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error updating peripheral set:', error);
    throw errors.serverError('Failed to update peripheral set');
  }
};

export { handler, inputSchema };
