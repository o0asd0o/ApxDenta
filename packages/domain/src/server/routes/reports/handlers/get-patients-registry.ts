import { reportDateRangeBaseSchema } from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getPatientsRegistry } from './db-operations/queries/get-patients-registry.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeBaseSchema
  .extend({
    search: z.string().max(200).optional(),
    filter: z.enum(['ALL', 'RECALL', 'ALERTS', 'ACTIVE', 'NEW']).optional(),
    excludeTotalCount: z.boolean().default(false),
  })
  .merge(offsetPaginationInput)
  .refine(({ from, until }) => from < until, {
    message: 'End date must follow start date',
    path: ['until'],
  });

export type GetPatientsRegistryInput = z.infer<typeof inputSchema>;

export type GetPatientsRegistryProps = HandlerType<GetPatientsRegistryInput>;

const handler = async ({ ctx, input }: GetPatientsRegistryProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewClinic) {
    throw errors.forbidden();
  }

  const result = await getPatientsRegistry({ access, input });

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};

export { handler, inputSchema };
