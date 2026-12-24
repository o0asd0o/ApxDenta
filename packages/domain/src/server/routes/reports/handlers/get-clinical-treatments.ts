import { reportDateRangeBaseSchema } from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getClinicalTreatments } from './db-operations/queries/get-clinical-treatments.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeBaseSchema
  .extend({
    search: z.string().max(200).optional(),
    category: z.enum(['MEDICAL_SERVICE', 'COSMETIC_SERVICE']).optional(),
    excludeTotalCount: z.boolean().default(false),
  })
  .merge(offsetPaginationInput)
  .refine(({ from, until }) => from < until, {
    message: 'End date must follow start date',
    path: ['until'],
  });

export type GetClinicalTreatmentsInput = z.infer<typeof inputSchema>;

export type GetClinicalTreatmentsProps =
  HandlerType<GetClinicalTreatmentsInput>;

const handler = async ({ ctx, input }: GetClinicalTreatmentsProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewClinic) {
    throw errors.forbidden();
  }

  const result = await getClinicalTreatments({ access, input });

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
