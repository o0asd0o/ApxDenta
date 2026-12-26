import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export async function getFinanceAccess(
  ctx: TrpcContextSession,
  scope: 'finance' | 'billing' = 'finance',
) {
  const { organizationId, userId, staffId, permissions } = await getViewer(ctx);

  if (!permissions[scope]) return null;

  return {
    db: ctx.db,
    organizationId,
    userId,
    staffId,
    canCreate: true,
    canUpdate: true,
  };
}

export async function getBillingAccess(ctx: TrpcContextSession) {
  const access = await getFinanceAccess(ctx, 'billing');

  if (!access) throw errors.forbidden();

  return access;
}

export async function getAccess(
  ctx: TrpcContextSession,
  action: 'view' | 'create' | 'update',
) {
  const access = await getFinanceAccess(ctx);

  if (
    !access ||
    (action === 'create' && !access.canCreate) ||
    (action === 'update' && !access.canUpdate)
  )
    throw errors.forbidden();

  return access;
}

export type Access = Awaited<ReturnType<typeof getAccess>>;
