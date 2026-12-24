import { cancelExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import * as errors from '@/server/common/errors';
import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { cancelExpenseCommand } from './db-operations/commands/expense.command';
import { getExpenseById } from './db-operations/queries/get-expense.query';

export const inputSchema = cancelExpenseSchema;

export type CancelExpenseParams = HandlerType<z.infer<typeof inputSchema>>;

export const handler = async ({ ctx, input }: CancelExpenseParams) => {
  const access = await getAccess(ctx, 'update');
  const cancelled = await cancelExpenseCommand(access, input);

  const row = await getExpenseById(access.db, {
    id: cancelled.id,
    organizationId: access.organizationId,
  });

  if (!row) {
    throw errors.notFound('Expense', { id: cancelled.id });
  }

  return {
    status: 'SUCCESS' as const,
    data: row,
  };
};
