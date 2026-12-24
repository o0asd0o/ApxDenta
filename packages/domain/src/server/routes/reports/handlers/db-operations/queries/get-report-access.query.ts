import { admin } from '@/auth/permissions/admin';
import { doctor } from '@/auth/permissions/doctor';
import { genStaff } from '@/auth/permissions/genStaff';
import { owner } from '@/auth/permissions/owner';
import * as errors from '@/server/common/errors';
import type { TrpcContextSession } from '@/server/types';

type RoleCapabilities = {
  clinic: readonly string[];
  finance: readonly string[];
  physicalAsset: readonly string[];
};

const ROLE_CAPABILITIES = new Map<string, RoleCapabilities>([
  [
    'owner',
    {
      clinic: owner.statements.clinic,
      finance: owner.statements.finance,
      physicalAsset: owner.statements.physicalAsset,
    },
  ],
  [
    'admin',
    {
      clinic: admin.statements.clinic,
      finance: admin.statements.finance,
      physicalAsset: admin.statements.physicalAsset,
    },
  ],
  [
    'genStaff',
    {
      clinic: genStaff.statements.clinic,
      finance: genStaff.statements.finance,
      physicalAsset: genStaff.statements.physicalAsset,
    },
  ],
  [
    'doctor',
    {
      clinic: doctor.statements.clinic,
      finance: [],
      physicalAsset: [],
    },
  ],
]);

export async function getReportAccess(ctx: TrpcContextSession) {
  const { db, session, organizationId } = ctx;

  if (!organizationId || !session) {
    throw errors.forbidden();
  }

  const userId = session.user.id;

  const [member, org] = await Promise.all([
    db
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
      .executeTakeFirst(),
    db
      .selectFrom('organization')
      .where('id', '=', organizationId)
      .select(['name', 'address', 'slogan'])
      .executeTakeFirst(),
  ]);

  const capabilities = member && ROLE_CAPABILITIES.get(member.role);

  if (
    !member ||
    !capabilities ||
    member.isArchived ||
    (member.staffId && member.status !== 'ACTIVE')
  ) {
    throw errors.forbidden();
  }

  const canViewClinic = capabilities.clinic.includes('view');
  const canViewFinance = capabilities.finance.includes('view');
  const canViewPhysicalAsset = capabilities.physicalAsset.includes('view');

  if (!canViewClinic && !canViewFinance && !canViewPhysicalAsset) {
    throw errors.forbidden();
  }

  return {
    db,
    organizationId,
    userId,
    role: member.role,
    canViewClinic,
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
