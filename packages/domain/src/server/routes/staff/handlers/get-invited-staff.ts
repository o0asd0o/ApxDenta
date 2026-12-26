import { TRPCError } from '@trpc/server';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { validateStaffInvitation } from './db-operations/_shared/staff-invitation';
import { getInvitedStaffRecord } from './db-operations/queries/get-invited-staff.query';

const inputSchema = z.object({
  staffId: z.string().trim().min(1),
  invitationId: z.string().trim().min(1),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  try {
    const { staff, invitation } = await getInvitedStaffRecord(
      ctx.db,
      input.staffId,
      input.invitationId,
    );

    validateStaffInvitation(staff, invitation);

    if (!staff || !staff.email || !staff.organizationName) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'This invitation link is invalid.',
      });
    }

    const minimalInfo = {
      firstName: staff.firstName,
      lastName: staff.lastName,
      email: staff.email,
      avatar: staff.avatar,
      organizationName: staff.organizationName,
    };

    return { status: 'SUCCESS' as const, data: minimalInfo };
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    console.error('Error loading invited staff:', error);
    throw errors.serverError('Failed to verify staff invitation.');
  }
};

export { handler, inputSchema };
