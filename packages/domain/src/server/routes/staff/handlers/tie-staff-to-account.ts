import { TRPCError } from '@trpc/server';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { tieStaffToAccount } from './db-operations/commands/tie-staff-to-account.command';

const inputSchema = z.object({
  staffId: z.string().trim().min(1),
  userId: z.string().trim().min(1),
  invitationId: z.string().trim().min(1),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  try {
    await tieStaffToAccount(
      ctx.db,
      input.staffId,
      input.userId,
      input.invitationId,
    );

    return { status: 'SUCCESS' as const, data: null };
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    console.error('Error tying staff to account:', error);
    throw errors.serverError('Failed to link staff account.');
  }
};

export { handler, inputSchema };
