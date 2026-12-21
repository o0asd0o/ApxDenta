import { peripheralSetArchiveSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { archivePeripheralSet } from './db-operations/commands/archive-peripheral-set.command';

const inputSchema = peripheralSetArchiveSchema;

export type ArchivePeripheralSetParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: ArchivePeripheralSetParams) => {
  try {
    const updated = await archivePeripheralSet(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!updated) {
      throw errors.notFound('PeripheralSet', { id: input.id });
    }

    return { status: 'SUCCESS' as const, data: updated };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error archiving peripheral set:', error);
    throw errors.serverError('Failed to archive peripheral set');
  }
};

export { handler, inputSchema };
