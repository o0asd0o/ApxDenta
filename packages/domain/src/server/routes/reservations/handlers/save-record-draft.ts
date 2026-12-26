import {
  type SaveRecordDraftInput,
  saveRecordDraftSchema as inputSchema,
} from '@repo/schemas';
import { TRPCError } from '@trpc/server';

import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { saveRecordDraft } from './db-operations/commands/medical-record.command';

const handler = async ({ ctx, input }: HandlerType<SaveRecordDraftInput>) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');
  const viewer = await getViewer(ctx);

  try {
    await saveRecordDraft(
      ctx.db,
      viewer.organizationId,
      viewer.userId,
      input,
      viewer.permissions.billing,
    );

    return {
      status: 'SUCCESS' as const,
      data: { reservationId: input.reservationId },
      count: 1,
      endCursor: null,
    };
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    throw errors.serverError(
      'Could not save medical record progress. Please try again.',
    );
  }
};

export { handler, inputSchema };
