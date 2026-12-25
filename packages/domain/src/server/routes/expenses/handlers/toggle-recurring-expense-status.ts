import { toggleRecurringExpenseStatusSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { toggleRecurringExpenseStatusCommand } from './db-operations/commands/recurring-expense.command';

export const inputSchema = toggleRecurringExpenseStatusSchema;

export type ToggleRecurringExpenseStatusParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({
  ctx,
  input,
}: ToggleRecurringExpenseStatusParams) => {
  const access = await getAccess(ctx, 'update');
  const data = await toggleRecurringExpenseStatusCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
