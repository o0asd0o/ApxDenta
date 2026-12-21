import {
  type SaveCheckupDraftInput,
  saveCheckupDraftSchema as inputSchema,
} from '@repo/schemas';
import { TRPCError } from '@trpc/server';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { saveCheckupDraft } from './db-operations/commands/save-checkup-draft.command';

const handler = async ({ ctx, input }: HandlerType<SaveCheckupDraftInput>) => {
  if (!ctx.organizationId || !ctx.session)
    throw errors.unauthorized('Missing organization context');

  try {
    await saveCheckupDraft(
      ctx.db,
      ctx.organizationId,
      ctx.session.user.id,
      input,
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
      'Could not save checkup progress. Please try again.',
    );
  }
};

export { handler, inputSchema };
