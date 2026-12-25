import { deleteRecurringExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { deleteRecurringExpenseCommand } from './db-operations/commands/recurring-expense.command';

export const inputSchema = deleteRecurringExpenseSchema;

export type DeleteRecurringExpenseParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: DeleteRecurringExpenseParams) => {
  const access = await getAccess(ctx, 'update');
  const data = await deleteRecurringExpenseCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
