import { createRecurringExpenseSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { createRecurringExpenseCommand } from './db-operations/commands/recurring-expense.command';

export const inputSchema = createRecurringExpenseSchema;

export type CreateRecurringExpenseParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: CreateRecurringExpenseParams) => {
  const access = await getAccess(ctx, 'create');
  const data = await createRecurringExpenseCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
