import { reportDateRangeBaseSchema } from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getProviderDoctors } from './db-operations/queries/get-provider-doctors.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeBaseSchema
  .extend({
    search: z.string().max(200).optional(),
    excludeTotalCount: z.boolean().default(false),
  })
  .merge(offsetPaginationInput)
  .refine(({ from, until }) => from < until, {
    message: 'End date must follow start date',
    path: ['until'],
  });

export type GetProviderDoctorsInput = z.infer<typeof inputSchema>;

export type GetProviderDoctorsProps = HandlerType<GetProviderDoctorsInput>;

const handler = async ({ ctx, input }: GetProviderDoctorsProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewProviders) {
    throw errors.forbidden();
  }

  const result = await getProviderDoctors({ access, input });

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    canViewFinance: result.canViewFinance,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};

export { handler, inputSchema };
