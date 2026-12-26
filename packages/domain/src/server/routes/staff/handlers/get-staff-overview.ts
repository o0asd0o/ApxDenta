import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import {
  getStaffCertifications,
  getStaffEducations,
  getStaffOverviewStats,
  getStaffRecentActivities,
} from './db-operations/queries/get-staff-overview.query';
import { requireStaff } from './db-operations/queries/require-staff.query';

const inputSchema = z.object({
  staffId: z.string(),
});

type Params = HandlerType<z.infer<typeof inputSchema>>;

const handler = async ({ input, ctx }: Params) => {
  await requireStaff(ctx, input.staffId);

  const [stats, recentActivities, certifications, educations] =
    await Promise.all([
      getStaffOverviewStats(ctx.db, input.staffId),
      getStaffRecentActivities(ctx.db, input.staffId, 10),
      getStaffCertifications(ctx.db, input.staffId),
      getStaffEducations(ctx.db, input.staffId),
    ]);

  return {
    status: 'SUCCESS' as const,
    data: {
      stats,
      recentActivities,
      certifications,
      educations,
    },
  };
};

export { handler, inputSchema };
