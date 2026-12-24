import {
  type ReportDateRangeInput,
  reportDateRangeInputSchema,
} from '@repo/schemas';

import * as errors from '@/server/common/errors';
import type { HandlerType } from '@/server/types';

import { getInventoryReport } from './db-operations/queries/get-inventory-report.query';
import { getReportAccess } from './db-operations/queries/get-report-access.query';

const inputSchema = reportDateRangeInputSchema;

export type GetInventoryReportProps = HandlerType<ReportDateRangeInput>;

const handler = async ({ ctx, input }: GetInventoryReportProps) => {
  const access = await getReportAccess(ctx);

  if (!access.canViewPhysicalAsset) {
    throw errors.forbidden();
  }

  const data = await getInventoryReport({ access, input });

  return {
    status: 'SUCCESS' as const,
    data: {
      clinic: access.clinic,
      ...data,
    },
  };
};

export { handler, inputSchema };
