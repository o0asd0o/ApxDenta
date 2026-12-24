import { payExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { payExpenseCommand } from './db-operations/commands/expense.command';
import { getExpenseById } from './db-operations/queries/get-expense.query';

export const inputSchema = payExpenseSchema;

export type PayExpenseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: PayExpenseParams) => {
  const access = await getAccess(ctx, 'update');
  const paid = await payExpenseCommand(access, input);

  const row = await getExpenseById(access.db, {
    id: paid.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Expense', { id: paid.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
