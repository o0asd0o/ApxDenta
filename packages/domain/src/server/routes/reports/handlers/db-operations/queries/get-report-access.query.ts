import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export async function getReportAccess(ctx: TrpcContextSession) {
  const { organizationId, userId, role, staffId, permissions } =
    await getViewer(ctx);

  if (role === 'doctor' && !staffId) throw errors.forbidden();
  const { db } = ctx;

  const org = await db
    .selectFrom('organization')
    .where('id', '=', organizationId)
    .select(['name', 'address', 'slogan'])
    .executeTakeFirst();

  return {
    db,
    organizationId,
    userId,
    role,
    staffId,
    canViewClinic: permissions.clinic,
    canViewFinance: permissions.finance,
    canViewPhysicalAsset: permissions.physicalAsset,
    clinic: {
      name: org?.name ?? 'ApxDenta Clinic',
      address: org?.address ?? null,
      slogan: org?.slogan ?? null,
    },
  };
}

export type ReportAccess = Awaited<ReturnType<typeof getReportAccess>>;
