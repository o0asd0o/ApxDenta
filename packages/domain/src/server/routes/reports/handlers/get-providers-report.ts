import {
  type ReportDateRangeInput,
  reportDateRangeInputSchema,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getProvidersReport } from './db-operations/queries/get-providers-report.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeInputSchema;

export type GetProvidersReportProps = HandlerType<ReportDateRangeInput>;

const handler = async ({ ctx, input }: GetProvidersReportProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewProviders) {
    throw errors.forbidden();
  }

  const data = await getProvidersReport({ access, input });

  return {
    status: 'SUCCESS' as const,
    data: {
      clinic: access.clinic,
      ...data,
    },
  };
};

export { handler, inputSchema };
