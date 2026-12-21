import { peripheralUnitUnassignmentSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { unassignPeripheralUnit } from './db-operations/commands/unassign-peripheral-unit.command';

const inputSchema = peripheralUnitUnassignmentSchema;

export type UnassignPeripheralUnitParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async ({ ctx, input }: UnassignPeripheralUnitParams) => {
  try {
    const updated = await unassignPeripheralUnit(ctx.db, {
      unitId: input.unitId,
      organizationId: ctx.organizationId as string,
    });

    return { status: 'SUCCESS' as const, data: updated };
  } catch (error) {
    if (error instanceof Error && 'code' in error) {
      throw error;
    }

    console.error('Error unassigning peripheral unit:', error);
    throw errors.serverError('Failed to unassign peripheral unit');
  }
};

export { handler, inputSchema };
