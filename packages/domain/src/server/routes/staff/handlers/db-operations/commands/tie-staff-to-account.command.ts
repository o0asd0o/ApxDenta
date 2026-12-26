import { TRPCError } from '@trpc/server';

import type { DatabaseInstance } from '@/db';
import * as errors from '@/server/common/errors';

import {
  normalizeStaffEmail,
  validateStaffInvitation,
} from '../_shared/staff-invitation';

export const tieStaffToAccount = async (
  db: DatabaseInstance,
  staffId: string,
  userId: string,
  invitationId: string,
) => {
  await db.transaction().execute(async (tx) => {
    const staff = await tx
      .selectFrom('Staff')
      .select([
        'id',
        'organizationId',
        'email',
        'accountId',
        'type',
        'status',
        'isArchived',
      ])
      .where('id', '=', staffId)
      .forUpdate()
      .executeTakeFirst();

    const invitation = await tx
      .selectFrom('invitation')
      .select(['id', 'organizationId', 'email', 'status', 'expiresAt'])
      .where('id', '=', invitationId)
      .forUpdate()
      .executeTakeFirst();

    validateStaffInvitation(staff, invitation);

    if (!staff || !invitation || !staff.organizationId) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'This invitation link is invalid.',
      });
    }

    const [user, account] = await Promise.all([
      tx
        .selectFrom('user')
        .select(['id', 'email'])
        .where('id', '=', userId)
        .executeTakeFirst(),
      tx
        .selectFrom('account')
        .select(['id', 'userId'])
        .where('userId', '=', userId)
        .executeTakeFirst(),
    ]);

    if (!user || !account) {
      throw errors.invalid('Account', 'User account could not be found.');
    }

    if (
      normalizeStaffEmail(user.email) !== normalizeStaffEmail(invitation.email)
    ) {
      throw errors.invalid(
        'Account',
        'Account email does not match the invitation.',
      );
    }

    const existingLinkedStaff = await tx
      .selectFrom('Staff')
      .select(['id'])
      .where('accountId', '=', account.id)
      .executeTakeFirst();

    if (existingLinkedStaff) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'This account is already linked to a staff profile.',
      });
    }

    const updatedInvitation = await tx
      .updateTable('invitation')
      .set({ status: 'accepted' })
      .where('id', '=', invitationId)
      .where('status', '=', 'pending')
      .executeTakeFirst();

    if (Number(updatedInvitation.numUpdatedRows) !== 1) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'This invitation has already been accepted.',
      });
    }

    const updatedStaff = await tx
      .updateTable('Staff')
      .set({ accountId: account.id, updatedAt: new Date() })
      .where('id', '=', staffId)
      .where('accountId', 'is', null)
      .executeTakeFirst();

    if (Number(updatedStaff.numUpdatedRows) !== 1) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'This invitation has already been accepted.',
      });
    }

    const existingMember = await tx
      .selectFrom('member')
      .select(['id'])
      .where('organizationId', '=', staff.organizationId)
      .where('userId', '=', userId)
      .executeTakeFirst();

    if (!existingMember) {
      await tx
        .insertInto('member')
        .values({
          organizationId: staff.organizationId,
          role: staff.type === 'DOCTOR' ? 'doctor' : 'genStaff',
          createdAt: new Date(),
          id: crypto.randomUUID(),
          userId,
        })
        .executeTakeFirstOrThrow();
    }
  });
};
