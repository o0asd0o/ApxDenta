import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getFinanceAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getDashboardOverview } from './db-operations/queries/get-dashboard-overview.query';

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
  if (!ctx.organizationId) {
    throw errors.unauthorized('Missing organization context');
  }

  const financeAccess = await getFinanceAccess(ctx);

  const data = await getDashboardOverview({
    db: ctx.db,
    organizationId: ctx.organizationId,
    includeFinance: Boolean(financeAccess),
    input,
  });

  return {
    status: 'SUCCESS' as const,
    data: {
      viewerName: ctx.session?.user?.name ?? null,
      ...data,
    },
  };
};

export { handler, inputSchema };
