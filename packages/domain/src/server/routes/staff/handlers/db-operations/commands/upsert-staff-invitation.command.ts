import { TRPCError } from '@trpc/server';
import dayjs from 'dayjs';
import type { Transaction } from 'kysely';

import type { DB, DatabaseInstance } from '@/db';
import * as errors from '@/server/common/errors';

import { normalizeStaffEmail } from '../_shared/staff-invitation';

type UpsertStaffInvitationInput = {
  staffId: string;
  organizationId: string;
  inviterId: string;
};

const loadInvitableStaff = async (
  tx: Transaction<DB>,
  staffId: string,
  organizationId: string,
) => {
  const staff = await tx
    .selectFrom('Staff')
    .selectAll()
    .where('id', '=', staffId)
    .where('organizationId', '=', organizationId)
    .forUpdate()
    .executeTakeFirst();

  if (!staff) {
    throw errors.notFound('Staff', { id: staffId });
  }

  if (staff.isArchived) {
    throw errors.invalid('Staff', 'Archived staff cannot be invited.');
  }

  if (staff.status !== 'ACTIVE') {
    throw errors.invalid('Staff', 'Only active staff can be invited.');
  }

  if (staff.accountId !== null) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'This staff member already has a linked account.',
    });
  }

  if (!staff.email?.trim()) {
    throw errors.invalid(
      'Staff',
      'Staff member does not have an email address.',
    );
  }

  return {
    staff,
    trimmedEmail: staff.email.trim(),
    normalizedEmail: normalizeStaffEmail(staff.email),
  };
};

const cancelPendingInvitations = async (
  tx: Transaction<DB>,
  organizationId: string,
  normalizedEmail: string,
) => {
  await tx
    .updateTable('invitation')
    .set({ status: 'canceled' })
    .where('organizationId', '=', organizationId)
    .where('status', '=', 'pending')
    .where((eb) =>
      eb(
        eb.fn('lower', [eb.fn('trim', [eb.ref('email')])]),
        '=',
        normalizedEmail,
      ),
    )
    .execute();
};

const insertPendingInvitation = async (
  tx: Transaction<DB>,
  params: {
    organizationId: string;
    email: string;
    role: 'doctor' | 'genStaff';
    inviterId: string;
  },
) => {
  return tx
    .insertInto('invitation')
    .values({
      id: crypto.randomUUID(),
      organizationId: params.organizationId,
      email: params.email,
      role: params.role,
      status: 'pending',
      expiresAt: dayjs().add(7, 'day').toDate(),
      inviterId: params.inviterId,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
};

export const reissueStaffInvitation = async (
  db: DatabaseInstance,
  input: UpsertStaffInvitationInput,
) => {
  return db.transaction().execute(async (tx) => {
    const { staff, trimmedEmail, normalizedEmail } = await loadInvitableStaff(
      tx,
      input.staffId,
      input.organizationId,
    );

    await cancelPendingInvitations(tx, input.organizationId, normalizedEmail);

    const invitation = await insertPendingInvitation(tx, {
      organizationId: input.organizationId,
      email: trimmedEmail,
      role: staff.type === 'DOCTOR' ? 'doctor' : 'genStaff',
      inviterId: input.inviterId,
    });

    return { staff, invitation };
  });
};

export const getOrCreateStaffInvitation = async (
  db: DatabaseInstance,
  input: UpsertStaffInvitationInput,
) => {
  return db.transaction().execute(async (tx) => {
    const { staff, trimmedEmail, normalizedEmail } = await loadInvitableStaff(
      tx,
      input.staffId,
      input.organizationId,
    );

    const existingInvitation = await tx
      .selectFrom('invitation')
      .selectAll()
      .where('organizationId', '=', input.organizationId)
      .where('status', '=', 'pending')
      .where('expiresAt', '>', new Date())
      .where((eb) =>
        eb(
          eb.fn('lower', [eb.fn('trim', [eb.ref('email')])]),
          '=',
          normalizedEmail,
        ),
      )
      .orderBy('expiresAt', 'desc')
      .executeTakeFirst();

    if (existingInvitation) {
      return { staff, invitation: existingInvitation };
    }

    await cancelPendingInvitations(tx, input.organizationId, normalizedEmail);

    const invitation = await insertPendingInvitation(tx, {
      organizationId: input.organizationId,
      email: trimmedEmail,
      role: staff.type === 'DOCTOR' ? 'doctor' : 'genStaff',
      inviterId: input.inviterId,
    });

    return { staff, invitation };
  });
};
