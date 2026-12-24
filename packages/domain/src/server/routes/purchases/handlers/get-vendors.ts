import { vendorListFiltersSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getPurchaseVendors } from './db-operations/queries/get-vendors.query';

export const inputSchema = vendorListFiltersSchema;

export type GetPurchaseVendorsParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: GetPurchaseVendorsParams) => {
  const access = await getAccess(ctx, 'view');
  const result = await getPurchaseVendors(access, input);

  const items = result.items.map((vendor) => ({
    ...vendor,
    purchaseCount: Number(vendor.purchaseCount ?? 0),
    expenseCount: Number(vendor.expenseCount ?? 0),
    stockOrderCount: Number(vendor.stockOrderCount ?? 0),
    equipmentCount: Number(vendor.equipmentCount ?? 0),
    totalSpend:
      Number(vendor.purchaseSpend ?? 0) +
      Number(vendor.expenseSpend ?? 0) +
      Number(vendor.stockOrderSpend ?? 0) +
      Number(vendor.equipmentSpend ?? 0),
  }));

  return {
    status: 'SUCCESS' as const,
    data: items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};
