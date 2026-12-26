import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import {
  cursorPaginationInput,
  offsetPaginationInput,
} from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import {
  type PatientListItem,
  getAllPatients,
} from './db-operations/queries/get-all-patients.query';

const inputSchema = z
  .object({
    isActive: z.boolean().optional(),
    scope: z.enum(['mine', 'all']).default('all'),
    search: z.string().optional(),
    excludeTotalCount: z.boolean().default(false),
    orderBy: z
      .object({
        field: z.enum(['firstName', 'createdAt', 'email']),
        direction: z.enum(['asc', 'desc']),
      })
      .optional(),
  })
  .merge(offsetPaginationInput)
  .merge(cursorPaginationInput);

export type GetAllPatientsProps = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (context: GetAllPatientsProps) => {
  const viewer = await getViewer(context.ctx);

  if (context.input.scope === 'mine' && !viewer.staffId) {
    return {
      status: 'SUCCESS' as const,
      data: [] as PatientListItem[],
      endCursor: null,
      hasPrevPage: false,
      hasNextPage: false,
      count: 0,
    };
  }

  const result = await getAllPatients({
    ...context,
    organizationId: viewer.organizationId,
    staffId: context.input.scope === 'mine' ? viewer.staffId : null,
  });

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
