import { peripheralUnitArchiveSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { archivePeripheralUnit } from './db-operations/commands/archive-peripheral-unit.command';

const inputSchema = peripheralUnitArchiveSchema;

export type ArchivePeripheralUnitParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: ArchivePeripheralUnitParams) => {
  try {
    const updated = await archivePeripheralUnit(ctx.db, {
      id: input.id,
      organizationId: ctx.organizationId as string,
    });

    if (!updated) {
      throw errors.notFound('PeripheralUnit', { id: input.id });
    }

    return { status: 'SUCCESS' as const, data: updated };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error archiving peripheral unit:', error);
    throw errors.serverError('Failed to archive peripheral unit');
  }
};

export { handler, inputSchema };
