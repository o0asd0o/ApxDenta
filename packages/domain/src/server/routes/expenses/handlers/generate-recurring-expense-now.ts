import { generateRecurringExpenseNowSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { generateRecurringExpenseNowCommand } from './db-operations/commands/recurring-expense.command';

export const inputSchema = generateRecurringExpenseNowSchema;

export type GenerateRecurringExpenseNowParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({
  ctx,
  input,
}: GenerateRecurringExpenseNowParams) => {
  const access = await getAccess(ctx, 'update');
  const data = await generateRecurringExpenseNowCommand(access, input);

  return {
    status: 'SUCCESS' as const,
    data,
  };
};
