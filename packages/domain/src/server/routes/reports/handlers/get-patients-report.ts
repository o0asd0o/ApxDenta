import {
  type ReportDateRangeInput,
  reportDateRangeInputSchema,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getPatientsReport } from './db-operations/queries/get-patients-report.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeInputSchema;

export type GetPatientsReportProps = HandlerType<ReportDateRangeInput>;

const handler = async ({ ctx, input }: GetPatientsReportProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewClinic) {
    throw errors.forbidden();
  }

  const data = await getPatientsReport({ access, input });

  return {
    status: 'SUCCESS' as const,
    data: {
      clinic: access.clinic,
      ...data,
    },
  };
};

export { handler, inputSchema };
