import {
  type ReportDateRangeInput,
  reportDateRangeInputSchema,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getFinancialReport } from './db-operations/queries/get-financial-report.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeInputSchema;

export type GetFinancialReportProps = HandlerType<ReportDateRangeInput>;

const handler = async ({ ctx, input }: GetFinancialReportProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewFinance) {
    throw errors.forbidden();
  }

  const data = await getFinancialReport({ access, input });

  return {
    status: 'SUCCESS' as const,
    data: {
      clinic: access.clinic,
      ...data,
    },
  };
};

export { handler, inputSchema };
