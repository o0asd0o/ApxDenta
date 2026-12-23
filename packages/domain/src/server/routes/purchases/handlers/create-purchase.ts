import { createPurchaseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { createPurchaseCommand } from './db-operations/commands/purchase.command';
import { getPurchaseById } from './db-operations/queries/get-purchase.query';

export const inputSchema = createPurchaseSchema;

export type CreatePurchaseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: CreatePurchaseParams) => {
  const access = await getAccess(ctx, 'create');
  const created = await createPurchaseCommand(access, input);

  const row = await getPurchaseById(access.db, {
    id: created.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Purchase', { id: created.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
