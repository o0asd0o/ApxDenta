import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

import {
  type DashboardOverviewData,
  getDashboardOverview,
} from './db-operations/queries/get-dashboard-overview.query';
import { getDoctorDashboardOverview } from './db-operations/queries/get-doctor-dashboard.query';

const inputSchema = z
  .object({
    from: z.date(),
    until: z.date(),
    timeZone: z
      .string()
      .max(100)
      .refine((timeZone) => {
        try {
          new Intl.DateTimeFormat('en', { timeZone });

          return true;
        } catch {
          return false;
        }
      }),
  })
  .refine(({ from, until }) => from < until, {
    message: 'End must follow start',
    path: ['until'],
  });

export type DashboardOverviewInput = z.infer<typeof inputSchema>;

export type GetDashboardOverviewProps = HandlerType<DashboardOverviewInput>;

const handler = async ({ ctx, input }: GetDashboardOverviewProps) => {
  const viewer = await getViewer(ctx);
  const isDoctor = viewer.role === 'doctor';
  const includeFinance = !isDoctor && viewer.permissions.finance;
  const includePhysicalAsset = !isDoctor && viewer.permissions.physicalAsset;

  const data: DashboardOverviewData = isDoctor
    ? {
        canViewFinance: false,
        canViewPhysicalAsset: false,
        finance: null,
        patients: null,
        popularTreatments: [],
        stockAvailability: null,
        doctorOverview: await getDoctorDashboardOverview({
          db: ctx.db,
          organizationId: viewer.organizationId,
          staffId: viewer.staffId,
          userId: viewer.userId,
          input,
        }),
      }
    : await getDashboardOverview({
        db: ctx.db,
        organizationId: viewer.organizationId,
        includeFinance,
        includePhysicalAsset,
        input,
      });

  return {
    status: 'SUCCESS' as const,
    data: {
      viewerName: ctx.session?.user?.name ?? null,
      role: viewer.role,
      ...data,
    },
  };
};

export { handler, inputSchema };
