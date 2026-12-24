import { updateExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { updateExpenseCommand } from './db-operations/commands/expense.command';
import { getExpenseById } from './db-operations/queries/get-expense.query';

export const inputSchema = updateExpenseSchema;

export type UpdateExpenseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: UpdateExpenseParams) => {
  const access = await getAccess(ctx, 'update');
  const updated = await updateExpenseCommand(access, input);

  const row = await getExpenseById(access.db, {
    id: updated.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Expense', { id: updated.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
