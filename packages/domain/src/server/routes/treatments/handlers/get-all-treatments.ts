import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import { offsetPaginationInput } from '@/server/common/schemas';
import type { HandlerType } from '@/server/types';

import { canViewTreatmentPrices } from './__helpers';
import {
  type TreatmentListItem,
  getAllTreatments,
} from './db-operations/queries/get-all-treatments.query';

const inputSchema = z
  .object({
    status: z.enum(['ACTIVE', 'INACTIVE']),
    search: z.string().optional(),
    rating: z.array(z.number()).length(2).optional(),
    priceRange: z.array(z.number()).length(2).optional(),
    type: z.enum(['MULTIPLE_VISIT', 'SINGLE_VISIT']).optional(),
    excludeTotalCount: z.boolean().default(false),
    treatmentIdIn: z.array(z.string()).optional(),
    staffId: z.string().optional(),
    assignedOnly: z.boolean().optional(),

    orderBy: z
      .object({
        field: z.enum(['name', 'rating', 'review']),
        direction: z.enum(['asc', 'desc']),
      })
      .optional(),
  })
  .merge(offsetPaginationInput);

export type GetAllTreatmentsParams = HandlerType<z.infer<typeof inputSchema>>;

const handler = async (params: GetAllTreatmentsParams) => {
  const viewer = await getViewer(params.ctx);
  const includePricing = canViewTreatmentPrices(viewer);

  if (params.input.assignedOnly && !viewer.staffId) {
    return {
      status: 'SUCCESS' as const,
      data: [] as TreatmentListItem[],
      endCursor: null,
      hasPrevPage: false,
      hasNextPage: false,
      count: 0,
    };
  }

  const assignedStaffId = params.input.assignedOnly
    ? (viewer.staffId ?? undefined)
    : params.input.staffId &&
        (viewer.permissions.staff || params.input.staffId === viewer.staffId)
      ? params.input.staffId
      : undefined;

  const result = await getAllTreatments({
    ...params,
    organizationId: viewer.organizationId,
    includePricing,
    assignedStaffId,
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
