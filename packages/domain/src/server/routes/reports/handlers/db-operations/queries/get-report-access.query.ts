import { getViewer } from '@/server/common/access';
import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

export async function getReportAccess(ctx: TrpcContextSession) {
  const { organizationId, userId, role, staffId, permissions } =
    await getViewer(ctx);

  const isDoctor = role === 'doctor';

  if (isDoctor && !staffId) throw errors.forbidden();

  const scopedStaffId = isDoctor ? staffId : null;
  const canViewClinic = permissions.clinic;
  const canViewProviders = permissions.clinic && role !== 'genStaff';
  const canViewFinance = !isDoctor && permissions.finance;
  const canViewPhysicalAsset = !isDoctor && permissions.physicalAsset;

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
    scopedStaffId,
    isDoctor,
    canViewClinic,
    canViewProviders,
    canViewFinance,
    canViewPhysicalAsset,
    clinic: {
      name: org?.name ?? 'ApxDenta Clinic',
      address: org?.address ?? null,
      slogan: org?.slogan ?? null,
    },
  };
}

export type ReportAccess = Awaited<ReturnType<typeof getReportAccess>>;
