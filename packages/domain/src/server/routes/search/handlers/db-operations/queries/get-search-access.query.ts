import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export type SearchAccess = {
  organizationId: string;
  canViewOwnerEntities: boolean;
};

const OWNER_ROLES = new Set(['owner', 'admin']);

export const getSearchAccess = async (
  ctx: TrpcContextSession,
): Promise<SearchAccess> => {
  const { db, session, organizationId } = ctx;

  if (!organizationId || !session?.user?.id) {
    throw errors.unauthorized('Missing organization context');
  }

  const member = await db
    .selectFrom('member')
    .leftJoin('account', 'account.userId', 'member.userId')
    .leftJoin('Staff', (join) =>
      join
        .onRef('Staff.accountId', '=', 'account.id')
        .on('Staff.organizationId', '=', organizationId),
    )
    .where('member.organizationId', '=', organizationId)
    .where('member.userId', '=', session.user.id)
    .select([
      'member.role',
      'Staff.id as staffId',
      'Staff.status',
      'Staff.isArchived',
    ])
    .orderBy('Staff.id')
    .executeTakeFirst();

  if (
    !member ||
    member.isArchived ||
    (member.staffId && member.status !== 'ACTIVE')
  ) {
    throw errors.forbidden();
  }

  return {
    organizationId,
    canViewOwnerEntities: OWNER_ROLES.has(member.role),
  };
};
