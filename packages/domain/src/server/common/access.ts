import { z } from 'zod';

import { admin } from '@/auth/permissions/admin';
import { doctor } from '@/auth/permissions/doctor';
import { genStaff } from '@/auth/permissions/genStaff';
import { owner } from '@/auth/permissions/owner';
import * as errors from '@/server/common/errors';
import type { Roles, TrpcContextSession } from '@/server/types';

const roles = { owner, admin, doctor, genStaff };
const roleSchema = z.enum(['owner', 'admin', 'doctor', 'genStaff']);

export function permissionsFor(role: Roles) {
  const grants = roles[role].statements;

  return {
    clinic: grants.clinic.includes('view'),
    billing: 'billing' in grants,
    finance: 'finance' in grants,
    physicalAsset: 'physicalAsset' in grants,
    staff: 'staff' in grants,
    treatmentsManage: 'treatmentsManage' in grants,
    clinicalRecords: 'clinicalRecords' in grants,
  };
}

export type Permission = keyof ReturnType<typeof permissionsFor>;

async function resolveViewer({
  db,
  session,
  organizationId,
}: TrpcContextSession) {
  if (!organizationId || !session?.user.id) throw errors.forbidden();
  const userId = session.user.id;

  const row = await db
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
      'Staff.status as staffStatus',
      'Staff.type as staffType',
      'Staff.isArchived',
    ])
    .orderBy('Staff.id')
    .executeTakeFirst();

  const role = roleSchema.safeParse(row?.role);

  if (
    !row ||
    !role.success ||
    row.isArchived ||
    (row.staffId && row.staffStatus !== 'ACTIVE')
  )
    throw errors.forbidden();

  return {
    ...row,
    role: role.data,
    organizationId,
    userId,
    permissions: permissionsFor(role.data),
  };
}

export type Viewer = Awaited<ReturnType<typeof resolveViewer>>;

export async function getViewer(ctx: TrpcContextSession) {
  return ctx.viewer ?? resolveViewer(ctx);
}
