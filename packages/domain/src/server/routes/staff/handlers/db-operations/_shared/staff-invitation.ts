import { TRPCError } from '@trpc/server';
import dayjs from 'dayjs';

import type { StaffStatus } from '@/db';
import { env } from '@/env';
import * as errors from '@/server/common/errors';

export type StaffInviteSubject = {
  id: string;
  organizationId: string | null;
  email: string | null;
  accountId: string | null;
  status: StaffStatus | null;
  isArchived: boolean | null;
};

export type InvitationRecord = {
  id: string;
  organizationId: string;
  email: string;
  status: string;
  expiresAt: Date;
};

export const normalizeStaffEmail = (email: string) => {
  return email.trim().toLowerCase();
};

export const buildStaffInviteUrl = (staffId: string, invitationId: string) => {
  const baseUrl = env.PUBLIC_WEB_URL.replace(/\/+$/, '');
  const params = new URLSearchParams({ staffId, invitationId });

  return `${baseUrl}/register?${params.toString()}`;
};

export const validateStaffInvitation = (
  staff: StaffInviteSubject | undefined,
  invitation: InvitationRecord | undefined,
) => {
  if (
    !staff ||
    !invitation ||
    !staff.organizationId ||
    !staff.email ||
    staff.isArchived
  ) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'This invitation link is invalid.',
    });
  }

  if (
    staff.organizationId !== invitation.organizationId ||
    normalizeStaffEmail(staff.email) !== normalizeStaffEmail(invitation.email)
  ) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'This invitation link is invalid.',
    });
  }

  if (invitation.status === 'accepted' || staff.accountId !== null) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'This invitation has already been accepted.',
    });
  }

  if (invitation.status !== 'pending') {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'This invitation link is invalid.',
    });
  }

  if (staff.status !== 'ACTIVE') {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'This invitation link is invalid.',
    });
  }

  if (!dayjs(invitation.expiresAt).isAfter(dayjs())) {
    throw errors.badRequest(
      'invitationExpired',
      'This invitation has expired.',
    );
  }
};
