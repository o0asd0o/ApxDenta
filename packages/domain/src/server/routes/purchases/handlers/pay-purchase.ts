import { payPurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { payPurchaseCommand } from './db-operations/commands/purchase.command';
import { getPurchaseById } from './db-operations/queries/get-purchase.query';

export const inputSchema = payPurchaseSchema;

export type PayPurchaseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: PayPurchaseParams) => {
  const access = await getAccess(ctx, 'update');
  const paid = await payPurchaseCommand(access, input);

  const row = await getPurchaseById(access.db, {
    id: paid.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Purchase', { id: paid.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
