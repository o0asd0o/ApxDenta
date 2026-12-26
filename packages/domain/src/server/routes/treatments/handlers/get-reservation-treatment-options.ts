import { z } from 'zod';

import { getViewer } from '@/server/common/access';
import type { HandlerType } from '@/server/types';

import { canViewTreatmentPrices } from './__helpers';
import { getReservationTreatmentOptions } from './db-operations/queries/get-reservation-treatment-options.query';

const inputSchema = z.object({
  staffId: z.string(),
});

export type GetReservationTreatmentOptionsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

const handler = async (params: GetReservationTreatmentOptionsParams) => {
  const viewer = await getViewer(params.ctx);
  const includePricing = canViewTreatmentPrices(viewer);

  const result = await getReservationTreatmentOptions({
    ...params,
    organizationId: viewer.organizationId,
    includePricing,
  });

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
