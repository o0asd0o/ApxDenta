import { recurringExpenseListFiltersSchema } from '@repo/schemas';
import type { z } from 'zod';

import { getAccess } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import type { HandlerType } from '@/server/types';

import { materializeDueRecurringExpenses } from './db-operations/commands/recurring-expense.command';
import { getRecurringExpenses } from './db-operations/queries/get-recurring-expenses.query';

export const inputSchema = recurringExpenseListFiltersSchema;

export type GetRecurringExpensesParams = HandlerType<
  z.infer<typeof inputSchema>
>;

export const handler = async ({ ctx, input }: GetRecurringExpensesParams) => {
  const access = await getAccess(ctx, 'view');

  await materializeDueRecurringExpenses(access.db, {
    organizationId: access.organizationId,
  });

  const result = await getRecurringExpenses(access, input);

  return {
    status: 'SUCCESS' as const,
    data: result.items,
    hasNextPage: result.hasNextPage,
    hasPrevPage: result.hasPrevPage,
    endCursor: result.endCursor,
    count: result.count,
  };
};
