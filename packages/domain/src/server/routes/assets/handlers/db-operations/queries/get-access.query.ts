import { admin } from '@/auth/permissions/admin';
import { genStaff } from '@/auth/permissions/genStaff';
import { owner } from '@/auth/permissions/owner';
import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

const permissions = new Map<string, readonly string[]>([
  ['admin', admin.statements.finance],
  ['genStaff', genStaff.statements.finance],
  ['owner', owner.statements.finance],
]);

export async function getAccess(
  { db, session, organizationId }: TrpcContextSession,
  action: 'view' | 'create' | 'update',
) {
  if (!organizationId || !session) throw errors.forbidden();
  const userId = session.user.id;

  const member = await db
    .selectFrom('member')
    .leftJoin('account', 'account.userId', 'member.userId')
    .leftJoin('Staff', (join) =>
      join
        .onRef('Staff.accountId', '=', 'account.id')
        .on('Staff.organizationId', '=', organizationId),
    )
    .where('member.organizationId', '=', organizationId)
    .where('member.userId', '=', userId)
    .select([
      'member.role',
      'Staff.id as staffId',
      'Staff.status',
      'Staff.isArchived',
    ])
    .orderBy('Staff.id')
    .executeTakeFirst();

  const role = member && permissions.get(member.role);

  if (
    !member ||
    !role ||
    member.isArchived ||
    (member.staffId && member.status !== 'ACTIVE') ||
    !role.includes(action)
  )
    throw errors.forbidden();

  return {
    db,
    organizationId,
    userId,
    staffId: member.staffId,
    canCreate: role.includes('create'),
    canUpdate: role.includes('update'),
  };
}

export type Access = Awaited<ReturnType<typeof getAccess>>;
