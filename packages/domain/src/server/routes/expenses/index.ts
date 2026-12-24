import * as errors from '@/server/common/errors';
import { protectedProcedure, router } from '@/server/trpc';

import * as cancelExpense from './handlers/cancel-expense';
import * as createExpense from './handlers/create-expense';
import * as getExpense from './handlers/get-expense';
import * as getExpenses from './handlers/get-expenses';
import * as getSummary from './handlers/get-summary';
import * as payExpense from './handlers/pay-expense';
import * as updateExpense from './handlers/update-expense';

const expenseProcedure = protectedProcedure.use(async ({ next }) => {
  const result = await next();

  if (!result.ok && result.error.code === 'INTERNAL_SERVER_ERROR') {
    console.error('Expense operation failed', result.error.cause);
    throw errors.serverError('Could not complete the expense operation.');
  }

  return result;
});

export default router({
  getSummary: expenseProcedure
    .input(getSummary.inputSchema)
    .query(getSummary.handler),
  getExpenses: expenseProcedure
    .input(getExpenses.inputSchema)
    .query(getExpenses.handler),
  getExpense: expenseProcedure
    .input(getExpense.inputSchema)
    .query(getExpense.handler),
  createExpense: expenseProcedure
    .input(createExpense.inputSchema)
    .mutation(createExpense.handler),
  updateExpense: expenseProcedure
    .input(updateExpense.inputSchema)
    .mutation(updateExpense.handler),
  payExpense: expenseProcedure
    .input(payExpense.inputSchema)
    .mutation(payExpense.handler),
  cancelExpense: expenseProcedure
    .input(cancelExpense.inputSchema)
    .mutation(cancelExpense.handler),
});
