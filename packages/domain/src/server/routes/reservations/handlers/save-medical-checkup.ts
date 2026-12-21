import {
  type MedicalCheckupInput,
  medicalCheckupSchema as inputSchema,
} from '@repo/schemas';
import { TRPCError } from '@trpc/server';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { saveMedicalCheckup } from './db-operations/commands/save-medical-checkup.command';

type Params = HandlerType<MedicalCheckupInput>;

const handler = async ({ ctx, input }: Params) => {
  if (!ctx.organizationId)
    throw errors.unauthorized('Missing organization context');

  try {
    const data = await saveMedicalCheckup(ctx.db, ctx.organizationId, input);

    return { status: 'SUCCESS' as const, data, count: 1, endCursor: null };
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    throw errors.serverError(
      'Could not save the medical checkup. Please try again.',
    );
  }
};

export { handler, inputSchema };
