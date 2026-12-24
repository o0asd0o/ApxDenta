import { createExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { createExpenseCommand } from './db-operations/commands/expense.command';
import { getExpenseById } from './db-operations/queries/get-expense.query';

export const inputSchema = createExpenseSchema;

export type CreateExpenseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: CreateExpenseParams) => {
  const access = await getAccess(ctx, 'create');
  const created = await createExpenseCommand(access, input);

  const row = await getExpenseById(access.db, {
    id: created.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Expense', { id: created.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
