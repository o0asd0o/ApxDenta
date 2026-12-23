import { payStockOrderSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { payStockOrderCommand } from './db-operations/commands/pay-stock-order.command';

export const inputSchema = payStockOrderSchema;

export type PayStockOrderParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: PayStockOrderParams) => {
  const access = await getAccess(ctx, 'update');
  const data = await payStockOrderCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
