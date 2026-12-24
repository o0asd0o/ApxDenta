import { getExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { getExpenseById } from './db-operations/queries/get-expense.query';

export const inputSchema = getExpenseSchema;

export type GetExpenseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: GetExpenseParams) => {
  const access = await getAccess(ctx, 'view');

  const row = await getExpenseById(access.db, {
    id: input.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Expense', { id: input.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
