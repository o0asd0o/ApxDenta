import type { RecurringExpenseListFilters } from '@repo/schemas';
import { jsonObjectFrom } from 'kysely/helpers/postgres';

import type { Access } from '@/server/routes/assets/handlers/db-operations/queries/get-access.query';
import { executeWithOffsetPagination } from '@/server/utils/pagination';

export async function getRecurringExpenses(
  { db, organizationId }: Access,
  input: RecurringExpenseListFilters,
) {
  let query = db
    .selectFrom('RecurringExpense')
    .innerJoin(
      'ExpenseCategory',
      'ExpenseCategory.id',
      'RecurringExpense.categoryId',
    )
    .selectAll('RecurringExpense')
    .select([
      'ExpenseCategory.name as categoryName',
      'ExpenseCategory.color as categoryColor',
    ])
    .where('RecurringExpense.organizationId', '=', organizationId)
    .select((eb) =>
      jsonObjectFrom(
        eb
          .selectFrom('Vendor')
          .select([
            'Vendor.id',
            'Vendor.name',
            'Vendor.shortName',
            'Vendor.email',
          ])
          .whereRef('Vendor.id', '=', 'RecurringExpense.vendorId')
          .where('Vendor.organizationId', '=', organizationId),
      ).as('vendor'),
    );

  if (input.search) {
    const search = input.search.toLowerCase();
    query = query.where((eb) =>
      eb.or([
        eb(db.fn('lower', ['RecurringExpense.title']), 'like', `%${search}%`),
        eb(db.fn('lower', ['ExpenseCategory.name']), 'like', `%${search}%`),
        eb.exists(
          eb
            .selectFrom('Vendor')
            .select('Vendor.id')
            .whereRef('Vendor.id', '=', 'RecurringExpense.vendorId')
            .where('Vendor.organizationId', '=', organizationId)
            .where(db.fn('lower', ['Vendor.name']), 'like', `%${search}%`),
        ),
      ]),
    );
  }

  if (input.statusIn?.length) {
    query = query.where('RecurringExpense.status', 'in', input.statusIn);
  }

  query = query
    .orderBy('RecurringExpense.status', 'asc')
    .orderBy('RecurringExpense.nextDueDate', 'asc')
    .orderBy('RecurringExpense.createdAt', 'desc')
    .orderBy('RecurringExpense.id', 'desc');

  return executeWithOffsetPagination(query, {
    page: input.page,
    perPage: input.perPage,
  });
}
