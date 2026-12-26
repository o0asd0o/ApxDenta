import { TRPCError } from '@trpc/server';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { buildStaffInviteUrl } from './db-operations/_shared/staff-invitation';
import { getOrCreateStaffInvitation } from './db-operations/commands/upsert-staff-invitation.command';

const inputSchema = z.object({
  staffId: z.string().trim().min(1),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  if (!ctx.organizationId || !ctx.session?.user?.id) {
    throw errors.unauthorized('Missing organization context');
  }

  try {
    const { staff, invitation } = await getOrCreateStaffInvitation(ctx.db, {
      staffId: input.staffId,
      organizationId: ctx.organizationId,
      inviterId: ctx.session.user.id,
    });

    return {
      status: 'SUCCESS' as const,
      data: {
        invitationId: invitation.id,
        expiresAt: invitation.expiresAt,
        inviteUrl: buildStaffInviteUrl(staff.id, invitation.id),
      },
      count: 1,
      endCursor: null,
    };
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    console.error('Error generating staff invite link:', error);
    throw errors.serverError('Failed to generate staff invite link.');
  }
};

export { handler, inputSchema };
