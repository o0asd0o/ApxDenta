import { TRPCError } from '@trpc/server';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { sendStaffConfirmationEmail } from './__helpers';
import { buildStaffInviteUrl } from './db-operations/_shared/staff-invitation';
import { reissueStaffInvitation } from './db-operations/commands/upsert-staff-invitation.command';
import { getOrganizationById } from './db-operations/queries/get-organization.query';

const inputSchema = z.object({
  staffId: z.string().trim().min(1),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  if (!ctx.organizationId || !ctx.session?.user?.id) {
    throw errors.unauthorized('Missing organization context');
  }

  try {
    const { staff, invitation } = await reissueStaffInvitation(ctx.db, {
      staffId: input.staffId,
      organizationId: ctx.organizationId,
      inviterId: ctx.session.user.id,
    });

    const organization = await getOrganizationById(ctx.db, ctx.organizationId);

    await sendStaffConfirmationEmail({
      staff,
      invitation,
      organization,
      user: ctx.session.user,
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

    console.error('Error resending staff invitation:', error);
    throw errors.serverError('Failed to resend staff invitation.');
  }
};

export { handler, inputSchema };
