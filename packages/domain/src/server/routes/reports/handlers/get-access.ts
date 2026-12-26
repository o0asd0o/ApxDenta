import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = z.object({}).optional();

export type GetReportAccessProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ ctx }: GetReportAccessProps) => {
  const access = await getReportAccess(ctx);

  return {
    status: 'SUCCESS' as const,
    data: {
      clinic: access.clinic,
      role: access.role,
      isSelfScoped: access.scopedStaffId !== null,
      permissions: {
        canViewClinic: access.canViewClinic,
        canViewProviders: access.canViewProviders,
        canViewFinance: access.canViewFinance,
        canViewPhysicalAsset: access.canViewPhysicalAsset,
      },
    },
  };
};

export { handler, inputSchema };
