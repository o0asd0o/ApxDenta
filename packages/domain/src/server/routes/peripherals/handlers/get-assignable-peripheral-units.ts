import { z } from 'zod';

import type { HandlerType } from '@/server/types';

import { getAssignablePeripheralUnits } from './db-operations/queries/get-assignable-peripheral-units.query';

export const inputSchema = z.object({
  search: z.string().trim().optional(),
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(20),
});

export type GetAssignablePeripheralUnitsParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export async function handler(params: GetAssignablePeripheralUnitsParams) {
  const { items, hasNextPage, hasPrevPage, endCursor } =
    await getAssignablePeripheralUnits(params);

  return {
    status: 'SUCCESS' as const,
    data: items,
    hasNextPage,
    hasPrevPage,
    endCursor,
  };
}
