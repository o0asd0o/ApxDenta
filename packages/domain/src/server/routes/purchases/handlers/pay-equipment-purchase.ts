import { payEquipmentPurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { payEquipmentPurchaseCommand } from './db-operations/commands/pay-equipment-purchase.command';

export const inputSchema = payEquipmentPurchaseSchema;

export type PayEquipmentPurchaseParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: PayEquipmentPurchaseParams) => {
  const access = await getAccess(ctx, 'update');
  const data = await payEquipmentPurchaseCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
