import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { peripheralUnitArchiveManySchema } from '@repo/schemas';
import { z } from 'zod';
import { archivePeripheralUnits } from './db-operations/commands/archive-peripheral-unit.command';

const inputSchema = peripheralUnitArchiveManySchema;

export type ArchivePeripheralUnitsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: ArchivePeripheralUnitsParams) => {
  try {
    const updated = await archivePeripheralUnits(ctx.db, {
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
    console.error('Error archiving peripheral units:', error);
    throw errors.serverError('Failed to archive peripheral units');
  }
};

export { inputSchema, handler };
