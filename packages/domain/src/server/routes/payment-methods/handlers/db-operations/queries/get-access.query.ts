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

const MANAGER_ROLES = new Set(['owner', 'admin']);

export async function getPaymentMethodAccess(
  { db, session, organizationId }: TrpcContextSession,
  action: 'view' | 'manage',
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

  const financePermissions = member && permissions.get(member.role);

  if (
    !member ||
    !financePermissions ||
    !financePermissions.includes('view') ||
    member.isArchived ||
    (member.staffId && member.status !== 'ACTIVE')
  ) {
    throw errors.forbidden();
  }

  const canManage = MANAGER_ROLES.has(member.role);

  if (action === 'manage' && !canManage) {
    throw errors.forbidden();
  }

  return {
    db,
    organizationId,
    userId,
    staffId: member.staffId,
    canManage,
  };
}

export type PaymentMethodAccess = Awaited<
  ReturnType<typeof getPaymentMethodAccess>
>;
