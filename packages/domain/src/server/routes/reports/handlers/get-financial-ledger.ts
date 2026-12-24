import { reportDateRangeBaseSchema } from '@repo/schemas';
import { z } from 'zod';

import * as errors from '@/server/common/errors';
import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getFinancialLedger } from './db-operations/queries/get-financial-ledger.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeBaseSchema
  .extend({
    search: z.string().max(200).optional(),
    status: z.enum(['PAID', 'UNPAID']).optional(),
    excludeTotalCount: z.boolean().default(false),
  })
  .merge(offsetPaginationInput)
  .refine(({ from, until }) => from < until, {
    message: 'End date must follow start date',
    path: ['until'],
  });

export type GetFinancialLedgerInput = z.infer<typeof inputSchema>;

export type GetFinancialLedgerProps = HandlerType<GetFinancialLedgerInput>;

const handler = async ({ ctx, input }: GetFinancialLedgerProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewFinance) {
    throw errors.forbidden();
  }

  const result = await getFinancialLedger({ access, input });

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
