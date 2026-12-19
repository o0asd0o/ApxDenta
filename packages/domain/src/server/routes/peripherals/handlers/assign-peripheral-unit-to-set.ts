import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';
import { peripheralUnitAssignmentSchema } from '@repo/schemas';
import type { z } from 'zod';
import { assignPeripheralUnitToSet } from './db-operations/commands/assign-peripheral-unit-to-set.command';

const inputSchema = peripheralUnitAssignmentSchema;

export type AssignPeripheralUnitToSetParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: AssignPeripheralUnitToSetParams) => {
  try {
    const updated = await ctx.db.transaction().execute(async (trx) => {
      return assignPeripheralUnitToSet(trx, {
        unitId: input.unitId,
        peripheralSetId: input.peripheralSetId,
        organizationId: ctx.organizationId as string,
      });
    });

    return { status: 'SUCCESS' as const, data: updated };
  } catch (error) {
    // Pass through typed errors from the command (NOT_FOUND / BAD_REQUEST).
    if (error instanceof Error && 'code' in error) {
      throw error;
    }
    console.error('Error assigning peripheral unit:', error);
    throw errors.serverError('Failed to assign peripheral unit');
  }
};

export { inputSchema, handler };
