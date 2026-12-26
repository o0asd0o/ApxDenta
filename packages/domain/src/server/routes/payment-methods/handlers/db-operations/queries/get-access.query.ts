import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export async function getPaymentMethodAccess(
  ctx: TrpcContextSession,
  action: 'view' | 'manage',
) {
  const { organizationId, userId, staffId, permissions } = await getViewer(ctx);
  const canManage = permissions.finance;

  if (!permissions.billing || (action === 'manage' && !canManage))
    throw errors.forbidden();

  return { db: ctx.db, organizationId, userId, staffId, canManage };
}

export type PaymentMethodAccess = Awaited<
  ReturnType<typeof getPaymentMethodAccess>
>;
