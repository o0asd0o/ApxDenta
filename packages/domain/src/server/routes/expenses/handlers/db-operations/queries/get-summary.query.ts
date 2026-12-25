import { sql } from 'kysely';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';

import { listExpenseCategories } from '../_shared/expense-categories';

export async function getExpenseSummary(access: Access) {
  const { db, organizationId, canCreate, canUpdate } = access;

  const [expenseAgg, recurringAgg, categories, activeAccounts, vendors] =
    await Promise.all([
      db
        .selectFrom('Expense')
        .where('organizationId', '=', organizationId)
        .where('status', '!=', 'CANCELLED')
        .select([
          sql<string>`coalesce(sum(amount), 0)`.as('total'),
          sql<string>`coalesce(sum(case when status = 'PAID' then amount else 0 end), 0)`.as(
            'paidTotal',
          ),
          sql<string>`coalesce(sum(case when status = 'UNPAID' then amount else 0 end), 0)`.as(
            'unpaidTotal',
          ),
          sql<number>`count(*)::int`.as('count'),
          sql<number>`count(*) filter (where status = 'PAID')::int`.as(
            'paidCount',
          ),
          sql<number>`count(*) filter (where status = 'UNPAID')::int`.as(
            'unpaidCount',
          ),
          sql<number>`count(*) filter (where status = 'UNPAID' and amount is null)::int`.as(
            'pendingAmountCount',
          ),
        ])
        .executeTakeFirstOrThrow(),
      db
        .selectFrom('RecurringExpense')
        .where('organizationId', '=', organizationId)
        .select([
          sql<number>`count(*) filter (where status = 'ACTIVE')::int`.as(
            'activeCount',
          ),
          sql<number>`count(*)::int`.as('totalCount'),
        ])
        .executeTakeFirstOrThrow(),
      listExpenseCategories(db, organizationId),
      db
        .selectFrom('Asset')
        .where('organizationId', '=', organizationId)
        .where('isActive', '=', true)
        .select(['id', 'name', 'color', 'icon', 'currentAmount'])
        .orderBy('isDefault', 'desc')
        .orderBy('createdAt')
        .orderBy('id')
        .execute(),
      db
        .selectFrom('Vendor')
        .where('organizationId', '=', organizationId)
        .select(['id', 'name', 'shortName', 'email'])
        .orderBy('name', 'asc')
        .execute(),
    ]);

  return {
    totalExpenses: Number(expenseAgg.total),
    paidExpenses: Number(expenseAgg.paidTotal),
    unpaidExpenses: Number(expenseAgg.unpaidTotal),
    totalRecords: expenseAgg.count,
    paidCount: expenseAgg.paidCount,
    unpaidCount: expenseAgg.unpaidCount,
    pendingAmountCount: expenseAgg.pendingAmountCount,
    activeRecurringCount: recurringAgg.activeCount,
    totalRecurringCount: recurringAgg.totalCount,
    categories,
    activeAccounts,
    vendors,
    canCreate,
    canUpdate,
  };
}
