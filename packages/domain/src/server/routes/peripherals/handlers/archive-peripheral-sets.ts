import { peripheralSetArchiveManySchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { archivePeripheralSets } from './db-operations/commands/archive-peripheral-set.command';

const inputSchema = peripheralSetArchiveManySchema;

export type ArchivePeripheralSetsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: ArchivePeripheralSetsParams) => {
  try {
    const updated = await archivePeripheralSets(ctx.db, {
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

    console.error('Error archiving peripheral sets:', error);
    throw errors.serverError('Failed to archive peripheral sets');
  }
};

export { handler, inputSchema };
