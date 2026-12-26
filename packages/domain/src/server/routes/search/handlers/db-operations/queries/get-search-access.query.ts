import { getViewer } from '@/server/common/access';
import type { TrpcContextSession } from '@/server/types';

export async function getSearchAccess(ctx: TrpcContextSession) {
  const { organizationId, permissions } = await getViewer(ctx);

  return {
    organizationId,
    canViewOwnerEntities: permissions.staff,
    canBill: permissions.billing,
  };
}
