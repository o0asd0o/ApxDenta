import { equipmentPurchaseFiltersSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getEquipmentPurchases } from './db-operations/queries/get-equipment-purchases.query';

export const inputSchema = equipmentPurchaseFiltersSchema;

export type GetEquipmentPurchasesParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: GetEquipmentPurchasesParams) => {
  const access = await getAccess(ctx, 'view');
  const result = await getEquipmentPurchases(access, input);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};
