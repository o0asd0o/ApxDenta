import { z } from 'zod';

import {
  cursorPaginationInput,
  offsetPaginationInput,
  staffStatusEnum,
  workDayEnum,
} from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { getAllStaff } from './db-operations/queries/get-all-staff.query';

const inputSchema = z
  .object({
    type: z.enum(['DOCTOR', 'STAFF']),
    search: z.string().optional(),
    specialistIn: z.string().array().optional(),
    assignedServicesIn: z.string().array().optional(),
    schedulesIn: workDayEnum.array().optional(),
    statusIn: staffStatusEnum.array().optional(),
    excludeTotalCount: z.boolean().default(false),
    orderBy: z
      .object({
        field: z.enum(['firstName']),
        direction: z.enum(['asc', 'desc']),
      })
      .optional(),
  })
  .merge(offsetPaginationInput)
  .merge(cursorPaginationInput);

export type GetAllStaffsProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (context: GetAllStaffsProps) => {
  const result = await getAllStaff(context);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    endCursor: result.endCursor,
    hasPrevPage: result.hasPrevPage,
    hasNextPage: result.hasNextPage,
    count: result.count,
  };
};

export { handler, inputSchema };
